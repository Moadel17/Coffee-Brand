import { createContext, useCallback, useEffect, useState } from "react";
import { api } from "../api";

export const Catalog = createContext();

export const CatalogProvider = ({ children }) => {
  const [data, setData] = useState({ products: [], categories: [], loading: true, error: "" });

  const reload = useCallback(
    () =>
      Promise.all([api("/products"), api("/categories")])
        .then(([products, categories]) => setData({ products, categories, loading: false, error: "" }))
        .catch((e) => setData((old) => ({ ...old, loading: false, error: e.message }))),
    [],
  );

  useEffect(() => {
    reload();
  }, [reload]);

  return <Catalog.Provider value={{ ...data, reload }}>{children}</Catalog.Provider>;
};
