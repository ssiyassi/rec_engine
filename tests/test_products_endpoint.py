import unittest

from backend.services.recommendation_service import recommendation_service


class RecommendationServiceProductsTest(unittest.TestCase):
    def test_get_products_is_limited_and_sorted(self):
        products = recommendation_service.get_products()

        self.assertLessEqual(len(products), 500)
        self.assertEqual(
            products,
            sorted(products, key=lambda name: str(name).strip().lower()),
        )


if __name__ == "__main__":
    unittest.main()
