const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

class ApiError extends Error {
  constructor(status) {
    super(messageFor(status));
    this.status = status;
  }
}

function messageFor(status) {
  if (status === 400) return "Invalid input. Please check what you typed.";
  if (status === 401) return "Invalid username or password.";
  if (status === 403) return "Your session has ended. Please log in again.";
  if (status === 409) return "That username is already taken.";
  return "Something went wrong. Please try again.";
}

async function request(path, { method = "GET", token, json, formData, responseType = "json" } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let body;
  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  } else if (formData) {
    body = formData;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { method, headers, body });
  } catch {
    throw new Error("Cannot reach the server. Check that the backend is running on port 8080.");
  }

  if (!response.ok) {
    throw new ApiError(response.status);
  }
  return responseType === "blob" ? response.blob() : response.json();
}

// ---- Login and register ----
export function register(username, password) {
  return request("/api/auth/register", { method: "POST", json: { username, password } });
}

export function login(username, password) {
  return request("/api/auth/login", { method: "POST", json: { username, password } });
}

// ---- Secure chat ----
export function encryptMessage(token, message) {
  return request("/api/chat/encrypt", { method: "POST", token, json: { message } });
}

export function decryptMessage(token, encryptedMessage, sharedKey) {
  return request("/api/chat/decrypt", { method: "POST", token, json: { encryptedMessage, sharedKey } });
}

export function getQrCode(token, sharedKey) {
  return request("/api/qr", { method: "POST", token, json: { sharedKey }, responseType: "blob" });
}

// ---- Image encryption ----
export function encryptImage(token, file) {
  const formData = new FormData();
  formData.append("file", file);
  return request("/api/image/encrypt", { method: "POST", token, formData });
}

export function decryptImage(token, encryptedImage, sharedKey) {
  return request("/api/image/decrypt", {
    method: "POST",
    token,
    json: { encryptedImage, sharedKey },
    responseType: "blob",
  });
}