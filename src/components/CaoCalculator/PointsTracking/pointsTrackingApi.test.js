import axios from "axios"
import { loadPointsTracking, savePointsTracking } from "./pointsTrackingApi"
jest.mock("axios", () => ({ get: jest.fn(), put: jest.fn() }))
const tracker = { target_points: 0, periods: [{ period: "mock_exams", subjects: [] }] }
beforeEach(() => {
  jest.clearAllMocks()
  process.env.REACT_APP_BASE_URL = "https://api.example.test/"
  localStorage.setItem("access_token", "student-token")
  document.cookie = "conselorToken=counsellor-token"
  axios.get.mockResolvedValue({ data: tracker })
  axios.put.mockResolvedValue({ data: tracker })
})
test("student and counsellor reads use the appropriate token and Student ID", async () => {
  await loadPointsTracking()
  expect(axios.get).toHaveBeenCalledWith("https://api.example.test/calculator/points-tracking/", expect.objectContaining({ headers: expect.objectContaining({ Authorization: "Bearer student-token" }) }))
  await loadPointsTracking(20362)
  expect(axios.get).toHaveBeenCalledWith("https://api.example.test/user/counselor/students/20362/cao-points/tracking/", expect.objectContaining({ headers: expect.objectContaining({ Authorization: "Bearer counsellor-token" }) }))
})
test("saves the full actual selection, omits unentered rows and preserves grade IDs", async () => {
  await savePointsTracking("mock_exams", [{ subjectId: 1, gradeId: 22 }, { subjectId: 2, gradeId: 33 }, { subjectId: 3, gradeId: null }])
  expect(axios.put).toHaveBeenCalledWith("https://api.example.test/calculator/points-tracking/mock_exams/", { grade_ids: [22, 33] }, expect.any(Object))
})
test("clearing sends an empty array only to the selected period", async () => {
  await savePointsTracking("fifth_year_summer", [])
  expect(axios.put).toHaveBeenCalledWith("https://api.example.test/calculator/points-tracking/fifth_year_summer/", { grade_ids: [] }, expect.any(Object))
})
test("duplicates, invalid IDs and more than 100 grades cannot be submitted", async () => {
  await expect(savePointsTracking("mock_exams", [{ subjectId: 1, gradeId: 22 }, { subjectId: 1, gradeId: 33 }])).rejects.toThrow("one grade")
  await expect(savePointsTracking("mock_exams", [{ subjectId: 1, gradeId: "22" }])).rejects.toThrow("valid grades")
  await expect(savePointsTracking("mock_exams", Array.from({ length: 101 }, (_, i) => ({ subjectId: i, gradeId: i + 1 })))).rejects.toThrow("100")
  expect(axios.put).not.toHaveBeenCalled()
})
