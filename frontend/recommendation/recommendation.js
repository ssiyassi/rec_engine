const API_BASE_URL = "http://localhost:8000";

function setMessage(elementId, message, isError = false) {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.textContent = message;
  element.className = isError
    ? "mt-3 text-sm text-red-600"
    : "mt-3 text-sm text-secondary";
}

async function loadProducts() {
  const select = document.getElementById("product-select");
  if (!select) return;

  select.innerHTML = '<option value="">Loading products...</option>';

  try {
    const response = await fetch(`${API_BASE_URL}/products`);
    if (!response.ok) throw new Error("Failed to load products");

    const data = await response.json();
    if (!Array.isArray(data) || !data.length) {
      select.innerHTML = '<option value="">No products available</option>';
      setMessage(
        "recommendation-status",
        "No products available from the API.",
        true,
      );
      return;
    }

    select.innerHTML =
      '<option value="">Select a product</option>' +
      data
        .filter((product) => typeof product === "string" && product.trim())
        .map((product) => `<option value="${product}">${product}</option>`)
        .join("");
    setMessage("recommendation-status", "Products loaded successfully.");
  } catch (error) {
    select.innerHTML = '<option value="">Unable to load products</option>';
    setMessage("recommendation-status", error.message, true);
  }
}

async function runRecommendation() {
  const select = document.getElementById("product-select");
  const productName = select?.value;

  if (!productName) {
    setMessage("recommendation-status", "Please select a product first.", true);
    return;
  }

  setMessage("recommendation-status", "Generating recommendations...");

  try {
    const recommendationResponse = await fetch(
      `${API_BASE_URL}/recommendation`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_name: productName }),
      },
    );

    if (!recommendationResponse.ok) {
      const errorData = await recommendationResponse.json().catch(() => ({}));
      throw new Error(errorData.detail || "Product not found");
    }

    const recommendationData = await recommendationResponse.json();
    const recommendations = (recommendationData.recommendations || []).slice(
      0,
      4,
    );

    const resultsContainer = document.getElementById("recommendation-results");
    if (!resultsContainer) return;

    if (!recommendations.length) {
      resultsContainer.innerHTML =
        '<div class="text-sm text-on-surface-variant">No recommendations available.</div>';
      setMessage(
        "recommendation-status",
        "No recommendations available for this product.",
        true,
      );
      return;
    }

    resultsContainer.innerHTML = recommendations
      .map(
        (item) => `
        <div class="bg-white border border-border-subtle p-3 rounded-lg">
          <p class="text-[11px] text-secondary font-bold uppercase mb-1">${item.department}</p>
          <h4 class="font-body-md font-bold mb-1 text-sm">${item.product_name}</h4>
          <p class="text-xs text-on-surface-variant">Aisle: ${item.aisle}</p>
          <p class="text-xs text-on-surface-variant">Similarity: ${(item.similarity_score * 100).toFixed(2)}%</p>
        </div>`,
      )
      .join("");

    const insightResponse = await fetch(`${API_BASE_URL}/insight`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_name: productName }),
    });

    if (!insightResponse.ok) {
      const errorData = await insightResponse.json().catch(() => ({}));
      throw new Error(errorData.detail || "Unable to load insight");
    }

    const insightData = await insightResponse.json();
    document.getElementById("product-insight").textContent =
      insightData.insight || "No insight available.";
    setMessage(
      "recommendation-status",
      "Recommendations and insight loaded successfully.",
    );
  } catch (error) {
    setMessage("recommendation-status", error.message, true);
    document.getElementById("recommendation-results").innerHTML =
      '<div class="text-sm text-on-surface-variant">Unable to load recommendations.</div>';
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document
    .getElementById("run-recommendation")
    ?.addEventListener("click", runRecommendation);
  document.getElementById("product-select")?.addEventListener("change", () => {
    document.getElementById("recommendation-results").innerHTML = "";
    document.getElementById("product-insight").textContent =
      "Select a product to generate a personalized insight.";
  });
  loadProducts();
});
