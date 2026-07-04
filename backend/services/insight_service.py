from backend.schemas import InsightResponse
from backend.services.recommendation_service import recommendation_service


class InsightService:
    def generate_insight(self, product_name: str) -> InsightResponse:
        recommendations = recommendation_service.recommend(product_name, top_n=5)
        product_row = recommendation_service.dataset.loc[
            recommendation_service.dataset["product_name"].astype(str).str.lower() == product_name.strip().lower()
        ]

        if product_row.empty:
            raise ValueError(f"Produk '{product_name}' tidak ditemukan")

        selected = product_row.iloc[0]
        avg_similarity = sum(item.similarity_score for item in recommendations) / len(recommendations)
        avg_similarity_display = round(avg_similarity, 2)

        insight_text = (
            f"{selected.get('product_name', '')} belongs to the {selected.get('department', '')} "
            f"department and {selected.get('aisle', '')} aisle. "
            f"The recommendation engine identified {len(recommendations)} similar products based on "
            f"Content-Based Filtering and Cosine Similarity. "
            f"The average similarity score is {avg_similarity_display}, indicating "
            f"{'strong similarity' if avg_similarity_display >= 0.7 else 'moderate similarity'} "
            f"among recommended products."
        )

        return InsightResponse(
            product_name=str(selected.get("product_name", "")),
            department=str(selected.get("department", "")),
            aisle=str(selected.get("aisle", "")),
            insight=insight_text,
        )


insight_service = InsightService()
