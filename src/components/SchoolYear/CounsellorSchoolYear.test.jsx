import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import CounsellorSchoolYear from "./CounsellorSchoolYear";
import { saveSchoolYear } from "./schoolYearApi";
import { message } from "antd";
jest.mock("./schoolYearApi", () => ({ saveSchoolYear: jest.fn(), schoolYearError: (error) => error.message, schoolYearLabel: () => "3rd Year" }));
jest.mock("./SchoolYearSelect", () => ({ value, onChange, disabled }) => <select aria-label="School year" value={value || ""} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))}><option value="">Select</option><option value="3">3rd Year</option><option value="7">Secondary Cycle Completed</option></select>);
jest.mock("antd", () => ({ Button: ({ children, onClick, loading, disabled }) => <button onClick={onClick} disabled={loading || disabled}>{children}</button>, message: { success: jest.fn(), error: jest.fn() } }));
beforeEach(() => jest.clearAllMocks());
test("year corrections require an explicit save and retain the Student ID", async () => {
  const updated = jest.fn();
  saveSchoolYear.mockResolvedValue({ school_year: 7, requires_school_year_selection: false });
  render(<CounsellorSchoolYear studentId={20362} year={3} onUpdated={updated} />);
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "7" } });
  expect(saveSchoolYear).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Cancel"));
  expect(screen.getByRole("combobox").value).toBe("3");
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "7" } });
  fireEvent.click(screen.getByText("Save year"));
  await waitFor(() => expect(updated).toHaveBeenCalledWith({ school_year: 7, requires_school_year_selection: false }));
  expect(saveSchoolYear).toHaveBeenCalledWith(7, 20362);
});
test("forbidden counsellor edits do not update the saved record", async () => {
  const updated = jest.fn();
  saveSchoolYear.mockRejectedValue(new Error("This student cannot be changed."));
  render(<CounsellorSchoolYear studentId={20362} year={3} onUpdated={updated} />);
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "7" } });
  fireEvent.click(screen.getByText("Save year"));
  await waitFor(() => expect(message.error).toHaveBeenCalledWith("This student cannot be changed."));
  expect(updated).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Cancel"));
  expect(screen.getByRole("combobox").value).toBe("3");
});
test("demo students have no editing controls", () => {
  render(<CounsellorSchoolYear studentId={20362} year={3} readOnly />);
  expect(screen.queryByRole("combobox")).toBeNull();
  expect(screen.getByText("3rd Year")).toBeTruthy();
});
