"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/app/components/providers/SessionProvider.component";

/** Sin sesión manda a /cuenta y vuelve a `returnTo` al iniciarla. */
export function useRequireSession(returnTo: string) {
  const { session, ready } = useSession();
  const router = useRouter();
  const missing = ready && !session;

  useEffect(() => {
    if (missing) {
      router.replace(`/cuenta?next=${encodeURIComponent(returnTo)}`);
    }
  }, [missing, returnTo, router]);

  return session;
}
