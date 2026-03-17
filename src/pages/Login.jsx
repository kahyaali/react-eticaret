// pages/Login.jsx
import React, { useState } from "react";
import { Form, Button, Card, Alert } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaEnvelope, FaLock } from "react-icons/fa";

const Login = () => {
  // Burada const ile tanımlanmış
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setLoading(true);
      await login(email, password);
      navigate("/");
    } catch (error) {
      setError("Giriş başarısız!");
    }
    setLoading(false);
  };

  return (
    <Card className="auth-card">
      <Card.Body>
        <h2>Giriş Yap</h2>
        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>
              <FaEnvelope className="me-2" />
              E-posta
            </Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              <FaLock className="me-2" />
              Şifre
            </Form.Label>
            <Form.Control
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Button disabled={loading} className="w-100" type="submit">
            Giriş Yap
          </Button>
        </Form>

        <div className="text-center mt-3">
          <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
        </div>
      </Card.Body>
    </Card>
  );
};

export default Login; // EN ÖNEMLİ KISIM: default export!
