// context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from "react";
import { toast } from "react-toastify";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      console.log("AuthContext - storedUser:", storedUser);

      if (storedUser && storedUser !== "undefined" && storedUser !== "null") {
        const parsedUser = JSON.parse(storedUser);
        console.log("AuthContext - parsedUser:", parsedUser);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error("AuthContext - user parse error:", error);
      localStorage.removeItem("user");
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      console.log("Login attempt:", { email, password });

      // ADMIN GİRİŞİ - ÖZEL KONTROL
      if (email === "admin@example.com" && password === "admin123") {
        const adminUser = {
          id: 1,
          email: email,
          name: "Admin Kullanıcı",
          role: "admin", // role = admin OLMALI!
        };
        console.log("Admin user created:", adminUser);
        localStorage.setItem("user", JSON.stringify(adminUser));
        setUser(adminUser);
        toast.success("Admin girişi başarılı!");
        return true;
      }
      // NORMAL KULLANICI GİRİŞİ
      else if (email && password) {
        const normalUser = {
          id: Date.now(),
          email: email,
          name: email.split("@")[0],
          role: "user", // role = user
        };
        console.log("Normal user created:", normalUser);
        localStorage.setItem("user", JSON.stringify(normalUser));
        setUser(normalUser);
        toast.success("Giriş başarılı!");
        return true;
      } else {
        toast.error("E-posta veya şifre hatalı!");
        return false;
      }
    } catch (error) {
      console.error("AuthContext - login error:", error);
      toast.error("Giriş başarısız!");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);

      const newUser = {
        id: Date.now(),
        email: userData.email,
        name: userData.name || userData.email.split("@")[0],
        role: "user",
      };

      const users = JSON.parse(localStorage.getItem("users") || "[]");
      users.push(newUser);
      localStorage.setItem("users", JSON.stringify(users));

      toast.success("Kayıt başarılı! Şimdi giriş yapabilirsiniz.");
      return true;
    } catch (error) {
      console.error("AuthContext - register error:", error);
      toast.error("Kayıt başarısız!");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("userLoggedOut"));
    toast.success("Çıkış yapıldı!");
    console.log("AuthContext - logout successful");
  };

  // Admin kontrolü için yardımcı
  const isAdmin = user?.role === "admin";
  console.log("AuthContext - current user:", user);
  console.log("AuthContext - isAdmin:", isAdmin);

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    isAdmin, // isAdmin'i ekledik
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
