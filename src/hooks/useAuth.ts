import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    // First, try to get the real Supabase session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      
      if (session) {
        setSession(session);
        setLoading(false);
        // Clear mock auth if real session exists
        localStorage.removeItem("mockAuth");
      } else {
        // Only then check for mock login
        const isMock = localStorage.getItem("mockAuth") === "true";
        if (isMock) {
          setSession({
            user: {
              id: "mock-user-id",
              email: "ahmetburayagel@gmail.com",
              user_metadata: { full_name: "Ahmet Yerel" }
            },
            expires_at: 9999999999
          } as any);
        }
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;
        setSession(session);
        if (session) {
          localStorage.removeItem("mockAuth");
        }
        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    localStorage.removeItem("mockAuth"); // Clear mock login
    await supabase.auth.signOut();
    navigate("/");
  };

  return { session, loading, signOut, user: session?.user ?? null };
}
