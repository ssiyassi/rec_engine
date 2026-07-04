from fastapi import APIRouter, Query

from backend.schemas import (
    DashboardFilterOptionsResponse,
    DashboardInsightsResponse,
    DashboardSummaryResponse,
    OrdersByDayResponse,
    OrdersByHourResponse,
    TopProductResponse,
)
from backend.services.dashboard_service import dashboard_service

router = APIRouter()


@router.get("/dashboard", response_model=DashboardSummaryResponse)
def get_dashboard_summary(
    department: str | None = Query(default=None, description="Filter by department"),
    aisle: str | None = Query(default=None, description="Filter by aisle"),
    day: str | None = Query(default=None, description="Filter by day of week"),
    hour_start: int | None = Query(default=None, ge=0, le=23, description="Filter by minimum hour"),
    hour_end: int | None = Query(default=None, ge=0, le=23, description="Filter by maximum hour"),
):
    return dashboard_service.get_dashboard_summary(department, aisle, day, hour_start, hour_end)


@router.get("/dashboard/top-products", response_model=list[TopProductResponse])
def get_top_products(
    department: str | None = Query(default=None, description="Filter by department"),
    aisle: str | None = Query(default=None, description="Filter by aisle"),
    day: str | None = Query(default=None, description="Filter by day of week"),
    hour_start: int | None = Query(default=None, ge=0, le=23, description="Filter by minimum hour"),
    hour_end: int | None = Query(default=None, ge=0, le=23, description="Filter by maximum hour"),
):
    return dashboard_service.get_top_products(department, aisle, day, hour_start, hour_end)


@router.get("/dashboard/orders-by-hour", response_model=list[OrdersByHourResponse])
def get_orders_by_hour(
    department: str | None = Query(default=None, description="Filter by department"),
    aisle: str | None = Query(default=None, description="Filter by aisle"),
    day: str | None = Query(default=None, description="Filter by day of week"),
    hour_start: int | None = Query(default=None, ge=0, le=23, description="Filter by minimum hour"),
    hour_end: int | None = Query(default=None, ge=0, le=23, description="Filter by maximum hour"),
):
    return dashboard_service.get_orders_by_hour(department, aisle, day, hour_start, hour_end)


@router.get("/dashboard/orders-by-day", response_model=list[OrdersByDayResponse])
def get_orders_by_day(
    department: str | None = Query(default=None, description="Filter by department"),
    aisle: str | None = Query(default=None, description="Filter by aisle"),
    day: str | None = Query(default=None, description="Filter by day of week"),
    hour_start: int | None = Query(default=None, ge=0, le=23, description="Filter by minimum hour"),
    hour_end: int | None = Query(default=None, ge=0, le=23, description="Filter by maximum hour"),
):
    return dashboard_service.get_orders_by_day(department, aisle, day, hour_start, hour_end)


@router.get("/dashboard/insights", response_model=DashboardInsightsResponse)
def get_dashboard_insights(
    department: str | None = Query(default=None, description="Filter by department"),
    aisle: str | None = Query(default=None, description="Filter by aisle"),
    day: str | None = Query(default=None, description="Filter by day of week"),
    hour_start: int | None = Query(default=None, ge=0, le=23, description="Filter by minimum hour"),
    hour_end: int | None = Query(default=None, ge=0, le=23, description="Filter by maximum hour"),
):
    return dashboard_service.get_insights(department, aisle, day, hour_start, hour_end)


@router.get("/dashboard/filter-options", response_model=DashboardFilterOptionsResponse)
def get_dashboard_filter_options():
    return dashboard_service.get_filter_options()