import assert from "node:assert/strict";
import { writeFile, readFile } from "node:fs/promises";
import { launch, prepare, visit, engineName, out, geometry, screenshot, audit, resizeText, settleGraphics } from "./browser.mjs";
import { base } from "./local-site.mjs";

const primary=["chrome","chromium"].includes(engineName);
const browser=await launch();
const errors=[], tests=[];
let scans=0;
const interactions=[];
const compact={width:390,height:844,touch:true};
const field=(page,name)=>page.locator("form [name="+name+"]");
const button=(page,name)=>page.getByRole("button",{name,exact:true});
const click=(page,name)=>button(page,name).click();
const key=(page,value)=>page.keyboard.press(value);
const active=(page,selector)=>page.waitForFunction(s=>document.activeElement?.matches(s),selector,{timeout:3000});
const visible=(page,selector)=>page.locator(selector).first().waitFor({state:"visible"});
const pressed=async (page,name)=>assert.equal(await button(page,name).getAttribute("aria-pressed"),"true",name);
const checked=async (page,name)=>{
  await geometry(page,errors);
  if(primary) {await audit(page,name,errors);scans++;}
};
async function scenario(name,run,settings={}) {
  const initial=errors.length;
  const page=await prepare(browser,{ errors,...settings });
  try {
    await run(page);
  } catch(e) {
    errors.push(name+" "+e.message.slice(0,480));
    await screenshot(page,"issue-"+name).catch(()=>{});
  } finally {
    await page.context().close().catch(()=>{});
    const issues=errors.slice(initial);
    tests.push({name,issues});
    console.log(issues.length ? "FAIL" : "PASS",name,issues.join(" / ").slice(0,490));
  }
}

function mockHandler(statuses) {
  return async route=>{
    const request=route.request();
    const payload=request.headers()["content-type"].includes("application/json")
      ?request.postDataJSON():Object.fromEntries(new URLSearchParams(request.postData()));
    interactions.push({fields:Object.keys(payload),service:payload.service});
    const status=statuses.shift();
    if(!status) {
      errors.push("Unexpected duplicate submission");
      return route.abort();
    }
    if(status==="offline")return route.abort("internetdisconnected");
    if(status==="native")return route.fulfill({status:200,contentType:"text/html",body:"<p>Received locally</p>"});
    return route.fulfill({status,contentType:"application/json",json:status===400 ?
      {errors:{name:"Please verify this name."}} : {outcome:status===200 ? "accepted" : undefined,message:status===200 ? "Received" : "Delivery unavailable for this test."}});
  };
}

console.log(engineName,browser.version());
await scenario("keyboard-navigation",async p=>{
  await visit(p,"/");
  await key(p,"Tab");
  await active(p,".skip");
  await key(p,"Enter");
  await active(p,"#main-content");
  await key(p,"Tab");
  await active(p,".hero .action-blue");
  await p.locator(".desktop-nav a").first().focus();
  await key(p,"Tab");
  await active(p,".services-drop button");
  await key(p,"Enter");
  await visible(p,".service-links");
  await key(p,"Tab");
  await active(p,".service-links a");
  await checked(p,"Open desktop menu");
  await key(p,"Escape");
  await active(p,".services-drop button");
  assert.ok(await p.locator(".service-links").isHidden());
  await key(p,"Space");
  await key(p,"Tab");
  await key(p,"Enter");
  await p.waitForURL(base+"/services");
  await p.locator(".service-row").first().click();
  await p.waitForURL(base+"/services/web-development");
  const question=p.locator(".questions details").first();
  await question.locator("summary").press("Enter");
  assert.ok(await question.locator("p").isVisible());
  await checked(p,"Expanded service question");
  await p.locator("footer a[href='#top']").click();
  await p.waitForFunction(()=>window.scrollY===0);
});

await scenario("mobile-menu",async p=>{
  await visit(p,"/");
  const open=button(p,"Open menu");
  await open.focus();
  await key(p,"Enter");
  await visible(p,"dialog[open]");
  assert.ok(await p.evaluate(()=>document.querySelector("dialog").contains(document.activeElement)));
  await checked(p,"Open mobile menu");
  await screenshot(p,"menu-390");
  await key(p,"Escape");
  await active(p,".nav-actions .menu-button");
  await open.tap();
  await click(p,"Close menu");
  assert.ok(await p.locator("dialog").isHidden());
  await open.tap();
  await p.locator('dialog a[href="/search-review"]').tap();
  await p.waitForURL(base+"/search-review");
  assert.ok(await p.locator("dialog").isHidden());
  await visible(p,".review-intro");
  await key(p,"Tab");
  await active(p,".review-intro .action-blue");
  await open.tap();
  await p.setViewportSize({width:1024,height:768});
  await p.locator("dialog").waitFor({state:"hidden"});
  await visible(p,".desktop-nav");
},compact);

await scenario("enlarged-navigation",async p=>{
  await visit(p,"/");
  await click(p,"Services");
  await visible(p,".service-links");
  await resizeText(p,150);
  await visible(p,".nav-actions .menu-button");
  await button(p,"Open menu").press("Enter");
  await visible(p,"dialog[open]");
  await checked(p,"Enlarged mobile menu");
  await resizeText(p,100);
  await p.locator("dialog").waitFor({state:"hidden"});
  await visible(p,".desktop-nav");
  assert.equal(await button(p,"Services").getAttribute("aria-expanded"),"false");
  await p.setViewportSize({width:320,height:688});
  await resizeText(p,200);
  await button(p,"Open menu").press("Enter");
  await visible(p,"dialog[open]");
  await checked(p,"Small screen menu at 200%");
  await key(p,"Escape");
  await active(p,".nav-actions .menu-button");
  await checked(p,"Small screen after closing menu");
},{width:1150,height:900});

await scenario("mascot-and-work",async p=>{
  const fetched=[];
  p.on("request",r=>fetched.push(r.url()));
  await visit(p,"/");
  const buddy=p.locator(".boost");
  await buddy.press("Enter");
  await p.getByText("Hi, I’m Boost!").waitFor();
  assert.equal(await p.locator(".boost-body").evaluate(el=>el.getAnimations().filter(a=>a.playState==="running").length),0);
  assert.equal(await p.locator(".credit-line a").count(),5);
  await p.locator('.hero a[href="#work"]').click();
  await p.waitForURL(base+"/#work");
  await p.locator(".invite-links a").first().focus();
  await key(p,"Tab");
  await active(p,".invite-links a:nth-child(2)");
  assert.equal(await p.locator(".invite-pile>div").nth(1).evaluate(el=>getComputedStyle(el).zIndex),"3");
  assert.ok(!fetched.some(url=>/\.glb|\.mp4/.test(url)),"3D assets or movies loaded on homepage");
  await p.locator(".selected .section-head a").click();
  await p.waitForURL(base+"/portfolio");
  const cards=p.locator(".project-card");
  await cards.first().waitFor();
  assert.equal(await cards.count(),13);
  await p.locator('.filters [href="/portfolio?type=ai"]').click();
  await p.waitForURL(base+"/portfolio?type=ai");
  await p.locator(".filters [aria-current]").filter({hasText:"AI"}).waitFor();
  assert.equal(await cards.count(),3);
  await cards.first().click();
  await p.waitForURL(base+"/portfolio/syndicate-ai");
  await p.goBack();
  await p.waitForURL(base+"/portfolio?type=ai");
  await p.locator(".filters a").first().click();
  await p.waitForURL(base+"/portfolio");
  await p.locator('a.project-card[href="/portfolio/ribers-suits"]').click();
  await p.waitForURL(base+"/portfolio/ribers-suits");
  await visible(p,".case-hero");
  assert.equal(await p.locator('.case :is(.decision-study,.case-experiment,a[href^="/lab/suit-studio"])').count(),0);
  assert.equal(await p.locator('.case-hero a[href="https://www.riberssuits.ca/"]').count(),1);
  assert.match(await p.locator(".story").innerText(),/fitting calendar/i);
  const links=await p.locator(".case a").evaluateAll(els=>els.filter(el=>el.origin===location.origin).map(el=>el.href));
  for(const href of new Set(links))assert.equal((await p.request.get(href,{maxRedirects:0})).status(),200,href);
});

await scenario("pointer-motion",async p=>{
  await visit(p,"/");
  await p.mouse.move(32,300,{steps:12});
  await p.waitForFunction(()=>document.querySelector(".boost").style.getPropertyValue("--eye-x")!=="");
  const start=await p.locator(".boost").getAttribute("style");
  await p.mouse.move(1170,370,{steps:8});
  await p.waitForFunction(old=>document.querySelector(".boost").getAttribute("style")!==old,start);
  await p.locator(".boost").click();
  assert.ok(await p.locator(".boost-body").evaluate(el=>el.getAnimations().some(a=>a.playState==="running")));
  await p.emulateMedia({reducedMotion:"reduce"});
  await p.waitForFunction(()=>!document.querySelector(".boost").style.getPropertyValue("--eye-x"));
},{motion:"no-preference"});

await scenario("search-review",async p=>{
  await visit(p,"/search-review");
  await p.locator('.intro a[href="/search-review/sample"]').click();
  await p.waitForURL(base+"/search-review/sample");
  await p.locator(".priority-list button").first().waitFor();
  assert.equal(await p.locator(".priority-list button").count(),3);
  // Speech input should work using the visible label on both sides of
  // the breakpoint where the full search terms become short titles.
  for (const width of [901,900,320]) {
    await p.setViewportSize({width,height:844});
    const labels=width>900
      ? ["01 suit alterations ottawa","02 hem trousers near me","03 jacket zipper repair"]
      : ["01 Alterations","02 Hems","03 Repairs"];
    for (const [i,label] of labels.entries()) {
      const choice=p.locator(".priority-list button").nth(i);
      assert.equal((await choice.innerText()).replace(/\s+/g," ").trim(),label);
      assert.equal(await button(p,label).count(),1);
    }
  }
  for(const [i,expected] of ["4.3%","5%","Unknown"].entries()) {
    await p.locator(".priority-list button").nth(i).press("Enter");
    await p.locator(".finding").nth(i).waitFor({state:"visible"});
    const current=p.locator(".finding:visible");
    assert.equal(await current.count(),1);
    assert.equal(await current.locator("tbody tr:last-child td").last().innerText(),expected);
    assert.match(await current.innerText(),/Sample change log/);
    await checked(p,"Sample finding "+(i+1));
  }
  await p.evaluate(()=>{window.print=()=>{window.didPrint=true;};});
  await click(p,"Print full audit");
  assert.ok(await p.evaluate(()=>window.didPrint));
  await p.emulateMedia({media:"print"});
  assert.equal(await p.locator(".finding:visible").count(),3);
  await p.emulateMedia({media:"screen"});
  await p.locator(".next-step a").click();
  await p.waitForURL(base+"/contact?service=search-review");
  await visible(p,".review-fields");
  assert.equal(await field(p,"service").inputValue(),"search-review");
},{...compact,width:320});

await scenario("journal-and-comparison",async p=>{
  await visit(p,"/blog");
  await p.locator('.filters [href="/blog?topic=seo"]').click();
  await p.waitForURL(base+"/blog?topic=seo");
  await p.locator(".filters a[aria-current]").filter({hasText:"SEO"}).waitFor();
  assert.equal(await p.locator(".journal-rows > li").count(),1);
  await p.locator(".journal-rows a").first().click();
  await p.waitForURL(base+"/blog/local-seo-strategies-that-actually-work");
  await p.locator(".story-nav nav :visible").first().waitFor();
  await p.locator('.story-nav a[href="#phone"]:visible').click();
  await p.waitForURL(/#phone$/);
  await p.evaluate(()=>{ Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copied=text;}},configurable:true}); });
  await click(p,"Copy article link");
  await p.getByText("Link copied").waitFor();
  assert.equal(await p.evaluate(()=>window.copied),"https://clickboost.ca/blog/local-seo-strategies-that-actually-work");
  await visit(p,"/compare/shopify-vs-woocommerce");
  const options=p.locator(".decision-choices button");
  const initial=await p.locator("#suggestion").innerText();
  await options.nth(1).press("Enter");
  assert.notEqual(await p.locator("#suggestion").innerText(),initial);
  await options.nth(2).click();
  assert.match(await p.locator("#suggestion").innerText(),/hardest order/);
  await checked(p,"Updated comparison");
});

await scenario("mobile-article",async p=>{
  await visit(p,"/blog/wordpress-vs-nextjs#flexibility-and-content-management");
  await p.waitForFunction(()=>window.scrollY>0);
  const target=await p.locator("#flexibility-and-content-management").boundingBox();
  assert.ok(target.y>=0 && target.y<100);
  await p.locator(".story-nav summary").click();
  await p.locator('.story-nav a[href="#test"]:visible').tap();
  await p.waitForURL(/#test$/);
  await p.evaluate(()=>{ Object.defineProperty(navigator,"clipboard",{value:undefined,configurable:true}); });
  await click(p,"Copy article link");
  await visible(p,".article-share input");
  assert.equal(await p.locator(".article-share input").inputValue(),"https://clickboost.ca/blog/wordpress-vs-nextjs");
},compact);

async function fillFields(page, values) {
  for(const [name,value] of Object.entries(values))await field(page,name).fill(value);
}
const person={name:"Sample Visitor",email:"visitor@example.invalid"};
const review={url:"example.ca/alterations",priority:"Suit alterations",market:"Ottawa",action:"Book a fitting"};

await scenario("project-inquiry",async p=>{
  await visit(p,"/contact");
  await p.waitForFunction(()=>document.querySelector(".inquiry").noValidate);
  const start=interactions.length;
  await click(p,"Send message");
  await active(p,"#service");
  assert.equal(await p.locator('[aria-invalid="true"]').count(),4);
  assert.equal(interactions.length,start);
  await checked(p,"Empty project");
  await field(p,"service").selectOption("app-development");
  await fillFields(p,{...person,message:"Build a scheduling tool for our team."});
  await p.locator(".optional-details summary").press("Enter");
  await fillFields(p,{company:"Fictional Studio",phone:"555 0100",budget:"To discuss"});
  await checked(p,"Expanded project form");
  await click(p,"Send message");
  await active(p,"#name");
  assert.equal(await p.locator("#error-name").innerText(),"Please verify this name.");
  await field(p,"name").fill("Updated Visitor");
  await click(p,"Send message");
  await p.getByText("Delivery unavailable for this test.",{exact:false}).waitFor();
  assert.equal(await field(p,"phone").inputValue(),"555 0100");
  await checked(p,"Email provider failed");
  await click(p,"Send message");
  await p.getByText(/couldn’t confirm delivery/).waitFor();
  assert.equal(await field(p,"name").inputValue(),"Updated Visitor");
  await click(p,"Send message");
  await active(p,".form-success");
  assert.equal(interactions.length,start+4);
  assert.equal(interactions.at(-1).service,"app-development");
  assert.ok(!interactions.at(-1).fields.includes("priority"));
  await checked(p,"Project confirmation");
  await click(p,"Send another message");
  assert.equal(await field(p,"service").inputValue(),"");
  assert.equal(await field(p,"name").inputValue(),"");
},{submit:mockHandler([400,503,"offline",200])});

await scenario("review-inquiry",async p=>{
  await visit(p,"/contact?service=search-review");
  await p.waitForFunction(()=>document.querySelector(".inquiry").noValidate);
  await fillFields(p,{...person,url:"not a URL"});
  const start=interactions.length;
  await click(p,"Request a review");
  await active(p,"#url");
  assert.equal(await p.locator('[aria-invalid="true"]').count(),4);
  assert.equal(interactions.length,start);
  await checked(p,"Invalid review URL");
  await screenshot(p,"review-errors-390",true);
  await fillFields(p,review);
  await field(p,"service").selectOption("seo");
  assert.ok(await p.locator(".review-fields").isHidden());
  assert.ok(await field(p,"url").isDisabled());
  assert.ok(await field(p,"message").evaluate(el=>el.required));
  await field(p,"service").selectOption("search-review");
  await visible(p,".review-fields");
  for(const [name,value] of Object.entries(review))assert.equal(await field(p,name).inputValue(),value);
  await click(p,"Request a review");
  await active(p,".form-success");
  assert.equal(interactions.length,start+1);
  assert.equal(interactions.at(-1).service,"search-review");
  for(const name of Object.keys(review))assert.ok(interactions.at(-1).fields.includes(name));
  await checked(p,"Mobile review confirmation");
  await screenshot(p,"review-confirmation-390",true);
},{...compact,submit:mockHandler([200])});

await scenario("journal-request",async p=>{
  await visit(p,"/blog#updates");
  await p.waitForFunction(()=>document.querySelector(".journal-form").noValidate);
  await field(p,"email").fill("invalid");
  await click(p,"Request updates");
  await active(p,"#email");
  await field(p,"email").fill(person.email);
  await click(p,"Request updates");
  await active(p,".form-success");
  assert.equal(interactions.at(-1).service,"journal");
  assert.deepEqual(interactions.at(-1).fields.sort(),["email","requestId","service","source","website"]);
  assert.match(await p.locator(".form-success").innerText(),/confirm your email/);
  await checked(p,"Journal confirmation");
  await click(p,"Use a different address");
  assert.equal(await field(p,"email").inputValue(),"");
},{...compact,submit:mockHandler([200])});

await scenario("without-javascript",async p=>{
  // requestAnimationFrame callbacks are unavailable when page scripts are disabled.
  await p.goto(base+"/search-review/sample");
  assert.equal(await p.locator(".finding:visible").count(),3);
  await geometry(p,errors);
  await p.goto(base+"/contact");
  await visible(p,".plain-nav");
  await p.locator('noscript a[href="/contact?service=search-review"]').click();
  await p.waitForURL(base+"/contact?service=search-review");
  await fillFields(p,{...person,...review});
  await geometry(p,errors);
  await click(p,"Request a review");
  await p.getByText("Received locally").waitFor();
  assert.equal(interactions.at(-1).service,"search-review");
  assert.ok(interactions.at(-1).fields.includes("market"));
},{...compact,script:false,submit:mockHandler(["native"])});

const displays={};
async function disableWebGL(page) {
  await page.addInitScript(()=>{
    Object.defineProperty(window,"WebGL2RenderingContext",{value:undefined});
    const context=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==="webgl2" ? null : context.call(this,type,...args);
    };
  });
}
async function checkMode(p,kind,forced) {
  const flat=await p.locator(".lab-tip").filter({hasText:/3D is unavailable/}).isVisible();
  displays[kind+(forced?"-fallback":"")]=flat?"illustration / still":"WebGL";
  if(forced || primary)assert.equal(flat,forced,kind+" display mode");
  return flat;
}
async function saveStage(p,name){
  if(!primary)return;
  await settleGraphics(p);
  await p.locator(".stage").screenshot({path:out+"/"+name+".png",animations:"disabled"});
}
const choose=(p,name,value)=>p.getByRole("combobox",{name,exact:true}).selectOption(value);

await scenario("suit-touch",async p=>{
  await visit(p,"/lab/suit-studio?look=5553");
  await pressed(p,"Signature");
  const frame=p.locator(".suit-portrait");
  await frame.scrollIntoViewIfNeeded();
  assert.equal(await frame.evaluate(el=>getComputedStyle(el).touchAction),"auto");
  await button(p,"Zoom in").tap();
  if(primary) {
    const cdp=await p.context().newCDPSession(p);
    const box=await frame.boundingBox();
    const x=box.x+box.width/2, y=box.y+box.height/2;
    const t0=Date.now()/1000;
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",timestamp:t0,touchPoints:[{x,y,id:0,radiusX:3,radiusY:3}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",timestamp:t0+0.08,touchPoints:[{x:x+45,y:y+20,id:0,radiusX:3,radiusY:3}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",timestamp:t0+0.2,touchPoints:[{x:x+45,y:y+20,id:0,radiusX:3,radiusY:3}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",timestamp:t0+0.24,touchPoints:[]});
    await p.waitForFunction(()=>parseFloat(document.querySelector(".suit-portrait").style.getPropertyValue("--focus-x"))<50);
  }
  await button(p,"Zoom out").tap();
  assert.equal(await frame.getAttribute("data-zoom"),"false");
  await pressed(p,"Signature");
  await checked(p,"Suit touch controls");
},compact);

for(const forced of [false,true]) {
  const suffix=forced?"-fallback":"";
  const options=forced?compact:{};
  await scenario("suit-studio"+suffix,async p=>{
    if(forced)await disableWebGL(p);
    await visit(p,"/lab/suit-studio?look=1150");
    const frame=p.locator(".suit-portrait");
    const mode=await frame.getAttribute("data-renderer");
    displays["suit"+suffix]=mode;
    if(forced || primary)assert.equal(mode,forced?"still":"relief");
    if(mode==="still")await p.getByText(/2D preview/).waitFor();
    await pressed(p,"Evening");
    await click(p,"Garden");
    await pressed(p,"Garden");
    await p.getByText("Garden selected.").waitFor();
    const first=await frame.screenshot();
    await click(p,"Burgundy");
    await pressed(p,"Burgundy");
    assert.ok(!first.equals(await frame.screenshot()),"Changing the jacket should repaint the portrait");
    await click(p.getByRole("group",{name:"Tie",exact:true}),"Navy");
    await click(p.getByRole("group",{name:"Pocket square",exact:true}),"Champagne");
    await click(p,"Pale blue");
    assert.equal(await frame.getAttribute("aria-label"),"Burgundy jacket, Navy tie, Champagne pocket square, Pale blue shirt");
    await p.evaluate(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copied=text;}}}));
    await click(p,"Copy link");
    await p.getByText("Look link copied.").waitFor();
    assert.equal(await p.evaluate(()=>window.copied),base+"/lab/suit-studio?look=4231");
    await click(p,"Compare");
    await pressed(p,"Compare");
    const slider=p.getByRole("slider");
    await slider.press("ArrowRight");
    assert.equal(await slider.inputValue(),"51");
    await visible(p,".suit-before canvas");
    assert.equal(await p.locator(".suit-divider").evaluate(el=>el.style.left),"51%");
    await checked(p,"Compare suit looks"+suffix);
    await frame.screenshot({path:out+"/suit-comparison"+suffix+".png"});
    await click(p,"Zoom in");
    await button(p,"Zoom out").press("ArrowLeft");
    assert.equal(await frame.evaluate(el=>el.style.getPropertyValue("--focus-x")),"46%");
    if(!forced) {
      await frame.hover({position:{x:60,y:50}});
      assert.ok(await frame.evaluate(el=>parseFloat(el.style.getPropertyValue("--focus-x"))<40));
    }
    await click(p,"Zoom out");
    const [download]=await Promise.all([p.waitForEvent("download",{timeout:35000}),click(p,"Save image")]);
    assert.equal(download.suggestedFilename(),"mario-uomo-suit-look.png");
    const file=out+"/suit-look"+suffix+".png";
    await download.saveAs(file);
    const bytes=await readFile(file);
    assert.equal(bytes.readUInt32BE(0),0x89504e47);
    assert.equal(bytes.readUInt32BE(16),1620);
    assert.equal(bytes.readUInt32BE(20),1080);
    await p.getByText("Look saved as a PNG.").waitFor();
    if(mode==="relief") {
      await frame.locator(".suit-live canvas").evaluate(el=>el.dispatchEvent(new Event("webglcontextlost",{cancelable:true})));
      await p.getByText(/2D preview/).waitFor();
      assert.equal(await frame.getAttribute("data-renderer"),"still");
      await pressed(p,"Burgundy");
      await click(p,"Olive");
      await pressed(p,"Olive");
    }
    await click(p,"Reset");
    await pressed(p,"Signature");
    assert.equal(await slider.count(),0);
  },options);

  await scenario("product-viewer"+suffix,async p=>{
    if(forced)await disableWebGL(p);
    const loaded=[];
    p.context().on("response",r=>{if(r.url().endsWith(".glb") && r.ok())loaded.push(r.url());});
    await visit(p,"/lab/product-viewer?model=31");
    await pressed(p,"Payment terminal");
    const flat=await checkMode(p,"product",forced);
    for(const [name,id] of [["Payment terminal","31"],["Emerald medal","54"],["Membership card","04"],["Sampler tray","160"],["Flame emblem","01"],["Glass jar","11"]]) {
      await click(p,name);
      await pressed(p,name);
      assert.equal(new URL(p.url()).searchParams.get("model"),id);
      await p.locator(".lab-tip").filter({hasNotText:/Loading/}).waitFor();
      if(flat) {
        await p.locator(".stage img").evaluate(el=>el.decode());
        assert.equal(await p.locator(".stage img").getAttribute("alt"),name);
      } else {
        await visible(p,".product-stage canvas");
        await saveStage(p,"model-"+id);
        await button(p,"Turn right").press("Enter");
        await click(p,"Zoom in");
        await click(p,"Zoom out");
        await click(p,"Reset view");
      }
    }
    if(flat)assert.equal(loaded.length,0);
    else {
      assert.equal(new Set(loaded).size,6);
      await choose(p,"Lighting","night");
      await click(p,"Spin");
      await pressed(p,"Pause spin");
      await click(p,"Pause spin");
      await click(p,"Turn left");
      await checked(p,"Product controls in dark lighting");
    }
    await saveStage(p,"product"+suffix);
    await checked(p,"Product selection"+suffix);
  },options);

  await scenario("room-studies"+suffix,async p=>{
    if(forced)await disableWebGL(p);
    await visit(p,"/lab/space-tour");
    if(forced)await p.getByText(/3D is unavailable/).waitFor();
    const flat=await checkMode(p,"room",forced);
    for(const [room,views] of [["Klas Studio",["Show kitchen","Tasting island","Dining room"]],["Elysian Wellness",["Cold plunge","Sauna","IV lounge"]]]) {
      await click(p,room);
      await pressed(p,room);
      await p.locator(".room-view[data-player]:not([data-player=loading])").waitFor({timeout:35000});
      for(const name of views) {
        const view=p.locator(".room-notes button").filter({hasText:name});
        await view.press("Enter");
        assert.equal(await view.getAttribute("aria-pressed"),"true");
        if(flat) {
          const img=p.locator(".room-stage img");
          await img.evaluate(el=>el.decode());
          assert.ok((await img.getAttribute("alt")).includes(name));
        } else {
          await click(p,"Turn left");
          await click(p,"Turn right");
        }
      }
      await p.locator(".room-notes button").first().click();
      if(!flat) {
        await click(p,"Point cloud");
        await pressed(p,"Point cloud");
        await saveStage(p,room.split(" ")[0]+"-points");
        await click(p,"Solid");
        await pressed(p,"Solid");
      }
      await checked(p,room+" model"+suffix);
    }
  },options);
}

await scenario("booking-path",async p=>{
  await visit(p,"/lab/booking-path");
  const count=()=>p.locator(".booking-report li").count();
  await pressed(p,"General link");
  await choose(p,"What are you looking for?","contrast");
  assert.equal(await count(),2);
  await click(p,"Book online");
  await active(p,".booking-sim h2");
  assert.equal(await count(),3);
  await click(p,"Physiotherapy");
  await p.locator(".booking-sim [role=status]").waitFor();
  await checked(p,"Incorrect treatment prompt");
  await click(p,"Contrast therapy");
  await click(p,"Mon, 9 am");
  await click(p,"Change time");
  await click(p,"Fri, 3 pm");
  assert.match(await p.locator(".booking-sim").innerText(),/Fri, 3 pm/);
  await click(p,"Confirm demo");
  assert.equal(await count(),4);
  await checked(p,"Simulated booking confirmation");
  await click(p,"Try the direct link");
  await pressed(p,"Direct link");
  await button(p,"See available times").tap();
  await p.locator(".booking-sim h2").filter({hasText:"Choose a time"}).waitFor();
  assert.equal(await count(),3);
  await click(p,"Wed, 1 pm");
  await click(p,"Confirm demo");
  assert.equal(await count(),4);
  await screenshot(p,"booking-390",true);
  await click(p,"Restart demo");
  assert.equal(await count(),2);
},compact);

await scenario("mobile-lab-controls",async p=>{
  await visit(p,"/lab/suit-studio");
  const inView=async (name)=>{
    const bounds=await p.locator(".stage,.suit-portrait").boundingBox();
    assert.ok(bounds.y>=-1 && bounds.y+bounds.height<=844,name+" is out of view");
    await checked(p,name);
  };
  await button(p,"Burgundy").tap();
  await button(p,"Pale blue").tap();
  await pressed(p,"Pale blue");
  await inView("Mobile suit");
  await screenshot(p,"phone-suit-editor");
  await button(p,"Blush").focus();
  for(let i=0;i<34;i++) {
    await key(p,"Shift+Tab");
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const focus=await p.evaluate(()=>{
      const el=document.activeElement;
      if(!el?.closest(".lab-layout"))return "outside";
      const r=el.getBoundingClientRect();
      const target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      if(!el.contains(target))return el.getAttribute("aria-label") || el.innerText.slice(0,40) || el.nodeName;
    });
    if(focus==="outside")break;
    assert.ok(!focus,"Obscured focused element "+focus);
  }
  await visit(p,"/lab/product-viewer");
  await button(p,"Sampler tray").tap();
  await p.locator(".lab-tip").filter({hasNotText:/Loading/}).waitFor();
  await pressed(p,"Sampler tray");
  await inView("Mobile product");
  await screenshot(p,"phone-product");
  await visit(p,"/lab/space-tour");
  await p.locator(".room-notes button").last().tap();
  await p.locator(".room-notes img").evaluate(el=>el.decode());
  await inView("Mobile room");
  await screenshot(p,"phone-room");
  await visit(p,"/lab/motion");
  await p.locator(".motion-lab").evaluate(el=>el.scrollIntoView());
  await screenshot(p,"phone-motion");
  for(const pair of ["Glass jar","Loyalty card","Portrait","Widescreen"]) {
    await button(p,pair).tap();
    const [first,last]=await p.locator("video").evaluateAll(els=>els.map(el=>el.getBoundingClientRect()));
    assert.ok(last.bottom-first.top<844,pair+" clips cannot be compared on a phone");
    await geometry(p,errors);
  }
},compact);

await scenario("motion-pairs",async p=>{
  await visit(p,"/lab/motion");
  const videos=p.locator("video");
  const supported=await videos.first().evaluate(el=>el.canPlayType('video/mp4; codecs="avc1.4D401F"'));
  displays.motion=supported ? "playback" : "posters";
  if(primary)assert.ok(supported);
  for(const name of ["Glass jar","Loyalty card","Portrait","Widescreen"]) {
    await click(p,name);
    await pressed(p,name);
    assert.equal(await videos.count(),2);
    assert.ok(await videos.evaluateAll(els=>els.every(el=>el.controls && el.paused && !el.autoplay && el.muted)));
    if(supported) {
      await click(p,"Play both from start");
      await p.waitForFunction(()=>[...document.querySelectorAll("video")].every(el=>el.currentTime>.08 && el.videoWidth>0));
      await click(p,"Pause both");
      assert.ok(await videos.evaluateAll(els=>els.every(el=>el.paused && !el.error)));
    } else {
      await videos.evaluateAll(els=>Promise.all(els.map(el=>{const img=new Image();img.src=el.poster;return img.decode();})));
    }
    await checked(p,"Motion "+name);
    if(name==="Portrait" && primary)await p.locator(".motion-lab").screenshot({path:out+"/motion-paused.png"});
  }
});


await scenario("navigation-and-restoration",async p=>{
  await visit(p,"/");
  await p.locator('.hero a[href="#work"]').click();
  await p.waitForURL(base+"/#work");
  await p.waitForFunction(()=>scrollY>300);
  const at=await p.evaluate(()=>scrollY);
  await p.locator('#work a[href="/portfolio/mariouomo"]').click();
  await p.waitForURL(base+"/portfolio/mariouomo");
  await p.locator(".case-hero").waitFor();
  await p.waitForTimeout(240);
  assert.equal(await p.evaluate(()=>scrollY),0);
  await p.goBack();
  await p.waitForURL(base+"/#work");
  await p.waitForFunction(y=>Math.abs(scrollY-y)<5,at,{timeout:3000});
},compact);

await scenario("home-intake-and-draft",async p=>{
  await visit(p,"/");
  const input=p.locator("#start-page");
  await input.fill("not a url");
  await input.press("Enter");
  await visible(p,"#start-page[aria-invalid=true]");
  await active(p,"#start-page");
  await checked(p,"Homepage URL validation");
  await input.fill("Example.ca/alterations?omit=my-private-test#local");
  await input.press("Enter");
  await p.waitForURL(base+"/contact?service=search-review");
  await p.waitForFunction(()=>document.querySelector(".inquiry")?.noValidate);
  assert.equal(await field(p,"url").inputValue(),"https://example.ca/alterations");
  assert.equal(await p.evaluate(()=>scrollY),0);
  await fillFields(p,{...person,priority:review.priority,market:review.market,action:review.action,message:"Example draft details."});
  await p.locator(".optional-details summary").press("Enter");
  await fillFields(p,{company:"Sample Company",phone:"555 0100",budget:"To discuss"});
  const answers=()=>p.locator("form").evaluate(el=>Object.fromEntries(new FormData(el)));
  const entered=await answers();
  await checked(p,"Filled review draft");
  for(const path of ["back","link"]) {
    await p.locator(".sample-link").press("Enter");
    await p.waitForURL(base+"/search-review/sample");
    await visible(p,".chosen");
    if(path==="back")await p.goBack();
    else await p.locator(".next-step a").click();
    await p.waitForURL(base+"/contact?service=search-review");
    await p.waitForFunction(()=>document.querySelector(".inquiry")?.noValidate);
    assert.deepEqual(await answers(),entered);
    assert.ok(await p.locator(".optional-details").evaluate(el=>el.open));
    const browserData=await p.evaluate(()=>JSON.stringify([location.href,localStorage,sessionStorage,document.cookie,history.state]));
    assert.doesNotMatch(browserData,/example\.ca|Visitor|555 0100|Ottawa|my-private-test|alterations/i);
  }
  await screenshot(p,"draft-restored",true);
  await click(p,"Discard draft");
  await click(p,"Keep editing");
  assert.deepEqual(await answers(),entered);
  await click(p,"Discard draft");
  await click(p,"Yes, clear");
  await active(p,"#service");
  assert.equal(await field(p,"url").inputValue(),"");
  assert.equal(await field(p,"company").inputValue(),"");
  assert.equal(await p.locator(".draft-note").count(),0);
},compact);

await scenario("no-bookmarked-success",async p=>{
  for(const path of ["/contact?status=sent","/contact?service=search-review&status=sent","/blog?updates=1&status=sent#updates"]){
    await visit(p,path);
    assert.equal(await p.locator(".form-success").count(),0);
    await visible(p,"form");
  }
});

for(const status of [200,503]) {
  let release;
  const deferred=new Promise(resolve=>{release=resolve;});
  const handle=mockHandler([status]);
  await scenario("request-after-navigation-"+status,async p=>{
    await visit(p,"/contact?service=search-review");
    await p.waitForFunction(()=>document.querySelector(".inquiry").noValidate);
    await fillFields(p,{...person,...review,url:review.url+"?personal=discard#private"});
    const request=p.waitForRequest(r=>r.method()==="POST" && r.url()===base+"/api/contact");
    await click(p,"Request a review");
    assert.equal((await request).postDataJSON().url,"https://example.ca/alterations");
    assert.ok(await field(p,"name").isDisabled());
    await p.locator(".sample-link").click();
    await p.waitForURL(base+"/search-review/sample");
    await visible(p,".chosen");
    release();
    const result=p.locator(".submission-update");
    await result.waitFor();
    assert.doesNotMatch(await result.innerText(),/Visitor|example|Ottawa|discard|private/);
    await checked(p,"Delayed response "+status);
    if(status===200) {
      assert.match(await result.innerText(),/reply by email/);
      await click(p,"Dismiss project inquiry update");
      await active(p,"#main-content");
      await p.locator(".next-step a").click();
      await p.waitForURL(base+"/contact?service=search-review");
      assert.equal(await field(p,"email").inputValue(),"");
    } else {
      assert.match(await result.innerText(),/couldn’t confirm/);
      await result.locator("a").press("Enter");
      await p.waitForURL(base+"/contact#brief");
      assert.equal(await field(p,"email").inputValue(),person.email);
      assert.equal(await field(p,"service").inputValue(),"search-review");
      assert.ok(await button(p,"Request a review").isEnabled());
    }
    assert.equal(await result.count(),0);
  },{...compact,submit:async route=>{await deferred;return handle(route);}});
  release();
}

await scenario("sample-sequence",async p=>{
  await visit(p,"/search-review/sample");
  const h=await p.locator(".chosen h2").boundingBox();
  assert.ok(h.y+h.height<844,"First recommendation must fit the phone screen");
  for(const id of ["hems","repairs"]) {
    await button(p,"Next finding").press("Enter");
    await active(p,"#finding-"+id+" h2");
    assert.equal(await p.locator(".finding:visible").count(),1);
    assert.ok((await p.locator(".chosen h2").boundingBox()).y<180);
  }
  await click(p,"Previous");
  await active(p,"#finding-hems h2");
  await checked(p,"Next and previous audit findings");
},compact);

await scenario("demo-to-inquiry",async p=>{
  await visit(p,"/lab/suit-studio");
  await p.locator(".next-step a").click();
  await p.waitForURL(base+"/contact?service=web-development&from=lab-suit-studio");
  assert.equal(await field(p,"service").inputValue(),"web-development");
  const box = p.locator(".brief-reference input");
  assert.equal(await box.inputValue(),"lab-suit-studio");
  assert.ok(await box.isChecked());
  await box.press("Space");
  assert.ok(!await box.isChecked());
  await field(p,"service").selectOption("app-development");
  await fillFields(p,{...person,message:"We need a configurator for a storefront."});
  await checked(p,"Unlinked reference");
  await click(p,"Send message");
  await active(p,".form-success");
  assert.ok(!interactions.at(-1).fields.includes("reference"));
  assert.equal(interactions.at(-1).service,"app-development");
  await p.locator(".site-header .brand:visible").click();
  await p.waitForURL(base+"/");
  await p.locator(".hero .action-blue").click();
  await p.waitForURL(base+"/contact");
  assert.equal(await field(p,"name").inputValue(),"");
  assert.equal(await p.locator(".draft-note").count(),0);
},{...compact,submit:mockHandler([200])});

await scenario("article-and-brief-isolation",async p=>{
  await visit(p,"/contact?service=seo");
  await field(p,"email").fill("personal@example.invalid");
  await p.locator("a#footer-email").click();
  await p.waitForURL(base+"/blog#updates");
  assert.equal(await field(p,"email").inputValue(),"");
  await field(p,"email").fill("news@example.invalid");
  await p.goBack();
  await p.waitForURL(base+"/contact?service=seo");
  assert.equal(await field(p,"email").inputValue(),"personal@example.invalid");
  await p.locator("a#footer-email").click();
  await p.waitForURL(base+"/blog#updates");
  assert.equal(await field(p,"email").inputValue(),"news@example.invalid");
},compact);

await scenario("switch-project-context",async p=>{
  await visit(p,"/contact?service=seo");
  await p.waitForFunction(()=>document.querySelector("form")?.noValidate);
  await p.locator("summary").first().click();
  assert.equal(await p.locator(".draft-note").count(),0);
  await fillFields(p,{...person,company:"Demo Studio",message:"We are testing a support flow."});
  const follow=async slug=>{
    await p.locator('.desktop-nav a[href="/lab"]').click();
    await p.waitForURL(base+"/lab");
    await p.locator('.lab-index a[href="/lab/'+slug+'"]').click();
    await p.waitForURL(base+"/lab/"+slug);
    await p.locator(".next-step a").click();
    await p.waitForURL(/\/contact\?service=/);
    await visible(p,".switch-brief");
  };
  await follow("store-pickup");
  assert.equal(await field(p,"service").inputValue(),"seo");
  assert.equal(await p.locator(".brief-reference").count(),0);
  await checked(p,"Choice of new reference or saved brief");
  await click(p,"Keep my draft");
  await active(p,"#service");
  assert.equal(await field(p,"service").inputValue(),"seo");
  await follow("brief-builder");
  await click(p,"Switch brief");
  await active(p,"#service");
  assert.equal(await field(p,"service").inputValue(),"ai-implementation");
  assert.equal(await field(p,"reference").inputValue(),"lab-brief-builder");
  assert.equal(await field(p,"company").inputValue(),"Demo Studio");
  assert.equal(await field(p,"email").inputValue(),person.email);
  assert.ok(await p.locator(".optional-details").evaluate(el=>el.open));
  await click(p,"Send message");
  await active(p,".form-success");
  await click(p,"Send another message");
  assert.equal(await field(p,"name").inputValue(),"");
  assert.equal(await p.locator(".draft-note").count(),0);
},{submit:mockHandler([200])});

await scenario("limited-crypto",async p=>{
  await p.addInitScript(()=>Object.defineProperty(Crypto.prototype,"randomUUID",{value:undefined}));
  await visit(p,"/");
  await p.locator("#start-page").fill("example.ca/start");
  await click(p,"Start a request");
  await p.waitForURL(base+"/contact?service=search-review");
  const first=await field(p,"requestId").inputValue();
  assert.match(first,/^[0-9a-f-]{36}$/);
  await fillFields(p,{...person,...review});
  await click(p,"Request a review");
  await active(p,".form-success");
  await click(p,"Send another message");
  assert.notEqual(await field(p,"requestId").inputValue(),first);
  assert.equal(await field(p,"email").inputValue(),"");
},{...compact,submit:mockHandler([200])});

for(const forced of [false,true]) {
  await scenario("flagship-tailoring"+(forced?"-fallback":""),async p=>{
    if(forced)await disableWebGL(p);
    await visit(p,"/portfolio/mariouomo");
    const study=p.locator(".tailoring-study");
    const link=study.getByRole("link",{name:"Open this look in Suit Studio"});
    if(forced || primary)assert.equal(await study.locator(".suit-portrait").getAttribute("data-renderer"),forced?"still":"relief");
    assert.equal(await p.locator(".case-screen").count(),0);
    assert.equal(await link.getAttribute("href"),"/lab/suit-studio?look=0050");
    await study.getByRole("button",{name:/Navy & champagne/}).click();
    assert.equal(await link.getAttribute("href"),"/lab/suit-studio?look=0230");
    await study.getByRole("button",{name:/Matching dark emerald/}).click();
    await checked(p,"Case styling study");
    await link.click();
    await p.waitForURL(base+"/lab/suit-studio?look=0440");
    await button(p,"Save image").waitFor();
    await visible(p,".suit-live canvas");
    for(const part of ["Tie","Pocket square"])await pressed(p.getByRole("group",{name:part,exact:true}),"Dark emerald");
    await pressed(p,"Midnight navy");
    await pressed(p,"White");
  },forced?compact:{});
}

await scenario("flagship-retail-and-ai",async p=>{
  await visit(p,"/portfolio/high-ties");
  const stock=()=>p.locator(".counter-ticket dd").allTextContents();
  assert.deepEqual(await stock(),["3","3","0"]);
  await click(p,"Reserve");
  assert.deepEqual(await stock(),["2","3","1"]);
  await click(p,"Collect");
  assert.deepEqual(await stock(),["2","2","0"]);
  await checked(p,"Counter exercise");
  await visit(p,"/portfolio/spec-bot");
  await click(p,"2 hours before");
  assert.match(await p.locator(".review-annotation").innerText(),/still choose/);
  await click(p,"24 hours before");
  assert.match(await p.locator(".review-annotation").innerText(),/must contact/);
  await checked(p,"Case decision");
},compact);

await scenario("classifier-to-signoff",async p=>{
  await visit(p,"/lab/brief-builder");
  await click(p,"Approve brief");
  await active(p,"#draft-cutoff");
  await checked(p,"Missing cutoff");
  await p.locator("#draft-cutoff").selectOption("2 hours before");
  await click(p,"Approve brief");
  await active(p,"[data-lab=brief-builder] h2");
  assert.match(await p.locator("[data-lab] ol").innerText(),/Verify/);
  await checked(p,"Approved local brief");
  await screenshot(p,"approved-brief",true);
  const file=p.waitForEvent("download");
  await click(p,"Save brief");
  const download=await file;
  assert.equal(download.suggestedFilename(),"reviewed-appointment-brief.txt");
  const text=await readFile(await download.path(),"utf8");
  assert.match(text,/two hours/);
  assert.match(text,/preserve the original appointment/);
  await click(p,"Edit decisions");
  await active(p,"#draft-topic");
  await p.locator("#draft-actor").selectOption("A staff member");
  await p.locator("#draft-cutoff").selectOption("24 hours before");
  await click(p,"Approve brief");
  assert.match(await p.locator("[data-lab] ol").innerText(),/staff permissions/);
  await click(p,"Tickets");
  assert.equal(await p.locator("#draft-actor").inputValue(),"");
  assert.equal(await p.locator("#draft-cutoff").inputValue(),"Before check-in");
  await click(p,"Pickup");
  assert.equal(await p.locator("#draft-topic").inputValue(),"pickup");
  await p.locator("#demo-request").fill("A paint calculator.");
  assert.equal(await p.locator("#draft-topic").inputValue(),"");
  await click(p,"Approve brief");
  await active(p,"#draft-topic");
  await checked(p,"Unclassified local request");
  await click(p,"Reset");
  assert.equal(await p.locator("#draft-topic").inputValue(),"appointment");
},compact);

await scenario("retail-pickup",async p=>{
  await visit(p,"/lab/store-pickup");
  const counts=()=>p.locator("[data-lab] dd").allTextContents();
  assert.deepEqual(await counts(),["3","0","3"]);
  await click(p,"Olive");
  await visible(p,"[data-lab] [role=status]");
  await checked(p,"Unavailable item");
  await click(p,"Try The Glebe");
  await p.waitForFunction(()=>document.activeElement?.textContent?.trim()==="Reserve one");
  assert.deepEqual(await counts(),["4","0","4"]);
  await click(p,"Reserve one");
  assert.deepEqual(await counts(),["4","1","3"]);
  await active(p,"[data-lab] h2");
  const nextAction=await button(p,"Mark as packed").boundingBox();
  assert.ok(nextAction.y>=0 && nextAction.y+nextAction.height<=p.viewportSize().height,"Next staff action should be on screen");
  await checked(p,"Order reserved");
  await click(p,"Mark as packed");
  await click(p,"Cancel order");
  assert.deepEqual(await counts(),["4","0","4"]);
  await click(p,"Start over");
  await click(p,"Poppy");
  await click(p,"Reserve one");
  await click(p,"Mark as packed");
  await screenshot(p,"item-held",true);
  await click(p,"Complete pickup");
  assert.deepEqual(await counts(),["0","0","0"]);
  await checked(p,"Order complete");
  await click(p,"Reset demo");
  await active(p,"[aria-label=Cobalt]");
  assert.deepEqual(await counts(),["3","0","3"]);
},compact);

await scenario("redesign-comparison",async p=>{
  await visit(p,"/lab/page-redesign");
  const slider=p.getByRole("slider");
  await slider.press("Home");
  await pressed(p,"After");
  assert.equal(await slider.inputValue(),"0");
  await slider.press("End");
  await pressed(p,"Before");
  await slider.press("ArrowLeft");
  assert.equal(await slider.inputValue(),"99");
  await click(p,"Compare");
  assert.equal(await slider.inputValue(),"47");
  await click(p,"Next step");
  await pressed(p,"Next step");
  await checked(p,"Design comparison");
  await slider.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
  const box=await slider.boundingBox();
  assert.ok(box.y>=0 && box.y+box.height<=p.viewportSize().height);
  await p.mouse.move(box.x+box.width*.47,box.y+box.height*.5);
  await p.mouse.down();
  await p.mouse.move(box.x+box.width*.71,box.y+box.height*.5,{steps:7});
  await p.mouse.up();
  assert.ok(+await slider.inputValue()>65);
  await click(p,"After");
  await screenshot(p,"after-design",true);
  await p.locator('[data-lab] a[href="/search-review/sample"]').click();
  await p.waitForURL(base+"/search-review/sample");
});

const showroomState=async p=>{
  const stage=p.locator("[data-experiment=taycan] [data-state]");
  await p.locator("[data-experiment=taycan] [data-state]:not([data-state=loading])").waitFor({timeout:35000});
  return stage.getAttribute("data-state");
};
const season={summer:"21″ Summer Black & machined silver",winter:"20″ Winter Gold"};
async function savePhoto(p,setting){
  const size=await p.locator("[data-experiment=taycan] canvas").evaluate(el=>[el.clientWidth,el.clientHeight]);
  const [download]=await Promise.all([
    p.waitForEvent("download",{timeout:35000}),click(p,"Save photo"),
  ]);
  assert.equal(download.suggestedFilename(),"taycan-4s-"+setting+".png");
  const file=out+"/photo-"+setting+".png";
  await download.saveAs(file);
  const bytes=await readFile(file);
  assert.equal(bytes.readUInt32BE(0),0x89504e47);
  const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);
  assert.ok(Math.abs(w/h-size[0]/size[1])<.003,"Photo should preserve the view");
  assert.ok(w*h>2_000_000 && w*h<3_760_000);
  assert.ok(bytes.length>150000,"Download should include a rendered scene");
  await p.getByText("Photo ready as a PNG.").waitFor({state:"attached"});
}

await scenario("showroom-entry-and-contact",async p=>{
  const requested=[];
  p.context().on("request",request=>requested.push(new URL(request.url()).pathname));
  await visit(p,"/");
  const featured=p.locator('.invite-links a[href="/lab/taycan"]');
  await featured.scrollIntoViewIfNeeded();
  assert.equal(await p.locator('.invite-links a').first().getAttribute('href'),"/lab/taycan");
  assert.ok(!requested.some(url=>/\.glb$|\.mp4$/.test(url)));
  await p.locator('.lab-invite .action-light').click();
  await p.waitForURL(base+"/lab");
  const car=p.locator('.lab-index a[href="/lab/taycan"]');
  await car.waitFor();
  assert.equal(await p.locator('.lab-index a').count(),9);
  assert.ok(!requested.some(url=>/\.glb$|\.mp4$/.test(url)));
  await car.click();
  await p.waitForURL(base+"/lab/taycan");
  const state=await showroomState(p);
  assert.ok(["ready","offline"].includes(state),"Showroom failed to load");
  assert.equal(requested.filter(url=>url.endsWith("taycan.glb")).length,state==="ready"?1:0);
  await p.locator(".next-step a").click();
  await p.waitForURL(base+"/contact?service=web-development&from=lab-taycan");
  assert.equal(await field(p,"service").inputValue(),"web-development");
  assert.equal(await field(p,"reference").inputValue(),"lab-taycan");
  await checked(p,"Showroom web inquiry");
},compact);

for (const forced of [false,true]) {
  const name=forced?"showroom-fallback":"showroom";
  await scenario(name,async p=>{
    const received=[];
    p.context().on("request",r=>received.push(new URL(r.url()).pathname));
    if(forced) await disableWebGL(p);
    await visit(p,"/lab/taycan");
    const stage=p.locator("[data-experiment=taycan] [data-state]");
    const canvas=stage.locator("canvas");
    const state=await showroomState(p);
    displays[name]=state;
    assert.ok(["ready","offline"].includes(state));
    if(forced || primary)assert.equal(state,forced?"offline":"ready");
    await pressed(p,season.summer);
    const cameraButtons=p.getByRole("group",{name:"Camera views"}).getByRole("button");
    assert.equal(await cameraButtons.count(),6);
    const still=async()=>{
      await settleGraphics(p);
      return canvas.screenshot({animations:"disabled"});
    };
    if(state==="offline"){
      assert.ok(!received.some(path=>path.endsWith("taycan.glb")));
      assert.ok(!await canvas.isVisible());
      assert.equal(await canvas.getAttribute("tabindex"),"-1");
      const loaded=new Set();
      for(const lighting of ["Studio lighting","Dusk lighting"]){
        await click(p,lighting);
        await pressed(p,lighting);
        for(const [key,label] of Object.entries(season)) {
          await click(p,label);
          await pressed(p,label);
          for(let i=0;i<6;i++){
            const control=cameraButtons.nth(i);
            await control.click();
            assert.equal(await control.getAttribute("aria-pressed"),"true");
            const poster=stage.locator("img");
            await poster.evaluate(image=>image.decode());
            const file=await poster.getAttribute("src");
            const dusk=lighting==="Dusk lighting";
            assert.equal(file.endsWith("-dusk.webp"),dusk);
            assert.ok(i===0 && key==="summer" && !dusk ? file.endsWith("/cover.webp") : file.includes("/"+key+"-"));
            loaded.add(file);
          }
        }
      }
      assert.equal(loaded.size,24);
      await click(p,"Profile");
      await screenshot(p,"showroom-no-webgl",true);
      await checked(p,"Taycan stills");
      await click(p,"Retry 3D");
      assert.equal(await showroomState(p),"offline");
      await pressed(p,"Profile");
      await pressed(p,season.winter);
      await pressed(p,"Dusk lighting");
      return;
    }
    assert.equal(received.filter(path=>path.endsWith("taycan.glb")).length,1);
    await checked(p,"Taycan studio");
    await p.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    await screenshot(p,"showroom-studio");
    const scrollPast = () => canvas.evaluate(node => node.dispatchEvent(
      new WheelEvent("wheel", { bubbles:true, cancelable:true, deltaY:-90 })
    ));
    await p.evaluate(() => document.activeElement?.blur());
    assert.equal(await scrollPast(),true,"An untouched showroom should allow page scrolling");
    await canvas.focus();
    await active(p,'[data-experiment=taycan] canvas');
    assert.equal(await scrollPast(),false,"A focused showroom should zoom");
    await key(p,"Home");
    await key(p,"ArrowLeft");
    assert.equal(await p.locator('[aria-label="Camera views"] button[aria-pressed=true]').count(),0);
    await key(p,"Home"); await pressed(p,"Overview");
    await key(p,"Space"); await pressed(p,"Pause");
    await key(p,"Space");
    assert.equal(await button(p,"Spin").getAttribute("aria-pressed"),"false");
    await key(p,"+"); await key(p,"-");
    await click(p,"Turn left");await click(p,"Turn right");
    await click(p,"Reset view");
    await pressed(p,"Overview");
    const box=await canvas.boundingBox();
    await p.mouse.move(box.x+.43*box.width,box.y+.48*box.height);
    await p.mouse.down();
    await p.mouse.move(box.x+.62*box.width,box.y+.55*box.height,{steps:4});
    await p.mouse.up();
    assert.equal(await button(p,"Overview").getAttribute("aria-pressed"),"false");
    for(const angle of ["Profile","Front","Roof","Rear","Wheel detail"]){
      await click(p,angle);await pressed(p,angle);
      if(primary && ["Profile","Rear","Wheel detail"].includes(angle)){
        await settleGraphics(p);
        await stage.screenshot({path:out+"/taycan-"+angle.toLowerCase().replace(" ","-")+".png",animations:"disabled"});
      }
    }
    const summer=await still();
    await click(p,season.winter);await pressed(p,season.winter);
    const winter=await still();
    assert.ok(!winter.equals(summer),"Wheel geometry must change in the scene");
    await stage.screenshot({path:out+"/taycan-gold.png",animations:"disabled"});
    await click(p,"Overview");
    await click(p,"Dusk lighting");await pressed(p,"Dusk lighting");
    await settleGraphics(p);
    await checked(p,"Taycan dusk with winter wheels");
    await screenshot(p,"showroom-dusk",true);
    await savePhoto(p,"winter-dusk");
    await click(p,"Studio lighting");
    await click(p,season.summer);
    for (let i=0;i<8 && await button(p,"Zoom in").isEnabled();i++)await click(p,"Zoom in");
    assert.equal(await button(p,"Zoom in").getAttribute("aria-disabled"),"true");
    await click(p,"Reset view");
    assert.equal(await button(p,"Zoom in").getAttribute("aria-disabled"),"false");
    for(let i=0;i<3 && await button(p,"Zoom out").isEnabled();i++)await click(p,"Zoom out");
    assert.equal(await button(p,"Zoom out").getAttribute("aria-disabled"),"true");
    await click(p,"Reset view");
    if(primary && await button(p,"Full screen").isVisible()){
      await click(p,"Full screen");
      await button(p,"Exit full screen").waitFor();
      assert.equal(await p.evaluate(()=>Boolean(document.fullscreenElement)),true);
      await click(p,"Exit full screen");
      await button(p,"Full screen").waitFor();
    }
    await p.setViewportSize({width:390,height:844});
    await p.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    await settleGraphics(p);
    await screenshot(p,"showroom-390");
    await checked(p,"Taycan narrow controls");
    await p.setViewportSize({width:320,height:680});
    await resizeText(p,200);
    await checked(p,"Taycan small phone at 200% text");
  },forced?compact:{width:1440,height:930});
}

for (const reason of ["unsupported","denied"]) await scenario("showroom-expand-"+reason,async p=>{
  await p.addInitScript(reason=>{
    Object.defineProperty(document,"fullscreenEnabled",{value:reason==="denied"});
    Object.defineProperty(HTMLElement.prototype,"requestFullscreen",{value:reason==="unsupported" ? undefined :
      ()=>Promise.reject(new DOMException("Unavailable on this device"))});
  },reason);
  if(reason==="denied")await disableWebGL(p);
  await visit(p,"/lab/taycan?wheels=winter&light=dusk&view=profile");
  await pressed(p,"Profile");
  const y=await p.evaluate(()=>{window.scrollTo({top:185,behavior:"instant"});return scrollY;});
  const screen=p.getByRole("dialog",{name:/Taycan/});
  await button(p,"Full screen").tap();
  await screen.waitFor();
  await active(p,'[aria-label="Exit full screen"]');
  await settleGraphics(p);
  const bounds=await screen.boundingBox();
  assert.deepEqual([bounds.x,bounds.y,bounds.width,bounds.height],[0,0,390,844]);
  assert.ok(await p.locator(".site-header").evaluate(el=>el.inert));
  await pressed(p,season.winter);
  await pressed(p,"Dusk lighting");
  await checked(p,"In-page showroom "+reason);
  if(reason==="unsupported")await screenshot(p,"showroom-expanded");
  await p.setViewportSize({width:844,height:390});
  await settleGraphics(p);
  await checked(p,"Landscape showroom "+reason);
  if(reason==="unsupported"){
    await screenshot(p,"showroom-landscape");
    const rect=await screen.locator("canvas").boundingBox();
    assert.ok(rect.width>570 && rect.height>=385);
    const selector=await button(p,season.summer).boundingBox();
    assert.ok(selector.x>=rect.width && selector.y>=0);
  }
  await p.setViewportSize({width:390,height:844});
  await settleGraphics(p);
  await click(p,"Rear");
  await key(p,"Escape");
  await button(p,"Full screen").waitFor();
  await active(p,'[aria-label="Full screen"]');
  assert.equal(await p.evaluate(()=>scrollY),y);
  assert.equal(await p.locator(".site-header").evaluate(el=>el.inert),false);
  await pressed(p,"Rear");
  await button(p,"Full screen").tap();
  await button(p,"Exit full screen").tap();
  await screen.waitFor({state:"detached"});
  await pressed(p,"Rear");
},compact);

await scenario("showroom-view-links",async p=>{
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,"clipboard",{configurable:true,value:{
      async writeText(text) {
        if(window.noCopy)throw new Error("Clipboard disabled for testing");
        window.copiedView=text;
      },
    }});
  });
  const copy=async()=>{
    await p.evaluate(()=>window.copiedView="");
    await click(p,"Copy view link");
    await p.getByText("View link copied.").waitFor({state:"attached"});
    return p.evaluate(()=>window.copiedView);
  };
  const link=base+"/lab/taycan?wheels=winter&light=dusk&view=wheel";
  await visit(p,"/lab/taycan?wheels=winter&light=dusk&view=wheel&source=private#fragment");
  await pressed(p,season.winter);
  await pressed(p,"Wheel detail");
  if(await showroomState(p)!=="ready")return;
  await pressed(p,"Dusk lighting");
  assert.equal(await copy(),link);
  // A small orbit keeps the hub in frame. Wider movement and zooming
  // out should release it progressively, even through a shared link.
  await click(p,"Turn right");
  const freeWheel=await copy();
  const close=Number(new URL(freeWheel).searchParams.get("detail"));
  assert.ok(close>0.5 && close<1);
  await visit(p,freeWheel.slice(base.length));
  assert.equal(await showroomState(p),"ready");
  assert.equal(await copy(),freeWheel);
  await click(p,"Zoom out");
  const released=Number(new URL(await copy()).searchParams.get("detail"));
  assert.ok(released>0 && released<close);
  await click(p,"Overview");
  await click(p,"Turn left");
  await click(p,"Zoom in");
  await p.locator("[data-experiment=taycan] canvas").focus();
  await key(p,"Shift+ArrowRight");
  await key(p,"Shift+ArrowDown");
  const address=await copy();
  const params=new URL(address).searchParams;
  assert.equal(params.get("zoom"),"1.25");
  assert.equal(params.get("x"),"0.06");
  assert.equal(params.get("y"),"-0.06");
  assert.equal(params.get("wheels"),"winter");
  assert.equal(params.get("light"),"dusk");
  assert.ok(+params.get("yaw")>0 && +params.get("pitch")>0);
  assert.doesNotMatch(address,/private|fragment/);
  await visit(p,address.slice(base.length));
  await pressed(p,season.winter);
  await pressed(p,"Dusk lighting");
  assert.equal(await copy(),address);
  await p.evaluate(()=>window.noCopy=true);
  await click(p,"Reset view");
  await click(p,"Copy view link");
  const input=p.getByLabel("Copy this view link");
  await input.waitFor();
  assert.equal(await input.inputValue(),base+"/lab/taycan?wheels=winter&light=dusk");
  await active(p,"input[readonly]");
  assert.equal(await input.evaluate(el=>el.selectionEnd-el.selectionStart), (await input.inputValue()).length);
  await checked(p,"Manually copying a winter view");
  await click(p,"Done");
  await active(p,'[aria-label="Copy view link"]');
  await click(p,"Studio lighting");await click(p,season.summer);
  await p.evaluate(()=>window.noCopy=false);
  assert.equal(await copy(),base+"/lab/taycan");
},compact);

await scenario("showroom-view-link-stills",async p=>{
  await p.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:undefined}));
  await disableWebGL(p);
  await visit(p,"/lab/taycan?wheels=winter&light=dusk&view=wheel");
  assert.equal(await showroomState(p),"offline");
  await pressed(p,season.winter);await pressed(p,"Wheel detail");
  const img=p.locator("[data-experiment=taycan] [data-state] img");
  await img.evaluate(el=>el.decode());
  await pressed(p,"Dusk lighting");
  assert.match(await img.getAttribute("src"),/winter-wheel-dusk\.webp/);
  const [download]=await Promise.all([p.waitForEvent("download"),click(p,"Save photo")]);
  const bytes=await readFile(await download.path());
  assert.equal(download.suggestedFilename(),"taycan-4s-winter-dusk.png");
  assert.equal(bytes.readUInt32BE(0),0x89504e47);
  assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1440,900]);
  await click(p,"Copy view link");
  assert.equal(await p.getByLabel("Copy this view link").inputValue(),base+"/lab/taycan?wheels=winter&light=dusk&view=wheel");
  await click(p,"Done");
  await checked(p,"Direct link in the still gallery");
},compact);


await scenario("showroom-recovery",async p=>{
  const file=base+"/lab/taycan/taycan.glb";
  await p.context().route(file,r=>r.abort("failed"),{times:1});
  await visit(p,"/lab/taycan");
  const state=await showroomState(p);
  if(!primary && state==="offline")return;
  assert.equal(state,"failed");
  await click(p,season.winter);
  await click(p,"Rear");
  await p.locator('[data-state=failed] img').evaluate(i=>i.decode());
  await checked(p,"Taycan connection recovery");
  await click(p,"Retry 3D");
  assert.equal(await showroomState(p),"ready");
  await pressed(p,season.winter);
  await pressed(p,"Rear");
  const canvas=p.locator('[data-experiment=taycan] canvas');
  await canvas.evaluate(el=>el.dispatchEvent(new Event("webglcontextlost",{cancelable:true})));
  await p.locator("[data-state=failed]").waitFor();
  await click(p,"Retry 3D");
  assert.equal(await showroomState(p),"ready");
  await pressed(p,season.winter);
},compact);

await scenario("showroom-initial-framing",async p=>{
  // Hold the GLB so both the responsive opening frame and the live
  // replacement can be checked, even with a warm local server.
  const requested=[];
  p.context().on("request",r=>requested.push(new URL(r.url()).pathname));
  const file=base+"/lab/taycan/taycan.glb";
  let release;
  const hold=new Promise(resolve=>{release=resolve;});
  await p.context().route(file,async r=>{await hold;await r.continue();});
  try {
    for(const [width,image] of [[390,"opening-narrow"],[1420,"opening-wide"]]){
      await p.setViewportSize({width,height:890});
      if(width===390)await p.goto(base+"/lab/taycan",{waitUntil:"domcontentloaded"});
      const photo=p.locator("[data-experiment=taycan] picture img");
      await photo.waitFor();
      await p.waitForFunction(file=>{
        const i=document.querySelector("[data-experiment=taycan] picture img");
        return i?.currentSrc.endsWith("/"+file+".webp") && i.complete && i.naturalWidth;
      },image);
      assert.equal(requested.filter(url=>url.endsWith("/"+image+".webp")).length,1);
      if(primary)await p.screenshot({path:out+"/showroom-loading-"+width+".png"});
    }
    assert.equal(requested.filter(url=>url.endsWith("/taycan/cover.webp")).length,0);
  } finally {release();}
  const state=await showroomState(p);
  assert.ok(state==="ready" || (!primary && state==="offline"));
},compact);

if(primary){
  await scenario("showroom-touch-gestures",async p=>{
    await visit(p,"/lab/taycan");
    const canvas=p.locator("[data-experiment=taycan] canvas");
    assert.equal(await canvas.getAttribute("data-renderer"),"worker");
    const cdp=await p.context().newCDPSession(p);
    const box=await canvas.boundingBox();
    const x=box.x+box.width/2,y=box.y+box.height/2;
    const dispatch=(type,points=[])=>cdp.send("Input.dispatchTouchEvent",{
      type,touchPoints:points.map(([x,y],id)=>({x,y,id,radiusX:3,radiusY:3})),
    });
    const sample=async()=>{
      await settleGraphics(p);
      // Sample the canvas itself so a highlighted button cannot count as
      // a change of camera or lighting.
      return canvas.evaluate(el=>{
        const copy=document.createElement("canvas");
        copy.width=80;copy.height=60;
        const ctx=copy.getContext("2d");
        ctx.drawImage(el,0,0,80,60);
        return Array.from(ctx.getImageData(0,0,80,60).data);
      });
    };
    const differs=(a,b)=>a.reduce((n,v,i)=>n+Number(Math.abs(v-b[i])>14),0)>400;
    const initial=await sample();
    assert.ok(new Set(initial).size>100,"Stage should contain the car");
    const start=await p.evaluate(()=>[scrollY,visualViewport.scale]);
    await dispatch("touchStart",[[x-58,y]]);
    for(let i=1;i<=8;i++)await dispatch("touchMove",[[x-58+i*15,y+i*3]]);
    await dispatch("touchEnd");
    assert.equal(await button(p,"Overview").getAttribute("aria-pressed"),"false");
    const turned=await sample();
    assert.ok(differs(initial,turned),"One-finger orbit must change the model view");
    await dispatch("touchStart",[[x-28,y],[x+28,y]]);
    for(let i=1;i<=5;i++)await dispatch("touchMove",[[x-28-i*9,y-4*i],[x+28+i*9,y-4*i]]);
    await dispatch("touchEnd");
    const close=await sample();
    assert.ok(differs(turned,close),"Pinch should zoom the car");
    assert.deepEqual(await p.evaluate(()=>[scrollY,visualViewport.scale]),start);
    await screenshot(p,"showroom-touch-zoom");
    await button(p,"Reset view").tap();
    const reset=await sample();
    assert.ok(!differs(initial,reset),"Reset should return to the opening view");
    await button(p,season.winter).tap();
    await button(p,"Dusk lighting").tap();
    assert.ok(differs(reset,await sample()),"Dusk should relight the car");
    await screenshot(p,"showroom-touch-dusk");
    await cdp.detach();
  },compact);

  for(const route of ["no-offscreen","worker-disabled"])await scenario("showroom-"+route,async p=>{
    await p.addInitScript(mode=>{
      if(mode==="no-offscreen")Object.defineProperty(window,"OffscreenCanvas",{value:undefined});
      else Object.defineProperty(window,"Worker",{value:class { constructor(){throw new DOMException("Worker blocked");} }});
    },route);
    await visit(p,"/lab/taycan");
    const canvas=p.locator("[data-experiment=taycan] canvas");
    assert.equal(await canvas.getAttribute("data-renderer"),"main");
    await click(p,season.winter);
    await click(p,"Profile");
    await settleGraphics(p);
    if(route==="no-offscreen") {
      await savePhoto(p,"winter-studio");
      const lost=await canvas.evaluate(el=>{
        const ext=el.getContext("webgl2").getExtension("WEBGL_lose_context");
        ext?.loseContext();
        return Boolean(ext);
      });
      assert.ok(lost);
      await p.locator("[data-state=failed]").waitFor();
      await click(p,"Retry 3D");
      assert.equal(await showroomState(p),"ready");
      await pressed(p,"Profile");
      await pressed(p,season.winter);
    }
  },compact);
}

await scenario("lab-without-javascript",async p=>{
  const requested=[];
  p.on("request",r=>requested.push(new URL(r.url()).pathname));
  await p.goto(base+"/lab");
  const paths=await p.locator(".lab-entry").evaluateAll(links=>links.map(link=>link.pathname));
  assert.equal(paths.length,8);
  for(const path of paths) {
    await p.goto(base+path);
    const photo=p.locator(".still-demo img");
    await photo.scrollIntoViewIfNeeded();
    if(path==="/lab/suit-studio")assert.equal(await photo.getAttribute("src"),"/lab/suit-studio/studio-default.webp");
    await p.waitForLoadState("networkidle");
    assert.equal(await p.locator("[data-experiment]:visible").count(),0);
    assert.ok(await photo.evaluate(image=>image.complete && image.naturalWidth>0),path);
    assert.ok(await p.locator(".lab-caption").isVisible());
    assert.ok(await p.locator(".next-step a").isVisible());
    await geometry(p,errors);
  }
  assert.equal(requested.filter(path=>/\.(glb|mp4)$/.test(path)).length,0);
},{...compact,script:false});


await scenario("showroom-no-script",async p=>{
  const assets=[];
  p.on("request",r=>assets.push(new URL(r.url()).pathname));
  await p.goto(base+"/lab/taycan");
  await visible(p,".still-demo");
  assert.equal(await p.locator("[data-experiment]:visible").count(),0);
  assert.equal(await p.locator(".still-demo img").count(),2);
  await p.locator(".still-demo summary").click();
  const photos = p.locator(".still-demo img");
  await photos.last().waitFor({ state: "visible" });
  // Firefox suppresses page promises with JavaScript disabled. Read the
  // completed native images synchronously after the disclosure opens.
  await p.waitForLoadState("networkidle");
  assert.ok(await p.locator(".still-demo details").evaluate(el => el.open));
  assert.ok(await photos.evaluateAll(images => images.every(i => i.complete && i.naturalWidth > 0)));
  assert.equal(assets.filter(path=>path.endsWith(".glb")).length,0);
  await geometry(p,errors);
}, {...compact,script:false});

const summary={engine:engineName,version:browser.version(),scenarios:tests.length,scans,interceptedForms:interactions.length,displays,findings:errors.length};
await writeFile(out+"/browser.json",JSON.stringify({summary,tests,interactions,errors},null,2)+"\n");
await browser.close();
console.log(summary);
if(errors.length)process.exitCode=1;
