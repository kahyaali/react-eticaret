// pages/Contact.jsx
import React, { useState } from "react";
import { Container, Row, Col, Form, Button, Card } from "react-bootstrap";
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaClock,
  FaPaperPlane,
} from "react-icons/fa";
import { toast } from "react-toastify";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Form validasyonu
    if (!formData.name || !formData.email || !formData.message) {
      toast.warning("Lütfen tüm alanları doldurun!");
      return;
    }

    // Burada gerçek bir API'ye gönderebilirsin
    console.log("İletişim formu:", formData);

    toast.success("Mesajınız gönderildi! En kısa sürede size dönüş yapacağız.");

    // Formu temizle
    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <Container className="py-4">
      <h2 className="text-center mb-4">İletişim</h2>

      <Row>
        <Col md={4}>
          <Card className="mb-4">
            <Card.Body>
              <div className="text-center mb-4">
                <FaEnvelope size={30} className="text-primary mb-2" />
                <h6>E-posta</h6>
                <p className="text-muted">info@eticaret.com</p>
                <p className="text-muted">destek@eticaret.com</p>
              </div>

              <div className="text-center mb-4">
                <FaPhone size={30} className="text-primary mb-2" />
                <h6>Telefon</h6>
                <p className="text-muted">0850 123 45 67</p>
                <p className="text-muted">0555 444 33 22</p>
              </div>

              <div className="text-center mb-4">
                <FaMapMarkerAlt size={30} className="text-primary mb-2" />
                <h6>Adres</h6>
                <p className="text-muted">
                  İstanbul Teknokent, Ar-Ge Binası No:42
                  <br />
                  Sarıyer/İstanbul
                </p>
              </div>

              <div className="text-center">
                <FaClock size={30} className="text-primary mb-2" />
                <h6>Çalışma Saatleri</h6>
                <p className="text-muted">Hafta içi: 09:00 - 18:00</p>
                <p className="text-muted">Cumartesi: 10:00 - 16:00</p>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card>
            <Card.Body>
              <h5 className="mb-4">Bize Mesaj Gönderin</h5>

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Adınız Soyadınız *</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Adınız Soyadınız"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>E-posta Adresiniz *</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="ornek@email.com"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Konu</Form.Label>
                  <Form.Control
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Mesajınızın konusu"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Mesajınız *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Mesajınızı yazın..."
                    required
                  />
                </Form.Group>

                <div className="text-end">
                  <Button type="submit" variant="primary">
                    <FaPaperPlane className="me-2" />
                    Gönder
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Harita */}
      <Card className="mt-4">
        <Card.Body>
          <h5 className="mb-3">Konum</h5>
          <iframe
            title="Mağaza Konumu"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d12037.852231349814!2d29.011665!3d41.085013!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDHCsDA1JzA2LjAiTiAyOcKwMDAnNDIuMCJF!5e0!3m2!1str!2str!4v1234567890"
            width="100%"
            height="300"
            style={{ border: 0, borderRadius: "10px" }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Contact;
