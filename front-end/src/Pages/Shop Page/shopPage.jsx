import { CiFilter } from "react-icons/ci";
import DropdownCategory from "./dropDown/dropDownCategory";
import { Link, useSearchParams } from "react-router-dom";
import "./shopPage.css";
import { FaHeart, FaSearch } from "react-icons/fa";
import { BsEyeFill } from "react-icons/bs";
import { useContext, useState } from "react";
import { Catalog } from "../../Context/catalog";
import { money } from "../../api";
import DropdownPrice from "./dropDown/dropDownPrice";
import { motion } from "framer-motion";
import { Fav } from "../../Context/fav";

export default function ShopPage() {
  const { f, toggle } = useContext(Fav);
  const { products, categories, loading, error } = useContext(Catalog);
  const [sort, setSort] = useState("default");
  const [params, setParams] = useSearchParams();

  // Category and search live in the URL so the header and home page can link here
  const select = params.get("category") || "all";
  const search = params.get("search") || "";
  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== "all") next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const cardFilterd =
    select === "all" ? products : products.filter((item) => item.category === select);

  const searchTerm = search.trim().toLowerCase();
  const searchFiterd = cardFilterd.filter((item) => {
    const categoryName = categories.find((category) => category.slug === item.category)?.name || "";
    return `${item.name} ${item.description || ""} ${categoryName}`.toLowerCase().includes(searchTerm);
  });

  const sortPrice =
    sort === "default"
      ? searchFiterd
      : sort === "low"
        ? [...searchFiterd].sort((a, b) => a.price - b.price)
        : [...searchFiterd].sort((a, b) => b.price - a.price);

  return (
    <div className="shop-page">
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="label">
        <h2>Our Coffee Shop</h2>
        <p>Browse our extensive collection of quality products and supplies.</p>
      </motion.div>
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="filter-box">
        <div className="icon">
          <CiFilter />
          <h5>Filters</h5>
        </div>
        <div className="inputs">
          <div className="box">
            <p>Search Products</p>
            <div className="search">
              <FaSearch />
              <input
                value={search}
                onChange={(e) => setParam("search", e.target.value)}
                type="text"
                placeholder="Search By Name"
              />
            </div>
          </div>
          <div className="box">
            <p>Category</p>
            <DropdownCategory
              categories={categories}
              select={select}
              setSelect={(value) => setParam("category", value)}
            />
          </div>
          <div className="box">
            <p>Sort By Price</p>
            <DropdownPrice sort={sort} setSort={setSort} />
          </div>
        </div>
      </motion.div>

      <p className="show-p">
        Showing {searchFiterd.length} of {products.length}
      </p>
      {loading && <p className="page-state">Loading...</p>}
      {error && <p className="page-state error">{error}</p>}
      {!loading && !error && !searchFiterd.length && (
        <p className="page-state">No products found</p>
      )}

      <div className="cards">
        {sortPrice.map((card) => {
          return (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              key={card.id}
              className="card">
              <div className="icons">
                <p
                  style={{
                    display: card.label ? "block" : "none",
                  }}>
                  {card.label}
                </p>
                <button
                  aria-label="Watch list"
                  onClick={() => toggle(card.id)}
                  className={f.includes(card.id) ? "fav" : "unfav"}>
                  <FaHeart />
                </button>
              </div>
              <img src={card.image} alt={card.name} />
              <h3>{card.name}</h3>
              <div className="price">
                <p style={{ color: "#296cfd" }}>{money(card.price)}</p>
                <p
                  style={{
                    color: "#FDABAF",
                    textDecoration: "line-through",
                    display: card.oldPrice ? "block" : "none",
                  }}>
                  {card.oldPrice && money(card.oldPrice)}
                </p>
              </div>
              <Link to={`/productpage/${card.id}`} className="link">
                <BsEyeFill />
                Show Details
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
