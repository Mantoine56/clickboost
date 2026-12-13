import * as THREE from "three";
import { makeRoom, sampleRoom } from "../rooms";
import type { Room } from "../viewpoints";
import type { Factory } from "./scene";
import { applyCamera, type CameraState } from "./camera";

type Frame = CameraState & { cloud: boolean };

export const room: Factory<Room, Frame> = async (canvas, gl, name) => {
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new THREE.Scene();
  const set = makeRoom(name);
  let points: ReturnType<typeof sampleRoom> | undefined;
  const key = new THREE.DirectionalLight(0xfff2dc,2.45);
  key.position.set(5,8,3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{top:6,left:-6,right:6,bottom:-6, near:.1,far:24});
  key.shadow.normalBias = .012;
  key.shadow.bias = -.00019;
  const fill = new THREE.HemisphereLight(0xfffffd,0xeac7bf,2);
  scene.add(key,fill,set.group);
  const camera = new THREE.PerspectiveCamera(34,1,.1,80);
  let lastWidth = 0, lastHeight = 0, lastRatio = 0;
  return {
    info: undefined,
    draw(frame) {
      const { width, height, ratio, cloud } = frame;
      if (width !== lastWidth || height !== lastHeight || ratio !== lastRatio) {
        renderer.setDrawingBufferSize(width, height, ratio);
        lastWidth = width;
        lastHeight = height;
        lastRatio = ratio;
      }
      applyCamera(camera, frame);
      if (cloud && !points) {
        points = sampleRoom(set.group);
        scene.add(points);
      }
      set.group.visible = !cloud;
      if (points) points.visible = cloud;
      renderer.render(scene, camera);
    },
    dispose() {
      set.dispose();
      points?.geometry.dispose();
      points?.material.dispose();
      key.shadow.dispose();
      renderer.dispose();
    },
  };
};
