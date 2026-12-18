const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const http = require("node:http");
const express = require("express");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "status-history-tests-only-secret";

const User = require("../models/User");
const Report = require("../models/Report");
const StatusEvent = require("../models/StatusEvent");
const reportRoutes = require("../routes/reportRoutes");
const { generateToken } = require("../utils/jwt");

const originalMethods = {
  userFindById: User.findById,
  reportFindById: Report.findById,
  statusEventFind: StatusEvent.find,
};

const app = express();
app.use(express.json());
app.use("/api/reports", reportRoutes);
app.use((error, req, res, next) => {
  res.status(error.status || 500).json({
    success: false,
    message: "An unexpected server error occurred",
  });
});

const server = http.createServer(app);
const users = new Map();
const reports = new Map();
let events = [];
let capturedPopulate;
let capturedSort;

function makeQuery(getValue) {
  return {
    populate(path, selection) {
      capturedPopulate = { path, selection };
      return this;
    },
    sort(sortOrder) {
      capturedSort = sortOrder;
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve().then(getValue).then(resolve, reject);
    },
  };
}

function installMocks() {
  User.findById = async (id) => users.get(id.toString()) || null;
  Report.findById = async (id) => reports.get(id.toString()) || null;
  StatusEvent.find = (filter) =>
    makeQuery(() =>
      events
        .filter((event) => event.report.toString() === filter.report.toString())
        .sort((left, right) => left.createdAt - right.createdAt),
    );
}

async function request(path, token) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return { status: response.status, body: await response.json() };
}

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  User.findById = originalMethods.userFindById;
  Report.findById = originalMethods.reportFindById;
  StatusEvent.find = originalMethods.statusEventFind;
});

test("status history endpoint enforces access and returns safe events chronologically", async (t) => {
  installMocks();

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const owner = { _id: new mongoose.Types.ObjectId(), role: "user" };
  const admin = { _id: new mongoose.Types.ObjectId(), role: "admin" };
  const otherUser = { _id: new mongoose.Types.ObjectId(), role: "user" };
  const report = {
    _id: new mongoose.Types.ObjectId(),
    reportedBy: owner._id,
  };
  users.set(owner._id.toString(), owner);
  users.set(admin._id.toString(), admin);
  users.set(otherUser._id.toString(), otherUser);
  reports.set(report._id.toString(), report);

  const ownerToken = generateToken(owner);
  const adminToken = generateToken(admin);
  const otherToken = generateToken(otherUser);
  const historyUrl = `/api/reports/${report._id}/history`;

  await t.test("rejects requests without authentication", async () => {
    assert.equal((await request(historyUrl)).status, 401);
  });

  await t.test("rejects invalid report IDs", async () => {
    assert.equal((await request("/api/reports/not-an-id/history", ownerToken)).status, 400);
  });

  await t.test("returns not found for a missing report", async () => {
    const missingId = new mongoose.Types.ObjectId();
    assert.equal(
      (await request(`/api/reports/${missingId}/history`, ownerToken)).status,
      404,
    );
  });

  await t.test("forbids users who neither own the report nor administer it", async () => {
    assert.equal((await request(historyUrl, otherToken)).status, 403);
  });

  await t.test("returns an empty history to an authorized owner", async () => {
    events = [];
    const result = await request(historyUrl, ownerToken);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { success: true, count: 0, history: [] });
  });

  await t.test("returns chronological history to owner and admin with safe user fields", async () => {
    const earlier = new Date("2026-01-01T10:00:00.000Z");
    const later = new Date("2026-01-02T10:00:00.000Z");
    const safeChanger = {
      _id: admin._id,
      name: "Site Administrator",
      role: "admin",
    };
    events = [
      {
        _id: new mongoose.Types.ObjectId(),
        report: report._id,
        previousStatus: "in-progress",
        newStatus: "resolved",
        changedBy: safeChanger,
        createdAt: later,
      },
      {
        _id: new mongoose.Types.ObjectId(),
        report: report._id,
        previousStatus: "pending",
        newStatus: "in-progress",
        changedBy: safeChanger,
        createdAt: earlier,
      },
    ];

    for (const token of [ownerToken, adminToken]) {
      const result = await request(historyUrl, token);
      assert.equal(result.status, 200);
      assert.equal(result.body.count, 2);
      assert.deepEqual(
        result.body.history.map((event) => event.newStatus),
        ["in-progress", "resolved"],
      );
      assert.equal(result.body.history[0].changedBy._id, admin._id.toString());
      assert.equal(result.body.history[0].changedBy.name, safeChanger.name);
      assert.equal(result.body.history[0].changedBy.role, safeChanger.role);
      assert.equal(Object.hasOwn(result.body.history[0].changedBy, "email"), false);
      assert.equal(Object.hasOwn(result.body.history[0].changedBy, "password"), false);
    }

    assert.deepEqual(capturedPopulate, { path: "changedBy", selection: "name role" });
    assert.deepEqual(capturedSort, { createdAt: 1 });
  });
});
