"use client";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import { addDirectionalLights } from "@/utils/light";
import { Csg } from "./csg";

export function Canvas3D() {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0, 70], fov: 60 }}
      onCreated={({ scene, gl }) => {
        scene.background = new THREE.Color(0xffffff);
        gl.shadowMap.enabled = true;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        addDirectionalLights(scene);
      }}
    >
      <ambientLight intensity={0.5} />
      <Csg/>
      <OrbitControls />
      <Environment preset="night" />
    </Canvas>
  );
}
