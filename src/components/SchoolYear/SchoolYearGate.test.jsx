import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SchoolYearGate from "./SchoolYearGate";
import { useSubscribe } from "../../context/subscribe";
import { saveSchoolYear } from "./schoolYearApi";

jest.mock("../../context/subscribe", () => ({ useSubscribe: jest.fn() }));
jest.mock("./schoolYearApi", () => ({ saveSchoolYear: jest.fn(), schoolYearError: (error) => error.message }));
jest.mock("./SchoolYearSelect", () => ({ value, onChange, disabled }) => <select aria-label="School year" value={value || ""} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))}><option value="">Select</option><option value="3">3rd Year</option></select>);
jest.mock("antd", () => ({
  Modal: ({ children, footer, title, closable, maskClosable, keyboard }) => <div role="dialog" aria-label={title} data-dismissible={String(closable || maskClosable || keyboard)}>{children}{footer}</div>,
  Button: ({ children, loading, disabled, onClick, style }) => <button style={style} disabled={loading || disabled} onClick={onClick}>{children}</button>,
  Alert: ({ message }) => <div role="alert">{message}</div>,
}));
let context;
beforeEach(() => {
  jest.clearAllMocks();
  localStorage.setItem("access_token", "student-token");
  context = { schoolYearProfile: { requires_school_year_selection: true }, updateSchoolYear: jest.fn(), refreshUserData: jest.fn() };
  useSubscribe.mockImplementation(() => context);
});

test("requires a first selection and refreshes the profile after confirmation", async () => {
  const result = { school_year: 3, requires_school_year_selection: false };
  saveSchoolYear.mockResolvedValue(result);
  render(<SchoolYearGate><div>Dashboard</div></SchoolYearGate>);
  expect(screen.queryByText("Dashboard")).toBeNull();
  expect(screen.getByRole("button", { name: "Save and continue" }).disabled).toBe(true);
  expect(screen.getByRole("button", { name: "Save and continue" })).toHaveStyle({ backgroundColor: "#e2e8f0" });
  expect(screen.getByRole("dialog").getAttribute("data-dismissible")).toBe("false");
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "3" } });
  expect(screen.getByRole("button", { name: "Save and continue" })).toHaveStyle({ backgroundColor: "#1476b7", color: "#fff" });
  fireEvent.click(screen.getByRole("button", { name: "Save and continue" }));
  await waitFor(() => expect(context.updateSchoolYear).toHaveBeenCalledWith(result));
  expect(context.refreshUserData).toHaveBeenCalled();
});

test("failed saves keep the required prompt open and allow retry", async () => {
  saveSchoolYear.mockRejectedValue(new Error("Please try again."));
  render(<SchoolYearGate><div>Dashboard</div></SchoolYearGate>);
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "3" } });
  fireEvent.click(screen.getByRole("button", { name: "Save and continue" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Please try again.");
  expect(context.updateSchoolYear).not.toHaveBeenCalled();
  expect(screen.queryByText("Dashboard")).toBeNull();
});

test("exempt and already-assigned accounts are never prompted", () => {
  context.schoolYearProfile = { school_year: null, requires_school_year_selection: false };
  render(<SchoolYearGate><div>Dashboard</div></SchoolYearGate>);
  expect(screen.getByText("Dashboard")).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
});
