# Astrology & Panchang Widgets

Standalone sample widgets and quickstarts for the [AstralynLabs](https://astralynlabs.com) Vedic astrology and Panchang API.

These examples call the public API documented at [astralynlabs.com/docs](https://astralynlabs.com/docs). They are written only against the public [OpenAPI 3.1 specification](https://api.astralynlabs.com/openapi.json).

## What you can build

- Show today's tithi, nakshatra, yoga, karana, vara, sunrise and sunset for a city.
- Compute a sidereal Vedic birth chart (Kundli): lagna, grahas, rashis, nakshatras, padas and whole-sign bhavas.

## Endpoints used

Base URL: `https://api.astralynlabs.com`

| Example | Method | Path |
| --- | --- | --- |
| Daily Panchang widget, React card, Node proxy, Python quickstart | `GET` | `/api/v1/astronomy/panchang` |
| Python quickstart | `POST` | `/api/v1/astrology/birth-chart` |

Authentication is a project API key in the `X-API-Key` header. Successful responses are `{ data, meta }`. Errors are `{ error, meta }`, where `error` has a stable `code` and a `message`.

### `GET /api/v1/astronomy/panchang`

| Query | Required | Notes |
| --- | --- | --- |
| `date` | yes | Civil date, `YYYY-MM-DD` |
| `latitude` | yes | Degrees north, -90 to 90 |
| `longitude` | yes | Degrees east, -180 to 180 |
| `timezone` | yes | IANA name, e.g. `Asia/Kolkata` |
| `elevation` | no | Metres above sea level |
| `ayanamsa` | no | `LAHIRI` (default), `FAGAN_BRADLEY`, `RAMAN` or `KRISHNAMURTI` |
| `place` | no | Label echoed back; not used in the calculation |

The limb in force at local sunrise governs the Vedic day (`day_rule: sunrise-prevailing`). That convention is stated in `meta`.

### `POST /api/v1/astrology/birth-chart`

JSON body:

| Field | Required | Notes |
| --- | --- | --- |
| `date` | yes | Birth date in the birth timezone, `YYYY-MM-DD` |
| `time` | yes | Local civil time, `HH:MM` or `HH:MM:SS` |
| `timezone` | yes | IANA timezone of the birth place |
| `latitude` | yes | Degrees north |
| `longitude` | yes | Degrees east |
| `ayanamsa` | no | `LAHIRI` (default), `RAMAN`, `KRISHNAMURTI` or `FAGAN_BRADLEY` |
| `fold` | no | `0` or `1`, for an ambiguous local time when clocks go back |

Birth data is sent in the body, not the query string.

## Access

The Free plan includes 10,000 calls/month across all APIs, with no card required. Developer teams are onboarded by invitation: [request access](https://astralynlabs.com/signup).

Try requests in the [playground](https://astralynlabs.com/playground).

## Examples

### HTML Panchang widget

`examples/html-panchang-widget/index.html` is a zero-dependency, responsive page. It has a city selector (Pune, Mumbai, Delhi, Bengaluru, New York), a date picker, and an API key field for local testing.

```bash
cd examples/html-panchang-widget
python3 -m http.server 8000
```

Open http://localhost:8000 and enter a key. The page calls `GET /api/v1/astronomy/panchang` directly.

### Node proxy

`examples/node-proxy/server.mjs` is a zero-dependency Node.js 18+ server. It reads the key from `process.env.ASTRALYNLABS_API_KEY` and attaches `X-API-Key` on the server.

```bash
cd examples/node-proxy
ASTRALYNLABS_API_KEY="YOUR_ASTRALYNLABS_API_KEY" node server.mjs
```

```bash
curl -G "http://localhost:8787/api/panchang" \
  --data-urlencode "date=2026-12-25" \
  --data-urlencode "latitude=18.5204" \
  --data-urlencode "longitude=73.8567" \
  --data-urlencode "timezone=Asia/Kolkata" \
  --data-urlencode "place=Pune"
```

The proxy forwards only the documented query parameters: `date`, `latitude`, `longitude`, `timezone`, `elevation`, `ayanamsa`, `place`.

### React Panchang card

`examples/react-kundli-panchang/PanchangCard.tsx` is a TypeScript React component. It calls your backend proxy at `/api/panchang` (override with `proxyUrl`), so the API key stays on the server.

```tsx
import { PanchangCard } from "./PanchangCard";

export function Page() {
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
```

Point `/api/panchang` at the Node proxy, for example with a rewrite in your app server.

### Python quickstart

`examples/python-quickstart/panchang_and_kundli.py` calls the Panchang endpoint and the birth chart endpoint.

```bash
cd examples/python-quickstart
pip install requests
export ASTRALYNLABS_API_KEY="YOUR_ASTRALYNLABS_API_KEY"
python panchang_and_kundli.py
```

## Security

Do not put an API key in browser code, a mobile app bundle, or a public repository. The HTML widget accepts a key only so you can try the API locally. In production, proxy `X-API-Key` through your own backend, as `examples/node-proxy/server.mjs` does, and have the browser call that backend.

Never commit a real key. Use `YOUR_ASTRALYNLABS_API_KEY` in docs and `ASTRALYNLABS_API_KEY` in the environment.

## Suggested GitHub topics

`vedic-astrology` `panchang` `kundli` `astrology-api` `hindu-calendar` `jyotish` `rest-api` `widgets`

## Links

- API: [https://astralynlabs.com](https://astralynlabs.com)
- Docs: [https://astralynlabs.com/docs](https://astralynlabs.com/docs)
- Playground: [https://astralynlabs.com/playground](https://astralynlabs.com/playground)
- OpenAPI spec: [https://api.astralynlabs.com/openapi.json](https://api.astralynlabs.com/openapi.json)
- Postman collection and spec mirror: [github.com/astralynlabs/openapi](https://github.com/astralynlabs/openapi)

## License

[MIT](LICENSE) © 2026 AstralynLabs
