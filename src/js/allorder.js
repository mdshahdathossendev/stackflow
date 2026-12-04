const ordersTableBody = document.getElementById("ordersTableBody");
const ordersCount = document.getElementById("ordersCount");

function createOrderAction(label, className, handler) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", handler);
  return button;
}

function renderOrders() {
  const orders = window.OrderStore.getAllOrders();
  ordersCount.textContent = `${orders.length} ${orders.length === 1 ? "order" : "orders"}`;
  ordersTableBody.replaceChildren();

  if (orders.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 8;
    cell.className = "px-6 py-12 text-center text-sm text-slate-500";
    cell.textContent = "No orders yet. Orders placed from the storefront will appear here.";
    row.appendChild(cell);
    ordersTableBody.appendChild(row);
    return;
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
            renderOrders();
          } catch (error) {
            window.alert(error.message);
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
            renderOrders();
          } catch (error) {
            window.alert(error.message);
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
}

renderOrders();
