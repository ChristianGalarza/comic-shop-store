"use client";

import { useState } from "react";
import { authErrorMessage, getSupabase } from "@/libs/supabase";
import Notice from "../ui/Notice.component";
import { card, field, fieldLabel, primaryButton, textButton } from "../ui/styles";

type Mode = "login" | "signup";

/** Al iniciar sesión, SessionProvider se entera solo y AccountView continúa. */
export default function AuthForm() {
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState<string | null>(null);
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const isSignup = mode === "signup";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    setPending(true);
    setError(null);
    try {
      const { auth } = getSupabase();
      if (isSignup) {
        const { data, error: failure } = await auth.signUp({
          email,
          password,
          options: { data: { name: String(form.get("name")).trim() } },
        });
        if (failure) throw failure;
        // Sin sesión, el proyecto de Supabase exige confirmar el correo.
        if (!data.session) {
          setConfirmEmail(email);
          setMode("login");
        }
      } else {
        const { error: failure } = await auth.signInWithPassword({
          email,
          password,
        });
        if (failure) throw failure;
      }
    } catch (reason) {
      setError(authErrorMessage(reason));
    }
    setPending(false);
  }

  return (
    <div className={`${card} mx-auto max-w-md`}>
      <h2 className="mb-6 text-2xl font-black tracking-tight">
        {isSignup ? "Crear cuenta" : "Iniciar sesión"}
      </h2>
      {confirmEmail && (
        <div className="mb-6">
          <Notice tone="success">
            Te enviamos un correo a {confirmEmail}. Confirma tu cuenta y después
            inicia sesión.
          </Notice>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        {isSignup && (
          <div>
            <label htmlFor="name" className={fieldLabel}>
              Nombre
            </label>
            <input
              id="name"
              name="name"
              required
              maxLength={100}
              pattern=".*\S.*"
              title="Escribe tu nombre"
              autoComplete="name"
              className={field}
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className={fieldLabel}>
            Correo
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="password" className={fieldLabel}>
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={isSignup ? 6 : undefined}
            autoComplete={isSignup ? "new-password" : "current-password"}
            className={field}
          />
          {isSignup && (
            <p className="mt-2 text-xs text-slate-500">Mínimo 6 caracteres.</p>
          )}
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        <button
          type="submit"
          disabled={pending}
          className={`${primaryButton} w-full`}
        >
          {pending ? "Un momento…" : isSignup ? "Crear cuenta" : "Entrar"}
        </button>
      </form>
      <p className="mt-6 text-center">
        <button
          type="button"
          disabled={pending}
          className={textButton}
          onClick={() => {
            setMode(isSignup ? "login" : "signup");
            setError(null);
            setConfirmEmail(null);
          }}
        >
          {isSignup ? "Ya tengo cuenta" : "No tengo cuenta: crear una"}
        </button>
      </p>
    </div>
  );
}
