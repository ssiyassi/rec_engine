import os
from pathlib import Path

# Keep linear algebra thread usage low on constrained environments.
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("OMP_NUM_THREADS", "1")

import pandas as pd


class DashboardService:
    def __init__(self) -> None:
        self.data_dir = Path(__file__).resolve().parents[1].parent / "data"
        self.products = pd.read_csv(self.data_dir / "products.csv")
        self.aisles = pd.read_csv(self.data_dir / "aisles.csv")
        self.departments = pd.read_csv(self.data_dir / "departments.csv")
        self.orders = pd.read_csv(self.data_dir / "orders.csv")
        self.order_products = pd.read_csv(self.data_dir / "order_products__prior.csv")

        self._prepare_data()

    def _prepare_data(self) -> None:
        self.orders["order_hour_of_day"] = self.orders["order_hour_of_day"].astype(int)
        self.orders["order_dow"] = self.orders["order_dow"].astype(int)

        self.products = self.products.merge(self.aisles, on="aisle_id", how="left")
        self.products = self.products.merge(self.departments, on="department_id", how="left")

        self.order_items = self.order_products.merge(
            self.products[["product_id", "product_name", "aisle", "department"]],
            on="product_id",
            how="left",
        )
        self.order_items = self.order_items.merge(
            self.orders[["order_id", "order_hour_of_day", "order_dow"]],
            on="order_id",
            how="left",
        )

    def apply_filters(
        self,
        department=None,
        aisle=None,
        day=None,
        hour_start=None,
        hour_end=None,
    ) -> pd.DataFrame:
        filtered = self.order_items

        if department:
            filtered = filtered[
                filtered["department"].fillna("").astype(str).str.lower()
                == department.strip().lower()
            ]

        if aisle:
            filtered = filtered[
                filtered["aisle"].fillna("").astype(str).str.lower()
                == aisle.strip().lower()
            ]

        if day:
            day_map = {
                "sunday": 0,
                "monday": 1,
                "tuesday": 2,
                "wednesday": 3,
                "thursday": 4,
                "friday": 5,
                "saturday": 6,
            }
            target_day = day_map.get(day.strip().lower())
            if target_day is not None:
                filtered = filtered[filtered["order_dow"] == target_day]

        if hour_start is not None:
            filtered = filtered[filtered["order_hour_of_day"] >= hour_start]

        if hour_end is not None:
            filtered = filtered[filtered["order_hour_of_day"] <= hour_end]

        return filtered

    def get_dashboard_summary(
        self,
        department=None,
        aisle=None,
        day=None,
        hour_start=None,
        hour_end=None,
    ) -> dict:
        filtered = self.apply_filters(department, aisle, day, hour_start, hour_end)
        return {
            "total_orders": int(filtered["order_id"].nunique()) if not filtered.empty else 0,
            "total_products": int(filtered["product_id"].nunique()) if not filtered.empty else 0,
            "total_aisles": int(filtered["aisle"].dropna().nunique()) if not filtered.empty else 0,
            "total_departments": int(filtered["department"].dropna().nunique()) if not filtered.empty else 0,
        }

    def get_top_products(
        self,
        department=None,
        aisle=None,
        day=None,
        hour_start=None,
        hour_end=None,
        limit: int = 10,
    ) -> list[dict]:
        filtered = self.apply_filters(department, aisle, day, hour_start, hour_end)
        if filtered.empty:
            return []

        top_products = (
            filtered.groupby("product_name", as_index=False)["order_id"]
            .nunique()
            .rename(columns={"order_id": "total_orders"})
            .sort_values(["total_orders", "product_name"], ascending=[False, True])
            .head(limit)
        )
        return [
            {"product_name": str(row.product_name), "total_orders": int(row.total_orders)}
            for _, row in top_products.iterrows()
        ]

    def get_orders_by_hour(
        self,
        department=None,
        aisle=None,
        day=None,
        hour_start=None,
        hour_end=None,
    ) -> list[dict]:
        filtered = self.apply_filters(department, aisle, day, hour_start, hour_end)
        if filtered.empty:
            return []

        hourly = (
            filtered.groupby("order_hour_of_day", as_index=False)["order_id"]
            .nunique()
            .rename(columns={"order_id": "orders"})
            .sort_values("order_hour_of_day")
        )
        return [
            {"hour": int(row.order_hour_of_day), "orders": int(row.orders)}
            for _, row in hourly.iterrows()
        ]

    def get_orders_by_day(
        self,
        department=None,
        aisle=None,
        day=None,
        hour_start=None,
        hour_end=None,
    ) -> list[dict]:
        filtered = self.apply_filters(department, aisle, day, hour_start, hour_end)
        if filtered.empty:
            return []

        day_names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        daily = (
            filtered.groupby("order_dow", as_index=False)["order_id"]
            .nunique()
            .rename(columns={"order_id": "orders"})
            .sort_values("order_dow")
        )
        return [
            {"day": day_names[int(row.order_dow)], "orders": int(row.orders)}
            for _, row in daily.iterrows()
        ]

    def get_insights(
        self,
        department=None,
        aisle=None,
        day=None,
        hour_start=None,
        hour_end=None,
    ) -> dict:
        filtered = self.apply_filters(department, aisle, day, hour_start, hour_end)
        if filtered.empty:
            return {"insight": "No purchase data is available for the selected filters."}

        top_products = self.get_top_products(department, aisle, day, hour_start, hour_end, limit=1)
        top_product = top_products[0]["product_name"] if top_products else "product"

        hourly = self.get_orders_by_hour(department, aisle, day, hour_start, hour_end)
        if not hourly:
            return {"insight": f"No purchase data is available for the selected filters."}

        peak_hours = sorted(hourly, key=lambda item: item["orders"], reverse=True)[:3]
        hour_values = sorted(item["hour"] for item in peak_hours)
        if len(hour_values) == 1:
            hour_range = f"{hour_values[0]:02d}:00"
        else:
            hour_range = f"{hour_values[0]:02d}:00 and {hour_values[-1]:02d}:00"

        filter_context = "under the selected filters" if any([department, aisle, day, hour_start is not None, hour_end is not None]) else "globally"
        return {
            "insight": (
                f"Most purchases occur between {hour_range}. "
                f"{top_product} remains the most purchased product {filter_context}."
            )
        }

    def get_filter_options(self) -> dict:
        return {
            "departments": sorted(self.products["department"].dropna().astype(str).unique().tolist()),
            "aisles": sorted(self.products["aisle"].dropna().astype(str).unique().tolist()),
            "days": ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        }


dashboard_service = DashboardService()