const assert = require("node:assert/strict")
const test = require("node:test")
const model = require("./Model.js")

const sys = { cpu: 21, gpu: 12, memPercent: 48 }
const net = { downKBs: 55, upKBs: 7 }
const defaults = ["cpu", "gpu", "memory", "download", "upload"]

test("existing and invalid configurations keep the original order", () => {
  for (const value of [undefined, null, "cpu", [], ["unknown"]]) {
    const keys = model.metricList(value)
    assert.deepEqual(keys, defaults)
    assert.deepEqual(model.orderedParts(keys, sys, net).map(p => p.metric), defaults)
  }
})

test("system-only metrics ignore stale network samples and skip network polling", () => {
  const keys = model.metricList(["memory", "cpu", "memory", "unknown"])
  assert.equal(model.needsNetwork(keys), false)
  assert.deepEqual(model.orderedParts(keys, sys, net).map(p => p.text), ["48%", "21%"])
})

test("each network direction can be selected and reordered independently", () => {
  for (const rate of ["upload", "download"]) {
    const keys = model.metricList([rate, "cpu"])
    assert.equal(model.needsNetwork(keys), true)
    assert.deepEqual(model.orderedParts(keys, sys, net).map(p => p.metric), keys)
  }
})

test("missing GPU and pending samples do not displace later metrics", () => {
  assert.deepEqual(model.orderedParts(defaults, null, null), [])
  const parts = model.orderedParts(defaults, { ...sys, gpu: null }, null)
  assert.deepEqual(parts.map(p => p.metric), ["cpu", "memory"])
})
