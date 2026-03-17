// components/Cart.jsx
import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Card,
  Row,
  Col,
  Image,
  Form,
  Modal,
  Badge,
} from "react-bootstrap";
import {
  FaTrash,
  FaMinus,
  FaPlus,
  FaShoppingCart,
  FaArrowLeft,
  FaCreditCard,
  FaMapMarkerAlt,
  FaUser,
  FaPhone,
  FaEnvelope,
  FaExclamationTriangle,
  FaTruck,
  FaBox,
  FaStore,
  FaStar,
  FaCheck,
  FaClock,
  FaMapMarkedAlt,
  FaEdit,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

// Kargo şirketleri listesi
const cargoCompanies = [
  {
    id: 1,
    name: "Aras Kargo",
    price: 29.99,
    deliveryDays: "2-3",
    icon: "🚚",
    phone: "0850 123 45 67",
  },
  {
    id: 2,
    name: "Yurtiçi Kargo",
    price: 27.99,
    deliveryDays: "2-4",
    icon: "📦",
    phone: "0850 222 33 44",
  },
  {
    id: 3,
    name: "MNG Kargo",
    price: 32.99,
    deliveryDays: "1-3",
    icon: "🚛",
    phone: "0850 333 44 55",
  },
  {
    id: 4,
    name: "PTT Kargo",
    price: 24.99,
    deliveryDays: "3-5",
    icon: "📬",
    phone: "0850 444 55 66",
  },
];

// Satıcı bilgileri
const sellerInfo = {
  name: "TeknoPazar Resmi Satıcı",
  rating: 4.8,
  totalSales: 15234,
  memberSince: "2020",
  phone: "0850 555 66 77",
  email: "satis@teknopazar.com",
  address: "İstanbul Teknokent, Ar-Ge Binası No:42, Sarıyer/İstanbul",
  taxOffice: "Sarıyer VD",
  taxNumber: "1234567890",
};

const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(29.99);
  const [products, setProducts] = useState([]);

  // Kargo takip state'leri
  const [selectedCargo, setSelectedCargo] = useState(cargoCompanies[0]);
  const [showCargoModal, setShowCargoModal] = useState(false);
  const [cargoTracking, setCargoTracking] = useState(null);
  const [showMap, setShowMap] = useState(false);

  // Adres bilgileri
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressInfo, setAddressInfo] = useState({
    fullName: "",
    phone: "",
    email: "",
    city: "",
    district: "",
    address: "",
    zipCode: "",
  });

  // Stok uyarıları
  const [stockErrors, setStockErrors] = useState({});

  // Kayıtlı adresi yükle
  useEffect(() => {
    const savedAddress = localStorage.getItem("shippingAddress");
    if (savedAddress) {
      setAddressInfo(JSON.parse(savedAddress));
    } else if (user) {
      setAddressInfo((prev) => ({
        ...prev,
        fullName: user.name || "",
        email: user.email || "",
      }));
    }
  }, [user]);

  // Ürünleri ve sepeti yükle
  useEffect(() => {
    loadProducts();
    loadCart();

    const handleStorageChange = () => {
      loadCart();
      loadProducts();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("cartUpdated", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("cartUpdated", handleStorageChange);
    };
  }, []);

  // Kargo değiştiğinde toplamı güncelle
  useEffect(() => {
    if (cartItems.length > 0) {
      calculateTotals(cartItems);
    }
  }, [selectedCargo]);

  // Tüm ürünleri yükle
  const loadProducts = () => {
    const savedProducts = localStorage.getItem("products");
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    }
  };

  // Sepeti yükle
  const loadCart = () => {
    try {
      setLoading(true);
      const savedCart = localStorage.getItem("cart");

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        if (Array.isArray(parsedCart) && parsedCart.length > 0) {
          setCartItems(parsedCart);
          checkStockAvailability(parsedCart);
          calculateTotals(parsedCart);
        } else {
          setCartItems([]);
          setTotal(0);
          setSubtotal(0);
        }
      } else {
        setCartItems([]);
        setTotal(0);
        setSubtotal(0);
      }
    } catch (error) {
      console.error("Cart load error:", error);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Stok kontrolü
  const checkStockAvailability = (items) => {
    const errors = {};
    items.forEach((item) => {
      const product = products.find((p) => p.id === item.id);
      if (product) {
        if (item.quantity > product.stock) {
          errors[item.id] = `Stokta sadece ${product.stock} adet var!`;
        }
      }
    });
    setStockErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Ürünün stok durumunu getir
  const getProductStock = (productId) => {
    const product = products.find((p) => p.id === productId);
    return product ? product.stock : 0;
  };

  // Miktar güncelle
  const updateQuantity = (productId, change) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const currentItem = cartItems.find((item) => item.id === productId);
    const currentQty = currentItem ? currentItem.quantity : 0;
    const newQuantity = currentQty + change;

    if (change > 0 && newQuantity > product.stock) {
      toast.warning(`En fazla ${product.stock} adet sipariş verebilirsiniz!`);
      return;
    }

    if (newQuantity < 1) return;

    const updatedItems = cartItems.map((item) => {
      if (item.id === productId) {
        return { ...item, quantity: newQuantity };
      }
      return item;
    });

    setCartItems(updatedItems);
    localStorage.setItem("cart", JSON.stringify(updatedItems));
    checkStockAvailability(updatedItems);
    calculateTotals(updatedItems);
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // Miktarı doğrudan gir
  const handleQuantityInput = (productId, value) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const newQuantity = parseInt(value) || 1;

    if (newQuantity > product.stock) {
      toast.warning(`En fazla ${product.stock} adet sipariş verebilirsiniz!`);
      return;
    }

    if (newQuantity < 1) return;

    const updatedItems = cartItems.map((item) => {
      if (item.id === productId) {
        return { ...item, quantity: newQuantity };
      }
      return item;
    });

    setCartItems(updatedItems);
    localStorage.setItem("cart", JSON.stringify(updatedItems));
    checkStockAvailability(updatedItems);
    calculateTotals(updatedItems);
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // Toplam hesapla (kargo dahil)
  const calculateTotals = (items) => {
    const subtotalAmount = items.reduce((sum, item) => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(item.quantity) || 1;
      return sum + price * quantity;
    }, 0);

    setSubtotal(subtotalAmount);

    // 500 TL üzeri kargo ücretsiz
    const shippingAmount = subtotalAmount >= 500 ? 0 : selectedCargo.price;
    setShipping(shippingAmount);
    setTotal(subtotalAmount + shippingAmount);
  };

  // Ürün sil
  const removeItem = (productId) => {
    const updatedItems = cartItems.filter((item) => item.id !== productId);
    setCartItems(updatedItems);

    if (updatedItems.length === 0) {
      localStorage.removeItem("cart");
      setTotal(0);
      setSubtotal(0);
    } else {
      localStorage.setItem("cart", JSON.stringify(updatedItems));
      calculateTotals(updatedItems);
    }

    const newErrors = { ...stockErrors };
    delete newErrors[productId];
    setStockErrors(newErrors);

    window.dispatchEvent(new Event("cartUpdated"));
    toast.info("Ürün sepetten kaldırıldı");
  };

  // Sepeti temizle
  const clearCart = () => {
    if (
      window.confirm("Sepeti tamamen temizlemek istediğinize emin misiniz?")
    ) {
      setCartItems([]);
      localStorage.removeItem("cart");
      setTotal(0);
      setSubtotal(0);
      setStockErrors({});
      window.dispatchEvent(new Event("cartUpdated"));
      toast.info("Sepet temizlendi");
    }
  };

  // Kargo seç
  const selectCargo = (cargo) => {
    setSelectedCargo(cargo);
    setShowCargoModal(false);
    toast.success(`${cargo.name} seçildi`);
  };

  // Sipariş öncesi stok kontrolü
  const validateStockBeforeOrder = () => {
    let isValid = true;
    const newErrors = {};

    cartItems.forEach((item) => {
      const product = products.find((p) => p.id === item.id);
      if (product) {
        if (item.quantity > product.stock) {
          newErrors[item.id] = `Stokta sadece ${product.stock} adet var!`;
          isValid = false;
        }
      }
    });

    setStockErrors(newErrors);

    if (!isValid) {
      toast.error("Lütfen stok miktarlarını kontrol edin!");
    }

    return isValid;
  };

  // Adres kontrolü
  const validateAddress = () => {
    if (!addressInfo.fullName.trim()) {
      toast.warning("Ad Soyad giriniz!");
      return false;
    }
    if (!addressInfo.phone.trim()) {
      toast.warning("Telefon numarası giriniz!");
      return false;
    }
    if (!addressInfo.email.trim()) {
      toast.warning("E-posta adresi giriniz!");
      return false;
    }
    if (!addressInfo.city.trim()) {
      toast.warning("Şehir giriniz!");
      return false;
    }
    if (!addressInfo.district.trim()) {
      toast.warning("İlçe giriniz!");
      return false;
    }
    if (!addressInfo.address.trim()) {
      toast.warning("Adres giriniz!");
      return false;
    }
    return true;
  };

  // Siparişi tamamla
  const handlePlaceOrder = () => {
    if (!user) {
      toast.warning("Sipariş vermek için giriş yapmalısınız!");
      navigate("/login");
      return;
    }

    if (cartItems.length === 0) {
      toast.warning("Sepetiniz boş!");
      return;
    }

    if (!validateStockBeforeOrder()) {
      return;
    }

    setShowAddressModal(true);
  };

  // Siparişi onayla
  const confirmOrder = () => {
    if (!validateAddress()) {
      return;
    }

    if (!validateStockBeforeOrder()) {
      setShowAddressModal(false);
      return;
    }

    try {
      // Stokları güncelle
      const updatedProducts = products.map((product) => {
        const cartItem = cartItems.find((item) => item.id === product.id);
        if (cartItem) {
          return {
            ...product,
            stock: product.stock - cartItem.quantity,
          };
        }
        return product;
      });

      localStorage.setItem("products", JSON.stringify(updatedProducts));

      // Adresi kaydet
      localStorage.setItem("shippingAddress", JSON.stringify(addressInfo));

      // Kargo takip numarası oluştur
      const trackingNumber = "TR" + Date.now().toString().slice(-8) + "TR";

      // Mevcut siparişleri al
      const existingOrders = JSON.parse(localStorage.getItem("orders") || "[]");

      // Yeni sipariş oluştur
      const newOrder = {
        id: Date.now(),
        orderNumber: "ORD-" + Date.now(),
        userId: user.id,
        userEmail: user.email,
        userName: user.name || user.email?.split("@")[0] || "Misafir",
        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: parseFloat(item.price),
          quantity: parseInt(item.quantity) || 1,
          image: item.image || "https://via.placeholder.com/100",
          description: item.description || "",
        })),
        subtotal: subtotal,
        shipping: shipping,
        shippingCompany: selectedCargo,
        total: total,
        date: new Date().toISOString(),
        status: "Sipariş Alındı",
        trackingNumber: trackingNumber,
        trackingHistory: [
          {
            date: new Date().toISOString(),
            status: "Sipariş alındı",
            location: "Online",
          },
        ],
        shippingAddress: {
          fullName: addressInfo.fullName,
          phone: addressInfo.phone,
          email: addressInfo.email,
          city: addressInfo.city,
          district: addressInfo.district,
          address: addressInfo.address,
          zipCode: addressInfo.zipCode,
        },
        seller: sellerInfo,
      };

      existingOrders.push(newOrder);
      localStorage.setItem("orders", JSON.stringify(existingOrders));

      // Kargo takip bilgisini göster
      setCargoTracking({
        number: trackingNumber,
        company: selectedCargo,
        status: "Sipariş alındı",
      });

      // Sepeti temizle
      setCartItems([]);
      localStorage.removeItem("cart");

      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("cartUpdated"));
      window.dispatchEvent(new Event("orderPlaced"));

      setShowAddressModal(false);

      toast.success(
        "Siparişiniz başarıyla alındı! Kargo takip numarası: " + trackingNumber,
      );

      setTimeout(() => {
        navigate("/orders");
      }, 2000);
    } catch (error) {
      console.error("Order error:", error);
      toast.error("Sipariş alınırken hata oluştu!");
    }
  };

  // Adres değişikliği
  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddressInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Yükleniyor...</span>
        </div>
        <p className="mt-2 text-muted">Sepet yükleniyor...</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-5">
        <FaShoppingCart size={80} className="text-muted mb-4" />
        <h3>Sepetiniz boş</h3>
        <p className="text-muted mb-4">
          Alışverişe başlamak için ürünleri inceleyin.
        </p>
        <Button
          variant="primary"
          onClick={() => navigate("/")}
          size="lg"
          className="px-5 py-3"
          style={{ fontSize: "1.2rem" }}
        >
          Alışverişe Başla
        </Button>
      </div>
    );
  }

  return (
    <div className="cart-container">
      {/* Header - Düzeltilmiş Butonlar */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4">
        <h2 className="mb-3 mb-md-0">
          <FaShoppingCart className="me-2 text-primary" />
          Alışveriş Sepeti
        </h2>
        <div className="d-flex gap-2 w-100 w-md-auto">
          <Button
            variant="outline-secondary"
            onClick={() => navigate("/")}
            className="d-flex align-items-center justify-content-center"
            style={{
              minWidth: "160px",
              padding: "0.75rem 1.5rem",
              fontSize: "1rem",
              whiteSpace: "nowrap",
            }}
          >
            <FaArrowLeft className="me-2" />
            Alışverişe Devam Et
          </Button>

          <Button
            variant="outline-primary"
            onClick={() => navigate("/products")}
            className="d-flex align-items-center justify-content-center"
            style={{
              minWidth: "120px",
              padding: "0.75rem 1.5rem",
              fontSize: "1rem",
              whiteSpace: "nowrap",
            }}
          >
            <FaEdit className="me-2" />
            Değiştir
          </Button>
        </div>
      </div>

      {/* Satıcı Bilgileri Kartı */}
      <Card className="mb-4 seller-card">
        <Card.Body>
          <Row>
            <Col md={8}>
              <div className="d-flex align-items-center">
                <FaStore size={30} className="text-primary me-3" />
                <div>
                  <h5 className="mb-1">{sellerInfo.name}</h5>
                  <div className="d-flex align-items-center gap-3 flex-wrap">
                    <span>
                      <FaStar className="text-warning me-1" />
                      {sellerInfo.rating}
                    </span>
                    <span>
                      📦 {sellerInfo.totalSales.toLocaleString()} Satış
                    </span>
                    <span>📅 {sellerInfo.memberSince}'den beri</span>
                  </div>
                </div>
              </div>
            </Col>
            <Col md={4} className="text-md-end mt-3 mt-md-0">
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => setShowMap(!showMap)}
                className="px-4 py-2"
                style={{ minWidth: "140px" }}
              >
                <FaMapMarkedAlt className="me-2" />
                {showMap ? "Haritayı Gizle" : "Mağaza Konumu"}
              </Button>
            </Col>
          </Row>

          {showMap && (
            <div className="mt-3 p-3 bg-light rounded">
              <div className="d-flex align-items-center">
                <FaMapMarkerAlt className="text-danger me-2" />
                <span>{sellerInfo.address}</span>
              </div>
              <div className="mt-2">
                <iframe
                  title="Mağaza Konumu"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d12037.852231349814!2d29.011665!3d41.085013!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDHCsDA1JzA2LjAiTiAyOcKwMDAnNDIuMCJF!5e0!3m2!1str!2str!4v1234567890"
                  width="100%"
                  height="200"
                  style={{ border: 0, borderRadius: "10px" }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Stok Uyarısı */}
      {Object.keys(stockErrors).length > 0 && (
        <div className="alert alert-danger mb-3">
          <FaExclamationTriangle className="me-2" />
          <strong>Stok Sorunu:</strong> Bazı ürünlerde stok miktarı aşılmış!
        </div>
      )}

      {/* Kargo Seçimi Kartı */}
      <Card className="mb-4">
        <Card.Body>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center">
            <div className="d-flex align-items-center mb-3 mb-md-0">
              <FaTruck size={24} className="text-primary me-3" />
              <div>
                <h6 className="mb-1">Kargo Seçimi</h6>
                <p className="mb-0 text-muted">
                  {selectedCargo.name} - {selectedCargo.deliveryDays} iş günü
                </p>
              </div>
            </div>
            <Button
              variant="outline-primary"
              size="sm"
              onClick={() => setShowCargoModal(true)}
              className="px-4 py-2"
              style={{ minWidth: "100px" }}
            >
              Değiştir
            </Button>
          </div>
        </Card.Body>
      </Card>

      {/* Masaüstü Görünüm */}
      <div className="d-none d-md-block">
        <Table striped hover responsive>
          <thead>
            <tr>
              <th>Ürün</th>
              <th>Fiyat</th>
              <th>Stok</th>
              <th>Miktar</th>
              <th>Toplam</th>
              <th>İşlem</th>
            </tr>
          </thead>
          <tbody>
            {cartItems.map((item) => {
              const price = parseFloat(item.price) || 0;
              const quantity = parseInt(item.quantity) || 1;
              const itemTotal = price * quantity;
              const stock = getProductStock(item.id);
              const hasError = stockErrors[item.id];

              return (
                <tr key={item.id} className={hasError ? "table-danger" : ""}>
                  <td>
                    <div className="d-flex align-items-center">
                      <Image
                        src={item.image || "https://via.placeholder.com/80"}
                        alt={item.name}
                        style={{
                          width: "80px",
                          height: "80px",
                          objectFit: "cover",
                          borderRadius: "8px",
                          marginRight: "15px",
                        }}
                      />
                      <div>
                        <div className="fw-bold">{item.name}</div>
                        <small className="text-muted">
                          {item.description?.substring(0, 60)}...
                        </small>
                      </div>
                    </div>
                  </td>
                  <td className="align-middle fw-bold">
                    {price.toFixed(2)} TL
                  </td>
                  <td className="align-middle">
                    <span
                      className={`badge ${stock > 0 ? "bg-info" : "bg-danger"}`}
                    >
                      {stock > 0 ? `${stock} adet` : "Stok Yok"}
                    </span>
                  </td>
                  <td className="align-middle">
                    <div className="d-flex align-items-center">
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => updateQuantity(item.id, -1)}
                        disabled={quantity <= 1}
                        style={{ width: "35px", height: "35px" }}
                      >
                        <FaMinus />
                      </Button>
                      <Form.Control
                        type="number"
                        min="1"
                        max={stock}
                        value={quantity}
                        onChange={(e) =>
                          handleQuantityInput(item.id, e.target.value)
                        }
                        style={{
                          width: "70px",
                          textAlign: "center",
                          margin: "0 5px",
                        }}
                      />
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => updateQuantity(item.id, 1)}
                        disabled={quantity >= stock}
                        style={{ width: "35px", height: "35px" }}
                      >
                        <FaPlus />
                      </Button>
                    </div>
                    {hasError && (
                      <small className="text-danger d-block mt-1">
                        {stockErrors[item.id]}
                      </small>
                    )}
                  </td>
                  <td className="align-middle fw-bold text-primary">
                    {itemTotal.toFixed(2)} TL
                  </td>
                  <td className="align-middle">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => removeItem(item.id)}
                      style={{ width: "35px", height: "35px" }}
                    >
                      <FaTrash />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>

      {/* Mobil Görünüm */}
      <div className="d-md-none">
        {cartItems.map((item) => {
          const price = parseFloat(item.price) || 0;
          const quantity = parseInt(item.quantity) || 1;
          const itemTotal = price * quantity;
          const stock = getProductStock(item.id);
          const hasError = stockErrors[item.id];

          return (
            <Card
              key={item.id}
              className={`mb-3 ${hasError ? "border-danger" : ""}`}
            >
              <Card.Body>
                <Row>
                  <Col xs={4}>
                    <Image
                      src={item.image || "https://via.placeholder.com/100"}
                      alt={item.name}
                      fluid
                      style={{
                        width: "100%",
                        height: "100px",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                  </Col>
                  <Col xs={8}>
                    <div className="d-flex justify-content-between">
                      <div>
                        <h6 className="fw-bold">{item.name}</h6>
                        <p className="text-primary fw-bold mb-1">
                          {price.toFixed(2)} TL
                        </p>
                        <span
                          className={`badge ${stock > 0 ? "bg-info" : "bg-danger"}`}
                        >
                          Stok: {stock}
                        </span>
                      </div>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        style={{ width: "35px", height: "35px" }}
                      >
                        <FaTrash />
                      </Button>
                    </div>

                    <div className="mt-3">
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center">
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => updateQuantity(item.id, -1)}
                            disabled={quantity <= 1}
                            style={{ width: "35px", height: "35px" }}
                          >
                            <FaMinus />
                          </Button>
                          <span className="mx-2 fw-bold">{quantity}</span>
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => updateQuantity(item.id, 1)}
                            disabled={quantity >= stock}
                            style={{ width: "35px", height: "35px" }}
                          >
                            <FaPlus />
                          </Button>
                        </div>
                        <span className="fw-bold text-primary">
                          {itemTotal.toFixed(2)} TL
                        </span>
                      </div>
                      {hasError && (
                        <small className="text-danger d-block mt-2">
                          {stockErrors[item.id]}
                        </small>
                      )}
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          );
        })}
      </div>

      {/* Özet Kartı */}
      <Card className="mt-4">
        <Card.Body>
          <Row>
            <Col md={7}>
              <h5>Sipariş Özeti</h5>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Ara Toplam:</span>
                  <span className="fw-bold">{subtotal.toFixed(2)} TL</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">
                    Kargo ({selectedCargo.name}):
                  </span>
                  {shipping === 0 ? (
                    <span className="text-success fw-bold">Ücretsiz</span>
                  ) : (
                    <span className="fw-bold">{shipping.toFixed(2)} TL</span>
                  )}
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">KDV Dahil:</span>
                  <span className="fw-bold">
                    {(total * 0.18).toFixed(2)} TL
                  </span>
                </div>
                <hr />
                <div className="d-flex justify-content-between mb-3">
                  <span className="h5">Genel Toplam:</span>
                  <span className="h5 text-primary fw-bold">
                    {total.toFixed(2)} TL
                  </span>
                </div>

                {subtotal < 500 && subtotal > 0 && (
                  <div className="alert alert-info py-2">
                    <FaTruck className="me-1" />
                    500 TL ve üzeri alışverişlerde kargo{" "}
                    <strong>ÜCRETSİZ</strong>!
                    <br />
                    <small>
                      {(500 - subtotal).toFixed(2)} TL'lik ürün daha ekleyin.
                    </small>
                  </div>
                )}
              </div>
            </Col>

            <Col md={5} className="text-md-end">
              <div className="d-grid gap-2">
                <Button
                  variant="success"
                  size="lg"
                  onClick={handlePlaceOrder}
                  disabled={!user || Object.keys(stockErrors).length > 0}
                  className="py-3"
                  style={{ fontSize: "1.1rem" }}
                >
                  <FaCreditCard className="me-2" />
                  Siparişi Tamamla
                </Button>

                <Button variant="danger" onClick={clearCart} className="py-2">
                  Sepeti Temizle
                </Button>

                {!user && (
                  <div className="alert alert-warning mt-3">
                    <small>
                      Sipariş vermek için
                      <Button
                        variant="link"
                        onClick={() => navigate("/login")}
                        className="alert-link p-0 ms-1"
                        style={{ fontSize: "inherit" }}
                      >
                        giriş yapın
                      </Button>
                    </small>
                  </div>
                )}

                {Object.keys(stockErrors).length > 0 && (
                  <div className="alert alert-danger mt-3">
                    <FaExclamationTriangle className="me-1" />
                    <small>Stok sorunlarını düzeltin!</small>
                  </div>
                )}
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Kargo Takip Bilgisi (varsa) */}
      {cargoTracking && (
        <Card className="mt-4 bg-light">
          <Card.Body>
            <div className="d-flex align-items-center">
              <FaTruck size={24} className="text-success me-3" />
              <div>
                <h6 className="mb-1">Kargo Takip Numarası</h6>
                <p className="mb-0 fw-bold">{cargoTracking.number}</p>
                <small className="text-muted">
                  {cargoTracking.company.name} - {cargoTracking.status}
                </small>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Kargo Seçim Modalı */}
      <Modal show={showCargoModal} onHide={() => setShowCargoModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FaTruck className="me-2 text-primary" />
            Kargo Şirketi Seçin
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {cargoCompanies.map((cargo) => (
            <Card
              key={cargo.id}
              className={`mb-2 cargo-option ${selectedCargo.id === cargo.id ? "border-primary" : ""}`}
              style={{ cursor: "pointer" }}
              onClick={() => selectCargo(cargo)}
            >
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center">
                    <span style={{ fontSize: "24px", marginRight: "15px" }}>
                      {cargo.icon}
                    </span>
                    <div>
                      <h6 className="mb-1">{cargo.name}</h6>
                      <small className="text-muted">
                        <FaClock className="me-1" />
                        Teslimat: {cargo.deliveryDays} iş günü
                      </small>
                      <br />
                      <small className="text-muted">
                        <FaPhone className="me-1" />
                        {cargo.phone}
                      </small>
                    </div>
                  </div>
                  <div className="text-end">
                    <h6 className="mb-1">{cargo.price.toFixed(2)} TL</h6>
                    {selectedCargo.id === cargo.id && (
                      <Badge bg="success">Seçili</Badge>
                    )}
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        </Modal.Body>
      </Modal>

      {/* Adres Bilgileri Modalı */}
      <Modal
        show={showAddressModal}
        onHide={() => setShowAddressModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <FaMapMarkerAlt className="me-2 text-primary" />
            Teslimat Adresi
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    <FaUser className="me-1" /> Ad Soyad *
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="fullName"
                    value={addressInfo.fullName}
                    onChange={handleAddressChange}
                    placeholder="Adınız Soyadınız"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    <FaPhone className="me-1" /> Telefon *
                  </Form.Label>
                  <Form.Control
                    type="tel"
                    name="phone"
                    value={addressInfo.phone}
                    onChange={handleAddressChange}
                    placeholder="05XX XXX XX XX"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>
                <FaEnvelope className="me-1" /> E-posta *
              </Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={addressInfo.email}
                onChange={handleAddressChange}
                placeholder="ornek@email.com"
                required
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Şehir *</Form.Label>
                  <Form.Control
                    type="text"
                    name="city"
                    value={addressInfo.city}
                    onChange={handleAddressChange}
                    placeholder="İstanbul"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>İlçe *</Form.Label>
                  <Form.Control
                    type="text"
                    name="district"
                    value={addressInfo.district}
                    onChange={handleAddressChange}
                    placeholder="Kadıköy"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Adres *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="address"
                value={addressInfo.address}
                onChange={handleAddressChange}
                placeholder="Mahalle, Sokak, Apartman No, Daire No..."
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Posta Kodu</Form.Label>
              <Form.Control
                type="text"
                name="zipCode"
                value={addressInfo.zipCode}
                onChange={handleAddressChange}
                placeholder="34000"
              />
            </Form.Group>

            <div className="bg-light p-3 rounded">
              <h6>Sipariş Özeti</h6>
              <div className="d-flex justify-content-between">
                <span>Toplam Tutar:</span>
                <span className="fw-bold text-primary">
                  {total.toFixed(2)} TL
                </span>
              </div>
              <div className="d-flex justify-content-between">
                <span>Ürün Adedi:</span>
                <span className="fw-bold">{cartItems.length}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span>Kargo:</span>
                <span className="fw-bold">{selectedCargo.name}</span>
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowAddressModal(false)}
          >
            İptal
          </Button>
          <Button variant="success" onClick={confirmOrder}>
            Siparişi Onayla
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Cart;
