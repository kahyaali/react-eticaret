// pages/NotFound.jsx
import React from "react";
import { Button, Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaHome,
  FaSearch,
  FaArrowLeft,
  FaExclamationTriangle,
  FaEnvelope,
} from "react-icons/fa";

const NotFound = () => {
  return (
    <div className="not-found-page py-5">
      <Container className="text-center">
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <div className="not-found-image mb-4">
              <FaExclamationTriangle size={100} className="text-warning mb-3" />
              <h1 className="display-1 fw-bold text-primary">404</h1>
            </div>

            <h2 className="mb-3">Sayfa Bulunamadı!</h2>

            <p className="text-muted mb-4">
              Aradığınız sayfa taşınmış, kaldırılmış veya hiç var olmamış
              olabilir.
              <br />
              Ana sayfaya dönerek alışverişe devam edebilirsiniz.
            </p>

            <div className="suggested-links mb-4">
              <h5 className="mb-3">Şunlara da göz atabilirsiniz:</h5>
              <div className="d-flex justify-content-center gap-3 flex-wrap">
                <Button
                  variant="outline-primary"
                  onClick={() => (window.location.href = "/")}
                  className="d-flex align-items-center"
                >
                  <FaHome className="me-2" />
                  Ana Sayfa
                </Button>
                <Button
                  variant="outline-success"
                  onClick={() => (window.location.href = "/products")}
                  className="d-flex align-items-center"
                >
                  <FaSearch className="me-2" />
                  Ürünleri İncele
                </Button>
                <Button
                  variant="outline-info"
                  onClick={() => (window.location.href = "/contact")}
                  className="d-flex align-items-center"
                >
                  <FaEnvelope className="me-2" />
                  İletişim
                </Button>
                <Button
                  variant="outline-secondary"
                  onClick={() => window.history.back()}
                  className="d-flex align-items-center"
                >
                  <FaArrowLeft className="me-2" />
                  Geri Dön
                </Button>
              </div>
            </div>

            <div className="popular-categories mt-5">
              <h6 className="text-muted mb-3">POPÜLER KATEGORİLER</h6>
              <div className="d-flex justify-content-center gap-2 flex-wrap">
                <Button
                  variant="light"
                  size="sm"
                  onClick={() => (window.location.href = "/category/telefon")}
                  className="rounded-pill"
                >
                  📱 Telefonlar
                </Button>
                <Button
                  variant="light"
                  size="sm"
                  onClick={() =>
                    (window.location.href = "/category/bilgisayar")
                  }
                  className="rounded-pill"
                >
                  💻 Bilgisayarlar
                </Button>
                <Button
                  variant="light"
                  size="sm"
                  onClick={() => (window.location.href = "/category/tablet")}
                  className="rounded-pill"
                >
                  📱 Tabletler
                </Button>
                <Button
                  variant="light"
                  size="sm"
                  onClick={() => (window.location.href = "/category/aksesuar")}
                  className="rounded-pill"
                >
                  🎧 Aksesuarlar
                </Button>
              </div>
            </div>

            <div className="help-section mt-5 pt-4 border-top">
              <p className="text-muted small">
                Sorun yaşamaya devam ediyor musunuz?
                <Button
                  variant="link"
                  onClick={() => (window.location.href = "/contact")}
                  className="ms-1 p-0"
                >
                  Bize ulaşın
                </Button>
              </p>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default NotFound;
