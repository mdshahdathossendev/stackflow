const ordersTableBody = document.getElementById("ordersTableBody");
const ordersCount = document.getElementById("ordersCount");
const orderFeedback = document.getElementById("orderFeedback");
const orderFilterIds = ["orderSearch", "orderStatusFilter", "dateFrom", "dateTo", "minOrderTotal", "maxOrderTotal", "orderSort"];

function showOrderFeedback(message, type) {
  orderFeedback.textContent = message;
  orderFeedback.hidden = false;
  orderFeedback.setAttribute("role", type === "error" ? "alert" : "status");
  orderFeedback.className = type === "error"
    ? "mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
    : "mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700";
}

function createOrderAction(label, className, handler) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", handler);
  return button;
}

function getFilteredOrders(orders) {
  const search = document.getElementById("orderSearch").value.trim().toLowerCase();
  const statusFilter = document.getElementById("orderStatusFilter").value;
  const dateFrom = document.getElementById("dateFrom").value;
  const dateTo = document.getElementById("dateTo").value;
  const minTotalValue = document.getElementById("minOrderTotal").value;
  const maxTotalValue = document.getElementById("maxOrderTotal").value;
  const minTotal = minTotalValue === "" ? null : Number(minTotalValue);
  const maxTotal = maxTotalValue === "" ? null : Number(maxTotalValue);
  const sortBy = document.getElementById("orderSort").value;

  const filteredOrders = orders.filter((order) => {
    const searchText = [
      order.id,
      order.customerName,
      order.customerPhone,
      order.customerAddress,
      order.productName
    ].join(" ").toLowerCase();
    const orderTotal = Number(order.total);
    const orderDate = new Date(order.createdAt);
    const orderDateKey = Number.isNaN(orderDate.getTime()) ? "" : orderDate.toISOString().slice(0, 10);
    const orderStatus = String(order.status || "Pending").toLowerCase();

    if (search && !searchText.includes(search)) return false;
    if (statusFilter && orderStatus !== statusFilter) return false;
    if (dateFrom && (!orderDateKey || orderDateKey < dateFrom)) return false;
    if (dateTo && (!orderDateKey || orderDateKey > dateTo)) return false;
    if (minTotal !== null && (!Number.isFinite(orderTotal) || orderTotal < minTotal)) return false;
    if (maxTotal !== null && (!Number.isFinite(orderTotal) || orderTotal > maxTotal)) return false;
    return true;
  });

  const orderDateValue = (order) => {
    const date = Date.parse(order.createdAt);
    return Number.isFinite(date) ? date : 0;
  };
  const sortFunctions = {
    newest: (left, right) => orderDateValue(right) - orderDateValue(left),
    oldest: (left, right) => orderDateValue(left) - orderDateValue(right),
    "total-desc": (left, right) => Number(right.total) - Number(left.total),
    "total-asc": (left, right) => Number(left.total) - Number(right.total)
  };

  return filteredOrders.sort(sortFunctions[sortBy] || sortFunctions.newest);
}

function renderOrders() {
  let allOrders;
  let orders;
  try {
    allOrders = window.OrderStore.getAllOrders();
    orders = getFilteredOrders(allOrders);
  } catch (error) {
    ordersCount.textContent = "Orders unavailable";
    ordersTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 8;
    cell.className = "px-6 py-12 text-center text-sm text-rose-700";
    cell.textContent = `Unable to load orders: ${error instanceof Error ? error.message : String(error)}`;
    row.appendChild(cell);
    ordersTableBody.appendChild(row);
    ordersTableBody.setAttribute("aria-busy", "false");
    showOrderFeedback(cell.textContent, "error");
    return false;
  }

  ordersCount.textContent = `Showing ${orders.length} of ${allOrders.length} ${allOrders.length === 1 ? "order" : "orders"}`;
  ordersTableBody.replaceChildren();
  ordersTableBody.setAttribute("aria-busy", "false");

  if (orders.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 8;
    cell.className = "px-6 py-12 text-center text-sm text-slate-500";
    cell.textContent = allOrders.length === 0
      ? "No orders yet. Orders placed from the storefront will appear here."
      : "No orders match these filters.";
    row.appendChild(cell);
    ordersTableBody.appendChild(row);
    return true;
  }

  orders.forEach((order) => {
    const row = document.createElement("tr");
    row.className = "hover:bg-slate-50";

    const idCell = document.createElement("td");
    idCell.className = "whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-800";
    idCell.textContent = `#${order.id}`;

    const customerCell = document.createElement("td");
    customerCell.className = "px-6 py-4";
    const customerName = document.createElement("p");
    customerName.className = "font-medium text-slate-900";
    customerName.textContent = order.customerName || "Customer";
    const customerDetails = document.createElement("p");
    customerDetails.className = "mt-1 max-w-xs truncate text-xs text-slate-500";
    customerDetails.textContent = `${order.customerPhone || ""} · ${order.customerAddress || ""}`;
    customerCell.append(customerName, customerDetails);

    const productCell = document.createElement("td");
    productCell.className = "px-6 py-4 text-sm text-slate-700";
    productCell.textContent = order.productName || "Product";

    const quantityCell = document.createElement("td");
    quantityCell.className = "whitespace-nowrap px-6 py-4 text-sm text-slate-600";
    quantityCell.textContent = String(order.quantity);

    const totalCell = document.createElement("td");
    totalCell.className = "whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-800";
    const total = Number(order.total);
    totalCell.textContent = Number.isFinite(total) ? `$${total.toFixed(2)}` : "—";

    const dateCell = document.createElement("td");
    dateCell.className = "whitespace-nowrap px-6 py-4 text-sm text-slate-500";
    const date = new Date(order.createdAt);
    dateCell.textContent = Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();

    const statusCell = document.createElement("td");
    statusCell.className = "whitespace-nowrap px-6 py-4";
    const status = document.createElement("span");
    const statusKey = String(order.status || "Pending").toLowerCase();
    status.className = statusKey === "success"
      ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
      : statusKey === "cancelled"
        ? "rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
        : "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700";
    status.textContent = statusKey === "success" ? "Success" : statusKey === "cancelled" ? "Cancelled" : "Pending";
    status.style.cssText = statusKey === "success"
      ? "display:inline-flex;padding:0.25rem 0.625rem;border-radius:9999px;background:#d1fae5;color:#047857;font-size:0.75rem;font-weight:500;line-height:1rem"
      : statusKey === "cancelled"
        ? "display:inline-flex;padding:0.25rem 0.625rem;border-radius:9999px;background:#ffe4e6;color:#be123c;font-size:0.75rem;font-weight:500;line-height:1rem"
        : "display:inline-flex;padding:0.25rem 0.625rem;border-radius:9999px;background:#fef3c7;color:#b45309;font-size:0.75rem;font-weight:500;line-height:1rem";
    statusCell.appendChild(status);

    const actionsCell = document.createElement("td");
    actionsCell.className = "whitespace-nowrap px-6 py-4";

    if (statusKey === "pending") {
      const actions = document.createElement("div");
      actions.className = "flex items-center gap-2";
      const cancelButton = createOrderAction(
        "Cancel",
        "rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 focus:outline-none focus:ring-4 focus:ring-rose-100",
        () => {
          if (!window.confirm(`Cancel order #${order.id} and return its quantity to stock?`)) {
            return;
          }

          try {
            window.OrderStore.cancelOrder(order.id);
            if (renderOrders()) {
              showOrderFeedback(`Order #${order.id} cancelled and stock restored.`, "success");
            }
          } catch (error) {
            showOrderFeedback(`Unable to cancel order: ${error instanceof Error ? error.message : String(error)}`, "error");
          }
        }
      );
      cancelButton.style.cssText = "display:inline-flex;align-items:center;justify-content:center;padding:0.5rem 0.75rem;border:1px solid #fecdd3;border-radius:0.5rem;background:#fff1f2;color:#be123c;font-size:0.75rem;font-weight:600;line-height:1rem";

      const successButton = createOrderAction(
        "Mark Success",
        "inline-flex min-w-[110px] justify-center rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100",
        () => {
          try {
            window.OrderStore.markOrderSuccessful(order.id);
            if (renderOrders()) {
              showOrderFeedback(`Order #${order.id} marked successful.`, "success");
            }
          } catch (error) {
            showOrderFeedback(`Unable to update order: ${error instanceof Error ? error.message : String(error)}`, "error");
          }
        }
      );
      successButton.style.cssText = "display:inline-flex;align-items:center;justify-content:center;min-width:6.875rem;padding:0.5rem 0.75rem;border:0;border-radius:0.5rem;background:#059669;color:#fff;font-size:0.75rem;font-weight:600;line-height:1rem";

      actions.append(cancelButton, successButton);
      actionsCell.appendChild(actions);
    } else {
      const finalStatus = document.createElement("span");
      finalStatus.className = statusKey === "success"
        ? "inline-flex rounded-lg bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-800"
        : statusKey === "cancelled"
          ? "inline-flex rounded-lg bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-800"
          : "text-slate-400";
      finalStatus.textContent = statusKey === "success" ? "Success" : statusKey === "cancelled" ? "Cancelled" : "—";
      if (statusKey === "success") {
        finalStatus.style.cssText = "display:inline-flex;padding:0.5rem 0.75rem;border-radius:0.5rem;background:#d1fae5;color:#065f46;font-size:0.75rem;font-weight:600;line-height:1rem";
      } else if (statusKey === "cancelled") {
        finalStatus.style.cssText = "display:inline-flex;padding:0.5rem 0.75rem;border:1px solid #fecdd3;border-radius:0.5rem;background:#fff1f2;color:#9f1239;font-size:0.75rem;font-weight:600;line-height:1rem";
      }
      actionsCell.appendChild(finalStatus);
    }

    row.append(idCell, statusCell, actionsCell, customerCell, productCell, quantityCell, totalCell, dateCell);
    ordersTableBody.appendChild(row);
  });
  return true;
}

renderOrders();

orderFilterIds.forEach((id) => {
  const filter = document.getElementById(id);
  filter.addEventListener(filter.tagName === "INPUT" ? "input" : "change", renderOrders);
});

document.getElementById("clearOrderFilters").addEventListener("click", () => {
  document.getElementById("orderSearch").value = "";
  document.getElementById("orderStatusFilter").value = "";
  document.getElementById("dateFrom").value = "";
  document.getElementById("dateTo").value = "";
  document.getElementById("minOrderTotal").value = "";
  document.getElementById("maxOrderTotal").value = "";
  document.getElementById("orderSort").value = "newest";
  renderOrders();
});
