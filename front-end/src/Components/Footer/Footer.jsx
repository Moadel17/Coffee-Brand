import { Link } from "react-router-dom";
import "./footer.css";
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn, FaCoffee, FaArrowUp } from "react-icons/fa";
import { MdEmail, MdLocationOn, MdPhone } from "react-icons/md";

const Footer = () => (
  <footer className="footer">
    <div className="footer-container">
      <div className="footer-brand">
        <Link to="/" className="footer-logo"><span><FaCoffee /></span>Bellesmo</Link>
        <p>Good coffee, warm moments, and everything you need to make your day a little better.</p>
        <div className="footer-socials" aria-label="Social media">
          <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF /></a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
          <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter"><FaTwitter /></a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedinIn /></a>
        </div>
      </div>
      <div className="footer-column"><h3>Explore</h3><Link to="/">Home</Link><Link to="/shop">Shop all</Link><Link to="/places">Our places</Link><Link to="/about">About us</Link></div>
      <div className="footer-column"><h3>Customer care</h3><Link to="/contact">Contact us</Link><Link to="/profile">My account</Link><Link to="/orders">My orders</Link><Link to="/cart">Shopping cart</Link></div>
      <div className="footer-column footer-contact"><h3>Get in touch</h3><p><MdEmail /> hello@bellesmo.com</p><p><MdPhone /> Contact our team</p><p><MdLocationOn /> Visit our coffee places</p><Link className="footer-cta" to="/contact">Talk to us <span>↗</span></Link></div>
    </div>
    <div className="footer-bottom"><p>© {new Date().getFullYear()} Bellesmo. Crafted for coffee lovers.</p><Link to="/" aria-label="Back to home" className="back-top"><FaArrowUp /></Link></div>
  </footer>
);
export default Footer;
