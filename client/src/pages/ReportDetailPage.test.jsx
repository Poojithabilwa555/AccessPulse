import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ReportDetailPage from "./ReportDetailPage";
import { getReport, getReportHistory } from "../api/reports";

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    token: "reporter-token",
    user: { id: "owner-1", role: "user" },
  }),
}));

vi.mock("../api/reports", () => ({
  getReport: vi.fn(),
  getReportHistory: vi.fn(),
  updateReport: vi.fn(),
}));

const report = {
  _id: "report-1",
  title: "Blocked access ramp",
  description: "The public entrance ramp is blocked.",
  category: "accessibility",
  status: "resolved",
  reportedBy: { _id: "owner-1", name: "Reporter" },
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-02T10:00:00.000Z",
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/reports/report-1"]}>
      <Routes>
        <Route path="/reports/:id" element={<ReportDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("report detail status history", () => {
  beforeEach(() => {
    getReport.mockResolvedValue(report);
  });

  afterEach(() => cleanup());

  it("renders chronological event details returned by the history API", async () => {
    getReportHistory.mockResolvedValue([
      {
        _id: "event-1",
        previousStatus: "pending",
        newStatus: "in-progress",
        changedBy: { name: "Site Administrator", role: "admin" },
        createdAt: "2026-01-01T11:00:00.000Z",
      },
      {
        _id: "event-2",
        previousStatus: "in-progress",
        newStatus: "resolved",
        changedBy: { name: "Site Administrator", role: "admin" },
        createdAt: "2026-01-02T11:00:00.000Z",
      },
    ]);

    renderPage();

    expect(await screen.findByText("Status history")).toBeInTheDocument();
    expect(await screen.findAllByText("Updated by Site Administrator"))
      .toHaveLength(2);
    const items = await screen.findAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("In progress");
    expect(items[1]).toHaveTextContent("Resolved");
    expect(getReportHistory).toHaveBeenCalledWith("reporter-token", "report-1");
  });

  it("renders an empty state and errors from the history request", async () => {
    getReportHistory.mockResolvedValueOnce([]);
    const { unmount } = renderPage();
    expect(await screen.findByText("No status updates have been recorded."))
      .toBeInTheDocument();
    unmount();

    getReportHistory.mockRejectedValueOnce(new Error("History unavailable"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("History unavailable");
  });
});
