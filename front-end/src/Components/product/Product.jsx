import "./products.css";
import { categoryIcons } from "./productsComponent";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useContext, useState } from "react";
import { IoEye } from "react-icons/io5";
import { Catalog } from "../../Context/catalog";
import { money } from "../../api";

export default function Products() {
  const [view, setView] = useState(null);
  const { products, categories, error } = useContext(Catalog);
  const mostSell = products.filter((p) => p.featured).slice(0, 3);
  const lastProducts = [...products].sort((a, b) => b.id - a.id).slice(0, 6);

  const Categories = (
    <motion.div className="category-items">
      {categories.map((cat) => (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5, ease: "circInOut" }}
          key={cat.slug}
          className="category">
          <button>
            <Link className="link" to={`/shop?category=${cat.slug}`} aria-label={cat.name}>
              {categoryIcons[cat.slug]}
            </Link>
          </button>
          <h5>{cat.name}</h5>
          <p style={{ color: "#545454" }}>{cat.items} items</p>
        </motion.div>
      ))}
    </motion.div>
  );

  const MostSell = (
    <div className="most-sell">
      {mostSell.map((card, index) => (
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="card"
          key={card.id}>
          <p className="label">most</p>
          <div className="text">
            <h5>{card.name}</h5>
            <Link className="link" to={`/productpage/${card.id}`}>
              <IoEye />
              <p>Discover More</p>
            </Link>
          </div>
          <img src={card.image} alt={card.name} />
        </motion.div>
      ))}
    </div>
  );

  const LastProducts = (
    <div className="last-products">
      <div className="products">
        {lastProducts.map((card) => (
          <motion.div
            initial={{ x: -100, scale: 0, opacity: 0 }}
            animate={{ x: 0, scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={() => setView(view === card.id ? null : card.id)}
            key={card.id}
            className="card">
            <p style={{ display: card.badge ? "block" : "none" }}>{card.badge}</p>
            <img src={card.image} alt={card.name} />
            <h4>{card.name}</h4>
            <p style={{ margin: "10px" }}>
              <span style={{ color: "#296cfd", marginRight: "10px" }}>
                {money(card.price)}
              </span>
              <span
                style={{
                  display: card.oldPrice ? "inline" : "none",
                  color: "#FDABAF",
                  textDecoration: "line-through",
                }}>
                {card.oldPrice && money(card.oldPrice)}
              </span>
            </p>

            <Link
              className={`icon ${view === card.id ? "show" : ""}`}
              to={`/productpage/${card.id}`}>
              <IoEye /> View
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );

  return (
    <section className="products-secttion" id="products">
      <motion.h4
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
        className="cateogry-label">
        Shop By Category
      </motion.h4>
      {error && <p className="page-state error">{error}</p>}
      {Categories}
      <motion.h3
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.7, ease: "easeInOut" }}>
        Most Buying
      </motion.h3>
      {MostSell}
      <motion.h3
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.7, ease: "easeInOut" }}>
        Last Products
      </motion.h3>

      {LastProducts}
    </section>
  );
}
