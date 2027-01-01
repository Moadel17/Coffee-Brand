import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api";
import { Auth } from "./auth";

export const CART = createContext();

const readGuest = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("cart")) || [];
    return saved.map(({ id, count }) => ({ id, count }));
  } catch {
    return [];
  }
};

// Guests keep the cart in localStorage, logged-in users keep it in the database
export const AddCart = ({ children }) => {
  const { user, ready } = useContext(Auth);
  const [cart, setCart] = useState(readGuest);
  const userId = user?.id;

  useEffect(() => {
    if (!ready) return;
    if (!userId) setCart(readGuest());
    else api("/cart").then(setCart).catch(() => setCart([]));
  }, [userId, ready]);

  function saveGuest(next) {
    localStorage.setItem("cart", JSON.stringify(next));
    setCart(next);
  }

  async function setCount(id, count) {
    const safe = Math.max(1, Math.min(99, count));
    if (userId) setCart(await api(`/cart/${id}`, "PUT", { count: safe }));
    else {
      const exists = cart.some((item) => item.id === id);
      saveGuest(
        exists
          ? cart.map((item) => (item.id === id ? { id, count: safe } : item))
          : [...cart, { id, count: safe }],
      );
    }
  }

  const add = (id, count = 1) => setCount(id, (cart.find((item) => item.id === id)?.count ?? 0) + count);

  async function remove(id) {
    if (userId) setCart(await api(`/cart/${id}`, "DELETE"));
    else saveGuest(cart.filter((item) => item.id !== id));
  }

  return (
    <CART.Provider value={{ cart, add, setCount, remove, clear: () => setCart([]) }}>
      {children}
    </CART.Provider>
  );
};
