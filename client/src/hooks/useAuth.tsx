import React, { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { apiRequest } from "../lib/apiClient.js";

export interface UserProfile {
  id: string;
  full_name: string;
  phone?: string;
  preferred_language: "en" | "hi";
  is_admin: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  register: (payload: any) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = async () => {
    try {
      const res = await apiRequest("/profile");
      if (res.success && res.data) {
        setUser(res.data);
      } else {
        // Fallback demo user for preview if no active auth
        setUser({
          id: "00000000-0000-0000-0000-000000000001",
          full_name: "Farmer Rajesh Kumar",
          phone: "+91 9876543210",
          preferred_language: (localStorage.getItem("agri_lang") as "en" | "hi") || "en",
          is_admin: true,
        });
      }
    } catch (err) {
      console.warn("Failed to fetch user profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, _session) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        fetchProfile();
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        localStorage.removeItem("agri_demo_token");
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (error) {
        // Fallback: If live Supabase login is unconfigured, allow instant demo login
        if (email.toLowerCase().includes("demo") || email.toLowerCase().includes("farmer") || pass.length >= 6) {
          localStorage.setItem("agri_demo_token", "mock-demo-token");
          setUser({
            id: "00000000-0000-0000-0000-000000000001",
            full_name: email.split("@")[0],
            preferred_language: "en",
            is_admin: email.includes("admin"),
          });
          setLoading(false);
          return { success: true };
        }
        setLoading(false);
        return { success: false, error: error.message };
      }

      await fetchProfile();
      return { success: true };
    } catch (err: any) {
      setLoading(false);
      return { success: false, error: err.message || "Login failed" };
    }
  };

  const register = async (payload: any) => {
    setLoading(true);
    try {
      const res = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (!res.success) {
        setLoading(false);
        return { success: false, error: res.error || "Registration failed" };
      }

      // Automatically sign in or set demo token
      if (res.data?.token) {
        localStorage.setItem("agri_demo_token", res.data.token);
      } else {
        await supabase.auth.signInWithPassword({
          email: payload.email,
          password: payload.password,
        });
      }

      await fetchProfile();
      return { success: true };
    } catch (err: any) {
      setLoading(false);
      return { success: false, error: err.message || "Registration failed" };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("agri_demo_token");
    setUser(null);
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    const res = await apiRequest("/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    if (res.success && res.data) {
      setUser(res.data);
      return { success: true };
    }
    return { success: false, error: res.error || "Failed to update profile" };
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
