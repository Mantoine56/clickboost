import * as THREE from "three";
import type { Paint } from "./share";

// Linear RGB. Dolomite uses the original GLB factors and the studio's
// built-in lacquer. Coat adds a sharper reflection over that baseline.
export const paints = {
  silver: { rgb: [0.585972965, 0.605484307, 0.638779461], metal: 0.689999998, roughness: 0.25, coat: 0, flake: 0.041 },
  blue: { rgb: [0.018, 0.065, 0.245], metal: 0.74, roughness: 0.21, coat: 0.78, flake: 0.064 },
  chalk: { rgb: [0.565, 0.512, 0.447], metal: 0.04, roughness: 0.18, coat: 0.94, flake: 0 },
  red: { rgb: [0.51, 0.009, 0.029], metal: 0.22, roughness: 0.19, coat: 0.87, flake: 0.018 },
} satisfies Record<Paint, {
  rgb: [number, number, number]; metal: number; roughness: number; coat: number; flake: number;
}>;

// A compact studio light rig. The lacquer and the base coat see the same
// emitters at different angular widths. Intersecting rays with their planes
// keeps the reflections attached to the room as the viewer orbits the car.
const vertexShader = /* glsl */ `
  varying vec3 positionWorld, normalWorld;
  varying float visibility;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.);
    positionWorld = world.xyz;
    normalWorld = normalize((vec4(normalMatrix * normal, 0.) * viewMatrix).xyz);
    #ifdef USE_COLOR
      visibility = color.r;
    #else
      visibility = 1.;
    #endif
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 positionWorld, normalWorld;
  varying float visibility;
  uniform vec3 tint, emission;
  uniform float metal, roughness, coat, power, opacity, twilight;
  uniform float flake, bright, lightAtDusk;
  uniform vec3 bodyTint;
  uniform float silverAmount;
  #ifdef TYRE
    uniform sampler2D sidewall;
  #endif
  float band(float d, float radius, float edge) {
    return 1. - smoothstep(max(0.,radius - edge), radius + edge, abs(d));
  }
  float area(vec2 uv, vec2 halfSize, float edge) {
    return band(uv.x,halfSize.x,edge) * band(uv.y,halfSize.y,edge);
  }
  float hash(vec3 x) {
    x=fract(x*.1031);
    x+=dot(x,x.yzx+33.33);
    return fract((x.x+x.y)*x.z);
  }
  vec3 boxes(vec3 r, vec3 p, float w) {
    // Large overhead silk and narrow strip banks either side of it
    float blur=w*w;
    float ceiling=(5.2-p.y)/max(.06,r.y);
    vec2 c=p.xz+ceiling*r.xz;
    float edge=ceiling*blur;
    float main=area(c-vec2(-.6,.08),vec2(4.,2.8),1.4+edge)*smoothstep(.16,.55,r.y);
    float strips=area(vec2(c.x,abs(c.y)-4.25),vec2(4.75,.42),.13+edge*.84)
      *smoothstep(.16,.4,r.y);
    float high=area(c-vec2(3.1,1.2),vec2(.48,6.),.38+edge)*smoothstep(.16,.58,r.y);

    // Reflectors along each flank and transverse softboxes at the ends
    float wall=(5.65-p.z*sign(r.z))/max(.075,abs(r.z));
    vec2 s=p.xy+wall*r.xy;
    float visible=smoothstep(.16,.58,abs(r.z));
    float side=visible*area(s-vec2(-.55,2.72),vec2(5.65,.68),.36+wall*blur);
    float kicker=visible*area(s-vec2(-4.1,2.7),vec2(.54,1.96),.28+wall*blur);
    float rim=visible*area(vec2(s.x-1.,s.y-1.31),vec2(5.,.13),.08+wall*blur);
    float end=(6.25-p.x*sign(r.x))/max(.08,abs(r.x));
    vec2 a=p.zy+end*r.zy;
    float front=smoothstep(.2,.8,abs(r.x))*area(a-vec2(-.5,2.58),vec2(3.3,1.05),.56+end*blur);
    float nose=smoothstep(.3,.84,abs(r.x))*area(a-vec2(1.8,3.5),vec2(1.6,1.6),.78+end*blur);

    vec3 cool=mix(vec3(.9,.95,1.),vec3(.45,.67,1.),twilight);
    vec3 warm=mix(vec3(1.,.958,.89),vec3(1.,.58,.29),twilight);
    vec3 floorLight=mix(vec3(.17,.18,.20),vec3(.024,.031,.05),smoothstep(-.55,-.08,r.y));
    vec3 light=mix(floorLight,vec3(.13,.152,.20),smoothstep(-.01,.88,r.y));
    light+=vec3(.20,.23,.28)*band(r.y-.235,.186,.22+blur);
    light*=1.-twilight*.75;
    light+=(cool*(2.7*main+3.1*strips+2.5*side+1.85*front+1.35*rim)
            +warm*(3.6*high+2.35*kicker+1.8*nose)) / (1.+blur*5.);
    return light;
  }
  // Two large diffusion banks. A satin metal layer responds to the whole
  // illuminated hemisphere, with finer reflections picked up by the lacquer.
  // The lower half is intentionally dark, like black flags in a car studio.
  float lobe(float d, float width) {
    float x=d/width;
    return exp(-x*x);
  }
  // A high flag and the edge of a white sweep read more distinctly on
  // lacquer than on the metallic base. Both are fixed in studio space.
  vec2 scrims(vec3 p,vec3 r) {
    float w=(4.3-sign(r.z)*p.z)/max(.14,abs(r.z));
    vec2 v=p.xy+w*r.xy;
    float c=(4.6-p.y)/max(.16,r.y);
    vec2 u=p.xz+c*r.xz;
    float rake=area(v-vec2(-.12,1.69-.135*v.x),vec2(6.04,.319),.154)
      *smoothstep(.15,.65,abs(r.z));
    float edge=area(v-vec2(-.24,3.46-.23*v.x),vec2(5.72,.186),.189)
      *smoothstep(.22,.77,abs(r.z));
    float top=area(vec2(u.x-1.05,abs(u.y)-3.42+.072*u.x),vec2(6.46,.543),.413)
      *smoothstep(.15,.67,r.y);
    return vec2(rake,top+edge);
  }
  vec3 paint(vec3 p, vec3 n, vec3 r, float fresnel) {
    vec3 daylight=mix(vec3(.858,.936,1.02),vec3(.226,.372,.67),twilight);
    vec3 edgeColor=mix(vec3(1.,.99,.962),vec3(1.,.416,.153),twilight);
    float sky=smoothstep(-.86,.94,n.y);
    float ceiling=smoothstep(-.17,.53,r.y);
    float floorBounce=1.-smoothstep(-.97,-.19,r.y);
    float key=max(0.,dot(n,normalize(vec3(-.47,.79,.56))));
    float back=max(0.,dot(n,normalize(vec3(.49,.56,-.65))));
    float top=max(0.,n.y);
    float anchor=.048+.078*sky+.101*key+.102*back;
    float base=.17*ceiling+.112*floorBounce+.27*lobe(r.y-.39,.318);
    float roll=.68+.32*smoothstep(-.85,.27,r.x);
    // Less metallic bases diffuse the long directional reflections.
    if(silverAmount<1.) base=mix(.19,base,min(1.,metal/.69));
    vec3 result=daylight*(anchor+roll*base);
    // Two long diffusion panels either side, turned slightly towards the car.
    float wall=(5.63-p.z*sign(r.z))/max(.08,abs(r.z));
    vec2 a=p.xy+wall*r.xy;
    float wing=area(a-vec2(-.2,3.15),vec2(6.24,1.34),.9)*smoothstep(.16,.71,abs(r.z));
    // Low silver cards catch the doors below the shoulder line. Roll
    // off into the sills and leave the dusk lighting free of white bounce.
    float card=area(a-vec2(.37,.22),vec2(7.15,1.36),1.82)*smoothstep(.13,.63,abs(r.z));
    float bounce=(.036*pow(max(0.,1.-abs(n.y)),2.5)+.064*card)*smoothstep(.21,.66,p.y);
    result+=daylight*bounce*(1.-twilight);
    // A vertical diffusion panel across the front throws a soft
    // reflected line along the bumper and the tops of both air curtains.
    float endDistance=(-4.76-p.x)/min(-.1,r.x);
    vec2 endWall=p.zy+endDistance*r.zy;
    float fill=area(endWall-vec2(.24,1.37),vec2(3.66,1.02),1.55);
    float sweep=fill*smoothstep(.09,.74,-r.x);
    result+=daylight*(.074*sweep+.119*smoothstep(.08,.88,-n.x)*smoothstep(-.61,.27,n.y))*(1.-twilight);
    float frontBox=lobe(r.x+.21,.68)*lobe(r.y-.516,.304)*smoothstep(-.66,.22,r.z);
    float wingEdge=area(a-vec2(.64,3.04),vec2(5.6,.86),.28)*smoothstep(.23,.78,abs(r.z));
    float roof=lobe(r.y-.4,.19)*lobe(r.z+.68,.28)*smoothstep(-.1,.51,r.x);
    float edge=lobe(r.x-.73,.39)*lobe(r.y-.57,.34)*smoothstep(-.45,.37,-r.z);
    float angular=lobe(r.x-.68,.39)*lobe(r.z+.34,.43)*smoothstep(.21,.51,r.y);
    float clear=.044+.58*fresnel;
    result+=daylight*(.17*wing+.236*angular+.07*roof+.31*frontBox+.16*fresnel);
    result+=edgeColor*(.128*edge+.076*angular);
    // Pigment sits below the clearcoat. Keep the strip lights neutral.
    if(silverAmount<1.) {
      result*=bodyTint;
      clear+=coat*(.014+.12*fresnel);
    }
    result+=clear*(daylight*(1.64*wingEdge+.69*wing+.96*frontBox)+edgeColor*(1.8*edge+angular));
    result+=boxes(r,p,silverAmount==1. ? .19 : roughness-.06)*(.046+.085*fresnel);
    float horizon=lobe(r.y-.035,.059)*smoothstep(.38,.88,abs(r.z));
    result*=1.-.114*horizon;
    float soft=.804+.124*smoothstep(.25,.91,n.z);
    result*=mix(soft,.534,smoothstep(-.13,.91,top)*smoothstep(-.74,.28,r.x));
    vec2 glint=scrims(p,r);
    result*=1.-.21*glint.x;
    result+=daylight*(.112+.187*fresnel)*glint.y;
    return result;
  }
  vec3 windowLight(vec3 p, vec3 r, float f) {
    // Glazing catches a sharper reflection of the same long panels.
    float wall=(5.63-p.z*sign(r.z))/max(.08,abs(r.z));
    vec2 xy=p.xy+wall*r.xy;
    float side=area(xy-vec2(.5,4.06),vec2(6.95,2.34),.49)*smoothstep(.19,.67,abs(r.z));
    vec2 c=p.xz+(5.02-p.y)*r.xz/max(.08,r.y);
    float crown=area(c-vec2(.9,2.04),vec2(4.11,1.17),.57)*smoothstep(.17,.46,r.y);
    float horizon=lobe(r.y-.1,.21);
    float radial=lobe(r.x+.24,.58)*lobe(r.y-.77,.34);
    float border=lobe(r.z+.52,.152)*smoothstep(.62,.86,r.y);
    float shade=.55+.45*smoothstep(-.19,.66,r.x);
    float reflection=(.18*side+.402*crown+.071*horizon)*shade;
    vec3 fill=mix(vec3(.004,.007,.013),vec3(.003,.005,.012),twilight);
    vec3 bank=mix(vec3(.78,.894,1.),vec3(.20,.4,.85),twilight);
    vec3 light=fill+bank*((.19+.51*f)*reflection+.012*radial+.028*border);
    return light+boxes(r,p,.185)*(.014+.048*f)+bank*scrims(p,r).y*(.048+.15*f);
  }
  #ifdef MIRROR
    // Intersect the reflected ray with a sloping approximation of the
    // doors and side glass. The horizon travels across the curved mirror
    // as the camera moves, without a second offscreen render per side.
    vec3 mirrorLight(vec3 p, vec3 r) {
      float slope=sign(p.z)*r.z+.31*r.y;
      float t=(abs(p.z)-.836+.31*(p.y-.90))/max(.025,-slope);
      vec3 hit=p+r*t;
      float edge=.92+.049*hit.x+.039*hit.x*hit.x;
      float h=hit.y-edge;
      float cover=smoothstep(.03,.13,-slope)*smoothstep(-.73,-.56,hit.x)
        *(1.-smoothstep(1.35,1.78,hit.x))*smoothstep(-.73,-.61,h)*(1.-smoothstep(.2,.31,h));
      vec3 panels=boxes(r,p,.08);
      vec3 glass=vec3(.009,.014,.023)+.028*panels+.027*lobe(h-.024,.092);
      vec3 silver=mix(vec3(.22,.262,.314),vec3(.47,.526,.594),lobe(h+.051,.036));
      silver+=.164*lobe(h+.018,.009);
      silver*=bodyTint;
      vec3 side=mix(silver,glass,smoothstep(-.009,.001,h));
      side*=1.-.74*lobe(h+.003,.007);
      side*=mix(vec3(1.),vec3(.252,.377,.621),twilight);
      return tint*mix(panels,side,cover);
    }
  #endif
  void main() {
    vec3 p=positionWorld;
    vec3 n=normalize(normalWorld);
    if(!gl_FrontFacing)n=-n;
    #ifdef TYRE
      vec2 local=p.xy-vec2(sign(p.x)*1.45,.346);
      vec2 spoke=normalize(local);
      float angle=.5-atan(spoke.y,spoke.x*sign(p.z))*.15915494;
      float radius=(length(local)-.2825)/.064;
      float areaMask=smoothstep(.91,.95,abs(p.z))*smoothstep(.0,.065,radius)
        *(1.-smoothstep(.94,1.,radius));
      vec3 relief=texture2D(sidewall,vec2(angle,radius)).rgb-vec3(.50196);
      vec2 slope=spoke*relief.y+vec2(-spoke.y,spoke.x)*relief.x*sign(p.z);
      n=normalize(n+vec3(slope,0.)*areaMask*.875);
    #endif
    vec3 v=normalize(cameraPosition-p);
    float nv=clamp(dot(n,v),0.,1.);
    float f=pow(1.-nv,5.);
    vec3 r=reflect(-v,n);
    #ifdef PAINT
      vec3 result=paint(p,n,r,f);
    #elif defined(GLAZING)
      vec3 result=windowLight(p,r,f);
    #elif defined(MIRROR)
      vec3 result=mirrorLight(p,r);
    #elif defined(DARK_TRIM)
      float soft=.34+.61*smoothstep(-.63,.78,n.y);
      vec3 result=tint*soft+vec3(.0016,.0021,.0033)*power*(1.+2.4*f);
      #ifdef SEAM
        result+=vec3(.013,.014,.016)*(.72+soft+.41*f);
      #endif
      result*=1.-.57*twilight;
    #elif defined(TYRE)
      float sheen=lobe(r.y-.35,.39)*(.47+.53*abs(r.z));
      float top=smoothstep(-.66,.76,n.y);
      float matte=dot(n,normalize(vec3(-.5,.54,.69)));
      float rubber=.006+.012*top+.013*max(0.,matte)+.021*sheen+.044*f;
      rubber*=1.+.63*areaMask*relief.z;
      vec3 result=rubber*mix(vec3(1.,1.04,1.11),vec3(.52,.68,.96),twilight);
    #else
      vec3 base=mix(vec3(.036*power),tint,metal);
      vec3 fresnel=mix(base,vec3(1.),f*(1.-roughness*.82));
      vec3 irradiance=mix(vec3(.14,.145,.155),vec3(.85,.94,1.),smoothstep(-.76,.92,n.y));
      float key=max(0.,dot(n,normalize(vec3(-.66,.82,.32))));
      float fill=max(0.,dot(n,normalize(vec3(.19,.53,-.6))));
      float lift=max(0.,dot(n,normalize(vec3(.89,.15,.23))));
      irradiance+=vec3(1.,.974,.94)*.71*key+vec3(.61,.73,1.)*.53*fill+vec3(.52)*lift;
      irradiance=mix(irradiance,irradiance*vec3(.26,.37,.59),twilight);
      vec3 reflected=boxes(r,p,roughness);
      vec3 result=irradiance*(1.-metal)*tint+reflected*fresnel;
      if(coat>0.) result+=boxes(r,p,.105)*coat*mix(.043,.58,f);
    #endif
    float detail=hash(floor(p*1850.))-.5;
    result*=1.+detail*flake;
    float height=smoothstep(.02,.61,p.y);
    result*=mix(.42,1.,height);
    result+=bright*tint*mix(1.,lightAtDusk,twilight);
    result*=visibility;
    #ifdef REAR_LIGHT
      // The smoked ribbon reads dark in the studio and illuminates at dusk.
      result*=mix(.235,1.,twilight);
      result+=emission*mix(.134,1.74,twilight);
    #else
      result+=emission*(1.+twilight*.74);
    #endif
    float alpha=opacity;
    #ifdef SCREEN
      // Windshield, panoramic roof and rear glass share a contour.
      // The demister is a filtered surface detail on the backlight only.
      float rear=smoothstep(1.024,1.05,p.x)*(1.-smoothstep(1.692,1.73,p.x));
      float pitch=(p.x+.27*p.z*p.z)*20.82;
      float aa=max(.015,fwidth(pitch));
      float wire=1.-smoothstep(.015-aa,.015+aa,abs(fract(pitch+.5)-.5));
      result*=1.-rear*wire*min(1.,.06/aa)*.45;
      float roof=smoothstep(-.373,-.192,p.x)*(1.-smoothstep(.692,.88,p.x));
      alpha+=.06*roof;
      result*=1.-.25*roof;
    #endif
    #ifdef LAMP_COVER
      // Light scattered within the molded cover, following each pair of
      // white bars. Lens coordinates are shared with the metric lamp model.
      float u=abs(p.z)-.756;
      float y=p.y-.688-u*.035;
      float d=max(0.,abs(abs(u)-.082)-.025);
      float glow=lobe(d,.021)*lobe(abs(y)-.034,.012);
      float wash=lobe(y-.02,.023)*lobe(u,.128);
      float rim=pow(1.-nv,2.);
      float streak=lobe(y-.054+.021*r.y,.013)*lobe(u+.025,.124);
      float silk=lobe(y-.025-.028*r.y,.024)*lobe(u+.009,.158);
      result*=.62;
      result+=vec3(.51,.755,1.)*(glow*(.68+3.74*twilight)+wash*.08+streak*.35);
      result+=vec3(.27,.399,.564)*silk*(1.-twilight*.66);
      result+=vec3(.08,.135,.22)*wash+.051*rim;
      alpha=clamp(.146+.48*rim+.241*glow+.38*streak+.20*silk,0.,.93);
      if (p.x > 0.) {
        result=vec3(.014,.02,.028)+boxes(r,p,.092)*.065;
        alpha=.27+.21*rim;
      }
    #endif
    gl_FragColor=vec4(result,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #ifdef SILVER_FINISH
      // Neutral metal has only a temperature shift, even on devices that
      // unpack normalised 8-bit vertex attributes differently.
      float lightness=dot(gl_FragColor.rgb,vec3(.216,.706,.078));
      float cool=clamp((gl_FragColor.b-gl_FragColor.r)*.464,-.054,.039+.139*twilight);
      vec3 neutral=clamp(vec3(lightness-cool*.838,lightness,lightness+cool*1.072),0.,1.);
      #ifdef PAINT
        gl_FragColor.rgb=mix(gl_FragColor.rgb,neutral,silverAmount);
      #else
        gl_FragColor.rgb=neutral;
      #endif
    #endif
  }
`;

type Finish = {
  color?: number;
  roughness?: number;
  metal?: number;
  coat?: number;
  power?: number;
  opacity?: number;
  flake?: number;
  bright?: number;
  lightAtDusk?: number;
  emission?: number;
  intensity?: number;
};

const finishes: Record<string, Finish> = {
  glass: { opacity: 0.972 },
  screen: { opacity: 0.876 },
  lens: { color: 0x526b85, metal: 0.19, coat: 0.7, opacity: 0.24 },
  mirror: { color: 0xc7d9e0, bright: 0.012 },
  projector: { color: 0x182333, metal: 0.35, coat: 0.46, bright: 0.055 },
  light: { emission: 0xd4edff, intensity: 3.1 },
  red: { emission: 0xff0512, intensity: 1.24 },
  tailglass: { color: 0x29141c, metal: 0.38, coat: 0.42 },
  stop: { color: 0x870817, coat: 0.4 },
  amber: { color: 0xb74c0c, bright: 0.094, roughness: 0.39, metal: 0.21, power: 0.38 },
  // A low warm fill catches the calipers and turned faces at dusk.
  brake: { color: 0xe50812, coat: 0.43, bright: 0.41, lightAtDusk: 0.57 },
  bronze: { color: 0xad885d, metal: 0.82, bright: 0.17, lightAtDusk: 0.83, roughness: 0.294 },
  badge: { color: 0xebbd59, bright: 0.87 },
  cut: { color: 0xe8e8e4, metal: 0.76, roughness: 0.22, bright: 0.18, lightAtDusk: 0.54 },
  alloy: { metal: 0.81, bright: 0.18 },
  enamel: { color: 0x191c21, roughness: 0.23, power: 0.81, bright: 0.14 },
  brushed: { color: 0x88898b, roughness: 0.4, bright: 0.094 },
  rubber: { power: 0.18, roughness: 0.67, flake: 0.10 },
  black: { power: 0.24 },
  upholstery: { color: 0x39393d, power: 0.35, roughness: 0.58, bright: 0.22 },
  curtain: { color: 0x3c3d40, power: 0.76, metal: 0.24, roughness: 0.32, bright: 0.17 },
  felt: { power: 0.10 },
  gap: { power: 0.14 },
  carbon: { color: 0x30343a, power: 0.48, bright: 0.21 },
  diffuser: { color: 0x43474e, power: 0.49, bright: 0.283 },
};

export function dress(model: THREE.Object3D, twilight: THREE.IUniform<number>, sidewall: THREE.Texture) {
  sidewall.wrapS = THREE.RepeatWrapping;
  // All detail levels, including the reflected car, share these uniforms.
  // The procedural base already contains the original silver response.
  const silverRGB = new THREE.Vector3(...paints.silver.rgb);
  const bodyTint = { value: new THREE.Vector3(1, 1, 1) };
  const silverAmount = { value: 1 };
  const body = {
    bodyTint, silverAmount,
    metal: { value: paints.silver.metal },
    roughness: { value: paints.silver.roughness },
    coat: { value: paints.silver.coat },
    flake: { value: paints.silver.flake },
  };
  const palette = new Map<string, THREE.ShaderMaterial>();
  const sources = new Set<THREE.Material>();
  model.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const original: THREE.MeshStandardMaterial = node.material;
    const name = original.name;
    const colored = !!node.geometry.getAttribute("color");
    const key = name + (colored ? "-baked" : "");
    sources.add(original);
    const existing = palette.get(key);
    if (existing) { node.material = existing; return; }
    const spec = finishes[name] ?? {};
    const material = new THREE.ShaderMaterial({
      name, vertexShader, fragmentShader,
      defines: {
        ...((name === "silver" || name === "cut") && { SILVER_FINISH: 1 }),
        ...(name === "silver" && { PAINT: 1 }),
        ...(name === "red" && { REAR_LIGHT: 1 }),
        ...(name === "mirror" && { MIRROR: 1 }),
        ...(name === "lens" && { LAMP_COVER: 1 }),
        ...(name === "rubber" && { TYRE: 1 }),
        ...(name === "screen" && { SCREEN: 1 }),
        ...(name === "gap" && { SEAM: 1 }),
        ...(["felt", "seal", "gap", "black"].includes(name) && { DARK_TRIM: 1 }),
        ...((name === "glass" || name === "screen") && { GLAZING: 1 }),
      },
      vertexColors: colored,
      side: name === "glass" || name === "screen" ? THREE.FrontSide : THREE.DoubleSide,
      transparent: !!spec.opacity,
      depthWrite: !spec.opacity,
      uniforms: {
        twilight,
        tint: { value: spec.color ? new THREE.Color(spec.color) : original.color.clone() },
        roughness: { value: spec.roughness ?? original.roughness },
        metal: { value: spec.metal ?? original.metalness },
        coat: { value: spec.coat ?? 0 },
        power: { value: spec.power ?? 1 },
        bright: { value: spec.bright ?? 0 },
        lightAtDusk: { value: spec.lightAtDusk ?? 0.36 },
        ...(name === "rubber" && { sidewall: { value: sidewall } }),
        opacity: { value: spec.opacity ?? 1 },
        flake: { value: spec.flake ?? 0 },
        emission: { value: new THREE.Color(spec.emission ?? 0).multiplyScalar(spec.intensity ?? 1) },
        ...(name === "silver" && body),
        ...(name === "mirror" && { bodyTint }),
      },
    });
    node.material = material;
    palette.set(key, material);
  });
  sources.forEach((source) => source.dispose());
  const target = new THREE.Vector3();
  let applied: Paint | undefined = "silver";
  return function applyPaint(paint: Paint, from: Paint = paint, progress = 1) {
    // Camera movement alone doesn't change the material.
    if (applied === paint && progress === 1) return;
    applied = progress === 1 ? paint : undefined;
    const a = paints[from], b = paints[paint];
    bodyTint.value.fromArray(a.rgb).lerp(target.fromArray(b.rgb), progress).divide(silverRGB);
    silverAmount.value = THREE.MathUtils.lerp(+(from === "silver"), +(paint === "silver"), progress);
    for (const key of ["metal", "roughness", "coat", "flake"] as const) {
      body[key].value = THREE.MathUtils.lerp(a[key], b[key], progress);
    }
  };
}
