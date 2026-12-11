const DEFAULT_BASE_URL = "http://localhost:5000/api";

/*
 * Change this URL when connecting the delivery app
 * to your backend.
 *
 * Physical Android/iOS device example:
 * http://192.168.1.10:5000/api
 *
 * Android emulator example:
 * http://10.0.2.2:5000/api
 *
 * iOS simulator example:
 * http://localhost:5000/api
 */
let baseUrl = DEFAULT_BASE_URL;

export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE";

export interface ApiRequestOptions<TBody = unknown> {
  method?: HttpMethod;
  body?: TBody;
  headers?: Record<string, string>;
  token?: string | null;
  signal?: AbortSignal;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  ok: boolean;
  headers: Headers;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(
    message: string,
    status: number,
    data?: unknown,
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function setBaseUrl(url: string): void {
  const normalizedUrl = url.trim().replace(/\/+$/, "");

  if (!normalizedUrl) {
    throw new Error("API base URL cannot be empty.");
  }

  baseUrl = normalizedUrl;
}

export function getBaseUrl(): string {
  return baseUrl;
}

function buildUrl(path: string): string {
  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  return `${baseUrl}${normalizedPath}`;
}

async function parseResponse<T>(
  response: Response,
): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const contentType =
    response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  const text = await response.text();

  return text as T;
}

function getErrorMessage(data: unknown): string {
  if (
    typeof data === "string" &&
    data.trim()
  ) {
    return data;
  }

  if (
    typeof data === "object" &&
    data !== null
  ) {
    const record =
      data as Record<string, unknown>;

    if (typeof record.message === "string") {
      return record.message;
    }

    if (typeof record.error === "string") {
      return record.error;
    }

    if (
      typeof record.error === "object" &&
      record.error !== null
    ) {
      const error =
        record.error as Record<string, unknown>;

      if (typeof error.message === "string") {
        return error.message;
      }
    }
  }

  return "An unexpected API error occurred.";
}

export async function request<
  TResponse,
  TBody = unknown,
>(
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<ApiResponse<TResponse>> {
  const method = options.method || "GET";

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...options.headers,
  };

  const hasBody =
    options.body !== undefined;

  if (
    hasBody &&
    !headers["Content-Type"]
  ) {
    headers["Content-Type"] =
      "application/json";
  }

  if (options.token) {
    headers.Authorization =
      `Bearer ${options.token}`;
  }

  const body =
    hasBody &&
    typeof options.body !== "string"
      ? JSON.stringify(options.body)
      : (options.body as
          | BodyInit
          | undefined);

  let response: Response;

  try {
    response = await fetch(
      buildUrl(path),
      {
        method,
        headers,
        body,
        signal: options.signal,
      },
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Network request failed.";

    throw new ApiError(
      message,
      0,
      error,
    );
  }

  const data =
    await parseResponse<TResponse>(
      response,
    );

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(data),
      response.status,
      data,
    );
  }

  return {
    data,
    status: response.status,
    ok: response.ok,
    headers: response.headers,
  };
}

export async function get<TResponse>(
  path: string,
  options?: Omit<
    ApiRequestOptions,
    "method" | "body"
  >,
): Promise<TResponse> {
  const response =
    await request<TResponse>(
      path,
      {
        ...options,
        method: "GET",
      },
    );

  return response.data;
}

export async function post<
  TResponse,
  TBody = unknown,
>(
  path: string,
  body?: TBody,
  options?: Omit<
    ApiRequestOptions<TBody>,
    "method" | "body"
  >,
): Promise<TResponse> {
  const response =
    await request<TResponse, TBody>(
      path,
      {
        ...options,
        method: "POST",
        body,
      },
    );

  return response.data;
}

export async function put<
  TResponse,
  TBody = unknown,
>(
  path: string,
  body?: TBody,
  options?: Omit<
    ApiRequestOptions<TBody>,
    "method" | "body"
  >,
): Promise<TResponse> {
  const response =
    await request<TResponse, TBody>(
      path,
      {
        ...options,
        method: "PUT",
        body,
      },
    );

  return response.data;
}

export async function patch<
  TResponse,
  TBody = unknown,
>(
  path: string,
  body?: TBody,
  options?: Omit<
    ApiRequestOptions<TBody>,
    "method" | "body"
  >,
): Promise<TResponse> {
  const response =
    await request<TResponse, TBody>(
      path,
      {
        ...options,
        method: "PATCH",
        body,
      },
    );

  return response.data;
}

export async function del<
  TResponse = unknown,
>(
  path: string,
  options?: Omit<
    ApiRequestOptions,
    "method" | "body"
  >,
): Promise<TResponse> {
  const response =
    await request<TResponse>(
      path,
      {
        ...options,
        method: "DELETE",
      },
    );

  return response.data;
}

const api = {
  request,
  get,
  post,
  put,
  patch,
  delete: del,
  getBaseUrl,
  setBaseUrl,
};

export default api;