import { createContext } from "react";
import type { User } from "../types/api";

export interface AuthContextValue {
  user: User | null;
  ready: boolean;
  acceptSession: (token: string, expiresIn: number, user: User) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
