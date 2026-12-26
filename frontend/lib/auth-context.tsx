"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "./supabase";

import type { Profile } from "./supabase";
import { finishPendingCompany, readPendingCompany } from "./signup-company";

// checkAuth and the SIGNED_IN listener can both load the profile at once;
// share one run per user so the saved signup company is created only once.
const pendingCompanyRuns = new Map<string, Promise<boolean>>();

function finishPendingCompanyOnce(userId: string, companyId: string | null | undefined): Promise<boolean> {
  const running = pendingCompanyRuns.get(userId);
  if (running) return running;
  const run = (async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== userId || !readPendingCompany(user.user_metadata)) return false;
    const result = await finishPendingCompany(supabase as any, {
      profileCompanyId: companyId,
      metadata: user.user_metadata,
    });
    return result === "created" || result === "already_linked";
  })()
    .catch((err) => {
      console.error("[signup] could not finish saved company:", err);
      return false;
    })
    .finally(() => {
      pendingCompanyRuns.delete(userId);
    });
  pendingCompanyRuns.set(userId, run);
  return run;
}

interface User extends Profile {
  id: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string) => Promise<void>;
  loginWithPassword: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadUserProfile = useCallback(async (userId: string) => {
    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) {
        // If profile doesn't exist, create it
        if (error.code === 'PGRST116') {
          console.log("Profile not found, creating one...");
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: newProfile, error: insertError } = await supabase
              .from("profiles")
              .insert([{
                id: userId,
                email: user.email || '',
                full_name: user.user_metadata?.full_name || '',
                phone: user.user_metadata?.phone || '',
              }])
              .select()
              .single();

            if (insertError) throw insertError;
            setUser(newProfile as User);
            return;
          }
        }
        throw error;
      }

      // Company confirmed on the register form, saved in user metadata
      // until the first signed-in load (see lib/signup-company.ts).
      if (!profile.company_id) {
        const created = await finishPendingCompanyOnce(userId, profile.company_id);
        if (created) {
          const { data: linked } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", userId)
            .single();
          if (linked) {
            setUser(linked as User);
            return;
          }
        }
      }
      setUser(profile as User);
    } catch (error) {
      console.error("Failed to load user profile:", error);
      setUser(null);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        await loadUserProfile(session.user.id);
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [loadUserProfile]);

  // Check if user is logged in on mount
  useEffect(() => {
    checkAuth();

    // Listen for auth changes. The callback must stay synchronous: awaiting
    // other supabase calls inside onAuthStateChange can deadlock the client
    // (documented supabase-js behavior), which leaves pages hanging or
    // failing after login. Defer the profile load out of the callback.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // INITIAL_SESSION is already handled by checkAuth(); TOKEN_REFRESHED
      // does not change who is signed in, so skip the extra profile fetch.
      if (event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED") return;

      if (session?.user) {
        const userId = session.user.id;
        setTimeout(() => {
          loadUserProfile(userId).finally(() => setLoading(false));
        }, 0);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [checkAuth, loadUserProfile]);

  const login = async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });

    if (error) throw error;
  };

  const loginWithPassword = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    if (data.user) {
      await loadUserProfile(data.user.id);
    }
  };

  const register = async (data: any) => {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          phone: data.phone,
        },
      },
    });

    if (error) throw error;
    if (authData.user) {
      await loadUserProfile(authData.user.id);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        loginWithPassword,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}




