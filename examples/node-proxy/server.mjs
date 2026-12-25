// Minimal zero-dependency proxy for Node.js 18+.
// Keeps the AstralynLabs API key on the server.
//
//   ASTRALYNLABS_API_KEY=... node server.mjs
//
// Then, from your frontend:
//   GET /api/panchang?date=2026-12-25&latitude=18.5204&longitude=73.8567&timezone=Asia/Kolkata&place=Pune
//
// Upstream endpoint, verified in https://api.astralynlabs.com/openapi.json:
//   GET /api/v1/astronomy/panchang
// Required query: date, latitude, longitude, timezone
// Optional query: elevation, ayanamsa, place
// Auth header sent upstream: X-API-Key

import http from "node:http";

const PORT = Number(process.env.PORT || 8787);
const UPSTREAM = "https://api.astralynlabs.com/api/v1/astronomy/panchang";
const API_KEY = process.env.ASTRALYNLABS_API_KEY;

const ALLOWED = new Set([
  "date",
  "latitude",
  "longitude",
  "timezone",
  "elevation",
  "ayanamsa",
  "place",
]);
const REQUIRED = ["date", "latitude", "longitude", "timezone"];

function send(res, status, body, extraHeaders = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(payload);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && url.pathname === "/health") {
    send(res, 200, { ok: true });
    return;
  }

  if (req.method !== "GET" || url.pathname !== "/api/panchang") {
    send(res, 404, { error: { code: "not_found", message: "Use GET /api/panchang" } });
    return;
  }

  if (!API_KEY) {
    send(res, 500, {
      error: {
        code: "missing_server_key",
        message: "Set ASTRALYNLABS_API_KEY in the server environment.",
      },
    });
    return;
  }

  const missing = REQUIRED.filter((name) => !url.searchParams.get(name));
  if (missing.length) {
    send(res, 400, {
      error: {
        code: "invalid_request",
        message: `Missing required query parameter(s): ${missing.join(", ")}`,
      },
    });
    return;
  }

  const upstream = new URL(UPSTREAM);
  for (const [name, value] of url.searchParams) {
    if (ALLOWED.has(name)) upstream.searchParams.set(name, value);
  }

  try {
    const upstreamRes = await fetch(upstream, {
      headers: {
        "X-API-Key": API_KEY,
        Accept: "application/json",
      },
    });
    const text = await upstreamRes.text();
    res.writeHead(upstreamRes.status, {
      "Content-Type": upstreamRes.headers.get("content-type") || "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(text);
  } catch (err) {
    send(res, 502, {
      error: {
        code: "upstream_unreachable",
        message: err instanceof Error ? err.message : "Upstream request failed.",
      },
    });
  }
});

server.listen(PORT, () => {
  console.log(`Panchang proxy listening on http://localhost:${PORT}/api/panchang`);
});
