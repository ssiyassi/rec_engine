// ============================================
// Dashboard Configuration & Constants
// ============================================

const API_BASE_URL = "http://localhost:8000";

// Current filters
let currentFilters = {
  department: "",
  aisle: "",
};

// ============================================
// Initialize
// ============================================

document.addEventListener("DOMContentLoaded", () => {
  console.log("Dashboard page loaded");

  // Load filter options first
  loadFilterOptions();

  // Load initial dashboard data
  loadDashboardData();

  // Attach event listeners
  attachEventListeners();
});

// ============================================
// Event Listeners
// ============================================

function attachEventListeners() {
  document.getElementById("applyBtn").addEventListener("click", applyFilters);
  document.getElementById("resetBtn").addEventListener("click", resetFilters);
}

// ============================================
// API Calls
// ============================================

async function fetchData(endpoint, params = {}) {
  try {
    console.log(`  Fetching: ${endpoint}`, params);

    // Build URL with parameters
    const url = new URL(`${API_BASE_URL}${endpoint}`);
    Object.keys(params).forEach((key) => {
      if (params[key] || params[key] === 0) {
        url.searchParams.append(key, params[key]);
      }
    });

    const fullUrl = url.toString();
    console.log(`  Request URL: ${fullUrl}`);

    const response = await fetch(fullUrl);

    if (!response.ok) {
      console.error(`  ❌ HTTP Error ${response.status}:`, response.statusText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log(`  ✓ Response from ${endpoint}:`, data);
    return data;
  } catch (error) {
    console.error(`  ❌ Error fetching ${endpoint}:`, error.message);
    if (error instanceof TypeError) {
      console.error(
        "     (This often means: CORS issue or backend not accessible)",
      );
    }
    return null;
  }
}

// ============================================
// Load Filter Options
// ============================================

async function loadFilterOptions() {
  try {
    console.log("Loading filter options...");
    const data = await fetchData("/dashboard/filter-options");

    if (!data) return;

    // Populate department filter
    const departmentSelect = document.getElementById("departmentFilter");
    if (data.departments) {
      data.departments.forEach((dept) => {
        const option = document.createElement("option");
        option.value = dept;
        option.textContent = dept;
        departmentSelect.appendChild(option);
      });
    }

    // Populate aisle filter
    const aisleSelect = document.getElementById("aisleFilter");
    if (data.aisles) {
      data.aisles.forEach((aisle) => {
        const option = document.createElement("option");
        option.value = aisle;
        option.textContent = aisle;
        aisleSelect.appendChild(option);
      });
    }

    console.log("Filter options loaded successfully");
    console.log(`  ✓ Departments: ${data.departments?.length || 0}`);
    console.log(`  ✓ Aisles: ${data.aisles?.length || 0}`);
  } catch (error) {
    console.error("Error loading filter options:", error);
  }
}

// ============================================
// Load Dashboard Data
// ============================================

async function loadDashboardData() {
  showLoading();
  hideError();

  const startTime = performance.now();
  console.log("⏳ Loading dashboard data...");
  console.log(`📡 Connecting to: ${API_BASE_URL}`);

  try {
    // Fetch all data in parallel
    console.log("📡 Requesting /dashboard...");
    const dashboardDataPromise = fetchData("/dashboard", currentFilters);

    console.log("📡 Requesting /dashboard/top-products...");
    const topProductsDataPromise = fetchData(
      "/dashboard/top-products",
      currentFilters,
    );

    console.log("📡 Requesting /dashboard/insights...");
    const insightsDataPromise = fetchData(
      "/dashboard/insights",
      currentFilters,
    );

    const [dashboardData, topProductsData, insightsData] = await Promise.all([
      dashboardDataPromise,
      topProductsDataPromise,
      insightsDataPromise,
    ]);

    console.log("📊 Response Results:");
    console.log("  /dashboard:", dashboardData ? "✓" : "✗ (null/error)");
    console.log(
      "  /dashboard/top-products:",
      topProductsData ? "✓" : "✗ (null/error)",
    );
    console.log(
      "  /dashboard/insights:",
      insightsData ? "✓" : "✗ (null/error)",
    );

    // Check if we got any valid data
    if (!dashboardData && !topProductsData) {
      hideLoading();
      console.error("❌ ALL API calls failed!");
      console.error("✓ Check:");
      console.error("  1. Backend running? http://localhost:8000/");
      console.error("  2. Frontend served via Live Server (not file://)");
      console.error("  3. Browser DevTools Network tab for CORS errors");
      showError(
        "Failed to load dashboard data. Is the backend running at http://localhost:8000?",
      );
      return;
    }

    hideError();

    // Update KPI cards
    if (dashboardData) {
      updateKPICards(dashboardData);
    }

    // Update top products ranking
    if (topProductsData) {
      console.log("Top products loaded:", topProductsData.length);
      renderTopProductsRanking(topProductsData);
    }

    // Update insights
    if (insightsData) {
      updateInsights(insightsData);
    }

    const loadTime = performance.now() - startTime;
    console.log(`✓ Dashboard loaded in ${loadTime.toFixed(2)}ms`);
    console.log("📊 Performance optimizations active:");
    console.log("  - Top products limited to 10 items");
    console.log("  - Top products rendered as Bootstrap progress ranking");

    hideLoading();
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    hideLoading();
    showError(
      "Failed to load dashboard data. Check browser console for details.",
    );
  }
}

// ============================================
// Update KPI Cards
// ============================================

function formatNumberID(value) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return "0";
  }

  return new Intl.NumberFormat("id-ID").format(Math.trunc(numericValue));
}

function updateKPICards(data) {
  console.log("✓ Dashboard summary loaded:", {
    orders: data.total_orders,
    products: data.total_products,
    departments: data.total_departments,
    aisles: data.total_aisles,
  });

  document.getElementById("totalOrders").textContent = formatNumberID(
    data.total_orders,
  );
  document.getElementById("totalProducts").textContent = formatNumberID(
    data.total_products,
  );
  document.getElementById("totalDepartments").textContent = formatNumberID(
    data.total_departments,
  );
  document.getElementById("totalAisles").textContent = formatNumberID(
    data.total_aisles,
  );
}

// ============================================
// Top Products Ranking Functions
// ============================================

function getRankBadgeClass(rank) {
  if (rank === 1) return "text-bg-warning";
  if (rank === 2) return "rank-badge-silver";
  if (rank === 3) return "rank-badge-bronze";
  return "text-bg-secondary";
}

function renderTopProductsRanking(data) {
  console.log("Rendering top products ranking:", data);

  const container = document.getElementById("topProductsList");
  const products = (Array.isArray(data) ? data : []).slice(0, 10);

  container.innerHTML = "";

  if (!products.length) {
    container.innerHTML =
      '<p class="text-muted text-center my-5">No data available</p>';
    return;
  }

  const maxOrders = Math.max(
    ...products.map((item) => Number(item.total_orders) || 0),
    1,
  );

  products.forEach((product, index) => {
    const rank = index + 1;
    const totalOrders = Number(product.total_orders) || 0;
    const progressPercent = (totalOrders / maxOrders) * 100;
    const clampedProgress = Math.max(0, Math.min(100, progressPercent));

    const itemWrapper = document.createElement("div");
    itemWrapper.className = "top-product-item";

    const header = document.createElement("div");
    header.className = "top-product-header";

    const leftMeta = document.createElement("div");
    leftMeta.className = "top-product-meta";

    const rankBadge = document.createElement("span");
    rankBadge.className = `badge top-rank-badge ${getRankBadgeClass(rank)}`;
    rankBadge.textContent = `#${rank}`;

    const productName = document.createElement("span");
    productName.className = "top-product-name";
    productName.textContent = String(product.product_name || "-");

    leftMeta.appendChild(rankBadge);
    leftMeta.appendChild(productName);

    const totalOrdersElement = document.createElement("span");
    totalOrdersElement.className = "top-product-orders";
    totalOrdersElement.textContent = formatNumberID(totalOrders);

    header.appendChild(leftMeta);
    header.appendChild(totalOrdersElement);

    const progress = document.createElement("div");
    progress.className = "progress top-product-progress";

    const progressBar = document.createElement("div");
    progressBar.className = "progress-bar bg-primary";
    progressBar.role = "progressbar";
    progressBar.style.width = "0%";
    progressBar.setAttribute(
      "aria-valuenow",
      String(clampedProgress.toFixed(1)),
    );
    progressBar.setAttribute("aria-valuemin", "0");
    progressBar.setAttribute("aria-valuemax", "100");

    progress.appendChild(progressBar);
    itemWrapper.appendChild(header);
    itemWrapper.appendChild(progress);
    container.appendChild(itemWrapper);

    requestAnimationFrame(() => {
      progressBar.style.width = `${clampedProgress.toFixed(1)}%`;
    });
  });
}

// ============================================
// Update Insights
// ============================================

function updateInsights(data) {
  console.log("Updating insights:", data);

  const insightCard = document.getElementById("insightCard");

  if (!data || !data.insight) {
    insightCard.innerHTML = '<p class="text-muted">No insights available</p>';
    return;
  }

  insightCard.innerHTML = `
        <p class="mb-0">${data.insight}</p>
    `;
}

// ============================================
// Filter Functions
// ============================================

function applyFilters() {
  console.log("Applying filters...");

  // Get filter values
  currentFilters.department = document.getElementById("departmentFilter").value;
  currentFilters.aisle = document.getElementById("aisleFilter").value;

  console.log("Current filters:", currentFilters);

  // Reload dashboard with filters
  loadDashboardData();
}

function resetFilters() {
  console.log("Resetting filters...");

  // Reset filter UI
  document.getElementById("departmentFilter").value = "";
  document.getElementById("aisleFilter").value = "";

  // Reset current filters
  currentFilters = {
    department: "",
    aisle: "",
  };

  // Reload dashboard
  loadDashboardData();
}

// ============================================
// UI Helper Functions
// ============================================

function showLoading() {
  document.getElementById("loadingMessage").classList.remove("d-none");
}

function hideLoading() {
  document.getElementById("loadingMessage").classList.add("d-none");
}

function showError(message) {
  const errorDiv = document.getElementById("errorMessage");
  document.getElementById("errorText").textContent = message;
  errorDiv.classList.remove("d-none");
}

function hideError() {
  document.getElementById("errorMessage").classList.add("d-none");
}
