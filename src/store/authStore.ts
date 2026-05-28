import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AuthState, UserRole } from "@/types/auth";

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: async (email: string, role: UserRole) => {
        set({ isLoading: true });
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500));
        
        const mockUser = {
          id: "u1",
          name: email.split("@")[0],
          email,
          role,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        };
        
        set({
          user: mockUser,
          isAuthenticated: true,
          isLoading: false,
        });
      },
      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
    }),
    {
      name: "metro-crm-auth",
    }
  )
);
