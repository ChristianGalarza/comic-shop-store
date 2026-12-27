import { getSupabase, isSupabaseConfigured } from "./supabase";

const GET_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  constructor(
    /** Código HTTP; 0 cuando no hubo respuesta de la API. */
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: object;
  /** Endpoints de cliente: envía el token de la sesión. Solo en el navegador. */
  auth?: boolean;
}

async function authHeader(): Promise<Record<string, string>> {
  if (!isSupabaseConfigured) return {};
  const { data } = await getSupabase().auth.getSession();
  return data.session
    ? { Authorization: `Bearer ${data.session.access_token}` }
    : {};
}

function errorMessage(payload: unknown): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const { message } = payload;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) return message.join(". ");
  }
  return "La tienda respondió con un error. Inténtalo de nuevo.";
}

export async function api<T>(
  path: string,
  { method = "GET", body, auth = false }: ApiOptions = {},
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new ApiError(
      0,
      "La tienda no está configurada: falta NEXT_PUBLIC_API_URL.",
    );
  }

  const headers = auth ? await authHeader() : {};
  let response: Response;
  let payload: unknown;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      cache: "no-store",
      headers: body
        ? { ...headers, "Content-Type": "application/json" }
        : headers,
      body: body && JSON.stringify(body),
      signal: method === "GET" ? AbortSignal.timeout(GET_TIMEOUT_MS) : undefined,
    });
    const text = await response.text();
    payload = parseJson(text);
  } catch (cause) {
    throw Object.assign(
      new ApiError(0, "No pudimos conectar con la tienda. Inténtalo de nuevo."),
      { cause },
    );
  }

  if (!response.ok) throw new ApiError(response.status, errorMessage(payload));
  if (!payload || typeof payload !== "object" || !("data" in payload)) {
    throw new ApiError(
      response.status,
      "La tienda envió una respuesta que no pudimos leer.",
    );
  }
  return payload.data as T;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function toMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Ocurrió un error inesperado. Inténtalo de nuevo.";
}
