
import os

from dotenv import load_dotenv
from supabase import create_client

from data_pipeline.udyam_repository import UdyamRepository
from data_pipeline.market_queries import UdyamMarketQueries

load_dotenv()

supabase = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_SERVICE_ROLE_KEY")
)

repository = UdyamRepository(supabase)
market = UdyamMarketQueries(repository)


print("\n--- INDIA MARKET ---")
print(market.get_national_market())

print("\n--- TOP 10 STATES ---")
print(market.get_top_states(10))

print("\n--- MADHYA PRADESH ---")
print(market.get_state_market("MADHYA PRADESH"))

print("\n--- TOP 5 DISTRICTS IN MP ---")
print(market.get_top_districts("MADHYA PRADESH", 5))

print("\n--- INDORE ---")
print(
    market.get_district_market(
        "MADHYA PRADESH",
        "INDORE"
    )
)
