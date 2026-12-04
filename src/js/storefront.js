const productsGrid = document.getElementById("productsGrid");
const emptyCatalog = document.getElementById("emptyCatalog");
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
  card.className = "flex h-[440px] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg";

  const imageArea = document.createElement("div");
  imageArea.className = "flex h-52 shrink-0 items-center justify-center overflow-hidden bg-slate-100";
  const imageUrl = getSafeImageUrl(product.imageUrl);
  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = product.productName || "Product image";
    image.className = "h-full w-full object-cover";
    image.addEventListener("error", () => image.remove(), { once: true });
    imageArea.appendChild(image);
  } else {
    const placeholder = document.createElement("span");
    placeholder.className = "text-sm font-medium text-slate-400";
    placeholder.textContent = "Product image";
    imageArea.appendChild(placeholder);
  }

  const details = document.createElement("div");
  details.className = "flex flex-1 flex-col p-5";

  const category = document.createElement("p");
  category.className = "truncate text-xs font-semibold uppercase tracking-wide text-indigo-600";
  category.textContent = product.category || "Product";

  const name = document.createElement("h2");
  name.className = "mt-2 truncate text-lg font-semibold text-slate-900";
  name.textContent = product.productName || "Unnamed product";

  const description = document.createElement("p");
  description.className = "mt-2 h-10 overflow-hidden text-sm leading-5 text-slate-500";
  description.textContent = product.description || "A great addition to your everyday essentials.";

  const priceAndStock = document.createElement("div");
  priceAndStock.className = "mt-4 flex items-center justify-between";
  const price = document.createElement("p");
  price.className = "text-xl font-bold text-slate-900";
  price.textContent = formatPrice(product.price);

  const stockCount = Number(product.quantity);
  const stock = document.createElement("span");
  stock.className = stockCount > 0
    ? "whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
    : "whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500";
  stock.textContent = stockCount > 0 ? `${stockCount} in stock` : "Out of stock";
  priceAndStock.append(price, stock);

  const orderControls = document.createElement("div");
  orderControls.className = "mt-auto flex items-end gap-3 pt-5";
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
  quantityInput.className = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100";
  quantityLabel.appendChild(quantityInput);
  quantityField.appendChild(quantityLabel);

  const orderButton = document.createElement("button");
  orderButton.type = "button";
  orderButton.disabled = stockCount < 1;
  orderButton.className = "rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-300";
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
  const products = window.ProductStore.getAllProducts();
  productsGrid.replaceChildren();
  emptyCatalog.hidden = products.length > 0;
  products.forEach((product) => productsGrid.appendChild(createProductCard(product)));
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
    checkoutForm.reset();
    selectedProduct = null;
    selectedQuantity = 0;
    renderProducts();
  } catch (error) {
    checkoutError.textContent = error.message;
    checkoutError.hidden = false;
  }
});

document.getElementById("cancelCheckout").addEventListener("click", () => checkoutDialog.close());
document.getElementById("cancelCheckoutSecondary").addEventListener("click", () => checkoutDialog.close());

renderProducts();
