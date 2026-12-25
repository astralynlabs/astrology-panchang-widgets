#!/usr/bin/env python3
"""Quickstart: daily Panchang and Vedic birth chart (Kundli) from the AstralynLabs API.

Endpoints verified against the public OpenAPI 3.1 spec
(https://api.astralynlabs.com/openapi.json):

  GET  /api/v1/astronomy/panchang
       query: date, latitude, longitude, timezone (required);
              elevation, ayanamsa, place (optional)
  POST /api/v1/astrology/birth-chart
       JSON body: date, time, timezone, latitude, longitude (required);
                  ayanamsa, fold (optional)

Authentication: X-API-Key header.
The key is read from the ASTRALYNLABS_API_KEY environment variable.
Never commit a real key.

    export ASTRALYNLABS_API_KEY="YOUR_ASTRALYNLABS_API_KEY"
    pip install requests
    python panchang_and_kundli.py
"""

from __future__ import annotations

import os
import sys

import requests

BASE_URL = "https://api.astralynlabs.com"
PANCHANG_PATH = "/api/v1/astronomy/panchang"
BIRTH_CHART_PATH = "/api/v1/astrology/birth-chart"
TIMEOUT_SECONDS = 30


def api_key() -> str:
    key = os.environ.get("ASTRALYNLABS_API_KEY", "").strip()
    if not key or key == "YOUR_ASTRALYNLABS_API_KEY":
        sys.exit(
            "Set ASTRALYNLABS_API_KEY to your project key. "
            "The Free plan includes 10,000 calls/month across all APIs, no card required. "
            "Developer teams are onboarded by invitation: https://astralynlabs.com/signup"
        )
    return key


def request(method: str, path: str, **kwargs) -> dict:
    response = requests.request(
        method,
        BASE_URL + path,
        headers={"X-API-Key": api_key(), "Accept": "application/json"},
        timeout=TIMEOUT_SECONDS,
        **kwargs,
    )
    try:
        payload = response.json()
    except ValueError:
        response.raise_for_status()
        raise SystemExit(f"Non-JSON response from {path} (HTTP {response.status_code})")

    if not response.ok:
        error = payload.get("error") if isinstance(payload, dict) else None
        if isinstance(error, dict):
            raise SystemExit(
                f"{path} failed (HTTP {response.status_code}): "
                f"{error.get('code')}: {error.get('message')}"
            )
        raise SystemExit(f"{path} failed (HTTP {response.status_code}): {payload}")
    return payload


def daily_panchang() -> dict:
    """Pune, 25 December 2026."""
    return request(
        "GET",
        PANCHANG_PATH,
        params={
            "date": "2026-12-25",
            "latitude": 18.5204,
            "longitude": 73.8567,
            "timezone": "Asia/Kolkata",
            "place": "Pune",
        },
    )


def birth_chart() -> dict:
    """Sample birth moment from the public OpenAPI examples (1990-01-15 10:30, Asia/Kolkata)."""
    return request(
        "POST",
        BIRTH_CHART_PATH,
        json={
            "date": "1990-01-15",
            "time": "10:30:00",
            "timezone": "Asia/Kolkata",
            "latitude": 18.5204,
            "longitude": 73.8567,
            "ayanamsa": "LAHIRI",
        },
    )


def print_panchang(payload: dict) -> None:
    data = payload["data"]
    meta = payload["meta"]
    times = data["times"]
    print(f"Panchang for {data.get('place') or 'location'} on {data['date']} ({data['timezone']})")
    print(f"  Vara:      {data['vara']['name']}")
    print(f"  Tithi:     {data['tithi']['name']} ({data['paksha']} {data['paksha_tithi']}), ends {data['tithi']['ends_at']}")
    print(f"  Nakshatra: {data['nakshatra']['name']}, ends {data['nakshatra']['ends_at']}")
    print(f"  Yoga:      {data['yoga']['name']}, ends {data['yoga']['ends_at']}")
    print(f"  Karana:    {data['karana']['name']}, ends {data['karana']['ends_at']}")
    print(f"  Sunrise:   {times['sunrise']}")
    print(f"  Sunset:    {times['sunset']}")
    print(f"  Moonrise:  {times.get('moonrise')}")
    print(f"  Moonset:   {times.get('moonset')}")
    print(f"  Ayanamsa:  {meta['ayanamsa']} · day rule: {meta['day_rule']} · request {meta['request_id']}")


def print_birth_chart(payload: dict) -> None:
    data = payload["data"]
    asc = data["ascendant"]
    print()
    print("Birth chart (Kundli)")
    print(
        f"  Lagna: {asc['rashi']['name']} ({asc['rashi']['equivalent']}), "
        f"nakshatra {asc['nakshatra']['name']} pada {asc['nakshatra']['pada']}"
    )
    print(f"  {'Graha':<10} {'Rashi':<14} {'Nakshatra':<18} {'Pada':<5} {'House':<6} Retrograde")
    for graha in data["grahas"]:
        print(
            f"  {graha['name']:<10} {graha['rashi']['name']:<14} "
            f"{graha['nakshatra']['name']:<18} {graha['nakshatra']['pada']:<5} "
            f"{graha['house']:<6} {graha['retrograde']}"
        )
    calc = data["calculation"]
    print(
        f"  House system: {calc['house_system']} · node model: {calc['node_model']} · "
        f"ephemeris: {calc['ephemeris']}"
    )


def main() -> None:
    print_panchang(daily_panchang())
    print_birth_chart(birth_chart())


if __name__ == "__main__":
    main()
