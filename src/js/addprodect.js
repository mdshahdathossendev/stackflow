
const productForm = document.getElementById("productForm");
const productId = new URLSearchParams(window.location.search).get("id");
const productFields = ["productName", "category", "sku", "price", "quantity", "imageUrl", "description"];

if (productId !== null) {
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
    productForm.querySelector('button[type="submit"]').textContent = "Update Product";
    document.title = "Edit Product | Admin Panel";
}

productForm.addEventListener("submit", function(event) {
    event.preventDefault();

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

    if (productId === null) {
        window.ProductStore.addProduct(product);
        alert("Product added successfully!");
        productForm.reset();
    } else {
        window.ProductStore.updateProduct(productId, product);
        alert("Product updated successfully!");
        window.location.href = "./allproduct.html";
    }

    console.log(product);
});
