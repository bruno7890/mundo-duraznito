export const VILLAGE_SIGN_TEXT = "Pueblito de Gryffindor";
export const VILLAGE_SIGN = { x: 0, y: 3.5, z: 2.4, width: 2.9, height: 2.6 } as const;
export const CENTRAL_STEM = {
  x: VILLAGE_SIGN.x,
  y: 1.325,
  z: VILLAGE_SIGN.z,
  height: 2.65,
} as const;

export const COMPANION_BLOOM_POSITIONS = [
  { type: "peony", color: 0xe8a0aa, x: -5.2, z: 2.4, scale: 0.9 },
  { type: "orchid", color: 0xc9a3d8, x: -6.7, z: -0.2, scale: 0.92 },
  { type: "peony", color: 0xf2c7a5, x: 5.2, z: 2.4, scale: 0.9 },
  { type: "orchid", color: 0xe7a7b3, x: 6.7, z: -0.2, scale: 0.92 },
  { type: "orchid", color: 0xf0c6ca, x: -5.8, z: 5.3, scale: 0.72 },
  { type: "peony", color: 0xd9a4be, x: 5.8, z: 5.3, scale: 0.72 },
  { type: "peony", color: 0xe9b2a8, x: -5.8, z: -4.4, scale: 0.76 },
  { type: "orchid", color: 0xd5b0cd, x: 5.8, z: -4.4, scale: 0.78 },
  { type: "orchid", color: 0xf0c6ca, x: -7.4, z: 3.3, scale: 0.64 },
  { type: "peony", color: 0xf0c6ca, x: 7.4, z: 3.3, scale: 0.64 },
  { type: "peony", color: 0xf2c7a5, x: -2.8, z: 5.5, scale: 0.72 },
  { type: "orchid", color: 0xe7a7b3, x: 2.8, z: 5.5, scale: 0.72 },
  { type: "orchid", color: 0xd5b0cd, x: -3.1, z: -2.2, scale: 0.68 },
  { type: "peony", color: 0xe8a0aa, x: 3.1, z: -2.2, scale: 0.68 },
  { type: "peony", color: 0xd9a4be, x: -7.1, z: -5.8, scale: 0.68 },
  { type: "orchid", color: 0xf0c6ca, x: 7.1, z: -5.8, scale: 0.7 },
  { type: "orchid", color: 0xc9a3d8, x: -4.2, z: 7.2, scale: 0.66 },
  { type: "peony", color: 0xf2c7a5, x: 4.2, z: 7.2, scale: 0.66 },
] as const;

export const WILDFLOWER_POSITIONS = [
  [-4.4, 5.7], [-3.8, -1.5], [-4.1, -5.8], [-7.5, -6.5],
  [4.4, 5.7], [3.8, -1.5], [4.1, -5.8], [7.5, -6.5],
  [-8, 8], [-6, -8.5], [-2.4, -7], [-8.2, -2.8],
  [8, 8], [6, -8.5], [2.4, -7], [8.2, -2.8],
] as const;
