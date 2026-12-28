import * as THREE from "three";

export interface SeatSharedResources {
  // Geometries
  cushionGeo: THREE.BufferGeometry;
  backrestGeo: THREE.BufferGeometry;
  headrestGeo: THREE.BufferGeometry;
  armrestGeo: THREE.BufferGeometry;
  cupholderGeo: THREE.BufferGeometry;
  pedestalGeo: THREE.BufferGeometry;
  indicatorStripGeo: THREE.BufferGeometry;
  vipFootrestGeo: THREE.BufferGeometry;
  vipTrimGeo: THREE.BufferGeometry;
  viewerTorsoGeo: THREE.BufferGeometry;
  viewerHeadGeo: THREE.BufferGeometry;
  viewerNeckGeo: THREE.BufferGeometry;
  // Materials
  matStandardAvailable: THREE.MeshStandardMaterial;
  matPremiumAvailable: THREE.MeshStandardMaterial;
  matVipAvailable: THREE.MeshStandardMaterial;
  matSelected: THREE.MeshStandardMaterial;
  matOccupied: THREE.MeshStandardMaterial;
  matUnavailable: THREE.MeshStandardMaterial;
  matFrameDark: THREE.MeshStandardMaterial;
  matBrassTrim: THREE.MeshStandardMaterial;
  matViewerSilhouette: THREE.MeshPhysicalMaterial;
  // Indicator materials
  indAvailable: THREE.MeshStandardMaterial;
  indPremium: THREE.MeshStandardMaterial;
  indVip: THREE.MeshStandardMaterial;
  indSelected: THREE.MeshStandardMaterial;
  indOccupied: THREE.MeshStandardMaterial;
  indUnavailable: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Builds a centered beveled rounded-box BufferGeometry for plush upholstery.
 */
function createRoundedUpholsteryGeo(
  width: number,
  height: number,
  depth: number,
  radius = 0.04,
  bevel = 0.022,
): THREE.ExtrudeGeometry {
  const w = Math.max(0.05, width - bevel * 2);
  const h = Math.max(0.05, height - bevel * 2);
  const r = Math.min(radius, w / 2, h / 2);

  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;

  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const extrudeDepth = Math.max(0.02, depth - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 4,
  });

  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export function createSeatSharedResources(
  accentHex = "#C81E2B",
  goldHex = "#D4AF37",
): SeatSharedResources {
  const cushionGeo = createRoundedUpholsteryGeo(0.56, 0.13, 0.52, 0.05, 0.02);
  const backrestGeo = createRoundedUpholsteryGeo(0.54, 0.5, 0.13, 0.06, 0.022);
  const headrestGeo = createRoundedUpholsteryGeo(0.46, 0.18, 0.14, 0.05, 0.02);
  const armrestGeo = createRoundedUpholsteryGeo(0.085, 0.08, 0.48, 0.02, 0.014);
  const cupholderGeo = new THREE.CylinderGeometry(0.036, 0.032, 0.02, 12);
  const pedestalGeo = new THREE.CylinderGeometry(0.085, 0.135, 0.26, 12);
  const indicatorStripGeo = new THREE.BoxGeometry(0.32, 0.024, 0.03);
  const vipFootrestGeo = createRoundedUpholsteryGeo(0.54, 0.08, 0.24, 0.03, 0.014);
  const vipTrimGeo = new THREE.BoxGeometry(0.48, 0.022, 0.145);
  const viewerTorsoGeo = createRoundedUpholsteryGeo(0.48, 0.44, 0.24, 0.1, 0.035);
  const viewerHeadGeo = new THREE.SphereGeometry(0.128, 16, 14);
  const viewerNeckGeo = new THREE.CylinderGeometry(0.055, 0.068, 0.1, 10);

  const matStandardAvailable = new THREE.MeshStandardMaterial({
    color: "#363744",
    roughness: 0.76,
    metalness: 0.06,
  });

  const matPremiumAvailable = new THREE.MeshStandardMaterial({
    color: "#6E1B28",
    roughness: 0.68,
    metalness: 0.08,
  });

  const matVipAvailable = new THREE.MeshStandardMaterial({
    color: "#851E2C",
    roughness: 0.6,
    metalness: 0.14,
  });

  const matSelected = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.48,
    roughness: 0.42,
    metalness: 0.2,
  });

  const matOccupied = new THREE.MeshStandardMaterial({
    color: "#3B131A",
    roughness: 0.85,
    metalness: 0.05,
  });

  const matUnavailable = new THREE.MeshStandardMaterial({
    color: "#111115",
    roughness: 0.96,
    metalness: 0.02,
    transparent: true,
    opacity: 0.55,
  });

  const matFrameDark = new THREE.MeshStandardMaterial({
    color: "#101015",
    roughness: 0.46,
    metalness: 0.7,
  });

  const matBrassTrim = new THREE.MeshStandardMaterial({
    color: goldHex,
    roughness: 0.28,
    metalness: 0.88,
  });

  const matViewerSilhouette = new THREE.MeshPhysicalMaterial({
    color: "#2A2733",
    roughness: 0.78,
    metalness: 0.05,
    sheen: 1.0,
    sheenRoughness: 0.35,
    sheenColor: new THREE.Color("#F5C48D"),
    emissive: new THREE.Color("#2A1B18"),
    emissiveIntensity: 0.22,
  });

  const indAvailable = new THREE.MeshStandardMaterial({
    color: "#34D399",
    emissive: "#10B981",
    emissiveIntensity: 0.95,
    roughness: 0.28,
  });

  const indPremium = new THREE.MeshStandardMaterial({
    color: "#F0C96A",
    emissive: "#D4AF37",
    emissiveIntensity: 0.95,
    roughness: 0.28,
  });

  const indVip = new THREE.MeshStandardMaterial({
    color: "#FBE08E",
    emissive: goldHex,
    emissiveIntensity: 1.25,
    roughness: 0.22,
  });

  const indSelected = new THREE.MeshStandardMaterial({
    color: "#FFE39A",
    emissive: "#F59E0B",
    emissiveIntensity: 1.9,
    roughness: 0.18,
  });

  const indOccupied = new THREE.MeshStandardMaterial({
    color: "#2C2D36",
    roughness: 0.9,
  });

  const indUnavailable = new THREE.MeshStandardMaterial({
    color: "#1A1A20",
    roughness: 0.92,
  });

  const allGeos = [
    cushionGeo,
    backrestGeo,
    headrestGeo,
    armrestGeo,
    cupholderGeo,
    pedestalGeo,
    indicatorStripGeo,
    vipFootrestGeo,
    vipTrimGeo,
    viewerTorsoGeo,
    viewerHeadGeo,
    viewerNeckGeo,
  ];
  const allMats = [
    matStandardAvailable,
    matPremiumAvailable,
    matVipAvailable,
    matSelected,
    matOccupied,
    matUnavailable,
    matFrameDark,
    matBrassTrim,
    matViewerSilhouette,
    indAvailable,
    indPremium,
    indVip,
    indSelected,
    indOccupied,
    indUnavailable,
  ];

  return {
    cushionGeo,
    backrestGeo,
    headrestGeo,
    armrestGeo,
    cupholderGeo,
    pedestalGeo,
    indicatorStripGeo,
    vipFootrestGeo,
    vipTrimGeo,
    viewerTorsoGeo,
    viewerHeadGeo,
    viewerNeckGeo,
    matStandardAvailable,
    matPremiumAvailable,
    matVipAvailable,
    matSelected,
    matOccupied,
    matUnavailable,
    matFrameDark,
    matBrassTrim,
    matViewerSilhouette,
    indAvailable,
    indPremium,
    indVip,
    indSelected,
    indOccupied,
    indUnavailable,
    dispose: () => {
      allGeos.forEach((g) => g.dispose());
      allMats.forEach((m) => m.dispose());
    },
  };
}
