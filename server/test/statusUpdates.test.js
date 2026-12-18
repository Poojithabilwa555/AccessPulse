const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const http = require("node:http");
const express = require("express");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "status-update-tests-only-secret";

const User = require("../models/User");
const Report = require("../models/Report");
const StatusEvent = require("../models/StatusEvent");
const reportRoutes = require("../routes/reportRoutes");
const { generateToken } = require("../utils/jwt");

const originalMethods = {
  userFindById: User.findById,
  reportFindById: Report.findById,
  statusEventCreate: StatusEvent.create,
  startSession: mongoose.startSession,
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
const statusEvents = [];
let failEventWrite = false;
let sessionEnded = false;

function installMocks() {
  User.findById = async (id) => users.get(id.toString()) || null;
  Report.findById = (id) => {
    const report = reports.get(id.toString()) || null;
    return {
      session() {
        return Promise.resolve(report);
      },
    };
  };
  StatusEvent.create = async (entries) => {
    if (failEventWrite) {
      throw new Error("Simulated status event write failure");
    }
    statusEvents.push(...entries);
    return entries;
  };
  mongoose.startSession = async () => ({
    async withTransaction(callback) {
      const reportSnapshot = [...reports.values()].map((report) => ({
        report,
        status: report.status,
      }));
      const eventCount = statusEvents.length;
      try {
        return await callback();
      } catch (error) {
        for (const snapshot of reportSnapshot) {
          snapshot.report.status = snapshot.status;
        }
        statusEvents.length = eventCount;
        throw error;
      }
    },
    async endSession() {
      sessionEnded = true;
    },
  });
}

async function request(path, { token, body } = {}) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
    method: "PATCH",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body || {}),
  });
  return { status: response.status, body: await response.json() };
}

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  User.findById = originalMethods.userFindById;
  Report.findById = originalMethods.reportFindById;
  StatusEvent.create = originalMethods.statusEventCreate;
  mongoose.startSession = originalMethods.startSession;
});

test("admin status updates validate access and persist status history atomically", async (t) => {
  installMocks();

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const owner = { _id: new mongoose.Types.ObjectId(), role: "user" };
  const admin = { _id: new mongoose.Types.ObjectId(), role: "admin" };
  users.set(owner._id.toString(), owner);
  users.set(admin._id.toString(), admin);
  const report = {
    _id: new mongoose.Types.ObjectId(),
    reportedBy: owner._id,
    status: "pending",
    async save() {
      return this;
    },
  };
  reports.set(report._id.toString(), report);

  const adminToken = generateToken(admin);
  const ownerToken = generateToken(owner);
  const statusUrl = `/api/reports/${report._id}/status`;

  await t.test("requires authentication and admin authorization", async () => {
    assert.equal((await request(statusUrl, { body: { status: "resolved" } })).status, 401);
    assert.equal(
      (await request(statusUrl, { token: ownerToken, body: { status: "resolved" } })).status,
      403,
    );
  });

  await t.test("validates the report ID and requested status", async () => {
    assert.equal(
      (await request("/api/reports/not-an-id/status", {
        token: adminToken,
        body: { status: "resolved" },
      })).status,
      400,
    );
    assert.equal(
      (await request(statusUrl, {
        token: adminToken,
        body: { status: "unknown" },
      })).status,
      400,
    );
  });

  await t.test("returns 404 for a valid but nonexistent report", async () => {
    const missingId = new mongoose.Types.ObjectId();
    const result = await request(`/api/reports/${missingId}/status`, {
      token: adminToken,
      body: { status: "resolved" },
    });
    assert.equal(result.status, 404);
    assert.equal(result.body.message, "An unexpected server error occurred");
  });

  await t.test("updates status and records an event, but skips unchanged status", async () => {
    statusEvents.length = 0;
    let result = await request(statusUrl, {
      token: adminToken,
      body: { status: "in-progress" },
    });
    assert.equal(result.status, 200);
    assert.equal(result.body.report.status, "in-progress");
    assert.equal(statusEvents.length, 1);
    assert.equal(statusEvents[0].previousStatus, "pending");
    assert.equal(statusEvents[0].newStatus, "in-progress");
    assert.equal(statusEvents[0].changedBy.toString(), admin._id.toString());

    sessionEnded = false;
    result = await request(statusUrl, {
      token: adminToken,
      body: { status: "in-progress" },
    });
    assert.equal(result.status, 200);
    assert.equal(result.body.message, "Report already has this status");
    assert.equal(statusEvents.length, 1);
    assert.equal(sessionEnded, true);
  });

  await t.test("rolls back the report status if event creation fails", async () => {
    failEventWrite = true;
    const result = await request(statusUrl, {
      token: adminToken,
      body: { status: "resolved" },
    });
    failEventWrite = false;

    assert.equal(result.status, 500);
    assert.equal(result.body.message, "An unexpected server error occurred");
    assert.equal(report.status, "in-progress");
    assert.equal(statusEvents.length, 1);
  });
});
