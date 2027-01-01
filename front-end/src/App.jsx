import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./Pages/HomePage/HomePage";
import ShopPage from "./Pages/Shop Page/shopPage";
import SingleProduct from "./Pages/SingleProduct/singleProduct";
import { Layout } from "./Components/LayOut/loyOut";
import { WatchList } from "./Pages/watchList/watchList";
import CartPage from "./Pages/CartPage/cartpage";
import AuthPage from "./Pages/Auth/authPage";
import Profile from "./Pages/Account/profile";
import Orders from "./Pages/Account/orders";
import OrderDetails from "./Pages/Account/orderDetails";
import Checkout from "./Pages/Checkout/checkout";
import { About, Contact, Places } from "./Pages/Info/info";
import Admin from "./Pages/Admin/admin";
import NotFound from "./Pages/NotFound/notFound";
import { Protected } from "./Components/protected";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/productpage/:id" element={<SingleProduct />} />
        <Route path="/watchlist" element={<WatchList />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<AuthPage key="login" />} />
        <Route path="/signup" element={<AuthPage key="signup" signup />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/places" element={<Places />} />
        <Route path="/products" element={<Navigate to="/shop" replace />} />

        <Route element={<Protected />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
        </Route>
        <Route element={<Protected admin />}>
          <Route path="/admin" element={<Admin />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
