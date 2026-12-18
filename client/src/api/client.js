const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const details = Array.isArray(data?.errors)
      ? data.errors.map((error) => error.message).filter(Boolean).join(" ")
      : "";
    throw new ApiError(
      [data?.message || `Request failed (${response.status})`, details]
        .filter(Boolean)
        .join(": "),
      response.status,
      data?.errors || [],
    );
  }

  if (!data) {
    throw new ApiError("The server returned an invalid response.", response.status);
  }

  return data;
}
