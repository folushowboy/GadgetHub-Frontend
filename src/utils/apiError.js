export function getApiErrorMessage(
  error,
  fallback = "Something went wrong. Please try again."
) {
  const status = error?.response?.status;
  const data = error?.response?.data;


  // Request timeout
  if (
    error?.code === "ECONNABORTED" ||
    error?.code === "ETIMEDOUT"
  ) {
    return "The request timed out. Please try again.";
  }


  // Network or server connectivity error
  if (!error?.response) {
    return "Unable to connect to the server. Please check your connection and try again.";
  }


  // Rate limiting
  if (status === 429) {
    return "Too many requests. Please wait before trying again.";
  }


  // Internal server errors
  if (status >= 500) {
    return "The server is temporarily unavailable. Please try again later.";
  }


  // ASP.NET Core DTO validation errors
  if (
    data?.errors &&
    typeof data.errors === "object"
  ) {
    const validationErrors = Object.values(
      data.errors
    )
      .flat()
      .filter(
        (message) =>
          typeof message === "string" &&
          message.trim()
      );

    if (validationErrors.length > 0) {
      return validationErrors.join(" ");
    }
  }


  // Custom backend error message
  if (
    typeof data?.message === "string" &&
    data.message.trim()
  ) {
    return data.message;
  }


  if (status === 401) {
    return "Authentication is required. Please log in.";
  }

  if (status === 403) {
    return "You do not have permission to perform this action.";
  }

  if (status === 404) {
    return "The requested resource was not found.";
  }

  return fallback;
}