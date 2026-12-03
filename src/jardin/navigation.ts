export interface GardenPose {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
}

export interface GardenInput {
  x: number;
  y: number;
  lookX: number;
  lookY: number;
}

const WALK_SPEED = 3.2;
const LOOK_SENSITIVITY = 0.0026;
const MAX_PITCH = 0.65;
const X_LIMIT = 9;
const Z_LIMIT = 14;

export function gardenStickVector(dx: number, dy: number, radius: number, deadZone = 0.16) {
  const distance = Math.hypot(dx, dy);
  if (radius <= 0 || distance / radius <= deadZone) return { x: 0, y: 0 };
  const magnitude = Math.min(distance / radius, 1);
  const adjustedMagnitude = (magnitude - deadZone) / (1 - deadZone);
  return {
    x: (dx / distance) * adjustedMagnitude,
    y: (-dy / distance) * adjustedMagnitude,
  };
}

export function stepGardenPose(
  pose: GardenPose,
  input: GardenInput,
  deltaSeconds: number,
): GardenPose {
  const dt = Math.max(0, Math.min(deltaSeconds, 0.05));
  const magnitude = Math.hypot(input.x, input.y);
  const moveX = magnitude > 1 ? input.x / magnitude : input.x;
  const moveY = magnitude > 1 ? input.y / magnitude : input.y;
  const forwardX = -Math.sin(pose.yaw);
  const forwardZ = -Math.cos(pose.yaw);
  const rightX = Math.cos(pose.yaw);
  const rightZ = -Math.sin(pose.yaw);

  return {
    x: Math.max(-X_LIMIT, Math.min(X_LIMIT, pose.x + (forwardX * moveY + rightX * moveX) * WALK_SPEED * dt)),
    z: Math.max(-Z_LIMIT, Math.min(Z_LIMIT, pose.z + (forwardZ * moveY + rightZ * moveX) * WALK_SPEED * dt)),
    yaw: pose.yaw - input.lookX * LOOK_SENSITIVITY,
    pitch: Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pose.pitch - input.lookY * LOOK_SENSITIVITY)),
  };
}
