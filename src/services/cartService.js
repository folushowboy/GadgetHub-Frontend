import api from "../api/axios";

// Retrieve the customer's cart
export async function getCart(signal) {
  const response = await api.get("/cart", {
    signal,
  });

  return response.data.data;
}

// Add a product variant to the cart
export async function addToCart(cartItem) {
  const response = await api.post(
    "/cart/items",
    cartItem
  );

  return response.data.data;
}

// Update a cart item's quantity
export async function updateCartItem(
  productVariantId,
  cartItem
) {
  const response = await api.put(
    `/cart/items/${productVariantId}`,
    cartItem
  );

  return response.data.data;
}

// Remove a product variant from the cart
export async function removeCartItem(productVariantId) {
  const response = await api.delete(
    `/cart/items/${productVariantId}`
  );

  return response.data.data;
}

// Clear the customer's cart
export async function clearCart() {
  const response = await api.delete("/cart");

  return response.data.data;
}