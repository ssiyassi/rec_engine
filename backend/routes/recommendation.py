from fastapi import APIRouter, HTTPException

from backend.schemas import ProductRequest, RecommendationResponse
from backend.services.recommendation_service import recommendation_service

router = APIRouter()


@router.get("/products")
def get_products():
    return recommendation_service.get_products()


@router.post("/recommendation", response_model=RecommendationResponse)
def recommend_product(request: ProductRequest):
    try:
        recommendations = recommendation_service.recommend(request.product_name)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    return RecommendationResponse(recommendations=recommendations)
