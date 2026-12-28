import { mkdir, writeFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { load } from "cheerio";
import { origin, lines, request, sitemapPaths } from "./local-site.mjs";

const pages=await sitemapPaths();
const preview=process.env.CB_EXPECT_PREVIEW==="1";
const original=await lines("public-paths.txt");
const bookmarks=await lines("journal-bookmarks.txt");
const comparisons=["wordpress-vs-nextjs","shopify-vs-woocommerce","custom-vs-template-websites","seo-vs-paid-advertising","ai-chatbots-vs-traditional-support"].map(slug=>"/compare/"+slug);
const added=["/industries","/compare","/compare/shopify-pos-vs-custom-retail-app","/search-review","/search-review/sample","/terms","/privacy","/portfolio/ribers-suits","/portfolio/klas-studio",
  "/blog/bilingual-seo-canada-hreflang-and-french-search-intent","/blog/clinic-website-seo-and-booking-audit-walkthrough",
  "/blog/toronto-gta-multi-location-local-seo-architecture",
  "/blog/booking-flow-leaks-canadian-clinics-and-venues","/blog/shopify-local-pickup-and-pos-inventory-sync-canada",
  "/blog/ottawa-local-seo-google-maps-and-ai-search","/blog/why-canadian-business-websites-stay-unindexed-in-google",
  "/lab","/lab/taycan","/lab/suit-studio","/lab/product-viewer","/lab/store-pickup","/lab/brief-builder","/lab/page-redesign"];
const expected=[...original,...comparisons,...added];
const redirects = new Map([
  ["/work","/portfolio"],["/services/search-review","/search-review"],["/portfolio/high-ties-pos","/portfolio/highties-pos"],
  ["/lab/space-tour","/lab"],
  ["/lab/motion","/lab/product-viewer"],
  ["/lab/booking-path","/lab/page-redesign"],
  ["/icon","/icon.png"],["/favicon.ico","/icon.png"],
  ...pages.filter(path=>path.startsWith("/portfolio/")).map(path=>[path.replace("/portfolio/","/work/"),path]),
]);
const errors=[];
function check(valid,message) { if(!valid) errors.push(message); }
function canonical(path) { return new URL(path,origin).href; }
const checked=new Map(), titles=new Map(), descriptions=new Map(), assets=new Set(), internal=new Set(), external=new Set();
const graph=new Map();
const socialImages=new Map();
const cardRecords=[];
const cardDigests=new Set();
const queue=new Set(pages);
const inventory=[];
const migration=[];
let linkCount=0;
let schemaCount=0;
check(original.length===71 && comparisons.length===5,"Old public URL inventory changed");
check(bookmarks.length===57,"Old journal bookmark inventory changed");
check(pages.length===new Set(pages).size,"Duplicate sitemap paths");
for(const path of expected) check(pages.includes(path),"Missing sitemap address "+path);

function jpegSize(data) {
  if(data[0]!==255 || data[1]!==216)return null;
  let offset=2;
  while(offset<data.length-9 && data[offset]===255){
    const code=data[offset+1];
    if([192,193,194].includes(code))return [data.readUInt16BE(offset+7),data.readUInt16BE(offset+5)];
    offset+=2+data.readUInt16BE(offset+2);
  }
  return null;
}
function asset(href,at) {
  if(!href || href.startsWith("data:")) return;
  const u=new URL(href,origin);
  check(u.origin===origin,at+" embeds an external asset");
  if(u.origin!==origin) return;
  assets.add(u.pathname+u.search);
  if (u.pathname==="/_next/image") {
    const original=u.searchParams.get("url");
    if(original) assets.add(original);
  }
}

for(const path of queue) {
  const here=new URL(path,origin);
  const route=here.pathname;
  const r=await request(path);
  check(r.status===200,path+" returned "+r.status);
  if(!r.ok) continue;
  check(r.headers.get("content-type")?.includes("text/html"),path+" content type");
  check(r.headers.get("x-content-type-options")==="nosniff" && r.headers.get("x-frame-options")==="DENY",path+" missing security headers");
  const policy=r.headers.get("content-security-policy")??"";
  check(["form-action 'self'","base-uri 'none'","frame-ancestors 'none'","object-src 'none'"].every(v=>policy.includes(v)),path+" incomplete content policy");
  const html = await r.text();
  const $=load(html);
  const meta=name=>$('meta[name="'+name+'"],meta[property="'+name+'"]').first().attr("content");
  const title=$("title").first().text();
  const description=meta("description");
  const heading=$("main h1").clone();
  heading.find("br").replaceWith(" ");
  const h1=heading.text().replace(/\s+/g," ").trim();
  const canon=$('link[rel="canonical"]').attr("href");
  check(!/antoine(?!@clickboost\.ca)/i.test(html),path+" first name outside the studio email");
  const indexing=r.headers.get("x-robots-tag")??"";
  check(preview ? /noindex, nofollow, noarchive/i.test(indexing) : !/noindex|nofollow/i.test(indexing),
    path+" unexpected response indexing policy");
  if (route==="/contact" || route==="/blog") check($(".form-preview").length===(preview?1:0),path+" incorrect submission environment");
  check($("html").attr("lang")==="en-CA",path+" language");
  check($("main").length===1 && $("main h1").length===1 && h1.length>0,path+" expected 1 main and h1");
  check(title && title.includes("ClickBoost") && $("title").length===1,path+" invalid title");
  check(description?.length > 30,path+" missing description");
  check(!/noindex|nofollow/i.test(meta("robots") || ""),path+" unexpected robots directive");
  check(canon && new URL(canon).href===canonical(route) && $('link[rel="canonical"]').length===1,path+" wrong canonical "+canon);
  check(meta("og:url") && new URL(meta("og:url")).href===canonical(route),path+" wrong OG URL");
  check(meta("og:title")===title && meta("twitter:title")===title,path+" inconsistent social titles");
  check(meta("og:description")===description && meta("twitter:description")===description,path+" inconsistent social descriptions");
  check(meta("twitter:card")==="summary_large_image" && meta("twitter:image") && meta("og:image"),path+" social card missing");
  check(meta("og:locale")==="en_CA" && meta("og:site_name")==="ClickBoost",path+" OG locale / site name");
  for(const key of ["og:image","twitter:image"]) asset(meta(key),path);
  check(meta("og:image")===meta("twitter:image"),path+" social asset mismatch");
  if (!here.search) {
    check(!socialImages.has(meta("og:image")),path+" duplicate share artwork");
    socialImages.set(meta("og:image"),route);
  }
  const isArticle=route.startsWith("/blog/");
  check(meta("og:type")===(isArticle ? "article" : "website"),path+" incorrect OG type");
  if(isArticle) {
    check(meta("article:published_time") && meta("og:image")===origin+route+"/opengraph-image",path+" blog metadata");
  }
  if(!here.search) {
    for(const [map,key,label] of [[descriptions,description,"description"],[titles,title,"title"]]){
      check(!map.has(key),path+" duplicates "+label+" of "+map.get(key));
      map.set(key,path);
    }
  }
  const ids=$("[id]").map((_,el)=>$(el).attr("id")).get();
  check(ids.length===new Set(ids).size,path+" repeated element IDs");
  check($('footer #footer-email').attr('href')==="/blog#updates",path+" lost newsletter shortcut");
  checked.set(path,new Set(ids));
  $("[aria-controls],[aria-describedby],[aria-labelledby],label[for]").each((_,el)=>{
    for(const attr of ["aria-controls","aria-describedby","aria-labelledby","for"]) {
      const val=$(el).attr(attr);
      if(val) for(const id of val.split(/\s+/)) check(ids.includes(id),path+" missing "+attr+" target "+id);
    }
  });
  $("img").each((_,el)=>{
    check($(el).attr("alt")!==undefined,path+" image lacks alt text");
    asset($(el).attr("src"),path);
  });
  $("link[rel='icon'],link[rel='apple-touch-icon'],link[rel='stylesheet'],link[rel='preload'][as='font']").each((_,el)=>asset($(el).attr("href"),path));
  $("script[src],source[src],video[src]").each((_,el)=>asset($(el).attr("src"),path));
  $("video[poster]").each((_,el)=>asset($(el).attr("poster"),path));
  $("source[srcset],img[srcset]").each((_,el)=>{
    for(const choice of $(el).attr("srcset").split(","))asset(choice.trim().split(/\s+/)[0],path);
  });
  const nodes=$("script[type='application/ld+json']").toArray().flatMap(el=>{
    const obj=JSON.parse($(el).text());
    check(obj["@context"]==="https://schema.org",path+" JSON-LD context");
    schemaCount++;
    return obj["@graph"] || [obj];
  });
  const types=nodes.map(n=>n["@type"]);
  for(const type of ["Organization","ProfessionalService","WebSite"]) check(types.includes(type),path+" missing "+type+" schema");
  const org=nodes.find(n=>n["@type"]==="Organization");
  asset(org?.logo?.url,path);
  if(route!=="/") {
    const list=nodes.find(n=>n["@type"]==="BreadcrumbList")?.itemListElement;
    check(list && new URL(list.at(-1).item).href===canonical(route),path+" missing or wrong breadcrumb");
    for(const crumb of (list || []))check(pages.includes(new URL(crumb.item).pathname),path+" missing breadcrumb destination");
  }
  if(route.startsWith("/portfolio/"))check(types.includes("CreativeWork"),path+" missing project schema");
  if(route.startsWith("/lab/"))check(types.includes("CreativeWork"),path+" missing experiment schema");
  if(isArticle)check(types.includes("BlogPosting"),path+" missing article schema");
  if(route.startsWith("/services/") || route==="/search-review" || /^\/(ottawa|toronto|calgary|montreal|vancouver)\//.test(route)) check(types.includes("Service"),path+" missing service schema");
  if($(".questions").length) check(nodes.some(n=>n["@type"]==="FAQPage" && n.mainEntity?.length===$(".questions details").length),path+" missing FAQ schema");
  const bodyText=$("main").clone().find("script,style").remove().end().text();
  check(!/\$\s*\d|\b(?:CAD|USD)\s*\d|Lorem ipsum|\btestimonial\b/i.test(bodyText),path+" unexpected price, placeholder or testimonial");
  check(!/\b(undefined|NaN)\b/.test(bodyText),path+" unfilled text");
  const targets=new Set();
  $("a").each((_,el)=>{
    const href=$(el).attr("href");
    check(!!href,path+" empty link");
    if(!href) return;
    linkCount++;
    if (/^(mailto:|tel:)/.test(href)) {
      check(["mailto:antoine@clickboost.ca","tel:+16138944632"].includes(href),path+" unexpected contact link");
      return;
    }
    const url=new URL(href,here);
    if(url.origin!==origin) {
      check(url.protocol==="https:",path+" non-HTTPS link "+href);
      external.add(url.href);
      return;
    }
    const target=url.pathname+url.search;
    internal.add(target+url.hash);
    if(url.pathname==="/blog/feed.xml") return;
    // HTML fallback links inside <video> point to the media file itself.
    // Verify the bytes and MIME type without adding a page to the sitemap.
    if($(el).closest("video").length && /^\/lab\/motion\/[a-z0-9-]+\.mp4$/.test(target)) {
      asset(target,path);
      return;
    }
    check(pages.includes(url.pathname),path+" links to noncanonical destination "+target);
    if(pages.includes(url.pathname))queue.add(target);
    targets.add(url.pathname);
  });
  if (!here.search) {
    graph.set(route,targets);
    inventory.push({route,status:r.status,canonical:canon,title,description,h1,schema:types,source:original.includes(route)?"Live sitemap":comparisons.includes(route)?"Legacy comparison":"New"});
  }
}

for(const path of [...original,...comparisons]) {
  const entry=inventory.find(record=>record.route===path);
  migration.push([original.includes(path)?"Live sitemap":"Existing comparison",canonical(path),entry?.status??"Missing",entry?.canonical??"",entry?"Direct":"Check"]);
}
const shortcuts=["/#services","/#footer-email","/#capabilities-lab","/#lab","/#work","/lab#products","/lab#objects",
  "/lab#showroom","/lab#briefs","/lab#retail","/lab#redesign","/blog#updates",
  ...["brief","name","email","phone","company","service","budget","message"].map(id=>"/contact#"+id)];
for(const ref of new Set([...internal,...bookmarks,...shortcuts])) {
  const [route,fragment]=ref.split("#");
  if(!fragment)continue;
  const present=checked.get(route)?.has(decodeURIComponent(fragment));
  check(present,"Missing fragment "+ref);
  if(bookmarks.includes(ref)||shortcuts.includes(ref)){
    migration.push([bookmarks.includes(ref)?"Journal bookmark":"Section or field",canonical(ref),
      inventory.find(record=>record.route===route)?.status??"Missing",canonical(ref),present?"Fragment present":"Check"]);
  }
}
const reachable=new Set(["/"]);
for(const path of reachable) for(const dest of graph.get(path) || []) reachable.add(dest);
for(const path of pages) check(reachable.has(path),"Orphan sitemap page "+path);

for(const [from,to] of redirects) {
  const res=await request(from+"?ref=test");
  const location=res.headers.get("location");
  const dest=location && new URL(location,origin);
  check(res.status===308 && dest?.pathname===to && dest.searchParams.get("ref")==="test","Redirect mismatch "+from+" -> "+location);
  check(checked.has(to) || to==="/icon.png","Redirect target missing "+to);
  migration.push(["Permanent alias",canonical(from),res.status,dest?canonical(dest.pathname):"",dest?.searchParams.get("ref")==="test"?"Query retained":"Check"]);
}
const missing=["/missing-page","/missing-city/seo","/ottawa/not-a-service","/blog/unknown","/compare/unknown","/services/unknown","/portfolio/unknown","/lab/unknown","/industries/unknown","/missing/path/entirely"];
for(const path of missing) {
  const res=await request(path);
  const $=load(await res.text());
  check(res.status===404 && $("meta[name=robots]").length===1 && $("meta[name=robots][content*=noindex]").length===1,path+" should be a noindex 404");
  check($("title").text()==="Page not found | ClickBoost" && $("main h1").length===1 && $('main a[href="/"]').length===1,path+" missing server-rendered 404 or recovery link");
}

const robots=await (await request("/robots.txt")).text();
check(robots.includes("Sitemap: "+origin+"/sitemap.xml") && robots.includes("Disallow: /api/") && !robots.includes("Disallow: /_next"),"robots.txt");
const feed=await request("/blog/feed.xml");
const llms=await request("/llms.txt");
const llmsFull=await request("/llms-full.txt");
for (const resource of [feed,await request("/sitemap.xml"),await request("/robots.txt"),llms,llmsFull]) {
  check(/noindex/i.test(resource.headers.get("x-robots-tag")??"")===preview,"Unexpected feed, sitemap, llms or robots indexing policy");
}
for (const [label,res] of [["/llms.txt",llms],["/llms-full.txt",llmsFull]]) {
  check(res.status===200 && (res.headers.get("content-type")||"").includes("text/plain"),label+" status or content type");
  const text=await res.text();
  check(text.includes("# ClickBoost") && text.includes(origin+"/search-review") && !/antoine(?!@clickboost\.ca)/i.test(text),label+" content");
}
const rss=load(await feed.text(),{xml:true});
check(feed.headers.get("content-type")?.includes("application/rss+xml"),"RSS content type");
const rssLinks=rss("item link").map((_,el)=>rss(el).text()).get();
const articlePages=pages.filter(p=>p.startsWith("/blog/"));
check(rssLinks.length===articlePages.length && articlePages.every(p=>rssLinks.includes(origin+p)),"RSS feed incomplete");

for (const entry of await readdir("public",{recursive:true,withFileTypes:true})) {
  if(!entry.isFile()) continue;
  const assetPath=(entry.parentPath+"/"+entry.name).replaceAll("\\","/").replace(/^public\//,"/");
  assets.add(assetPath);
}
let count=0;
await mkdir("output/review/og",{recursive:true});
for(const path of assets) {
  const res=await request(path);
  const type=res.headers.get("content-type") || "";
  const data=Buffer.from(await res.arrayBuffer());
  check(res.status===200 && data.byteLength>0 && !type.includes("text/html"),"Invalid asset "+path+" ("+res.status+")");
  if(path.endsWith(".mp4")) {
    check(type.startsWith("video/mp4") && data.toString("ascii",4,8)==="ftyp","Invalid film "+path);
  }
  if(path.endsWith(".glb")) {
    check(data.toString("ascii",0,4)==="glTF" && data.readUInt32LE(8)===data.byteLength,"Invalid model "+path);
  }
  if(path.startsWith("/share/")){
    check(type.includes("image/jpeg") && jpegSize(data)?.join("x")==="1200x630","Invalid share dimensions "+path);
    count++;
  }
  if(path.endsWith("/opengraph-image")){
    check(type.includes("image/png") && data.length>=24 && data.readUInt32BE(16)===1200 && data.readUInt32BE(20)===630,"Invalid social preview "+path);
    count++;
  }
  const url=canonical(path);
  const route=socialImages.get(url);
  if(route) {
    const digest=createHash("sha256").update(data).digest("hex");
    check(!cardDigests.has(digest),"Repeated social artwork "+path);
    cardDigests.add(digest);
    const slug=route==="/" ? "home" : route.slice(1).replaceAll("/","--");
    check(/^[a-z0-9-]+$/.test(slug),"Invalid card slug "+route);
    if (!/^[a-z0-9-]+$/.test(slug)) continue;
    const file=slug+(type.includes("image/png")?".png":".jpg");
    await writeFile("output/review/og/"+file,data);
    cardRecords.push({route,url,file,sha256:digest});
  }
}
check(count===pages.length && socialImages.size===pages.length && cardRecords.length===pages.length,
  "Expected a share card per canonical page");
await writeFile("output/review/og/urls.json",JSON.stringify(cardRecords,null,2)+"\n");
const summary={
  sitemap:pages.length, originalSitemap:original.length, existingComparisons:comparisons.length,
  newPages:added.length, queryVariants:checked.size-pages.length, reachable:reachable.size, journalBookmarks:bookmarks.length,
  links:linkCount, distinctLocalDestinations:internal.size, jsonLdScripts:schemaCount, socialCards:count,
  assets:assets.size, redirects:redirects.size, sectionLinks:shortcuts.length, missingPageChecks:missing.length, failures:errors.length,
};
await mkdir("output/review",{recursive:true});
await writeFile("output/review/site-check.json",JSON.stringify({summary,errors,inventory,redirects:Object.fromEntries(redirects),external:[...external]},null,2)+"\n");
function csv(rows) {
  return rows.map(row=>row.map(field=>'"'+String(field).replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
}
await writeFile("output/review/urls.csv",csv([
  ["Route","HTTP","Source","Canonical","Title","Description","H1","Schema"],
  ...inventory.map(item=>[item.route,item.status,item.source,item.canonical,item.title,item.description,item.h1,item.schema.join(" + ")]),
]));
await writeFile("output/review/migration.csv",csv([
  ["Source","Incoming URL","HTTP","Destination","Verification"],...migration,
]));
console.log(JSON.stringify(summary,null,2));
if(errors.length) { console.error(errors.slice(0,50).join("\n"));process.exitCode=1; }
