import React from "react";
import { Search, Bell } from "lucide-react";

const Topbar = ({ activeMenu, setShowProfileModal, user }) => {
  // Cek apakah user punya avatar berupa gambar (Base64 panjang)
  const hasAvatarImage = user?.avatar && user.avatar.length > 20;

  return (
    <div
      className="bg-white p-4 border-bottom d-flex justify-content-between align-items-center shadow-sm sticky-top"
      style={{ 
        zIndex: 100, 
        backdropFilter: "blur(10px)", 
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        height: "90px" 
      }}
    >
      {/* Search Bar */}
      <div className="position-relative" style={{ width: "450px" }}>
        <Search
          className="position-absolute"
          size={20}
          style={{
            left: "15px",
            top: "50%",
            transform: "translateY(-50%)",
            color: "#94a3b8",
          }}
        />
        <input
          type="text"
          className="form-control ps-5 py-3 border-0 bg-light"
          placeholder="Cari buku, anggota, atau peminjaman..."
          style={{ 
            borderRadius: "15px", 
            fontSize: "16px",
            boxShadow: "inset 0 2px 4px rgba(0,0,0,0.02)" 
          }}
        />
      </div>

      <div className="d-flex align-items-center gap-4">


        {/* Profil Section */}
        <div
          className="d-flex align-items-center gap-3 ps-4 border-start"
          onClick={() => setShowProfileModal(true)}
          style={{ cursor: "pointer" }}
         >
          <div className="text-end d-none d-md-block">
            {/* Tampilkan Nama dari User State */}
            <p className="mb-0 fw-bold" style={{ fontSize: "19px" }}>
              {user?.nama || user?.nama_admin || "Admin"}
            </p>
            <p className="mb-0 text-muted fw-semibold" style={{ fontSize: "15px" }}>
              {user?.role || "Super Admin"}
            </p>
          </div>
          
          {/* LOGIKA FOTO PROFIL */}
          <div
            className="rounded-circle d-flex align-items-center justify-content-center shadow-sm overflow-hidden"
            style={{
              width: "60px",
              height: "60px",
              // Kalau ada gambar, pakai gambar. Kalau tidak, pakai ungu.
              background: hasAvatarImage 
                ? `url(${user.avatar}) center/cover no-repeat` 
                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              border: "2px solid white"
            }}
          >
            {/* Hanya tampilkan emoji/inisial JIKA TIDAK ADA GAMBAR */}
            {!hasAvatarImage && (
              <span style={{ fontSize: "24px", color: "white" }}>
                {user?.nama ? user.nama.charAt(0).toUpperCase() : "👤"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;