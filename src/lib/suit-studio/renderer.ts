import { material } from "./palette";

type Plate = {
  photo: HTMLImageElement;
  light: HTMLImageElement;
  map: HTMLImageElement;
  dyes: Uint8ClampedArray;
};

type Renderer = {
  change: (code: string) => void;
  camera: (x: number, y: number) => void;
  dispose: () => void;
};

export type Mode = "relief" | "still";
export type Studio = Renderer & { export: (width: number, reference?: string) => HTMLCanvasElement };

async function image(name: string) {
  const img = new Image();
  img.src = "/lab/suit-studio/studio-" + name;
  await img.decode();
  return img;
}

function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function pixels(img: HTMLImageElement, width = img.width, height = img.height) {
  const canvas = surface(width, height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);
  canvas.width = canvas.height = 0;
  return data;
}

const weave = (code: string) => code[0] === "1" ? .8 : .95;

// The red mask follows the jacket. Green covers both silk pieces, separated
// at 62% of the photograph width. Blue follows the shirt.
function printRenderer(plate: Plate, width: number) {
  const height = width / 1.5;
  const original = pixels(plate.photo, width, height);
  const light = pixels(plate.light, width, height);
  const masks = pixels(plate.map, width, height);
  const plane = surface(width, height);
  const context = plane.getContext("2d", { alpha: false })!;
  const layer = context.createImageData(width, height);
  const photo = layer.data;

  return (code: string) => {
    const ramp = material(plate.dyes, code);
    const strength = weave(code);
    photo.set(original);
    for (let i = 0; i < original.length; i += 4) {
      const wool = masks[i], silk = masks[i + 1], shirt = masks[i + 2];
      if (!(wool || silk || shirt)) continue;
      const tone = (original[i] * 77 + original[i + 1] * 150 + original[i + 2] * 29 + 128) >> 8;
      if (wool) {
        const index = light[i] * 4;
        const detail = (tone - light[i]) * strength;
        for (let channel = 0; channel < 3; channel++) {
          const base = original[i + channel];
          const dyed = ramp[index + channel] + detail + .14 * (base - tone);
          photo[i + channel] = base + (dyed - base) * (wool / 255);
        }
      }
      if (silk || shirt) {
        const row = silk ? (i / 4 % width < width * .62 ? 1 : 2) : 3;
        const index = 4 * (tone + row * 256);
        const alpha = (silk || shirt) / 255;
        for (let channel = 0; channel < 3; channel++) {
          photo[i + channel] += (ramp[index + channel] - photo[i + channel]) * alpha;
        }
      }
    }
    context.putImageData(layer, 0, 0);
    return plane;
  };
}

const vertex = `#version 300 es
precision highp float;
in vec2 point;
out vec2 uv;
out float shade;
uniform sampler2D elevation;
uniform vec2 camera;
void main(){
 uv=point;
 float z=texture(elevation,uv).r;
 vec2 ratio=vec2(1.5,1.);
 vec3 p=vec3((point-.5)*ratio,(z-.63)*.32);
 // Rotate the relief about the sternum and project using a long lens.
 vec2 angle=camera*vec2(.096,.063);
 float x=p.x*cos(angle.x)+p.z*sin(angle.x);
 float depth=p.z*cos(angle.x)-p.x*sin(angle.x);
 float y=p.y*cos(angle.y)+depth*sin(angle.y);
 float shift=depth*cos(angle.y)-p.y*sin(angle.y)-p.z;
 vec2 pos=vec2(x,y)/ratio/(1.-shift*.26);
 gl_Position=vec4(pos*vec2(2.,-2.),0.,1.);
 shade=(z-.2)*dot((uv-.5),camera*vec2(.052,.035));
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
in float shade;
out vec4 outputColour;
uniform sampler2D photograph;
uniform sampler2D masks;
uniform sampler2D light;
uniform sampler2D dyes;
uniform float strength;
vec3 tone(float v,float row){
 return texture(dyes,vec2((clamp(v,0.,1.)*255.+.5)/256.,(row+.5)/4.)).rgb;
}
void main(){
 vec3 color=texture(photograph,uv).rgb;
 vec3 m=texture(masks,uv).rgb;
 float luma=dot(color,vec3(.299,.587,.114));
 float key=texture(light,uv).r;
 vec3 wool=tone(key,0.)+(luma-key)*strength+(color-vec3(luma))*.14;
 vec3 look=mix(color,wool,m.r);
 look=mix(look,tone(luma,uv.x<.62?1.:2.),m.g);
 look=mix(look,tone(luma,3.),m.b);
 outputColour=vec4(look+shade*vec3(1.,.88,.75)*(m.r+m.g*1.8+m.b*.45),1.);
}`;

type GL = WebGL2RenderingContext;

function program(gl: GL) {
  const pipeline = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(pipeline, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(pipeline);
  if (!gl.getProgramParameter(pipeline, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(pipeline) ?? "Shader link failed");
  }
  gl.useProgram(pipeline);
  return pipeline;
}

function grid(gl: GL, pipeline: WebGLProgram, w: number, h: number) {
  const vertices = new Float32Array((w + 1) * (h + 1) * 2);
  const triangles = new Uint16Array(w * h * 6);
  let i = 0, j = 0;
  for (let v = 0; v <= h; v++) {
    for (let u = 0; u <= w; u++) {
      vertices[i++] = u / w;
      vertices[i++] = v / h;
      if (v < h && u < w) {
        const a = v * (w + 1) + u, b = a + 1, c = a + w + 1, d = c + 1;
        triangles.set([a, c, b, b, c, d], j);
        j += 6;
      }
    }
  }
  const points = gl.createBuffer(), indices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pipeline, "point");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
  return {
    length: triangles.length,
    dispose() {
      gl.deleteBuffer(points);
      gl.deleteBuffer(indices);
    },
  };
}

function bindTexture(gl: GL, pipeline: WebGLProgram, name: string, unit: number, img?: HTMLImageElement, mips = false) {
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  if (img) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  for (const dir of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, dir, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(pipeline, name), unit);
  return texture;
}

function relief(canvas: HTMLCanvasElement, gl: GL, plate: Plate, elevation: HTMLImageElement, first: string): Renderer {
  const pipeline = program(gl);
  const mesh = grid(gl, pipeline, 180, 120);
  const camera = gl.getUniformLocation(pipeline, "camera");
  const strength = gl.getUniformLocation(pipeline, "strength");
  const textures = [
    bindTexture(gl, pipeline, "photograph", 0, plate.photo, true),
    bindTexture(gl, pipeline, "masks", 1, plate.map, true),
    bindTexture(gl, pipeline, "light", 2, plate.light),
    bindTexture(gl, pipeline, "elevation", 3, elevation),
    bindTexture(gl, pipeline, "dyes", 4),
  ];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let x = 0, y = 0, tx = 0, ty = 0, frame = 0, start = 0, last = 0;
  let target = material(plate.dyes, first), previous = target;
  const buffer = target.slice();
  let currentWeave = weave(first), startWeave = currentWeave, endWeave = currentWeave;

  function mix(t: number) {
    for (let i = 0; i < buffer.length; i++) buffer[i] = Math.round(previous[i] + (target[i] - previous[i]) * t);
    currentWeave = startWeave + (endWeave - startWeave) * t;
    gl.uniform1f(strength, currentWeave);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, textures[4]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, buffer);
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const delta = Math.min(64, Math.max(1, now - last));
    last = now;
    const lerp = reduced.matches ? 1 : 1 - Math.exp(-delta / 115);
    x += (tx - x) * lerp;
    y += (ty - y) * lerp;
    if (start) {
      const t = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - start) / 475));
      mix(t * t * (3 - 2 * t));
      if (t === 1) start = 0;
    }
    gl.uniform2f(camera, x, y);
    gl.drawElements(gl.TRIANGLES, mesh.length, gl.UNSIGNED_SHORT, 0);
    if (start || Math.abs(tx - x) + Math.abs(ty - y) > .003) requestDraw();
  }

  function resize() {
    const width = 3 * Math.round(Math.min(2130, Math.max(720, canvas.clientWidth * Math.min(devicePixelRatio, 2))) / 3);
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = width / 1.5;
      gl.viewport(0, 0, width, canvas.height);
    }
  }
  function center() {
    tx = ty = 0;
    requestDraw();
  }

  resize();
  mix(1);
  draw(performance.now());
  if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error("WebGL initialization failed");
  const observer = new ResizeObserver(() => { resize(); requestDraw(); });
  observer.observe(canvas);
  reduced.addEventListener("change", center);

  return {
    change(code) {
      previous = buffer.slice();
      target = material(plate.dyes, code);
      startWeave = currentWeave;
      endWeave = weave(code);
      start = performance.now();
      requestDraw();
    },
    camera(a, b) {
      if (reduced.matches) return;
      tx = a;
      ty = b;
      requestDraw();
    },
    dispose() {
      reduced.removeEventListener("change", center);
      observer.disconnect();
      cancelAnimationFrame(frame);
      textures.forEach(texture => gl.deleteTexture(texture));
      mesh.dispose();
      gl.deleteProgram(pipeline);
    },
  };
}

export async function loadPlate() {
  const [photo, light, map, palette, elevation] = await Promise.all([
    image("photo.webp"), image("light.webp"), image("map.png"), image("dyes.png"),
    image("depth.png").catch(() => null),
  ]);
  return { photo, light, map, dyes: pixels(palette), elevation };
}

export function mount(host: HTMLElement, plate: Awaited<ReturnType<typeof loadPlate>>, initial: string, onMode: (mode: Mode) => void): Studio {
  let code = initial;
  const canvas = document.createElement("canvas");
  host.append(canvas);
  let renderer: Renderer;
  let gl: GL | null = null;
  function releaseContext() {
    if (gl && !gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
    gl = null;
  }

  // A WebGL canvas cannot be reused as a 2D canvas. Replace only the drawing
  // surface so the frame, current look and inspection controls stay in place.
  function still(): Renderer {
    releaseContext();
    const draw = printRenderer(plate, host.clientWidth < 600 ? 1152 : 1602);
    host.replaceChildren(draw(code));
    onMode("still");
    return { change: draw, camera() {}, dispose() {} };
  }

  function fallback(event: Event) {
    event.preventDefault();
    renderer.dispose();
    renderer = still();
  }

  function initialize(): Renderer {
    try {
      gl = canvas.getContext("webgl2", {
        alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power",
      });
      if (gl && plate.elevation && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= plate.photo.width) {
        const live = relief(canvas, gl, plate, plate.elevation, code);
        canvas.addEventListener("webglcontextlost", fallback, { once: true });
        onMode("relief");
        return live;
      }
    } catch {
      // Some browsers throw instead of returning null when graphics are blocked.
    }
    return still();
  }

  renderer = initialize();
  return {
    change(next) {
      if (next === code) return;
      code = next;
      renderer.change(code);
    },
    camera(x, y) { renderer.camera(x, y); },
    export(width, reference = code) { return printRenderer(plate, width)(reference); },
    dispose() {
      canvas.removeEventListener("webglcontextlost", fallback);
      renderer.dispose();
      host.replaceChildren();
      releaseContext();
    },
  };
}
