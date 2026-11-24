/* ============================================================
   World Bank inflation data (existing code, unchanged).
   This is an outside service: never send our login token to it.
   ============================================================ */
const BASE_URL = "https://api.worldbank.org/v2";

export async function getInflation(signal) {
  const url = `${BASE_URL}/country/KE/indicator/FP.CPI.TOTL.ZG?format=json&per_page=100`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);

  const json = await res.json();
  const rows = json[1];
  if (!Array.isArray(rows)) throw new Error("No inflation data returned");

  return rows
    .filter((row) => row.value !== null)
    .map((row) => ({ date: row.date, value: row.value }))
    .sort((a, b) => Number(a.date) - Number(b.date));
}

/* ============================================================
   Bajeti Bora backend (API_CONTRACT.md)
   Every call below sends: Authorization: Bearer <access_token>
   ============================================================ */
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const TOKEN_KEY = "access_token";
const USER_KEY = "bajeti_bora_user";

// Fired when the server rejects our token, so AuthContext can log the user out.
export const AUTH_LOGOUT_EVENT = "bajeti:logout";

/* ---------- Session storage (localStorage can fail, so every call is guarded) ---------- */
export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* storage unavailable: the user stays logged in until the tab closes */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    /* nothing to clear */
  }
}

/* ---------- Errors ---------- */
export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details || null; // field errors: { email: ["..."] }
  }
}

/* ---------- One request helper: every call to OUR backend goes through here ---------- */
async function request(path, { method = "GET", body, signal, auth = true } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      signal,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err; // useFetch ignores cancelled requests
    throw new ApiError(
      "Cannot reach the server. Check your connection and try again.",
      0
    );
  }

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    // 401 = missing or expired token, 422 = malformed token (see API_CONTRACT.md)
    if ((res.status === 401 || res.status === 422) && token) {
      clearSession();
      window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT));
    }
    const message =
      (data && (data.error || data.msg)) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status, data && data.details);
  }

  return data;
}

/* ---------- Auth (API_CONTRACT.md, section 1) ---------- */
export function register(payload) {
  return request("/auth/register", { method: "POST", body: payload, auth: false });
}

export function login(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
}

export function getMe(signal) {
  return request("/auth/me", { signal });
}

export function updateMe(payload) {
  return request("/auth/me", { method: "PUT", body: payload });
}

/* ---------- Dashboard (section 7) ---------- */
// Takes a signal, so it works directly with useFetch(getDashboard).
export function getDashboard(signal) {
  return request("/dashboard", { signal });
}

/* ---------- Generic GET for any backend path (used by useFetch('/products')) ---------- */
export function apiGet(path, signal) {
  return request(path, { signal });
}
export function apiPost(path, payload, signal) {
  return request(path, {
    method: "POST",
    body: payload,
    signal,
  });
}

export function apiPut(path, payload, signal) {
  return request(path, {
    method: "PUT",
    body: payload,
    signal,
  });
}

export function apiDelete(path, signal) {
  return request(path, {
    method: "DELETE",
    signal,
  });
}

export function getBudgetSuggestion(signal) {
  return request("/budget/suggest", { signal });
}

export function getBudget(month, signal) {
  const query = month ? `?month=${encodeURIComponent(month)}` : "";
  return request(`/budget${query}`, { signal });
}

export function saveBudget(payload) {
  return request("/budget", {
    method: "PUT",
    body: payload,
  });
}

export function getBudgetInsights(month, signal) {
  const query = month ? `?month=${encodeURIComponent(month)}` : "";
  return request(`/budget/insights${query}`, { signal });
}
