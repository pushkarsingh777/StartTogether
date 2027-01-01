
import pandas as pd

file_path = "data/raw/udyam_district.csv"

df = pd.read_csv(file_path)

print("\n--- DATASET SHAPE ---")
print(df.shape)

print("\n--- COLUMN NAMES ---")
print(df.columns.tolist())

print("\n--- DATA TYPES ---")
print(df.dtypes)

print("\n--- FIRST 5 RECORDS ---")
print(df.head())

print("\n--- MISSING VALUES ---")
print(df.isnull().sum())


# --- DATA QUALITY VALIDATION ---

print("\n--- TOTAL COUNT VALIDATION ---")

df["calculated_total"] = df["micro"] + df["small"] + df["medium"]

mismatches = df[df["total"] != df["calculated_total"]]

print("Total mismatches:", len(mismatches))

print("\n--- DUPLICATE DISTRICT CODES ---")

duplicates = df[df.duplicated(subset=["lg_dt_code"], keep=False)]

print("Duplicate district codes:", len(duplicates))

if len(duplicates) > 0:
    print(duplicates[["state_name", "district_name", "lg_dt_code"]])

print("\n--- UNIQUE STATES AND DISTRICTS ---")

print("Unique states:", df["state_name"].nunique())
print("Unique districts:", df["district_name"].nunique())

print("\n--- VALIDATION COMPLETE ---")

# --- DISTRICT IDENTITY VALIDATION ---

print("\n--- STATE + DISTRICT DUPLICATES ---")

df["district_normalized"] = (
    df["district_name"].str.strip().str.upper()
)

district_duplicates = df[
    df.duplicated(
        subset=["state_id", "district_normalized"],
        keep=False
    )
]

print("Duplicate state-district combinations:",
      len(district_duplicates))

if not district_duplicates.empty:
    print(
        district_duplicates[
            ["state_name", "district_name", "state_id", "lg_dt_code"]
        ].sort_values(["state_name", "district_name"])
    )

print("\n--- NEGATIVE VALUE CHECK ---")

count_columns = ["micro", "small", "medium", "total"]

print((df[count_columns] < 0).sum())

print("\n--- DISTRICT IDENTITY VALIDATION COMPLETE ---")