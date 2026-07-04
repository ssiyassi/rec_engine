import pickle
from pathlib import Path
from typing import List

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

from backend.schemas import RecommendationItem


class RecommendationService:
    def __init__(self) -> None:
        base_dir = Path(__file__).resolve().parents[1]
        project_root = base_dir.parent

        with open(project_root / "models" / "product_dataset.pkl", "rb") as f:
            self.dataset = pickle.load(f)

        with open(project_root / "models" / "tfidf_matrix.pkl", "rb") as f:
            self.tfidf_matrix = pickle.load(f)

        with open(project_root / "models" / "tfidf_vectorizer.pkl", "rb") as f:
            self.vectorizer = pickle.load(f)

        with open(project_root / "models" / "product_indices.pkl", "rb") as f:
            self.product_indices = pickle.load(f)

        self.product_names = self.dataset["product_name"].astype(str).tolist()
        self.product_lookup = {
            str(name).strip().lower(): int(index)
            for name, index in self.product_indices.items()
        }

    def get_products(self) -> List[str]:
        # Batasi daftar ini untuk dropdown frontend agar browser tidak harus memproses
        # seluruh katalog produk (~50.000 item) sekaligus, yang dapat menyebabkan
        # beban memori dan performa yang buruk.
        sorted_product_names = sorted(
            self.product_names,
            key=lambda name: str(name).strip().lower(),
        )
        return sorted_product_names[:500]

    def _get_product_index(self, product_name: str) -> int:
        key = product_name.strip().lower()
        if key not in self.product_lookup:
            raise ValueError(f"Produk '{product_name}' tidak ditemukan")
        return self.product_lookup[key]

    def recommend(self, product_name: str, top_n: int = 5) -> List[RecommendationItem]:
        index = self._get_product_index(product_name)
        query_text = str(self.dataset.iloc[index].get("combined_features", product_name))
        query_vector = self.vectorizer.transform([query_text])
        similarity_scores = cosine_similarity(query_vector, self.tfidf_matrix).flatten()
        related_indices = np.argsort(similarity_scores)[::-1]

        recommended = []
        for idx in related_indices:
            if idx == index:
                continue

            if len(recommended) >= top_n:
                break

            row = self.dataset.iloc[idx]
            recommended.append(
                RecommendationItem(
                    product_name=str(row.get("product_name", "")),
                    department=str(row.get("department", "")),
                    aisle=str(row.get("aisle", "")),
                    similarity_score=float(similarity_scores[idx]),
                )
            )

        if not recommended:
            raise ValueError(f"Tidak ada rekomendasi untuk '{product_name}'")

        return recommended


recommendation_service = RecommendationService()
