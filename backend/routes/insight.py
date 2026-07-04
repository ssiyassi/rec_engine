from fastapi import APIRouter, HTTPException

from backend.schemas import InsightResponse, ProductRequest
from backend.services.insight_service import insight_service

router = APIRouter()


@router.post("/insight", response_model=InsightResponse)
def get_insight(request: ProductRequest):
    try:
        insight = insight_service.generate_insight(request.product_name)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    return insight
