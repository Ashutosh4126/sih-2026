import pandas as pd
from sqlalchemy import create_engine
from urllib.parse import quote_plus

password = quote_plus("parth@123")
engine = create_engine(f'mysql+mysqlconnector://root:{password}@localhost/railway_maintenance')

df = pd.read_csv('maintenance_dataset.csv', encoding='latin1')
df.to_sql('maintenance_tasks', con=engine, if_exists='append', index=False)
df.to_sql('maintenance_tasks', con=engine, if_exists='append', index=False)
print(f"✅ Loaded {len(df)} rows into maintenance_tasks")