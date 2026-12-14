import React from "react"
import { Slider } from "antd"

export const hasPointsRange = ([min, max]) => min !== 0 || max !== 1000

export const matchesPointsRange = (value, range) => {
  // Keep courses without numeric points visible until the student narrows the range.
  if (!hasPointsRange(range)) return true
  // Ignore leading/trailing # annotations without changing the displayed value.
  const numericValue = String(value ?? "").trim().replace(/^#+|#+$/g, "").trim()
  if (!numericValue) return false
  const points = Number(numericValue)
  return Number.isFinite(points) && points >= range[0] && points <= range[1]
}

const PointsFilter = ({ value, onChange }) => (
  <div className="l8-filter l8-points-filter">
    <span className="l8-filter-label">Points: {value[0]}–{value[1]}</span>
    <Slider
      range
      min={0}
      max={1000}
      step={1}
      value={value}
      onChange={onChange}
      marks={{ 0: "0", 1000: "1000" }}
      ariaLabelForHandle={["Minimum points", "Maximum points"]}
    />
  </div>
)

export default PointsFilter
