const AUTH_STORAGE_KEY = "gadgethub_auth";

export const AUTH_CHANGED_EVENT = "gadgethub:auth-changed";


// Check whether an authentication session is valid
export function isSessionValid(session) {
  if (
    !session?.token ||
    !session?.userId ||
    !session?.expiresAt ||
    !["Admin", "Customer"].includes(session.role)
  ) {
    return false;
  }

  const expiryTime = Date.parse(session.expiresAt);

  return (
    Number.isFinite(expiryTime) &&
    expiryTime > Date.now()
  );
}


// Retrieve the stored authentication session
export function getAuthSession() {
  try {
    const storedSession = sessionStorage.getItem(
      AUTH_STORAGE_KEY
    );

    if (!storedSession) {
      return null;
    }

    const session = JSON.parse(storedSession);

    if (!isSessionValid(session)) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}


// Save the authentication session
export function saveAuthSession(session) {
  if (!isSessionValid(session)) {
    throw new Error("Invalid authentication session.");
  }

  sessionStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify(session)
  );

  window.dispatchEvent(
    new Event(AUTH_CHANGED_EVENT)
  );
}


// Remove the authentication session
export function clearAuthSession() {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);

  window.dispatchEvent(
    new Event(AUTH_CHANGED_EVENT)
  );
}


// Retrieve only the access token
export function getAccessToken() {
  return getAuthSession()?.token ?? null;
}