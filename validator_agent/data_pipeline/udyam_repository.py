
from supabase import Client


class UdyamRepository:

    def __init__(self, supabase: Client):
        self.supabase = supabase
        self.table = "udyam_district_statistics"

    def get_all_districts(self):
        """Retrieve all Indian district records."""

        records = []
        page_size = 500
        start = 0

        while True:
            response = (
                self.supabase.table(self.table)
                .select("*")
                .range(start, start + page_size - 1)
                .execute()
            )

            batch = response.data
            records.extend(batch)

            if len(batch) < page_size:
                break

            start += page_size

        return records

    def get_state_statistics(self, state_name: str):
        """Retrieve districts belonging to any Indian state/UT."""

        response = (
            self.supabase.table(self.table)
            .select("*")
            .ilike("state_name", state_name.strip())
            .execute()
        )

        return response.data

    def get_district_statistics(
        self,
        state_name: str,
        district_name: str
    ):
        """Retrieve one district's statistics."""

        response = (
            self.supabase.table(self.table)
            .select("*")
            .ilike("state_name", state_name.strip())
            .ilike("district_name", district_name.strip())
            .execute()
        )

        return response.data
