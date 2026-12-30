import httpx

BASE_URL = "https://api.worldbank.org/v2"

INDICATORS = {
    "NY.GDP.MKTP.CD": "GDP (current US$)",
    "SP.POP.TOTL": "Population, total"
}


def fetch_indicator(indicator_code: str):
    url = (
        f"{BASE_URL}/country/IND/"
        f"indicator/{indicator_code}"
    )

    params = {
        "format": "json",
        "per_page": 100
    }

    response = httpx.get(
        url,
        params=params,
        timeout=30
    )

    response.raise_for_status()

    data = response.json()

    if len(data) < 2 or data[1] is None:
        return []

    records = []

    for item in data[1]:
        if item["value"] is None:
            continue

        records.append({
            "country_code": "IND",
            "country_name": "India",
            "indicator_code": indicator_code,
            "indicator_name": INDICATORS[indicator_code],
            "year": int(item["date"]),
            "value": item["value"],
            "unit": (
                "current US$"
                if indicator_code == "NY.GDP.MKTP.CD"
                else "people"
            ),
            "source": "World Bank",
            "source_url": url
        })

    return records


if __name__ == "__main__":

    for code, name in INDICATORS.items():
        records = fetch_indicator(code)

        print(f"\n{name}")
        print(f"Records fetched: {len(records)}")

        for record in records[:3]:
            print(record)
