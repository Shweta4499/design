"use client";

import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { normalizeUVs } from "@/utils/uvMapping";

/**
 * Creates an extruded 3D mesh from an SVG path.
 * Supports bevel only for logo geometry to optimize performance.
 */
export function createExtrudedMesh(
  d: string,
  depth: number,
  texturePath?: string,
  color: string = "#ffffff",
  isLogo: boolean = false 
): THREE.Mesh {
  //  Parse SVG path 
  const loader = new SVGLoader();
  const svgString = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="black"/></svg>`;
  const data = loader.parse(svgString);

  const shapes: THREE.Shape[] = [];
  data.paths.forEach((path) => {
    const shapeList = SVGLoader.createShapes(path);
    shapes.push(...shapeList);
  });

  // Choose bevel settings based on role (logo or base)
  const bevelOptions = isLogo
    ? {
         steps: 3,                 // smoother interpolation front ↔ back
         bevelEnabled: true,
         bevelThickness: depth, // deep curve inward
         bevelSize: depth * 25,      // wide outward curve
         bevelSegments: 24,            // more rounded segments
         curveSegments: 32,     
      }
    : {
        bevelEnabled: false,
        steps: 1,
        curveSegments: 6,
      };

  // Create extruded geometry
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth,
    ...bevelOptions,
  });

  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  geometry.translate(-box.min.x, -box.min.y, -box.min.z);

  normalizeUVs(geometry);
  geometry.computeVertexNormals();

  // --- Optional texture ---
  const texture = texturePath ? new THREE.TextureLoader().load(texturePath) : null;

  // Materials (front, side, back) ---
  const materials: THREE.Material[] = [
    new THREE.MeshStandardMaterial({
      map: texture || null,
      color: new THREE.Color(color),
      metalness: 0.4,
      roughness: 0.5,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xf0f0f0,
      metalness: 0.2,
      roughness: 0.7,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xc0c0c0,
      metalness: 0.3,
      roughness: 0.6,
    }),
  ];

  const mesh = new THREE.Mesh(geometry, materials);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return mesh;
}
