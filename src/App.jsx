// App.jsx
import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css";

import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminPanel from "./pages/AdminPanel";
import Orders from "./pages/Orders";
import NotFound from "./pages/NotFound";
import CategoryPage from "./pages/CategoryPage";
import Contact from "./pages/Contact";

// Components
import Cart from "./components/Cart";

function App() {
  // Global event listener for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      console.log("Storage changed - refreshing data");
    };

    const handleProductsUpdate = () => {
      console.log("Products updated");
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("productsUpdated", handleProductsUpdate);
    window.addEventListener("cartUpdated", handleStorageChange);
    window.addEventListener("orderPlaced", handleStorageChange);

    // Global image error handling
    window.addEventListener(
      "error",
      function (e) {
        if (e.target.tagName === "IMG") {
          console.log("Image failed to load:", e.target.src);
          e.target.src = "https://picsum.photos/300/200";
        }
      },
      true,
    );

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("productsUpdated", handleProductsUpdate);
      window.removeEventListener("cartUpdated", handleStorageChange);
      window.removeEventListener("orderPlaced", handleStorageChange);
    };
  }, []);

  return (
    <AuthProvider>
      <Router>
        <div className="App d-flex flex-column min-vh-100">
          <Navbar />
          <main className="flex-grow-1">
            <div className="container mt-4">
              <Routes>
                {/* Ana Sayfa */}
                <Route path="/" element={<Home />} />

                {/* Auth Sayfaları */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Sepet */}
                <Route path="/cart" element={<Cart />} />

                {/* Korumalı Sayfalar */}
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <Orders />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute adminOnly>
                      <AdminPanel />
                    </ProtectedRoute>
                  }
                />

                {/* Ürünler Sayfası */}
                <Route path="/products" element={<Home />} />

                {/* Kategori Sayfaları */}
                <Route
                  path="/category/:categoryName"
                  element={<CategoryPage />}
                />

                {/* İletişim Sayfası */}
                <Route path="/contact" element={<Contact />} />

                {/* 404 - Not Found */}
                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </main>
          <Footer />

          {/* Toast Bildirimleri */}
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
