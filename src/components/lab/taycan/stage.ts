import * as THREE from "three";
import { createHalos } from "./lamps";

// A screen-filling cyclorama and machined turntable. Each fragment uses a
// ray through the actual perspective camera, including its film offset.
const vertexShader = /* glsl */ `
  uniform mat4 unproject;
  varying vec2 st;
  varying vec3 direction;
  void main() {
    st = uv;
    vec4 pixel=unproject*vec4(position.xy,.85,1.);
    direction=pixel.xyz/pixel.w-cameraPosition;
    gl_Position = vec4(position.xy, .99999, 1.);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 st;
  varying vec3 direction;
  uniform sampler2D contact, mirror;
  uniform float twilight;
  const float radius=3.18;
  float noise(vec2 uv) {
    vec3 p=fract(vec3(uv.xyx)*.1031);
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z)-.5;
  }
  float line(float dist, float size, float aa) {
    return (1.-smoothstep(size-aa,size+aa,abs(dist)))*min(1.,size/aa);
  }
  float sq(float x) {return x*x;}
  void main() {
    vec3 r=normalize(direction);
    vec3 ray=cameraPosition+r*cameraPosition.y/max(.00001,-r.y);
    vec2 p=ray.xz;
    float d=length(p);
    // Near the horizon two adjacent rays can intersect the floor kilometres
    // apart. Bound the filter so it cannot project the deck into the sky.
    float aa=clamp(.59*fwidth(d),.00032,.045);
    float grain=noise(gl_FragCoord.xy);
    vec2 center=2.*st-1.;
    float halo=exp(-sq((st.y-.45)*3.8)-sq((st.x-.48)*1.72));
    float mist=exp(-sq((st.y-.305)*6.4));
    // The sweep of the back wall doubles as a broad light source.
    float source=exp(-sq((st.y-.39)*3.38)-sq((st.x-.66)*2.87));
    vec3 sky=vec3(.051,.061,.086)+vec3(.156,.182,.229)*halo+vec3(.239,.268,.304)*source;
    sky+=vec3(.13,.134,.14)*mist;
    vec3 blue=vec3(.008,.011,.022)+halo*vec3(.049,.084,.167)+vec3(.05,.068,.105)*mist;
    sky=mix(sky,blue,twilight);
    // The studio floor runs below the raised deck. Both surfaces meet
    // the same low curved wall. The reveal under the machined apron casts
    // a short contact shadow and bounces a small amount of light.
    const float base=.129;
    float slope=max(.00001,-r.y);
    vec2 room=ray.xz+base*r.xz/slope;
    float distanceToFloor=length(room);
    float offset=max(0.,distanceToFloor-radius);
    vec3 rim=vec3(.67,.802,1.);
    float shadow=(1.-.935*exp(-offset/.296))*(1.-.26*exp(-offset/1.154));
    vec3 floorLight=mix(vec3(.077,.086,.106),vec3(.010,.013,.027),twilight);
    vec3 floorColor=floorLight*(.9+grain*.032)*shadow;
    floorColor+=rim*(.032+.017*twilight)*exp(-sq((offset-.131)/.158));
    vec3 color=mix(floorColor,sky,smoothstep(3.88,11.5,distanceToFloor));
    if(r.y>=-.00001)color=sky;

    if(r.y<0.) {
      // Solve for the nearer hit on the vertical cylinder. A screen-space
      // extrusion would change apparent height at the sides during orbit.
      float a=max(.00001,dot(r.xz,r.xz));
      float b=dot(p,r.xz);
      float determinant=b*b-a*(dot(p,p)-radius*radius);
      float apron=slope*(-b-sqrt(max(0.,determinant)))/a;
      float hAA=clamp(.57*fwidth(apron),.00035,.011);
      float edgeAA=clamp(.55*fwidth(determinant),.00005,.04);
      float hit=smoothstep(-edgeAA,edgeAA,determinant)*(1.-smoothstep(base-hAA,base+hAA,apron));
      if(hit>0.&&b<0.&&apron>=0.) {
        float facing=sqrt(max(0.,determinant)/a)/radius;
        vec3 metal=vec3(.018,.022,.029)*(.42+facing);
        metal*=1.-.84*smoothstep(.083,.125,apron);
        metal+=rim*(1.64+.67*twilight)*line(apron-.057,.0041,hAA);
        metal+=rim*.13*exp(-sq((apron-.057)/.018));
        metal+=rim*.084*line(apron-.014,.007,hAA);
        metal+=rim*.036*line(apron-.101,.0019,hAA);
        color=mix(color,metal,hit);
      }
      if(d<radius+aa) {
        vec2 t=vec2(.5+p.x/6.68,1.-abs(p.y)/2.36);
        float visibility=texture2D(contact,t).r;
        vec3 deck=mix(vec3(.082,.091,.113),vec3(.033,.042,.061),twilight);
        float sweep=smoothstep(1.5,3.5,d)*(.5+.5*dot(-p/max(d,.001),normalize(cameraPosition.xz)));
        deck+=vec3(.093,.111,.149)*sweep;
        // Soft spill on the satin floor in front of the running lights.
        float front=exp(-sq((p.x+2.88)/.565)-sq((abs(p.y)-.793)/.377));
        float rear=exp(-sq((p.x-2.685)/.367)-sq(p.y/1.146));
        deck+=twilight*(vec3(.042,.09,.145)*front+vec3(.073,.002,.009)*rear);
        deck*=1.+grain*.035;
        deck*=mix(.049,1.,visibility);
        {
          vec2 uv=vec2(st.x,1.-st.y);
          vec2 offset=vec2(0.,.0048);
          vec4 reflection=textureLod(mirror,uv,.61)*.42;
          reflection+=textureLod(mirror,uv-offset,1.1)*.29;
          reflection+=textureLod(mirror,uv+offset,1.1)*.29;
          float k=(.093+.119*pow(1.-slope,3.))*(.345+.655*visibility);
          deck=deck*(1.-k*reflection.a)+reflection.rgb*k;
        }
        deck*=1.-.63*line(d-radius+.146,.0035,aa);
        deck+=rim*.23*line(d-radius+.138,.0025,aa);
        deck+=rim*.044*smoothstep(radius-.115,radius-.008,d);
        deck+=rim*.58*line(d-radius+.013,.0043,aa);
        color=mix(deck,color,smoothstep(radius-aa,radius+aa,d));
      }
    }
    float vignette=1.-.2*dot(center,center);
    gl_FragColor=vec4(color*vignette,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=grain*.004;
  }
`;

export function createStage(
  scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer,
  contact: THREE.Texture, twilight: THREE.IUniform<number>,
) {
  const mirror = new THREE.WebGLRenderTarget(256, 128, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    depthBuffer: true,
  });
  const reflected = new THREE.PerspectiveCamera();
  const direction = new THREE.Vector3();
  const unproject = new THREE.Matrix4();
  const material = new THREE.ShaderMaterial({
    uniforms: {
      twilight,
      unproject: { value: unproject },
      contact: { value: contact },
      mirror: { value: mirror.texture },
    },
    depthWrite: false, vertexShader, fragmentShader,
  });
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  backdrop.layers.enable(1);
  backdrop.frustumCulled = false;
  // Draw the floor after opaque surfaces to skip its lighting and blur
  // wherever the car has already filled the depth buffer.
  backdrop.renderOrder = 10;
  const halos = createHalos(twilight);
  halos.layers.enable(1);
  scene.add(backdrop, halos);

  function draw(reflectionLayer: number) {
    camera.updateMatrixWorld();
    unproject.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    reflected.copy(camera);
    reflected.layers.set(reflectionLayer);
    reflected.position.y *= -1;
    camera.getWorldDirection(direction);
    direction.y *= -1;
    reflected.up.set(0, 1, 0);
    reflected.lookAt(direction.add(reflected.position));
    reflected.projectionMatrix.elements[9] *= -1;
    backdrop.visible = false;
    renderer.setRenderTarget(mirror);
    renderer.render(scene, reflected);
    renderer.setRenderTarget(null);
    backdrop.visible = true;
    renderer.render(scene, camera);
  }

  return {
    draw,
    dispose() {
      scene.remove(backdrop, halos);
      halos.geometry.dispose();
      halos.material.dispose();
      backdrop.geometry.dispose();
      material.dispose();
      mirror.dispose();
    },
  };
}
