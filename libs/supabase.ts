import {
  createClient,
  isAuthError,
  isAuthRetryableFetchError,
  type SupabaseClient,
} from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!url || !anonKey) {
    throw new Error(
      "Las cuentas no están disponibles: falta configurar NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  client ??= createClient(url, anonKey);
  return client;
}

const AUTH_MESSAGES: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  user_already_exists: "Ya existe una cuenta con ese correo.",
  email_exists: "Ya existe una cuenta con ese correo.",
  email_not_confirmed: "Confirma tu correo antes de iniciar sesión.",
  email_address_invalid: "El correo no es válido.",
  weak_password: "La contraseña es demasiado débil. Prueba con una más larga.",
  signup_disabled: "El registro de cuentas está desactivado.",
  over_request_rate_limit: "Demasiados intentos. Espera unos minutos.",
  over_email_send_rate_limit: "Demasiados intentos. Espera unos minutos.",
};

export function authErrorMessage(error: unknown): string {
  if (isAuthRetryableFetchError(error)) {
    return "No pudimos conectar con el servicio de cuentas. Inténtalo de nuevo.";
  }
  // Los mensajes de Supabase vienen en inglés: nunca se muestran tal cual.
  if (isAuthError(error)) {
    return (
      AUTH_MESSAGES[error.code ?? ""] ??
      "No pudimos completar la operación. Inténtalo de nuevo."
    );
  }
  return error instanceof Error
    ? error.message
    : "No pudimos completar la operación. Inténtalo de nuevo.";
}
