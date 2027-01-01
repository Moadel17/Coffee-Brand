import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api";
import { Auth } from "./auth";

export const Fav = createContext();

const readGuest = () => {
  try {
    return JSON.parse(localStorage.getItem("fav")) || [];
  } catch {
    return [];
  }
};

export const Favouite = ({ children }) => {
  const { user, ready } = useContext(Auth);
  const [f, setF] = useState(readGuest);
  const userId = user?.id;

  useEffect(() => {
    if (!ready) return;
    if (!userId) setF(readGuest());
    else api("/favorites").then(setF).catch(() => setF([]));
  }, [userId, ready]);

  function saveGuest(next) {
    localStorage.setItem("fav", JSON.stringify(next));
    setF(next);
  }

  async function toggle(id) {
    const has = f.includes(id);
    if (userId) setF(await api(`/favorites/${id}`, has ? "DELETE" : "PUT"));
    else saveGuest(has ? f.filter((item) => item !== id) : [...f, id]);
  }

  async function clear() {
    if (userId) setF(await api("/favorites", "DELETE"));
    else saveGuest([]);
  }

  return <Fav.Provider value={{ f, toggle, clear }}>{children}</Fav.Provider>;
};
