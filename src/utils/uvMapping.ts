import * as THREE from "three";

export function normalizeUVs(geometry: THREE.BufferGeometry): void {
  geometry.computeBoundingBox();

  const box = geometry.boundingBox!;
  const size = new THREE.Vector3();
  box.getSize(size);
  const pos = geometry.attributes.position;

  const uvs: number[] = [];

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);

    // Normalize between [0, 1]
    uvs.push(
      (x - box.min.x) / size.x,
      (y - box.min.y) / size.y
    );
  }

  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
}


export function tileUVs(
  geometry: THREE.BufferGeometry,
  tileX: number = 2,
  tileY: number = 2
): void {
  const uvs = geometry.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uvs.count; i++) {
    uvs.setXY(i, uvs.getX(i) * tileX, uvs.getY(i) * tileY);
  }
  uvs.needsUpdate = true;
}


export function mirrorUVs(
  geometry: THREE.BufferGeometry,
  mirrorX: boolean = false,
  mirrorY: boolean = false
): void {
  const uvs = geometry.attributes.uv as THREE.BufferAttribute;

  for (let i = 0; i < uvs.count; i++) {
    const u = uvs.getX(i);
    const v = uvs.getY(i);

    const newU = mirrorX ? 1 - u : u;
    const newV = mirrorY ? 1 - v : v;

    uvs.setXY(i, newU, newV);
  }

  uvs.needsUpdate = true;
}


export function applyUVMapping(
  geometry: THREE.BufferGeometry,
  options: {
    normalize?: boolean;
    tileX?: number;
    tileY?: number;
    mirrorX?: boolean;
    mirrorY?: boolean;
  } = { normalize: true }
): void {
  const { normalize = true, tileX, tileY, mirrorX, mirrorY } = options;

  if (normalize) normalizeUVs(geometry);
  if (tileX || tileY) tileUVs(geometry, tileX ?? 1, tileY ?? 1);
  if (mirrorX || mirrorY) mirrorUVs(geometry, mirrorX ?? false, mirrorY ?? false);
}
