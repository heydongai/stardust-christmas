// Require two observations. Brief tracking gaps must not re-arm a held pose.
export function gestureGate() {
  let candidate = "",
    since = 0,
    latched = false,
    missing = null;
  return (pose, now) => {
    if (!pose) {
      candidate = "";
      missing ??= now;
      if (now - missing >= 320) latched = false;
      return "";
    }
    missing = null;
    if (latched) return "";
    if (pose !== candidate) {
      candidate = pose;
      since = now;
      return "";
    }
    if (now - since < 85) return "";
    latched = true;
    return pose;
  };
}
