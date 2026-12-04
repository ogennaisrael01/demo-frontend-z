const TOKEN_KEY = "zyaku_api_token";
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getToken(): string | null {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  window.localStorage.removeItem(TOKEN_KEY);
}

function getErrorMessage(body: unknown, status: number): string {
  if (typeof body === "string" && body.trim()) return body;

  if (body && typeof body === "object") {
    const values = Object.values(body);
    const message = values
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .filter((value): value is string => typeof value === "string")
      .join(" ");
    if (message) return message;
  }

  return `Request failed (${status}). Please try again.`;
}

export async function request<T>(
  path: string,
  options: {
    method?: "GET" | "POST";
    body?: unknown;
    authenticated?: boolean;
  } = {},
): Promise<T> {
  const { method = "GET", body, authenticated = true } = options;
  const headers = new Headers({ Accept: "application/json" });
  if (body !== undefined) headers.set("Content-Type", "application/json");

  const token = authenticated ? getToken() : null;
  if (token) headers.set("Authorization", `Token ${token}`);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const responseBody: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && authenticated) {
      clearToken();
      window.dispatchEvent(new Event("zyaku:auth-expired"));
    }
    throw new ApiError(getErrorMessage(responseBody, response.status), response.status);
  }

  return responseBody as T;
}
