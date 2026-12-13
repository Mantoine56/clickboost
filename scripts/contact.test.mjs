import assert from "node:assert/strict";
import { test, beforeEach, mock } from "node:test";
import { createHmac, randomUUID } from "node:crypto";
import { POST as notify } from "../src/app/api/mail-events/route.ts";
import { GET, POST } from "../src/app/api/contact/route.ts";
import { contactIssues, limits, readContact, topics, websiteUrl } from "../src/lib/contact.ts";

// This worker never loads an environment file or performs network I/O.
const mail = mock.method(globalThis,"fetch",async () => Response.json({ id:"local-test" }));
beforeEach(() => {
  mail.mock.resetCalls();
  delete process.env.CLICKBOOST_PREVIEW;
  delete process.env.VERCEL_ENV;
  delete process.env.VERCEL;
  delete process.env.CLICKBOOST_OBSERVABILITY;
  delete process.env.RESEND_WEBHOOK_SECRET;
  process.env.RESEND_API_KEY = "mock";
  delete process.env.resend_api_key;
  process.env.CONTACT_TO_EMAIL = "inbox@example.invalid";
  process.env.RESEND_FROM_EMAIL = "studio@example.invalid";
});

const project = {
  service: "web-development", name:" Sample Visitor ", email:"visitor@example.invalid",
  phone:"555 0100", company:"Example Inc", budget:"To discuss", message:"Please help with a new site.",
};
const review = {
  service:"search-review", name:"Review Visitor", email:project.email, url:"Example.ca/alterations?omit=true#local",
  priority:"Hem alterations", market:"Ottawa", action:"Book a fitting",
};
let sequence = 0;
function submit(payload, {ip, native = false, headers = {}} = {}) {
  return POST(new Request("http://localhost/api/contact",{
    method:"POST",
    headers: {
      "content-type": native ? "application/x-www-form-urlencoded" : "application/json; charset=utf-8",
      "x-forwarded-for": ip || "192.0.2." + (++sequence), ...headers,
    },
    body: typeof payload === "string" ? payload : native ? new URLSearchParams(payload) : JSON.stringify(payload),
  }));
}
function sent() {
  assert.equal(mail.mock.callCount(),1);
  const [target,init] = mail.mock.calls[0].arguments;
  assert.equal(target,"https://api.resend.com/emails");
  assert.equal(init.method,"POST");
  assert.ok(init.signal instanceof AbortSignal);
  return JSON.parse(init.body);
}

test("each original service and the open project topic can submit", () => {
  for (const item of topics.filter(t => t.slug !== "search-review")) {
    assert.deepEqual(contactIssues(readContact({ ...project, service:item.slug })), {});
  }
});

test("a project sends one plain text brief to the fixed recipient", async () => {
  const response = await submit({ ...project, to:"ignored@example.invalid", url:"ignore.example.org" });
  assert.equal(response.status,200);
  assert.equal(response.headers.get("cache-control"),"no-store");
  const body = sent();
  assert.deepEqual(body.to,["inbox@example.invalid"]);
  assert.equal(body.from,"studio@example.invalid");
  assert.equal(body.reply_to,project.email);
  assert.equal(body.subject,"Project inquiry — Sample Visitor");
  for (const field of [project.phone,project.company,project.budget,project.message,"Web design & development"]) assert.ok(body.text.includes(field));
  assert.doesNotMatch(body.text,/ignore\.example|ignored@/);
  assert.equal(body.html,undefined);
});

test("review keeps a normalized public path, never the query or fragment", async () => {
  assert.equal((await submit(review)).status,200);
  const body=sent();
  assert.match(body.subject,/Search review request/);
  for(const value of ["https://example.ca/alterations",review.priority,review.market,review.action]) assert.ok(body.text.includes(value));
  assert.doesNotMatch(body.text,/omit|#local/);
});

test("a public address supports international domains and paths without passing local names or credentials",()=>{
  assert.equal(websiteUrl("HTTP://Café.CA/été?order=private#personal"),"http://xn--caf-dma.ca/%C3%A9t%C3%A9");
  assert.equal(websiteUrl("example.co.uk/visit?source=x"),"https://example.co.uk/visit");
  for(const url of ["m.local","my.localhost","work.internal","box.home.arpa","example.invalid","example.test",
    "https:///example.ca","http://me:secret@example.org","127.1","[::1]","example.a","example.4a","example.ca/"+"é".repeat(128)]) {
    assert.equal(websiteUrl(url),null,url);
  }
  assert.equal(mail.mock.callCount(),0);
});

test("all four review fields are required, a message is optional", async () => {
  const response = await submit({...project,service:review.service});
  assert.equal(response.status,400);
  assert.deepEqual(Object.keys((await response.json()).errors).sort(),["action","market","priority","url"]);
  assert.equal(mail.mock.callCount(),0);
});

test("invalid public addresses are rejected without requesting them", async () => {
  for (const url of ["","localhost","ftp://example.ca","wrong url","user:pw@example.org","http://127.0.0.1","..","example.ca\\x"]) {
    const result=await submit({...review,url});
    assert.equal(result.status,400,url);
    assert.ok((await result.json()).errors.url);
  }
  assert.equal(mail.mock.callCount(),0);
});

test("journal opt-in requests confirmation without adding project data", async () => {
  assert.equal((await submit({...project, service:"journal"})).status,200);
  const {subject,text}=sent();
  assert.match(subject,/updates requested/);
  assert.ok(text.includes(project.email));
  assert.match(text,/confirm/);
  assert.ok(!text.includes(project.message));
});

test("invalid fields, unexpected types and unknown services stay local", async () => {
  const cases = [
    ["email","wrong"],["email","name@example..com"],["name",false],["message","   short  "],
    ["service","mystery"],["service",{}],["email","a@a.ca\r\nb@b.ca"],["name","not\none line"],
    ["company","a".repeat(limits.company+1)],["message","x".repeat(limits.message+1)],
  ];
  for (const [name,value] of cases) {
    const response = await submit({...project,[name]:value});
    assert.equal(response.status,400);
    assert.ok((await response.json()).errors[name],name);
  }
  assert.equal(mail.mock.callCount(),0);
});

test("malformed, oversized, unsupported and cross-site requests do not send", async () => {
  for (const raw of ["null","{","[]","false"]) assert.equal((await submit(raw)).status,400);
  assert.equal((await submit(project,{ headers: { "content-length":"50000" } })).status,413);
  assert.equal((await submit({ ...project, more:"é".repeat(25000) })).status,413);
  assert.equal((await submit(project,{ headers:{"content-type":"text/plain"} })).status,415);
  assert.equal((await submit(project,{ headers:{"sec-fetch-site":"cross-site"} })).status,403);
  assert.equal(mail.mock.callCount(),0);
});

test("honeypot accepts quietly without contacting the provider", async () => {
  assert.equal((await submit({...review, website:"filled"})).status,200);
  assert.equal(mail.mock.callCount(),0);
});

test("a sixth submission from one address is throttled independently", async () => {
  const ip="198.51.100.81";
  for(let i=0;i<5;i++) assert.equal((await submit({website:"bot"},{ip})).status,200);
  assert.equal((await submit(project,{ip})).status,429);
  assert.equal((await submit({website:"bot"})).status,200);
  assert.equal(mail.mock.callCount(),0);
});

test("misconfiguration and provider failures never appear successful", async () => {
  delete process.env.RESEND_API_KEY;
  assert.equal((await submit(project)).status,503);
  assert.equal(mail.mock.callCount(),0);
  process.env.resend_api_key="mock";
  mail.mock.mockImplementationOnce(async () => new Response("private provider message",{status:400}));
  const rejected=await submit(project);
  assert.equal(rejected.status,502);
  assert.doesNotMatch(await rejected.text(),/private provider message/);
  mail.mock.mockImplementationOnce(async () => { throw new Error("delivery failed"); });
  assert.equal((await submit(project)).status,502);
  assert.equal((await submit(project)).status,200);
});

test("review mode validates all forms but cannot send even if mail is configured", async () => {
  process.env.CLICKBOOST_PREVIEW="1";
  for(const payload of [project,review,{service:"journal",email:project.email}]) {
    const res=await submit(payload);
    assert.equal(res.status,200);
    const body=await res.json();
    assert.equal(body.preview,true);
    assert.match(body.message,/No email/);
  }
  assert.equal((await submit({...review,url:""})).status,400);
  assert.equal(mail.mock.callCount(),0);
});

test("Vercel preview deployments block delivery, callbacks and mail logging even with configured secrets", async t => {
  process.env.VERCEL = "1";
  process.env.VERCEL_ENV = "preview";
  process.env.CLICKBOOST_PREVIEW = "0";
  process.env.RESEND_WEBHOOK_SECRET = "offline";
  const logged = t.mock.method(console,"info",()=>{});
  for (const payload of [project,review,{service:"journal",email:project.email}]) {
    const response = await submit(payload);
    assert.equal((await response.json()).outcome,"preview");
  }
  assert.equal((await notify(new Request("http://localhost/api/mail-events",{method:"POST"}))).status,404);
  assert.equal(mail.mock.callCount(),0);
  assert.equal(logged.mock.callCount(),0);
});

function readReceipt(cookie = "") {
  return GET(new Request("http://localhost/api/contact?status=sent",{headers:{cookie}}));
}

test("native POST provides a signed, expiring receipt, no private details and no URL-based success", async () => {
  assert.equal(readReceipt().status,303);
  assert.equal(readReceipt("cb-receipt=project.fake").status,303);
  for (const [payload,copy] of [
    [project,/reply by email/], [review,/reply by email/],
    [{service:"journal",email:project.email},/confirm your email/],
  ]) {
    const response = await submit(payload,{native:true,headers:{"x-forwarded-proto":"https"}});
    assert.equal(response.status,303);
    assert.equal(response.headers.get("location"),"/api/contact");
    const cookie = response.headers.get("set-cookie");
    assert.match(cookie,/HttpOnly; SameSite=Lax; Secure/);
    assert.match(cookie,/Max-Age=90/);
    assert.doesNotMatch(cookie,/Visitor|example|Ottawa/);
    const value = cookie.split(";")[0];
    assert.equal(readReceipt(value+"x").status,303);
    const receipt = readReceipt(value);
    assert.equal(receipt.status,200);
    assert.match(receipt.headers.get("set-cookie"),/Max-Age=0/);
    assert.match(receipt.headers.get("cache-control"),/no-store/);
    assert.match(receipt.headers.get("x-robots-tag"),/noindex/);
    const html = await receipt.text();
    assert.match(html,copy);
    assert.doesNotMatch(html,/Visitor|example|Ottawa|<script/);
    assert.equal(readReceipt(value).status,303);
    assert.equal(readReceipt().headers.get("location"),"/contact");
  }
  assert.equal(mail.mock.callCount(),3);
});

test("native errors are actionable and never issue a receipt", async () => {
  for (const [payload,location] of [
    [{...project,email:""},"/contact?status=failed"],
    [{...review,action:""},"/contact?service=search-review&status=failed"],
    [{service:"journal",email:""},"/blog?updates=1&status=failed#updates"],
  ]) {
    const response=await submit(payload,{native:true});
    assert.equal(response.status,303);
    assert.equal(response.headers.get("location"),location);
    assert.equal(response.headers.get("set-cookie"),null);
  }
  assert.equal(mail.mock.callCount(),0);
});

test("identical concurrent and later retries send once, changes get their own key", async () => {
  const payload={...project,requestId:randomUUID()};
  const results=await Promise.all([submit(payload),submit(payload)]);
  results.push(await submit(payload));
  const outcomes=await Promise.all(results.map(async r=>(await r.json()).outcome));
  assert.deepEqual(outcomes.sort(),["accepted","duplicate","duplicate"]);
  sent();
  const first=mail.mock.calls[0].arguments[1].headers["Idempotency-Key"];
  assert.match(first,/^cb-v1-[0-9a-f]{64}$/);
  await submit({...payload,message:"A different request now."});
  await submit({...payload,requestId:randomUUID()});
  assert.equal(mail.mock.callCount(),3);
  assert.equal(new Set(mail.mock.calls.map(call=>call.arguments[1].headers["Idempotency-Key"])).size,3);
});

test("an uncertain result can be retried with the same provider key, without caching a failure", async () => {
  const payload={...review,requestId:randomUUID()};
  mail.mock.mockImplementationOnce(async () => { throw new Error("timeout"); });
  assert.equal((await submit(payload)).status,502);
  mail.mock.mockImplementationOnce(async () => Response.json({}));
  assert.equal((await submit(payload)).status,502);
  assert.equal((await (await submit(payload)).json()).outcome,"accepted");
  assert.equal(mail.mock.callCount(),3);
  assert.equal(new Set(mail.mock.calls.map(call=>call.arguments[1].headers["Idempotency-Key"])).size,1);
});

test("acceptance logs and brief references come only from site allow-lists", async t => {
  const logs=t.mock.method(console,"info",()=>{});
  process.env.CLICKBOOST_OBSERVABILITY="1";
  await submit({...project,reference:"lab-suit-studio",source:"/lab/suit-studio"});
  assert.match(sent().text,/Reference: Lab · Suit studio/);
  await submit({...project,reference:"Private text",source:"/contact?user=Private"});
  assert.doesNotMatch(JSON.parse(mail.mock.calls[1].arguments[1].body).text,/Reference|Private/);
  const entries=logs.mock.calls.map(item=>JSON.parse(item.arguments[0]));
  assert.deepEqual(entries.map(e=>e.source),["/lab/suit-studio","/contact"]);
  assert.doesNotMatch(JSON.stringify(entries),/Private|Visitor|example|@|555|website|email/i);
});

test("delivery callbacks require a valid signature, freshness, tag and recipient, and do not log private fields", async t => {
  const log=t.mock.method(console,"info",()=>{});
  const error=t.mock.method(console,"error",()=>{});
  process.env.CLICKBOOST_OBSERVABILITY="1";
  const key=Buffer.from("offline-test-key-for-synthetic-payloads");
  const now=Math.floor(Date.now()/1000);
  const id=randomUUID();
  const data={subject:"Secret subject",to:["inbox@example.invalid"],tags:{origin:"clickboost-form"},email_id:"Private"};
  function callback({type="email.delivered",payload=data,time=now,msg=id,tamper=false}={}) {
    const raw=JSON.stringify({type,data:payload});
    const signature=createHmac("sha256",key).update([msg,time,raw].join(".")).digest("base64");
    return notify(new Request("http://localhost/api/mail-events",{
      method:"POST",headers:{"svix-id":msg,"svix-timestamp":String(time),"svix-signature":"v1,discard v1,"+signature},
      body:raw+(tamper?" ":""),
    }));
  }
  assert.equal((await callback()).status,404);
  process.env.RESEND_WEBHOOK_SECRET="whsec_"+key.toString("base64");
  assert.equal((await callback({tamper:true})).status,401);
  assert.equal((await callback({time:now-600})).status,401);
  assert.equal((await callback({payload:{...data,tags:{}}})).status,204);
  assert.equal((await callback({payload:{...data,to:["different@example.invalid"]}})).status,204);
  assert.equal(log.mock.callCount(),0);
  assert.equal((await callback()).status,204);
  assert.equal((await callback()).status,204);
  assert.equal((await callback({type:"email.bounced",msg:randomUUID()})).status,204);
  assert.equal(log.mock.callCount(),1);
  assert.equal(error.mock.callCount(),1);
  assert.deepEqual([log,error].map(m=>JSON.parse(m.mock.calls[0].arguments[0])),[
    {component:"clickboost-mail",event:"email.delivered"},{component:"clickboost-mail",event:"email.bounced"},
  ]);
  process.env.CLICKBOOST_PREVIEW="1";
  assert.equal((await callback()).status,404);
});
