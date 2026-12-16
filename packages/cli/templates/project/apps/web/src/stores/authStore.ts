import { createContext, useContext } from "react";
import type { User } from "../services/api-client";

export type AuthState = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
};

export type AuthActions = {
  login: (token: string, user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
};

export type AuthStore = AuthState & AuthActions;

const initial: AuthStore = {
  user: null,
  token: localStorage.getItem("token"),
  isAuthenticated: !!localStorage.getItem("token"),
  login: () => {},
  logout: () => {},
  setUser: () => {},
};

export const AuthContext = createContext<AuthStore>(initial);

export function useAuth() {
  return useContext(AuthContext);
}

export function createAuthActions(
  setState: (fn: (prev: AuthState) => AuthState) => void
): AuthActions {
  return {
    login(token: string, user: User) {
      localStorage.setItem("token", token);
      setState(() => ({ user, token, isAuthenticated: true }));
    },
    logout() {
      localStorage.removeItem("token");
      setState(() => ({ user: null, token: null, isAuthenticated: false }));
    },
    setUser(user: User) {
      setState((prev) => ({ ...prev, user }));
    },
  };
}
