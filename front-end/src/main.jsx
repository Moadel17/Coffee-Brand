import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./pages.css";
import App from "./App.jsx";
import { HashRouter as Router } from "react-router-dom";
import WindowWidth from "./Context/windowWidth.jsx";
import { AuthProvider } from "./Context/auth.jsx";
import { CatalogProvider } from "./Context/catalog.jsx";
import { Favouite } from "./Context/fav.jsx";
import { AddCart } from "./Context/cart.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Router>
      <AuthProvider>
        <CatalogProvider>
          <AddCart>
            <Favouite>
              <WindowWidth>
                <App />
              </WindowWidth>
            </Favouite>
          </AddCart>
        </CatalogProvider>
      </AuthProvider>
    </Router>
  </StrictMode>,
);
