import { useCallback, useContext, useEffect, useState } from "react";
import { api, money } from "../../api";
import { Catalog } from "../../Context/catalog";

const blank = {
  name: "", category: "coffee", price: "", oldPrice: "", stock: 100, badge: "",
  image: "/images/tea.webp", description: "", featured: false, active: true,
};

export default function Admin() {
  const { categories, reload } = useContext(Catalog);
  const [tab, setTab] = useState("orders");
  const [rows, setRows] = useState([]);
  const [edit, setEdit] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    api(`/admin/${tab}`).then(setRows).catch((e) => setError(e.message));
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(action) {
    try {
      await action();
      load();
      reload();
    } catch (e) {
      setError(e.message);
    }
  }

  const field = (name, label, props) => (
    <label>
      {label}
      <input value={edit[name] ?? ""} onChange={(e) => setEdit({ ...edit, [name]: e.target.value })} {...props} />
    </label>
  );

  const check = (name, label) => (
    <label className="check">
      <input type="checkbox" checked={!!edit[name]} onChange={(e) => setEdit({ ...edit, [name]: e.target.checked })} />
      {label}
    </label>
  );

  function save(e) {
    e.preventDefault();
    act(async () => {
      await api(edit.id ? `/admin/products/${edit.id}` : "/admin/products", edit.id ? "PUT" : "POST", edit);
      setEdit(null);
    });
  }

  return (
    <div className="page">
      <h2 className="page-title">Admin Dashboard</h2>
      <div className="row">
        {["orders", "products", "messages"].map((name) => (
          <button
            key={name}
            className={tab === name ? "primary" : "secondary"}
            onClick={() => {
              setRows([]);
              setEdit(null);
              setTab(name);
            }}>
            {name}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}

      {tab === "orders" &&
        rows.map((o) => (
          <div key={o.id} className="box">
            <h3>#{o.id} — {o.fullName} — {money(o.total)}</h3>
            <p>{o.phone} — {o.address}, {o.city}</p>
            <p>{o.items?.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</p>
            {o.notes && <p>Notes: {o.notes}</p>}
            <select
              value={o.status}
              disabled={o.status === "cancelled"}
              onChange={(e) => act(() => api(`/admin/orders/${o.id}`, "PATCH", { status: e.target.value }))}>
              {["pending", "preparing", "shipped", "delivered", "cancelled"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        ))}

      {tab === "products" && (
        <>
          <button className="primary" onClick={() => setEdit(blank)}>Add product</button>
          {edit && (
            <form className="form" onSubmit={save}>
              {field("name", "Name", { required: true })}
              <label>
                Category
                <select value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </label>
              {field("price", "Price", { required: true, type: "number", min: 0.01, step: 0.01 })}
              {field("oldPrice", "Old price (optional)", { type: "number", min: 0, step: 0.01 })}
              {field("stock", "Stock", { required: true, type: "number", min: 0 })}
              {field("badge", "Badge (optional)")}
              {field("image", "Image path or https link", { required: true })}
              {field("description", "Description")}
              {check("featured", "Show in Most Buying")}
              {check("active", "Visible in the shop")}
              <div className="row">
                <button className="primary">Save</button>
                <button type="button" className="secondary" onClick={() => setEdit(null)}>Cancel</button>
              </div>
            </form>
          )}
          {rows.map((p) => (
            <div key={p.id} className="list-item">
              <strong>{p.name}</strong>
              <span>{money(p.price)}</span>
              <span>Stock: {p.stock}</span>
              <span>{p.active ? "Visible" : "Hidden"}</span>
              <button className="secondary" onClick={() => setEdit(p)}>Edit</button>
            </div>
          ))}
        </>
      )}

      {tab === "messages" &&
        rows.map((m) => (
          <div key={m.id} className="box">
            <h3>{m.name} ({m.email})</h3>
            <p>{m.body}</p>
          </div>
        ))}
      {!rows.length && !error && <p className="hint">Nothing here yet.</p>}
    </div>
  );
}
