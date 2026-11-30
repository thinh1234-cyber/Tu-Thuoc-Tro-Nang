/**
 * Builds a low-poly bedroom environment around the cabinet near (0, 2, 0).
 * Keeps the cabinet bounding box (x ±2.5, y 0.2..4.5, z ±1.3) and front view (z > 1.5) clear.
 *
 * @param {typeof import('three')} THREE
 * @returns {THREE.Group}
 */
export function createRoom(THREE) {
  const room = new THREE.Group();
  room.name = 'bedroom-room';

  const mats = {
    floor: new THREE.MeshStandardMaterial({ color: 0xc99c6e, roughness: 0.85, metalness: 0.02 }),
    plank: new THREE.MeshStandardMaterial({ color: 0xbd8e60, roughness: 0.88, metalness: 0.02 }),
    rug: new THREE.MeshStandardMaterial({ color: 0xd9e3dc, roughness: 0.95, metalness: 0 }),
    rugTrim: new THREE.MeshStandardMaterial({ color: 0xd4966a, roughness: 0.92, metalness: 0 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xede2d3, roughness: 0.9, metalness: 0 }),
    wallEdge: new THREE.MeshStandardMaterial({ color: 0xd8cab7, roughness: 0.88, metalness: 0 }),
    baseboard: new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.78, metalness: 0 }),
    woodDark: new THREE.MeshStandardMaterial({ color: 0x9b6a42, roughness: 0.72, metalness: 0.04 }),
    woodMid: new THREE.MeshStandardMaterial({ color: 0xb78254, roughness: 0.74, metalness: 0.03 }),
    woodLight: new THREE.MeshStandardMaterial({ color: 0xcfa072, roughness: 0.76, metalness: 0.02 }),
    cream: new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.82, metalness: 0 }),
    cabinetWood: new THREE.MeshStandardMaterial({ color: 0xe3d8c7, roughness: 0.75, metalness: 0.02 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd1a463, roughness: 0.35, metalness: 0.55 }),
    tealSoft: new THREE.MeshStandardMaterial({ color: 0x679499, roughness: 0.86, metalness: 0 }),
    tealDeep: new THREE.MeshStandardMaterial({ color: 0x4b747a, roughness: 0.82, metalness: 0 }),
    pillowWarm: new THREE.MeshStandardMaterial({ color: 0xe8ddd0, roughness: 0.9, metalness: 0 }),
    pillowTerracotta: new THREE.MeshStandardMaterial({ color: 0xd79f78, roughness: 0.9, metalness: 0 }),
    lampShade: new THREE.MeshStandardMaterial({
      color: 0xfaecd4,
      emissive: 0xffd28a,
      emissiveIntensity: 0.42,
      roughness: 0.65,
      metalness: 0,
    }),
    lampBulb: new THREE.MeshStandardMaterial({
      color: 0xfff3d6,
      emissive: 0xffdd99,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
    windowGlass: new THREE.MeshStandardMaterial({
      color: 0xc2e2ed,
      emissive: 0x8cc8db,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.05,
    }),
    curtain: new THREE.MeshStandardMaterial({ color: 0xd8c3aa, roughness: 0.92, metalness: 0 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xc67956, roughness: 0.78, metalness: 0 }),
    leafDark: new THREE.MeshStandardMaterial({ color: 0x578563, roughness: 0.78, metalness: 0 }),
    leafLight: new THREE.MeshStandardMaterial({ color: 0x73a17c, roughness: 0.74, metalness: 0 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xf0ece3, roughness: 0.42, metalness: 0.04 }),
    artFrame: new THREE.MeshStandardMaterial({ color: 0x8a5e3b, roughness: 0.72, metalness: 0.02 }),
    artMat: new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.9, metalness: 0 }),
    artAccent: new THREE.MeshStandardMaterial({ color: 0xdf9b6c, roughness: 0.85, metalness: 0 }),
  };

  function addBox(parent, w, h, d, x, y, z, mat, { cast = true, receive = true } = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  function addCyl(parent, rTop, rBot, h, seg, x, y, z, mat, { cast = true, receive = true } = {}) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  const floorY = -3.2;

  // 1. Warm wooden floor and woven bedroom rug
  const floorGroup = new THREE.Group();
  floorGroup.name = 'floor';
  room.add(floorGroup);

  addBox(floorGroup, 18.4, 0.36, 10.8, -1.8, floorY - 0.18, 0.4, mats.floor, { cast: false, receive: true });
  for (let i = 0; i < 6; i++) {
    const pz = -4.0 + i * 1.65;
    addBox(floorGroup, 17.8, 0.012, 0.05, -1.8, floorY + 0.006, pz, mats.plank, { cast: false, receive: true });
  }
  addBox(floorGroup, 11.4, 0.05, 6.6, -3.4, floorY + 0.025, 0.35, mats.rug, { cast: false, receive: true });
  addBox(floorGroup, 11.6, 0.036, 6.8, -3.4, floorY + 0.018, 0.35, mats.rugTrim, { cast: false, receive: true });

  // 2. Rear and left cutaway walls with baseboards
  const wallsGroup = new THREE.Group();
  wallsGroup.name = 'walls';
  room.add(wallsGroup);

  // Rear wall (z = -4.82) and left side wall (x = -10.82)
  addBox(wallsGroup, 18.4, 9.8, 0.36, -1.8, floorY + 4.54, -4.82, mats.wall, { cast: false, receive: true });
  addBox(wallsGroup, 0.36, 9.8, 10.8, -10.82, floorY + 4.54, 0.4, mats.wall, { cast: false, receive: true });
  // Cutaway wall caps
  addBox(wallsGroup, 18.4, 0.08, 0.38, -1.8, floorY + 9.46, -4.82, mats.wallEdge, { cast: false, receive: false });
  addBox(wallsGroup, 0.38, 0.08, 10.8, -10.82, floorY + 9.46, 0.4, mats.wallEdge, { cast: false, receive: false });
  // Baseboards
  addBox(wallsGroup, 18.0, 0.42, 0.08, -1.65, floorY + 0.21, -4.6, mats.baseboard, { cast: false, receive: true });
  addBox(wallsGroup, 0.08, 0.42, 10.4, -10.6, floorY + 0.21, 0.6, mats.baseboard, { cast: false, receive: true });

  // 3. Nightstand / bedside console supporting the cabinet at y ~ 0
  const nightstand = new THREE.Group();
  nightstand.name = 'nightstand';
  room.add(nightstand);

  // Tabletop top sits at y = -0.02, supporting cabinet feet near y = 0
  addBox(nightstand, 7.5, 0.24, 3.0, 0.45, -0.14, -0.1, mats.woodMid);
  // Drawer cabinet body under tabletop
  addBox(nightstand, 6.7, 1.5, 2.6, 0.45, -1.01, -0.15, mats.cabinetWood);
  // Two subtle recessed drawer fronts with brass knobs
  addBox(nightstand, 2.95, 1.15, 0.08, -1.15, -1.01, 1.17, mats.cream);
  addBox(nightstand, 2.95, 1.15, 0.08, 2.05, -1.01, 1.17, mats.cream);
  addCyl(nightstand, 0.1, 0.1, 0.1, 12, -1.15, -1.01, 1.24, mats.brass).rotation.x = Math.PI / 2;
  addCyl(nightstand, 0.1, 0.1, 0.1, 12, 2.05, -1.01, 1.24, mats.brass).rotation.x = Math.PI / 2;
  // Lower open shelf
  addBox(nightstand, 6.5, 0.14, 2.4, 0.45, -2.42, -0.15, mats.woodMid);
  // Four sturdy tapered legs reaching floor at y = -3.2
  const legPositions = [
    [-2.75, -1.2],
    [3.65, -1.2],
    [-2.75, 0.92],
    [3.65, 0.92],
  ];
  for (const [lx, lz] of legPositions) {
    addCyl(nightstand, 0.14, 0.1, 2.94, 10, lx, -1.73, lz, mats.woodDark);
  }

  // Lower-shelf storage basket and small book stack
  addBox(nightstand, 1.85, 0.72, 1.45, 2.15, -1.99, -0.1, mats.woodLight);
  addBox(nightstand, 1.65, 0.14, 1.25, 2.15, -1.62, -0.1, mats.cream);
  addBox(nightstand, 1.25, 0.22, 0.95, -1.35, -2.24, -0.1, mats.tealSoft);
  addBox(nightstand, 1.1, 0.18, 0.85, -1.3, -2.04, -0.12, mats.pillowTerracotta);

  // 4. Low-poly bed off to the left (x in [-10.3, -4.2])
  const bed = new THREE.Group();
  bed.name = 'bed';
  room.add(bed);

  const bedX = -7.25;
  // Bed legs
  const bedLegs = [
    [-10.05, -4.2],
    [-4.45, -4.2],
    [-10.05, 2.95],
    [-4.45, 2.95],
  ];
  for (const [bx, bz] of bedLegs) {
    addCyl(bed, 0.16, 0.12, 0.65, 10, bx, floorY + 0.325, bz, mats.woodDark);
  }
  // Base platform
  addBox(bed, 6.0, 0.48, 7.5, bedX, floorY + 0.85, -0.6, mats.woodMid);
  // Headboard against rear wall + soft padded cushion
  addBox(bed, 6.1, 4.9, 0.32, bedX, floorY + 2.45, -4.42, mats.woodDark);
  addBox(bed, 5.5, 2.7, 0.2, bedX, floorY + 3.25, -4.18, mats.tealDeep);
  // Low footboard
  addBox(bed, 6.05, 1.35, 0.24, bedX, floorY + 0.82, 3.2, mats.woodDark);
  // Mattress
  addBox(bed, 5.65, 0.92, 7.05, bedX, floorY + 1.55, -0.58, mats.cream);
  // Folded duvet / blanket and turned-down cuff
  addBox(bed, 5.82, 0.88, 4.6, bedX, floorY + 1.62, 0.72, mats.tealSoft);
  addBox(bed, 5.84, 0.24, 0.72, bedX, floorY + 2.02, -1.25, mats.pillowWarm);
  // Two cozy pillows
  const leftPillow = addBox(bed, 2.25, 0.48, 1.35, bedX - 1.35, floorY + 2.24, -3.35, mats.pillowWarm);
  leftPillow.rotation.x = 0.22;
  const rightPillow = addBox(bed, 2.25, 0.48, 1.35, bedX + 1.35, floorY + 2.24, -3.35, mats.pillowTerracotta);
  rightPillow.rotation.x = 0.22;

  // Bedside slippers resting neatly on the rug beside the bed
  addBox(bed, 0.34, 0.16, 0.68, -4.0, floorY + 0.12, 0.45, mats.tealDeep);
  addBox(bed, 0.34, 0.16, 0.68, -3.52, floorY + 0.12, 0.55, mats.tealDeep);

  // 5. Bedside lamp on right side of nightstand (outside cabinet x ±2.5)
  const lamp = new THREE.Group();
  lamp.name = 'bedside-lamp';
  lamp.position.set(3.4, -0.02, -0.65);
  room.add(lamp);

  addCyl(lamp, 0.36, 0.44, 0.18, 14, 0, 0.09, 0, mats.ceramic);
  addCyl(lamp, 0.07, 0.08, 0.72, 10, 0, 0.54, 0, mats.brass);
  addCyl(lamp, 0.14, 0.14, 0.16, 10, 0, 0.92, 0, mats.lampBulb, { cast: false });
  addCyl(lamp, 0.34, 0.58, 0.72, 16, 0, 1.24, 0, mats.lampShade);

  // 6. Small objects on nightstand (outside cabinet x ±2.5)
  const props = new THREE.Group();
  props.name = 'small-objects';
  room.add(props);

  // Ceramic water mug on coaster (front-right of nightstand)
  addCyl(props, 0.28, 0.28, 0.05, 12, 3.25, 0.005, 0.68, mats.tealSoft);
  addCyl(props, 0.18, 0.16, 0.34, 12, 3.25, 0.2, 0.68, mats.ceramic);
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 6, 12, Math.PI), mats.ceramic);
  mugHandle.position.set(3.43, 0.2, 0.68);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.castShadow = true;
  props.add(mugHandle);

  // Small book stack on left edge of nightstand (x < -2.5)
  addBox(props, 0.68, 0.14, 0.92, -2.96, 0.05, 0.22, mats.tealDeep);
  const topBook = addBox(props, 0.62, 0.12, 0.84, -2.96, 0.18, 0.2, mats.pillowTerracotta);
  topBook.rotation.y = 0.08;

  // 7. Window on rear wall (to the right of the cabinet) with windowsill plant
  const win = new THREE.Group();
  win.name = 'window';
  win.position.set(4.55, 2.75, -4.6);
  room.add(win);

  // Daylight glass pane
  addBox(win, 2.55, 2.75, 0.06, 0, 0, 0, mats.windowGlass, { cast: false, receive: false });
  // Outer wooden frame
  addBox(win, 2.85, 0.18, 0.18, 0, 1.42, 0.04, mats.woodMid);
  addBox(win, 2.85, 0.18, 0.18, 0, -1.42, 0.04, mats.woodMid);
  addBox(win, 0.18, 2.75, 0.18, -1.34, 0, 0.04, mats.woodMid);
  addBox(win, 0.18, 2.75, 0.18, 1.34, 0, 0.04, mats.woodMid);
  // Cross mullions
  addBox(win, 0.09, 2.65, 0.1, 0, 0, 0.04, mats.cream);
  addBox(win, 2.55, 0.09, 0.1, 0, 0.15, 0.04, mats.cream);
  // Soft curtains framing both sides
  addBox(win, 0.42, 3.1, 0.18, -1.38, -0.05, 0.15, mats.curtain);
  addBox(win, 0.42, 3.1, 0.18, 1.38, -0.05, 0.15, mats.curtain);
  // Sill & tiny potted succulent
  addBox(win, 3.15, 0.12, 0.44, 0, -1.5, 0.18, mats.woodLight);
  addCyl(win, 0.17, 0.13, 0.24, 10, -0.78, -1.32, 0.2, mats.terracotta);
  addCyl(win, 0.04, 0.18, 0.26, 7, -0.78, -1.12, 0.2, mats.leafLight);
  addCyl(win, 0.03, 0.12, 0.2, 6, -0.68, -1.14, 0.24, mats.leafDark);

  // 8. Corner floor plant (back-right corner under window)
  const floorPlant = new THREE.Group();
  floorPlant.name = 'corner-plant';
  floorPlant.position.set(5.95, floorY, -3.55);
  room.add(floorPlant);

  // 3-legged wooden plant stand
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + 0.3;
    addCyl(floorPlant, 0.06, 0.05, 0.8, 8, Math.cos(angle) * 0.42, 0.4, Math.sin(angle) * 0.42, mats.woodDark);
  }
  addCyl(floorPlant, 0.56, 0.44, 0.85, 12, 0, 0.95, 0, mats.ceramic);
  // Layered low-poly foliage cones
  addCyl(floorPlant, 0.02, 0.52, 1.35, 7, 0, 1.85, 0, mats.leafDark);
  const leafA = addCyl(floorPlant, 0.02, 0.38, 1.05, 6, -0.32, 1.65, 0.22, mats.leafLight);
  leafA.rotation.z = 0.28;
  const leafB = addCyl(floorPlant, 0.02, 0.36, 1.0, 6, 0.34, 1.72, -0.18, mats.leafLight);
  leafB.rotation.z = -0.26;

  // 9. Minimalist geometric wall frames above bed & floating shelf on left wall (no text)
  const decor = new THREE.Group();
  decor.name = 'wall-decor';
  room.add(decor);

  const frameCenters = [-8.45, -6.05];
  frameCenters.forEach((fx, idx) => {
    addBox(decor, 1.65, 2.05, 0.08, fx, 2.95, -4.59, mats.artFrame);
    addBox(decor, 1.38, 1.78, 0.04, fx, 2.95, -4.55, mats.artMat, { cast: false });
    if (idx === 0) {
      addCyl(decor, 0.28, 0.28, 0.03, 14, fx - 0.18, 3.2, -4.52, mats.artAccent).rotation.x = Math.PI / 2;
      addCyl(decor, 0.02, 0.48, 0.72, 4, fx + 0.15, 2.65, -4.52, mats.tealSoft);
    } else {
      addBox(decor, 0.68, 0.68, 0.03, fx - 0.12, 3.15, -4.52, mats.tealSoft);
      addCyl(decor, 0.25, 0.25, 0.03, 14, fx + 0.18, 2.62, -4.52, mats.artAccent).rotation.x = Math.PI / 2;
    }
  });

  // Left wall floating shelf with small bookend & clock block
  addBox(decor, 0.78, 0.12, 2.5, -10.25, 1.75, -0.3, mats.woodMid);
  addBox(decor, 0.45, 0.56, 0.16, -10.22, 2.09, -0.85, mats.tealDeep);
  addBox(decor, 0.42, 0.46, 0.15, -10.22, 2.04, -0.66, mats.pillowTerracotta);
  addCyl(decor, 0.24, 0.24, 0.18, 12, -10.2, 2.05, 0.35, mats.cream).rotation.z = Math.PI / 2;

  return room;
}
