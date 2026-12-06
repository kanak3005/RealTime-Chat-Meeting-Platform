import { useCallback, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/auth.api.js";
import { AuthContext } from "./authContext.js";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isBooting, setIsBooting] = useState(true);

  useEffect(() => {
    let ignore = false;

    authApi
      .me()
      .then((currentUser) => {
        if (!ignore) setUser(currentUser);
      })
      .catch(() => {
        if (!ignore) setUser(null);
      })
      .finally(() => {
        if (!ignore) setIsBooting(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const login = useCallback(async (values) => {
    const loggedInUser = await authApi.login(values);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (values) => {
    const newUser = await authApi.register(values);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Logout is idempotent on the server, so we still end the local session.
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), isBooting, login, register, logout }),
    [user, isBooting, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}