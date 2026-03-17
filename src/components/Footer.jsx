// components/Footer.jsx
import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaYoutube,
  FaEnvelope,
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="footer mt-5 bg-light py-4">
      <Container>
        <Row>
          <Col md={4} className="mb-3">
            <h5 className="text-gradient">E-Ticaret</h5>
            <p className="text-muted">
              En kaliteli ürünler, en uygun fiyatlarla.
              <br />
              Güvenli alışverişin adresi.
            </p>
            <div className="social-links">
              <a href="#" className="text-muted me-2">
                <FaFacebook size={20} />
              </a>
              <a href="#" className="text-muted me-2">
                <FaTwitter size={20} />
              </a>
              <a href="#" className="text-muted me-2">
                <FaInstagram size={20} />
              </a>
              <a href="#" className="text-muted">
                <FaYoutube size={20} />
              </a>
            </div>
          </Col>

          <Col md={2} className="mb-3">
            <h6>Hızlı Linkler</h6>
            <ul className="list-unstyled">
              <li>
                <Link to="/" className="text-muted text-decoration-none">
                  Ana Sayfa
                </Link>
              </li>
              <li>
                <Link
                  to="/products"
                  className="text-muted text-decoration-none"
                >
                  Ürünler
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-muted text-decoration-none">
                  Sepet
                </Link>
              </li>
              <li>
                <Link to="/orders" className="text-muted text-decoration-none">
                  Siparişler
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-muted text-decoration-none">
                  İletişim
                </Link>
              </li>{" "}
              {/* Yeni eklendi */}
            </ul>
          </Col>

          <Col md={3} className="mb-3">
            <h6>Kategoriler</h6>
            <ul className="list-unstyled">
              <li>
                <Link
                  to="/category/telefon"
                  className="text-muted text-decoration-none"
                >
                  Telefonlar
                </Link>
              </li>
              <li>
                <Link
                  to="/category/bilgisayar"
                  className="text-muted text-decoration-none"
                >
                  Bilgisayarlar
                </Link>
              </li>
              <li>
                <Link
                  to="/category/tablet"
                  className="text-muted text-decoration-none"
                >
                  Tabletler
                </Link>
              </li>
              <li>
                <Link
                  to="/category/aksesuar"
                  className="text-muted text-decoration-none"
                >
                  Aksesuarlar
                </Link>
              </li>
            </ul>
          </Col>

          <Col md={3} className="mb-3">
            <h6>İletişim</h6>
            <ul className="list-unstyled">
              <li className="text-muted">
                <FaEnvelope className="me-2" />
                info@eticaret.com
              </li>
              <li className="text-muted">
                <FaFacebook className="me-2" />
                /eticaret
              </li>
              <li className="text-muted">
                <FaTwitter className="me-2" />
                @eticaret
              </li>
              <li className="text-muted">
                <FaInstagram className="me-2" />
                @eticaret
              </li>
            </ul>
          </Col>
        </Row>

        <Row className="border-top pt-3 mt-3">
          <Col className="text-center text-muted">
            <small>
              &copy; {new Date().getFullYear()} E-Ticaret. Tüm hakları saklıdır.
            </small>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
