import { readFile } from "node:fs/promises";
import { load } from "cheerio";

export const origin="https://clickboost.ca";
const local = new URL(process.env.CB_HOST || "http://127.0.0.1:43852");
if (local.protocol !== "http:" || !["localhost","127.0.0.1","[::1]"].includes(local.hostname)) {
  throw new Error("These checks only run on a local HTTP server.");
}
export const base=local.origin;
export function request(path) {
  const url=new URL(path,base);
  if (url.origin !== base) throw new Error("External request blocked");
  return fetch(url,{redirect:"manual", signal:AbortSignal.timeout(25000)});
}

export async function sitemapPaths() {
  const sitemap = await request("/sitemap.xml");
  if (!sitemap.ok) throw new Error("Cannot read the local sitemap.");
  const $=load(await sitemap.text(),{xml:true});
  return $("loc").map((_,el)=>{
    const url=new URL($(el).text());
    if(url.origin!==origin || url.search || url.hash) throw new Error("Unexpected sitemap URL "+ url);
    return url.pathname;
  }).get();
}

export async function lines(file) {
  return (await readFile(new URL(file,import.meta.url),"utf8")).trim().split(/\r?\n/);
}
