import * as THREE from "three";

// The camera sees a little scatter around each light guide. Keep it local
// to the optical surfaces, with a depth test against the body. This avoids
// a full-screen bloom pass and leaves the silver highlights crisp.
export function createHalos(twilight: THREE.IUniform<number>) {
  const positions: number[] = [];
  const coordinates: number[] = [];
  const indices: number[] = [];
  function pair(x: number, y: number, z: number, u: number) {
    // Match the easing used on the ends of the body past the arches.
    const t = THREE.MathUtils.smoothstep(Math.abs(x), 1.83, x > 0 ? 2.4914688 : 2.435);
    x += Math.sign(x) * 0.0182656 * t;
    if (x > 0) z *= 0.9985907;
    const i = positions.length / 3;
    positions.push(x, y, z, x, y, z);
    coordinates.push(u, -1, u, 1);
    if (u > -1) indices.push(i - 2, i - 1, i, i - 1, i, i + 1);
  }
  for (const sign of [1, -1]) {
    for (const [x, y, z] of [
      [-2.019, .719, .674], [-2.046, .651, .674],
      [-1.942, .725, .84], [-1.965, .657, .84],
    ]) {
      pair(x, y, z * sign, -1);
      pair(x, y, z * sign, 1);
    }
    // Sampled centre line of each half of the rear ribbon.
    const rail = [
      [2.344, .864, 0], [2.343, .863, .118], [2.338, .863, .234],
      [2.327, .863, .347], [2.31, .862, .455], [2.284, .861, .556],
      [2.25, .86, .648], [2.207, .857, .73], [2.153, .854, .8],
      [2.122, .853, .83], [2.088, .852, .855], [2.052, .853, .874],
      [2.013, .854, .889], [1.97, .856, .899], [1.924, .86, .907],
    ];
    rail.forEach(([x, y, z], i) => pair(x, y, z * sign, 2 * i / (rail.length - 1) - 1));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(coordinates, 2));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    forceSinglePass: true,
    side: THREE.DoubleSide,
    uniforms: { twilight },
    vertexShader: /* glsl */ `
      varying vec2 st;
      varying float strength, rear;
      void main() {
        st=uv;
        rear=step(0.,position.x);
        vec3 v=normalize(cameraPosition-position);
        vec4 p=viewMatrix*vec4(position,1.);
        if(rear>.5) {
          p.y+=uv.y*.076;
          p.z+=.094;
          float a=1.41*pow(.5*(uv.x+1.),1.7);
          strength=smoothstep(-.10,.77,v.x*cos(a)+sign(position.z)*v.z*sin(a));
        } else {
          p.xy+=uv*vec2(.157,.112);
          p.z+=.062;
          float lens=dot(v,normalize(vec3(-1.,.13,.23*sign(position.z))));
          strength=smoothstep(.09,.89,lens);
        }
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float twilight;
      varying vec2 st;
      varying float strength, rear;
      float g(float d) {return exp(-d*d);}
      void main() {
        vec3 scatter;
        if(rear>.5) {
          float edge=1.-smoothstep(.62,1.,st.x);
          float amount=.124*g(st.y*2.26)+.38*g(st.y*6.6);
          scatter=vec3(1.,.018,.059)*amount*edge*(.108+twilight*1.082);
        } else {
          float core=g(st.x*3.1)*g(st.y*5.7);
          float aura=g(st.x*2.1)*g(st.y*2.34);
          float arc=g(st.x*1.9)*g(st.y*23.);
          scatter=vec3(.51,.77,1.)*(.16*aura+.49*core+.15*arc)*(.196+twilight*1.024);
        }
        gl_FragColor=vec4(strength*scatter,1.);
      }
    `,
  });
  const glow = new THREE.Mesh(geometry, material);
  glow.renderOrder = 2;
  return glow;
}
