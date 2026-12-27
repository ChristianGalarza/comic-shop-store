"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase, isSupabaseConfigured } from "@/libs/supabase";

interface SessionState {
  session: Session | null;
  /** false mientras aún no sabemos si hay una sesión guardada. */
  ready: boolean;
}

const INITIAL: SessionState = { session: null, ready: !isSupabaseConfigured };

const SessionContext = createContext<SessionState>(INITIAL);

export function useSession() {
  return useContext(SessionContext);
}

export default function SessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState(INITIAL);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const { data } = getSupabase().auth.onAuthStateChange((_event, session) =>
      setState({ session, ready: true }),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  return <SessionContext value={state}>{children}</SessionContext>;
}
