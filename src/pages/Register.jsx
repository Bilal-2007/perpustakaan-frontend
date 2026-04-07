import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Phone, MapPin, ArrowRight, BookOpen, AlertCircle, CheckCircle2, Loader2, Eye, EyeOff } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Animasi partikel background (sama seperti login)
  useEffect(() => {
    setMounted(true);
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
  
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    no_telepon: '',
    alamat: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3000/api/anggota/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        navigate('/user-dashboard');
      } else {
        setError(result.message || 'Gagal mendaftar');
      }
    } catch (err) {
      setError('Terjadi kesalahan koneksi ke server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* CSS STYLES (Sama persis dengan Login agar konsisten) */}
      <style>{`
        @keyframes floatUp {
          to { transform: translateY(-100vh); opacity: 0; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .register-container {
          position: relative;
          min-height: 100vh;
          overflow: hidden;
          background-image: url('/images/bg-perpustakaan.png'); /* Pastikan path ini benar atau biarkan gradient bawah mengambil alih */
          background-size: cover;
          background-position: center;
          background-attachment: fixed;
        }
        .overlay-gradient {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 50%, rgba(237, 66, 100, 0.85) 100%);
          z-index: 1;
        }
        .overlay-pattern {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background-image: repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.03) 35px, rgba(255,255,255,.03) 70px);
          z-index: 2;
        }
        #particles-container {
          position: absolute; top: 0; left: 0; right: 0; bottom: 0;
          z-index: 3; pointer-events: none;
        }
        .content-wrapper { position: relative; z-index: 4; }
        
        .glass-card {
          backdrop-filter: blur(20px);
          background: rgba(255, 255, 255, 0.95) !important;
          border: 1px solid rgba(255, 255, 255, 0.3) !important;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1) inset !important;
          transition: all 0.3s ease;
        }
        .glass-card:hover {
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.2) inset !important;
          transform: translateY(-5px);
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
          content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
          transition: left 0.6s;
        }
        .btn-gradient:hover::before { left: 100%; }
        .title-gradient {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .feature-box {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 15px;
          padding: 20px;
          transition: transform 0.3s;
        }
        .feature-box:hover { transform: scale(1.05); background: rgba(255, 255, 255, 0.2); }
        .input-group-text {
          background: transparent;
          border: none;
          color: #667eea;
        }
        .fade-in-up { animation: fadeInUp 0.8s ease-out forwards; opacity: 0; }
        .delay-1 { animation-delay: 0.1s; }
        .delay-2 { animation-delay: 0.2s; }
        .delay-3 { animation-delay: 0.3s; }
        .slide-in-right { animation: slideInRight 0.8s ease-out forwards; opacity: 0; }
      `}</style>

      <div className="register-container">
        <div className="overlay-gradient"></div>
        <div className="overlay-pattern"></div>
        <div id="particles-container"></div>

        <div className="content-wrapper">
          <div className="container-fluid">
            <div className="row min-vh-100">
              
              {/* LEFT SIDE - Info & Branding (Desktop Only) */}
              <div className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center p-5 slide-in-right">
                <div className="text-white w-100" style={{maxWidth: '500px'}}>
                  <div className="mb-5">
                    <div className="d-inline-flex align-items-center justify-content-center mb-4" style={{
                      width: '80px', height: '80px', background: 'rgba(255,255,255,0.2)', 
                      backdropFilter: 'blur(10px)', borderRadius: '20px', border: '2px solid rgba(255,255,255,0.3)'
                    }}>
                      <BookOpen size={40} color="white" />
                    </div>
                    <h1 className="display-4 fw-bold mb-3" style={{textShadow: '0 5px 15px rgba(0,0,0,0.3)'}}>
                      Bergabunglah Sekarang
                    </h1>
                    <p className="fs-5 opacity-75">
                      Akses ribuan koleksi buku digital dan kelola peminjamanmu dengan mudah.
                    </p>
                  </div>

                  <div className="row g-3">
                    <div className="col-6">
                      <div className="feature-box h-100">
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <CheckCircle2 size={20} className="text-warning" />
                          <h6 className="fw-bold mb-0">Akses Cepat</h6>
                        </div>
                        <p className="small opacity-75 mb-0">Proses pendaftaran instan dan langsung bisa login.</p>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="feature-box h-100">
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <CheckCircle2 size={20} className="text-warning" />
                          <h6 className="fw-bold mb-0">Gratis</h6>
                        </div>
                        <p className="small opacity-75 mb-0">Nikmati fasilitas perpustakaan tanpa biaya bulanan.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDE - Registration Form */}
              <div className="col-lg-6 d-flex align-items-center justify-content-center p-4">
                <div className="w-100" style={{maxWidth: '550px'}}>
                  <div className="card glass-card border-0 rounded-4 shadow-lg">
                    <div className="card-body p-4 p-md-5">
                      
                      {/* Header Form */}
                      <div className="text-center mb-4 fade-in-up">
                        <h2 className="fw-bold title-gradient mb-2">Buat Akun Baru</h2>
                        <p className="text-muted small">Lengkapi data diri untuk bergabung</p>
                      </div>

                      {/* Error Alert */}
                      {error && (
                        <div className="alert alert-danger d-flex align-items-center gap-2 rounded-3 shadow-sm fade-in-up" role="alert" style={{fontSize: '0.9rem'}}>
                          <AlertCircle size={18} /> <span>{error}</span>
                          <button type="button" className="btn-close ms-auto" onClick={() => setError('')}></button>
                        </div>
                      )}

                      <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                          {/* Nama Lengkap */}
                          <div className="col-12 fade-in-up delay-1">
                            <label className="form-label small fw-bold text-muted ms-1">Nama Lengkap</label>
                            <div className="input-group">
                              <span className="input-group-text"><User size={18} /></span>
                              <input 
                                type="text" 
                                name="nama" 
                                className="form-control form-control-lg rounded-end-3 ps-2" 
                                placeholder="Sesuai KTP" 
                                value={formData.nama} 
                                onChange={handleChange} 
                                required 
                              />
                            </div>
                          </div>

                          {/* Email & No Telepon */}
                          <div className="col-md-6 fade-in-up delay-2">
                            <label className="form-label small fw-bold text-muted ms-1">Email</label>
                            <div className="input-group">
                              <span className="input-group-text"><Mail size={18} /></span>
                              <input 
                                type="email" 
                                name="email" 
                                className="form-control form-control-lg rounded-end-3 ps-2" 
                                placeholder="email@contoh.com" 
                                value={formData.email} 
                                onChange={handleChange} 
                                required 
                              />
                            </div>
                          </div>

                          <div className="col-md-6 fade-in-up delay-2">
                            <label className="form-label small fw-bold text-muted ms-1">No. Telepon</label>
                            <div className="input-group">
                              <span className="input-group-text"><Phone size={18} /></span>
                              <input 
                                type="text" 
                                name="no_telepon" 
                                className="form-control form-control-lg rounded-end-3 ps-2" 
                                placeholder="0812..." 
                                value={formData.no_telepon} 
                                onChange={handleChange} 
                                required 
                              />
                            </div>
                          </div>

                          {/* Alamat */}
                          <div className="col-12 fade-in-up delay-2">
                            <label className="form-label small fw-bold text-muted ms-1">Alamat Lengkap</label>
                            <div className="input-group">
                              <span className="input-group-text align-items-start pt-3"><MapPin size={18} /></span>
                              <textarea 
                                name="alamat" 
                                className="form-control form-control-lg rounded-end-3 ps-2" 
                                placeholder="Jalan, Kota, Kode Pos" 
                                rows="2" 
                                value={formData.alamat} 
                                onChange={handleChange} 
                                required
                                style={{resize: 'none'}}
                              ></textarea>
                            </div>
                          </div>

                          {/* Password */}
                          <div className="col-12 fade-in-up delay-3">
                            <label className="form-label small fw-bold text-muted ms-1">Password</label>
                            <div className="input-group">
                              <span className="input-group-text"><Lock size={18} /></span>
                              <input 
                                type={showPassword ? "text" : "password"} 
                                name="password" 
                                className="form-control form-control-lg rounded-end-3 ps-2" 
                                placeholder="Minimal 8 karakter" 
                                value={formData.password} 
                                onChange={handleChange} 
                                required 
                              />
                              <button 
                                type="button" 
                                className="btn btn-outline-secondary border-0 border-start" 
                                onClick={() => setShowPassword(!showPassword)}
                                style={{background: 'transparent'}}
                              >
                                {showPassword ? <EyeOff size={18} className="text-muted"/> : <Eye size={18} className="text-muted"/>}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Submit Button */}
                        <button
                          type="submit"
                          className="btn btn-gradient btn-lg w-100 text-white rounded-3 mt-4 mb-3 fade-in-up delay-3 shadow-lg"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <Loader2 className="animate-spin me-2" size={20} /> Memproses...
                            </>
                          ) : (
                            <>
                              Daftar Sekarang <ArrowRight size={20} className="ms-1" />
                            </>
                          )}
                        </button>

                        {/* Login Link */}
                        <div className="text-center fade-in-up delay-3">
                          <span className="text-muted small">Sudah punya akun? </span>
                          <Link 
                            to="/" 
                            className="text-decoration-none fw-bold"
                            style={{ color: '#667eea' }}
                          >
                            Login di sini
                          </Link>
                        </div>
                      </form>
                    </div>
                  </div>
                  
                  <div className="text-center mt-4 text-white fade-in-up delay-3">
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
};

export default Register;