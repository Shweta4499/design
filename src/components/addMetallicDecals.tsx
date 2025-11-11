"use client";

import * as THREE from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { useEffect } from "react";
import { getBevelExtraHeight } from "@/utils/bevelMath"; // imported here



/**
 * Adds metallic decals (gold, silver, etc.) on final mesh.
 * Works for metallic-only or mixed types (emboss metallic / deboss metallic).
 */
export function AddMetallicDecals({
  finalMesh,
  decorativeFinishes,
}: {
  finalMesh: THREE.Mesh | undefined;
  decorativeFinishes: any[];
}) {
  useEffect(() => {
    if (!finalMesh) return;

    //  Get base layer depth for reference
    const base = decorativeFinishes.find((f: any) => f.isBase);
    const baseDepth = base?.depth || 1;

    //  Filter all metallic-related finishes (metallic, emboss_metallic, deboss_metallic)
    const metallicFinishes = decorativeFinishes.filter(
      (f: any) => f.decorationType?.includes("metallic")
    );

    const loader = new THREE.TextureLoader();

    metallicFinishes.forEach((finish: any) => {
      const decalData = finish.decal;
      if (!decalData?.decalPath) return;

      loader.load(decalData.decalPath, (texture) => {
        const colors: Record<string, THREE.ColorRepresentation> = {
          gold: 0xd4af37,
          silver: 0xc0c0c0,
          bronze: 0xcd7f32,
          copper: 0xb87333,
        };
        const tint = colors[decalData.metalColor || "silver"];

        // ⚙️ 3. Material setup for metallic look
        const material = new THREE.MeshPhysicalMaterial({
          map: texture,
          color: tint,
          transparent: true,
          alphaTest: 0.5,
          side: THREE.DoubleSide,
          metalness: 1,
          roughness: 0.15,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          envMapIntensity: 2,
           depthWrite: false,            
  polygonOffset: true,          
  polygonOffsetFactor: -0.2,    
        });

        finalMesh.updateMatrixWorld(true);
        




        //  4. Determine Z-position based on metallic type
        const logoDepth = finish.depth || 0;
                const bevelExtra = getBevelExtraHeight(logoDepth); // 👈 replaces +0.199
   //     console.log(logoDepth)
        let zPos = baseDepth; // default: metallic only

        if (finish.decorationType.includes("emboss+metallic")) {
          zPos = baseDepth +logoDepth+bevelExtra+0.0099; // raised
        } else if (finish.decorationType.includes("deboss+metallic")) {
          zPos = baseDepth -logoDepth; // pushed in
        }

        //  5. Position decal
        const pos = new THREE.Vector3(
          decalData.position?.x || 0,
          decalData.position?.y || 0,
          zPos
        );
        console.log(pos.x)
        console.log(pos.y)
        console.log(pos.z)
        console.log(zPos)



        const zScale = Math.min(baseDepth * 0.1, 0.1);
        const size = new THREE.Vector3(
          decalData.scale?.x || 6,
          decalData.scale?.y || 6,
          zScale
        );

        const rot = new THREE.Euler(
          THREE.MathUtils.degToRad(decalData.rotation?.x ?? 0),
          THREE.MathUtils.degToRad(decalData.rotation?.y ?? 0),
          THREE.MathUtils.degToRad(decalData.rotation?.z ?? 0)
        );

        // 6. Create decal geometry and mesh
        const decalGeometry = new DecalGeometry(finalMesh, pos, rot, size);
        const decalMesh = new THREE.Mesh(decalGeometry, material);
        decalMesh.name = "metallicDecal";

        finalMesh.parent?.add(decalMesh);
        console.log("Decal vertex count:", decalGeometry.attributes.position?.count);
console.log(bevelExtra)
console.log(zScale)


      });
    });
  }, [finalMesh, decorativeFinishes]);

  return null;
}
