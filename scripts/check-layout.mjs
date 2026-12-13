import { launch, prepare, visit, engineName, out, geometry, screenshot, audit, resizeText } from "./browser.mjs";
import { sitemapPaths } from "./local-site.mjs";
import { writeFile } from "node:fs/promises";

const primary=["chrome","chromium"].includes(engineName);
const sample=[
  "/","/portfolio","/portfolio/ribers-suits","/portfolio/mariouomo","/portfolio/klas-studio","/portfolio/high-ties","/portfolio/spec-bot","/portfolio/syndicate-ai",
  "/services","/services/app-development","/services/seo","/services/ai-implementation","/services/wordpress","/services/shopify","/services/web-development",
  "/about","/search-review","/search-review/sample","/contact","/contact?service=search-review","/industries/healthcare","/locations","/ottawa","/montreal/web-development",
  "/lab","/lab/taycan","/lab/brief-builder","/lab/store-pickup","/lab/page-redesign","/lab/space-tour","/lab/suit-studio","/lab/booking-path","/lab/motion","/lab/product-viewer",
  "/blog","/blog/red-flags-hiring-web-design-agency-ottawa","/compare","/compare/shopify-vs-woocommerce","/privacy","/terms",
];
const paths=[...await sitemapPaths(),"/contact?service=search-review"];
const sizes=primary ? [1440,1024,941,768,390,320] : [1280,768,390,320];
// Additional checks at enlarged default text sizes, just inside a
// two-column breakpoint, on a short landscape screen and on a wide desktop.
const extra=[[1280,930,200],[1024,768,200],[768,1024,200],[390,844,200],[320,688,200],
  [768,960,150],[390,844,125],[390,844,150],[320,688,125],
  [741,420,100],[851,570,100],[2560,1600,100]];
const errors=[],results=[];
const browser=await launch();
let scans=0, expanded=0, additional=0;
try {
  console.log(engineName,browser.version(),"checking",paths.length,"URLs");
  const page=await prepare(browser,{errors});
  for(const path of paths) {
    const start=errors.length;
    const key=path.slice(1).replaceAll("/","-").replace("?service=","-") || "home";
    try {
      await page.setViewportSize({width:sizes[0],height:960});
      await visit(page,path);
      for(const width of sizes) {
        if(width!==sizes[0])await page.setViewportSize({width,height:width<740 ? 844 : 960});
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        await geometry(page,errors);
        if(width===320 && await page.locator("main details").count()) {
          await page.locator("main details").evaluateAll(nodes=>nodes.forEach(node=>{node.open=true;}));
          await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
          await geometry(page,errors);
          expanded++;
        }
        if(primary && (width===sizes[0] || (width===390 && sample.includes(path)))) {
          await audit(page,path+" "+width+"px",errors);
          scans++;
        }
        if((width===sizes[0] || width===390) && sample.includes(path) && (primary || ["/","/contact?service=search-review","/search-review/sample","/lab"].includes(path))) {
          await screenshot(page,key+"-"+width,true);
          const broken=await page.evaluate(()=>[...document.images].filter(i=>i.getClientRects().length && !i.naturalWidth).map(i=>i.src));
          for(const image of broken)errors.push(path+" image failed to decode: "+image);
        }
      }
      if(path==="/lab/suit-studio") {
        await page.getByRole("button",{name:"Compare",exact:true}).click();
        await page.getByRole("slider").waitFor();
      }
      for(const [width,height,percent] of extra) {
        await page.setViewportSize({width,height});
        await resizeText(page,percent);
        const issues=[];
        await geometry(page,issues);
        if(path==="/lab/suit-studio" || path==="/portfolio/mariouomo") {
          const small=await page.locator(".suit-lab :is(button,input),.tailoring-study :is(button,a)").evaluateAll(els=>
            els.filter(el=>el.offsetWidth<44 || el.offsetHeight<44).map(el=>el.innerText || el.type));
          if(small.length)issues.push(path+" "+width+"px small controls "+small.join(", "));
        }
        for(const issue of issues)errors.push(issue+" at "+percent+"% text");
        additional++;
      }
    } catch(e) {errors.push(path+" "+e.message.slice(0,270));}
    const issues=errors.slice(start);
    results.push({path,issues});
    if(issues.length)console.error(issues.slice(0,4).join("\n"));
    if(results.length%10===0)console.log(results.length,"pages,",scans,"axe scans,",errors.length,"findings");
  }
} finally {
  const summary={engine:engineName,version:browser.version(),urls:paths.length,widths:sizes,layouts:paths.length*sizes.length,expanded,extra,additional,scans,findings:errors.length};
  await writeFile(out+"/layout.json",JSON.stringify({summary,results,errors},null,2)+"\n");
  await browser.close();
  console.log(summary);
}
if(errors.length)process.exitCode=1;
