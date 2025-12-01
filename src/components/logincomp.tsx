"use client";

import { supabase } from "@/lib/supabaseClient";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function JuryLoginPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // ======================
  // HANDLE CHANGE
  // ======================
  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
    if (error) setError("");
  };

  // ======================
  // HANDLE SUBMIT (FINAL FIXED)
  // ======================
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    console.log("🔥 SUBMIT JALAN");

    if (!formData.username || !formData.password) {
      setError("Harap isi semua kolom");
      return;
    }

    setIsLoading(true);

    // 1️⃣ Ambil user
    const { data: user, error: err } = await supabase
      .from("judges")
      .select("id, name, username, password")
      .eq("username", formData.username)
      .single();

    console.log("USER =", user);

    // 2️⃣ Validasi user
    if (err || !user) {
      setError("Akun tidak ditemukan");
      setIsLoading(false);
      return;
    }

    // 3️⃣ Validasi password
    if (user.password !== formData.password) {
      setError("Akun tidak ditemukan");
      setIsLoading(false);
      return;
    }

    // ======================
    // 4️⃣ Simpan SESSION — WAJIB!
    // ======================

    // COOKIE → untuk middleware
    document.cookie = `jurySession=${user.id}; path=/; max-age=86400; SameSite=Lax`;

    // LOCAL STORAGE → untuk navbar & data user
    localStorage.setItem("juryData", JSON.stringify(user));

    // 5️⃣ Redirect
    router.push("/dashboardpage");
    setIsLoading(false);
  };

  return (
    <div className="login-wrapper d-flex align-items-center justify-content-center vh-100">

      {/* BRANDING SIDE */}
      <div className="branding-side">
        <div className="branding-content">
          <div className="brand-icon mb-4">
            <i className="bi bi-award-fill"></i>
          </div>
          <h1 className="brand-title mb-3">
            IYSA Competition Assessment System
          </h1>
          <p className="brand-subtitle">
            Secure platform for judges members to evaluate and score competition participants.
          </p>
        </div>
      </div>

      {/* FORM SIDE */}
      <div className="form-side">
        <div className="form-container">
          <div className="text-center mb-4">
            <div className="login-badge mb-3">
              <i className="bi bi-person-badge-fill"></i>
            </div>
            <h2 className="form-title mb-2">Judges Login Panel</h2>
            <p className="form-subtitle text-muted">
              Welcome to IYSA Assessment System! Please login.
            </p>
          </div>

          {/* ERROR ALERT */}
          {error && (
            <div className="alert alert-danger d-flex align-items-center">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              <div>{error}</div>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>

            {/* USERNAME FIELD */}
            <div className="form-floating mb-3">
              <input
                type="text"
                className="form-control"
                name="username"
                placeholder="username"
                value={formData.username}
                onChange={handleChange}
                disabled={isLoading}
              />
              <label><i className="bi bi-person me-2"></i>Username</label>
            </div>

            {/* PASSWORD FIELD */}
            <div className="form-floating mb-3 position-relative">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
              />
              <label><i className="bi bi-lock me-2"></i>Password</label>

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isLoading}
              >
                <i className={`bi ${showPassword ? "bi-eye-slash-fill" : "bi-eye-fill"}`}></i>
              </button>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="btn btn-primary w-100 login-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Signing in...
                </>
              ) : (
                <>
                  Sign In <i className="bi bi-arrow-right ms-2"></i>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
