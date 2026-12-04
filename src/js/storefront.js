const productsGrid = document.getElementById("productsGrid");
const emptyCatalog = document.getElementById("emptyCatalog");
const productsLoading = document.getElementById("productsLoading");
const storeError = document.getElementById("storeError");
const checkoutDialog = document.getElementById("checkoutDialog");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutSummary = document.getElementById("checkoutSummary");
const checkoutError = document.getElementById("checkoutError");
const storeMessage = document.getElementById("storeMessage");
let selectedProduct = null;
let selectedQuantity = 0;

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(Number(value));
}

function getSafeImageUrl(value) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "group flex h-[440px] w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl";

  const imageArea = document.createElement("div");
  imageArea.className = "relative flex h-44 shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50 p-5";
  const showImagePlaceholder = () => {
    const placeholder = document.createElement("span");
    placeholder.className = "rounded-xl border border-dashed border-slate-300 bg-white/80 px-4 py-8 text-center text-sm font-medium text-slate-400";
    placeholder.textContent = "Product image unavailable";
    imageArea.replaceChildren(placeholder);
  };
  const imageUrl = getSafeImageUrl(product.imageUrl);
  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = product.productName || "Product image";
    image.className = "h-full w-full object-contain transition-transform duration-300 group-hover:scale-105";
    image.addEventListener("error", showImagePlaceholder, { once: true });
    imageArea.appendChild(image);
  } else {
    showImagePlaceholder();
  }

  const details = document.createElement("div");
  details.className = "flex flex-1 flex-col p-4";

  const category = document.createElement("p");
  category.className = "inline-flex max-w-full truncate rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-indigo-700";
  category.textContent = product.category || "Product";

  const name = document.createElement("h2");
  name.className = "mt-2 line-clamp-2 min-h-12 text-base font-semibold leading-6 text-slate-900";
  name.textContent = product.productName || "Unnamed product";

  const description = document.createElement("p");
  description.className = "mt-1.5 line-clamp-2 h-10 text-sm leading-5 text-slate-500";
  description.textContent = product.description || "A great addition to your everyday essentials.";

  const priceAndStock = document.createElement("div");
  priceAndStock.className = "mt-3 flex items-center justify-between gap-2";
  const price = document.createElement("p");
  price.className = "text-lg font-bold text-slate-900 sm:text-xl";
  price.textContent = formatPrice(product.price);

  const stockCount = Number(product.quantity);
  const stock = document.createElement("span");
  stock.className = stockCount > 0
    ? "whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
    : "whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500";
  stock.textContent = stockCount > 0 ? `${stockCount} in stock` : "Out of stock";
  priceAndStock.append(price, stock);

  const orderControls = document.createElement("div");
  orderControls.className = "mt-auto flex items-end gap-2 pt-3";
  const quantityField = document.createElement("div");
  quantityField.className = "min-w-0 flex-1";
  const quantityLabel = document.createElement("label");
  quantityLabel.className = "mb-1.5 block text-xs font-medium text-slate-600";
  quantityLabel.textContent = "Quantity";
  const quantityInput = document.createElement("input");
  quantityInput.type = "number";
  quantityInput.min = "1";
  quantityInput.max = String(Math.max(0, stockCount));
  quantityInput.step = "1";
  quantityInput.value = "1";
  quantityInput.required = true;
  quantityInput.disabled = stockCount < 1;
  quantityInput.className = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100";
  quantityLabel.appendChild(quantityInput);
  quantityField.appendChild(quantityLabel);

  const orderButton = document.createElement("button");
  orderButton.type = "button";
  orderButton.disabled = stockCount < 1;
  orderButton.className = "shrink-0 whitespace-nowrap rounded-lg bg-indigo-600 px-2.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-300";
  orderButton.textContent = "Order now";
  orderButton.addEventListener("click", () => {
    if (!quantityInput.reportValidity()) {
      return;
    }

    selectedProduct = product;
    selectedQuantity = Number(quantityInput.value);
    checkoutSummary.textContent = `${product.productName} × ${selectedQuantity} — ${formatPrice(Number(product.price) * selectedQuantity)}`;
    checkoutError.hidden = true;
    checkoutError.textContent = "";
    checkoutForm.reset();
    checkoutDialog.showModal();
  });

  orderControls.append(quantityField, orderButton);
  details.append(category, name, description, priceAndStock, orderControls);
  card.append(imageArea, details);

  return card;
}

function renderProducts() {
  try {
    const products = window.ProductStore.getAllProducts();
    productsGrid.replaceChildren();
    products.forEach((product) => productsGrid.appendChild(createProductCard(product)));
    productsGrid.hidden = false;
    productsGrid.setAttribute("aria-busy", "false");
    emptyCatalog.hidden = products.length > 0;
    productsLoading.hidden = true;
    storeError.hidden = true;
  } catch (error) {
    productsGrid.replaceChildren();
    productsGrid.hidden = true;
    productsGrid.setAttribute("aria-busy", "false");
    emptyCatalog.hidden = true;
    productsLoading.hidden = true;
    storeError.textContent = `Unable to load products: ${error instanceof Error ? error.message : String(error)}`;
    storeError.hidden = false;
  }
}

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!selectedProduct) {
    checkoutError.textContent = "Choose a product before placing an order.";
    checkoutError.hidden = false;
    return;
  }

  const formData = new FormData(checkoutForm);

  try {
    const order = window.OrderStore.placeOrder(selectedProduct.id, selectedQuantity, {
      name: formData.get("customerName"),
      phone: formData.get("customerPhone"),
      address: formData.get("customerAddress")
    });

    checkoutDialog.close();
    storeMessage.textContent = `Order #${order.id} placed successfully.`;
    storeError.hidden = true;
    checkoutForm.reset();
    selectedProduct = null;
    selectedQuantity = 0;
    renderProducts();
  } catch (error) {
    checkoutError.textContent = error instanceof Error ? error.message : String(error);
    checkoutError.hidden = false;
  }
});

document.getElementById("cancelCheckout").addEventListener("click", () => checkoutDialog.close());
document.getElementById("cancelCheckoutSecondary").addEventListener("click", () => checkoutDialog.close());

renderProducts();
