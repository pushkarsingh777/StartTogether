
class UdyamMarketQueries:

    def __init__(self, repository):
        self.repository = repository

    @staticmethod
    def aggregate(records):

        return {
            "district_count": len(records),
            "micro_enterprises": sum(r["micro"] for r in records),
            "small_enterprises": sum(r["small"] for r in records),
            "medium_enterprises": sum(r["medium"] for r in records),
            "total_enterprises": sum(r["total"] for r in records)
        }

    def get_national_market(self):

        records = self.repository.get_all_districts()

        return self.aggregate(records)

    def get_state_market(self, state_name: str):

        records = self.repository.get_state_statistics(state_name)

        if not records:
            return None

        return self.aggregate(records)

    def get_district_market(self, state_name, district_name):

        records = self.repository.get_district_statistics(
            state_name,
            district_name
        )

        if not records:
            return None

        return self.aggregate(records)

    def get_top_states(self, limit=10):

        records = self.repository.get_all_districts()

        state_totals = {}

        for record in records:

            state = record["state_name"]

            if state not in state_totals:
                state_totals[state] = 0

            state_totals[state] += record["total"]

        return sorted(
            [
                {"state": state, "total_enterprises": total}
                for state, total in state_totals.items()
            ],
            key=lambda x: x["total_enterprises"],
            reverse=True
        )[:limit]

    def get_top_districts(self, state_name, limit=10):

        records = self.repository.get_state_statistics(state_name)

        records.sort(
            key=lambda x: x["total"],
            reverse=True
        )

        return records[:limit]
