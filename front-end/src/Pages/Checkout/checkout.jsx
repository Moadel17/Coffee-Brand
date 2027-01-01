import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, money } from "../../api";
import { Auth } from "../../Context/auth";
import { CART } from "../../Context/cart";
import { Catalog } from "../../Context/catalog";

export default function Checkout() {
  const { user } = useContext(Auth);
  const { clear } = useContext(CART);
  const { reload } = useContext(Catalog);
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    fullName: user.name,
    phone: user.phone,
    city: user.city,
    address: user.address,
    notes: "",
  });

  useEffect(() => {
    api("/checkout").then(setSummary).catch((e) => setError(e.message));
  }, []);

  const field = (name, label, props) => (
    <label>
      {label}
      <input value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...props} />
    </label>
  );

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const order = await api("/orders", "POST", form);
      clear();
      reload();
      navigate(`/orders/${order.id}`, { replace: true, state: { placed: true } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!summary) return <p className={`page-state ${error ? "error" : ""}`}>{error || "Loading..."}</p>;
  if (!summary.items.length)
    return (
      <p className="page-state">
        Your cart is empty. <Link to="/shop">Continue shopping</Link>
      </p>
    );

  return (
    <div className="page">
      <h2 className="page-title">Checkout</h2>
      {summary.items.map((item) => (
        <div key={item.id} className="list-item">
          <span>{item.name} × {item.count}</span>
          <strong>{money(item.price * item.count)}</strong>
        </div>
      ))}
      {summary.discount > 0 && <p className="success">First order discount: -{money(summary.discount)}</p>}
      <h3>Total: {money(summary.total)}</h3>

      <form className="form" onSubmit={submit}>
        {field("fullName", "Full name", { required: true, minLength: 2 })}
        {field("phone", "Phone", { required: true, minLength: 7, type: "tel" })}
        {field("city", "City", { required: true, minLength: 2 })}
        {field("address", "Address", { required: true, minLength: 5 })}
        {field("notes", "Notes (optional)", { maxLength: 300 })}
        <p className="hint">Payment: cash on delivery</p>
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={busy}>Place Order</button>
      </form>
    </div>
  );
}
