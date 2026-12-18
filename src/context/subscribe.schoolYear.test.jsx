import { render, screen } from "@testing-library/react";
import { SubscribeProvider, useSubscribe } from "./subscribe";
import { getApiWithAuth } from "../utils/api";
jest.mock("../utils/api", () => ({ getApiWithAuth: jest.fn() }));
function Probe() {
  const { schoolYearProfile } = useSubscribe();
  return <div>{schoolYearProfile?.requires_school_year_selection === true ? "Choose year" : schoolYearProfile ? "No year prompt" : "Loading"}</div>;
}
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem("access_token", "student-token"); });
test("restored student sessions get the year requirement from the backend", async () => {
  getApiWithAuth.mockResolvedValue({ data: { status: 200, data: { school_year: null, requires_school_year_selection: true } } });
  render(<SubscribeProvider><Probe /></SubscribeProvider>);
  expect(await screen.findByText("Choose year")).toBeTruthy();
});
test("restored exempt sessions do not infer a requirement from a missing year", async () => {
  getApiWithAuth.mockResolvedValue({ data: { status: 200, data: { school_year: null, requires_school_year_selection: false } } });
  render(<SubscribeProvider><Probe /></SubscribeProvider>);
  expect(await screen.findByText("No year prompt")).toBeTruthy();
});
