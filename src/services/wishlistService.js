
import api from "../api/axios";

// Retrieve the customer's wishlist
export async function getWishlist(signal) {
  const response = await api.get("/wishlist", {
    signal,
  });

  return response.data.data;
}

// Check whether a product is in the wishlist
export async function getWishlistStatus(productId, signal) {
  const response = await api.get(
    `/wishlist/${productId}/status`,
    { signal }
  );

  return response.data.data;
}

// Add a product to the wishlist
export async function addToWishlist(productId) {
  const response = await api.post("/wishlist", {
    productId,
  });

  return response.data.data;
}

// Remove a product from the wishlist
export async function removeFromWishlist(productId) {
  const response = await api.delete(
    `/wishlist/${productId}`
  );

  return response.data.data;
}

// Clear the wishlist
export async function clearWishlist() {
  const response = await api.delete("/wishlist");

  return response.data.data;
}
