function getStorageKey(userId) {
  return `gadgethub:checkout:${userId}`;
}


// Retrieve an existing checkout attempt
export function getCheckoutAttempt(userId) {
  const value = sessionStorage.getItem(
    getStorageKey(userId)
  );

  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    sessionStorage.removeItem(
      getStorageKey(userId)
    );

    return null;
  }
}


// Create or retrieve a checkout attempt
export function getOrCreateCheckoutAttempt(
  userId,
  payload
) {
  const existing = getCheckoutAttempt(userId);

  if (existing) {
    const matches =
      existing.deliveryAddressId ===
        payload.deliveryAddressId &&

      existing.expectedCartVersion ===
        payload.expectedCartVersion &&

      existing.expectedTotalAmount ===
        payload.expectedTotalAmount;

    if (!matches) {
      throw new Error(
        "An unresolved checkout attempt already exists."
      );
    }

    return existing;
  }

  const attempt = {
    ...payload,

    idempotencyKey: crypto.randomUUID(),
  };

  sessionStorage.setItem(
    getStorageKey(userId),
    JSON.stringify(attempt)
  );

  return attempt;
}


// Clear a resolved checkout attempt
export function clearCheckoutAttempt(userId) {
  sessionStorage.removeItem(
    getStorageKey(userId)
  );
}