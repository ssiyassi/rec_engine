const API_BASE_URL = "http://localhost:8000";

function getFilterValues() {
  const department = document.getElementById("department-filter")?.value || "";
  const aisle = document.getElementById("aisle-filter")?.value || "";
  const day = document.getElementById("day-filter")?.value || "";
  const hourStart = document.getElementById("hour-start")?.value || "";
  const hourEnd = document.getElementById("hour-end")?.value || "";

  return {
    department: department ? department : undefined,
    aisle: aisle ? aisle : undefined,
    day: day ? day : undefined,
    hour_start: hourStart ? Number(hourStart) : undefined,
    hour_end: hourEnd ? Number(hourEnd) : undefined,
  };
}

function buildQueryString(params) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, value);
    }
  });
  return searchParams.toString();
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function setStatus(message, isError = false) {
  const statusEl = document.getElementById("dashboard-status");
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.className = isError
    ? "mt-4 text-sm text-red-600"
    : "mt-4 text-sm text-secondary";
}

function renderSummary(summary) {
  document.getElementById("total-orders").textContent = formatNumber(
    summary.total_orders || 0,
  );
  document.getElementById("total-products").textContent = formatNumber(
    summary.total_products || 0,
  );
  document.getElementById("total-aisles").textContent = formatNumber(
    summary.total_aisles || 0,
  );
  document.getElementById("total-departments").textContent = formatNumber(
    summary.total_departments || 0,
  );
}

function renderTopProducts(products) {
  const container = document.getElementById("top-products-list");
  if (!container) return;

  if (!products.length) {
    container.innerHTML =
      '<p class="text-sm text-on-surface-variant">No data available for the selected filters.</p>';
    return;
  }

  const compactProducts = products.slice(0, 8);
  const maxValue = Math.max(
    ...compactProducts.map((item) => item.total_orders),
    1,
  );
  container.innerHTML = compactProducts
    .map((item) => {
      const width = Math.max(10, (item.total_orders / maxValue) * 100);
      return `
        <div class="group">
          <div class="flex justify-between font-label-md text-label-md mb-1 px-1">
            <span>${item.product_name}</span>
            <span class="font-mono-data text-mono-data">${formatNumber(item.total_orders)}</span>
          </div>
          <div class="w-full bg-surface-muted rounded-full h-4 overflow-hidden">
            <div class="h-full bg-secondary rounded-full transition-all duration-1000" style="width: ${width}%"></div>
          </div>
        </div>`;
    })
    .join("");
}

function renderOrdersByHour(hours) {
  const container = document.getElementById("orders-by-hour-chart");
  if (!container) return;

  if (!hours.length) {
    container.innerHTML =
      '<p class="text-sm text-on-surface-variant">No hourly data available.</p>';
    return;
  }

  const compactHours = hours.slice(0, 12);
  const maxValue = Math.max(...compactHours.map((item) => item.orders), 1);
  container.innerHTML = compactHours
    .map((item) => {
      const height = Math.max(8, (item.orders / maxValue) * 100);
      return `
        <div class="flex-1 flex flex-col items-center justify-end gap-2">
          <div class="w-full bg-secondary rounded-t" style="height: ${height}%" title="${item.hour}:00"></div>
          <span class="text-[10px] text-on-surface-variant">${item.hour}</span>
        </div>`;
    })
    .join("");
}

function renderOrdersByDay(days) {
  const tbody = document.getElementById("orders-by-day-body");
  if (!tbody) return;

  if (!days.length) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="px-6 py-4 text-sm text-on-surface-variant">No data available.</td></tr>';
    return;
  }

  tbody.innerHTML = days
    .map((item, index) => {
      const highlightClass = index === 0 ? "bg-data-teal/5" : "";
      return `
        <tr class="hover:bg-surface-muted/50 transition-colors ${highlightClass}">
          <td class="px-6 py-4 font-bold">${item.day}</td>
          <td class="px-6 py-4 font-mono-data">${formatNumber(item.orders)}</td>
          <td class="px-6 py-4">--</td>
          <td class="px-6 py-4">--</td>
          <td class="px-6 py-4 text-data-teal"><span class="material-symbols-outlined">trending_up</span></td>
        </tr>`;
    })
    .join("");
}

function populateSelect(selectEl, values, placeholder) {
  if (!selectEl) return;
  selectEl.innerHTML = "";
  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = placeholder;
  selectEl.appendChild(defaultOption);

  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    selectEl.appendChild(option);
  });
}

async function loadFilterOptions() {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard/filter-options`);
    if (!response.ok) throw new Error("Unable to load filter options");
    const data = await response.json();

    populateSelect(
      document.getElementById("department-filter"),
      data.departments || [],
      "All Departments",
    );
    populateSelect(
      document.getElementById("aisle-filter"),
      data.aisles || [],
      "All Aisles",
    );
    const daySelect = document.getElementById("day-filter");
    if (daySelect) {
      daySelect.innerHTML =
        '<option value="">All</option>' +
        (data.days || [])
          .map((day) => `<option value="${day}">${day}</option>`)
          .join("");
    }
  } catch (error) {
    setStatus(error.message, true);
  }
}

async function loadDashboard() {
  const filters = getFilterValues();
  const query = buildQueryString(filters);
  const baseUrl = `${API_BASE_URL}/dashboard`;
  const querySuffix = query ? `?${query}` : "";

  setStatus("Loading dashboard data...");

  try {
    const [
      summaryResponse,
      topProductsResponse,
      hoursResponse,
      daysResponse,
      insightResponse,
    ] = await Promise.all([
      fetch(`${baseUrl}${querySuffix}`),
      fetch(`${baseUrl}/top-products${querySuffix}`),
      fetch(`${baseUrl}/orders-by-hour${querySuffix}`),
      fetch(`${baseUrl}/orders-by-day${querySuffix}`),
      fetch(`${baseUrl}/insights${querySuffix}`),
    ]);

    if (
      !summaryResponse.ok ||
      !topProductsResponse.ok ||
      !hoursResponse.ok ||
      !daysResponse.ok ||
      !insightResponse.ok
    ) {
      throw new Error("One or more dashboard requests failed");
    }

    const summary = await summaryResponse.json();
    const topProducts = await topProductsResponse.json();
    const hours = await hoursResponse.json();
    const days = await daysResponse.json();
    const insight = await insightResponse.json();

    renderSummary(summary);
    renderTopProducts(topProducts);
    renderOrdersByHour(hours);
    renderOrdersByDay(days);
    document.getElementById("dashboard-insight-text").textContent =
      insight.insight || "No insight data available.";
    setStatus("Dashboard refreshed successfully.");
  } catch (error) {
    setStatus(error.message, true);
  }
}

function resetFilters() {
  const departmentSelect = document.getElementById("department-filter");
  const aisleSelect = document.getElementById("aisle-filter");
  const daySelect = document.getElementById("day-filter");
  const hourStart = document.getElementById("hour-start");
  const hourEnd = document.getElementById("hour-end");

  if (departmentSelect) departmentSelect.value = "";
  if (aisleSelect) aisleSelect.value = "";
  if (daySelect) daySelect.value = "";
  if (hourStart) hourStart.value = "0";
  if (hourEnd) hourEnd.value = "23";
  loadDashboard();
}

document.addEventListener("DOMContentLoaded", () => {
  document
    .getElementById("department-filter")
    ?.addEventListener("change", loadDashboard);
  document
    .getElementById("aisle-filter")
    ?.addEventListener("change", loadDashboard);
  document
    .getElementById("day-filter")
    ?.addEventListener("change", loadDashboard);
  document
    .getElementById("hour-start")
    ?.addEventListener("change", loadDashboard);
  document
    .getElementById("hour-end")
    ?.addEventListener("change", loadDashboard);
  document
    .getElementById("reset-filters")
    ?.addEventListener("click", resetFilters);

  loadFilterOptions();
  loadDashboard();
});
