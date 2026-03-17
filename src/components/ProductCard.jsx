// components/ProductCard.jsx
import React, { useState } from "react";
import {
  Card,
  Button,
  Badge,
  InputGroup,
  FormControl,
  Form,
} from "react-bootstrap";
import {
  FaShoppingCart,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const ProductCard = ({ product, onDelete, onUpdate, onAddToCart }) => {
  const { user, isAdmin } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProduct, setEditedProduct] = useState({
    id: product.id,
    name: product.name || "",
    price: product.price || 0,
    description: product.description || "",
    image: product.image || "https://picsum.photos/300/200",
    stock: product.stock || 0,
    showStock: product.showStock !== undefined ? product.showStock : true,
  });

  // Miktar değiştirme
  const handleQuantityChange = (amount) => {
    const newQuantity = quantity + amount;
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    } else if (newQuantity > product.stock) {
      toast.warning(`En fazla ${product.stock} adet sipariş verebilirsiniz!`);
    }
  };

  // Sepete ekleme
  const handleAddToCart = () => {
    if (!user) {
      toast.warning("Sepete eklemek için giriş yapmalısınız!");
      return;
    }

    if (quantity > product.stock) {
      toast.error(`Stokta sadece ${product.stock} adet var!`);
      return;
    }

    try {
      const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");

      const existingItemIndex = existingCart.findIndex(
        (item) => item.id === product.id,
      );

      if (existingItemIndex > -1) {
        const newTotalQuantity =
          existingCart[existingItemIndex].quantity + quantity;
        if (newTotalQuantity > product.stock) {
          toast.error(
            `Stokta sadece ${product.stock} adet var! Sepetinizde zaten ${existingCart[existingItemIndex].quantity} adet var.`,
          );
          return;
        }
        existingCart[existingItemIndex].quantity = newTotalQuantity;
      } else {
        existingCart.push({
          id: product.id,
          name: product.name,
          price: parseFloat(product.price),
          description: product.description,
          image: product.image || "https://picsum.photos/100/100",
          stock: product.stock,
          quantity: quantity,
        });
      }

      localStorage.setItem("cart", JSON.stringify(existingCart));

      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("cartUpdated"));

      toast.success(`${quantity} adet ${product.name} sepete eklendi!`);
      setQuantity(1);

      if (onAddToCart) {
        onAddToCart(product, quantity);
      }
    } catch (error) {
      console.error("Sepete ekleme hatası:", error);
      toast.error("Ürün sepete eklenirken hata oluştu!");
    }
  };

  // Ürün silme - DÜZELTİLDİ
  const handleDelete = () => {
    if (
      window.confirm(
        `"${product.name}" ürününü silmek istediğinize emin misiniz?`,
      )
    ) {
      // Direkt onDelete fonksiyonunu çağır
      onDelete(product.id);
    }
  };

  // Düzenleme iptal
  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedProduct({
      id: product.id,
      name: product.name || "",
      price: product.price || 0,
      description: product.description || "",
      image: product.image || "https://picsum.photos/300/200",
      stock: product.stock || 0,
      showStock: product.showStock !== undefined ? product.showStock : true,
    });
  };

  // Düzenlenmiş ürünü kaydet
  const handleSaveEdit = () => {
    if (!editedProduct.name.trim()) {
      toast.warning("Ürün adı boş olamaz!");
      return;
    }
    if (!editedProduct.price || editedProduct.price <= 0) {
      toast.warning("Geçerli bir fiyat girin!");
      return;
    }
    if (!editedProduct.description.trim()) {
      toast.warning("Ürün açıklaması boş olamaz!");
      return;
    }
    if (editedProduct.stock < 0) {
      toast.warning("Stok miktarı 0 veya daha büyük olmalı!");
      return;
    }

    onUpdate(editedProduct);
    setIsEditing(false);
  };

  // Input değişiklikleri
  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditedProduct((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : name === "price" || name === "stock"
            ? parseFloat(value) || 0
            : value,
    }));
  };

  // Stok görünürlüğünü değiştir
  const toggleStockVisibility = () => {
    const updatedProduct = {
      ...product,
      showStock: !product.showStock,
    };
    onUpdate(updatedProduct);
  };

  // Düzenleme modu
  if (isEditing) {
    return (
      <Card className="h-100 shadow-sm product-card">
        <Card.Body>
          <h5 className="mb-3">Ürün Düzenle</h5>

          <FormControl
            type="text"
            name="name"
            value={editedProduct.name}
            onChange={handleEditChange}
            className="mb-2"
            placeholder="Ürün adı"
          />

          <FormControl
            type="number"
            name="price"
            value={editedProduct.price}
            onChange={handleEditChange}
            className="mb-2"
            placeholder="Fiyat (TL)"
            min="0"
            step="0.01"
          />

          <FormControl
            as="textarea"
            name="description"
            value={editedProduct.description}
            onChange={handleEditChange}
            className="mb-2"
            placeholder="Ürün açıklaması"
            rows={3}
          />

          <FormControl
            type="text"
            name="image"
            value={editedProduct.image}
            onChange={handleEditChange}
            className="mb-2"
            placeholder="Resim URL"
          />

          <FormControl
            type="number"
            name="stock"
            value={editedProduct.stock}
            onChange={handleEditChange}
            className="mb-3"
            placeholder="Stok miktarı"
            min="0"
          />

          {isAdmin && (
            <Form.Check
              type="switch"
              id={`show-stock-switch-${product.id}`}
              label="Müşterilere stok göster"
              name="showStock"
              checked={editedProduct.showStock}
              onChange={handleEditChange}
              className="mb-3"
            />
          )}

          <div className="d-flex gap-2">
            <Button
              variant="success"
              size="sm"
              onClick={handleSaveEdit}
              className="flex-grow-1"
            >
              <FaSave className="me-2" />
              Kaydet
            </Button>
            <Button variant="secondary" size="sm" onClick={handleCancelEdit}>
              <FaTimes />
            </Button>
          </div>
        </Card.Body>
      </Card>
    );
  }

  // Normal görünüm
  return (
    <Card className="h-100 shadow-sm product-card">
      <Card.Img
        variant="top"
        src={product.image || "https://picsum.photos/300/200"}
        style={{ height: "200px", objectFit: "cover" }}
        alt={product.name}
        onError={(e) => {
          e.target.src = "https://picsum.photos/300/200";
        }}
      />
      <Card.Body>
        <Card.Title className="d-flex justify-content-between align-items-start">
          <span className="product-title">{product.name}</span>
          <Badge bg="success" className="price-badge">
            {parseFloat(product.price).toFixed(2)} TL
          </Badge>
        </Card.Title>

        <Card.Text className="text-muted product-description">
          {product.description}
        </Card.Text>

        {/* STOK GÖSTERİMİ - showStock true ise göster */}
        {product.showStock === true && (
          <div className="mb-2">
            <span
              className={`badge ${product.stock > 0 ? "bg-info" : "bg-danger"}`}
            >
              {product.stock > 0 ? `Stok: ${product.stock} adet` : "Stokta Yok"}
            </span>
          </div>
        )}

        <div className="mt-3">
          {/* Miktar seçici */}
          {product.stock > 0 ? (
            <>
              <InputGroup className="mb-3">
                <Button
                  variant="outline-secondary"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                >
                  -
                </Button>
                <FormControl
                  className="text-center"
                  value={quantity}
                  readOnly
                />
                <Button
                  variant="outline-secondary"
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= product.stock}
                >
                  +
                </Button>
              </InputGroup>

              <Button
                variant="primary"
                className="w-100 mb-2"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <FaShoppingCart className="me-2" />
                Sepete Ekle
              </Button>
            </>
          ) : (
            <Button variant="secondary" className="w-100 mb-2" disabled>
              Stokta Yok
            </Button>
          )}

          {/* Admin kontrolleri */}
          {isAdmin && (
            <div className="d-flex gap-2 mt-2">
              <Button
                variant="warning"
                onClick={() => setIsEditing(true)}
                className="flex-grow-1"
                title="Ürünü Düzenle"
              >
                <FaEdit className="me-2" />
                Düzenle
              </Button>
              <Button
                variant="info"
                onClick={toggleStockVisibility}
                title={product.showStock ? "Stoku Gizle" : "Stoku Göster"}
              >
                {product.showStock ? <FaEye /> : <FaEyeSlash />}
              </Button>
              <Button variant="danger" onClick={handleDelete} title="Ürünü Sil">
                <FaTrash />
              </Button>
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default ProductCard;
