import React, { useState, useEffect, useRef } from "react";
import {
  Camera, Hash, ShieldCheck, Calendar, LogOut, User, Mail, Lock, Save, X,
  Phone, MapPin, Globe, Bell, Moon, Sun, CreditCard, Key, Eye, EyeOff,
  CheckCircle, AlertCircle, Upload, Settings, Check, Copy, ExternalLink
} from "lucide-react";

const ProfileModal = ({ show, onClose, handleLogout, user, setUser }) => {

  const [formData, setFormData] = useState({
    nama: user?.nama || "",
    email: user?.email || "admin@perpus.com",
    phone: user?.phone || "",
    address: user?.address || "",
    city: user?.city || "",
    website: user?.website || "",
    bio: user?.bio || ""
  });

  const [passwordData, setPasswordData] = useState({
    newPassword: "",
    confirmPassword: ""
  });

  const [activeTab, setActiveTab] = useState('general');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [notificationPref, setNotificationPref] = useState({
    email: true,
    push: true,
    sms: false
  });
  const [themePref, setThemePref] = useState('system');
  const modalRef = useRef(null);

  useEffect(() => {
    if (show) {
      // Reset form when modal opens
      setFormData({
        nama: user?.nama || "",
        email: user?.email || "admin@perpus.com",
        phone: user?.phone || "",
        address: user?.address || "",
        city: user?.city || "",
        website: user?.website || "",
        bio: user?.bio || ""
      });
      setPasswordData({ newPassword: "", confirmPassword: "" });
      setShowSuccess(false);
      setShowError(false);
    }
  }, [show, user]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
        // In real app, you'd upload to server here
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!formData.nama.trim()) {
      setErrorMessage("Nama wajib diisi!"); // Set pesan spesifik
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    if (passwordData.newPassword && passwordData.newPassword !== passwordData.confirmPassword) {
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return false;
    }

    return true;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMessage(""); // Reset pesan error

    if (!validateForm()) return;

    setIsSaving(true);

    try {
      const token = localStorage.getItem("token");

      // Kirim ke backend
      const response = await fetch("http://localhost:3000/api/admin/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          nama: formData.nama,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          website: formData.website,
          bio: formData.bio,
          password: passwordData.newPassword
        })
      });

      const data = await response.json();

      if (!data.success) {
        // Kalau backend menolak (misal error database), lempar ke catch
        throw new Error(data.message || "Gagal update profil");
      }

      // Update state aplikasi
      const updatedUser = { ...data.user, avatar: avatarPreview || user?.avatar };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setShowSuccess(true);
      triggerConfetti();

      setTimeout(() => {
        setIsSaving(false);
        setShowSuccess(false);
        onClose();
      }, 1500);

    } catch (error) {
      console.error('Error saving:', error);
      // Tampilkan pesan error dari backend ke layar user
      setErrorMessage(error.message);
      setShowError(true);
      setIsSaving(false);
      setTimeout(() => setShowError(false), 3000);
    }
  };

  const triggerConfetti = () => {
    // Create confetti effect
    const confettiContainer = document.createElement('div');
    confettiContainer.className = 'confetti-container';
    document.body.appendChild(confettiContainer);

    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti-piece';
      confetti.style.left = `${Math.random() * 100}%`;
      confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 70%, 60%)`;
      confetti.style.animationDelay = `${Math.random() * 2}s`;
      confettiContainer.appendChild(confetti);
    }

    setTimeout(() => {
      document.body.removeChild(confettiContainer);
    }, 3000);
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  if (!show) return null;

  return (
    <div
      className="modal d-block d-flex align-items-center justify-content-center"
      style={{
        backgroundColor: "rgba(0,0,0,0.85)",
        zIndex: 2000,
        backdropFilter: "blur(10px)",
        transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
      }}
      onClick={(e) => e.target === modalRef.current && onClose()}
    >
      <style>{`
        @keyframes modalZoomIn {
          from { 
            opacity: 0; 
            transform: scale(0.85) translateY(30px);
            filter: blur(10px);
          }
          to { 
            opacity: 1; 
            transform: scale(1) translateY(0);
            filter: blur(0);
          }
        }
        
        @keyframes modalZoomOut {
          from { 
            opacity: 1; 
            transform: scale(1) translateY(0);
          }
          to { 
            opacity: 0; 
            transform: scale(0.85) translateY(30px);
          }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4); }
          70% { box-shadow: 0 0 0 12px rgba(102, 126, 234, 0); }
        }
        
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes confettiFall {
          0% { transform: translateY(-100%) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        
        .modal-animate {
          animation: modalZoomIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        
        .modal-exit {
          animation: modalZoomOut 0.3s ease;
        }
        
        .input-focus-purple:focus {
          border-color: #667eea !important;
          box-shadow: 0 0 0 0.3rem rgba(102, 126, 234, 0.25) !important;
          background-color: white !important;
        }
        
        .input-focus-success:focus {
          border-color: #10b981 !important;
          box-shadow: 0 0 0 0.3rem rgba(16, 185, 129, 0.25) !important;
        }
        
        .input-focus-danger:focus {
          border-color: #ef4444 !important;
          box-shadow: 0 0 0 0.3rem rgba(239, 68, 68, 0.25) !important;
        }
        
        .nav-pills .nav-link {
          transition: all 0.3s ease;
          font-weight: 600;
          color: #6b7280;
        }
        
        .nav-pills .nav-link:hover {
          background: rgba(102, 126, 234, 0.1);
          color: #667eea;
        }
        
        .nav-pills .nav-link.active {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }
        
        .avatar-upload-hover {
          transition: all 0.3s ease;
        }
        
        .avatar-upload-hover:hover {
          transform: scale(1.05);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
        }
        
        .confetti-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 9999;
        }
        
        .confetti-piece {
          position: absolute;
          width: 10px;
          height: 20px;
          background: linear-gradient(to bottom, #ff4d8d, #4d79ff, #4dff91);
          border-radius: 0 0 4px 4px;
          animation: confettiFall 3s ease-in-out forwards;
        }
        
        .badge-role {
          background: linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 100%);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.2);
        }
        
        .info-badge {
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.15);
          backdrop-filter: blur(5px);
        }
        
        .success-toast {
          position: fixed;
          bottom: 20px;
          right: 20px;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          padding: 16px 24px;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(16, 185, 129, 0.4);
          transform: translateX(400px);
          transition: transform 0.3s ease;
          z-index: 10000;
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 600;
        }
        
        .success-toast.show {
          transform: translateX(0);
        }
        
        .error-toast {
          position: fixed;
          bottom: 20px;
          right: 20px;
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          padding: 16px 24px;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(239, 68, 68, 0.4);
          transform: translateX(400px);
          transition: transform 0.3s ease;
          z-index: 10000;
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 600;
        }
        
        .error-toast.show {
          transform: translateX(0);
        }
        
        .loading-spinner {
          width: 24px;
          height: 24px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-top: 3px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .password-toggle {
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .password-toggle:hover {
          color: #667eea;
        }
        
        .copy-btn {
          cursor: pointer;
          transition: all 0.2s ease;
          padding: 6px 12px;
          border-radius: 8px;
          background: rgba(102, 126, 234, 0.1);
        }
        
        .copy-btn:hover {
          background: rgba(102, 126, 234, 0.2);
          color: #667eea;
        }
      `}</style>

      {/* Success/Error Toasts */}
      {showSuccess && (
        <div className="success-toast show">
          <CheckCircle size={20} />
          <span>Profil berhasil diperbarui! ✨</span>
        </div>
      )}

      {showError && (
        <div className="error-toast show">
          <AlertCircle size={20} />
          <span>
            {errorMessage || (passwordData.newPassword !== passwordData.confirmPassword ? 'Password tidak cocok!' : 'Terjadi kesalahan!')}
          </span>
        </div>
      )}

      <div className="modal-dialog modal-lg modal-animate" style={{ width: '100%', maxWidth: '900px' }}>
        <div className="modal-content border-0 rounded-5 shadow-xxl overflow-hidden" ref={modalRef}>
          <div className="row g-0">
            {/* SISI KIRI: DETAIL AKUN (GRADIENT SECTION) */}
            <div
              className="col-md-4 text-white p-5 d-flex flex-column position-relative"
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                backgroundSize: '200% 200%',
                animation: 'gradientBG 8s ease infinite'
              }}
            >
              <style>{`
                @keyframes gradientBG {
                  0% { background-position: 0% 50%; }
                  50% { background-position: 100% 50%; }
                  100% { background-position: 0% 50%; }
                }
              `}</style>

              {/* Decorative elements */}
              <div style={{
                position: 'absolute',
                top: '20%',
                left: '10%',
                width: '80px',
                height: '80px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '50%',
                filter: 'blur(40px)'
              }}></div>

              <div style={{
                position: 'absolute',
                bottom: '25%',
                right: '15%',
                width: '60px',
                height: '60px',
                background: 'rgba(255,255,255,0.15)',
                borderRadius: '50%',
                filter: 'blur(30px)'
              }}></div>

              <div className="text-center mb-4 animate__animated animate__fadeInDown">
                <div className="position-relative d-inline-block mb-4">
                  <div
                    className="rounded-circle bg-white d-flex align-items-center justify-content-center shadow-xl border border-4 border-white border-opacity-25 avatar-upload-hover overflow-hidden"
                    style={{
                      width: "130px",
                      height: "130px",
                      // LOGIKA BENAR: Cek preview dulu, kalau gak ada cek user.avatar, kalau gak ada baru putih
                      background: avatarPreview
                        ? `url(${avatarPreview}) center/cover no-repeat`
                        : user?.avatar && user.avatar.length > 10 // Cek apakah avatar adalah data gambar (panjang)
                          ? `url(${user.avatar}) center/cover no-repeat`
                          : 'white' 
                    }}
                  >

                    {(!avatarPreview && (!user?.avatar || user.avatar.length < 10)) && (
                      <span style={{ fontSize: "55px" }}>👩</span>
                    )}
                  </div>
                  <label
                    htmlFor="changePhoto"
                    className="btn btn-light btn-sm position-absolute bottom-0 end-0 rounded-circle p-2 shadow-lg"
                    style={{
                      cursor: 'pointer',
                      transform: 'scale(1)',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <Camera size={18} className="text-primary" />
                    <input
                      type="file"
                      id="changePhoto"
                      className="d-none"
                      accept="image/*"
                      onChange={handleAvatarChange}
                    />
                  </label>
                </div>

                <h4 className="fw-bold mb-1 fs-4">
                  {user?.nama || user?.nama_admin || user?.username || "Admin"}
                </h4>
                <span className="badge badge-role text-white rounded-pill px-4 py-2 small mb-4 shadow-sm d-inline-flex align-items-center gap-2">
                  <ShieldCheck size={14} />
                  {user?.role || "Super Admin"}
                </span>
              </div>

              <div className="text-start mt-2 info-badge p-3 rounded-4 w-100 shadow-sm mb-4 animate__animated animate__fadeInUp">
                <div className="mb-3 d-flex align-items-center gap-2 small">
                  <div className="bg-white bg-opacity-20 rounded-circle p-2">
                    <Hash size={16} />
                  </div>
                  <div>
                    <div className="opacity-75 small">ID Pengguna</div>
                    <div className="fw-bold">{user?.id || "ADM-2026-X"}</div>
                  </div>
                </div>
                <div className="mb-3 d-flex align-items-center gap-2 small">
                  <div className="bg-white bg-opacity-20 rounded-circle p-2">
                    <Calendar size={16} />
                  </div>
                  <div>
                    <div className="opacity-75 small">Terdaftar Sejak</div>
                    <div className="fw-bold">08 Feb 2026</div>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2 small">
                  <div className="bg-white bg-opacity-20 rounded-circle p-2">
                    <ShieldCheck size={16} />
                  </div>
                  <div>
                    <div className="opacity-75 small">Level Akses</div>
                    <div className="fw-bold">Full Privileges</div>
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-3 border-top border-white border-opacity-25 animate__animated animate__fadeIn">
                <button
                  className="btn btn-light text-primary fw-bold w-100 py-3 rounded-4 d-flex align-items-center justify-content-center gap-2 shadow-sm"
                  onClick={handleLogout}
                  style={{
                    transition: 'all 0.3s ease',
                    background: 'rgba(255,255,255,0.95)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <LogOut size={20} /> Logout Sesi
                </button>
              </div>
            </div>

            {/* SISI KANAN: FORM EDIT (CONTENT SECTION) */}
            <div className="col-md-8 p-5 bg-white position-relative">
              <button
                onClick={onClose}
                className="btn btn-light rounded-circle position-absolute top-0 end-0 mt-4 me-4 p-2 shadow-sm"
                style={{
                  transition: 'all 0.3s ease',
                  border: 'none'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'rotate(90deg) scale(1.1)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'rotate(0deg) scale(1)'}
              >
                <X size={22} className="text-muted" />
              </button>

              <div className="mb-4 animate__animated animate__fadeInDown">
                <h3 className="fw-bold text-dark mb-1">Pengaturan Profil</h3>
                <p className="text-muted small">Kelola informasi akun Anda</p>
              </div>

              {/* Tabs Navigation */}
              <ul className="nav nav-pills nav-fill mb-4 bg-light rounded-4 p-1 animate__animated animate__fadeIn">
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'general' ? 'active' : ''} py-2 fw-bold border-0 rounded-3`}
                    onClick={() => setActiveTab('general')}
                  >
                    <User size={16} className="me-1" /> Informasi Umum
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'security' ? 'active' : ''} py-2 fw-bold border-0 rounded-3`}
                    onClick={() => setActiveTab('security')}
                  >
                    <Lock size={16} className="me-1" /> Keamanan
                  </button>
                </li>
              </ul>

              <form onSubmit={handleSave}>
                {activeTab === 'general' && (
                  <div className="row g-4 animate__animated animate__fadeIn">
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-secondary">NAMA LENGKAP</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-0"><User size={18} className="text-muted" /></span>
                        <input
                          type="text"
                          className={`form-control bg-light border-0 py-2 input-focus-purple ${!formData.nama.trim() && showError ? 'input-focus-danger' : ''}`}
                          value={formData.nama}
                          onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                          placeholder="Masukkan nama lengkap"
                        />
                      </div>
                      {!formData.nama.trim() && showError && (
                        <small className="text-danger mt-1">Nama tidak boleh kosong</small>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-secondary">EMAIL</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-0"><Mail size={18} className="text-muted" /></span>
                        <input
                          type="email"
                          className="form-control bg-light border-0 py-2 input-focus-purple"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="email@domain.com"
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-secondary">NO. TELEPON</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-0"><Phone size={18} className="text-muted" /></span>
                        <input
                          type="tel"
                          className="form-control bg-light border-0 py-2 input-focus-purple"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+62 8xx xxxx xxxx"
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-secondary">KOTA</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-0"><MapPin size={18} className="text-muted" /></span>
                        <input
                          type="text"
                          className="form-control bg-light border-0 py-2 input-focus-purple"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          placeholder="Jakarta, Bandung, dll"
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold text-secondary">ALAMAT LENGKAP</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-0"><MapPin size={18} className="text-muted" /></span>
                        <textarea
                          className="form-control bg-light border-0 py-2 input-focus-purple"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          placeholder="Alamat lengkap Anda"
                          rows="2"
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold text-secondary">WEBSITE / PORTOFOLIO</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-0"><Globe size={18} className="text-muted" /></span>
                        <input
                          type="url"
                          className="form-control bg-light border-0 py-2 input-focus-purple"
                          value={formData.website}
                          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                          placeholder="https://website.com"
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold text-secondary">BIODATA SINGKAT</label>
                      <textarea
                        className="form-control bg-light border-0 py-2 input-focus-purple"
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        placeholder="Ceritakan tentang diri Anda (opsional)"
                        rows="3"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'security' && (
                  <div className="animate__animated animate__fadeIn">
                    <div className="mb-4 p-3 bg-light rounded-4 border border-dashed">
                      <div className="d-flex align-items-start gap-3">
                        <div className="bg-white p-2 rounded-circle shadow-sm">
                          <Key size={20} className="text-primary" />
                        </div>
                        <div>
                          <h6 className="mb-1 fw-bold small">Keamanan Akun</h6>
                          <p className="mb-0 text-muted" style={{ fontSize: '12px' }}>
                            Ganti password secara berkala untuk menjaga keamanan akun Anda.
                            Gunakan kombinasi huruf, angka, dan simbol untuk password yang kuat.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="form-label small fw-bold text-secondary">PASSWORD BARU</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-0"><Lock size={18} className="text-muted" /></span>
                        <input
                          type={showPassword ? "text" : "password"}
                          className={`form-control bg-light border-0 py-2 input-focus-purple ${passwordData.newPassword && passwordData.newPassword.length < 6 ? 'input-focus-danger' : ''}`}
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                          placeholder="Minimal 6 karakter"
                        />
                        <button
                          type="button"
                          className="btn bg-light border-0"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={18} className="text-muted" /> : <Eye size={18} className="text-muted" />}
                        </button>
                      </div>
                      {passwordData.newPassword && passwordData.newPassword.length < 6 && (
                        <small className="text-danger mt-1">Password minimal 6 karakter</small>
                      )}
                    </div>

                    <div className="mb-4">
                      <label className="form-label small fw-bold text-secondary">KONFIRMASI PASSWORD</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-0"><Lock size={18} className="text-muted" /></span>
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          className={`form-control bg-light border-0 py-2 input-focus-purple ${passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword ? 'input-focus-danger' : ''}`}
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                          placeholder="Ulangi password baru"
                        />
                        <button
                          type="button"
                          className="btn bg-light border-0"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff size={18} className="text-muted" /> : <Eye size={18} className="text-muted" />}
                        </button>
                      </div>
                      {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
                        <small className="text-danger mt-1">Password tidak cocok</small>
                      )}
                    </div>

                    <div className="p-3 bg-light rounded-4 border">
                      <div className="d-flex align-items-center justify-content-between mb-3">
                        <div className="d-flex align-items-center gap-2">
                          <CreditCard size={18} className="text-muted" />
                          <span className="fw-bold small">Informasi Login Terakhir</span>
                        </div>
                        <button type="button" className="btn btn-sm copy-btn" onClick={() => copyToClipboard("192.168.1.100", "IP")}>
                          <Copy size={14} className="me-1" /> Salin IP
                        </button>
                      </div>
                      <div className="small text-muted">
                        <div className="mb-2"><strong>IP Address:</strong> 192.168.1.100</div>
                        <div className="mb-2"><strong>Perangkat:</strong> Chrome on Windows</div>
                        <div><strong>Terakhir Login:</strong> 17 Feb 2026, 14:30 WIB</div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-5 animate__animated animate__fadeInUp">
                  <button
                    type="submit"
                    className="btn btn-primary w-100 py-3 rounded-4 fw-bold shadow-lg d-flex align-items-center justify-content-center gap-2 position-relative overflow-hidden"
                    style={{
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      border: 'none',
                      transition: 'all 0.3s ease'
                    }}
                    disabled={isSaving}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    {isSaving ? (
                      <>
                        <div className="loading-spinner"></div>
                        <span>Menyimpan...</span>
                      </>
                    ) : (
                      <>
                        <Save size={20} /> Simpan Semua Perubahan
                      </>
                    )}
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: '-100%',
                      width: '100%',
                      height: '100%',
                      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                      transition: 'left 0.8s ease'
                    }}></div>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;