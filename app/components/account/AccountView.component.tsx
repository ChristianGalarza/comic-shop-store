"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  authErrorMessage,
  getSupabase,
  isSupabaseConfigured,
} from "@/libs/supabase";
import { useSession } from "../providers/SessionProvider.component";
import Notice from "../ui/Notice.component";
import {
  card,
  primaryButton,
  secondaryButton,
  textButton,
} from "../ui/styles";
import AddressManager from "./AddressManager.component";
import AuthForm from "./AuthForm.component";
import PhoneForm from "./PhoneForm.component";

/** `next` ya viene validado: es una ruta interna a la que volver tras entrar. */
export default function AccountView({ next }: { next: string | null }) {
  const { session, ready } = useSession();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const redirecting = Boolean(session && next);

  useEffect(() => {
    if (redirecting && next) router.replace(next);
  }, [redirecting, next, router]);

  if (!isSupabaseConfigured) {
    return (
      <Notice tone="error">
        Las cuentas no están disponibles: falta configurar
        NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.
      </Notice>
    );
  }
  if (!ready || redirecting) {
    return (
      <p role="status" className="text-slate-500">
        Comprobando tu sesión…
      </p>
    );
  }
  if (!session) return <AuthForm />;

  async function signOut() {
    setLeaving(true);
    setError(null);
    const { error: failure } = await getSupabase().auth.signOut({
      scope: "local",
    });
    if (failure) setError(authErrorMessage(failure));
    setLeaving(false);
  }

  const name: unknown = session.user.user_metadata.name;

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_2fr]">
      <aside className={`${card} space-y-6`} aria-label="Datos de la cuenta">
        <div className="break-words">
          {typeof name === "string" && (
            <p className="text-xl font-black tracking-tight">{name}</p>
          )}
          <p className="text-sm text-slate-500">{session.user.email}</p>
        </div>
        <div className="space-y-3">
          <Link href="/mis-pedidos" className={`${primaryButton} w-full`}>
            Mis pedidos
          </Link>
          <Link href="/mi-pull-list" className={`${secondaryButton} w-full`}>
            Mi pull list
          </Link>
          <Link href="/series" className={`${secondaryButton} w-full`}>
            Series
          </Link>
        </div>
        <PhoneForm />
        {error && <Notice tone="error">{error}</Notice>}
        <button
          type="button"
          disabled={leaving}
          onClick={signOut}
          className={textButton}
        >
          {leaving ? "Cerrando sesión…" : "Cerrar sesión"}
        </button>
      </aside>
      <AddressManager />
    </div>
  );
}
