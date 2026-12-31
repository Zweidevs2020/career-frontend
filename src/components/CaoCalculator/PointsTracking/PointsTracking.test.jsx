import React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import PointsTracking from "./PointsTracking"
import { Modal } from "antd"
import { loadPointsTracking, savePointsTracking } from "./pointsTrackingApi"
jest.mock("./pointsTrackingApi", () => ({ loadPointsTracking: jest.fn(), savePointsTracking: jest.fn(), trackingError: (error) => error.message }))
jest.mock("antd", () => ({
  Alert: ({ message, action }) => <div role="alert">{message}{action}</div>,
  Button: ({ children, onClick, disabled, loading, ...props }) => <button aria-label={props["aria-label"]} disabled={disabled || loading} onClick={onClick}>{children}</button>,
  Modal: { confirm: jest.fn() },
  Spin: () => <span>Loading</span>,
  Select: ({ value, options, onChange, disabled, ...props }) => <select aria-label={props["aria-label"]} value={value ?? ""} disabled={disabled} onChange={(event) => onChange(options.find((option) => String(option.value) === event.target.value).value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>,
}))
jest.mock("../CombinedGradeSelect", () => ({ selectedId, onChange }) => <button aria-label={`Choose actual grade ${selectedId ?? "empty"}`} onClick={() => onChange({ pk: 99, grade: "H1", level: "higher" })}>Choose grade</button>)
const grade = (id, mark = "H3") => ({ id, grade: mark, level: "higher", points: 77 })
const periods = [
  { period: "fifth_year_christmas", label: "5th Year Christmas", achieved_points: 0, points_difference: 0, is_partial: false, subjects: [
    { subject_id: 1, subject: "Maths", target: grade(11), actual: grade(22), progress: "met_target" },
    { subject_id: 2, subject: "English", target: grade(33), actual: null, progress: "not_entered" },
    { subject_id: 3, subject: "Irish", target: grade(44), actual: grade(55), progress: "below_target" },
    { subject_id: 4, subject: "Business", target: null, actual: grade(66), progress: "no_target" },
  ] },
  { period: "fifth_year_summer", label: "5th Year Summer", achieved_points: 88, points_difference: null, is_partial: true, subjects: [] },
  { period: "sixth_year_christmas", label: "6th Year Christmas", achieved_points: null, points_difference: null, is_partial: false, subjects: [] },
  { period: "mock_exams", label: "Mock Exams", achieved_points: null, points_difference: null, is_partial: false, subjects: [] },
]
const tracker = { target_points: 0, periods }
const subjects = periods[0].subjects.map((row) => ({ id: row.subject_id, name: row.subject, level: [] }))
beforeEach(() => { jest.clearAllMocks(); loadPointsTracking.mockResolvedValue(tracker); savePointsTracking.mockResolvedValue(tracker) })
test("renders all periods, API zero totals, statuses and partial/missing totals", async () => {
  render(<PointsTracking subjects={subjects} />)
  await screen.findByRole("combobox", { name: "Exam period" })
  expect(screen.getAllByRole("option")).toHaveLength(4)
  expect(screen.getAllByText("0", { selector: "strong" })).toHaveLength(3)
  for (const status of ["Met target", "Not entered", "Below target", "No target"]) expect(screen.getByText(status)).toBeTruthy()
  fireEvent.change(screen.getByRole("combobox", { name: "Exam period" }), { target: { value: "fifth_year_summer" } })
  expect(screen.getByText("Partial")).toBeTruthy()
  expect(screen.getByText("88")).toBeTruthy()
  expect(screen.getByText("—", { selector: "strong" })).toBeTruthy()
  fireEvent.change(screen.getByRole("combobox", { name: "Exam period" }), { target: { value: "mock_exams" } })
  expect(screen.getAllByText("—", { selector: "strong" })).toHaveLength(2)
  expect(loadPointsTracking).toHaveBeenCalledTimes(1)
})
test("saved actual IDs preselect the editor and all unchanged results survive a single edit", async () => {
  render(<PointsTracking subjects={subjects} />)
  fireEvent.click(await screen.findByRole("button", { name: "Enter / edit results" }))
  expect(screen.getByRole("combobox", { name: "Exam period" }).disabled).toBe(true)
  fireEvent.click(screen.getByRole("button", { name: "Choose actual grade 22" }))
  fireEvent.click(screen.getByText("Save results"))
  await waitFor(() => expect(savePointsTracking).toHaveBeenCalledWith("fifth_year_christmas", expect.arrayContaining([
    expect.objectContaining({ subjectId: 1, gradeId: 99 }), expect.objectContaining({ subjectId: 3, gradeId: 55 }), expect.objectContaining({ subjectId: 4, gradeId: 66 }),
  ])))
  expect(await screen.findByRole("status")).toHaveTextContent("Exam results saved")
})
test("failed saves retain the editor and the student's draft", async () => {
  savePointsTracking.mockRejectedValue(new Error("Saving is not permitted."))
  render(<PointsTracking subjects={subjects} />)
  fireEvent.click(await screen.findByRole("button", { name: "Enter / edit results" }))
  fireEvent.click(screen.getByText("Save results"))
  expect(await screen.findByRole("alert")).toHaveTextContent("Saving is not permitted")
  expect(screen.getByText("Save results")).toBeTruthy()
})
test("counsellor view loads the selected student and has no mutation controls", async () => {
  render(<PointsTracking studentId={20362} />)
  await screen.findByRole("combobox", { name: "Exam period" })
  expect(loadPointsTracking).toHaveBeenCalledWith(20362)
  expect(screen.queryByText("Enter / edit results")).toBeNull()
  expect(screen.queryByText("Clear period")).toBeNull()
  expect(savePointsTracking).not.toHaveBeenCalled()
})
test("a target save reloads the comparison while keeping the chosen period", async () => {
  const view = render(<PointsTracking refreshKey={0} />)
  fireEvent.change(await screen.findByRole("combobox", { name: "Exam period" }), { target: { value: "mock_exams" } })
  loadPointsTracking.mockResolvedValue({ ...tracker, target_points: 487 })
  view.rerender(<PointsTracking refreshKey={1} />)
  expect(await screen.findByText("487")).toBeTruthy()
  expect(screen.getByRole("combobox", { name: "Exam period" }).value).toBe("mock_exams")
})
test("GET errors offer retry without inventing an empty tracker", async () => {
  loadPointsTracking.mockRejectedValueOnce(new Error("Connection failed"))
  render(<PointsTracking />)
  expect(await screen.findByRole("alert")).toHaveTextContent("Connection failed")
  fireEvent.click(within(screen.getByRole("alert")).getByText("Retry"))
  expect(await screen.findByRole("combobox", { name: "Exam period" })).toBeTruthy()
})

test("clearing requires confirmation and only clears the selected period", async () => {
  render(<PointsTracking subjects={subjects} />)
  fireEvent.click(await screen.findByText("Clear period"))
  expect(savePointsTracking).not.toHaveBeenCalled()
  const confirmation = Modal.confirm.mock.calls[0][0]
  expect(confirmation.title).toContain("5th Year Christmas")
  await act(async () => { await confirmation.onOk() })
  await waitFor(() => expect(savePointsTracking).toHaveBeenCalledWith("fifth_year_christmas", []))
})
test("cancelling an edit leaves saved results untouched", async () => {
  render(<PointsTracking subjects={subjects} />)
  fireEvent.click(await screen.findByText("Enter / edit results"))
  fireEvent.click(screen.getByRole("button", { name: "Choose actual grade 22" }))
  fireEvent.click(screen.getByText("Cancel"))
  expect(savePointsTracking).not.toHaveBeenCalled()
  expect(screen.queryByText("Save results")).toBeNull()
  expect(screen.getByText("Met target")).toBeTruthy()
})

test("unified workspace has all five choices and only one visible table", async () => {
  render(<PointsTracking subjects={subjects} targetContent={<table aria-label="Target editor"><tbody><tr><td>Target table</td></tr></tbody></table>} />)
  const selector = screen.getByRole("combobox", { name: "Calculator view" })
  await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(5))
  expect(selector.value).toBe("targets")
  expect(screen.getAllByRole("table")).toHaveLength(1)
  expect(screen.getByText("Target table")).toBeTruthy()
  fireEvent.change(selector, { target: { value: "fifth_year_christmas" } })
  expect(screen.queryByText("Target table")).toBeNull()
  expect(screen.getAllByRole("table")).toHaveLength(1)
  expect(screen.getByText("Met target")).toBeTruthy()
  expect(screen.queryByRole("combobox", { name: "Exam period" })).toBeNull()
  fireEvent.change(selector, { target: { value: "targets" } })
  expect(screen.getByText("Target table")).toBeTruthy()
  expect(screen.getAllByRole("table")).toHaveLength(1)
  expect(savePointsTracking).not.toHaveBeenCalled()
})

test("switching views preserves unsaved target values in the owning calculator", async () => {
  const Harness = () => {
    const [target, setTarget] = React.useState("H3")
    return <PointsTracking targetDirty={target !== "H3"} targetContent={<input aria-label="Target grade draft" value={target} onChange={(event) => setTarget(event.target.value)} />} />
  }
  render(<Harness />)
  await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(5))
  fireEvent.change(screen.getByLabelText("Target grade draft"), { target: { value: "H1" } })
  fireEvent.change(screen.getByRole("combobox", { name: "Calculator view" }), { target: { value: "mock_exams" } })
  expect(screen.getByRole("status")).toHaveTextContent("last saved targets")
  fireEvent.change(screen.getByRole("combobox", { name: "Calculator view" }), { target: { value: "targets" } })
  expect(screen.getByLabelText("Target grade draft").value).toBe("H1")
  expect(savePointsTracking).not.toHaveBeenCalled()
})

test("unified counsellor view remains read-only across all exam periods", async () => {
  render(<PointsTracking studentId={20362} targetContent={<table><tbody><tr><td>Saved targets</td></tr></tbody></table>} />)
  await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(5))
  fireEvent.change(screen.getByRole("combobox", { name: "Calculator view" }), { target: { value: "fifth_year_christmas" } })
  expect(screen.getAllByRole("table")).toHaveLength(1)
  expect(screen.queryByText("Saved targets")).toBeNull()
  expect(screen.queryByText("Enter / edit results")).toBeNull()
  expect(screen.queryByText("Clear period")).toBeNull()
  expect(loadPointsTracking).toHaveBeenCalledWith(20362)
})

test("target editing stays available if the tracking endpoint is unavailable", async () => {
  loadPointsTracking.mockRejectedValueOnce(new Error("Tracking unavailable"))
  render(<PointsTracking targetContent={<div>Target controls</div>} />)
  expect(await screen.findByRole("alert")).toHaveTextContent("Tracking unavailable")
  expect(screen.getByText("Target controls")).toBeTruthy()
  expect(screen.getByRole("combobox", { name: "Calculator view" }).value).toBe("targets")
})

test("target saves keep Set Target Points selected after comparisons refresh", async () => {
  const content = <div>Target controls</div>
  const view = render(<PointsTracking targetContent={content} refreshKey={0} />)
  await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(5))
  view.rerender(<PointsTracking targetContent={content} refreshKey={1} />)
  await waitFor(() => expect(loadPointsTracking).toHaveBeenCalledTimes(2))
  await waitFor(() => expect(screen.getByRole("combobox", { name: "Calculator view" }).disabled).toBe(false))
  expect(screen.getByText("Target controls")).toBeTruthy()
  expect(screen.getByRole("combobox", { name: "Calculator view" }).value).toBe("targets")
})
