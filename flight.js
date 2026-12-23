import { MathUtils } from "three";
const ease = (start, end, t) => MathUtils.smoothstep(t, start, end);
export const duration = 26;
export function flight(t) {
  // Begin at the old crystal fly-through, then resolve the cloud only once.
  const u = (1 - ease(10.3, 12.48, 11.08)) * (1 - ease(0.53, 5.5, t));
  const dive = 1 - ease(0.18, 4.55, t);
  const close = ease(19.45, 21.55, t);
  const lettering = ease(20.38, 21.92, t);
  return { u, dive, close, lettering };
}
export const replayMix = (t) => ease(25.22, duration, t);
