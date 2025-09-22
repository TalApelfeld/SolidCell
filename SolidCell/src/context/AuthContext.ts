import { createContext } from "react";

export type User = {
  id: string;
  email?: string | null;
  name?: string | null;
  picture?: string | null;
} | null;

export const AuthCtx = createContext<{
  user: User;
  loading: boolean;
  login: () => void;
  logout: () => Promise<void>;
}>({ user: null, loading: true, login: () => {}, logout: async () => {} });
