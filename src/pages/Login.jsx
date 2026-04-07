import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import "bootstrap/dist/css/bootstrap.min.css";
import { Link } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  // Animasi particles (opsional - bisa dihapus jika berat)
  useEffect(() => {
    const createParticle = () => {
      const particle = document.createElement('div');
      particle.style.position = 'absolute';
      particle.style.width = Math.random() * 5 + 2 + 'px';
      particle.style.height = particle.style.width;
      particle.style.background = 'rgba(255, 255, 255, 0.6)';
      particle.style.borderRadius = '50%';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.top = '100%';
      particle.style.pointerEvents = 'none';
      particle.style.animation = `floatUp ${Math.random() * 3 + 4}s linear`;
      
      const container = document.getElementById('particles-container');
      if (container) {
        container.appendChild(particle);
        setTimeout(() => particle.remove(), 7000);
      }
    };

    const interval = setInterval(createParticle, 300);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // ✅ FIX: Redirect URL sesuai yang kamu sebutkan
    const endpoints = [
      { 
        url: "http://localhost:3000/api/admin/login",
        role: "admin", 
        redirect: "/dashboard",  // ✅ Admin → /dashboard
        payload: { username, password }
      },
      { 
        url: "http://localhost:3000/api/auth/login",
        role: "anggota", 
        redirect: "/user-dashboard",  // ✅ Anggota → /user-dashboard
        payload: { email: username, password }
      },
    ];

    let lastError = "Username/email atau password salah";

    for (const ep of endpoints) {
      try {
        console.log(`🔄 Trying ${ep.role} login...`);
        
        const response = await fetch(ep.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ep.payload)
        });
        
        console.log(`📥 Response status: ${response.status}`);
        
        const data = await response.json();
        console.log(`📥 Response ${ep.role}:`, data);

        if (data.success) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.data));
          localStorage.setItem("role", ep.role);
          
          showToast(`✅ Login ${ep.role} berhasil!`, 'success');
          
          // ✅ FIX: Pastikan navigasi ke URL yang benar
          console.log(`🚀 Navigating to: ${ep.redirect}`);
          navigate(ep.redirect);
          return;
        }
        
        lastError = data.message || lastError;
        console.log(`❌ ${ep.role} login failed:`, data.message);
        
      } catch (err) {
        console.error(`💥 Error calling ${ep.url}:`, err);
        // Lanjut ke endpoint berikutnya, jangan langsung error
      }
    }

    setError(lastError);
    setLoading(false);
    showToast(`❌ ${lastError}`, 'error');
  };

  const showToast = (message, type) => {
    // Hapus toast lama jika ada
    const oldToast = document.querySelector('.custom-toast');
    if (oldToast) oldToast.remove();
    
    const toast = document.createElement('div');
    toast.className = `custom-toast alert alert-${type === 'success' ? 'success' : 'danger'} position-fixed top-0 end-0 m-3`;
    toast.style.zIndex = '9999';
    toast.style.minWidth = '300px';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) toast.remove();
      }, 300);
    }, 3000);
  };

  return (
    <>
      <style>{`
        @keyframes floatUp {
          to { transform: translateY(-100vh); opacity: 0; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
        .login-container {
          position: relative;
          min-height: 100vh;
          overflow: hidden;
          /* ✅ FIX: Fallback gradient jika gambar tidak ada */
          background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #ed4264 100%);
          background-image: url('/images/bg-perpustakaan.png'), linear-gradient(135deg, #667eea 0%, #764ba2 50%, #ed4264 100%);
          background-size: cover, cover;
          background-position: center, center;
          background-blend-mode: overlay;
        }
        .overlay-gradient {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.85) 0%, rgba(118, 75, 162, 0.85) 50%, rgba(237, 66, 100, 0.85) 100%);
          z-index: 1;
        }
        .overlay-pattern {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background-image: repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.03) 35px, rgba(255,255,255,.03) 70px);
          z-index: 2;
        }
        #particles-container {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          z-index: 3;
          pointer-events: none;
        }
        .content-wrapper {
          position: relative;
          z-index: 4;
        }
        .left-section {
          animation: slideInLeft 1s ease-out;
        }
        .login-card {
          animation: fadeInUp 1s ease-out;
          backdrop-filter: blur(20px);
          background: rgba(255, 255, 255, 0.95) !important;
          border: 1px solid rgba(255, 255, 255, 0.3) !important;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1) inset !important;
          transition: all 0.3s ease;
        }
        .login-card:hover {
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.2) inset !important;
          transform: translateY(-5px);
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(15px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
        }
        .form-control:focus {
          border-color: #667eea !important;
          box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.25) !important;
        }
        .btn-gradient {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          position: relative;
          overflow: hidden;
          transition: all 0.4s ease;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
        .btn-gradient:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 35px rgba(102, 126, 234, 0.5);
          background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
        }
        .btn-gradient::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
          transition: left 0.6s;
        }
        .btn-gradient:hover::before { left: 100%; }
        .floating-icon { animation: pulse 2s ease-in-out infinite; }
        .input-icon {
          position: absolute;
          right: 15px; top: 50%;
          transform: translateY(-50%);
          cursor: pointer;
          color: #667eea;
          transition: all 0.3s ease;
        }
        .input-icon:hover { transform: translateY(-50%) scale(1.2); }
        .title-gradient {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .feature-icon {
          width: 60px; height: 60px;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(10px);
          border-radius: 15px;
          display: flex; align-items: center; justify-content: center;
          font-size: 24px; margin-bottom: 15px;
          transition: all 0.3s ease;
        }
        .feature-icon:hover {
          background: rgba(255, 255, 255, 0.25);
          transform: scale(1.1) rotate(5deg);
        }
      `}</style>

      <div className="login-container">
        <div className="overlay-gradient"></div>
        <div className="overlay-pattern"></div>
        <div id="particles-container"></div>

        <div className="content-wrapper">
          <div className="container-fluid">
            <div className="row min-vh-100">
              {/* LEFT SIDE - Info Section */}
              <div className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center p-5 left-section">
                <div className="text-white">
                  <div className="mb-5 text-center">
                    <div className="mb-4">
                      <div style={{
                        width: '100px', height: '100px',
                        background: 'rgba(255, 255, 255, 0.2)',
                        backdropFilter: 'blur(10px)',
                        borderRadius: '25px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto', border: '2px solid rgba(255, 255, 255, 0.3)',
                        fontSize: '48px'
                      }} className="floating-icon">
                        📚
                      </div>
                    </div>
                    <h1 className="display-4 fw-bold mb-3" style={{textShadow: '0 5px 15px rgba(0,0,0,0.3)'}}>
                      Perpustakaan Digital
                    </h1>
                    <p className="fs-5 opacity-75">
                      Sistem Manajemen Perpustakaan Modern & Terintegrasi
                    </p>
                  </div>
                  <div className="row g-4 mt-4">
                    <div className="col-md-6">
                      <div className="glass-card p-4 rounded-4 h-100">
                        <div className="feature-icon">📖</div>
                        <h5 className="fw-bold mb-2">Koleksi Lengkap</h5>
                        <p className="mb-0 opacity-75 small">Ribuan buku digital dan fisik dalam satu platform</p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="glass-card p-4 rounded-4 h-100">
                        <div className="feature-icon">🔒</div>
                        <h5 className="fw-bold mb-2">Aman & Terpercaya</h5>
                        <p className="mb-0 opacity-75 small">Data Anda terlindungi dengan sistem keamanan terbaik</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDE - Login Form */}
              <div className="col-lg-6 d-flex align-items-center justify-content-center p-4">
                <div className="w-100" style={{maxWidth: '500px'}}>
                  <div className="card login-card border-0 rounded-4 shadow-lg">
                    <div className="card-body p-5">
                      <div className="text-center mb-4">
                        <h2 className="fw-bold title-gradient mb-2">Selamat Datang! 👋</h2>
                        <p className="text-muted">Masuk untuk mengakses perpustakaan digital</p>
                      </div>

                      {error && (
                        <div className="alert alert-danger alert-dismissible fade show rounded-3" role="alert">
                          <strong>⚠️ Oops!</strong> {error}
                          <button type="button" className="btn-close" onClick={() => setError('')}></button>
                        </div>
                      )}

                      <form onSubmit={handleLogin}>
                        <div className="mb-3">
                          <label className="form-label fw-semibold">Username / Email <span className="text-danger">*</span></label>
                          <div className="position-relative">
                            <input
                              type="text"
                              className="form-control form-control-lg rounded-3 ps-3"
                              placeholder="Masukkan username atau email"
                              value={username}
                              onChange={(e) => setUsername(e.target.value)}
                              required
                              disabled={loading}
                              style={{paddingRight: '45px'}}
                            />
                            <span className="input-icon">👤</span>
                          </div>
                        </div>

                        <div className="mb-3">
                          <label className="form-label fw-semibold">Password <span className="text-danger">*</span></label>
                          <div className="position-relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              className="form-control form-control-lg rounded-3 ps-3"
                              placeholder="Masukkan password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              required
                              disabled={loading}
                              style={{paddingRight: '45px'}}
                            />
                            <span className="input-icon" onClick={() => setShowPassword(!showPassword)}>
                              {showPassword ? "👁️" : "🔒"}
                            </span>
                          </div>
                        </div>

                        <div className="d-flex justify-content-between align-items-center mb-4">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id="rememberMe"
                              checked={remember}
                              onChange={(e) => setRemember(e.target.checked)}
                              disabled={loading}
                            />
                            <label className="form-check-label" htmlFor="rememberMe">Ingat saya</label>
                          </div>
                          <a href="#" className="text-decoration-none fw-semibold" style={{color: '#667eea'}}
                            onClick={(e) => { e.preventDefault(); alert('Fitur lupa password segera hadir!'); }}>
                            Lupa Password?
                          </a>
                        </div>

                        <button type="submit" className="btn btn-gradient btn-lg w-100 text-white rounded-3 mb-3" disabled={loading}>
                          {loading ? (
                            <><span className="spinner-border spinner-border-sm me-2"></span> Memproses...</>
                          ) : (
                            <>🚀 Masuk Sekarang</>
                          )}
                        </button>

                        <div className="text-center mt-3">
                          <span className="text-muted">Belum punya akun? </span>
                          <Link to="/register" className="text-decoration-none fw-bold" style={{ color: '#667eea' }}>
                            Daftar Sekarang ✨
                          </Link>
                        </div>
                      </form>
                    </div>
                  </div>
                  <div className="text-center mt-4 text-white">
                    <small className="opacity-75">© 2024 Perpustakaan Digital. All rights reserved.</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}