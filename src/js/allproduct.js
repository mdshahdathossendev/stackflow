const productsTableBody = document.getElementById("productsTableBody");
const productsCount = document.getElementById("productsCount");

function createActionIcon(paths) {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("stroke-width", "1.8");
  icon.setAttribute("stroke-linecap", "round");
  icon.setAttribute("stroke-linejoin", "round");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("class", "h-4 w-4");

  paths.forEach((pathData) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    icon.appendChild(path);
  });

  return icon;
}

function createActionLabel(text) {
  const label = document.createElement("span");
  label.textContent = text;
  return label;
}

function renderProducts() {
  const products = window.ProductStore.getAllProducts();
  productsCount.textContent = `${products.length} ${products.length === 1 ? "product" : "products"}`;
  productsTableBody.replaceChildren();

  if (products.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "px-6 py-12 text-center text-sm text-slate-500";
    cell.textContent = "No products yet. Add your first product to see it here.";
    row.appendChild(cell);
    productsTableBody.appendChild(row);
    return;
  }

  const categories = {
    clothing: "Clothing",
    electronics: "Electronics",
    home: "Home & Living",
    accessories: "Accessories",
    other: "Other"
  };

  products.forEach((product) => {
    const row = document.createElement("tr");
    row.className = "hover:bg-slate-50";

    const nameCell = document.createElement("td");
    nameCell.className = "px-6 py-4";
    const name = document.createElement("p");
    name.className = "font-medium text-slate-900";
    name.textContent = product.productName || "Unnamed product";
    nameCell.appendChild(name);
    if (product.description) {
      const description = document.createElement("p");
      description.className = "mt-1 max-w-xs truncate text-xs text-slate-500";
      description.textContent = product.description;
      nameCell.appendChild(description);
    }

    const skuCell = document.createElement("td");
    skuCell.className = "whitespace-nowrap px-6 py-4 text-sm text-slate-500";
    skuCell.textContent = product.sku || "—";

    const categoryCell = document.createElement("td");
    categoryCell.className = "whitespace-nowrap px-6 py-4 text-sm text-slate-600";
    categoryCell.textContent = categories[product.category] || product.category || "—";

    const priceCell = document.createElement("td");
    priceCell.className = "whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-800";
    const price = Number(product.price);
    priceCell.textContent = Number.isFinite(price) ? `$${price.toFixed(2)}` : "—";

    const quantityCell = document.createElement("td");
    quantityCell.className = "whitespace-nowrap px-6 py-4 text-sm text-slate-600";
    quantityCell.textContent = Number.isFinite(Number(product.quantity)) ? String(product.quantity) : "—";

    const actionsCell = document.createElement("td");
    actionsCell.className = "whitespace-nowrap px-6 py-4 text-right text-sm";

    const actions = document.createElement("div");
    actions.className = "inline-flex items-center gap-2";

    const editLink = document.createElement("a");
    editLink.href = `./addprodect.html?id=${encodeURIComponent(String(product.id))}`;
    editLink.className = "inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-100 focus:outline-none focus:ring-4 focus:ring-indigo-100";
    editLink.setAttribute("aria-label", `Edit ${product.productName || "product"}`);
    editLink.append(
      createActionIcon(["M12 20h9", "M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"]),
      createActionLabel("Edit")
    );

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-100 focus:outline-none focus:ring-4 focus:ring-rose-100";
    deleteButton.setAttribute("aria-label", `Delete ${product.productName || "product"}`);
    deleteButton.append(
      createActionIcon(["M3 6h18", "M8 6V4h8v2", "M19 6l-1 14H6L5 6", "M10 11v5", "M14 11v5"]),
      createActionLabel("Delete")
    );
    deleteButton.addEventListener("click", () => {
      if (window.confirm(`Delete "${product.productName || "this product"}"?`)) {
        window.ProductStore.deleteProduct(product.id);
        renderProducts();
      }
    });

    actions.append(editLink, deleteButton);
    actionsCell.appendChild(actions);
    row.append(nameCell, skuCell, categoryCell, priceCell, quantityCell, actionsCell);
    productsTableBody.appendChild(row);
  });
}

renderProducts();
