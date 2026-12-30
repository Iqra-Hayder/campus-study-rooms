/** @jest-environment node */
const assert = require("node:assert/strict");
const http = require("node:http");
const app = require("../api-service/app");

let server;
let base;
let student;
let staff;

async function call(method, path, { token, body, raw } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      "content-type": "application/json",
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: raw ?? (body && JSON.stringify(body)),
  });
  return { status: res.status, body: await res.json() };
}

const login = async (username) =>
  (await call("POST", "/api/v1/auth/login", { body: { username, password: "pass1234" } })).body;

const slot = (startTime, endTime, extra) => ({
  resourceId: "sr-101",
  date: "2099-03-01",
  startTime,
  endTime,
  ...extra,
});

beforeAll(async () => {
  server = http.createServer(app);
  await new Promise((done) => server.listen(0, done));
  base = `http://127.0.0.1:${server.address().port}`;
  student = await login("student1");
  staff = await login("staff1");
});
afterAll(() => server.close());

test("login returns an access token and the user's role", () => {
  assert.ok(student.accessToken);
  assert.equal(student.user.role, "student");
  assert.equal(staff.user.role, "staff");
});

test("login rejects a wrong password with 401", async () => {
  const res = await call("POST", "/api/v1/auth/login", {
    body: { username: "student1", password: "nope" },
  });
  assert.equal(res.status, 401);
});

test("resources are paginated and searchable", async () => {
  const page = await call("GET", "/api/v1/resources?page=2&limit=4");
  assert.equal(page.body.data.length, 4);
  assert.equal(page.body.meta.page, 2);
  assert.equal(page.body.meta.limit, 4);
  assert.equal(page.body.meta.totalPages, Math.ceil(page.body.meta.total / 4));

  const found = await call("GET", "/api/v1/resources?q=library");
  assert.ok(found.body.data.length > 0);
  assert.ok(found.body.data.every((r) => /library/i.test(`${r.name} ${r.building} ${r.description}`)));
});

test("unknown resource is 404", async () => {
  assert.equal((await call("GET", "/api/v1/resources/nope")).status, 404);
});

test("booking needs a student token", async () => {
  assert.equal((await call("POST", "/api/v1/bookings", { body: slot("08:00", "09:00") })).status, 401);
  const res = await call("POST", "/api/v1/bookings", { token: staff.accessToken, body: slot("08:00", "09:00") });
  assert.equal(res.status, 403);
});

test("a tampered token is rejected", async () => {
  const res = await call("GET", "/api/v1/bookings/mine", { token: student.accessToken + "x" });
  assert.equal(res.status, 401);
});

test("overlapping time slot returns 409, a touching one does not", async () => {
  const token = student.accessToken;
  assert.equal((await call("POST", "/api/v1/bookings", { token, body: slot("10:00", "11:00") })).status, 201);

  const clash = await call("POST", "/api/v1/bookings", { token, body: slot("10:30", "11:30") });
  assert.equal(clash.status, 409);
  assert.match(clash.body.message, /overlaps/i);

  assert.equal((await call("POST", "/api/v1/bookings", { token, body: slot("11:00", "12:00") })).status, 201);
});

test("invalid bookings return 422", async () => {
  const token = student.accessToken;
  for (const body of [
    {},
    slot("12:00", "11:00"),
    slot("25:00", "26:00"),
    slot("07:00", "09:00"),
    slot("09:00", "10:00", { date: "2000-01-01" }),
    slot("09:00", "10:00", { date: "2099-02-30" }),
    slot("09:00", "10:00", { resourceId: "nope" }),
  ]) {
    const res = await call("POST", "/api/v1/bookings", { token, body });
    assert.equal(res.status, 422, JSON.stringify(body));
  }
});

test("malformed JSON is 400, not a crash", async () => {
  const res = await call("POST", "/api/v1/auth/login", { raw: "{oops" });
  assert.equal(res.status, 400);
});

test("students see their own bookings", async () => {
  const res = await call("GET", "/api/v1/bookings/mine", { token: student.accessToken });
  assert.equal(res.status, 200);
  assert.ok(res.body.data.every((b) => b.userId === student.user.id));
});

test("staff move status forward only", async () => {
  const created = await call("POST", "/api/v1/bookings", {
    token: student.accessToken,
    body: slot("15:00", "16:00"),
  });
  const path = `/api/v1/bookings/${created.body.data.id}/status`;
  const set = (token, status) => call("PATCH", path, { token, body: { status } });

  assert.equal((await set(student.accessToken, "approved")).status, 403);
  assert.equal((await set(staff.accessToken, "approved")).status, 200);
  assert.equal((await set(staff.accessToken, "pending")).status, 409);
  assert.equal((await set(staff.accessToken, "approved")).status, 409);
  assert.equal((await set(staff.accessToken, "wrong")).status, 422);
  assert.equal((await set(staff.accessToken, "completed")).status, 200);
});

test("only staff can list every booking", async () => {
  assert.equal((await call("GET", "/api/v1/bookings", { token: student.accessToken })).status, 403);
  const res = await call("GET", "/api/v1/bookings", { token: staff.accessToken });
  assert.equal(res.status, 200);
  assert.ok(res.body.data.length > 0);
});

test("the Vercel entry point restores the path the rewrite passes in", async () => {
  const quiet = jest.spyOn(console, "log").mockImplementation(() => {});
  const hosted = http.createServer(require("../api-service/api/index"));
  await new Promise((done) => hosted.listen(0, done));
  const url = `http://127.0.0.1:${hosted.address().port}/api/index?__path=api/v1/resources&limit=2`;

  try {
    const res = await fetch(url);
    expect(res.status).toBe(200);
    expect((await res.json()).data).toHaveLength(2);
  } finally {
    hosted.close();
    quiet.mockRestore();
  }
});
