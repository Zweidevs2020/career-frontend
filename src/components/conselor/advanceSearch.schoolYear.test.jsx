import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import AdvancedTable from "./advanceSearch";

jest.mock("axios", () => ({ get: jest.fn(), patch: jest.fn() }));
jest.mock("../SchoolYear/CounsellorSchoolYear", () => ({ studentId, onUpdated }) => <button aria-label={`Change year ${studentId}`} onClick={() => onUpdated({ school_year: 6, school_year_label: "6th Year" })}>Change year</button>);
jest.mock("./table", () => ({ data, renderCell, onSelectAllStudents }) => <div>
  <button onClick={() => onSelectAllStudents({ target: { checked: true } })}>Select visible</button>
  <ul aria-label="Student results">{data.map((row) => <li key={row.id}>{row.full_name}{renderCell("school_year_label", row.school_year_label, row)}</li>)}</ul>
</div>);
const rows = [
  { id: 1, full_name: "Alice", email: "alice@example.test", school_year: 3, school_year_label: "3rd Year" },
  { id: 2, full_name: "Ben", email: "ben@example.test", school_year: 6, school_year_label: "6th Year" },
  { id: 3, full_name: "Cara", school_year: null },
  { id: 4, full_name: "Dan", school_year: 7, school_year_label: "Secondary Cycle Completed" },
  { id: 5, full_name: "Demo", school_year: 3, school_year_label: "3rd Year", is_read_only: true },
];
const columns = [{ key: "full_name", label: "Name" }, { key: "school_year_label", label: "Year" }];
const results = () => within(screen.getByRole("list", { name: "Student results" })).queryAllByRole("listitem").map((item) => item.textContent.replace("Change year", ""));
function setup() {
  const selectAll = jest.fn();
  render(<AdvancedTable initialData={rows} columns={columns} selectedCount={0} selectedStudentIds={[]} onSelectAllStudents={selectAll} />);
  return selectAll;
}
test("filters by year, Completed, unassigned, and returns to all students", () => {
  setup();
  const filter = screen.getByRole("combobox", { name: "Filter by school year" });
  expect(results()).toEqual(["Alice", "Ben", "Cara", "Dan", "Demo"]);
  fireEvent.change(filter, { target: { value: "3" } });
  expect(results()).toEqual(["Alice", "Demo"]);
  fireEvent.change(filter, { target: { value: "7" } });
  expect(results()).toEqual(["Dan"]);
  fireEvent.change(filter, { target: { value: "unset" } });
  expect(results()).toEqual(["Cara"]);
  fireEvent.change(filter, { target: { value: "all" } });
  expect(results()).toHaveLength(5);
});
test("year and text search narrow results together", () => {
  setup();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "3" } });
  fireEvent.change(screen.getByPlaceholderText("Search..."), { target: { value: "alice" } });
  expect(results()).toEqual(["Alice"]);
  fireEvent.change(screen.getByPlaceholderText("Search..."), { target: { value: "ben" } });
  expect(results()).toEqual([]);
});
test("Select all receives only visible writable student IDs", () => {
  const selectAll = setup();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "3" } });
  fireEvent.click(screen.getByText("Select visible"));
  expect(selectAll).toHaveBeenCalledWith({ target: { checked: true } }, [1]);
});
test("a saved year change immediately updates the active year filter", () => {
  setup();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "3" } });
  fireEvent.click(screen.getByRole("button", { name: "Change year 1" }));
  expect(results()).toEqual(["Demo"]);
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "6" } });
  expect(results()).toEqual(["Alice", "Ben"]);
});
