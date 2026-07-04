// ============================================
// Recommendation Configuration & Constants
// ============================================

const API_BASE_URL = "http://localhost:8000";
const MAX_PRODUCTS = 500;

// State
let allProducts = [];
let selectedProductId = null;

// ============================================
// Initialize
// ============================================

document.addEventListener("DOMContentLoaded", () => {
  console.log("Recommendation page loaded");

  // Load products into dropdown
  loadProducts();

  // Attach event listeners
  attachEventListeners();
});

// ============================================
// Event Listeners
// ============================================

function attachEventListeners() {
  document
    .getElementById("productSelector")
    .addEventListener("change", onProductSelected);
  document
    .getElementById("generateBtn")
    .addEventListener("click", generateRecommendation);
}

// ============================================
// API Calls
// ============================================

async function fetchData(endpoint, params = {}, method = "GET", body = null) {
  try {
    console.log(`${method} ${endpoint}`, params, body);

    let url = `${API_BASE_URL}${endpoint}`;

    // For GET requests, add params to URL
    if (method === "GET" && Object.keys(params).length > 0) {
      const urlObj = new URL(url);
      Object.keys(params).forEach((key) => {
        if (params[key]) {
          urlObj.searchParams.append(key, params[key]);
        }
      });
      url = urlObj.toString();
    }

    const options = {
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    console.log("Request URL:", url.toString());

    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log(`Response from ${endpoint}:`, data);
    return data;
  } catch (error) {
    console.error(`Error in ${method} ${endpoint}:`, error);
    return null;
  }
}

// ============================================
// Load Products
// ============================================

async function loadProducts() {
  try {
    console.log("Loading products...");

    const selector = document.getElementById("productSelector");
    selector.disabled = true;

    const data = await fetchData("/products");
    if (!data) {
      showError("Failed to load products. Is the backend running?");
      return;
    }

    // Data is array directly, not wrapped
    allProducts = Array.isArray(data) ? data : [];

    if (allProducts.length === 0) {
      showError("No products found");
      return;
    }

    console.log("✓ Products loaded:", allProducts.length);
    console.log("📊 Memory-optimized: Max 500 products instead of 49,677");

    populateProductSelector();
    selector.disabled = false;
    hideError();
  } catch (error) {
    console.error("Error loading products:", error);
    showError("Failed to load products. Check browser console for details.");
  }
}

function populateProductSelector() {
  const selector = document.getElementById("productSelector");

  // Clear existing options
  selector.innerHTML = '<option value="">-- Select a Product --</option>';

  // Add products (they are strings/names, not objects)
  allProducts.forEach((productName) => {
    const option = document.createElement("option");
    option.value = productName;
    option.textContent = productName;
    selector.appendChild(option);
  });

  console.log("Product selector populated");
}

// ============================================
// Product Selection
// ============================================

function onProductSelected(event) {
  const productName = event.target.value;

  if (!productName) {
    hideProductInfo();
    clearRecommendations();
    showEmptyState();
    return;
  }

  selectedProductId = productName;

  showProductInfo({
    product_name: productName,
  });

  // Clear previous recommendations
  clearRecommendations();
  showEmptyState();
}

function showProductInfo(productData) {
  const card = document.getElementById("productInfoCard");
  document.getElementById("productName").textContent = productData.product_name;
  card.classList.remove("d-none");
}

function hideProductInfo() {
  document.getElementById("productInfoCard").classList.add("d-none");
}

// ============================================
// Generate Recommendations
// ============================================

async function generateRecommendation() {
  if (!selectedProductId) {
    showError("Please select a product first");
    return;
  }

  showLoadingRecommendation();
  hideError();
  hideEmptyState();

  const startTime = performance.now();
  console.log(`⏳ Generating recommendations for: ${selectedProductId}...`);

  try {
    // Get recommendations from API
    const recommendationsData = await fetchData("/recommendation", {}, "POST", {
      product_name: selectedProductId,
    });

    if (!recommendationsData) {
      throw new Error("Failed to fetch recommendations");
    }

    // Get insights from API
    const insightsData = await fetchData("/insight", {}, "POST", {
      product_name: selectedProductId,
    });

    // Display recommendations
    if (
      recommendationsData.recommendations &&
      recommendationsData.recommendations.length > 0
    ) {
      displayRecommendations(recommendationsData.recommendations);
      console.log(
        `✓ Recommendations loaded: ${recommendationsData.recommendations.length} items`,
      );
    } else {
      showError("No recommendations found");
    }

    // Display insights
    if (insightsData && insightsData.insight) {
      displayInsights(insightsData.insight);
      console.log("✓ Insights generated");
    }

    const loadTime = performance.now() - startTime;
    console.log(`✓ Recommendation generated in ${loadTime.toFixed(2)}ms`);

    hideLoadingRecommendation();
  } catch (error) {
    console.error("Error generating recommendations:", error);
    hideLoadingRecommendation();
    showError("Failed to generate recommendations");
  }
}

// ============================================
// Display Recommendations
// ============================================

function displayRecommendations(recommendations) {
  console.log("Displaying recommendations:", recommendations);

  const tableBody = document.getElementById("recommendationTableBody");
  const tableCard = document.getElementById("recommendationTableCard");

  // Clear existing rows
  tableBody.innerHTML = "";

  // Add rows
  recommendations.forEach((rec, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td>${rec.product_name}</td>
            <td>${rec.department}</td>
            <td>${rec.aisle}</td>
            <td>
                <span class="badge bg-success">${(rec.similarity_score * 100).toFixed(2)}%</span>
            </td>
        `;
    tableBody.appendChild(row);
  });

  tableCard.style.display = "block";
}

// ============================================
// Display Insights
// ============================================

function displayInsights(insight) {
  console.log("Displaying insights:", insight);

  const insightCard = document.getElementById("insightCard");
  const insightContent = document.getElementById("insightContent");

  insightContent.innerHTML = `<p>${insight}</p>`;
  insightCard.style.display = "block";
}

// ============================================
// Clear Functions
// ============================================

function clearRecommendations() {
  document.getElementById("recommendationTableCard").style.display = "none";
  document.getElementById("insightCard").style.display = "none";
  document.getElementById("recommendationTableBody").innerHTML = "";
  document.getElementById("insightContent").innerHTML = "";
}

// ============================================
// UI State Functions
// ============================================

function showLoadingRecommendation() {
  document.getElementById("loadingRecommendation").classList.remove("d-none");
}

function hideLoadingRecommendation() {
  document.getElementById("loadingRecommendation").classList.add("d-none");
}

function showError(message) {
  const errorDiv = document.getElementById("errorMessage");
  document.getElementById("errorText").textContent = message;
  errorDiv.classList.remove("d-none");
}

function hideError() {
  document.getElementById("errorMessage").classList.add("d-none");
}

function showEmptyState() {
  document.getElementById("emptyState").style.display = "block";
}

function hideEmptyState() {
  document.getElementById("emptyState").style.display = "none";
}
