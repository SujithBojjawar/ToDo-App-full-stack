import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // important

  // Attach token to axios headers
  useEffect(() => {
    if (accessToken) {
      api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
    } else {
      delete api.defaults.headers.common["Authorization"];
    }
  }, [accessToken]);

  // -----------------------------
  // ✅ 1) AUTO LOGIN ON REFRESH
  // -----------------------------
  useEffect(() => {
    const tryRefresh = async () => {
      try {
        const res = await api.post("/auth/refresh"); // refresh cookie sent automatically
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
      } catch (err) {
        setUser(null);
        setAccessToken(null);
      } finally {
        setLoading(false); // now UI can render
      }
    };

    tryRefresh();
  }, []);

  // LOGIN
  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });

    setAccessToken(res.data.accessToken);
    setUser(res.data.user);

    return res.data.user;
  };

  // LOGOUT
  const logout = () => {
    setAccessToken(null);
    setUser(null);
  };

  // -------------------------------------
  // ✅ 2) AUTO REFRESH ON TOKEN EXPIRY
  // -------------------------------------
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (res) => res,
      async (error) => {
        if (
          error.response &&
          error.response.status === 401 &&
          !error.config._retry
        ) {
          error.config._retry = true;

          try {
            const res = await api.post("/auth/refresh");

            setAccessToken(res.data.accessToken);
            setUser(res.data.user);

            error.config.headers[
              "Authorization"
            ] = `Bearer ${res.data.accessToken}`;

            return api(error.config);
          } catch (err) {
            logout();
          }
        }
        return Promise.reject(error);
      }
    );

    return () => api.interceptors.response.eject(interceptor);
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
