
import os
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv
from supabase import create_client


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
SOURCE_URL = os.getenv("UDYAM_SOURCE_URL") or None

DATA_PATH = Path("data/raw/udyam_district.csv")
TABLE_NAME = "udyam_district_statistics"

BATCH_SIZE = 200


# --------------------------------------------------
# 1. CONNECT TO SUPABASE
# --------------------------------------------------

def get_supabase_client():

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise ValueError("Supabase credentials missing in .env")

    return create_client(SUPABASE_URL, SUPABASE_KEY)


# --------------------------------------------------
# 2. EXTRACT DATA
# --------------------------------------------------

def extract_data():

    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Dataset not found: {DATA_PATH}")

    df = pd.read_csv(DATA_PATH)

    print(f"Extracted records: {len(df)}")

    return df


# --------------------------------------------------
# 3. VALIDATE DATA
# --------------------------------------------------

def validate_data(df):

    required_columns = [
        "state_name",
        "state_id",
        "district_name",
        "lg_dt_code",
        "medium",
        "micro",
        "small",
        "total",
    ]

    missing_columns = set(required_columns) - set(df.columns)

    if missing_columns:
        raise ValueError(f"Missing columns: {missing_columns}")

    if df[required_columns].isnull().any().any():
        raise ValueError("Dataset contains missing values")

    if (df[["micro", "small", "medium", "total"]] < 0).any().any():
        raise ValueError("Negative enterprise counts found")

    calculated_total = df["micro"] + df["small"] + df["medium"]

    if not df["total"].equals(calculated_total):
        raise ValueError("Enterprise total mismatch")

    normalized = (
        df["district_name"].astype(str).str.strip().str.upper()
    )

    if df.assign(district_normalized=normalized).duplicated(
        subset=["state_id", "district_normalized"]
    ).any():
        raise ValueError("Duplicate state-district combinations found")

    print("Data validation passed")


# --------------------------------------------------
# 4. TRANSFORM DATA
# --------------------------------------------------

def transform_data(df):

    records = []

    for row in df.to_dict(orient="records"):

        records.append({
            "state_name": str(row["state_name"]).strip().upper(),
            "state_id": int(row["state_id"]),

            "district_name": str(row["district_name"]).strip(),
            "district_code": int(row["lg_dt_code"]),

            "micro": int(row["micro"]),
            "small": int(row["small"]),
            "medium": int(row["medium"]),
            "total": int(row["total"]),

            "source_name": "Udyam",
            "source_url": SOURCE_URL,

            # Populate once the dataset's reference date
            # has been verified from its original source.
            "dataset_date": None,
        })

    print(f"Transformed records: {len(records)}")

    return records


# --------------------------------------------------
# 5. LOAD DATA USING UPSERT
# --------------------------------------------------

def load_data(supabase, records):

    uploaded = 0

    for start in range(0, len(records), BATCH_SIZE):

        batch = records[start:start + BATCH_SIZE]

        response = (
            supabase.table(TABLE_NAME)
            .upsert(
                batch,
                on_conflict="state_id,district_name_normalized"
            )
            .execute()
        )

        uploaded += len(response.data)

        print(
            f"Processed {min(start + BATCH_SIZE, len(records))}"
            f"/{len(records)} records"
        )

    print(f"Successfully processed: {uploaded}")

    return uploaded


# --------------------------------------------------
# 6. VERIFY DATABASE
# --------------------------------------------------

def verify_data(supabase):

    response = (
        supabase.table(TABLE_NAME)
        .select("id", count="exact")
        .execute()
    )

    print("\n--- DATABASE VERIFICATION ---")
    print("Total database records:", response.count)


# --------------------------------------------------
# MAIN PIPELINE
# --------------------------------------------------

def main():

    print("\n===== UDYAM INGESTION STARTED =====\n")

    df = extract_data()

    validate_data(df)

    records = transform_data(df)

    supabase = get_supabase_client()

    load_data(supabase, records)

    verify_data(supabase)

    print("\n===== INGESTION COMPLETED =====")


if __name__ == "__main__":
    main()
