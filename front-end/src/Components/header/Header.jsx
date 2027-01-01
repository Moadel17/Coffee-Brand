import { FaBars, FaSearch, FaShoppingCart, FaUser } from "react-icons/fa";
import "./header.css";
import { MdFavorite } from "react-icons/md";
import { Btns, SideBtns } from "./NB-Btns";
import { useContext, useState } from "react";
import { Window } from "../../Context/windowWidth";
import { Link, useNavigate } from "react-router-dom";
import { Auth } from "../../Context/auth";
import { CiHeart } from "react-icons/ci";
import { Fav } from "../../Context/fav";
import { IoCartOutline } from "react-icons/io5";
import { CART } from "../../Context/cart";

export default function Header() {
  const [openMenu, setOpenMenu] = useState(false);
  const isWindow = useContext(Window);
  const { f } = useContext(Fav);
  const { cart } = useContext(CART);
  const { user } = useContext(Auth);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const go = (path) => { setOpenMenu(false); navigate(path); };

  const searchForm = (placeholder, mobile = false) => (
    <form className="search-box" style={!mobile && placeholder === "Enter Your Product" ? { display: isWindow > 840 ? "flex" : "none" } : undefined}
      onSubmit={(e) => { e.preventDefault(); go(`/shop?search=${encodeURIComponent(query.trim())}`); }}>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={placeholder} aria-label="Search products" />
      <button type="submit" aria-label="Search"><FaSearch /></button>
    </form>
  );

  const accountIcon = user?.avatar
    ? <img className="header-avatar" src={user.avatar} alt={`${user.name}'s profile`} />
    : <FaUser />;

  return (
    <nav className="nav">
      <div className="nav-top">
        <div className="brand-box">
          <button className="bars" aria-label="Menu" onClick={() => setOpenMenu((v) => !v)} style={{ display: isWindow > 840 ? "none" : "inline" }}><FaBars /></button>
          <Link to="/" className="brand">Bellesmo</Link>
        </div>
        {searchForm("Search coffee and more")}
        <div className="icons">
          <Link to="/watchlist" aria-label="Wishlist">{f.length > 0 ? <MdFavorite /> : <CiHeart />}</Link>
          <Link to="/cart" aria-label="Cart" className="header-cart">{cart.length > 0 ? <FaShoppingCart /> : <IoCartOutline />}</Link>
          <Link to={user ? "/profile" : "/login"} aria-label="Account" className="header-account">{accountIcon}</Link>
        </div>
      </div>
      <div className={`nav-side ${openMenu ? "active" : ""}`} style={{ display: isWindow > 840 ? "none" : "flex" }}>
        {searchForm("Search products", true)}
        {SideBtns.map((btn) => <button key={btn.id} onClick={() => go(btn.href)}>{btn.icon} {btn.name}</button>)}
        <button className="mobile-account" onClick={() => go(user ? "/profile" : "/login")}>{accountIcon}<span>{user ? user.name : "Log In"}</span></button>
      </div>
      <div className="nav-bottom">{Btns.map((btn) => <Link to={btn.href} key={btn.id}>{btn.text}</Link>)}</div>
    </nav>
  );
}
