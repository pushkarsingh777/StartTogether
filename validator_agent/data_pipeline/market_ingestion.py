import os
from pathlib import Path

from dotenv import load_dotenv
from supabase import create_client

from data_pipeline.world_bank import (
    INDICATORS,
    fetch_indicator
)

# Load environment variables from backend/.env
env_path = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(env_path)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Supabase credentials missing in .env")

# Initialize Supabase client
supabase = create_client(
    SUPABASE_URL,
    SUPABASE_KEY
)


def ingest_market_data():

    total_records = 0

    for indicator_code, indicator_name in INDICATORS.items():

        print(f"\nFetching: {indicator_name}")

        records = fetch_indicator(indicator_code)

        if not records:
            print("No records found.")
            continue

        # Insert new records or update existing records
        result = (
            supabase
            .table("market_indicators")
            .upsert(
                records,
                on_conflict=(
                    "country_code,indicator_code,year,source"
                )
            )
            .execute()
        )

        count = len(result.data or [])

        total_records += count

        print(f"Successfully processed: {count} records")

    print("\n----------------------------")
    print("MARKET DATA INGESTION DONE")
    print(f"Total records processed: {total_records}")
    print("----------------------------")


if __name__ == "__main__":
    ingest_market_data()
