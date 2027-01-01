import { createContext, useEffect, useState } from "react";
import { api } from "../api";

export const Auth = createContext();

const readStorage = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api("/auth/me").then(setUser).catch(() => setUser(null)).finally(() => setReady(true));
  }, []);

  async function signIn(path, form) {
    const account = await api(path, "POST", form);
    const cart = readStorage("cart").map(({ id, count }) => ({ id, count }));
    const favorites = readStorage("fav");
    await api("/merge", "POST", { cart, favorites });
    localStorage.removeItem("cart");
    localStorage.removeItem("fav");
    setUser(account);
    return account;
  }

  async function logout() {
    await api("/auth/logout", "POST");
    setUser(null);
  }

  return <Auth.Provider value={{ user, setUser, ready, signIn, logout }}>{children}</Auth.Provider>;
};
