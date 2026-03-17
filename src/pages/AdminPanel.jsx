// pages/AdminPanel.jsx
import React, { useState, useEffect } from "react";
import { Form, Button, Card, Row, Col, Table, Image } from "react-bootstrap";
import { toast } from "react-toastify";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaImage,
  FaSave,
  FaTimes,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const AdminPanel = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    description: "",
    image: "",
    stock: "",
    showStock: true,
  });

  // Admin kontrolü
  useEffect(() => {
    console.log("AdminPanel - user:", user);
    console.log("AdminPanel - isAdmin:", isAdmin);

    if (!user) {
      toast.warning("Bu sayfaya erişmek için giriş yapmalısınız!");
      navigate("/login");
    } else if (!isAdmin) {
      toast.error("Bu sayfaya sadece adminler erişebilir!");
      navigate("/");
    } else {
      loadProducts();
    }
  }, [user, isAdmin, navigate]);

  // Storage değişikliklerini dinle
  useEffect(() => {
    const handleStorageChange = () => {
      loadProducts();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("productsUpdated", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("productsUpdated", handleStorageChange);
    };
  }, []);

  const loadProducts = () => {
    const savedProducts = localStorage.getItem("products");
    if (savedProducts) {
      const parsedProducts = JSON.parse(savedProducts);
      setProducts(parsedProducts);
      console.log("Products loaded:", parsedProducts);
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
        {
          id: 3,
          name: "Kablosuz Kulaklık Sony",
          price: 2499,
          description:
            "Kablosuz aktif gürültü önleyici kulaklık, 30 saat pil ömrü",
          image: "https://picsum.photos/id/2/300/200",
          stock: 15,
          showStock: true,
        },
        {
          id: 4,
          name: "Akıllı Saat Apple Watch",
          price: 4999,
          description: "Akıllı saat, kalp ritmi takibi, GPS, suya dayanıklı",
          image: "https://picsum.photos/id/3/300/200",
          stock: 8,
          showStock: true,
        },
      ];
      setProducts(sampleProducts);
      localStorage.setItem("products", JSON.stringify(sampleProducts));
    }
  };

  const addProduct = (e) => {
    e.preventDefault();

    if (!newProduct.name || !newProduct.price || !newProduct.description) {
      toast.warning("İsim, fiyat ve açıklama zorunludur!");
      return;
    }

    const product = {
      ...newProduct,
      id: Date.now(),
      price: parseFloat(newProduct.price),
      stock: parseInt(newProduct.stock) || 0,
    };

    const updatedProducts = [...products, product];
    setProducts(updatedProducts);
    localStorage.setItem("products", JSON.stringify(updatedProducts));

    // Event tetikle
    window.dispatchEvent(new Event("productsUpdated"));

    setNewProduct({
      name: "",
      price: "",
      description: "",
      image: "",
      stock: "",
      showStock: true,
    });

    toast.success("Ürün eklendi!");
  };

  const updateProduct = (e) => {
    e.preventDefault();

    if (!editingProduct) return;

    const updatedProducts = products.map((p) =>
      p.id === editingProduct.id ? editingProduct : p,
    );

    setProducts(updatedProducts);
    localStorage.setItem("products", JSON.stringify(updatedProducts));

    // Event tetikle
    window.dispatchEvent(new Event("productsUpdated"));
    window.dispatchEvent(new Event("storage"));

    setEditingProduct(null);
    toast.success("Ürün güncellendi!");
  };

  const deleteProduct = (productId) => {
    if (window.confirm("Bu ürünü silmek istediğinize emin misiniz?")) {
      const updatedProducts = products.filter((p) => p.id !== productId);
      setProducts(updatedProducts);
      localStorage.setItem("products", JSON.stringify(updatedProducts));

      // Event tetikle
      window.dispatchEvent(new Event("productsUpdated"));
      window.dispatchEvent(new Event("storage"));

      toast.success("Ürün silindi!");
    }
  };

  const toggleStockVisibility = (product) => {
    const updatedProduct = {
      ...product,
      showStock: !product.showStock,
    };

    console.log("Toggling stock visibility:", {
      id: product.id,
      name: product.name,
      oldValue: product.showStock,
      newValue: updatedProduct.showStock,
    });

    const updatedProducts = products.map((p) =>
      p.id === product.id ? updatedProduct : p,
    );

    setProducts(updatedProducts);
    localStorage.setItem("products", JSON.stringify(updatedProducts));

    // Event tetikle
    window.dispatchEvent(new Event("productsUpdated"));
    window.dispatchEvent(new Event("storage"));

    toast.success(`Stok ${!product.showStock ? "gösteriliyor" : "gizleniyor"}`);
  };

  const startEditing = (product) => {
    setEditingProduct(product);
  };

  const cancelEditing = () => {
    setEditingProduct(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (editingProduct) {
      setEditingProduct((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    } else {
      setNewProduct((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  };

  // Eğer admin değilse hiçbir şey gösterme
  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="admin-panel">
      <h2 className="mb-4">
        <FaEdit className="me-2" />
        Ürün Yönetimi - Admin Paneli
      </h2>

      <Row>
        <Col md={5}>
          <Card className="mb-4 admin-panel-card">
            <Card.Header>
              <h5 className="mb-0">
                {editingProduct ? (
                  <>
                    <FaEdit className="me-2" />
                    Ürün Düzenle
                  </>
                ) : (
                  <>
                    <FaPlus className="me-2" />
                    Yeni Ürün Ekle
                  </>
                )}
              </h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={editingProduct ? updateProduct : addProduct}>
                <Form.Group className="mb-3">
                  <Form.Label>Ürün Adı *</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={
                      editingProduct ? editingProduct.name : newProduct.name
                    }
                    onChange={handleInputChange}
                    placeholder="Örn: iPhone 15"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Fiyat (TL) *</Form.Label>
                  <Form.Control
                    type="number"
                    name="price"
                    value={
                      editingProduct ? editingProduct.price : newProduct.price
                    }
                    onChange={handleInputChange}
                    placeholder="Örn: 8999"
                    min="0"
                    step="0.01"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Açıklama *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={
                      editingProduct
                        ? editingProduct.description
                        : newProduct.description
                    }
                    onChange={handleInputChange}
                    placeholder="Ürün açıklaması..."
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>
                    <FaImage className="me-2" />
                    Resim URL
                  </Form.Label>
                  <Form.Control
                    type="url"
                    name="image"
                    value={
                      editingProduct ? editingProduct.image : newProduct.image
                    }
                    onChange={handleInputChange}
                    placeholder="https://picsum.photos/300/200"
                  />
                  <Form.Text className="text-muted">
                    Boş bırakılırsa varsayılan resim kullanılır
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Stok Miktarı</Form.Label>
                  <Form.Control
                    type="number"
                    name="stock"
                    value={
                      editingProduct ? editingProduct.stock : newProduct.stock
                    }
                    onChange={handleInputChange}
                    placeholder="Örn: 10"
                    min="0"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Check
                    type="switch"
                    id="show-stock-switch"
                    label="Müşterilere stok miktarını göster"
                    name="showStock"
                    checked={
                      editingProduct
                        ? editingProduct.showStock
                        : newProduct.showStock
                    }
                    onChange={handleInputChange}
                  />
                </Form.Group>

                <div className="d-flex gap-2">
                  <Button
                    variant={editingProduct ? "success" : "primary"}
                    type="submit"
                    className="flex-grow-1"
                  >
                    {editingProduct ? (
                      <FaSave className="me-2" />
                    ) : (
                      <FaPlus className="me-2" />
                    )}
                    {editingProduct ? "Güncelle" : "Ekle"}
                  </Button>

                  {editingProduct && (
                    <Button variant="secondary" onClick={cancelEditing}>
                      <FaTimes className="me-2" />
                      İptal
                    </Button>
                  )}
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={7}>
          <Card className="admin-panel-card">
            <Card.Header>
              <h5 className="mb-0">Mevcut Ürünler ({products.length})</h5>
            </Card.Header>
            <Card.Body>
              {products.length === 0 ? (
                <p className="text-center text-muted my-5">
                  Henüz ürün eklenmemiş. Yukarıdan yeni ürün ekleyebilirsiniz.
                </p>
              ) : (
                <div className="table-responsive">
                  <Table striped hover>
                    <thead>
                      <tr>
                        <th>Resim</th>
                        <th>Ürün</th>
                        <th>Fiyat</th>
                        <th>Stok</th>
                        <th>Stok Göster</th>
                        <th>İşlemler</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td style={{ width: "80px" }}>
                            <Image
                              src={
                                product.image || "https://picsum.photos/50/50"
                              }
                              alt={product.name}
                              fluid
                              rounded
                              style={{
                                width: "50px",
                                height: "50px",
                                objectFit: "cover",
                              }}
                              onError={(e) => {
                                e.target.src = "https://picsum.photos/50/50";
                              }}
                            />
                          </td>
                          <td>
                            <strong>{product.name}</strong>
                            <br />
                            <small className="text-muted">
                              {product.description.substring(0, 30)}...
                            </small>
                          </td>
                          <td>
                            <span className="badge bg-success">
                              {parseFloat(product.price).toFixed(2)} TL
                            </span>
                          </td>
                          <td>
                            <span
                              className={`badge ${product.stock > 0 ? "bg-info" : "bg-danger"}`}
                            >
                              {product.stock > 0
                                ? `${product.stock} adet`
                                : "Stok Yok"}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`badge ${product.showStock ? "bg-success" : "bg-secondary"}`}
                            >
                              {product.showStock ? "Göster" : "Gizle"}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex gap-2">
                              <Button
                                variant="warning"
                                size="sm"
                                onClick={() => startEditing(product)}
                                title="Düzenle"
                              >
                                <FaEdit />
                              </Button>
                              <Button
                                variant="info"
                                size="sm"
                                onClick={() => toggleStockVisibility(product)}
                                title={
                                  product.showStock
                                    ? "Stoku Gizle"
                                    : "Stoku Göster"
                                }
                              >
                                {product.showStock ? <FaEye /> : <FaEyeSlash />}
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => deleteProduct(product.id)}
                                title="Sil"
                              >
                                <FaTrash />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Toplu işlemler için bilgi */}
      <Card className="mt-4 bg-light">
        <Card.Body>
          <Row>
            <Col md={6}>
              <p className="mb-0">
                <strong>Toplam Ürün:</strong> {products.length}
              </p>
            </Col>
            <Col md={6} className="text-md-end">
              <p className="mb-0">
                <strong>Toplam Stok:</strong>{" "}
                {products.reduce((sum, p) => sum + p.stock, 0)} adet
              </p>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AdminPanel;
