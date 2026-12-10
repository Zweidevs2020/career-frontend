import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import EducationalGuidance from "./EducationalGuidance";
import { getApiWithAuth } from "../../utils/api";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ state: null }),
}));
jest.mock("../../utils/api", () => ({ getApiWithAuth: jest.fn() }));
jest.mock("antd", () => ({ Modal: () => null, Spin: () => <div>Loading</div> }));
jest.mock("../../components/commonComponents", () => ({
  MyCareerGuidanceButton: ({ label, onClick }) => <button onClick={onClick}>{label}</button>,
}));

const untaken = { id: 1, name: "Test 1", image: "/thumbnail.png", complete: false, youtube_link: "video-id" };
const completed = { id: 2, name: "Test 2", image: "/completed.png", complete: true, score: 0, total_score: 10, youtube_link: "" };

beforeEach(() => {
  jest.clearAllMocks();
  getApiWithAuth.mockResolvedValue({ data: { status: 200, data: [completed, untaken] } });
});

test("cards show a thumbnail before completion and replace it with a score after completion", async () => {
  render(<EducationalGuidance />);
  await screen.findByRole("heading", { name: "Test 1" });
  const cards = screen.getAllByRole("article");
  expect(within(cards[0]).getByRole("heading").textContent).toBe("Test 1");
  expect(cards[0].querySelector("img").getAttribute("src")).toBe("/thumbnail.png");
  expect(within(cards[0]).getByRole("button", { name: "Take Test" })).toBeTruthy();
  expect(cards[1].querySelector("img")).toBeNull();
  expect(within(cards[1]).getByRole("img", { name: "Score: 0 out of 10" })).toBeTruthy();
  expect(within(cards[1]).getByRole("button", { name: "Retake" })).toBeTruthy();
});

test("Take and Retake keep video and direct test navigation", async () => {
  render(<EducationalGuidance />);
  fireEvent.click(await screen.findByRole("button", { name: "Take Test" }));
  expect(mockNavigate).toHaveBeenCalledWith("/video", {
    state: { data: untaken, videoId: "https://www.youtube.com/embed/video-id" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Retake" }));
  expect(mockNavigate).toHaveBeenCalledWith("/educational-guidance-test", { state: { data: completed } });
});
