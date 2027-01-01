import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, money } from "../../api";

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/orders").then(setOrders).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="page-state error">{error}</p>;
  if (!orders) return <p className="page-state">Loading...</p>;

  return (
    <div className="page">
      <h2 className="page-title">My Orders</h2>
      {!orders.length && (
        <p className="hint">
          No orders yet. <Link to="/shop">Start shopping</Link>
        </p>
      )}
      {orders.map((order) => (
        <Link key={order.id} to={`/orders/${order.id}`} className="list-item">
          <strong>Order #{order.id}</strong>
          <span>{order.createdAt.slice(0, 10)}</span>
          <span className={`status ${order.status}`}>{order.status}</span>
          <strong>{money(order.total)}</strong>
        </Link>
      ))}
    </div>
  );
}
