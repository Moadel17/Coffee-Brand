import "./watchList.css";
import { FaTrash } from "react-icons/fa";
import { MdFavorite } from "react-icons/md";
import { FaCartShopping } from "react-icons/fa6";
import { useContext } from "react";
import { Catalog } from "../../Context/catalog";
import { CART } from "../../Context/cart";
import { money } from "../../api";
import { HiMiniHeart } from "react-icons/hi2";
import { Link } from "react-router-dom";
import { Fav } from "../../Context/fav";

export const WatchList = () => {
  const { f, toggle, clear } = useContext(Fav);
  const { add } = useContext(CART);
  const { products } = useContext(Catalog);
  const cards = products.filter((ele) => f.includes(ele.id));

  const showCards = cards.map((card) => (
    <div key={card.id} className="card">
      <div className="label">
        <p style={{ display: card.label ? "block" : "none" }}>{card.label}</p>
        <button aria-label="Remove" onClick={() => toggle(card.id)}>
          <FaTrash />
        </button>
      </div>
      <img src={card.image} alt={card.name} />
      <Link to={`/productpage/${card.id}`}>
        <h5>{card.name}</h5>
      </Link>
      <div className="price">
        <p className="new-price">{money(card.price)}</p>
        {card.oldPrice && <p className="old-price">{money(card.oldPrice)}</p>}
      </div>
      <button onClick={() => add(card.id)} disabled={card.stock === 0}>
        <FaCartShopping /> Add To Cart
      </button>
    </div>
  ));
  const showEmpty = (
    <div className="empty">
      <HiMiniHeart />
      <h2>Watch List is empty</h2>
      <Link to="/shop" className="btn-shop">
        Continue Shopping
      </Link>
    </div>
  );

  return (
    <div className={`watch-list ${cards.length > 0 ? "show" : "none"}`}>
      <div className="label">
        <h2>
          <MdFavorite />
          Watch List
        </h2>
        <p className="item-count">{cards.length} item(s) in your watch list</p>
      </div>
      {cards.length > 0 && (
        <button className="btn" onClick={clear}>
          <FaTrash />
          Clear All
        </button>
      )}
      <div className="cards">{cards.length > 0 ? showCards : showEmpty}</div>
    </div>
  );
};
