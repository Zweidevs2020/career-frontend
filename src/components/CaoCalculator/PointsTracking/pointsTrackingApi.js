import axios from "axios"
import { getToken } from "../../../utils/LocalStorage"

const requestConfig = (studentId) => {
  const cookie = document.cookie.split("; ").find((item) => item.startsWith("conselorToken="))
  const token = studentId != null ? cookie?.slice("conselorToken=".length) : getToken()
  if (!token) throw new Error("Please sign in again to view points tracking.")
  return { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
}
const url = (path) => `${process.env.REACT_APP_BASE_URL.replace(/\/$/, "")}/${path}`
export const validateTracker = (data) => {
  if (!data || !Array.isArray(data.periods) || !data.periods.length || data.periods.some((item) => !item.period || !Array.isArray(item.subjects))) throw new Error("Points tracking could not be loaded. Please try again.")
  return data
}
export async function loadPointsTracking(studentId) {
  const path = studentId != null ? `user/counselor/students/${encodeURIComponent(studentId)}/cao-points/tracking/` : "calculator/points-tracking/"
  const { data } = await axios.get(url(path), requestConfig(studentId))
  return validateTracker(data)
}
export async function savePointsTracking(period, rows) {
  const entered = rows.filter((row) => row.gradeId != null)
  if (entered.length > 100) throw new Error("You can save up to 100 actual grades per period.")
  if (new Set(entered.map((row) => String(row.subjectId))).size !== entered.length) throw new Error("Select only one grade per subject.")
  const grade_ids = entered.map((row) => row.gradeId)
  if (grade_ids.some((id) => !Number.isInteger(id) || id <= 0)) throw new Error("Please select valid grades before saving.")
  const { data } = await axios.put(url(`calculator/points-tracking/${encodeURIComponent(period)}/`), { grade_ids }, requestConfig())
  return validateTracker(data)
}
export function trackingError(error) {
  const data = error?.response?.data
  const candidates = [data?.grade_ids, data?.message, data?.detail, error?.message]
  for (const value of candidates) {
    if (typeof value === "string" && value) return value
    if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value.join(" ")
  }
  return "Points tracking is unavailable. Please try again."
}
