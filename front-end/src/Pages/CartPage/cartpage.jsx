import { useContext } from "react";
import Count from "../../Components/count/count";
import "./cartpage.css";
import { CART } from "../../Context/cart";
import { Catalog } from "../../Context/catalog";
import { money } from "../../api";
import { Link } from "react-router-dom";
import { TbGardenCartOff } from "react-icons/tb";

export default function CartPage() {
  const { cart, setCount, remove } = useContext(CART);
  const { products: catalog, loading, error } = useContext(Catalog);

  // Items whose product no longer exists are skipped
  const products = cart.flatMap((item) => {
    const pro = catalog.find((ele) => item.id === ele.id);
    return pro ? [{ ...pro, count: item.count }] : [];
  });
  const total = products.reduce((sum, p) => sum + p.price * p.count, 0);

  if (loading || error) return <p className="page-state">{error || "Loading..."}</p>;

  const showProducts = products.map((ele) => (
    <div key={ele.id} className="product">
      <img src={ele.image} alt={ele.name} />
      <div className="data">
        <h3>{ele.name}</h3>
        <div className="price">
          <p className="current">{money(ele.price)}</p>
          {ele.oldPrice && <p className="discount">{money(ele.oldPrice)}</p>}
          {ele.badge && <p className="label">{ele.badge}</p>}
        </div>
        <div className="count">
          Quantity :<Count count={ele.count} setCount={(n) => setCount(ele.id, n)} />
        </div>
        <div className="btn">
          <button onClick={() => remove(ele.id)}>Remove from Cart</button>
        </div>
      </div>
    </div>
  ));

  const showEmpty = (
    <div className="empty">
      <TbGardenCartOff />
      <h2>Cart Shop is empty</h2>
      <Link to="/shop" className="btn-shop">
        Continue Shopping
      </Link>
    </div>
  );

  return (
    <div className={`cart-page ${products.length > 0 ? "" : "none"}`}>
      <div className="products">
        {products.length > 0 ? showProducts : showEmpty}
        {products.length > 0 && (
          <div className="cart-summary">
            <h3>Total: {money(total)}</h3>
            <Link className="primary" to="/checkout">Check Out</Link>
          </div>
        )}
      </div>
    </div>
  );
}
