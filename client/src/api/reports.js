import { apiRequest } from "./client";

export async function getReports(token) {
  const result = await apiRequest("/reports", { token });
  return result.reports;
}

export async function getReport(token, id) {
  const result = await apiRequest(`/reports/${encodeURIComponent(id)}`, { token });
  return result.report;
}

export async function getReportHistory(token, id) {
  const result = await apiRequest(`/reports/${encodeURIComponent(id)}/history`, {
    token,
  });
  return result.history;
}

export async function createReport(token, report) {
  const result = await apiRequest("/reports", {
    token,
    method: "POST",
    body: JSON.stringify(report),
  });
  return result.report;
}

export async function updateReport(token, id, updates) {
  const result = await apiRequest(`/reports/${encodeURIComponent(id)}`, {
    token,
    method: "PUT",
    body: JSON.stringify(updates),
  });
  return result.report;
}

export async function updateReportStatus(token, id, status) {
  const result = await apiRequest(`/reports/${encodeURIComponent(id)}/status`, {
    token,
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return result.report;
}
