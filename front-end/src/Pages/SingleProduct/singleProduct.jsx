import { MdKeyboardDoubleArrowLeft } from "react-icons/md";
import "./singleProduct.css";
import Count from "../../Components/count/count";
import { Link, useParams } from "react-router-dom";
import { FaCartShopping } from "react-icons/fa6";
import { FaHeart } from "react-icons/fa";
import { useContext, useState } from "react";
import { Catalog } from "../../Context/catalog";
import { money } from "../../api";
import { CART } from "../../Context/cart";
import { Fav } from "../../Context/fav";

export default function SingleProduct() {
  const { toggle, f } = useContext(Fav);
  const { add } = useContext(CART);
  const { products, loading, error } = useContext(Catalog);
  const { id } = useParams();
  const product = products.find((item) => item.id === Number(id));
  const [count, setCount] = useState(1);
  const [message, setMessage] = useState("");

  if (loading) return <p className="page-state">Loading...</p>;
  if (!product)
    return (
      <p className="page-state">
        {error || "Product not found"}. <Link to="/shop">Back to Shop</Link>
      </p>
    );

  const saved = f.includes(product.id);

  async function addToCart() {
    try {
      await add(product.id, count);
      setMessage("Added to cart");
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <div className="single-product">
      <Link className="link" to={`/shop`}>
        <MdKeyboardDoubleArrowLeft />
        Back to Shop
      </Link>
      <div key={product.id} className="product">
        <div className="image">
          <p
            className="label"
            style={{ display: product.label ? "block" : "none" }}>
            {product.label}
          </p>
          <img src={product.image} alt={product.name} />
        </div>
        <div className="product-data">
          <h3> {product.name} </h3>
          <div className="price">
            <h4>{money(product.price)}</h4>
            {product.oldPrice && <h4>{money(product.oldPrice)}</h4>}
          </div>
          <p className="desc">{product.description}</p>
          <div className="count">
            <span>Quantity :</span> <Count count={count} setCount={setCount} />
          </div>
          <div className="btn-add">
            <button onClick={addToCart} disabled={product.stock === 0}>
              <FaCartShopping /> {product.stock === 0 ? "Out of stock" : "Add to cart"}
            </button>
            <button onClick={() => toggle(product.id)} className={saved ? "watch-list" : ""}>
              <FaHeart />
              {saved ? "Remove from watchList" : "Add to watchList"}
            </button>
          </div>
          {message && <p className="success">{message}</p>}
          <ul className="features">
            <h5>Product Features :</h5>
            <li>
              <span>✓</span>
              <span>Premium quality ingredients</span>
            </li>
            <li>
              <span>✓</span>
              <span>Tested and certified for safety</span>
            </li>
            <li>
              <span>✓</span>
              <span>Fast and secure delivery</span>
            </li>
            <li>
              <span>✓</span>
              <span>30-day money-back guarantee</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
