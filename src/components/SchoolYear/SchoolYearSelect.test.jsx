import React from "react";
import { Form, Button } from "antd";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SchoolYearSelect from "./SchoolYearSelect";
import { loadSchoolYears } from "./schoolYearApi";
jest.mock("./schoolYearApi", () => ({ loadSchoolYears: jest.fn() }));
beforeEach(() => {
  jest.clearAllMocks();
  window.matchMedia = jest.fn(() => ({ matches: false, addListener: jest.fn(), removeListener: jest.fn() }));
});
test("signup form requires a year and submits its numeric value through the shared control", async () => {
  const submit = jest.fn();
  loadSchoolYears.mockResolvedValue([{ value: 3, label: "3rd Year" }]);
  render(<Form onFinish={submit}><Form.Item name="school_year" rules={[{ required: true, message: "Choose your year" }]}><SchoolYearSelect /></Form.Item><Button htmlType="submit">Sign up</Button></Form>);
  fireEvent.click(screen.getByText("Sign up"));
  expect(await screen.findByText("Choose your year")).toBeTruthy();
  expect(submit).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.getByRole("combobox").disabled).toBe(false));
  fireEvent.mouseDown(screen.getByRole("combobox"));
  fireEvent.click(await screen.findByText("3rd Year", { selector: ".ant-select-item-option-content" }));
  fireEvent.click(screen.getByText("Sign up"));
  await waitFor(() => expect(submit).toHaveBeenCalledWith({ school_year: 3 }));
});
test("failed option loading disables the field and offers retry", async () => {
  loadSchoolYears.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce([{ value: 1, label: "1st Year" }]);
  render(<SchoolYearSelect />);
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByRole("combobox").disabled).toBe(true);
  fireEvent.click(screen.getByText("Retry"));
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  await waitFor(() => expect(screen.getByRole("combobox").disabled).toBe(false));
});
