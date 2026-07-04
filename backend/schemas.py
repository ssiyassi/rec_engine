from pydantic import BaseModel, Field


class ProductRequest(BaseModel):
    product_name: str = Field(..., min_length=1, description="Nama produk yang ingin dicari rekomendasinya")


class RecommendationItem(BaseModel):
    product_name: str
    department: str
    aisle: str
    similarity_score: float


class RecommendationResponse(BaseModel):
    recommendations: list[RecommendationItem]


class InsightResponse(BaseModel):
    product_name: str
    department: str
    aisle: str
    insight: str


class DashboardSummaryResponse(BaseModel):
    total_orders: int
    total_products: int
    total_aisles: int
    total_departments: int


class TopProductResponse(BaseModel):
    product_name: str
    total_orders: int


class OrdersByHourResponse(BaseModel):
    hour: int
    orders: int


class OrdersByDayResponse(BaseModel):
    day: str
    orders: int


class DashboardInsightsResponse(BaseModel):
    insight: str


class DashboardFilterOptionsResponse(BaseModel):
    departments: list[str]
    aisles: list[str]
    days: list[str]
