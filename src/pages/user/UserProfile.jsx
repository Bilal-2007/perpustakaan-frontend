import React, { useState, useEffect, useRef } from 'react';
import { 
  User, Mail, Phone, MapPin, Camera, Edit2, Save, 
  Shield, Key, X, CheckCircle, AlertCircle, CreditCard
} from 'lucide-react';

const UserProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const fileInputRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // State untuk Data User
  const [userData, setUserData] = useState({
    id_anggota: '',
    nama: '',
    email: '',
    telepon: '',
    alamat: '',
    bio: '',
    memberLevel: 'Regular Member',
    joinDate: '',
    poin: 0,
    avatar: ''
  });

  // State untuk preview avatar
  const [previewAvatar, setPreviewAvatar] = useState('');

  // State Modal Ganti Password
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  // ================= UTILITY: TOAST =================
  const showToastMessage = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'info' }), 3000);
  };

// ================= 1. FETCH DATA PROFIL =================
useEffect(() => {
  const fetchProfile = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.log('⚠️ No token in localStorage');
      return;
    }

    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

    try {
      console.log('🔄 [FRONTEND] Fetching profile...');
      
      const response = await fetch(`${API_BASE}/api/auth/profile`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('📥 [FRONTEND] Status:', response.status, 'OK:', response.ok);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ HTTP Error:', response.status, errorText);
        throw new Error(`HTTP ${response.status}`);
      }
      
      const result = await response.json();
      console.log('📥 [FRONTEND] Full response:', JSON.stringify(result));
      
      // ✅ Handle response dengan fleksibel
      const data = result?.data || result?.user || null;
      
      if (result?.success && data?.id_anggota) {
        console.log('✅ [FRONTEND] Processing user:', data.nama);
        
        setUserData({
          id_anggota: data.id_anggota,
          nama: data.nama || '',
          email: data.email || '',
          telepon: data.no_telepon || '',
          alamat: data.alamat || '',
          bio: data.bio || 'Halo! Saya anggota E-Perpustakaan.',
          memberLevel: 'Regular Member',
          joinDate: data.tanggal_daftar 
            ? new Date(data.tanggal_daftar).toLocaleDateString('id-ID', { year: 'numeric', month: 'short' }) 
            : '',
          poin: 0,
          avatar: data.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.nama)}&background=a855f7&color=fff&size=150`
        });
        
        setIsLoaded(true);
        console.log('✅ [FRONTEND] Profile loaded:', data.nama);
      } else {
        console.error('❌ [FRONTEND] Invalid response structure');
        console.error('   success:', result?.success);
        console.error('   data:', result?.data);
        console.error('   user:', result?.user);
      }
    } catch (error) {
      console.error('❌ [FRONTEND] Fetch error:', error.message);
    }
  };

  fetchProfile();
}, []);

  // ================= 2. HANDLE INPUT CHANGE =================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  // ================= 3. HANDLE AVATAR CLICK =================
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  // ================= 4. HANDLE AVATAR UPLOAD =================
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi file
    if (!file.type.startsWith('image/')) {
      showToastMessage("Hanya file gambar yang diperbolehkan", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToastMessage("Ukuran gambar maksimal 5MB", "error");
      return;
    }

    // Preview lokal
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewAvatar(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload ke server
    setUploadingAvatar(true);
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append('avatar', file);

    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

    try {
      const response = await fetch(`${API_BASE}/api/auth/avatar`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('📸 Upload response:', result);

      if (result.success && result.data?.avatar) {
        // ✅ Update state dengan URL dari backend
        setUserData(prev => ({ 
          ...prev, 
          avatar: result.data.avatar 
        }));
        
        setPreviewAvatar('');
        showToastMessage("Foto profil berhasil diperbarui!", "success");
        
        // ✅ Simpan ke localStorage untuk persistensi
        const savedUser = JSON.parse(localStorage.getItem('user')) || {};
        localStorage.setItem('user', JSON.stringify({ 
          ...savedUser, 
          avatar: result.data.avatar 
        }));
        
      } else {
        showToastMessage(result.message || "Gagal upload foto", "error");
        setPreviewAvatar('');
      }
    } catch (error) {
      console.error("Upload avatar error:", error);
      showToastMessage("Koneksi server gagal", "error");
      setPreviewAvatar('');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  // ================= 5. SAVE PROFILE =================
  const handleSaveProfile = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

    try {
      const response = await fetch(`${API_BASE}/api/auth/profile`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nama: userData.nama,
          telepon: userData.telepon,
          alamat: userData.alamat,
          bio: userData.bio
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        showToastMessage("Profil berhasil diperbarui!", "success");
        setIsEditing(false);
        
        // Update localStorage
        const savedUser = JSON.parse(localStorage.getItem('user')) || {};
        localStorage.setItem('user', JSON.stringify({ ...savedUser, nama: userData.nama }));
      } else {
        showToastMessage(result.message || "Gagal memperbarui profil", "error");
      }
    } catch (error) {
      console.error("Save profile error:", error);
      showToastMessage("Terjadi kesalahan sistem", "error");
    } finally {
      setLoading(false);
    }
  };

  // ================= 6. GANTI PASSWORD =================
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswords({ ...passwords, [name]: value });
  };

  const submitPasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToastMessage("Password baru dan konfirmasi tidak cocok!", "error");
      return;
    }
    if (passwords.newPassword.length < 6) {
      showToastMessage("Password baru minimal 6 karakter!", "warning");
      return;
    }

    setPasswordLoading(true);
    const token = localStorage.getItem("token");
    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

    try {
      const response = await fetch(`${API_BASE}/api/auth/change-password`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          oldPassword: passwords.currentPassword,
          newPassword: passwords.newPassword
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        showToastMessage("Password berhasil diubah!", "success");
        setShowPasswordModal(false);
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        showToastMessage(result.message || "Gagal mengubah password", "error");
      }
    } catch (error) {
      console.error("Change password error:", error);
      showToastMessage("Terjadi kesalahan koneksi", "error");
    } finally {
      setPasswordLoading(false);
    }
  };

  // ================= RENDER =================
  return (
    <div className="profile-wrapper">
      <style>{`
        .profile-wrapper { color: white; animation: fadeIn 0.5s ease; padding-bottom: 2rem; position: relative;}
        .toast-notification {
          position: fixed; top: 100px; right: -400px;
          background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 16px;
          padding: 1.25rem 1.5rem; color: white; font-weight: 600; z-index: 10000;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5); min-width: 320px;
          display: flex; align-items: center; gap: 12px;
        }
        .toast-notification.show { right: 2rem; }
        .toast-success { border-left: 4px solid #10b981; }
        .toast-error { border-left: 4px solid #ef4444; }
        .toast-warning { border-left: 4px solid #f59e0b; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 9999; animation: fadeIn 0.3s ease; }
        .modal-content { background: rgba(30, 27, 75, 0.95); border: 1px solid rgba(255,255,255,0.15); border-radius: 24px; padding: 2.5rem; width: 450px; max-width: 95vw; position: relative; box-shadow: 0 25px 50px rgba(0,0,0,0.5); }
        .close-btn { position: absolute; top: 1.5rem; right: 1.5rem; background: transparent; border: none; color: rgba(255,255,255,0.5); cursor: pointer; transition: 0.3s; }
        .close-btn:hover { color: #ef4444; transform: rotate(90deg); }
        .profile-grid { display: grid; grid-template-columns: 350px 1fr; gap: 2rem; }
        .glass-card { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; overflow: hidden; backdrop-filter: blur(10px); box-shadow: 0 10px 30px rgba(0,0,0,0.2); }
        .profile-header-bg { height: 140px; background: linear-gradient(135deg, #a855f7, #ec4899); position: relative; overflow: hidden; }
        .profile-header-bg::after { content: ''; position: absolute; width: 200px; height: 200px; background: rgba(255,255,255,0.1); border-radius: 50%; top: -50px; right: -50px; }
        .avatar-container { position: absolute; bottom: -60px; left: 50%; transform: translateX(-50%); z-index: 2; }
        .profile-avatar { width: 120px; height: 120px; border-radius: 50%; border: 4px solid #1e1b4b; object-fit: cover; background: #1e1b4b; box-shadow: 0 8px 20px rgba(0,0,0,0.4); transition: 0.3s; }
        .profile-avatar.uploading { opacity: 0.6; }
        .btn-upload { position: absolute; bottom: 5px; right: 5px; background: #ec4899; color: white; border: none; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; border: 3px solid #1e1b4b; transition: 0.3s; box-shadow: 0 4px 10px rgba(236, 72, 153, 0.5); }
        .btn-upload:hover:not(:disabled) { transform: scale(1.1); background: #f43f5e; }
        .btn-upload:disabled { opacity: 0.6; cursor: wait; }
        .hidden-input { display: none; }
        .identity-body { padding: 5rem 2rem 2.5rem; text-align: center; }
        .user-name { font-size: 1.7rem; font-weight: 800; margin-bottom: 0.25rem; color: white; letter-spacing: -0.5px; }
        .user-role { color: #e9d5ff; font-weight: 600; font-size: 0.85rem; margin-bottom: 1.5rem; display: inline-block; background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(236, 72, 153, 0.2)); padding: 6px 16px; border-radius: 20px; border: 1px solid rgba(168, 85, 247, 0.3); }
        .stats-row { display: flex; justify-content: center; gap: 2rem; margin-bottom: 2rem; background: rgba(0,0,0,0.2); padding: 1.5rem 1rem; border-radius: 16px; }
        .stat-item { text-align: center; flex: 1; }
        .stat-val { font-size: 1.4rem; font-weight: 800; color: white; display: block; margin-bottom: 4px; }
        .stat-val.highlight { background: linear-gradient(135deg, #f59e0b, #fbbf24); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .stat-label { font-size: 0.75rem; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
        .contact-info { text-align: left; background: rgba(255,255,255,0.03); padding: 1.5rem; border-radius: 16px; border: 1px solid rgba(255,255,255,0.05); }
        .contact-item { display: flex; align-items: center; gap: 12px; margin-bottom: 1.2rem; color: rgba(255,255,255,0.8); font-size: 0.95rem; }
        .contact-item:last-child { margin-bottom: 0; }
        .contact-icon { width: 32px; height: 32px; border-radius: 8px; background: rgba(168, 85, 247, 0.15); display: flex; align-items: center; justify-content: center; color: #a855f7; flex-shrink: 0; }
        .section-title { font-size: 1.4rem; font-weight: 800; margin-bottom: 2rem; display: flex; align-items: center; gap: 12px; color: white; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 1rem; }
        .section-icon { width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, rgba(168,85,247,0.2), rgba(236,72,153,0.2)); display: flex; align-items: center; justify-content: center; color: #e9d5ff; }
        .form-content { padding: 3rem; }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2.5rem; }
        .form-group { margin-bottom: 0.5rem; }
        .form-group.full { grid-column: 1 / -1; }
        .form-label { display: block; font-size: 0.85rem; color: rgba(255,255,255,0.7); margin-bottom: 0.5rem; font-weight: 600; }
        .form-input { width: 100%; padding: 1rem 1.25rem; background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; color: white; outline: none; transition: 0.3s; font-size: 0.95rem; font-family: inherit; }
        .form-input:focus { border-color: #a855f7; background: rgba(0,0,0,0.4); box-shadow: 0 0 0 4px rgba(168, 85, 247, 0.1); }
        .form-input:disabled { background: rgba(255,255,255,0.02); border-color: transparent; color: rgba(255,255,255,0.6); cursor: not-allowed; }
        .action-buttons { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 2rem; }
        .btn-primary { background: linear-gradient(135deg, #a855f7, #ec4899); color: white; border: none; padding: 1rem 2rem; border-radius: 12px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: 0.3s; font-size: 0.95rem; }
        .btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(168, 85, 247, 0.4); }
        .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }
        .btn-outline { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.2); color: white; padding: 1rem 2rem; border-radius: 12px; font-weight: 600; cursor: pointer; transition: 0.3s; display: flex; align-items: center; gap: 8px; font-size: 0.95rem; }
        .btn-outline:hover { background: rgba(255,255,255,0.1); border-color: white; }
        .security-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 2rem; margin-top: 2rem; }
        .setting-row { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .setting-row:last-child { border-bottom: none; padding-bottom: 0; }
        .setting-info h4 { font-size: 1.05rem; font-weight: 700; margin-bottom: 4px; color: white; }
        .setting-info p { font-size: 0.85rem; color: rgba(255,255,255,0.5); }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 992px) {
          .profile-grid { grid-template-columns: 1fr; }
          .form-content { padding: 2rem; }
          .form-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* Toast Notification */}
      <div className={`toast-notification toast-${toast.type} ${toast.show ? 'show' : ''}`}>
        {toast.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
        <span>{toast.message}</span>
      </div>

      <div className="profile-grid">
        
        {/* === KOLOM KIRI: KARTU IDENTITAS === */}
        <div className="left-col">
          <div className="glass-card">
            <div className="profile-header-bg">
              <div className="avatar-container">
                <img 
                  src={previewAvatar || userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.nama || 'User')}&background=a855f7&color=fff&size=150`} 
                  alt="Profile" 
                  className={`profile-avatar ${uploadingAvatar ? 'uploading' : ''}`} 
                />
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden-input"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  disabled={uploadingAvatar}
                />
                <button 
                  className="btn-upload" 
                  onClick={handleAvatarClick}
                  disabled={uploadingAvatar}
                  title={uploadingAvatar ? "Mengupload..." : "Ganti Foto Profil"}
                >
                  {uploadingAvatar ? (
                    <div style={{ 
                      width: 16, 
                      height: 16, 
                      border: '2px solid white', 
                      borderTopColor: 'transparent', 
                      borderRadius: '50%', 
                      animation: 'spin 1s linear infinite' 
                    }} />
                  ) : (
                    <Camera size={16} />
                  )}
                </button>
              </div>
            </div>
            
            <div className="identity-body">
              <h2 className="user-name">{isLoaded ? (userData.nama || 'Tidak terdeteksi') : 'Memuat...'}</h2>
              <span className="user-role">{userData.memberLevel}</span>
              
              <div className="stats-row">
                <div className="stat-item">
                  <span className="stat-val highlight">{userData.poin}</span>
                  <span className="stat-label">Poin</span>
                </div>
                <div className="stat-item">
                  <span className="stat-val">12</span>
                  <span className="stat-label">Dibaca</span>
                </div>
                <div className="stat-item">
                  <span className="stat-val" style={{ fontSize: '1rem', marginTop: '6px' }}>{userData.joinDate?.split(' ')[2] || '-'}</span>
                  <span className="stat-label">Join</span>
                </div>
              </div>

              <div className="contact-info">
                <div className="contact-item">
                  <div className="contact-icon"><Mail size={16} /></div>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{userData.email || '-'}</div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon"><Phone size={16} /></div>
                  <div>{userData.telepon || '-'}</div>
                </div>
                <div className="contact-item align-start">
                  <div className="contact-icon"><MapPin size={16} /></div>
                  <div style={{ lineHeight: 1.5 }}>{userData.alamat || '-'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Membership Card */}
          <div className="glass-card" style={{ marginTop: '1.5rem', padding: '1.5rem', background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(236, 72, 153, 0.05))', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white', marginBottom: '2px' }}>E-Member Card</h4>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>LibraSys</span>
              </div>
              <CreditCard size={24} color="#a855f7" />
            </div>
            <div style={{ fontSize: '1.4rem', letterSpacing: '3px', fontFamily: 'monospace', marginBottom: '1rem', color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
              {userData.id_anggota || '**** **** ****'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Name: <strong style={{ color: 'white' }}>{userData.nama?.split(' ')[0] || '-'}</strong></span>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>Since: <strong style={{ color: 'white' }}>{userData.joinDate || '-'}</strong></span>
            </div>
          </div>
        </div>

        {/* === KOLOM KANAN: FORM EDIT === */}
        <div className="right-col">
          <div className="glass-card">
            <div className="form-content">
              
              <div className="section-title">
                <div className="section-icon"><User size={22}/></div>
                <div style={{ flex: 1 }}>Informasi Pribadi</div>
                {!isEditing && (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="btn-outline"
                    style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}
                  >
                    <Edit2 size={16}/> Edit Data
                  </button>
                )}
              </div>

              {/* ================= SECTION UPLOAD FOTO PROFIL ================= */}
              <div className="form-group full" style={{ 
                background: 'rgba(168, 85, 247, 0.1)', 
                border: '2px dashed rgba(168, 85, 247, 0.4)', 
                borderRadius: '16px', 
                padding: '2rem',
                marginBottom: '2rem'
              }}>
                <label className="form-label" style={{ marginBottom: '1rem', display: 'block' }}>
                  📸 Ganti Foto Profil
                </label>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  {/* Preview Foto Sekarang */}
                  <div style={{ 
                    width: '100px', 
                    height: '100px', 
                    borderRadius: '50%', 
                    overflow: 'hidden', 
                    border: '3px solid #a855f7',
                    background: '#1e1b4b'
                  }}>
                    <img 
                      src={previewAvatar || userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.nama || 'User')}&background=a855f7&color=fff&size=150`} 
                      alt="Current Avatar" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  
                  {/* Upload Area */}
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      className="hidden-input"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      disabled={uploadingAvatar}
                    />
                    
                    <button 
                      onClick={handleAvatarClick}
                      disabled={uploadingAvatar}
                      className="btn-primary"
                      style={{ marginBottom: '0.5rem', width: '100%', justifyContent: 'center' }}
                    >
                      {uploadingAvatar ? (
                        <>
                          <div style={{ 
                            width: 16, 
                            height: 16, 
                            border: '2px solid white', 
                            borderTopColor: 'transparent', 
                            borderRadius: '50%', 
                            animation: 'spin 1s linear infinite',
                            marginRight: '8px'
                          }} />
                          Mengupload...
                        </>
                      ) : (
                        <>
                          <Camera size={18} style={{ marginRight: '8px' }} />
                          Pilih Foto
                        </>
                      )}
                    </button>
                    
                    <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
                      Format: JPG, PNG, WebP • Max: 5MB
                    </p>
                  </div>
                </div>
              </div>
              {/* ================= END SECTION UPLOAD FOTO ================= */}

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input 
                    type="text" name="nama"
                    className="form-input" 
                    value={userData.nama} 
                    onChange={handleInputChange} 
                    disabled={!isEditing} 
                    placeholder="Masukkan nama lengkap"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email (Tidak bisa diubah)</label>
                  <input 
                    type="email" name="email"
                    className="form-input" 
                    value={userData.email} 
                    disabled={true} 
                    style={{ opacity: 0.6 }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Nomor Telepon</label>
                  <input 
                    type="text" name="telepon"
                    className="form-input" 
                    value={userData.telepon} 
                    onChange={handleInputChange}
                    disabled={!isEditing} 
                    placeholder="Contoh: 08123456789"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tanggal Bergabung</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={userData.joinDate} 
                    disabled={true} 
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Alamat Lengkap</label>
                  <textarea 
                    name="alamat"
                    className="form-input" 
                    rows="3"
                    value={userData.alamat}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    style={{ resize: 'none' }}
                    placeholder="Masukkan alamat lengkap"
                  ></textarea>
                </div>
                <div className="form-group full">
                  <label className="form-label">Bio Singkat</label>
                  <textarea 
                    name="bio"
                    className="form-input" 
                    rows="2"
                    value={userData.bio}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    style={{ resize: 'none' }}
                    placeholder="Ceritakan tentang diri Anda..."
                  ></textarea>
                </div>
              </div>

              {isEditing && (
                <div className="action-buttons">
                  <button className="btn-outline" onClick={() => { setIsEditing(false); }}>Batal</button>
                  <button className="btn-primary" onClick={handleSaveProfile} disabled={loading}>
                    {loading ? "Menyimpan..." : <><Save size={18}/> Simpan Perubahan</>}
                  </button>
                </div>
              )}

              {/* SECURITY SECTION */}
              <div style={{ marginTop: '4rem' }}>
                <div className="section-title">
                  <div className="section-icon" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.2), rgba(245,158,11,0.2))', color: '#ef4444' }}>
                    <Shield size={22}/>
                  </div>
                  Keamanan Akun
                </div>
                
                <div className="security-card">
                  <div className="setting-row">
                    <div className="setting-info">
                      <h4>Password Akun</h4>
                      <p>Ganti password secara berkala untuk menjaga keamanan</p>
                    </div>
                    <button 
                      className="btn-outline" 
                      onClick={() => setShowPasswordModal(true)}
                      style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}
                    >
                      <Key size={16}/> Ubah Password
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* --- MODAL GANTI PASSWORD --- */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setShowPasswordModal(false)}>
              <X size={24} />
            </button>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', color: 'white' }}>Ubah Password</h3>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', marginBottom: '2rem' }}>Pastikan menggunakan password yang kuat dan unik.</p>
            
            <form onSubmit={submitPasswordChange}>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Password Saat Ini</label>
                <input 
                  type="password" name="currentPassword" required
                  className="form-input" 
                  value={passwords.currentPassword} 
                  onChange={handlePasswordChange} 
                  placeholder="••••••••"
                />
              </div>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Password Baru</label>
                <input 
                  type="password" name="newPassword" required minLength="6"
                  className="form-input" 
                  value={passwords.newPassword} 
                  onChange={handlePasswordChange} 
                  placeholder="Minimal 6 karakter"
                />
              </div>
              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label">Konfirmasi Password Baru</label>
                <input 
                  type="password" name="confirmPassword" required
                  className="form-input" 
                  value={passwords.confirmPassword} 
                  onChange={handlePasswordChange} 
                  placeholder="Ulangi password baru"
                />
              </div>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" className="btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setShowPasswordModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={passwordLoading}>
                  {passwordLoading ? "Memproses..." : "Simpan Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default UserProfile;