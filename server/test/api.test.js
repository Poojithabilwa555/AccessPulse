const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const http = require("node:http");
const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-only-secret-that-is-never-used-outside-tests";

const User = require("../models/User");
const Report = require("../models/Report");
const StatusEvent = require("../models/StatusEvent");
const authRoutes = require("../routes/authRoutes");
const reportRoutes = require("../routes/reportRoutes");
const { generateToken } = require("../utils/jwt");

const originalMethods = {
  userFindOne: User.findOne,
  userFindById: User.findById,
  userCreate: User.create,
  reportFind: Report.find,
  reportFindById: Report.findById,
  reportCreate: Report.create,
  statusEventCreate: StatusEvent.create,
  startSession: mongoose.startSession,
};

const server = http.createServer(
  express()
    .use(express.json())
    .use("/api/auth", authRoutes)
    .use("/api/reports", reportRoutes)
    .use((error, req, res, next) => {
      res.status(error.status || 500).json({
        success: false,
        message: "An unexpected server error occurred",
      });
    }),
);

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  User.findOne = originalMethods.userFindOne;
  User.findById = originalMethods.userFindById;
  User.create = originalMethods.userCreate;
  Report.find = originalMethods.reportFind;
  Report.findById = originalMethods.reportFindById;
  Report.create = originalMethods.reportCreate;
  StatusEvent.create = originalMethods.statusEventCreate;
  mongoose.startSession = originalMethods.startSession;
});

function makeThenable(getValue) {
  const query = {
    select() {
      return this;
    },
    populate() {
      return this;
    },
    sort() {
      return this;
    },
    session() {
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve().then(getValue).then(resolve, reject);
    },
  };
  return query;
}

function makeUser({ name, email, role = "user", password }) {
  return {
    _id: new mongoose.Types.ObjectId(),
    name,
    email,
    role,
    password,
  };
}

function makeReport({ title, reportedBy }) {
  const report = {
    _id: new mongoose.Types.ObjectId(),
    title,
    description: "A detailed description of the access issue.",
    category: "accessibility",
    status: "pending",
    location: {},
    reportedBy,
    createdAt: new Date(),
    updatedAt: new Date(),
    async save() {
      this.updatedAt = new Date();
      reports.set(this._id.toString(), this);
      return this;
    },
  };
  reports.set(report._id.toString(), report);
  return report;
}

const users = new Map();
const reports = new Map();
const statusEvents = [];

function installModelMocks() {
  User.findOne = (filter) =>
    makeThenable(() => [...users.values()].find((user) => user.email === filter.email) || null);
  User.findById = async (id) => users.get(id.toString()) || null;
  User.create = async (fields) => {
    if ([...users.values()].some((user) => user.email === fields.email)) {
      const error = new Error("duplicate key");
      error.code = 11000;
      throw error;
    }

    const user = makeUser(fields);
    users.set(user._id.toString(), user);
    return user;
  };
  Report.create = async (fields) => makeReport(fields);
  Report.find = (filter) =>
    makeThenable(() => {
      const allReports = [...reports.values()];
      return Object.keys(filter).length
        ? allReports.filter((report) => report.reportedBy.toString() === filter.reportedBy.toString())
        : allReports;
    });
  Report.findById = (id) => makeThenable(() => reports.get(id.toString()) || null);
  StatusEvent.create = async (events) => {
    statusEvents.push(...events);
    return events;
  };
  mongoose.startSession = async () => ({
    async withTransaction(callback) {
      return callback();
    },
    async endSession() {},
  });
}

async function request(path, { method = "GET", token, body } = {}) {
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, body: await response.json() };
}

test("Mongoose schemas define required fields, references, enums, and indexes", () => {
  const UserSchema = User.schema;
  const ReportSchema = Report.schema;
  const StatusEventSchema = StatusEvent.schema;

  assert.equal(UserSchema.path("name").isRequired, true);
  assert.equal(UserSchema.path("email").isRequired, true);
  assert.equal(UserSchema.path("password").isRequired, true);
  assert.equal(UserSchema.path("password").options.select, false);
  assert.deepEqual(UserSchema.path("role").enumValues, ["user", "admin"]);

  assert.equal(ReportSchema.path("reportedBy").options.ref, "User");
  assert.equal(ReportSchema.path("reportedBy").isRequired, true);
  assert.deepEqual(ReportSchema.path("status").enumValues, [
    "pending",
    "in-progress",
    "resolved",
    "rejected",
  ]);
  assert.ok(ReportSchema.indexes().some(([index]) => index.reportedBy === 1));
  assert.ok(ReportSchema.indexes().some(([index]) => index.status === 1 && index.createdAt === -1));

  assert.equal(StatusEventSchema.path("report").options.ref, "Report");
  assert.equal(StatusEventSchema.path("changedBy").options.ref, "User");
  assert.equal(StatusEventSchema.path("newStatus").isRequired, true);
  assert.ok(StatusEventSchema.indexes().some(([index]) => index.report === 1 && index.createdAt === -1));
});

test("auth and report API enforce validation, identity, ownership, and admin status history", async () => {
  users.clear();
  reports.clear();
  statusEvents.length = 0;
  installModelMocks();

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const invalidRegistration = await request("/api/auth/register", {
    method: "POST",
    body: { name: "A", email: "not-an-email", password: "short" },
  });
  assert.equal(invalidRegistration.status, 400);

  const registration = await request("/api/auth/register", {
    method: "POST",
    body: { name: "Reporter One", email: "REPORTER@example.com", password: "password-123" },
  });
  assert.equal(registration.status, 202);
  assert.deepEqual(registration.body, {
    success: true,
    message: "If an account can be created, you can now sign in.",
  });
  assert.equal(Object.hasOwn(registration.body, "password"), false);
  assert.equal(Object.hasOwn(registration.body, "token"), false);
  const reporter = [...users.values()].find((user) => user.email === "reporter@example.com");
  const reporterId = reporter._id.toString();
  const reporterToken = generateToken(reporter);

  const duplicate = await request("/api/auth/register", {
    method: "POST",
    body: { name: "Reporter One", email: "reporter@example.com", password: "password-123" },
  });
  assert.equal(duplicate.status, 202);
  assert.deepEqual(duplicate.body, registration.body);

  const login = await request("/api/auth/login", {
    method: "POST",
    body: { email: "reporter@example.com", password: "password-123" },
  });
  assert.equal(login.status, 200);
  assert.ok(login.body.token);
  assert.notEqual(users.get(reporterId).password, "password-123");

  const badLogin = await request("/api/auth/login", {
    method: "POST",
    body: { email: "reporter@example.com", password: "wrong-password" },
  });
  assert.equal(badLogin.status, 401);

  const currentUser = await request("/api/auth/me", { token: reporterToken });
  assert.equal(currentUser.status, 200);
  assert.equal(currentUser.body.user.id, reporterId);
  assert.equal((await request("/api/auth/me")).status, 401);
  const expiredToken = jwt.sign(
    { userId: reporterId },
    process.env.JWT_SECRET,
    { expiresIn: -1 },
  );
  assert.equal((await request("/api/auth/me", { token: expiredToken })).status, 401);

  const forgedAdminToken = generateToken({ _id: reporter._id, role: "admin" });
  assert.equal((await request("/api/auth/admin", { token: forgedAdminToken })).status, 403);

  const otherUser = makeUser({ name: "Other User", email: "other@example.com" });
  users.set(otherUser._id.toString(), otherUser);
  const otherToken = generateToken(otherUser);
  const adminUser = makeUser({ name: "Admin User", email: "admin@example.com", role: "admin" });
  users.set(adminUser._id.toString(), adminUser);
  const adminToken = generateToken(adminUser);

  const created = await request("/api/reports", {
    method: "POST",
    token: reporterToken,
    body: {
      title: "Blocked access ramp",
      description: "The public entrance ramp is blocked by construction.",
      category: "accessibility",
    },
  });
  assert.equal(created.status, 201);
  const reportId = created.body.report._id;

  const invalidReport = await request("/api/reports", {
    method: "POST",
    token: reporterToken,
    body: { title: "x", description: "tiny", category: "unknown" },
  });
  assert.equal(invalidReport.status, 400);

  const ownerList = await request("/api/reports", { token: reporterToken });
  assert.equal(ownerList.status, 200);
  assert.equal(ownerList.body.count, 1);
  assert.equal((await request("/api/reports", { token: adminToken })).body.count, 1);

  assert.equal((await request(`/api/reports/${reportId}`, { token: reporterToken })).status, 200);
  assert.equal((await request(`/api/reports/${reportId}`, { token: otherToken })).status, 403);
  assert.equal((await request("/api/reports/not-a-valid-id", { token: reporterToken })).status, 400);

  const forbiddenEdit = await request(`/api/reports/${reportId}`, {
    method: "PUT",
    token: otherToken,
    body: { title: "Changed by another user" },
  });
  assert.equal(forbiddenEdit.status, 403);

  const edited = await request(`/api/reports/${reportId}`, {
    method: "PUT",
    token: reporterToken,
    body: { title: "Updated access ramp report" },
  });
  assert.equal(edited.status, 200);
  assert.equal(edited.body.report.title, "Updated access ramp report");

  const regularStatusUpdate = await request(`/api/reports/${reportId}/status`, {
    method: "PATCH",
    token: reporterToken,
    body: { status: "resolved" },
  });
  assert.equal(regularStatusUpdate.status, 403);
  assert.equal(
    (await request(`/api/reports/${reportId}/status`, { method: "PATCH", body: { status: "resolved" } })).status,
    401,
  );

  const invalidStatus = await request(`/api/reports/${reportId}/status`, {
    method: "PATCH",
    token: adminToken,
    body: { status: "unknown" },
  });
  assert.equal(invalidStatus.status, 400);

  const changedStatus = await request(`/api/reports/${reportId}/status`, {
    method: "PATCH",
    token: adminToken,
    body: { status: "resolved" },
  });
  assert.equal(changedStatus.status, 200);
  assert.equal(changedStatus.body.report.status, "resolved");
  assert.equal(statusEvents.length, 1);
  assert.equal(statusEvents[0].previousStatus, "pending");
  assert.equal(statusEvents[0].newStatus, "resolved");
  assert.equal(statusEvents[0].changedBy.toString(), adminUser._id.toString());

  const unchangedStatus = await request(`/api/reports/${reportId}/status`, {
    method: "PATCH",
    token: adminToken,
    body: { status: "resolved" },
  });
  assert.equal(unchangedStatus.status, 200);
  assert.equal(statusEvents.length, 1);
});
