import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, BookOpen, Calendar, Clock, Home, LogOut, Search,
  Star, TrendingUp, User, Users, X, Award, Book, CheckCircle, AlertCircle,
  PanelLeft, PanelLeftClose, Heart, Bookmark, Share2, Download,
  ArrowRight, Sparkles, Target, Flame, Zap, Trophy, Gift,
  MessageCircle, Mail, Phone, MapPin, ExternalLink, TrendingDown,
  Activity, BarChart3, PieChart, Layers, Grid, List, Filter,
  RefreshCw, Moon, Sun, Volume2, Play, Pause, MoreHorizontal,
  ChevronRight, ChevronDown, Eye, EyeOff, Lock, Unlock
} from 'lucide-react';

import UserBookCard from '../../components/user/UserBookCard';
import BookCatalog from './BookCatalog';
import MyBorrowings from './MyBorrowings';
import MyFavorites from './MyFavorites';
import UserProfile from './UserProfile';

// Import services (Logika Backend)
import {
  userStatsService,
  userProfileService,
  borrowingService
} from '../../services/userService';

const UserDashboard = () => {
  const navigate = useNavigate();

  // ==========================================
  // 1. STATE MANAGEMENT (Data & Tampilan)
  // ==========================================

  // UI State (Pengaturan Antarmuka)
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [greeting, setGreeting] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid, list
  const [searchQuery, setSearchQuery] = useState('');

  // Data State (Penyimpanan Data Aplikasi)
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState(null);
const [stats, setStats] = useState({
  currentBorrowed: 0,    // ✅ Dari API
  totalReturned: 0,      // ✅ Dari API
  points: 0,             // ✅ Dari API
  overdueBooks: 0        // ✅ Dari API
});

  const [currentBorrowings, setCurrentBorrowings] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [activities, setActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [activeBooks, setActiveBooks] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  // ==========================================
  // 2. DATA FETCHING (Mengambil Data dari API)
  // ==========================================
  const fetchAllData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate('/');
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      // Parallel fetching untuk performa optimal
      const [profileRes, statsRes, borrowingsRes] = await Promise.all([
        userProfileService.getCurrentProfile(),
        userStatsService.getDashboardStats(),
        borrowingService.getCurrentBorrowings()
      ]);

      // Set Profile
      if (profileRes.success) {
        setUser(profileRes.data);
      }

      // Set Statistics
      if (statsRes.success) {
        setStats({
          currentBorrowed: statsRes.data.currentBorrowed || 0,
          totalBorrowed: statsRes.data.totalBorrowed || 0,
          points: statsRes.data.points || 0,
          overdueBooks: statsRes.data.overdueBooks || 0,
          badges: statsRes.data.badges || 0,
          readingStreak: statsRes.data.readingStreak || 0
        });
      }

      // Set Current Borrowings
      if (borrowingsRes.success) {
        const borrowings = borrowingsRes.data || [];
        setCurrentBorrowings(borrowings);

        // Generate activities dari borrowings
        generateActivities(borrowings);

        // Generate notifications
        generateNotifications(borrowings);
      }

      // Mock Recommendations (bisa diganti dengan API call)
      setRecommendations([
        {
          id: 1,
          title: "Atomic Habits",
          author: "James Clear",
          cover: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop",
          rating: 4.9,
          category: "Self-Help",
          borrowed: 2847,
          trend: 'up'
        },
        {
          id: 2,
          title: "Sapiens",
          author: "Yuval Noah Harari",
          cover: "https://images.unsplash.com/photo-1491841651911-c44c30c34548?w=300&h=400&fit=crop",
          rating: 4.8,
          category: "History",
          borrowed: 3521,
          trend: 'up'
        },
        {
          id: 3,
          title: "Deep Work",
          author: "Cal Newport",
          cover: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=300&h=400&fit=crop",
          rating: 4.7,
          category: "Productivity",
          borrowed: 1892,
          trend: 'stable'
        },
        {
          id: 4,
          title: "Thinking Fast and Slow",
          author: "Daniel Kahneman",
          cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=400&fit=crop",
          rating: 4.8,
          category: "Psychology",
          borrowed: 2156,
          trend: 'up'
        },
        {
          id: 5,
          title: "The Lean Startup",
          author: "Eric Ries",
          cover: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=300&h=400&fit=crop",
          rating: 4.6,
          category: "Business",
          borrowed: 1654,
          trend: 'down'
        },
        {
          id: 6,
          title: "Educated",
          author: "Tara Westover",
          cover: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=300&h=400&fit=crop",
          rating: 4.9,
          category: "Biography",
          borrowed: 2943,
          trend: 'up'
        }
      ]);

      // Mock Achievements
      setAchievements([
        { id: 1, name: "Bookworm", icon: "📚", progress: 75, total: 100, color: "#8b5cf6" },
        { id: 2, name: "Speed Reader", icon: "⚡", progress: 45, total: 50, color: "#f59e0b" },
        { id: 3, name: "Loyal Member", icon: "🏆", progress: 12, total: 12, color: "#10b981" }
      ]);

      if (isRefresh) {
        showToast('✨ Data berhasil di-refresh!', 'success');
      }

    } catch (error) {
      console.error('Error fetching user data:', error);

      if (error.message && error.message.includes('Failed to fetch')) {
        // Ubah pesannya sementara biar kamu tahu error aslinya apa
        showToast('⚠️ Gagal terhubung ke server. Cek Console!', 'error');

        // MATIKAN KODE TENDANGAN OTOMATIS INI:
        // setTimeout(() => handleLogout(), 2000); 
      } else {
        showToast('❌ Gagal memuat data', 'error');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

  // ==========================================
  // 3. USE EFFECT HOOKS (Siklus Hidup Komponen)
  // ==========================================

  // FUNGSI UNTUK MENGATUR UCAPAN SELAMAT PAGI/SIANG/MALAM OTOMATIS
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 11) {
      setGreeting('Selamat Pagi');
    } else if (hour < 15) {
      setGreeting('Selamat Siang');
    } else if (hour < 18) {
      setGreeting('Selamat Sore');
    } else {
      setGreeting('Selamat Malam');
    }
  }, []);

  // FUNGSI TARIK DATA OTOMATIS DARI DATABASE
  useEffect(() => {
    // 🔥 1. Panggil ini agar Nama, Foto Profil muncul & Loading berhenti!
    fetchAllData();

    const fetchDashboardData = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('http://localhost:3000/api/peminjaman/riwayat', {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();

        if (result.success && result.data) {
          const data = result.data;

          let dipinjam = 0; let selesai = 0; let telat = 0;
          const bukuAktif = [];

          const hariIni = new Date();
          hariIni.setHours(0, 0, 0, 0);

          data.forEach(item => {
            const statusDB = (item.status || '').toLowerCase();
            const statusDenda = (item.status_denda || '').toLowerCase();
            const adaDenda = Number(item.denda) > 0;

            let beneranTelat = false;
            if (item.tgl_tenggat || item.tgl_kembali) {
              const batas = new Date(item.tgl_tenggat || item.tgl_kembali);
              batas.setHours(0, 0, 0, 0);
              if (hariIni > batas) beneranTelat = true;
            }

            const isOverdue = item.is_overdue || beneranTelat || statusDB === 'terlambat' || (adaDenda && statusDenda !== 'lunas');

            if (statusDB === 'dikembalikan' && !isOverdue && statusDenda === 'lunas') {
              selesai++;
            } else if (isOverdue) {
              telat++;
              bukuAktif.push({ ...item, status_pinjam: 'Terlambat' });
            } else if (statusDB === 'dipinjam') {
              dipinjam++;
              bukuAktif.push({ ...item, status_pinjam: 'Aman' });
            }
          });

          setStats({
            currentBorrowed: dipinjam,
            totalReturned: selesai,
            points: selesai * 10,
            overdueBooks: telat
          });

          setActiveBooks(bukuAktif);
          setRecentActivities(data.slice(0, 4));
        }
      } catch (error) {
        console.error("Gagal load dashboard:", error);
      } finally {
        // 🔥 2. Kunci rahasia agar layar putih hilang!
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [fetchAllData]);

  // ==========================================
  // 4. UTILITY FUNCTIONS (Fungsi Bantuan Pembantu)
  // ==========================================
  const generateActivities = (borrowings) => {
    const acts = borrowings.slice(0, 5).map((loan, idx) => ({
      id: idx,
      type: loan.status === 'dipinjam' ? 'loan' : 'return',
      user: loan.nama_anggota || 'Anda',
      book: loan.buku?.judul || loan.judul_buku || 'Buku',
      time: formatTimeAgo(loan.tgl_pinjam || loan.tanggal_pinjam),
      icon: loan.status === 'dipinjam' ? BookOpen : CheckCircle,
      color: loan.status === 'dipinjam' ? 'info' : 'success'
    }));
    setActivities(acts);
  };

  const generateNotifications = (borrowings) => {
    const notifs = [];

    // Check for due soon books
    const dueSoon = borrowings.filter(b => {
      const daysLeft = getDaysLeft(b.tanggal_kembali || b.tgl_kembali);
      return daysLeft > 0 && daysLeft <= 3;
    });

    if (dueSoon.length > 0) {
      notifs.push({
        id: 1,
        message: `${dueSoon.length} buku akan jatuh tempo dalam 3 hari`,
        type: 'warning',
        time: 'Hari ini',
        icon: Clock
      });
    }

    // Check for overdue
    const overdue = borrowings.filter(b => {
      const daysLeft = getDaysLeft(b.tanggal_kembali || b.tgl_kembali);
      return daysLeft < 0;
    });

    if (overdue.length > 0) {
      notifs.push({
        id: 2,
        message: `${overdue.length} buku terlambat dikembalikan`,
        type: 'danger',
        time: 'Segera',
        icon: AlertCircle
      });
    }

    // Add some mock notifications
    notifs.push(
      {
        id: 3,
        message: '3 buku baru tersedia di kategori favorit Anda',
        type: 'info',
        time: 'Kemarin',
        icon: Sparkles
      },
      {
        id: 4,
        message: 'Selamat! Anda mendapat badge "Speed Reader"',
        type: 'success',
        time: '2 hari lalu',
        icon: Award
      }
    );

    setNotifications(notifs);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const getDaysLeft = (dueDate) => {
    if (!dueDate) return 0;
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return "Baru saja";
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes} menit lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    return `${days} hari lalu`;
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const showToast = (message, type) => {
    // Simple toast implementation
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('show');
    }, 100);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  };

  // ================= COMPONENT: STAT CARD =================
  const StatCard = ({ icon: Icon, title, value, subtitle, color, trend, onClick }) => (
    <div className="stat-card hover-lift cursor-pointer" style={{ '--stat-color': color }} onClick={onClick}>
      <div className="stat-card-glow"></div>
      <div className="stat-icon-wrapper">
        <div className="stat-icon">
          <Icon size={28} strokeWidth={2} />
        </div>
      </div>
      <div className="stat-content">
        <div className="stat-title">{title}</div>
        <div className="stat-value">{value}</div>
        {subtitle && <div className="stat-subtitle">{subtitle}</div>}
        {trend && (
          <div className="stat-trend">
            <TrendingUp size={14} />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div className="stat-decoration"></div>
    </div>
  );

  // ================= COMPONENT: BOOK CARD =================
  const BookCard = ({ data, type = "current" }) => {
    const bookTitle = data.judul || data.buku?.judul || data.title || "Judul Tidak Ada";
    const bookAuthor = data.pengarang || data.buku?.pengarang || data.author || "Pengarang";
    const bookCover = data.gambar
      ? `http://localhost:3000/uploads/${data.gambar}`
      : data.buku?.gambar
        ? `http://localhost:3000/uploads/${data.buku.gambar}`
        : (data.cover || "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=400&fit=crop");

    const dueDate = data.tanggal_kembali || data.tgl_kembali || data.dueDate;
    const daysLeft = dueDate ? getDaysLeft(dueDate) : 0;

    let urgencyClass = 'safe';
    let urgencyText = `${daysLeft} hari`;

    if (daysLeft <= 0) {
      urgencyClass = 'urgent';
      urgencyText = 'Terlambat!';
    } else if (daysLeft <= 3) {
      urgencyClass = 'warning';
      urgencyText = `${daysLeft} hari`;
    }

    const progress = type === "current"
      ? Math.max(10, 100 - (daysLeft * 5))
      : data.progress || 0;

    return (
      <div className={`book-card ${type} hover-lift-strong`}>
        <div className="book-cover-wrapper">
          <img src={bookCover} alt={bookTitle} className="book-cover" />

          {type === "current" && (
            <div className={`urgency-badge ${urgencyClass}`}>
              <Clock size={12} />
              {urgencyText}
            </div>
          )}

          {type === "recommendation" && (
            <>
              <div className="rating-badge">
                <Star size={12} fill="currentColor" />
                {data.rating || 4.5}
              </div>
              {data.trend === 'up' && (
                <div className="trend-badge trending-up">
                  <Flame size={12} /> Hot
                </div>
              )}
            </>
          )}

        </div>

        <div className="book-info">
          <h6 className="book-title" title={bookTitle}>{bookTitle}</h6>
          <p className="book-author">{bookAuthor}</p>

          {type === "current" && (
            <>
              <div className="progress-bar-wrapper">
                <div className="progress-bar" style={{ width: `${progress}%` }}>
                  <div className="progress-glow"></div>
                </div>
              </div>
              <div className="book-meta">
                <Calendar size={12} />
                <span>{dueDate ? new Date(dueDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '-'}</span>
              </div>
            </>
          )}

          {type === "recommendation" && (
            <div className="book-footer">
              <div className="book-category">{data.category || "Umum"}</div>
              <div className="book-borrowed">
                <Users size={12} />
                {data.borrowed || 0}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ================= LOADING STATE =================
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <div className="loading-spinner">
            <BookOpen size={48} className="spin-slow" />
          </div>
          <h3>Memuat Dashboard Mewah...</h3>
          <p>Menyiapkan pengalaman terbaik untuk Anda</p>
        </div>
        <div className="loading-bg-pattern"></div>
      </div>
    );
  }

  // ================= MAIN RENDER =================
  return (
    <>
      {/* ===== GLOBAL STYLES ===== */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);
          min-height: 100vh;
          overflow-x: hidden;
        }

        .dashboard-wrapper {
          position: relative;
          min-height: 100vh;
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%);
        }

        .background-pattern {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          opacity: 0.05;
          pointer-events: none;
          z-index: 0;
          background-image: 
            radial-gradient(circle at 20% 50%, rgba(168, 85, 247, 0.5) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(236, 72, 153, 0.5) 0%, transparent 50%),
            radial-gradient(circle at 40% 20%, rgba(59, 130, 246, 0.4) 0%, transparent 50%);
        }

        /* NAVBAR */
        .glass-navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 75px;
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          z-index: 1000;
          padding: 0 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);
        }

        .navbar-left {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 1rem;
          color: white;
          font-size: 1.5rem;
          font-weight: 800;
          text-decoration: none;
          cursor: pointer;
        }

        .brand-icon {
          background: linear-gradient(135deg, #a855f7, #ec4899);
          width: 50px;
          height: 50px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 24px rgba(168, 85, 247, 0.4);
          animation: pulse-glow 3s ease-in-out infinite;
        }

        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 8px 24px rgba(168, 85, 247, 0.4); }
          50% { box-shadow: 0 8px 32px rgba(168, 85, 247, 0.6); }
        }

        .navbar-controls {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        @keyframes bounce-subtle {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        .user-section {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 14px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .user-section:hover {
          background: rgba(255, 255, 255, 0.12);
          transform: translateY(-2px);
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          border: 2px solid rgba(168, 85, 247, 0.5);
          object-fit: cover;
        }

        .user-info {
          display: flex;
          flex-direction: column;
        }

        .user-name {
          color: white;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .user-status {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.75rem;
        }

        /* SIDEBAR */
        .sidebar {
          position: fixed;
          top: 75px;
          left: ${sidebarOpen ? '0' : '-300px'};
          width: 300px;
          height: calc(100vh - 75px);
          background: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(20px);
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 999;
          padding: 2rem 1rem;
          overflow-y: auto;
          box-shadow: 4px 0 30px rgba(0, 0, 0, 0.3);
        }

        .sidebar-menu {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .sidebar-item {
          margin-bottom: 0.5rem;
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.25rem;
          color: rgba(255, 255, 255, 0.7);
          text-decoration: none;
          border-radius: 14px;
          transition: all 0.3s ease;
          font-weight: 500;
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }

        .sidebar-link::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(135deg, #a855f7, #ec4899);
          transform: scaleY(0);
          transition: transform 0.3s ease;
        }

        .sidebar-link:hover, .sidebar-link.active {
          background: rgba(168, 85, 247, 0.15);
          color: white;
          transform: translateX(5px);
        }

        .sidebar-link.active::before {
          transform: scaleY(1);
        }

        /* MAIN CONTENT */
        .main-content {
          margin-top: 75px;
          margin-left: ${sidebarOpen ? '300px' : '0'};
          padding: 2.5rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          z-index: 1;
          min-height: calc(100vh - 75px);
        }

        .content-container {
          max-width: 1600px;
          margin: 0 auto;
        }

        /* GREETING SECTION */
        .greeting-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.5rem;
          animation: fadeInUp 0.6s ease;
        }

        .greeting-text h1 {
          color: white;
          font-size: 3rem;
          font-weight: 800;
          margin-bottom: 0.5rem;
          background: linear-gradient(135deg, #fff, #e9d5ff, #c4b5fd);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradient-shift 3s ease infinite;
          background-size: 200% 200%;
        }

        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        .greeting-text p {
          color: rgba(255, 255, 255, 0.7);
          font-size: 1.1rem;
        }

        .quick-search {
          position: relative;
          width: 100%;
          max-width: 450px;
        }

        .search-input {
          width: 100%;
          padding: 1.25rem 1.25rem 1.25rem 3.5rem;
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 18px;
          color: white;
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .search-input::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }

        .search-input:focus {
          outline: none;
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(168, 85, 247, 0.5);
          box-shadow: 0 8px 32px rgba(168, 85, 247, 0.3);
        }

        .search-icon {
          position: absolute;
          left: 1.25rem;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(255, 255, 255, 0.5);
        }

        /* STATS GRID */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2.5rem;
          animation: fadeInUp 0.6s ease 0.1s backwards;
        }

        .stat-card {
          position: relative;
          background: rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: 2rem;
          display: flex;
          align-items: center;
          gap: 1.5rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          overflow: hidden;
        }

        .stat-card-glow {
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, var(--stat-color) 0%, transparent 70%);
          opacity: 0;
          transition: opacity 0.4s ease;
        }

        .stat-card:hover .stat-card-glow {
          opacity: 0.15;
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: var(--stat-color);
          transform: scaleX(0);
          transition: transform 0.4s ease;
        }

        .stat-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
          background: rgba(255, 255, 255, 0.1);
        }

        .stat-card:hover::before {
          transform: scaleX(1);
        }

        .stat-icon-wrapper {
          position: relative;
        }

        .stat-icon {
          width: 70px;
          height: 70px;
          border-radius: 18px;
          background: var(--stat-color);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
          transition: all 0.3s ease;
        }

        .stat-card:hover .stat-icon {
          transform: scale(1.1) rotate(5deg);
        }

        .stat-content {
          flex: 1;
          position: relative;
          z-index: 2;
        }

        .stat-title {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        .stat-value {
          color: white;
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: 0.25rem;
          line-height: 1;
        }

        .stat-subtitle {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.85rem;
        }

        .stat-trend {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          color: #10b981;
          font-size: 0.85rem;
          margin-top: 0.5rem;
          font-weight: 600;
        }

        .stat-decoration {
          position: absolute;
          right: -20px;
          bottom: -20px;
          width: 100px;
          height: 100px;
          background: var(--stat-color);
          border-radius: 50%;
          opacity: 0.1;
          transition: all 0.4s ease;
        }

        .stat-card:hover .stat-decoration {
          transform: scale(1.5);
          opacity: 0.15;
        }

        /* SECTION CARDS */
        .section-card {
          background: rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: 2.5rem;
          margin-bottom: 2rem;
          animation: fadeInUp 0.6s ease 0.2s backwards;
          transition: all 0.3s ease;
        }

        .section-card:hover {
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .section-title {
          color: white;
          font-size: 1.75rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .section-title-icon {
          width: 50px;
          height: 50px;
          border-radius: 14px;
          background: linear-gradient(135deg, #a855f7, #ec4899);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .view-all-btn {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
        }

        .view-all-btn:hover {
          background: rgba(168, 85, 247, 0.2);
          transform: translateX(3px);
        }

        /* BOOKS GRID */
        .books-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 2rem;
        }

        .book-card {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          padding: 1.25rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
        }

        .book-cover-wrapper {
          position: relative;
          margin-bottom: 1.25rem;
          border-radius: 16px;
          overflow: hidden;
          aspect-ratio: 3/4;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        }

        .book-cover {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .book-card:hover .book-cover {
          transform: scale(1.1);
        }

        .book-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
          padding: 1rem;
          transform: translateY(100%);
          transition: transform 0.3s ease;
        }

        .book-card:hover .book-overlay {
          transform: translateY(0);
        }

        .book-actions {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
        }

        .action-btn {
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          color: white;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .action-btn:hover {
          background: rgba(168, 85, 247, 0.5);
          transform: translateY(-2px);
        }

        .urgency-badge {
          position: absolute;
          top: 0.75rem;
          right: 0.75rem;
          padding: 0.4rem 0.85rem;
          border-radius: 10px;
          font-size: 0.75rem;
          font-weight: 700;
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          gap: 0.35rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .urgency-badge.urgent {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          animation: pulse-urgent 2s ease-in-out infinite;
        }

        @keyframes pulse-urgent {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        .urgency-badge.warning {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: white;
        }

        .urgency-badge.safe {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
        }

        .rating-badge {
          position: absolute;
          top: 0.75rem;
          right: 0.75rem;
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: white;
          padding: 0.4rem 0.85rem;
          border-radius: 10px;
          font-size: 0.75rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .trend-badge {
          position: absolute;
          top: 0.75rem;
          left: 0.75rem;
          padding: 0.4rem 0.85rem;
          border-radius: 10px;
          font-size: 0.7rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          backdrop-filter: blur(10px);
        }

        .trend-badge.trending-up {
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.9), rgba(220, 38, 38, 0.9));
          color: white;
        }

        .book-info {
          color: white;
        }

        .book-title {
          font-size: 1rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          line-height: 1.4;
          min-height: 2.8em;
        }

        .book-author {
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.7);
          margin-bottom: 1rem;
        }

        .progress-bar-wrapper {
          width: 100%;
          height: 8px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          overflow: hidden;
          margin-bottom: 0.75rem;
          position: relative;
        }

        .progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #a855f7, #ec4899);
          border-radius: 4px;
          transition: width 0.5s ease;
          position: relative;
        }

        .progress-glow {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
          animation: shimmer 2s infinite;
        }

        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        .book-meta {
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.6);
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .book-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1rem;
        }

        .book-category {
          display: inline-block;
          background: rgba(168, 85, 247, 0.2);
          color: #e9d5ff;
          padding: 0.35rem 0.85rem;
          border-radius: 8px;
          font-size: 0.75rem;
          font-weight: 700;
          border: 1px solid rgba(168, 85, 247, 0.3);
        }

        .book-borrowed {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.75rem;
          font-weight: 600;
        }

        /* ACTIVITIES & NOTIFICATIONS */
        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .activity-item {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 1.25rem;
          display: flex;
          align-items: center;
          gap: 1.25rem;
          transition: all 0.3s ease;
        }

        .activity-item:hover {
          background: rgba(255, 255, 255, 0.08);
          transform: translateX(8px);
        }

        .activity-icon {
          width: 50px;
          height: 50px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        .activity-icon.success { background: linear-gradient(135deg, #10b981, #059669); }
        .activity-icon.info { background: linear-gradient(135deg, #3b82f6, #2563eb); }
        .activity-icon.warning { background: linear-gradient(135deg, #f59e0b, #d97706); }
        .activity-icon.danger { background: linear-gradient(135deg, #ef4444, #dc2626); }

        .activity-content {
          flex: 1;
          color: white;
        }

        .activity-action {
          font-weight: 700;
          margin-bottom: 0.35rem;
          font-size: 0.95rem;
        }

        .activity-book {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.7);
          margin-bottom: 0.25rem;
        }

        .activity-time {
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.5);
        }

        /* LOADING SCREEN */
        .loading-screen {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        }

        .loading-content {
          text-align: center;
          color: white;
        }

        .loading-spinner {
          margin-bottom: 2rem;
          animation: pulse 2s ease-in-out infinite;
        }

        .spin-slow {
          animation: spin-slow 3s linear infinite;
        }

        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .loading-content h3 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .loading-content p {
          color: rgba(255, 255, 255, 0.6);
        }

        .loading-bg-pattern {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          opacity: 0.1;
          background-image: radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.3) 0%, transparent 50%);
        }

        /* UTILITIES */
        .hover-lift {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .hover-lift:hover {
          transform: translateY(-5px);
        }

        .hover-lift-strong:hover {
          transform: translateY(-12px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        }

        .cursor-pointer {
          cursor: pointer;
        }

        /* TOAST NOTIFICATIONS */
        .toast-notification {
          position: fixed;
          top: 100px;
          right: -400px;
          background: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 16px;
          padding: 1.25rem 1.5rem;
          color: white;
          font-weight: 600;
          z-index: 10000;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
          min-width: 320px;
        }

        .toast-notification.show {
          right: 2rem;
        }

        .toast-success {
          border-left: 4px solid #10b981;
        }

        .toast-error {
          border-left: 4px solid #ef4444;
        }

        .toast-info {
          border-left: 4px solid #3b82f6;
        }

        /* ANIMATIONS */
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
        }

        /* RESPONSIVE */
        @media (max-width: 1200px) {
          .books-grid {
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          }
        }

        @media (max-width: 768px) {
          .main-content {
            margin-left: 0;
            padding: 1.5rem;
          }

          .glass-navbar {
            padding: 0 1rem;
          }

          .greeting-section {
            flex-direction: column;
            align-items: flex-start;
            gap: 1.5rem;
          }

          .quick-search {
            max-width: 100%;
          }

          .greeting-text h1 {
            font-size: 2rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .books-grid {
            grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
            gap: 1.5rem;
          }

          .sidebar {
            width: 100%;
            left: ${sidebarOpen ? '0' : '-100%'};
          }

          .section-card {
            padding: 1.5rem;
          }
        }

        /* SCROLLBAR */
        ::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }

        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 5px;
        }

        ::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.5);
          border-radius: 5px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.7);
        }
      `}</style>

      {/* ===== MAIN STRUCTURE ===== */}
      <div className="dashboard-wrapper">
        <div className="background-pattern"></div>

        {/* ========================================= */}
        {/* NAVBAR SECTION              */}
        {/* ========================================= */}
        <nav className="glass-navbar">
          <div className="navbar-left">
            <button
              className="icon-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ background: 'transparent', border: 'none' }}
            >
              {sidebarOpen ? <PanelLeftClose size={24} /> : <PanelLeft size={24} />}
            </button>

            <div className="navbar-brand">
              <div className="brand-icon">
                <BookOpen size={24} strokeWidth={2.5} />
              </div>
              <span>LibraSys</span>
            </div>
          </div>

          <div className="navbar-controls">

            <div className="user-section" onClick={() => setShowUserMenu(!showUserMenu)}>
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.nama || 'User'}&background=a855f7&color=fff&size=100`}
                alt="User"
                className="user-avatar"
              />
              <div className="user-info">
                <div className="user-name">{user?.nama?.split(' ')[0] || 'Member'}</div>
                <div className="user-status">Active</div>
              </div>
              <ChevronDown size={18} />
            </div>
          </div>
        </nav>

        {/* ========================================= */}
        {/* SIDEBAR SECTION             */}
        {/* ========================================= */}
        <aside className="sidebar">
          <ul className="sidebar-menu">
            <li className="sidebar-item">
              <div
                className={`sidebar-link ${activeTab === 'home' ? 'active' : ''}`}
                onClick={() => setActiveTab('home')}
              >
                <Home size={20} />
                <span>Dashboard</span>
              </div>
            </li>
            <li className="sidebar-item">
              <div
                className={`sidebar-link ${activeTab === 'catalog' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('catalog');
                }}
              >
                <BookOpen size={20} />
                <span>Katalog Buku</span>
              </div>
            </li>
            <li className="sidebar-item">
              <div
                className={`sidebar-link ${activeTab === 'loans' ? 'active' : ''}`}
                onClick={() => setActiveTab('loans')}
              >
                <Calendar size={20} />
                <span>Peminjaman Saya</span>
              </div>
            </li>
            <li className="sidebar-item">
              <div
                className={`sidebar-link ${activeTab === 'favorites' ? 'active' : ''}`}
                onClick={() => setActiveTab('favorites')}
              >
                <Heart size={20} />
                <span>Favorit</span>
              </div>
            </li>
            <li className="sidebar-item">
              <div
                className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <User size={20} />
                <span>Profil</span>
              </div>
            </li>
            <li className="sidebar-item" style={{
              marginTop: 'auto',
              marginBottom: '1rem',
              position: 'absolute',
              bottom: 0,
              width: '100%'
            }}>
              <div className="sidebar-link" onClick={handleLogout} style={{ color: '#ef4444' }}>
                <LogOut size={20} />
                <span>Keluar</span>
              </div>
            </li>
          </ul>
        </aside>

        {/* ========================================= */}
        {/* MAIN CONTENT AREA             */}
        {/* ========================================= */}
        <main className="main-content">
          <div className="content-container">

            {/* ---------------------------------------------------- */}
            {/* LOGIKA 1: TAMPILKAN DASHBOARD JIKA TAB = 'HOME'      */}
            {/* ---------------------------------------------------- */}
            {activeTab === 'home' && (
              <div className="fade-in-up">

                {/* Greeting Section */}
                <div className="greeting-section">
                  <div className="greeting-text">
                    <h1>{greeting}, {user?.nama?.split(' ')[0] || 'Member'}! 👋</h1>
                    <p>Selamat membaca dan menambah wawasan hari ini</p>
                  </div>
                  <div className="quick-search">
                    <Search className="search-icon" size={20} />
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Cari buku favorit..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div className="stats-grid">
                  <StatCard
                    icon={BookOpen}
                    title="Sedang Dipinjam"
                    value={stats.currentBorrowed}
                    subtitle="Buku di tanganmu saat ini"
                    color="linear-gradient(135deg, #a855f7, #ec4899)"
                  />
                  <StatCard
                    icon={CheckCircle}
                    title="Total Selesai"
                    value={11} /* 🔥 Ini data dummy (bisa kamu ganti angkanya) */
                    subtitle="Buku berhasil dikembalikan"
                    color="linear-gradient(135deg, #10b981, #059669)"
                  />
                  <StatCard
                    icon={Award}
                    title="Poin Member"
                    value={110} /* 🔥 Ini data dummy (bisa kamu ganti angkanya) */
                    subtitle="Tukar poin dengan benefit"
                    color="linear-gradient(135deg, #f59e0b, #d97706)"
                  />
                  <StatCard
                    icon={Clock}
                    title="Jatuh Tempo"
                    value={stats.overdueBooks}
                    subtitle="Buku yang terlambat"
                    color="linear-gradient(135deg, #ef4444, #dc2626)"
                  />
                </div>

                {/* Grid Layout Dashboard (Kiri & Kanan) */}
                <div className="row g-4">

                  {/* KOLOM KIRI (Borrowings & Recommendations) */}
                  <div className="col-lg-8">
                    {/* Current Borrowings */}
                    <div className="section-card">
                      <div className="section-header">
                        <div className="section-title">
                          <div className="section-title-icon"><Book size={24} /></div>
                          Sedang diPeminjaman
                        </div>
                        <a href="#loans" onClick={() => setActiveTab('loans')} className="view-all-btn">
                          Lihat Semua <ArrowRight size={16} />
                        </a>
                      </div>

                      <div className="books-grid">
                        {/* 🔥 DATA ASLI (activeBooks) DIBATASI 8 BUKU SAJA DENGAN slice(0, 8) 🔥 */}
                        {activeBooks.length > 0 ? (
                          activeBooks.slice(0, 8).map((borrowing) => (
                            <BookCard key={borrowing.id_peminjaman} data={borrowing} type="current" />
                          ))
                        ) : (
                          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'rgba(255, 255, 255, 0.5)' }}>
                            <BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                            <p>Belum ada buku yang dipinjam saat ini</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Recommendations */}
                    <div className="section-card">
                      <div className="section-header">
                        <div className="section-title">
                          <div className="section-title-icon"><Sparkles size={24} /></div>
                          Rekomendasi Untuk Anda
                        </div>
                        <a href="#" className="view-all-btn">Jelajahi Lebih <ArrowRight size={16} /></a>
                      </div>
                      <div className="books-grid">
                        {recommendations.map(book => (
                          <BookCard key={book.id} data={book} type="recommendation" />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* KOLOM KANAN (Activities & Achievements) */}
                  <div className="col-lg-4">

                    {/* --- JATUH TEMPO SEGERA & STATISTIK (PENGGANTI TARGET MEMBACA) --- */}
                    <div className="section-card" style={{ marginBottom: '1.5rem', position: 'relative', overflow: 'hidden' }}>
                      {/* Efek Cahaya Latar Blur Orange */}
                      <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(20px)' }}></div>

                      <div className="section-header" style={{ position: 'relative', zIndex: 1, marginBottom: '1.5rem' }}>
                        <div className="section-title" style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ padding: '8px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                            <Clock size={20} />
                          </div>
                          Jatuh Tempo Segera
                        </div>
                      </div>

                      <div style={{ position: 'relative', zIndex: 1 }}>
                        {/* Cek apakah ada buku yang akan jatuh tempo */}
                        {activeBooks.filter(b => {
                          const daysLeft = getDaysLeft(b.tanggal_kembali || b.tgl_kembali);
                          return daysLeft > 0 && daysLeft <= 7;
                        }).length > 0 ? (
                          /* Ada buku yang akan jatuh tempo */
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {activeBooks
                              .filter(b => {
                                const daysLeft = getDaysLeft(b.tanggal_kembali || b.tgl_kembali);
                                return daysLeft > 0 && daysLeft <= 7;
                              })
                              .slice(0, 3)
                              .map((book, idx) => {
                                const daysLeft = getDaysLeft(book.tanggal_kembali || book.tgl_kembali);
                                const urgencyColor = daysLeft <= 3 ? '#ef4444' : daysLeft <= 5 ? '#f59e0b' : '#10b981';

                                return (
                                  <div key={book.id_peminjaman || idx} style={{
                                    background: 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${urgencyColor}40`,
                                    borderRadius: '16px',
                                    padding: '1.2rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1rem'
                                  }}>
                                    {/* Cover Buku Mini */}
                                    <img
                                      src={book.gambar ? `http://localhost:3000/uploads/${book.gambar}` : book.buku?.gambar ? `http://localhost:3000/uploads/${book.buku.gambar}` : 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=100&h=100&fit=crop'}
                                      alt={book.judul || book.buku?.judul}
                                      style={{ width: '50px', height: '70px', borderRadius: '8px', objectFit: 'cover' }}
                                    />

                                    {/* Info Buku */}
                                    <div style={{ flex: 1 }}>
                                      <div style={{ color: 'white', fontWeight: '700', fontSize: '0.95rem', marginBottom: '4px' }}>
                                        {book.judul || book.buku?.judul || 'Judul Buku'}
                                      </div>
                                      <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '6px' }}>
                                        {book.pengarang || book.buku?.pengarang || 'Pengarang'}
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Calendar size={14} color={urgencyColor} />
                                        <span style={{ color: urgencyColor, fontWeight: '700', fontSize: '0.85rem' }}>
                                          {daysLeft} hari lagi
                                        </span>
                                        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>
                                          • {new Date(book.tanggal_kembali || book.tgl_kembali).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Badge Urgency */}
                                    <div style={{
                                      padding: '0.5rem 1rem',
                                      background: `${urgencyColor}20`,
                                      border: `1px solid ${urgencyColor}50`,
                                      borderRadius: '12px',
                                      color: urgencyColor,
                                      fontWeight: '700',
                                      fontSize: '0.8rem'
                                    }}>
                                      {daysLeft <= 3 ? 'SEGERA' : daysLeft <= 5 ? 'HATI-HATI' : 'AMAN'}
                                    </div>
                                  </div>
                                );
                              })}

                            {/* Link ke halaman peminjaman */}
                            <button
                              onClick={() => setActiveTab('loans')}
                              style={{
                                width: '100%',
                                padding: '1rem',
                                background: 'rgba(245, 158, 11, 0.1)',
                                border: '1px solid rgba(245, 158, 11, 0.3)',
                                borderRadius: '12px',
                                color: '#f59e0b',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                marginTop: '1rem'
                              }}
                            >
                              Lihat Semua Peminjaman <ArrowRight size={18} />
                            </button>
                          </div>
                        ) : (
                          /* Tidak ada buku yang akan jatuh tempo */
                          <div style={{ textAlign: 'center', padding: '2.5rem' }}>
                            <div style={{
                              width: '80px',
                              height: '80px',
                              margin: '0 auto 1.5rem',
                              background: 'rgba(16, 185, 129, 0.1)',
                              border: '2px solid rgba(16, 185, 129, 0.3)',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}>
                              <CheckCircle size={40} color="#10b981" />
                            </div>
                            <h4 style={{ color: 'white', fontWeight: '700', marginBottom: '0.5rem' }}>
                              Tidak Ada Jatuh Tempo!
                            </h4>
                            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                              Semua buku Anda dalam status aman. Teruslah membaca!
                            </p>
                            <button
                              onClick={() => setActiveTab('catalog')}
                              style={{
                                padding: '0.75rem 2rem',
                                background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                                border: 'none',
                                borderRadius: '12px',
                                color: 'white',
                                fontWeight: '700',
                                cursor: 'pointer'
                              }}
                            >
                              Cari Buku Baru
                            </button>
                          </div>
                        )}

                        {/* Statistik Peminjaman */}
                        <div style={{
                          marginTop: '2rem',
                          paddingTop: '1.5rem',
                          borderTop: '1px solid rgba(255,255,255,0.1)',
                          display: 'grid',
                          gridTemplateColumns: 'repeat(3, 1fr)',
                          gap: '1rem'
                        }}>
                        </div>
                      </div>
                    </div>

{/* --- STATUS MEMBER & AKTIVITAS TERBARU (DATA REAL) --- */}
<div className="section-card" style={{ position: 'relative', overflow: 'hidden' }}>
  {/* Efek Cahaya Latar Blur Ungu */}
  <div style={{ position: 'absolute', top: '-50px', left: '-50px', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(20px)' }}></div>

  <div className="section-header" style={{ position: 'relative', zIndex: 1, marginBottom: '1.5rem' }}>
    <div className="section-title" style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ padding: '8px', background: 'rgba(168, 85, 247, 0.1)', borderRadius: '12px', color: '#a855f7', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
        <Award size={20} />
      </div>
      Aktivitas Terbaru
    </div>
  </div>

  <div style={{ position: 'relative', zIndex: 1 }}>
    


    {/* === AKTIVITAS TERBARU (REAL DATA) === */}
    <div style={{ marginBottom: '1rem' }}>
      
      {recentActivities && recentActivities.length > 0 ? (
        recentActivities.slice(0, 4).map((activity, idx) => {
          const isReturn = activity.status === 'dikembalikan';
          const isOverdue = activity.is_overdue || (activity.tgl_tenggat && new Date(activity.tgl_tenggat) < new Date());
          
          return (
            <div key={activity.id_peminjaman || idx} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '1rem',
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '12px',
              marginBottom: '0.75rem',
              border: `1px solid ${isOverdue ? 'rgba(239, 68, 68, 0.3)' : 'rgba(255,255,255,0.08)'}`
            }}>
              {/* Icon Status */}
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: isReturn 
                  ? 'rgba(16, 185, 129, 0.15)' 
                  : isOverdue 
                    ? 'rgba(239, 68, 68, 0.15)' 
                    : 'rgba(59, 130, 246, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {isReturn ? (
                  <CheckCircle size={20} color="#10b981" />
                ) : isOverdue ? (
                  <AlertCircle size={20} color="#ef4444" />
                ) : (
                  <Book size={20} color="#3b82f6" />
                )}
              </div>
              
              {/* Info Activity */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: 'white', fontWeight: '600', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                  {activity.judul || activity.buku?.judul || 'Judul Buku'}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.25rem' }}>
                  {isReturn ? '✓ Dikembalikan' : isOverdue ? '⚠ Terlambat' : '📖 Dipinjam'}
                  {activity.tgl_pinjam && ` • ${new Date(activity.tgl_pinjam).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`}
                </div>
                {activity.tgl_kembali && !isReturn && (
                  <div style={{ fontSize: '0.75rem', color: isOverdue ? '#ef4444' : 'rgba(255,255,255,0.5)' }}>
                    Kembali: {new Date(activity.tgl_kembali).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                )}
              </div>
              
              {/* Badge Status */}
              <div style={{
                padding: '0.35rem 0.75rem',
                background: isReturn 
                  ? 'rgba(16, 185, 129, 0.2)' 
                  : isOverdue 
                    ? 'rgba(239, 68, 68, 0.2)' 
                    : 'rgba(59, 130, 246, 0.2)',
                borderRadius: '10px',
                color: isReturn ? '#10b981' : isOverdue ? '#ef4444' : '#3b82f6',
                fontSize: '0.75rem',
                fontWeight: '700',
                flexShrink: 0
              }}>
                {isReturn ? 'Selesai' : isOverdue ? 'Telat' : 'Aktif'}
              </div>
            </div>
          );
        })
      ) : (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'rgba(255,255,255,0.5)' }}>
          <Activity size={40} style={{ marginBottom: '1rem', opacity: 0.3 }} />
          <p style={{ fontSize: '0.9rem' }}>Belum ada aktivitas</p>
          <button 
            onClick={() => setActiveTab('catalog')}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1.5rem',
              background: 'rgba(168, 85, 247, 0.2)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              borderRadius: '10px',
              color: '#a855f7',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '0.85rem'
            }}
          >
            Mulai Pinjam Buku
          </button>
        </div>
      )}
    </div>

    {/* Link ke Halaman Riwayat */}
    <button 
      onClick={() => setActiveTab('loans')}
      style={{
        width: '100%',
        padding: '1rem',
        background: 'rgba(168, 85, 247, 0.1)',
        border: '1px solid rgba(168, 85, 247, 0.3)',
        borderRadius: '12px',
        color: '#a855f7',
        fontWeight: '700',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        fontSize: '0.9rem'
      }}
    >
      Lihat Riwayat Lengkap <ArrowRight size={18} />
    </button>
  </div>
</div>

                  </div>
                  {/* End Kolom Kanan */}

                </div>
                {/* End Row Dashboard */}
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* LOGIKA 2: TAMPILKAN KATALOG JIKA TAB = 'CATALOG'     */}
            {/* ---------------------------------------------------- */}
            {activeTab === 'catalog' && (
              <div className="fade-in-up">
                <BookCatalog />
              </div>
            )}
            {activeTab === 'loans' && (
              <div className="fade-in-up">
                <MyBorrowings />
              </div>
            )}

            {activeTab === 'favorites' && (
              <div className="fade-in-up">
                {/* Kita kirim fungsi agar tombol "Jelajahi Katalog" di empty state bisa jalan */}
                <MyFavorites onNavigateToCatalog={() => setActiveTab('catalog')} />
              </div>
            )}
            {activeTab === 'profile' && (
              <div className="fade-in-up">
                <UserProfile />
              </div>
            )}

          </div>
        </main>
      </div>
    </>
  );
};

export default UserDashboard;