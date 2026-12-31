import React from "react"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import CAOCalculator from "./CaoCalculator"
import { getApiWithAuth, postApiWithAuth } from "../../utils/api"
import { loadPointsTracking } from "./PointsTracking/pointsTrackingApi"

jest.mock("../../utils/api", () => ({ getApiWithAuth: jest.fn(), postApiWithAuth: jest.fn(), deleteApiWithAuth: jest.fn() }))
jest.mock("./PointsTracking/pointsTrackingApi", () => ({ loadPointsTracking: jest.fn(), savePointsTracking: jest.fn(), trackingError: (error) => error.message }))
jest.mock("../commonComponents", () => ({ MyCareerGuidanceButton: ({ label, onClick, loading }) => <button onClick={onClick} disabled={loading}>{label}</button> }))
jest.mock("react-circular-progressbar", () => ({ buildStyles: () => ({}), CircularProgressbarWithChildren: ({ children }) => <div>{children}</div> }))
jest.mock("./CombinedGradeSelect", () => ({ subject, grade, onChange }) => <button aria-label={`Target grade ${subject || "empty"}`} onClick={() => onChange({ pk: 11, grade: "H1", level: "higher" })}>{grade || "Select grade"}</button>)
jest.mock("antd", () => {
  const Select = ({ children, options, value, onChange, disabled, ...props }) => <select aria-label={props["aria-label"] || "Target subject"} value={value ?? ""} disabled={disabled} onChange={(event) => onChange(event.target.value)}><option value="">Select</option>{options ? options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>) : children}</select>
  Select.Option = ({ children, value }) => <option value={value}>{children}</option>
  return { Select, Table: ({ dataSource, columns }) => <table aria-label="Target grades"><tbody>{dataSource.map((row) => <tr key={row.No}>{columns.map((column, index) => <td key={index}>{column.render ? column.render(null, row) : row[column.dataIndex]}</td>)}</tr>)}</tbody></table>, Space: ({ children }) => <div>{children}</div>, Spin: () => <span>Loading</span>, Button: ({ children, disabled, loading, onClick }) => <button disabled={disabled || loading} onClick={onClick}>{children}</button>, Alert: ({ message }) => <div role="alert">{message}</div>, Modal: { confirm: jest.fn() } }
})

beforeEach(() => {
  jest.clearAllMocks()
  window.innerWidth = 1280
  getApiWithAuth.mockImplementation(async (url) => ({ data: { status: 200, data: url.includes("subject-list") ? [{ id: 1, name: "Maths", level: [{ level__id: 1, level__subjectlevel: "higher" }] }] : [] } }))
  loadPointsTracking.mockResolvedValue({ target_points: null, periods: [{ period: "mock_exams", label: "Mock Exams", subjects: [], achieved_points: null, points_difference: null }] })
})

test("target drafts survive exam switching without triggering the target autosave", async () => {
  render(<CAOCalculator />)
  await act(async () => { await Promise.resolve() })
  await waitFor(() => expect(screen.getByRole("combobox", { name: "Calculator view" }).disabled).toBe(false))
  await screen.findAllByRole("option", { name: "Maths" })
  fireEvent.change(screen.getAllByRole("combobox", { name: "Target subject" })[0], { target: { value: "Maths" } })
  fireEvent.click(screen.getByRole("button", { name: "Target grade Maths" }))
  expect(screen.getByRole("button", { name: "Target grade Maths" })).toHaveTextContent("H1")
  fireEvent.change(screen.getByRole("combobox", { name: "Calculator view" }), { target: { value: "mock_exams" } })
  expect(screen.queryByRole("table", { name: "Target grades" })).toBeNull()
  expect(screen.getAllByRole("table")).toHaveLength(1)
  expect(postApiWithAuth).not.toHaveBeenCalled()
  fireEvent.change(screen.getByRole("combobox", { name: "Calculator view" }), { target: { value: "targets" } })
  expect(screen.getByRole("button", { name: "Target grade Maths" })).toHaveTextContent("H1")
  expect(postApiWithAuth).not.toHaveBeenCalled()
})

test("Clear All removes a local target draft and cannot autosave it on exit", async () => {
  const view = render(<CAOCalculator />)
  await act(async () => { await Promise.resolve() })
  await waitFor(() => expect(screen.getByRole("combobox", { name: "Calculator view" }).disabled).toBe(false))
  fireEvent.change(screen.getAllByRole("combobox", { name: "Target subject" })[0], { target: { value: "Maths" } })
  fireEvent.click(screen.getByRole("button", { name: "Target grade Maths" }))
  expect(screen.getByRole("status")).toHaveTextContent("Unsaved target changes")
  fireEvent.click(screen.getByText("Clear All"))
  await waitFor(() => expect(screen.queryByRole("status")).toBeNull())
  expect(screen.queryByRole("button", { name: "Target grade Maths" })).toBeNull()
  view.unmount()
  expect(postApiWithAuth).not.toHaveBeenCalled()
})
