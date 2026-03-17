// pages/Home.jsx
import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Spinner,
  Alert,
} from "react-bootstrap";
import { toast } from "react-toastify";
import {
  FaShoppingCart,
  FaStar,
  FaTruck,
  FaShieldAlt,
  FaHeadset,
} from "react-icons/fa";
import ProductCard from "../components/ProductCard";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    loadProducts();

    const handleProductsUpdate = () => {
      loadProducts();
    };

    window.addEventListener("storage", handleProductsUpdate);
    window.addEventListener("productsUpdated", handleProductsUpdate);

    return () => {
      window.removeEventListener("storage", handleProductsUpdate);
      window.removeEventListener("productsUpdated", handleProductsUpdate);
    };
  }, []);

  const loadProducts = () => {
    setLoading(true);
    try {
      const savedProducts = localStorage.getItem("products");

      if (savedProducts) {
        const parsedProducts = JSON.parse(savedProducts);
        setProducts(parsedProducts);
        setFeaturedProducts(parsedProducts.slice(0, 4));
      } else {
        // Örnek ürünler
        const sampleProducts = [
          {
            id: 1,
            name: "Akıllı Telefon Samsung S23",
            price: 8999,
            description:
              "Son model akıllı telefon, 128GB depolama, 5G destekli, 8GB RAM",
            image: "https://picsum.photos/id/0/300/200",
            stock: 10,
            showStock: true,
          },
          {
            id: 2,
            name: "Gaming Laptop Asus ROG",
            price: 15999,
            description:
              "Gaming laptop, 16GB RAM, RTX 3060, 512GB SSD, i7 işlemci",
            image: "https://picsum.photos/id/1/300/200",
            stock: 5,
            showStock: true,
          },
        ];

        setProducts(sampleProducts);
        setFeaturedProducts(sampleProducts.slice(0, 4));
        localStorage.setItem("products", JSON.stringify(sampleProducts));
      }
    } catch (error) {
      console.error("Ürünler yüklenirken hata:", error);
      toast.error("Ürünler yüklenirken bir hata oluştu!");
    } finally {
      setLoading(false);
    }
  };

  // Sepete ekle
  const handleAddToCart = (product, quantity) => {
    try {
      const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");

      const existingItemIndex = existingCart.findIndex(
        (item) => item.id === product.id,
      );

      if (existingItemIndex > -1) {
        existingCart[existingItemIndex].quantity += quantity;
      } else {
        existingCart.push({
          id: product.id,
          name: product.name,
          price: parseFloat(product.price),
          description: product.description,
          image: product.image,
          stock: product.stock,
          quantity: quantity,
        });
      }

      localStorage.setItem("cart", JSON.stringify(existingCart));

      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("cartUpdated"));

      toast.success(`${quantity} adet ${product.name} sepete eklendi!`);
    } catch (error) {
      console.error("Sepete ekleme hatası:", error);
      toast.error("Bir hata oluştu!");
    }
  };

  // Ürün sil - DÜZELTİLDİ
  const handleDeleteProduct = (productId) => {
    const updatedProducts = products.filter((p) => p.id !== productId);
    setProducts(updatedProducts);
    setFeaturedProducts(updatedProducts.slice(0, 4));
    localStorage.setItem("products", JSON.stringify(updatedProducts));

    // Event tetikle
    window.dispatchEvent(new Event("productsUpdated"));
    window.dispatchEvent(new Event("storage"));

    toast.success("Ürün silindi!");
  };

  // Ürün güncelle
  const handleUpdateProduct = (updatedProduct) => {
    const updatedProducts = products.map((p) =>
      p.id === updatedProduct.id ? updatedProduct : p,
    );
    setProducts(updatedProducts);
    setFeaturedProducts(updatedProducts.slice(0, 4));
    localStorage.setItem("products", JSON.stringify(updatedProducts));

    // Event tetikle
    window.dispatchEvent(new Event("productsUpdated"));
    window.dispatchEvent(new Event("storage"));

    toast.success("Ürün güncellendi!");
  };

  if (loading) {
    return (
      <div className="text-center my-5 py-5">
        <Spinner
          animation="border"
          variant="primary"
          style={{ width: "3rem", height: "3rem" }}
        />
        <p className="mt-3 text-muted">Ürünler yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="hero-section bg-primary text-white py-5 mb-5 rounded-3">
        <Container>
          <Row className="align-items-center">
            <Col lg={6}>
              <h1 className="display-4 fw-bold mb-3">Hoş Geldiniz!</h1>
              <p className="lead mb-4">
                En kaliteli ürünler, en uygun fiyatlarla sizi bekliyor. 50.000+
                ürün, güvenli alışveriş ve hızlı teslimat.
              </p>
              <Button
                variant="light"
                size="lg"
                href="#products"
                className="rounded-pill px-4"
              >
                Alışverişe Başla
              </Button>
            </Col>
            <Col lg={6} className="text-center d-none d-lg-block">
              <img
                src="https://picsum.photos/id/1/400/300"
                alt="Shopping"
                className="img-fluid rounded-3"
                style={{ maxHeight: "300px" }}
              />
            </Col>
          </Row>
        </Container>
      </div>

      {/* Öne Çıkan Özellikler */}
      <Container className="mb-5">
        <Row className="g-4">
          <Col md={3}>
            <Card className="text-center h-100 border-0 shadow-sm">
              <Card.Body>
                <FaTruck size={40} className="text-primary mb-3" />
                <h5>Ücretsiz Kargo</h5>
                <p className="text-muted mb-0">500 TL üzeri kargo ücretsiz</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center h-100 border-0 shadow-sm">
              <Card.Body>
                <FaShieldAlt size={40} className="text-primary mb-3" />
                <h5>Güvenli Alışveriş</h5>
                <p className="text-muted mb-0">256-bit SSL sertifikası</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center h-100 border-0 shadow-sm">
              <Card.Body>
                <FaStar size={40} className="text-primary mb-3" />
                <h5>Kaliteli Ürünler</h5>
                <p className="text-muted mb-0">%100 orijinal ürün garantisi</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center h-100 border-0 shadow-sm">
              <Card.Body>
                <FaHeadset size={40} className="text-primary mb-3" />
                <h5>7/24 Destek</h5>
                <p className="text-muted mb-0">Canlı destek hattı</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Öne Çıkan Ürünler */}
      {featuredProducts.length > 0 && (
        <Container className="mb-5" id="products">
          <h2 className="text-center mb-4">Öne Çıkan Ürünler</h2>
          <Row xs={1} md={2} lg={4} className="g-4">
            {featuredProducts.map((product) => (
              <Col key={product.id}>
                <ProductCard
                  product={product}
                  onAddToCart={handleAddToCart}
                  onDelete={handleDeleteProduct}
                  onUpdate={handleUpdateProduct}
                />
              </Col>
            ))}
          </Row>
        </Container>
      )}

      {/* Tüm Ürünler */}
      <Container className="mb-5">
        <h2 className="text-center mb-4">Tüm Ürünler</h2>

        {products.length === 0 ? (
          <Alert variant="info" className="text-center py-4">
            <p className="mb-0">Henüz ürün bulunmamaktadır.</p>
          </Alert>
        ) : (
          <>
            <Row xs={1} md={2} lg={3} xl={4} className="g-4">
              {products.map((product) => (
                <Col key={product.id}>
                  <ProductCard
                    product={product}
                    onAddToCart={handleAddToCart}
                    onDelete={handleDeleteProduct}
                    onUpdate={handleUpdateProduct}
                  />
                </Col>
              ))}
            </Row>

            <div className="text-center mt-4">
              <p className="text-muted">
                Toplam <strong>{products.length}</strong> ürün listeleniyor
              </p>
            </div>
          </>
        )}
      </Container>

      {/* Bülten Aboneliği */}
      <div className="bg-light py-5 mt-5">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} className="text-center">
              <h3 className="mb-3">Kampanyalardan Haberdar Olun</h3>
              <p className="text-muted mb-4">
                Yeni ürünler ve fırsatlardan ilk sizin haberiniz olsun!
              </p>
              <div className="d-flex gap-2 justify-content-center">
                <input
                  type="email"
                  placeholder="E-posta adresiniz"
                  className="form-control w-50"
                />
                <Button variant="primary">Abone Ol</Button>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default Home;
