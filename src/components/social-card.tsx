import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

type Story = { title: string; topic: string };

export async function socialCard(story?: Story) {
  const [sans, italic, mark, boost] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/dm-semibold.ttf")),
    readFile(join(process.cwd(), "src/assets/newsreader.ttf")),
    readFile(join(process.cwd(), "public/studio/mark.png")),
    readFile(join(process.cwd(), "src/assets/boost.jpg")),
  ]);

  const blue = "#2646f5";
  const dimension = story ? 348 : 481;
  return new ImageResponse((
    <div style={{
      display: "flex", background: "#faf9f6", color: "#151516", width: "100%", height: "100%",
      padding: "58px 66px", fontFamily: "DM", flexDirection: "column", justifyContent: "space-between",
    }}>
      <div style={{ display:"flex",alignItems:"center",fontSize:43,letterSpacing:"-2.3px" }}>
        <div style={{width:61,height:61,marginRight:11,backgroundSize:"contain",backgroundImage:"url(data:image/png;base64," + mark.toString("base64") + ")"}}/>
        ClickBoost
      </div>
      {story ? (
        <div style={{ display:"flex", flexDirection:"column", width:735 }}>
          <span style={{ color:blue, fontSize:25, marginBottom:24 }}>Studio journal / {story.topic}</span>
          <span style={{ fontSize:68, letterSpacing:"-3px", lineHeight:1.06 }}>{story.title}</span>
        </div>
      ) : (
        <div style={{display:"flex",flexDirection:"column",fontSize:119,lineHeight:1.05,letterSpacing:"-7.4px"}}>
          <span>Make every</span>
          <div style={{display:"flex"}}>
            <span style={{fontFamily:"Newsreader",fontStyle:"italic",fontSize:127,color:blue,marginTop:11,marginRight:27}}>click</span>
            <span>count.</span>
          </div>
        </div>
      )}
      <div style={{fontSize:25,letterSpacing:"-.4px"}}>{story ? "clickboost.ca/blog" : "Web design, SEO, apps & AI  /  Ottawa, Canada"}</div>
      <div style={{ position:"absolute", width:dimension, height:dimension, top:story ? 143 : 74, right:story ? 47 : 39,
        backgroundSize:"contain", backgroundImage:"url(data:image/jpeg;base64," + boost.toString("base64") + ")" }} />
    </div>
  ),{
    width:1200,height:630,
    fonts:[
      { name:"DM",data:sans,weight:600,style:"normal" },
      { name:"Newsreader",data:italic,weight:400,style:"italic" },
    ],
  });
}
