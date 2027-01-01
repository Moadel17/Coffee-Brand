import { useContext, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api, money } from "../../api";
import { Catalog } from "../../Context/catalog";

export default function OrderDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const { reload } = useContext(Catalog);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/orders/${id}`).then(setOrder).catch((e) => setError(e.message));
  }, [id]);

  async function cancel() {
    if (!window.confirm("Cancel this order?")) return;
    try {
      setOrder(await api(`/orders/${id}/cancel`, "POST"));
      reload();
    } catch (e) {
      setError(e.message);
    }
  }

  if (!order) return <p className={`page-state ${error ? "error" : ""}`}>{error || "Loading..."}</p>;

  return (
    <div className="page">
      <h2 className="page-title">Order #{order.id}</h2>
      {state?.placed && <p className="success">Thank you! Your order has been placed.</p>}
      {error && <p className="error">{error}</p>}
      <p>
        Status: <span className={`status ${order.status}`}>{order.status}</span>
      </p>
      <p>
        {order.fullName}, {order.phone} — {order.address}, {order.city}
      </p>
      {order.items.map((item) => (
        <div key={item.productId} className="list-item">
          <span>{item.name} × {item.quantity}</span>
          <strong>{money(item.price * item.quantity)}</strong>
        </div>
      ))}
      {order.discount > 0 && <p className="success">Discount: -{money(order.discount)}</p>}
      <h3>Total (cash on delivery): {money(order.total)}</h3>
      <div className="row">
        <Link className="secondary" to="/orders">All Orders</Link>
        {order.status === "pending" && (
          <button className="secondary" onClick={cancel}>Cancel Order</button>
        )}
      </div>
    </div>
  );
}
