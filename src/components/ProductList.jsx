// components/ProductList.jsx (Filtreleme bölümü - güncellenmiş)

import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Form,
  InputGroup,
  Button,
  Spinner,
  Alert,
} from "react-bootstrap";
import {
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaSortAmountUp,
} from "react-icons/fa";
import ProductCard from "./ProductCard";
import { toast } from "react-toastify";

const ProductList = ({ onAddToCart }) => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [filterCategory, setFilterCategory] = useState("all");
  const [categories, setCategories] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    filterAndSortProducts();
  }, [products, searchTerm, sortBy, sortOrder, filterCategory, priceRange]);

  const loadProducts = () => {
    setLoading(true);
    try {
      const savedProducts = localStorage.getItem("products");
      if (savedProducts) {
        const parsedProducts = JSON.parse(savedProducts);
        setProducts(parsedProducts);
        setFilteredProducts(parsedProducts);

        const cats = [
          ...new Set(
            parsedProducts.map((p) => {
              const firstWord = p.name.split(" ")[0];
              return firstWord;
            }),
          ),
        ];
        setCategories(["all", ...cats]);
      } else {
        const sampleProducts = [
          {
            id: 1,
            name: "Akıllı Telefon Samsung S23",
            price: 8999,
            description:
              "Son model akıllı telefon, 128GB depolama, 5G destekli, 8GB RAM",
            image:
              "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300",
            stock: 10,
            category: "Telefon",
          },
          {
            id: 2,
            name: "Gaming Laptop Asus ROG",
            price: 15999,
            description:
              "Gaming laptop, 16GB RAM, RTX 3060, 512GB SSD, i7 işlemci",
            image:
              "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=300",
            stock: 5,
            category: "Bilgisayar",
          },
          {
            id: 3,
            name: "Kablosuz Kulaklık Sony",
            price: 2499,
            description:
              "Kablosuz aktif gürültü önleyici kulaklık, 30 saat pil ömrü",
            image:
              "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300",
            stock: 15,
            category: "Aksesuar",
          },
        ];
        setProducts(sampleProducts);
        setFilteredProducts(sampleProducts);
        localStorage.setItem("products", JSON.stringify(sampleProducts));

        const cats = [...new Set(sampleProducts.map((p) => p.category))];
        setCategories(["all", ...cats]);
      }
    } catch (error) {
      console.error("Ürünler yüklenirken hata:", error);
      toast.error("Ürünler yüklenirken bir hata oluştu!");
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortProducts = () => {
    let filtered = [...products];

    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (filterCategory !== "all") {
      filtered = filtered.filter((product) => {
        const productCategory = product.category || product.name.split(" ")[0];
        return productCategory === filterCategory;
      });
    }

    if (priceRange.min !== "") {
      filtered = filtered.filter(
        (product) => product.price >= parseFloat(priceRange.min),
      );
    }
    if (priceRange.max !== "") {
      filtered = filtered.filter(
        (product) => product.price <= parseFloat(priceRange.max),
      );
    }

    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "price":
          comparison = a.price - b.price;
          break;
        case "stock":
          comparison = a.stock - b.stock;
          break;
        default:
          comparison = 0;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });

    setFilteredProducts(filtered);
  };

  const handleDeleteProduct = (productId) => {
    const updatedProducts = products.filter((p) => p.id !== productId);
    setProducts(updatedProducts);
    localStorage.setItem("products", JSON.stringify(updatedProducts));
    toast.success("Ürün silindi!");
  };

  const handleUpdateProduct = (updatedProduct) => {
    const updatedProducts = products.map((p) =>
      p.id === updatedProduct.id ? updatedProduct : p,
    );
    setProducts(updatedProducts);
    localStorage.setItem("products", JSON.stringify(updatedProducts));
    toast.success("Ürün güncellendi!");
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterCategory("all");
    setPriceRange({ min: "", max: "" });
    setSortBy("name");
    setSortOrder("asc");
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2 text-muted">Ürünler yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="product-list">
      {/* Filtreleme ve Arama Bölümü - DÜZENLENMİŞ */}
      <div className="filters-section mb-4 p-4">
        {/* Arama ve Kategori Satırı */}
        <Row className="g-3 mb-3">
          <Col md={6}>
            <InputGroup>
              <InputGroup.Text>
                <FaSearch />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Ürün ara (isim veya açıklama)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>

          <Col md={3}>
            <Form.Select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "Tüm Kategoriler" : cat}
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col md={3}>
            <div className="d-flex align-items-center gap-2">
              <Form.Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ minWidth: "120px" }}
              >
                <option value="name">İsim</option>
                <option value="price">Fiyat</option>
                <option value="stock">Stok</option>
              </Form.Select>

              <Button
                variant={
                  sortOrder === "asc" ? "outline-primary" : "outline-secondary"
                }
                onClick={() =>
                  setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                }
                title={
                  sortOrder === "asc" ? "Artan Sıralama" : "Azalan Sıralama"
                }
              >
                {sortOrder === "asc" ? (
                  <FaSortAmountDown />
                ) : (
                  <FaSortAmountUp />
                )}
              </Button>
            </div>
          </Col>
        </Row>

        {/* Fiyat Filtresi Satırı */}
        <Row className="g-3">
          <Col md={3}>
            <InputGroup>
              <InputGroup.Text>Min (TL)</InputGroup.Text>
              <Form.Control
                type="number"
                placeholder="Min fiyat"
                value={priceRange.min}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, min: e.target.value })
                }
                min="0"
              />
            </InputGroup>
          </Col>

          <Col md={3}>
            <InputGroup>
              <InputGroup.Text>Max (TL)</InputGroup.Text>
              <Form.Control
                type="number"
                placeholder="Max fiyat"
                value={priceRange.max}
                onChange={(e) =>
                  setPriceRange({ ...priceRange, max: e.target.value })
                }
                min="0"
              />
            </InputGroup>
          </Col>

          <Col md={6}>
            {/* Aktif filtreler ve temizleme butonu */}
            <div className="d-flex flex-wrap align-items-center gap-2 h-100">
              {(searchTerm ||
                filterCategory !== "all" ||
                priceRange.min ||
                priceRange.max) && (
                <>
                  <span className="text-muted">
                    <FaFilter className="me-1" />
                    Aktif:
                  </span>

                  {searchTerm && (
                    <span className="badge bg-primary">"{searchTerm}"</span>
                  )}

                  {filterCategory !== "all" && (
                    <span className="badge bg-info">{filterCategory}</span>
                  )}

                  {priceRange.min && (
                    <span className="badge bg-success">
                      Min: {priceRange.min} TL
                    </span>
                  )}

                  {priceRange.max && (
                    <span className="badge bg-success">
                      Max: {priceRange.max} TL
                    </span>
                  )}

                  <Button
                    variant="link"
                    size="sm"
                    onClick={clearFilters}
                    className="text-decoration-none p-0 ms-2"
                  >
                    Temizle
                  </Button>
                </>
              )}
            </div>
          </Col>
        </Row>
      </div>

      {/* Sonuç bilgisi */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-muted">
          <strong>{filteredProducts.length}</strong> ürün bulundu
        </span>
        <span className="text-muted">
          Sıralama:{" "}
          {sortBy === "name" ? "İsim" : sortBy === "price" ? "Fiyat" : "Stok"}(
          {sortOrder === "asc" ? "Artan" : "Azalan"})
        </span>
      </div>

      {/* Ürün listesi */}
      {filteredProducts.length === 0 ? (
        <Alert variant="info" className="text-center py-4">
          <FaFilter size={30} className="mb-3 text-primary" />
          <h5>Arama kriterlerinize uygun ürün bulunamadı.</h5>
          <p className="mb-0">Farklı filtreler deneyin veya</p>
          <Button variant="link" onClick={clearFilters} className="mt-2">
            Tüm Filtreleri Temizle
          </Button>
        </Alert>
      ) : (
        <Row xs={1} md={2} lg={3} xl={4} className="g-4">
          {filteredProducts.map((product) => (
            <Col key={product.id}>
              <ProductCard
                product={product}
                onDelete={handleDeleteProduct}
                onUpdate={handleUpdateProduct}
                onAddToCart={onAddToCart}
              />
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default ProductList;
