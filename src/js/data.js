(function () {
  const productStorageKey = "products";
  const orderStorageKey = "orders";

  function getAllProducts() {
    const storedProducts = localStorage.getItem(productStorageKey);

    if (storedProducts === null) {
      return [];
    }

    const products = JSON.parse(storedProducts);

    if (!Array.isArray(products)) {
      throw new TypeError("Stored products data must be an array.");
    }

    return products;
  }

  function addProduct(product) {
    const products = getAllProducts();
    products.push(product);
    localStorage.setItem(productStorageKey, JSON.stringify(products));
  }

  function updateProduct(productId, updates) {
    const products = getAllProducts();
    const productIndex = products.findIndex((product) => String(product.id) === String(productId));

    if (productIndex === -1) {
      throw new Error(`Product with ID "${productId}" was not found.`);
    }

    products[productIndex] = {
      ...products[productIndex],
      ...updates,
      id: products[productIndex].id
    };
    localStorage.setItem(productStorageKey, JSON.stringify(products));
  }

  function deleteProduct(productId) {
    const products = getAllProducts();
    const remainingProducts = products.filter((product) => String(product.id) !== String(productId));

    if (remainingProducts.length === products.length) {
      throw new Error(`Product with ID "${productId}" was not found.`);
    }

    localStorage.setItem(productStorageKey, JSON.stringify(remainingProducts));
  }

  function getAllOrders() {
    const storedOrders = localStorage.getItem(orderStorageKey);

    if (storedOrders === null) {
      return [];
    }

    const orders = JSON.parse(storedOrders);

    if (!Array.isArray(orders)) {
      throw new TypeError("Stored orders data must be an array.");
    }

    return orders;
  }

  function placeOrder(productId, quantity, customer) {
    const orders = getAllOrders();
    const products = getAllProducts();
    const product = products.find((item) => String(item.id) === String(productId));

    if (!product) {
      throw new Error(`Product with ID "${productId}" was not found.`);
    }

    const availableQuantity = Number(product.quantity);
    const unitPrice = Number(product.price);
    const customerName = String(customer.name).trim();
    const customerPhone = String(customer.phone).trim();
    const customerAddress = String(customer.address).trim();

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new RangeError("Order quantity must be a positive whole number.");
    }

    if (!Number.isInteger(availableQuantity) || quantity > availableQuantity) {
      throw new RangeError("The requested quantity is not available in stock.");
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new TypeError("Product price must be a valid non-negative number.");
    }

    if (!customerName || !customerPhone || !customerAddress) {
      throw new TypeError("Customer name, phone, and address are required.");
    }

    const order = {
      id: Date.now(),
      productId: product.id,
      productName: product.productName,
      quantity,
      unitPrice,
      total: unitPrice * quantity,
      customerName,
      customerPhone,
      customerAddress,
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    product.quantity = availableQuantity - quantity;
    localStorage.setItem(productStorageKey, JSON.stringify(products));
    orders.unshift(order);
    localStorage.setItem(orderStorageKey, JSON.stringify(orders));

    return order;
  }

  function getPendingOrder(orders, orderId) {
    const order = orders.find((item) => String(item.id) === String(orderId));

    if (!order) {
      throw new Error(`Order with ID "${orderId}" was not found.`);
    }

    const status = String(order.status || "Pending");
    if (status.toLowerCase() !== "pending") {
      throw new Error(`Order "${orderId}" is already ${status.toLowerCase()}.`);
    }

    return order;
  }

  function markOrderSuccessful(orderId) {
    const orders = getAllOrders();
    const order = getPendingOrder(orders, orderId);
    order.status = "Success";
    order.completedAt = new Date().toISOString();
    localStorage.setItem(orderStorageKey, JSON.stringify(orders));
    return order;
  }

  function cancelOrder(orderId) {
    const orders = getAllOrders();
    const order = getPendingOrder(orders, orderId);
    const products = getAllProducts();
    const product = products.find((item) => String(item.id) === String(order.productId));

    if (!product) {
      throw new Error(`Product "${order.productName}" no longer exists, so its stock cannot be restored.`);
    }

    const quantity = Number(order.quantity);
    const availableQuantity = Number(product.quantity);

    if (!Number.isInteger(quantity) || quantity < 1 || !Number.isInteger(availableQuantity)) {
      throw new TypeError("Order or product stock data is invalid; stock was not changed.");
    }

    product.quantity = availableQuantity + quantity;
    order.status = "Cancelled";
    order.cancelledAt = new Date().toISOString();

    localStorage.setItem(productStorageKey, JSON.stringify(products));
    localStorage.setItem(orderStorageKey, JSON.stringify(orders));
    return order;
  }

  window.ProductStore = Object.freeze({
    getAllProducts,
    addProduct,
    updateProduct,
    deleteProduct
  });

  window.OrderStore = Object.freeze({
    getAllOrders,
    placeOrder,
    markOrderSuccessful,
    cancelOrder
  });
})();