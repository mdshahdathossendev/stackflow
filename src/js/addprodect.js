const productForm = document.getElementById("productForm");
const feedback = document.getElementById("productFormFeedback");
const submitButton = productForm.querySelector('button[type="submit"]');
const productId = new URLSearchParams(window.location.search).get("id");
const productFields = ["productName", "category", "sku", "price", "quantity", "imageUrl", "description"];
let canSubmit = true;
let isSubmitting = false;

function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.hidden = false;
    feedback.setAttribute("role", type === "error" ? "alert" : "status");
    feedback.className = type === "error"
        ? "mx-6 mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:mx-8"
        : type === "loading"
            ? "mx-6 mt-6 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-700 sm:mx-8"
            : "mx-6 mt-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 sm:mx-8";
}

if (productId !== null) {
    showFeedback("Loading product...", "loading");
    try {
        const product = window.ProductStore.getAllProducts().find((item) => String(item.id) === productId);

        if (!product) {
            throw new Error(`Product with ID "${productId}" was not found.`);
        }

        productFields.forEach((field) => {
            productForm.elements.namedItem(field).value = product[field] ?? "";
        });

        document.getElementById("pageTitle").textContent = "Edit Product";
        document.getElementById("formTitle").textContent = "Update product details";
        document.getElementById("formDescription").textContent = "Make your changes below, then save the updated product.";
        document.getElementById("cancelProduct").href = "./allproduct.html";
        submitButton.textContent = "Update Product";
        document.title = "Edit Product | Admin Panel";
        feedback.hidden = true;
    } catch (error) {
        canSubmit = false;
        submitButton.disabled = true;
        showFeedback(`Unable to load product: ${error instanceof Error ? error.message : String(error)}`, "error");
    }
}

productForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!canSubmit || isSubmitting) {
        return;
    }

    const formData = new FormData(productForm);
    const product = {
        id: productId === null ? Date.now() : Number(productId),
        productName: formData.get("productName"),
        category: formData.get("category"),
        sku: formData.get("sku"),
        price: Number(formData.get("price")),
        quantity: Number(formData.get("quantity")),
        imageUrl: formData.get("imageUrl"),
        description: formData.get("description")
    };

    isSubmitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";
    showFeedback("Saving product...", "loading");

    try {
        if (productId === null) {
            window.ProductStore.addProduct(product);
            productForm.reset();
            showFeedback("Product added successfully.", "success");
        } else {
            window.ProductStore.updateProduct(productId, product);
            showFeedback("Product updated successfully.", "success");
        }

        console.log(product);
    } catch (error) {
        showFeedback(`Unable to save product: ${error instanceof Error ? error.message : String(error)}`, "error");
    } finally {
        isSubmitting = false;
        submitButton.disabled = false;
        submitButton.textContent = productId === null ? "Save Product" : "Update Product";
    }
});
