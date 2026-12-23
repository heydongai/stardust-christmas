import { test } from "node:test";
import assert from "node:assert/strict";
import { gestureGate } from "./gestureGate.js";

test("两次观测才触发", () => {
  const g = gestureGate();
  assert.equal(g("A", 0), ""); // 第一次设候选
  assert.equal(g("A", 50), ""); // <85ms 不触发
  assert.equal(g("A", 100), "A"); // ≥85ms 触发
});
test("短暂丢帧不重触发", () => {
  const g = gestureGate();
  g("A", 0);
  assert.equal(g("A", 100), "A");
  assert.equal(g("", 200), ""); // 丢帧
  assert.equal(g("A", 400), ""); // 200ms<320 仍锁定
});
test("长丢帧需重新两次观测", () => {
  const g = gestureGate();
  g("A", 0);
  assert.equal(g("A", 100), "A");
  g("", 200);
  g("", 600); // 400ms≥320 解除
  assert.equal(g("A", 700), ""); // 重新第一次
  assert.equal(g("A", 800), "A");
});
test("手势需要松开后再触发", () => {
  const g = gestureGate();
  g("A", 0);
  g("A", 100);
  assert.equal(g("B", 150), ""); // B 被忽略
  assert.equal(g("B", 250), ""); // 仍忽略
});
test("Release and trigger boundaries", () => {
  const gate = gestureGate();
  assert.equal(gate("stop", 0), "");
  assert.equal(gate("stop", 84), "");
  assert.equal(gate("stop", 85), "stop");
  gate("", 100);
  gate("", 419);
  assert.equal(gate("stop", 420), "");
  gate("", 500);
  gate("", 820);
  assert.equal(gate("gift", 900), "");
  assert.equal(gate("gift", 985), "gift");
});
