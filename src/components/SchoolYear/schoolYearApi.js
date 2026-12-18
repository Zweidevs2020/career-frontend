import axios from "axios";
import { getToken } from "../../utils/LocalStorage";

export const schoolYearLabel = (year) => ["1st Year", "2nd Year", "3rd Year", "Transition Year", "5th Year", "6th Year", "Secondary Cycle Completed"][Number(year) - 1] || "Not selected";

const headers = (counsellor) => {
  const cookie = document.cookie.split("; ").find((item) => item.startsWith("conselorToken="));
  const token = counsellor ? cookie?.slice("conselorToken=".length) : getToken();
  if (!token) throw new Error("Please sign in again.");
  return { Authorization: `Bearer ${token}` };
};
const url = (path) => `${process.env.REACT_APP_BASE_URL.replace(/\/$/, "")}/${path}`;
const optionsCache = new Map();

export async function loadSchoolYears(counsellor = false) {
  const key = counsellor ? "counsellor" : "student";
  if (!optionsCache.has(key)) {
    const request = axios.get(url("user/school-years/"), counsellor ? { headers: headers(true) } : {})
      .then(({ data }) => {
        if (!Array.isArray(data)) throw new Error("School years could not be loaded.");
        const options = data.filter(({ value }) => Number.isInteger(value) && value >= 1 && value <= (counsellor ? 7 : 6))
          .sort((a, b) => a.value - b.value);
        if (!options.length) throw new Error("School years could not be loaded.");
        return options;
      }).catch((error) => { optionsCache.delete(key); throw error; });
    optionsCache.set(key, request);
  }
  return optionsCache.get(key);
}

export async function saveSchoolYear(year, studentId) {
  const counsellor = studentId != null;
  if (!Number.isInteger(year) || year < 1 || year > (counsellor ? 7 : 6)) throw new Error("Please select a valid school year.");
  const path = counsellor ? `user/counselor/students/${encodeURIComponent(studentId)}/school-year/` : "user/school-year/";
  const { data } = await axios.patch(url(path), { school_year: year }, { headers: headers(counsellor) });
  if (data?.school_year !== year || data.requires_school_year_selection !== false) throw new Error("The school year could not be confirmed. Please refresh and try again.");
  return data;
}

export function schoolYearError(error) {
  const data = error?.response?.data;
  const candidates = [data?.school_year, data?.data?.school_year, data?.message, data?.detail, error?.message];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate) return candidate;
    if (Array.isArray(candidate) && candidate.every((item) => typeof item === "string")) return candidate.join(" ");
  }
  return "School year could not be saved. Please try again.";
}
