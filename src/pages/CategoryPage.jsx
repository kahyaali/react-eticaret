// pages/CategoryPage.jsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { FaArrowLeft } from "react-icons/fa";
import { Link } from "react-router-dom";

const CategoryPage = () => {
  const { categoryName } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Kategoriye göre ürünleri filtrele
    loadCategoryProducts();
  }, [categoryName]);

  const loadCategoryProducts = () => {
    setLoading(true);
    try {
      const allProducts = JSON.parse(localStorage.getItem("products") || "[]");

      // Kategori adına göre filtrele (ürün adının ilk kelimesine göre)
      const filtered = allProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(categoryName.toLowerCase()) ||
          (product.category &&
            product.category.toLowerCase() === categoryName.toLowerCase()),
      );

      setProducts(filtered);
    } catch (error) {
      console.error("Kategori ürünleri yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryTitle = () => {
    const titles = {
      telefon: "Telefonlar",
      bilgisayar: "Bilgisayarlar",
      tablet: "Tabletler",
      aksesuar: "Aksesuarlar",
    };
    return titles[categoryName.toLowerCase()] || categoryName;
  };

  return (
    <Container>
      <div className="d-flex align-items-center mb-4">
        <Button
          as={Link}
          to="/"
          variant="outline-secondary"
          size="sm"
          className="me-3"
        >
          <FaArrowLeft className="me-1" />
          Geri
        </Button>
        <h2>{getCategoryTitle()}</h2>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Yükleniyor...</span>
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-5">
          <h4>Bu kategoride ürün bulunamadı</h4>
          <Button as={Link} to="/" variant="primary" className="mt-3">
            Tüm Ürünlere Dön
          </Button>
        </div>
      ) : (
        <Row xs={1} md={2} lg={3} xl={4} className="g-4">
          {products.map((product) => (
            <Col key={product.id}>
              <Card className="h-100">
                <Card.Img
                  variant="top"
                  src={product.image || "https://via.placeholder.com/200"}
                  style={{ height: "200px", objectFit: "cover" }}
                />
                <Card.Body>
                  <Card.Title>{product.name}</Card.Title>
                  <Card.Text>{product.description}</Card.Text>
                  <Card.Text className="fw-bold text-primary">
                    {product.price} TL
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default CategoryPage;
