import { hasPointsRange, matchesPointsRange } from "./PointsFilter"

test("matches inclusive points limits and numeric API strings", () => {
  expect(matchesPointsRange(300, [300, 500])).toBe(true)
  expect(matchesPointsRange("500", [300, 500])).toBe(true)
  expect(matchesPointsRange(299, [300, 500])).toBe(false)
  expect(matchesPointsRange(501, [300, 500])).toBe(false)
  expect(matchesPointsRange(0, [0, 0])).toBe(true)
  expect(matchesPointsRange(1000, [1000, 1000])).toBe(true)
})

test("missing or nonnumeric points are excluded only while filtering", () => {
  for (const value of [null, undefined, "", " ", "N/A", "—", "#", " # ", "N/A#", "450#2", "450abc#"]) {
    expect(matchesPointsRange(value, [0, 500])).toBe(false)
    expect(matchesPointsRange(value, [0, 1000])).toBe(true)
  }
})

test("hash-marked points match their numeric value at inclusive range boundaries", () => {
  for (const value of ["450#", "#450", " 450# ", "450 #", "# 450"]) {
    expect(matchesPointsRange(value, [400, 500])).toBe(true)
    expect(matchesPointsRange(value, [450, 450])).toBe(true)
    expect(matchesPointsRange(value, [0, 449])).toBe(false)
    expect(matchesPointsRange(value, [451, 1000])).toBe(false)
  }
  expect(matchesPointsRange("0#", [0, 0])).toBe(true)
  expect(matchesPointsRange("1000#", [1000, 1000])).toBe(true)
})

test("the full range resets the points filter", () => {
  expect(hasPointsRange([0, 1000])).toBe(false)
  expect(hasPointsRange([0, 999])).toBe(true)
  expect(hasPointsRange([1, 1000])).toBe(true)
})
