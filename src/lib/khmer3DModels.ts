import * as THREE from "three";

/**
 * Atmospheric 3D Angkorian Sandstone Pillared Sanctuary Hall behind the Hero Sovereign.
 * Softly recessed in deep temple shadow catching warm upper-right golden-hour light.
 */
export function createAngkorTempleHall(stoneTex: THREE.Texture) {
  const group = new THREE.Group();

  const hallTex = stoneTex.clone();
  hallTex.needsUpdate = true;
  hallTex.wrapS = THREE.RepeatWrapping;
  hallTex.wrapT = THREE.RepeatWrapping;
  hallTex.repeat.set(1, 3);

  const pillarMat = new THREE.MeshStandardMaterial({
    map: hallTex,
    bumpMap: hallTex,
    bumpScale: 0.05,
    color: 0x2a2219,
    roughness: 0.94,
    metalness: 0.05,
    transparent: true,
    opacity: 0.74,
  });

  const buildPillar = (x: number, z: number, scale = 1) => {
    const p = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(0.62 * scale, 7.2, 0.62 * scale),
      pillarMat
    );
    p.add(shaft);

    const cap1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.82 * scale, 0.24, 0.82 * scale),
      pillarMat
    );
    cap1.position.y = 2.35;
    const cap2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.96 * scale, 0.26, 0.96 * scale),
      pillarMat
    );
    cap2.position.y = 2.62;
    p.add(cap1, cap2);

    p.position.set(x, 0, z);
    return p;
  };

  group.add(buildPillar(-2.75, -3.1, 1.05));
  group.add(buildPillar(-1.85, -5.4, 0.85));
  group.add(buildPillar(2.75, -3.1, 1.05));
  group.add(buildPillar(1.85, -5.4, 0.85));

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(14, 0.85, 1.4), pillarMat);
  lintel.position.set(0, 3.15, -3.2);
  group.add(lintel);

  return {
    group,
    setOpacity: (v: number) => {
      group.visible = v > 0.01;
      pillarMat.opacity = v * 0.74;
    },
  };
}
