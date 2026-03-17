// components/Navbar.jsx
import React, { useState, useEffect } from "react";
import {
  Navbar as BSNavbar,
  Nav,
  Container,
  Badge,
  NavDropdown,
} from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import {
  FaShoppingCart,
  FaUser,
  FaSignOutAlt,
  FaBox,
  FaCog,
  FaHome,
  FaEnvelope,
  FaThList,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth(); // isAdmin'i burada alıyoruz
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [expanded, setExpanded] = useState(false);

  // Debug için
  useEffect(() => {
    console.log("Navbar - user:", user);
    console.log("Navbar - isAdmin:", isAdmin);
    console.log("Navbar - user role:", user?.role);
  }, [user, isAdmin]);

  const updateCartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      if (!Array.isArray(cart)) {
        setCartCount(0);
        return;
      }
      const count = cart.reduce((total, item) => {
        const quantity = item && item.quantity ? parseInt(item.quantity) : 1;
        return total + (isNaN(quantity) ? 1 : quantity);
      }, 0);
      setCartCount(count);
    } catch (error) {
      console.error("Navbar - cart count error:", error);
      setCartCount(0);
    }
  };

  useEffect(() => {
    updateCartCount();
    window.addEventListener("storage", updateCartCount);
    window.addEventListener("cartUpdated", updateCartCount);
    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("cartUpdated", updateCartCount);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setExpanded(false);
    navigate("/");
  };

  const handleNavClick = (path) => {
    setExpanded(false);
    navigate(path);
  };

  const getUserDisplayName = () => {
    if (!user) return "";
    if (user.name) return user.name;
    if (user.email) return user.email.split("@")[0];
    return "Kullanıcı";
  };

  return (
    <BSNavbar
      bg="dark"
      variant="dark"
      expand="lg"
      expanded={expanded}
      className="py-2 sticky-top"
    >
      <Container>
        <BSNavbar.Brand
          onClick={() => handleNavClick("/")}
          className="fw-bold fs-4 cursor-pointer"
          style={{ cursor: "pointer" }}
        >
          <span className="text-gradient">E-Ticaret</span>
        </BSNavbar.Brand>

        <BSNavbar.Toggle
          aria-controls="basic-navbar-nav"
          onClick={() => setExpanded(!expanded)}
        />

        <BSNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link onClick={() => handleNavClick("/")} className="px-3">
              <FaHome className="me-1" />
              Ana Sayfa
            </Nav.Link>

            <Nav.Link
              onClick={() => handleNavClick("/products")}
              className="px-3"
            >
              <FaThList className="me-1" />
              Ürünler
            </Nav.Link>

            {/* Kategori Dropdown */}
            <NavDropdown title="Kategoriler" id="categories-dropdown">
              <NavDropdown.Item
                onClick={() => handleNavClick("/category/telefon")}
              >
                📱 Telefonlar
              </NavDropdown.Item>
              <NavDropdown.Item
                onClick={() => handleNavClick("/category/bilgisayar")}
              >
                💻 Bilgisayarlar
              </NavDropdown.Item>
              <NavDropdown.Item
                onClick={() => handleNavClick("/category/tablet")}
              >
                📱 Tabletler
              </NavDropdown.Item>
              <NavDropdown.Item
                onClick={() => handleNavClick("/category/aksesuar")}
              >
                🎧 Aksesuarlar
              </NavDropdown.Item>
            </NavDropdown>

            <Nav.Link
              onClick={() => handleNavClick("/contact")}
              className="px-3"
            >
              <FaEnvelope className="me-1" />
              İletişim
            </Nav.Link>

            {/* ADMIN MENÜSÜ - SADECE ADMIN GÖRÜR */}
            {isAdmin && (
              <Nav.Link
                onClick={() => handleNavClick("/admin")}
                className="px-3"
                style={{
                  backgroundColor: "rgba(255,255,255,0.1)",
                  borderRadius: "5px",
                  fontWeight: "bold",
                }}
              >
                <FaCog className="me-1" />
                Admin Paneli
              </Nav.Link>
            )}

            {user && !isAdmin && (
              <Nav.Link
                onClick={() => handleNavClick("/orders")}
                className="px-3"
              >
                <FaBox className="me-1" />
                Siparişlerim
              </Nav.Link>
            )}
          </Nav>

          <Nav className="align-items-center">
            <Nav.Link
              onClick={() => handleNavClick("/cart")}
              className="position-relative px-3"
            >
              <FaShoppingCart size={22} />
              {cartCount > 0 && (
                <Badge
                  bg="danger"
                  className="position-absolute top-0 start-100 translate-middle rounded-pill"
                  style={{ fontSize: "0.7rem", padding: "0.25rem 0.5rem" }}
                >
                  {cartCount}
                </Badge>
              )}
            </Nav.Link>

            {user ? (
              <NavDropdown
                title={
                  <span className="text-light">
                    <FaUser className="me-1" />
                    {getUserDisplayName()}
                    {isAdmin && (
                      <span className="ms-1 text-warning">(Admin)</span>
                    )}
                  </span>
                }
                id="user-dropdown"
                align="end"
                className="ms-2"
              >
                <NavDropdown.Item onClick={() => handleNavClick("/orders")}>
                  <FaBox className="me-2" />
                  Siparişlerim
                </NavDropdown.Item>

                {/* Admin için ayrı menü */}
                {isAdmin && (
                  <NavDropdown.Item onClick={() => handleNavClick("/admin")}>
                    <FaCog className="me-2" />
                    Admin Paneli
                  </NavDropdown.Item>
                )}

                <NavDropdown.Divider />

                <NavDropdown.Item
                  onClick={handleLogout}
                  className="text-danger"
                >
                  <FaSignOutAlt className="me-2" />
                  Çıkış Yap
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link
                  onClick={() => handleNavClick("/login")}
                  className="px-3"
                >
                  Giriş
                </Nav.Link>
                <Nav.Link
                  onClick={() => handleNavClick("/register")}
                  className="px-3"
                >
                  Kayıt
                </Nav.Link>
              </>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;
