import React from 'react';
import { User, Mail, Lock, ShieldCheck, Camera, Calendar, Hash, CheckCircle } from 'lucide-react';

const ProfilPage = ({ user, setUser }) => {
  
  // Fungsi simulasi update (Bisa dikembangkan ke API nanti)
  const handleSaveProfile = (e) => {
    e.preventDefault();
    const newName = document.getElementById("editNama").value;
    const newEmail = document.getElementById("editEmail").value;
    
    const updated = { ...user, nama: newName, email: newEmail };
    setUser(updated);
    localStorage.setItem("user", JSON.stringify(updated));
    alert("Profil Admin Berhasil Diperbarui! ✨");
  };

  return (
    <div className="container-fluid p-4" style={{ animation: 'fadeIn 0.8s ease-out' }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .profile-card {
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          border: none;
        }
        .profile-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.1) !important;
        }
        .input-custom:focus {
          background: #fff !important;
          border-color: #667eea !important;
          box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.1) !important;
        }
        .avatar-glow {
          box-shadow: 0 0 25px rgba(102, 126, 234, 0.5);
          border: 4px solid white;
        }
      `}</style>

      {/* Header Section */}
      <div className="mb-5 d-flex align-items-center justify-content-between">
        <div>
          <h2 className="fw-bold text-dark mb-1">Pengaturan Akun Admin</h2>
          <p className="text-muted fs-5">Kelola identitas dan tingkatkan keamanan akses portal Anda.</p>
        </div>
        <span className="badge bg-success bg-opacity-10 text-success p-3 rounded-pill d-flex align-items-center gap-2">
          <CheckCircle size={18} /> Sistem Aktif
        </span>
      </div>

      <div className="row g-5">
        {/* SISI KIRI: RINGKASAN PROFIL (Visual Card) */}
        <div className="col-lg-4">
          <div className="card profile-card shadow-lg rounded-5 overflow-hidden text-center p-5 bg-white">
            <div className="position-relative mx-auto mb-4" style={{ width: '160px' }}>
              <div className="avatar-glow rounded-circle d-flex align-items-center justify-content-center mx-auto"
                style={{ 
                  width: '160px', 
                  height: '160px', 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                  fontSize: '70px',
                  cursor: 'pointer'
                }}>
                {user?.avatar || "👩"}
              </div>
              <button className="btn btn-primary position-absolute bottom-0 end-0 rounded-circle shadow-lg p-3 border-4 border-white">
                <Camera size={20} />
              </button>
            </div>

            <h3 className="fw-bold text-dark mb-1">{user?.nama || "Admin"}</h3>
            <div className="d-flex justify-content-center gap-2 mb-4">
              <span className="badge bg-primary rounded-pill px-4 py-2">{user?.role || "Super Admin"}</span>
            </div>
            
            <div className="mt-5 text-start bg-light rounded-4 p-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="bg-white p-2 rounded-3 shadow-sm text-primary"><Hash size={20} /></div>
                <div>
                  <small className="text-muted d-block">ID Administrator</small>
                  <span className="fw-bold">ADM-2026-9912</span>
                </div>
              </div>
              <div className="d-flex align-items-center gap-3">
                <div className="bg-white p-2 rounded-3 shadow-sm text-primary"><Calendar size={20} /></div>
                <div>
                  <small className="text-muted d-block">Terdaftar Sejak</small>
                  <span className="fw-bold">08 Februari 2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SISI KANAN: FORM EDIT (Detail Card) */}
        <div className="col-lg-8">
          {/* Box 1: Informasi Dasar */}
          <div className="card border-0 shadow-sm rounded-5 p-5 mb-5 bg-white">
            <h4 className="fw-bold mb-4 d-flex align-items-center gap-3">
              <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary"><User size={24} /></div>
              Informasi Pribadi
            </h4>
            <form onSubmit={handleSaveProfile}>
              <div className="row g-4">
                <div className="col-md-6">
                  <label className="form-label fw-bold text-muted small uppercase">Nama Lengkap Admin</label>
                  <input 
                    type="text" 
                    id="editNama"
                    className="form-control form-control-lg bg-light border-0 input-custom" 
                    defaultValue={user?.nama} 
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold text-muted small uppercase">Email Resmi</label>
                  <input 
                    type="email" 
                    id="editEmail"
                    className="form-control form-control-lg bg-light border-0 input-custom" 
                    defaultValue={user?.email || "admin@perpustakaan.go.id"} 
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold text-muted small uppercase">Nomor Telepon</label>
                  <input type="text" className="form-control form-control-lg bg-light border-0 input-custom" defaultValue="+62 812 3456 7890" />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold text-muted small uppercase">Level Akses</label>
                  <input type="text" className="form-control form-control-lg bg-light border-0" value={user?.role} disabled />
                </div>
                <div className="col-12 mt-4">
                  <button type="submit" className="btn btn-primary btn-lg px-5 py-3 rounded-4 fw-bold shadow-sm" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}>
                    Simpan Perubahan Profil
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Box 2: Keamanan */}
          <div className="card border-0 shadow-sm rounded-5 p-5 bg-white">
            <h4 className="fw-bold mb-4 d-flex align-items-center gap-3 text-danger">
              <div className="bg-danger bg-opacity-10 p-2 rounded-3 text-danger"><Lock size={24} /></div>
              Keamanan Password
            </h4>
            <div className="row g-4">
              <div className="col-md-12">
                <label className="form-label fw-bold text-muted small uppercase">Password Saat Ini</label>
                <input type="password" placeholder="••••••••" className="form-control form-control-lg bg-light border-0 input-custom" />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold text-muted small uppercase">Password Baru</label>
                <input type="password" placeholder="Masukkan password baru" className="form-control form-control-lg bg-light border-0 input-custom" />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold text-muted small uppercase">Konfirmasi Password Baru</label>
                <input type="password" placeholder="Ulangi password baru" className="form-control form-control-lg bg-light border-0 input-custom" />
              </div>
              <div className="col-12 mt-4">
                <button className="btn btn-outline-danger btn-lg px-5 py-3 rounded-4 fw-bold">
                  Update Kredensial Keamanan
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilPage;