const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const http = require("node:http");
const express = require("express");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "history-tests-only-secret";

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
let sortOrder;
let populateSelection;

function makeHistoryQuery(filter) {
  return {
    populate(path, selection) {
      populateSelection = { path, selection };
      return this;
    },
    sort(order) {
      sortOrder = order;
      return Promise.resolve(
        events
          .filter((event) => event.report.toString() === filter.report.toString())
          .sort((left, right) => left.createdAt - right.createdAt),
      );
    },
  };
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

test("status history is restricted to report owners and administrators", async (t) => {
  User.findById = async (id) => users.get(id.toString()) || null;
  Report.findById = async (id) => reports.get(id.toString()) || null;
  StatusEvent.find = makeHistoryQuery;

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const owner = { _id: new mongoose.Types.ObjectId(), role: "user" };
  const admin = { _id: new mongoose.Types.ObjectId(), role: "admin" };
  const stranger = { _id: new mongoose.Types.ObjectId(), role: "user" };
  const report = { _id: new mongoose.Types.ObjectId(), reportedBy: owner._id };
  users.set(owner._id.toString(), owner);
  users.set(admin._id.toString(), admin);
  users.set(stranger._id.toString(), stranger);
  reports.set(report._id.toString(), report);

  const ownerToken = generateToken(owner);
  const adminToken = generateToken(admin);
  const strangerToken = generateToken(stranger);
  const path = `/api/reports/${report._id}/history`;

  await t.test("requires authentication and validates report IDs", async () => {
    assert.equal((await request(path)).status, 401);
    assert.equal((await request("/api/reports/invalid/history", ownerToken)).status, 400);
  });

  await t.test("returns 404 for a missing report", async () => {
    assert.equal(
      (await request(`/api/reports/${new mongoose.Types.ObjectId()}/history`, ownerToken)).status,
      404,
    );
  });

  await t.test("forbids users who do not own the report", async () => {
    assert.equal((await request(path, strangerToken)).status, 403);
  });

  await t.test("returns empty history to an authorized owner", async () => {
    events = [];
    const result = await request(path, ownerToken);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { success: true, count: 0, history: [] });
  });

  await t.test("returns chronological history to owners and admins with limited user fields", async () => {
    const changer = {
      _id: admin._id,
      name: "Administrator",
      role: "admin",
    };
    events = [
      {
        _id: new mongoose.Types.ObjectId(),
        report: report._id,
        previousStatus: "in-progress",
        newStatus: "resolved",
        changedBy: changer,
        createdAt: new Date("2026-03-02T00:00:00.000Z"),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        report: report._id,
        previousStatus: "pending",
        newStatus: "in-progress",
        changedBy: changer,
        createdAt: new Date("2026-03-01T00:00:00.000Z"),
      },
    ];

    for (const token of [ownerToken, adminToken]) {
      const result = await request(path, token);
      assert.equal(result.status, 200);
      assert.deepEqual(
        result.body.history.map((event) => event.newStatus),
        ["in-progress", "resolved"],
      );
      assert.equal(result.body.history[0].changedBy.email, undefined);
      assert.equal(result.body.history[0].changedBy.password, undefined);
    }

    assert.deepEqual(sortOrder, { createdAt: 1 });
    assert.deepEqual(populateSelection, { path: "changedBy", selection: "name role" });
  });
});
