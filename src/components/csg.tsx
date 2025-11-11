"use client";

import * as THREE from "three";
import { useEffect, useState } from "react";
import { CSG } from "three-csg-ts";
import decorationsData from "@/data/decorations.json";
import { applyUVMapping } from "@/utils/uvMapping";
import { createExtrudedMesh } from "./createExtrudedMesh";
import * as BufferGeometryUtils from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { AddMetallicDecals } from "./addMetallicDecals";

export function Csg() {
  const [finalMesh, setFinalMesh] = useState<THREE.Mesh>();

  useEffect(() => {
    const decorativeFinishes = (decorationsData as any).decorativeFinishes || [];
    const baseData = decorativeFinishes.find((i: any) => i.isBase);

    if (!baseData) {
      console.error("❌ No base found in JSON.");
      return;
    }

    // 🧱 Base mesh
    const baseMesh = createExtrudedMesh(
      baseData.d,
      baseData.depth,
      baseData.texture,
      "#ccc",
      false
    );

    const t = baseData.baseTransform || {};
    baseMesh.position.set(t.position?.x || 0, t.position?.y || 0, t.position?.z || 0);
    baseMesh.rotation.set(
      THREE.MathUtils.degToRad(t.rotation?.x || 0),
      THREE.MathUtils.degToRad(t.rotation?.y || 0),
      THREE.MathUtils.degToRad(t.rotation?.z || 0)
    );
    baseMesh.scale.set(t.scale?.x || 0.05, t.scale?.y || 0.05, t.scale?.z || 0.05);
    baseMesh.updateMatrixWorld(true);

    let currentMesh = baseMesh;
    const baseDepth = baseData.depth || 0;

    // Process each decorative finish
    for (const finish of decorativeFinishes) {
      if (finish.isBase || !finish.d) continue;

      const type = finish.decorationType || "";
      const isEmboss = type.includes("emboss");
      const isDeboss = type.includes("deboss");
      const isMetallic = type.includes("metallic");

      // If it's purely metallic (no emboss/deboss), skip geometry step
      if (isMetallic && !isEmboss && !isDeboss) continue;

      const logoDepth = finish.depth || 2;
      const logoMesh = createExtrudedMesh(finish.d, logoDepth, undefined, "#888", true);

      const lt = finish.logoTransform || {};
      const zOffset = isEmboss
        ? baseDepth
        : isDeboss
        ? baseDepth - logoDepth
        : baseDepth;

      logoMesh.position.set(
        lt.position?.x || 0,
        lt.position?.y || 0,
        (lt.position?.z ?? 0) + zOffset
      );
      logoMesh.rotation.set(
        THREE.MathUtils.degToRad(lt.rotation?.x || 0),
        THREE.MathUtils.degToRad(lt.rotation?.y || 0),
        THREE.MathUtils.degToRad(lt.rotation?.z || 0)
      );
      logoMesh.scale.set(lt.scale?.x || 1, lt.scale?.y || 1, lt.scale?.z || 1);
      logoMesh.updateMatrixWorld(true);

      const baseCSG = CSG.fromMesh(currentMesh);
      const logoCSG = CSG.fromMesh(logoMesh);
      const result = isEmboss
        ? baseCSG.union(logoCSG)
        : isDeboss
        ? baseCSG.subtract(logoCSG)
        : null;

      if (!result) continue;

      currentMesh = CSG.toMesh(result, new THREE.Matrix4(), baseMesh.material);
      currentMesh.geometry = BufferGeometryUtils.mergeVertices(currentMesh.geometry);
      currentMesh.geometry.computeVertexNormals();
      applyUVMapping(currentMesh.geometry, { normalize: true });
    }

    setFinalMesh(currentMesh);
  }, []);

  const decorativeFinishes = (decorationsData as any).decorativeFinishes || [];

  if (!finalMesh) return null;

  return (
    <>
      <primitive object={finalMesh} />
      <AddMetallicDecals finalMesh={finalMesh} decorativeFinishes={decorativeFinishes} />
    </>
  );
}
