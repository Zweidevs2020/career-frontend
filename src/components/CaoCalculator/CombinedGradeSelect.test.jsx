import React from "react"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import CombinedGradeSelect, { combinedGradeLabel } from "./CombinedGradeSelect"
import { getApiWithAuth } from "../../utils/api"
jest.mock("../../utils/api", () => ({ getApiWithAuth: jest.fn() }))
jest.mock("antd", () => ({
  Button: ({ children, onClick }) => <button onClick={onClick}>{children}</button>,
  Select: ({ value, options, onChange, disabled, loading }) => <select aria-label="Expected grade" value={value?.value || ""} disabled={disabled || loading} onChange={(event) => onChange({ value: event.target.value })}>
    <option value="">Select</option>{options.map((group) => <optgroup key={group.label} label={group.label}>{group.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</optgroup>)}
  </select>,
}))
const levels = [{ level__subjectlevel: "Higher" }, { level__subjectlevel: "Ordinary" }]
beforeEach(() => {
  jest.clearAllMocks()
  getApiWithAuth.mockImplementation(async (url) => ({ data: { status: 200, data: url.includes("Higher") ? [{ pk: 11, grade: "H1" }] : [{ pk: 22, grade: "O1" }] } }))
})
test("formats combined grades while preserving special assessment labels", () => {
  expect(combinedGradeLabel("Higher", "1")).toBe("H1 (90–100%)")
  expect(combinedGradeLabel("Ordinary", "O8")).toBe("O8 (0–29%)")
  expect(combinedGradeLabel("LCVP", "Distinction")).toBe("Distinction")
})
test("selecting a grade returns the original subject-specific grade ID and level", async () => {
  const change = jest.fn()
  render(<CombinedGradeSelect subject="Maths & Statistics" levels={levels} onChange={change} />)
  await screen.findByRole("option", { name: "O1 (90–100%)" })
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "22" } })
  expect(change).toHaveBeenCalledWith(expect.objectContaining({ pk: 22, grade: "O1", level: "Ordinary" }))
  expect(getApiWithAuth).toHaveBeenCalledWith("calculator/check-level-grade/?level=Higher&subject=Maths%20%26%20Statistics")
})
test("existing separate level and grade values restore the combined selection", async () => {
  render(<CombinedGradeSelect subject="English" levels={levels} level="Ordinary" grade="O1" onChange={jest.fn()} />)
  await waitFor(() => expect(screen.getByRole("combobox").value).toBe("22"))
})
test("a missing subject disables selection without requesting grades", () => {
  render(<CombinedGradeSelect onChange={jest.fn()} />)
  expect(screen.getByRole("combobox").disabled).toBe(true)
  expect(getApiWithAuth).not.toHaveBeenCalled()
})
test("a failed level request prevents partial choices and supports retry", async () => {
  getApiWithAuth.mockResolvedValueOnce(undefined)
  render(<CombinedGradeSelect subject="English" levels={levels} onChange={jest.fn()} />)
  expect(await screen.findByRole("alert")).toBeTruthy()
  expect(screen.getByRole("combobox").disabled).toBe(true)
  fireEvent.click(screen.getByText("Retry"))
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
  await screen.findByRole("option", { name: "O1 (90–100%)" })
})
