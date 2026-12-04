const ordersTableBody = document.getElementById("ordersTableBody");
const ordersCount = document.getElementById("ordersCount");
const orders = window.OrderStore.getAllOrders();

ordersCount.textContent = `${orders.length} ${orders.length === 1 ? "order" : "orders"}`;

if (orders.length === 0) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = 7;
  cell.className = "px-6 py-12 text-center text-sm text-slate-500";
  cell.textContent = "No orders yet. Orders placed from the storefront will appear here.";
  row.appendChild(cell);
  ordersTableBody.appendChild(row);
} else {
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
    status.className = "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700";
    status.textContent = order.status || "Pending";
    statusCell.appendChild(status);

    row.append(idCell, customerCell, productCell, quantityCell, totalCell, dateCell, statusCell);
    ordersTableBody.appendChild(row);
  });
}
