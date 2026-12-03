import { describe, expect, it } from "vitest";
import { gardenStickVector, stepGardenPose, type GardenPose } from "../../src/jardin/navigation.ts";

const initial: GardenPose = { x: 0, z: 10, yaw: 0, pitch: 0 };

describe("recorrido del jardín", () => {
  it("convierte empujar el joystick hacia arriba en caminar hacia delante", () => {
    expect(gardenStickVector(0, -30, 40).y).toBeGreaterThan(0);
  });

  it("ignora el movimiento accidental dentro de la zona muerta", () => {
    expect(gardenStickVector(2, 2, 40)).toEqual({ x: 0, y: 0 });
  });

  it("limita el joystick diagonal a velocidad normal", () => {
    const vector = gardenStickVector(40, -40, 40);
    expect(Math.hypot(vector.x, vector.y)).toBeCloseTo(1);
  });

  it("camina hacia delante según la orientación de la cámara", () => {
    const next = stepGardenPose(initial, { x: 0, y: 1, lookX: 0, lookY: 0 }, 0.1);
    expect(next.z).toBeLessThan(initial.z);
    expect(next.x).toBeCloseTo(0);
  });

  it("limita la cámara al perímetro del jardín", () => {
    const next = stepGardenPose(
      { ...initial, x: 8.9 },
      { x: 1, y: 0, lookX: 0, lookY: 0 },
      1,
    );
    expect(next.x).toBeLessThanOrEqual(9);
  });

  it("limita la inclinación para evitar voltear la cámara", () => {
    const next = stepGardenPose(initial, { x: 0, y: 0, lookX: 0, lookY: -1000 }, 0.1);
    expect(next.pitch).toBeLessThanOrEqual(0.65);
  });
});
