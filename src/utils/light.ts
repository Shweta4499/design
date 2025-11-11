import * as THREE from "three";


export function addDirectionalLights(scene: THREE.Scene) {
  // Ambient light - softens all shadows
  const ambient = new THREE.AmbientLight(0xffffff, 1.5);

  // Hemisphere light - simulates global sky lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1.8);

  scene.add(ambient, hemi);

  // Array of directional lights from different directions
  const lights: { light: THREE.DirectionalLight; pos: [number, number, number] }[] = [
    { light: new THREE.DirectionalLight(0xfff8dc, 0.8), pos: [15, 0, 0] },
    { light: new THREE.DirectionalLight(0xfff8dc, 0.8), pos: [-15, 0, 0] },
    { light: new THREE.DirectionalLight(0xfff8dc, 0.8), pos: [0, 15, 0] },
    { light: new THREE.DirectionalLight(0xfff8dc, 0.7), pos: [0, -15, 0] },
    { light: new THREE.DirectionalLight(0xfff8dc, 0.8), pos: [0, 0, 15] },
    { light: new THREE.DirectionalLight(0xfff8dc, 0.7), pos: [0, 0, -15] },
  ];

  // Configure each directional light
  lights.forEach(({ light, pos }) => {
    light.position.set(...pos);
    light.castShadow = true;
    scene.add(light);
  });
}
