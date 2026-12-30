// Campus Resource Booking API, variant 2: study rooms and bookings.
const crypto = require("node:crypto");
const { resources, users, bookings } = require("./data");

const STATUSES = ["pending", "approved", "completed"]; // status may only move right
const OPENS = "08:00";
const CLOSES = "20:00";

function secret() {
  if (process.env.API_JWT_SECRET) return process.env.API_JWT_SECRET;
  if (process.env.VERCEL) throw new Error("API_JWT_SECRET is not set");
  return "local-development-only";
}

const sign = (data) => crypto.createHmac("sha256", secret()).update(data).digest("base64url");

function issueToken(user) {
  const claims = { sub: user.id, role: user.role, exp: Date.now() + 8 * 60 * 60 * 1000 };
  const data = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${data}.${sign(data)}`;
}

function verifyToken(header = "") {
  const [data, mac] = header.replace(/^Bearer /, "").split(".");
  if (!data || !mac) return null;
  const expected = Buffer.from(sign(data));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  const claims = JSON.parse(Buffer.from(data, "base64url"));
  return claims.exp > Date.now() ? claims : null;
}

class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

function requireRole(req, role) {
  const claims = verifyToken(req.headers.authorization);
  if (!claims) throw new HttpError(401, "Log in to continue.");
  if (claims.role !== role) throw new HttpError(403, `Only ${role} accounts can do this.`);
  return claims;
}

async function readBody(req) {
  try {
    // Vercel parses the body before the handler runs; plain Node does not.
    if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    let text = "";
    for await (const chunk of req) {
      text += chunk;
      if (text.length > 10_000) throw new HttpError(413, "Request body is too large.");
    }
    return JSON.parse(text || "{}");
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, "Request body must be valid JSON.");
  }
}

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

const isTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value ?? "");

function validateBooking(body) {
  const { resourceId, date, startTime, endTime, purpose = "" } = body ?? {};
  const errors = {};
  const resource = resources.find((r) => r.id === resourceId);

  if (!resource) errors.resourceId = "Choose a study room.";
  else if (!resource.available) errors.resourceId = `${resource.name} is closed for bookings.`;

  if (!isRealDate(date)) errors.date = "Enter a date as YYYY-MM-DD.";
  else if (date < today()) errors.date = "The date cannot be in the past.";

  if (!isTime(startTime) || startTime < OPENS) errors.startTime = `Start at ${OPENS} or later.`;
  if (!isTime(endTime) || endTime > CLOSES) errors.endTime = `End at ${CLOSES} or earlier.`;
  else if (!errors.startTime && endTime <= startTime) errors.endTime = "End time must be after start time.";

  if (typeof purpose !== "string" || purpose.length > 200) errors.purpose = "Keep the purpose under 200 characters.";

  if (Object.keys(errors).length) throw new HttpError(422, Object.values(errors)[0], errors);
  return { resource, date, startTime, endTime, purpose: purpose.trim() };
}

const newestFirst = (list) =>
  [...list].sort((a, b) => `${b.date}${b.startTime}`.localeCompare(`${a.date}${a.startTime}`));

async function route(req) {
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname.replace(/\/$/, "");
  const method = req.method;

  if (method === "POST" && path === "/api/v1/auth/login") {
    const { username, password } = (await readBody(req)) ?? {};
    if (!username || !password) throw new HttpError(422, "Username and password are required.");
    const user = users.find((u) => u.username === username && u.password === password);
    if (!user) throw new HttpError(401, "Wrong username or password.");
    const { password: _hidden, ...safe } = user;
    return [200, { accessToken: issueToken(user), user: safe }];
  }

  if (method === "GET" && path === "/api/v1/resources") {
    const page = Math.max(1, parseInt(url.searchParams.get("page"), 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get("limit"), 10) || 6));
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const matches = resources.filter((r) =>
      `${r.name} ${r.building} ${r.description} ${r.features.join(" ")}`.toLowerCase().includes(q),
    );
    const meta = { page, limit, total: matches.length, totalPages: Math.ceil(matches.length / limit) };
    return [200, { data: matches.slice((page - 1) * limit, page * limit), meta }];
  }

  const one = path.match(/^\/api\/v1\/resources\/([\w-]+)$/);
  if (method === "GET" && one) {
    const resource = resources.find((r) => r.id === one[1]);
    if (!resource) throw new HttpError(404, "Study room not found.");
    return [200, { data: resource }];
  }

  if (method === "POST" && path === "/api/v1/bookings") {
    const claims = requireRole(req, "student");
    const { resource, date, startTime, endTime, purpose } = validateBooking(await readBody(req));
    const clash = bookings.find(
      (b) => b.resourceId === resource.id && b.date === date && startTime < b.endTime && endTime > b.startTime,
    );
    if (clash) {
      throw new HttpError(
        409,
        `Time slot overlaps: ${resource.name} is already booked from ${clash.startTime} to ${clash.endTime} on ${date}.`,
      );
    }
    const booking = {
      id: crypto.randomUUID(),
      userId: claims.sub,
      resourceId: resource.id,
      resourceName: resource.name,
      date,
      startTime,
      endTime,
      purpose,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    bookings.push(booking);
    return [201, { data: booking }];
  }

  if (method === "GET" && path === "/api/v1/bookings/mine") {
    const claims = requireRole(req, "student");
    return [200, { data: newestFirst(bookings.filter((b) => b.userId === claims.sub)) }];
  }

  // Not in the exam table: the staff page needs a list to act on.
  if (method === "GET" && path === "/api/v1/bookings") {
    requireRole(req, "staff");
    const data = newestFirst(bookings).map((b) => ({
      ...b,
      userName: users.find((u) => u.id === b.userId)?.name ?? b.userId,
    }));
    return [200, { data }];
  }

  const status = path.match(/^\/api\/v1\/bookings\/([\w-]+)\/status$/);
  if (method === "PATCH" && status) {
    requireRole(req, "staff");
    const next = (await readBody(req))?.status;
    if (!STATUSES.includes(next)) throw new HttpError(422, `Status must be one of: ${STATUSES.join(", ")}.`);
    const booking = bookings.find((b) => b.id === status[1]);
    if (!booking) throw new HttpError(404, "Booking not found.");
    if (STATUSES.indexOf(next) <= STATUSES.indexOf(booking.status)) {
      throw new HttpError(409, `Status can only move forward. This booking is already ${booking.status}.`);
    }
    booking.status = next;
    return [200, { data: booking }];
  }

  throw new HttpError(404, "No such endpoint.");
}

module.exports = async function app(req, res) {
  let status;
  let body;
  try {
    [status, body] = await route(req);
  } catch (error) {
    status = error.status ?? 500;
    body = { message: error.status ? error.message : "Something went wrong.", errors: error.errors };
    if (!error.status) console.error(error);
  }
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};
