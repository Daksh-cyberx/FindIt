let currentAccessToken = null;
let onTokenRefreshed = null;
let onSessionExpired = null;
let refreshPromise = null;
const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const withApiBase = (url) => `${API_BASE_URL}${url}`;

export const configureAuthHandlers = ({
  getToken,
  onRefreshed,
  onExpired,
}) => {
  currentAccessToken = getToken;
  onTokenRefreshed = onRefreshed;
  onSessionExpired = onExpired;
};

export const setMemoryAccessToken = (token) => {
  currentAccessToken = token;
};

const parseResponse = async (res) => {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { message: text || "Unexpected server response" };
  }
};

export const refreshSessionRequest = async () => {
  if (!refreshPromise) {
    refreshPromise = fetch(withApiBase("/api/auth/refresh"), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("Session expired");
        }
        const data = await res.json();
        setMemoryAccessToken(data.accessToken);
        if (onTokenRefreshed) {
          onTokenRefreshed(data);
        }
        return data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

/**
 * Wrapper around Fetch API that attaches the JWT access token
 * and transparently refreshes it once on 401 responses.
 */
export const apiFetch = async (url, options = {}) => {
  const { skipAuthRefresh = false, headers = {}, ...rest } = options;

  const buildHeaders = (token) => {
    const merged = {
      "Content-Type": "application/json",
      ...headers,
    };
    if (token) {
      merged.Authorization = `Bearer ${token}`;
    }
    return merged;
  };

  let res = await fetch(withApiBase(url), {
    ...rest,
    credentials: "include",
    headers: buildHeaders(currentAccessToken),
  });

  if (res.status === 401 && !skipAuthRefresh && url !== "/api/auth/refresh") {
    try {
      const refreshed = await refreshSessionRequest();
      res = await fetch(withApiBase(url), {
        ...rest,
        credentials: "include",
        headers: buildHeaders(refreshed.accessToken),
      });
    } catch {
      setMemoryAccessToken(null);
      if (onSessionExpired) onSessionExpired();
      const errData = await parseResponse(res);
      throw new Error(errData.message || "Session expired. Please log in again.");
    }
  }

  const data = await parseResponse(res);
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
};
