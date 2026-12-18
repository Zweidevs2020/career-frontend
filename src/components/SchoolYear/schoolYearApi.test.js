import axios from "axios";
import { loadSchoolYears, saveSchoolYear } from "./schoolYearApi";

jest.mock("axios", () => ({ get: jest.fn(), patch: jest.fn() }));
beforeEach(() => {
  jest.clearAllMocks();
  process.env.REACT_APP_BASE_URL = "https://example.test/";
  localStorage.setItem("access_token", "student-token");
  document.cookie = "conselorToken=counsellor-token";
});

test("public signup options exclude Completed and follow school-year order", async () => {
  axios.get.mockResolvedValue({ data: [{ value: 7, label: "Completed" }, { value: 6, label: "6th Year" }, { value: 1, label: "1st Year" }] });
  expect(await loadSchoolYears()).toEqual([{ value: 1, label: "1st Year" }, { value: 6, label: "6th Year" }]);
  expect(axios.get).toHaveBeenCalledWith("https://example.test/user/school-years/", {});
});

test("counsellor options use the counsellor token and allow Completed", async () => {
  axios.get.mockResolvedValue({ data: [{ value: 7, label: "Secondary Cycle Completed" }] });
  expect(await loadSchoolYears(true)).toHaveLength(1);
  expect(axios.get).toHaveBeenCalledWith("https://example.test/user/school-years/", { headers: { Authorization: "Bearer counsellor-token" } });
});

test("student selection sends only the year to the dedicated authenticated endpoint", async () => {
  axios.patch.mockResolvedValue({ data: { school_year: 3, requires_school_year_selection: false } });
  await saveSchoolYear(3);
  expect(axios.patch).toHaveBeenCalledWith("https://example.test/user/school-year/", { school_year: 3 }, { headers: { Authorization: "Bearer student-token" } });
});

test("student cannot submit Completed, missing or invalid years", async () => {
  for (const year of [null, undefined, 0, 7, "3", 1.5]) await expect(saveSchoolYear(year)).rejects.toThrow();
  expect(axios.patch).not.toHaveBeenCalled();
});

test("counsellor corrections use the Student ID and the counsellor token", async () => {
  axios.patch.mockResolvedValue({ data: { school_year: 7, requires_school_year_selection: false } });
  await saveSchoolYear(7, 20362);
  expect(axios.patch).toHaveBeenCalledWith("https://example.test/user/counselor/students/20362/school-year/", { school_year: 7 }, { headers: { Authorization: "Bearer counsellor-token" } });
});

test("a forbidden second selection remains an error", async () => {
  const error = { response: { status: 403 } };
  axios.patch.mockRejectedValue(error);
  await expect(saveSchoolYear(3)).rejects.toEqual(error);
});

test("unconfirmed saves cannot unlock a required selection", async () => {
  axios.patch.mockResolvedValue({ data: { school_year: 3 } });
  await expect(saveSchoolYear(3)).rejects.toThrow("could not be confirmed");
});
