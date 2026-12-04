const dashboardLoading = document.getElementById("dashboardLoading");
const dashboardError = document.getElementById("dashboardError");
const dashboardContent = document.getElementById("dashboardContent");

function initializeDashboard() {
const products = window.ProductStore.getAllProducts();
const orders = window.OrderStore.getAllOrders();
const lowStockLimit = 5;

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount);
}

function getOrderStatus(order) {
  const status = String(order.status || "Pending");
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

function renderRecentOrders() {
  const recentOrdersBody = document.getElementById("recentOrdersBody");
  const recentOrders = [...orders]
    .sort((left, right) => {
      const leftDate = Date.parse(left.createdAt);
      const rightDate = Date.parse(right.createdAt);
      return (Number.isFinite(rightDate) ? rightDate : 0) - (Number.isFinite(leftDate) ? leftDate : 0);
    })
    .slice(0, 5);

  if (recentOrders.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "px-5 py-10 text-center text-sm text-slate-500";
    cell.textContent = "No orders have been placed yet.";
    row.appendChild(cell);
    recentOrdersBody.appendChild(row);
    return;
  }

  recentOrders.forEach((order) => {
    const row = document.createElement("tr");
    const idCell = document.createElement("td");
    idCell.className = "whitespace-nowrap px-5 py-4 text-sm font-medium text-slate-800";
    idCell.textContent = `#${order.id}`;

    const customerCell = document.createElement("td");
    customerCell.className = "px-5 py-4 text-sm text-slate-700";
    customerCell.textContent = order.customerName || "Customer";

    const totalCell = document.createElement("td");
    totalCell.className = "whitespace-nowrap px-5 py-4 text-sm font-medium text-slate-800";
    const total = Number(order.total);
    totalCell.textContent = Number.isFinite(total) ? formatCurrency(total) : "—";

    const statusCell = document.createElement("td");
    statusCell.className = "whitespace-nowrap px-5 py-4";
    const status = document.createElement("span");
    const statusLabel = getOrderStatus(order);
    const statusKey = statusLabel.toLowerCase();
    status.className = statusKey === "success"
      ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
      : statusKey === "cancelled"
        ? "rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
        : "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700";
    status.textContent = statusLabel;
    statusCell.appendChild(status);

    row.append(idCell, customerCell, totalCell, statusCell);
    recentOrdersBody.appendChild(row);
  });
}

function renderTopSellingProducts() {
  const topSellingList = document.getElementById("topSellingProducts");
  const productsById = new Map(products.map((product) => [String(product.id), product]));
  const salesByProduct = new Map();

  orders.forEach((order) => {
    if (String(order.status).toLowerCase() === "cancelled") {
      return;
    }

    const quantity = Number(order.quantity);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return;
    }

    const key = String(order.productId ?? order.productName ?? "unknown");
    const product = productsById.get(key);
    const currentSale = salesByProduct.get(key) || {
      name: product?.productName || order.productName || "Unnamed product",
      quantity: 0
    };
    currentSale.quantity += quantity;
    salesByProduct.set(key, currentSale);
  });

  const topProducts = Array.from(salesByProduct.values())
    .sort((left, right) => right.quantity - left.quantity || left.name.localeCompare(right.name))
    .slice(0, 5);

  if (topProducts.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "py-10 text-center text-sm text-slate-500";
    emptyItem.textContent = "No sales data yet.";
    topSellingList.appendChild(emptyItem);
    return;
  }

  topProducts.forEach((product, index) => {
    const item = document.createElement("li");
    item.className = "flex items-center gap-3 py-4";

    const rank = document.createElement("span");
    rank.className = "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700";
    rank.textContent = String(index + 1);

    const details = document.createElement("div");
    details.className = "min-w-0 flex-1";
    const name = document.createElement("p");
    name.className = "truncate text-sm font-medium text-slate-800";
    name.textContent = product.name;
    const quantity = document.createElement("p");
    quantity.className = "mt-1 text-xs text-slate-500";
    quantity.textContent = `${product.quantity} sold`;
    details.append(name, quantity);

    item.append(rank, details);
    topSellingList.appendChild(item);
  });
}

document.getElementById("totalProducts").textContent = String(products.length);
document.getElementById("totalOrders").textContent = String(orders.length);
document.getElementById("totalRevenue").textContent = formatCurrency(
  orders.reduce((revenue, order) => (
    String(order.status).toLowerCase() === "success" && Number.isFinite(Number(order.total))
      ? revenue + Number(order.total)
      : revenue
  ), 0)
);
document.getElementById("lowStockProducts").textContent = String(
  products.filter((product) => {
    const quantity = Number(product.quantity);
    return Number.isFinite(quantity) && quantity <= lowStockLimit;
  }).length
);

renderRecentOrders();
renderTopSellingProducts();
}

try {
  initializeDashboard();
  dashboardLoading.hidden = true;
  dashboardContent.hidden = false;
} catch (error) {
  dashboardLoading.hidden = true;
  dashboardError.textContent = `Unable to load dashboard: ${error instanceof Error ? error.message : String(error)}`;
  dashboardError.hidden = false;
}
