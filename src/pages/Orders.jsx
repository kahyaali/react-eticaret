// pages/Orders.jsx
import React, { useState, useEffect } from "react";
import {
  Card,
  Table,
  Badge,
  Row,
  Col,
  Alert,
  Spinner,
  Button,
  ProgressBar,
} from "react-bootstrap";
import { useAuth } from "../context/AuthContext";
import {
  FaShoppingBag,
  FaCalendar,
  FaMoneyBill,
  FaBox,
  FaMapMarkerAlt,
  FaUser,
  FaPhone,
  FaEnvelope,
  FaTruck,
  FaCheck,
  FaClock,
  FaStore,
  FaStar,
  FaCopy,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadOrders();

    window.addEventListener("storage", loadOrders);
    window.addEventListener("orderPlaced", loadOrders);

    return () => {
      window.removeEventListener("storage", loadOrders);
      window.removeEventListener("orderPlaced", loadOrders);
    };
  }, [user]);

  const loadOrders = () => {
    setLoading(true);
    try {
      const allOrders = JSON.parse(localStorage.getItem("orders") || "[]");

      let userOrders = [];
      if (user) {
        userOrders = allOrders.filter(
          (order) => order.userId === user.id || order.userEmail === user.email,
        );
        userOrders.sort((a, b) => new Date(b.date) - new Date(a.date));
      }

      setOrders(userOrders);
    } catch (error) {
      console.error("Orders load error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      "Sipariş Alındı": { bg: "info", text: "light", icon: "📦", progress: 25 },
      Hazırlanıyor: { bg: "warning", text: "dark", icon: "⏳", progress: 50 },
      Kargoda: { bg: "primary", text: "light", icon: "🚚", progress: 75 },
      "Teslim Edildi": {
        bg: "success",
        text: "light",
        icon: "✅",
        progress: 100,
      },
      "İptal Edildi": { bg: "danger", text: "light", icon: "❌", progress: 0 },
    };
    const config = statusConfig[status] || {
      bg: "secondary",
      text: "light",
      icon: "📦",
      progress: 0,
    };
    return (
      <Badge bg={config.bg} text={config.text} className="px-3 py-2">
        {config.icon} {status}
      </Badge>
    );
  };

  const getStatusProgress = (status) => {
    const statusConfig = {
      "Sipariş Alındı": 25,
      Hazırlanıyor: 50,
      Kargoda: 75,
      "Teslim Edildi": 100,
      "İptal Edildi": 0,
    };
    return statusConfig[status] || 0;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const copyTrackingNumber = (trackingNumber) => {
    navigator.clipboard.writeText(trackingNumber);
    toast.success("Takip numarası kopyalandı!");
  };

  const trackShipment = (trackingNumber, company) => {
    // Kargo şirketinin takip sayfasına yönlendir
    const trackingUrls = {
      "Aras Kargo": `https://www.araskargo.com.tr/tr/takip?code=${trackingNumber}`,
      "Yurtiçi Kargo": `https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code=${trackingNumber}`,
      "MNG Kargo": `https://www.mngkargo.com.tr/gonderi-takip?code=${trackingNumber}`,
      "PTT Kargo": `https://gonderitakip.ptt.gov.tr/?code=${trackingNumber}`,
    };

    const url = trackingUrls[company] || "#";
    window.open(url, "_blank");
  };

  const toggleOrderDetails = (orderId) => {
    setSelectedOrder(selectedOrder === orderId ? null : orderId);
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Siparişler yükleniyor...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-5">
        <FaBox size={50} className="text-primary mb-3" />
        <h4>Henüz siparişiniz bulunmuyor</h4>
        <p className="text-muted mb-4">
          Alışverişe başlamak için ürünleri inceleyin.
        </p>
        <Button as={Link} to="/" variant="primary">
          Alışverişe Başla
        </Button>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="d-flex align-items-center mb-4">
        <FaShoppingBag size={30} className="me-3 text-primary" />
        <h2>Siparişlerim</h2>
        <Badge bg="secondary" className="ms-3">
          {orders.length} Sipariş
        </Badge>
      </div>

      {orders.map((order) => {
        const progress = getStatusProgress(order.status);

        return (
          <Card key={order.id} className="order-card mb-4">
            <Card.Header
              className="bg-light cursor-pointer"
              onClick={() => toggleOrderDetails(order.id)}
              style={{ cursor: "pointer" }}
            >
              <Row>
                <Col md={3}>
                  <FaCalendar className="me-2 text-primary" />
                  {formatDate(order.date)}
                </Col>
                <Col md={2}>
                  <FaMoneyBill className="me-2 text-success" />
                  {order.total.toFixed(2)} TL
                </Col>
                <Col md={2}>
                  <FaBox className="me-2 text-info" />
                  {order.items.length} Ürün
                </Col>
                <Col md={2}>
                  <FaTruck className="me-2 text-warning" />#
                  {order.trackingNumber || "Takipsiz"}
                </Col>
                <Col md={3} className="text-md-end">
                  {getStatusBadge(order.status)}
                </Col>
              </Row>
            </Card.Header>

            {selectedOrder === order.id && (
              <Card.Body>
                {/* Satıcı Bilgileri */}
                {order.seller && (
                  <div className="mb-4 p-3 bg-light rounded">
                    <h6 className="mb-3">
                      <FaStore className="me-2 text-primary" />
                      Satıcı Bilgileri
                    </h6>
                    <Row>
                      <Col md={6}>
                        <p className="mb-2">
                          <strong>{order.seller.name}</strong>
                        </p>
                        <p className="mb-1">
                          <FaStar className="text-warning me-1" />
                          {order.seller.rating} / 5
                        </p>
                        <p className="mb-1">
                          📦 {order.seller.totalSales?.toLocaleString()} Satış
                        </p>
                      </Col>
                      <Col md={6}>
                        <p className="mb-1">
                          <FaPhone className="me-2 text-muted" />
                          {order.seller.phone}
                        </p>
                        <p className="mb-1">
                          <FaEnvelope className="me-2 text-muted" />
                          {order.seller.email}
                        </p>
                      </Col>
                    </Row>
                  </div>
                )}

                {/* Kargo Takip Bilgileri */}
                {order.trackingNumber && (
                  <div className="mb-4 p-3 bg-light rounded">
                    <h6 className="mb-3">
                      <FaTruck className="me-2 text-primary" />
                      Kargo Takip
                    </h6>
                    <Row>
                      <Col md={6}>
                        <p className="mb-1">
                          <strong>Kargo Şirketi:</strong>{" "}
                          {order.shippingCompany?.name || "Belirtilmemiş"}
                        </p>
                        <p className="mb-1">
                          <strong>Takip No:</strong> {order.trackingNumber}
                        </p>
                      </Col>
                      <Col md={6}>
                        <div className="d-flex gap-2">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() =>
                              copyTrackingNumber(order.trackingNumber)
                            }
                          >
                            <FaCopy className="me-1" />
                            Kopyala
                          </Button>
                          <Button
                            variant="outline-success"
                            size="sm"
                            onClick={() =>
                              trackShipment(
                                order.trackingNumber,
                                order.shippingCompany?.name,
                              )
                            }
                          >
                            <FaExternalLinkAlt className="me-1" />
                            Takip Et
                          </Button>
                        </div>
                      </Col>
                    </Row>

                    {/* İlerleme Çubuğu */}
                    <div className="mt-3">
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Sipariş Durumu</span>
                        <span className="fw-bold">{order.status}</span>
                      </div>
                      <ProgressBar
                        now={progress}
                        variant={progress === 100 ? "success" : "info"}
                        label={`${progress}%`}
                        style={{ height: "20px", borderRadius: "10px" }}
                      />

                      {/* Takip Geçmişi */}
                      {order.trackingHistory && (
                        <div className="mt-3">
                          <small className="text-muted">Takip Geçmişi:</small>
                          {order.trackingHistory.map((event, index) => (
                            <div
                              key={index}
                              className="d-flex align-items-start mt-2"
                            >
                              <FaCheck className="text-success me-2 mt-1" />
                              <div>
                                <p className="mb-0">{event.status}</p>
                                <small className="text-muted">
                                  {formatDate(event.date)} - {event.location}
                                </small>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Teslimat Adresi */}
                {order.shippingAddress && (
                  <div className="mb-4 p-3 bg-light rounded">
                    <h6 className="mb-3">
                      <FaMapMarkerAlt className="me-2 text-primary" />
                      Teslimat Adresi
                    </h6>
                    <Row>
                      <Col md={6}>
                        <p className="mb-1">
                          <FaUser className="me-2 text-muted" />
                          <strong>{order.shippingAddress.fullName}</strong>
                        </p>
                        <p className="mb-1">
                          <FaPhone className="me-2 text-muted" />
                          {order.shippingAddress.phone}
                        </p>
                        <p className="mb-1">
                          <FaEnvelope className="me-2 text-muted" />
                          {order.shippingAddress.email}
                        </p>
                      </Col>
                      <Col md={6}>
                        <p className="mb-1">
                          <strong>Adres:</strong>{" "}
                          {order.shippingAddress.address}
                        </p>
                        <p className="mb-1">
                          <strong>
                            {order.shippingAddress.district} /{" "}
                            {order.shippingAddress.city}
                          </strong>
                        </p>
                        {order.shippingAddress.zipCode && (
                          <p className="mb-1">
                            <strong>Posta Kodu:</strong>{" "}
                            {order.shippingAddress.zipCode}
                          </p>
                        )}
                      </Col>
                    </Row>
                  </div>
                )}

                {/* Ürünler */}
                <h6 className="mb-3">Sipariş Detayı</h6>
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Ürün</th>
                        <th className="text-center">Adet</th>
                        <th className="text-end">Birim Fiyat</th>
                        <th className="text-end">Toplam</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, index) => (
                        <tr key={index}>
                          <td>
                            <div className="d-flex align-items-center">
                              <img
                                src={
                                  item.image || "https://via.placeholder.com/50"
                                }
                                alt={item.name}
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  objectFit: "cover",
                                  borderRadius: "8px",
                                  marginRight: "15px",
                                }}
                              />
                              {item.name}
                            </div>
                          </td>
                          <td className="text-center align-middle">
                            {item.quantity}
                          </td>
                          <td className="text-end align-middle">
                            {item.price.toFixed(2)} TL
                          </td>
                          <td className="text-end align-middle fw-bold">
                            {(item.price * item.quantity).toFixed(2)} TL
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan="3" className="text-end">
                          <strong>Ara Toplam:</strong>
                        </td>
                        <td className="text-end">
                          <strong>
                            {order.subtotal?.toFixed(2) ||
                              order.total.toFixed(2)}{" "}
                            TL
                          </strong>
                        </td>
                      </tr>
                      <tr>
                        <td colSpan="3" className="text-end">
                          <strong>
                            Kargo ({order.shippingCompany?.name || "Standart"}):
                          </strong>
                        </td>
                        <td className="text-end text-success">
                          <strong>
                            {order.shipping === 0
                              ? "Ücretsiz"
                              : order.shipping?.toFixed(2) + " TL"}
                          </strong>
                        </td>
                      </tr>
                      <tr>
                        <td colSpan="3" className="text-end">
                          <h5>Genel Toplam:</h5>
                        </td>
                        <td className="text-end">
                          <h5 className="text-primary">
                            {order.total.toFixed(2)} TL
                          </h5>
                        </td>
                      </tr>
                    </tfoot>
                  </Table>
                </div>

                {/* Sipariş Notu */}
                <div className="mt-3 text-muted small">
                  <p className="mb-0">
                    <FaClock className="me-1" />
                    Sipariş Tarihi: {formatDate(order.date)}
                  </p>
                </div>
              </Card.Body>
            )}
          </Card>
        );
      })}
    </div>
  );
};

export default Orders;
