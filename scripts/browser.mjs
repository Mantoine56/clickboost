import { chromium, firefox, webkit } from "playwright";
import axe from "axe-core";
import { base } from "./local-site.mjs";
import { mkdir } from "node:fs/promises";

export const engineName=process.env.CB_ENGINE || "chrome";
export const out="output/review/"+engineName;
await mkdir(out, { recursive:true });

export async function launch() {
  if(engineName==="firefox")return firefox.launch();
  if(engineName==="webkit")return webkit.launch();
  if(!["chrome","chromium"].includes(engineName))throw new Error("Unknown CB_ENGINE");
  return chromium.launch({channel:engineName==="chrome" ? "chrome" : undefined,args:["--enable-unsafe-swiftshader"]});
}

export async function prepare(browser,{width=1360,height=925,touch=false,script=true,motion="reduce",submit,errors}) {
  const context=await browser.newContext({
    viewport:{width,height},hasTouch:touch,deviceScaleFactor:1,locale:"en-CA",timezoneId:"America/Toronto",
    isMobile:touch && engineName!=="firefox",colorScheme:"light",reducedMotion:motion,javaScriptEnabled:script,serviceWorkers:"block",
  });
  await context.route("**/*",route=>{
    const request=route.request();
    const url=new URL(request.url());
    if(url.protocol==="data:" || url.protocol==="blob:")return route.continue();
    if(url.origin!==base) {
      errors.push("Unexpected external network request to "+url.hostname);
      return route.abort();
    }
    if(request.method()==="POST" && url.pathname==="/api/contact" && submit) return submit(route);
    if(!["GET","HEAD"].includes(request.method())){
      errors.push("Blocked "+request.method()+" to "+url.pathname);
      return route.abort();
    }
    return route.continue();
  });
  const page=await context.newPage();
  page.on("console",message=>{
    const value=message.text();
    if(message.type()==="error" && /content security policy|violates the following directive/i.test(value)){
      errors.push(new URL(page.url()).pathname+" browser policy issue "+value.slice(0,220));
    }
  });
  page.setDefaultTimeout(16000);
  page.on("pageerror", e=>errors.push(new URL(page.url()).pathname+" exception "+e.message.slice(0,300)));
  page.on("response",r=>{
    if(r.status()>=400 && !r.url().includes("/api/contact"))errors.push(new URL(page.url()).pathname+" HTTP "+r.status()+" "+r.url().slice(0,150));
  });
  return page;
}

export async function visit(page,path) {
  const response=await page.goto(base+path,{waitUntil:"load",timeout:45000});
  if(response?.status()!==200)throw new Error("Could not open "+path+" ("+response?.status()+")");
  if (path.startsWith("/lab/")) {
    await page.locator(".lab-layout,.motion-lab,.booking-lab,.space-lab,[data-lab],[data-experiment=taycan] [data-state]").first().waitFor();
    if (path.includes("/lab/taycan")) await page.locator('[data-experiment=taycan] [data-state]:not([data-state=loading])').waitFor({timeout:35000});
    if (path.includes("product-viewer")) await page.locator(".lab-tip").filter({hasNotText:/Loading/}).first().waitFor();
    if (path.includes("space-tour")) await page.locator(".room-view[data-player]:not([data-player=loading])").waitFor({ timeout: 35000 });
  }
  if (path.startsWith("/lab/suit-studio") || path === "/portfolio/mariouomo") {
    await page.locator(".suit-portrait:is([data-renderer=relief],[data-renderer=still]) .suit-live canvas").waitFor({timeout:45000});
  }
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
}

export async function resizeText(page,percent) {
  // Settle the viewport first. WebKit can otherwise report the previous
  // flex basis if both root font size and container width change in one frame.
  await page.evaluate(async value=>{
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    await frame();
    await frame();
    document.documentElement.style.fontSize=value+"%";
    await document.fonts.ready;
    await frame();
    await frame();
    await frame();
  },percent);
}

export async function audit(page,label,errors) {
  if(!(await page.evaluate(()=>Boolean(window.axe))))await page.addScriptTag({content:axe.source});
  const violations=await page.evaluate(async()=>{
    const result=await window.axe.run(document,{
      runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]},
      // Enable the experimental WCAG 2.5.3 check for voice-control labels.
      rules:{"label-content-name-mismatch":{enabled:true}},
      resultTypes:["violations"],
    });
    return result.violations.map(v=>v.id+" ("+v.impact+") "+v.nodes.slice(0,3).map(n=>n.target.join() + " " + n.failureSummary.replace(/\s+/g," ")).join(" / "));
  });
  for(const violation of violations) errors.push(label+" "+violation);
}

// A selected control can update before its new frame arrives from the
// renderer. Wait through the draw request and the last queued bitmap.
export async function settleGraphics(page) {
  if (!await page.locator("canvas[data-renderer]:visible").count()) return;
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.waitForFunction(() => !document.querySelector("canvas[data-rendering]"));
}

export async function screenshot(page,key,fullPage=false) {
  await settleGraphics(page);
  if(fullPage) await page.evaluate(async()=>{
    await Promise.all([...document.images].map(async image=>{
      if(!image.getClientRects().length)return;
      image.loading="eager";
      await image.decode().catch(()=>{});
    }));
  });
  await page.screenshot({path:out+"/"+key+".png",animations:"disabled",fullPage});
}

export async function geometry(page,errors) {
  const report=await page.evaluate(()=>{
    const issues=[];
    const width=document.documentElement.clientWidth;
    if(document.documentElement.scrollWidth>width+1)issues.push("page extends to "+document.documentElement.scrollWidth+"px");
    for(const el of document.querySelectorAll("h1,h2,h3,h4,p,button,a,summary,input,textarea,select,table,video,canvas,figure,td,th,dd,dt,li,figcaption")) {
      // Firefox can keep a previous width for descendants of collapsed details.
      if(!el.checkVisibility({visibilityProperty:true})) continue;
      const rect=el.getBoundingClientRect();
      if(!rect.width || !rect.height || rect.width<=1 || el.closest(".sr-only") || getComputedStyle(el).visibility==="hidden")continue;
      const name=el.tagName.toLowerCase()+"."+el.className+" "+(el.innerText || el.getAttribute("aria-label") || "").trim().slice(0,43);
      if(rect.x < -2 || rect.right>width+2) issues.push(name+" at "+Math.round(rect.x)+"…"+Math.round(rect.right));
      if(el.matches("button,h1,h2,h3,p,a,td,th,summary") && el.clientWidth>0 && el.scrollWidth>el.clientWidth+5)issues.push(name+" overflows by "+(el.scrollWidth-el.clientWidth));
    }
    return {width,issues};
  });
  for(const issue of report.issues)errors.push(new URL(page.url()).pathname+" "+report.width+"px "+issue);
}
