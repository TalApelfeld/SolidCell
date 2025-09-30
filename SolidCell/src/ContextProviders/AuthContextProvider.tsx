import { useEffect, useState } from "react";

import { AuthCtx, User } from "../context/AuthContext";
import { api } from "../api";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/me")
      .then((r) => {
        setUser(r.data.user);
        console.log(r.data.user);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = () => {
    window.location.href = `${
      import.meta.env.VITE_HTTP_AUTH_SERVICE
    }/auth/google`;
  };

  const logout = async () => {
    await api.post("/logout");
    setUser(null);
  };

  return (
    <AuthCtx.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
};
