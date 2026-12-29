import api from "../api/axios";


// Retrieve all saved delivery addresses
export async function getDeliveryAddresses(signal) {
  const response = await api.get(
    "/delivery-addresses",
    { signal }
  );

  return response.data.data;
}


// Retrieve a specific delivery address
export async function getDeliveryAddressById(
  addressId,
  signal
) {
  const response = await api.get(
    `/delivery-addresses/${addressId}`,
    { signal }
  );

  return response.data.data;
}


// Create a delivery address
export async function createDeliveryAddress(address) {
  const response = await api.post(
    "/delivery-addresses",
    address
  );

  return response.data;
}


// Update an existing delivery address
export async function updateDeliveryAddress(
  addressId,
  address
) {
  const response = await api.put(
    `/delivery-addresses/${addressId}`,
    address
  );

  return response.data;
}


// Set the default delivery address
export async function setDefaultDeliveryAddress(
  addressId
) {
  const response = await api.patch(
    `/delivery-addresses/${addressId}/default`
  );

  return response.data;
}


// Delete a delivery address
export async function deleteDeliveryAddress(addressId) {
  const response = await api.delete(
    `/delivery-addresses/${addressId}`
  );

  return response.data;
}