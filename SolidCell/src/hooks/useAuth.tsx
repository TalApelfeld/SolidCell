import { useContext } from "react";
import { AuthCtx } from "../context/AuthContext";

export default function useAuth() {
  return useContext(AuthCtx);
}
