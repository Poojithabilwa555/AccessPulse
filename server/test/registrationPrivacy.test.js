const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const http = require("node:http");
const express = require("express");

const User = require("../models/User");
const authRoutes = require("../routes/authRoutes");

const originalCreate = User.create;
const originalFindOne = User.findOne;
const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use((error, req, res, next) => {
  res.status(error.status || 500).json({
    success: false,
    message: "An unexpected server error occurred",
  });
});

const server = http.createServer(app);
const users = new Map();
let findOneCalls = 0;

async function request(body) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  User.create = originalCreate;
  User.findOne = originalFindOne;
});

test("registration responses do not disclose duplicate email addresses", async () => {
  users.clear();
  findOneCalls = 0;
  User.findOne = (...args) => {
    findOneCalls += 1;
    return originalFindOne(...args);
  };
  User.create = async (data) => {
    if (users.has(data.email)) {
      const error = new Error("duplicate key");
      error.code = 11000;
      throw error;
    }

    users.set(data.email, data);
    return data;
  };

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const details = {
    name: "Reporter One",
    email: "reporter@example.com",
    password: "a-secure-test-password",
  };
  const first = await request(details);
  const duplicate = await request({ ...details, name: "Different Name" });

  assert.equal(first.status, 202);
  assert.equal(duplicate.status, 202);
  assert.deepEqual(first.body, duplicate.body);
  assert.deepEqual(first.body, {
    success: true,
    message: "If an account can be created, you can now sign in.",
  });
  assert.equal(Object.hasOwn(first.body, "token"), false);
  assert.equal(Object.hasOwn(first.body, "user"), false);
  assert.notEqual(users.get(details.email).password, details.password);
  assert.equal(findOneCalls, 0);
});
