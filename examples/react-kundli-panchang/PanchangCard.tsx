import { useEffect, useState } from "react";

/**
 * PanchangCard
 *
 * Renders the daily Panchang returned by your own backend proxy.
 * The browser never sees the AstralynLabs API key.
 *
 * The proxy (see examples/node-proxy/server.mjs) forwards the query to the
 * verified endpoint:
 *   GET https://api.astralynlabs.com/api/v1/astronomy/panchang
 * Required query parameters: date, latitude, longitude, timezone
 * Optional query parameters: elevation, ayanamsa, place
 *
 * Successful responses are shaped as { data, meta }.
 */

export type PanchangQuery = {
  date: string;
  latitude: number;
  longitude: number;
  timezone: string;
  place?: string;
  ayanamsa?: "LAHIRI" | "RAMAN" | "KRISHNAMURTI" | "FAGAN_BRADLEY";
};

type Limb = {
  index: number;
  name: string;
  ends_at: string;
};

type PanchangData = {
  date: string;
  timezone: string;
  place: string | null;
  latitude: number;
  longitude: number;
  elevation: number;
  vara: { index: number; name: string };
  tithi: Limb;
  paksha: string;
  paksha_tithi: number;
  nakshatra: Limb;
  yoga: Limb;
  karana: Limb;
  times: {
    sunrise: string;
    sunset: string;
    moonrise?: string | null;
    moonset?: string | null;
  };
  positions: {
    sun_longitude: number;
    moon_longitude: number;
  };
};

type PanchangResponse = {
  data: PanchangData;
  meta: {
    request_id: string;
    ayanamsa: string;
    day_rule: string;
    ephemeris: string;
  };
};

type ErrorResponse = {
  error?: { code?: string; message?: string };
};

export type PanchangCardProps = PanchangQuery & {
  /** Backend route that attaches X-API-Key server-side. Defaults to /api/panchang. */
  proxyUrl?: string;
};

function formatInstant(iso: string | null | undefined, timeZone: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    day: "2-digit",
    month: "short",
  }).format(d);
}

export function PanchangCard({
  date,
  latitude,
  longitude,
  timezone,
  place,
  ayanamsa,
  proxyUrl = "/api/panchang",
}: PanchangCardProps) {
  const [payload, setPayload] = useState<PanchangResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      date,
      latitude: String(latitude),
      longitude: String(longitude),
      timezone,
    });
    if (place) params.set("place", place);
    if (ayanamsa) params.set("ayanamsa", ayanamsa);

    setLoading(true);
    setError(null);

    fetch(`${proxyUrl}?${params.toString()}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (res) => {
        const body = (await res.json().catch(() => null)) as
          | (PanchangResponse & ErrorResponse)
          | null;
        if (!res.ok) {
          const message = body?.error?.message ?? `Request failed with HTTP ${res.status}`;
          throw new Error(message);
        }
        if (!body?.data) throw new Error("Unexpected response shape.");
        setPayload(body);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setPayload(null);
        setError(err instanceof Error ? err.message : "Request failed.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [date, latitude, longitude, timezone, place, ayanamsa, proxyUrl]);

  if (loading) return <p role="status">Loading Panchang…</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!payload) return null;

  const { data, meta } = payload;
  const tz = data.timezone || timezone;
  const rows: Array<[string, string, string?]> = [
    ["Vara", data.vara.name],
    ["Tithi", data.tithi.name, `${data.paksha} · ends ${formatInstant(data.tithi.ends_at, tz)}`],
    ["Nakshatra", data.nakshatra.name, `Ends ${formatInstant(data.nakshatra.ends_at, tz)}`],
    ["Yoga", data.yoga.name, `Ends ${formatInstant(data.yoga.ends_at, tz)}`],
    ["Karana", data.karana.name, `Ends ${formatInstant(data.karana.ends_at, tz)}`],
    ["Sunrise", formatInstant(data.times.sunrise, tz)],
    ["Sunset", formatInstant(data.times.sunset, tz)],
    ["Moonrise", formatInstant(data.times.moonrise, tz)],
    ["Moonset", formatInstant(data.times.moonset, tz)],
  ];

  return (
    <article
      style={{
        maxWidth: 420,
        border: "1px solid #e6dccb",
        borderRadius: 16,
        padding: 16,
        background: "#fffdf8",
        color: "#1f1a14",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <header>
        <h2 style={{ margin: 0, fontSize: "1.15rem" }}>
          {data.place || place || "Panchang"} · {data.date}
        </h2>
        <p style={{ margin: "4px 0 12px", color: "#6d6256", fontSize: "0.85rem" }}>
          {meta.ayanamsa} · {meta.day_rule}
        </p>
      </header>
      <dl style={{ display: "grid", gridTemplateColumns: "7.5rem 1fr", gap: "8px 12px", margin: 0 }}>
        {rows.map(([label, value, detail]) => (
          <div key={label} style={{ display: "contents" }}>
            <dt style={{ color: "#6d6256" }}>{label}</dt>
            <dd style={{ margin: 0 }}>
              <strong>{value}</strong>
              {detail ? <div style={{ color: "#6d6256", fontSize: "0.82rem" }}>{detail}</div> : null}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

/** Example usage. Coordinates are Pune. */
export function PunePanchangExample() {
  return (
    <PanchangCard
      date="2026-12-25"
      latitude={18.5204}
      longitude={73.8567}
      timezone="Asia/Kolkata"
      place="Pune"
    />
  );
}

export default PanchangCard;
