const productsTableBody = document.getElementById("productsTableBody");
const productsCount = document.getElementById("productsCount");
const productFeedback = document.getElementById("productFeedback");
const productFilterIds = ["productSearch", "categoryFilter", "stockFilter", "minPrice", "maxPrice", "productSort"];

function showProductFeedback(message, type) {
  productFeedback.textContent = message;
  productFeedback.hidden = false;
  productFeedback.setAttribute("role", type === "error" ? "alert" : "status");
  productFeedback.className = type === "error"
    ? "mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
    : "mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700";
}

function getFilteredProducts(products) {
  const search = document.getElementById("productSearch").value.trim().toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const stockFilter = document.getElementById("stockFilter").value;
  const minPriceValue = document.getElementById("minPrice").value;
  const maxPriceValue = document.getElementById("maxPrice").value;
  const minPrice = minPriceValue === "" ? null : Number(minPriceValue);
  const maxPrice = maxPriceValue === "" ? null : Number(maxPriceValue);
  const sortBy = document.getElementById("productSort").value;

  const filteredProducts = products.filter((product) => {
    const productSearchText = [
      product.productName,
      product.sku,
      product.description
    ].join(" ").toLowerCase();
    const price = Number(product.price);
    const quantity = Number(product.quantity);

    if (search && !productSearchText.includes(search)) return false;
    if (category && product.category !== category) return false;
    if (minPrice !== null && (!Number.isFinite(price) || price < minPrice)) return false;
    if (maxPrice !== null && (!Number.isFinite(price) || price > maxPrice)) return false;
    if (stockFilter === "in-stock" && !(quantity > 0)) return false;
    if (stockFilter === "low" && (!Number.isFinite(quantity) || quantity < 1 || quantity > 5)) return false;
    if (stockFilter === "out" && !(quantity <= 0)) return false;
    return true;
  });

  const sortFunctions = {
    newest: (left, right) => Number(right.id) - Number(left.id),
    oldest: (left, right) => Number(left.id) - Number(right.id),
    "name-asc": (left, right) => String(left.productName || "").localeCompare(String(right.productName || "")),
    "name-desc": (left, right) => String(right.productName || "").localeCompare(String(left.productName || "")),
    "price-asc": (left, right) => Number(left.price) - Number(right.price),
    "price-desc": (left, right) => Number(right.price) - Number(left.price),
    "stock-asc": (left, right) => Number(left.quantity) - Number(right.quantity),
    "stock-desc": (left, right) => Number(right.quantity) - Number(left.quantity)
  };

  return filteredProducts.sort(sortFunctions[sortBy] || sortFunctions.newest);
}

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
  let allProducts;
  let products;
  try {
    allProducts = window.ProductStore.getAllProducts();
    products = getFilteredProducts(allProducts);
  } catch (error) {
    productsCount.textContent = "Products unavailable";
    productsTableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "px-6 py-12 text-center text-sm text-rose-700";
    cell.textContent = `Unable to load products: ${error instanceof Error ? error.message : String(error)}`;
    row.appendChild(cell);
    productsTableBody.appendChild(row);
    productsTableBody.setAttribute("aria-busy", "false");
    showProductFeedback(cell.textContent, "error");
    return false;
  }

  productsCount.textContent = `Showing ${products.length} of ${allProducts.length} ${allProducts.length === 1 ? "product" : "products"}`;
  productsTableBody.replaceChildren();
  productsTableBody.setAttribute("aria-busy", "false");

  if (products.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "px-6 py-12 text-center text-sm text-slate-500";
    cell.textContent = allProducts.length === 0
      ? "No products yet. Add your first product to see it here."
      : "No products match these filters.";
    row.appendChild(cell);
    productsTableBody.appendChild(row);
    return true;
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
        try {
          window.ProductStore.deleteProduct(product.id);
          if (renderProducts()) {
            showProductFeedback("Product deleted successfully.", "success");
          }
        } catch (error) {
          showProductFeedback(`Unable to delete product: ${error instanceof Error ? error.message : String(error)}`, "error");
        }
      }
    });

    actions.append(editLink, deleteButton);
    actionsCell.appendChild(actions);
    row.append(nameCell, skuCell, categoryCell, priceCell, quantityCell, actionsCell);
    productsTableBody.appendChild(row);
  });
  return true;
}

renderProducts();

productFilterIds.forEach((id) => {
  const filter = document.getElementById(id);
  filter.addEventListener(filter.tagName === "INPUT" ? "input" : "change", renderProducts);
});

document.getElementById("clearProductFilters").addEventListener("click", () => {
  document.getElementById("productSearch").value = "";
  document.getElementById("categoryFilter").value = "";
  document.getElementById("stockFilter").value = "";
  document.getElementById("minPrice").value = "";
  document.getElementById("maxPrice").value = "";
  document.getElementById("productSort").value = "newest";
  renderProducts();
});
