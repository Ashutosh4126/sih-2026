import pandas as pd
from sqlalchemy import create_engine
from urllib.parse import quote_plus

# MySQL password
password = quote_plus("parth@123")

# MySQL connection
engine = create_engine(
    f"mysql+mysqlconnector://root:{password}@localhost/railway_maintenance"
)

# --------------------------------------------------
# READ CSV
# --------------------------------------------------

df = pd.read_csv(
    "maintenance_dataset.csv",
    encoding="utf-8-sig",
    header=1
)

# --------------------------------------------------
# CLEAN COLUMN NAMES
# --------------------------------------------------

df.columns = df.columns.str.strip()

# Remove completely empty columns
df = df.dropna(axis=1, how="all")

# --------------------------------------------------
# DISPLAY DATA
# --------------------------------------------------

print("Columns:")
print(df.columns.tolist())

print("\nFirst 5 rows:")
print(df.head())

print("\nShape:")
print(df.shape)

# --------------------------------------------------
# UPDATE MYSQL
# --------------------------------------------------

df.to_sql(
    "maintenance_tasks",
    con=engine,
    if_exists="replace",
    index=False
)

print(f"\n✅ Updated MySQL table with {len(df)} rows from the CSV")