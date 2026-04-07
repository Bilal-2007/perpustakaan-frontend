import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    Book, TrendingUp, ChevronRight, Users, ClipboardList,
    LayoutDashboard, Plus, ArrowUpRight, Calendar, Award,
    Target, Flame, Sparkles, Clock, CheckCircle, XCircle,
    AlertCircle, Star, Heart, Bookmark, TrendingDown,
    Activity, BarChart3, PieChart, DollarSign, Package,
    ShoppingCart, Zap, Eye, Download, Upload, Share2,
    RefreshCw, Settings, Bell, Search, Filter, Grid,
    List, Layers, Globe, Wifi, Moon, Sun, Play, Pause,
    SkipBack, SkipForward, Volume2, VolumeX, Maximize2,
    Minimize2, MoreHorizontal, Edit, Trash2, Copy, ExternalLink,
    Mail, Phone, MapPin, MessageCircle, Video, Headphones,
    Camera, Image, FileText, Folder, Archive, Inbox,
    Send, Flag, ThumbsUp, ThumbsDown, Info, HelpCircle
} from "lucide-react";
import StatCard from "./StatCard";

const DashboardContent = ({ setActiveMenu, user }) => {
    // ==========================================
    // 1. STATE MANAGEMENT (Data & Indikator)
    // ==========================================
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    console.log('DashboardContent - loading:', loading);

    // Data Statistik Utama
    const [stats, setStats] = useState({
        totalBuku: 0,
        totalAnggota: 0,
        totalPinjam: 0,
        totalDenda: 123456
    });

    // Data List Utama
    const [recentLoans, setRecentLoans] = useState([]);
    const [recentMembers, setRecentMembers] = useState([]);
    const [popularBooks, setPopularBooks] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [activities, setActivities] = useState([]);

    // ==========================================
    // 2. UI STATE (Pengaturan Tampilan)
    // ==========================================
    const [darkMode, setDarkMode] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showQuickActions, setShowQuickActions] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [greeting, setGreeting] = useState("");
    const [selectedPeriod, setSelectedPeriod] = useState('week'); // Pilihan: day, week, month, year
    const [viewMode, setViewMode] = useState('grid'); // Pilihan: grid, list
    const [animationEnabled, setAnimationEnabled] = useState(true);

    // ==========================================
    // 3. CHART & ANALYTICS DATA (Data Analitik Lanjutan)
    // ==========================================
    // Chart Data dengan variasi lebih dinamis
    const [chartData, setChartData] = useState({
        daily: [40, 65, 55, 80, 60, 90, 75],
        weekly: [120, 180, 150, 200, 170, 210, 190],
        monthly: [450, 520, 480, 600, 550, 630, 580, 640, 610, 670, 650, 690]
    });

    // Advanced Analytics
    const [analytics, setAnalytics] = useState({
        loanTrend: 'up', // Pilihan: up, down, stable
        memberGrowth: 12.5,
        bookUtilization: 78.3,
        popularCategories: [],
        peakHours: []
    });

    // ==========================================
    // 4. DATA FETCHING (Mengambil Data dari API)
    // ==========================================
    const fetchAllData = useCallback(async (isRefresh = false) => {
        console.log('fetchAllData called with isRefresh:', isRefresh);
        if (isRefresh) setRefreshing(true);
        if (!isRefresh) setLoading(true);

        try {
            const token = localStorage.getItem("token");
            console.log('Token:', token);
            const headers = { Authorization: `Bearer ${token}` };

            // Parallel fetching untuk performa optimal
            const [resStats, resLoans, resMembers] = await Promise.all([
                fetch("http://localhost:3000/api/dashboard/stats", { headers }),
                fetch("http://localhost:3000/api/peminjaman", { headers }),
                fetch("http://localhost:3000/api/anggota", { headers })
            ]);

            console.log('API responses:', { resStats, resLoans, resMembers });

            const dataStats = await resStats.json();
            const dataLoans = await resLoans.json();
            const dataMembers = await resMembers.json();

            console.log('Parsed data:', { dataStats, dataLoans, dataMembers });

            if (dataStats.success) {
                setStats({
                    totalBuku: dataStats.buku || 0,
                    totalAnggota: dataStats.anggota || 0,
                    totalPinjam: dataStats.dipinjam || 0,
                    totalDenda: dataStats.denda || 0
                });
            }

            if (dataLoans.success) {
                setRecentLoans(dataLoans.data || []);
                // Generate activities dari loans
                generateActivities(dataLoans.data);
            }

            if (dataMembers.success) {
                setRecentMembers(dataMembers.data || []);
            }

            // Mock data untuk buku populer dengan data yang lebih realistis
            setPopularBooks([
                {
                    id: 1,
                    title: "Laskar Pelangi",
                    author: "Andrea Hirata",
                    borrowed: 142,
                    rating: 4.8,
                    color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    icon: "📕",
                    trend: "up",
                    category: "Fiksi"
                },
                {
                    id: 2,
                    title: "Atomic Habits",
                    author: "James Clear",
                    borrowed: 98,
                    rating: 4.9,
                    color: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                    icon: "📗",
                    trend: "up",
                    category: "Self-Help"
                },
                {
                    id: 3,
                    title: "Filosofi Teras",
                    author: "Henry Manampiring",
                    borrowed: 76,
                    rating: 4.7,
                    color: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                    icon: "📘",
                    trend: "stable",
                    category: "Filosofi"
                },
                {
                    id: 4,
                    title: "Laut Bercerita",
                    author: "Leila S. Chudori",
                    borrowed: 54,
                    rating: 4.6,
                    color: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
                    icon: "📙",
                    trend: "down",
                    category: "Novel"
                },
                {
                    id: 5,
                    title: "Sapiens",
                    author: "Yuval Noah Harari",
                    borrowed: 89,
                    rating: 4.8,
                    color: "linear-gradient(135deg, #30cfd0 0%, #330867 100%)",
                    icon: "📗",
                    trend: "up",
                    category: "Sejarah"
                },
                {
                    id: 6,
                    title: "Rich Dad Poor Dad",
                    author: "Robert Kiyosaki",
                    borrowed: 112,
                    rating: 4.7,
                    color: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
                    icon: "📘",
                    trend: "up",
                    category: "Finance"
                }
            ]);

            // Mock notifications
            setNotifications([
                { id: 1, type: 'warning', message: '3 buku akan jatuh tempo besok', time: '5 menit lalu', icon: Clock },
                { id: 2, type: 'success', message: 'Peminjaman baru dari Ahmad', time: '10 menit lalu', icon: CheckCircle },
                { id: 3, type: 'info', message: 'Anggota baru terdaftar', time: '1 jam lalu', icon: Users },
                { id: 4, type: 'danger', message: '2 buku terlambat dikembalikan', time: '2 jam lalu', icon: AlertCircle }
            ]);

            if (isRefresh) {
                showSuccessToast('Data berhasil di-refresh!');
            }

        } catch (error) {
            console.error("Gagal memuat dashboard:", error);
            showErrorToast('Gagal memuat data dashboard');
        } finally {
            setTimeout(() => {
                setLoading(false);
                setRefreshing(false);
            }, 800);
        }
    }, []);

    // ==========================================
    // 5. USE EFFECT HOOKS (Pemicu Render)
    // ==========================================
    // Mengambil data user yang sedang login dari localStorage
    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now);

            const hour = now.getHours();
            if (hour >= 4 && hour < 11) {
                setGreeting("Selamat Pagi");
            } else if (hour >= 11 && hour < 15) {
                setGreeting("Selamat Siang");
            } else if (hour >= 15 && hour < 18) {
                setGreeting("Selamat Sore");
            } else {
                setGreeting("Selamat Malam");
            }
        };

        // Panggil pertama kali saat komponen dimuat
        updateTime();

        // Cek setiap 1 menit (60000 milidetik)
        const interval = setInterval(updateTime, 60000);

        // Bersihkan interval kalau pindah halaman biar nggak bocor memori
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                // Masukkan data ke variable state currentUser
                setCurrentUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Data rusak");
            }
        }
    }, []);

    // Memanggil API saat komponen pertama kali dimuat
    useEffect(() => {
        console.log('Calling fetchAllData');
        fetchAllData();

        // Fallback to ensure loading state doesn't get stuck
        const timeout = setTimeout(() => {
            if (loading) {
                console.log('Loading timeout - forcing loading to false');
                setLoading(false);
            }
        }, 5000);

        return () => clearTimeout(timeout);
    }, [fetchAllData]);

    // ==========================================
    // 6. HELPER FUNCTIONS (Fungsi Bantuan & Format)
    // ==========================================
    const generateActivities = (loans) => {
        const acts = loans.slice(0, 8).map((loan, idx) => ({
            id: idx,
            type: loan.status === 'dipinjam' ? 'loan' : 'return',
            user: loan.nama_anggota,
            book: loan.judul_buku,
            time: formatTimeAgo(loan.tgl_pinjam),
            avatar: getInitials(loan.nama_anggota)
        }));
        setActivities(acts);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const handleExportCSV = () => {
        // Header CSV
        const headers = ["ID Peminjaman,Buku,Peminjam,Tanggal Pinjam,Status"];

        // Isi Data
        const rows = recentLoans.map(loan =>
            `${loan.id_peminjaman},"${loan.judul_buku}","${loan.nama_anggota}","${formatDate(loan.tgl_pinjam)}",${loan.status}`
        );

        // Gabungkan
        const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");

        // Buat Link Download
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Laporan_Perpustakaan_${new Date().toLocaleDateString()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showSuccessToast("Laporan berhasil diunduh!");
    };

    const formatTimeAgo = (dateString) => {
        if (!dateString) return "Baru saja";
        const diff = Date.now() - new Date(dateString).getTime();
        const minutes = Math.floor(diff / 60000);
        if (minutes < 60) return `${minutes} menit lalu`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours} jam lalu`;
        return `${Math.floor(hours / 24)} hari lalu`;
    };

    const getInitials = (name) => {
        if (!name) return "US";
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const getStatusStyle = (status) => {
        const s = status ? status.toLowerCase() : "";
        if (s === "terlambat") return {
            bg: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)",
            text: "#dc2626",
            label: "Terlambat",
            icon: XCircle
        };
        if (s === "dikembalikan") return {
            bg: "linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)",
            text: "#16a34a",
            label: "Selesai",
            icon: CheckCircle
        };
        return {
            bg: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
            text: "#2563eb",
            label: "Dipinjam",
            icon: Clock
        };
    };

    const getTrendIcon = (trend) => {
        if (trend === 'up') return <TrendingUp size={16} className="text-success" />;
        if (trend === 'down') return <TrendingDown size={16} className="text-danger" />;
        return <Activity size={16} className="text-warning" />;
    };

    const showSuccessToast = (message) => {
        // Implementasi toast notification
        console.log('✅', message);
    };

    const showErrorToast = (message) => {
        console.error('❌', message);
    };

    // ==========================================
    // 7. COMPUTED VALUES (Perhitungan Data Real-time)
    // ==========================================
    const todayStats = useMemo(() => ({
        newLoans: recentLoans.filter(l => {
            const today = new Date().toDateString();
            return new Date(l.tgl_pinjam).toDateString() === today;
        }).length,
        newMembers: recentMembers.filter(m => {
            const today = new Date().toDateString();
            return new Date(m.created_at).toDateString() === today;
        }).length,
        returns: recentLoans.filter(l => l.status === 'dikembalikan').length
    }), [recentLoans, recentMembers]);

    const topPerformers = useMemo(() => {
        return recentMembers
            .map(m => ({
                ...m,
                loanCount: recentLoans.filter(l => l.id_anggota === m.id_anggota).length
            }))
            .sort((a, b) => b.loanCount - a.loanCount)
            .slice(0, 5);
    }, [recentMembers, recentLoans]);

    const displayName = user?.nama || user?.nama_admin || user?.username || "Admin";

    // ================= SKELETON LOADER =================
    if (loading) {
        return (
            <div className="animate-pulse">
                <div className="h-80 bg-gradient-to-r from-gray-200 to-gray-300 rounded-5 mb-5 animate-shimmer"></div>
                <div className="row g-4 mb-5">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="col-md-3">
                            <div className="h-32 bg-gradient-to-r from-gray-200 to-gray-300 rounded-4 animate-shimmer"></div>
                        </div>
                    ))}
                </div>
                <div className="row g-4">
                    <div className="col-lg-8">
                        <div className="h-96 bg-gradient-to-r from-gray-200 to-gray-300 rounded-5 animate-shimmer"></div>
                    </div>
                    <div className="col-lg-4">
                        <div className="h-96 bg-gradient-to-r from-gray-200 to-gray-300 rounded-5 animate-shimmer"></div>
                    </div>
                </div>
            </div>
        );
    }

    // ================= MAIN RENDER =================
    return (
        <div className={`dashboard-container ${darkMode ? 'dark-mode' : ''}`}>

            {/* ===== BREADCRUMBS & QUICK ACTIONS ===== */}
            <div className="d-flex justify-content-between align-items-center mb-4 animate__animated animate__fadeIn">
                <div className="d-flex align-items-center gap-2 text-muted small">
                    <LayoutDashboard size={16} />
                    <span className="opacity-50">/</span>
                    <span className="fw-bold text-dark">Dashboard Overview</span>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-light rounded-3 shadow-sm d-flex align-items-center gap-2"
                        onClick={() => fetchAllData(true)}
                        disabled={refreshing}
                    >
                        <RefreshCw size={16} className={refreshing ? 'spin' : ''} />
                        {refreshing ? 'Refreshing...' : 'Refresh'}
                    </button>

                    <button
                        className="btn btn-light rounded-3 shadow-sm"
                        onClick={() => setDarkMode(!darkMode)}
                    >
                        {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                    </button>
                </div>
            </div>

            {/* ===== MEGA HERO BANNER ===== */}
            <div className="hero-banner position-relative rounded-4 p-4 mb-4 overflow-hidden shadow-sm animate__animated animate__fadeInDown">
                <div className="hero-content position-relative" style={{ zIndex: 10 }}>
                    <div className="row align-items-center">
                        <div className="col-lg-8">

                            {/* 1. Badge Tanggal Real-time */}
                            <div className="mb-3">
                                <span
                                    className="badge glass-badge px-3 py-2 rounded-pill fw-normal d-inline-flex align-items-center gap-2"
                                    style={{ fontSize: "0.9rem" }}
                                >
                                    <Calendar size={18} />
                                    {currentTime.toLocaleDateString("id-ID", {
                                        weekday: 'long',
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                    })}
                                </span>
                            </div>

                            {/* 🔥 2. JUDUL DENGAN UCAPAN REAL-TIME */}
                            <h2 className="fw-bold text-white mb-2 hero-title" style={{ fontSize: "2.4rem" }}>
                                {greeting}, {displayName}! 👋
                            </h2>

                            {/* 🔥 3. TEKS DESKRIPSI */}
                            <p
                                className="mb-4 fw-light text-white-50"
                                style={{ animation: "fadeUp 1s ease", fontSize: "1.05rem", maxWidth: "90%" }}
                            >
                                Nikmati kemudahan mencari, meminjam, dan mengelola buku favoritmu.
                                Sistem kami dirancang agar proses peminjaman menjadi lebih cepat dan praktis.
                            </p>

                            {/* 4. Tombol */}
                            <div className="d-flex gap-3 align-items-center">
                                <button
                                    onClick={() => setActiveMenu("loans")}
                                    className="btn px-4 py-2 rounded-3 fw-bold shadow-sm d-flex align-items-center gap-2 border-0"
                                    style={{
                                        background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                                        color: "#6366f1",
                                        border: "1px solid #d8b4fe",
                                        transition: "all 0.3s ease",
                                        fontSize: "0.95rem"
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
                                    onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
                                >
                                    <Plus size={18} style={{ color: "#6366f1" }} />
                                    Peminjaman Baru
                                </button>

                                <button
                                    onClick={handleExportCSV}
                                    className="btn px-4 py-2 rounded-3 fw-bold d-flex align-items-center gap-2 border-0"
                                    style={{
                                        background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)",
                                        color: "#e2e8f0",
                                        border: "1px solid rgba(255, 255, 255, 0.2)",
                                        transition: "all 0.3s ease",
                                        fontSize: "0.95rem"
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = "translateY(-2px)";
                                        e.currentTarget.style.background = "rgba(255,255,255,0.2)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = "translateY(0)";
                                        e.currentTarget.style.background = "rgba(255,255,255,0.15)";
                                    }}
                                >
                                    <Download size={18} style={{ color: "rgba(255, 255, 255, 0.8)" }} />
                                    Download Laporan
                                </button>
                            </div>
                        </div>

                        {/* 5. Ikon Buku */}
                        <div className="col-lg-4 d-none d-lg-flex align-items-center justify-content-end">
                            <div className="glass-card p-4 rounded-4 text-center floating-animation">
                                <Book
                                    size={110}
                                    strokeWidth={1}
                                    className="text-white opacity-80"
                                    style={{ filter: "drop-shadow(0 10px 20px rgba(255,255,255,0.25))" }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* BACKGROUND EFFECTS */}
                <div className="hero-bg-effect effect-1"></div>
                <div className="hero-bg-effect effect-2"></div>
                <div className="hero-bg-effect effect-3"></div>
                <div className="hero-pattern"></div>
            </div>

            {/* ===== STATS CARDS PREMIUM ===== */}
            <div className="row g-4 mb-5 animate__animated animate__fadeInUp">

                {/* KARTU 1: TOTAL BUKU */}
                <div className="col-lg-3 col-md-6">
                    <div className="stat-card premium-card card-blue rounded-4 p-4 border-0 shadow-sm position-relative overflow-hidden">
                        <div
                            className="position-absolute top-0 end-0"
                            style={{ transform: "translate(25%, -25%)", opacity: 0.1 }}
                        >
                            <Book size={140} strokeWidth={1} />
                        </div>
                        <div className="position-relative" style={{ zIndex: 2 }}>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <div className="icon-box bg-white bg-opacity-25 p-2 rounded-3">
                                    <Book size={20} />
                                </div>
                                <span className="badge bg-white bg-opacity-25 rounded-pill px-2 py-1" style={{ fontSize: "0.8rem" }}>
                                    <TrendingUp size={14} className="me-1" /> 12%
                                </span>
                            </div>
                            <h2 className="fw-bold mb-1" style={{ fontSize: "2.2rem" }}>
                                {stats.totalBuku}
                            </h2>
                            <p className="mb-3 opacity-85" style={{ fontSize: "0.85rem" }}>Total Koleksi Buku</p>
                            <div className="progress bg-white bg-opacity-25 rounded-pill" style={{ height: "6px" }}>
                                <div className="progress-bar bg-white rounded-pill" style={{ width: "75%" }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* KARTU 2: TOTAL ANGGOTA */}
                <div className="col-lg-3 col-md-6">
                    <div className="stat-card premium-card card-purple rounded-4 p-4 border-0 shadow-sm position-relative overflow-hidden">
                        <div
                            className="position-absolute top-0 end-0"
                            style={{ transform: "translate(25%, -25%)", opacity: 0.1 }}
                        >
                            <Users size={140} strokeWidth={1} />
                        </div>
                        <div className="position-relative" style={{ zIndex: 2 }}>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <div className="icon-box bg-white bg-opacity-25 p-2 rounded-3">
                                    <Users size={20} />
                                </div>
                                <span className="badge bg-white bg-opacity-25 rounded-pill px-2 py-1" style={{ fontSize: "0.8rem" }}>
                                    <TrendingUp size={14} className="me-1" /> 8%
                                </span>
                            </div>
                            <h2 className="fw-bold mb-1" style={{ fontSize: "2.2rem" }}>
                                {stats.totalAnggota}
                            </h2>
                            <p className="mb-3 opacity-85" style={{ fontSize: "0.85rem" }}>Total Anggota</p>
                            <div className="progress bg-white bg-opacity-25 rounded-pill" style={{ height: "6px" }}>
                                <div className="progress-bar bg-white rounded-pill" style={{ width: "62%" }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* KARTU 3: SEDANG DIPINJAM */}
                <div className="col-lg-3 col-md-6">
                    <div className="stat-card premium-card card-pink rounded-4 p-4 border-0 shadow-sm position-relative overflow-hidden">
                        <div
                            className="position-absolute top-0 end-0"
                            style={{ transform: "translate(25%, -25%)", opacity: 0.1 }}
                        >
                            <ClipboardList size={140} strokeWidth={1} />
                        </div>
                        <div className="position-relative" style={{ zIndex: 2 }}>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <div className="icon-box bg-white bg-opacity-25 p-2 rounded-3">
                                    <ClipboardList size={20} />
                                </div>
                                <span className="badge bg-white bg-opacity-25 rounded-pill px-2 py-1" style={{ fontSize: "0.8rem" }}>
                                    <Activity size={14} className="me-1" /> Live
                                </span>
                            </div>
                            <h2 className="fw-bold mb-1" style={{ fontSize: "2.2rem" }}>
                                {stats.totalPinjam}
                            </h2>
                            <p className="mb-3 opacity-85" style={{ fontSize: "0.85rem" }}>Sedang Dipinjam</p>
                            <div className="progress bg-white bg-opacity-25 rounded-pill" style={{ height: "6px" }}>
                                <div className="progress-bar bg-white rounded-pill" style={{ width: "88%" }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* KARTU 4: TOTAL PENDAPATAN */}
                <div className="col-lg-3 col-md-6">
                    <div className="stat-card premium-card card-orange rounded-4 p-4 border-0 shadow-sm position-relative overflow-hidden">
                        <div
                            className="position-absolute top-0 end-0"
                            style={{ transform: "translate(25%, -25%)", opacity: 0.1 }}
                        >
                            <DollarSign size={140} strokeWidth={1} />
                        </div>
                        <div className="position-relative" style={{ zIndex: 2 }}>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <div className="icon-box bg-white bg-opacity-25 p-2 rounded-3">
                                    <DollarSign size={20} />
                                </div>
                                <span className="badge bg-white bg-opacity-25 rounded-pill px-2 py-1" style={{ fontSize: "0.8rem" }}>
                                    <TrendingUp size={14} className="me-1" /> 24%
                                </span>
                            </div>
                            <h2 className="fw-bold mb-1 text-truncate" style={{ fontSize: "1.8rem" }}>
                                Rp {parseInt(stats.totalDenda || 0).toLocaleString('id-ID')}
                            </h2>
                            <p className="mb-3 opacity-85" style={{ fontSize: "0.85rem" }}>Total Pendapatan</p>
                            <div className="progress bg-white bg-opacity-25 rounded-pill" style={{ height: "6px" }}>
                                <div className="progress-bar bg-white rounded-pill" style={{ width: "45%" }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===== MAIN CONTENT AREA ===== */}
            <div className="row g-4 mb-5">

                {/* ===== LEFT COLUMN ===== */}
                <div className="col-lg-8">

                    {/* PEMINJAMAN TERBARU - ULTRA MODERN */}
                    <div className="premium-card bg-white rounded-4 p-4 shadow-sm border-0 mb-4 animate__animated animate__fadeInLeft">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div className="d-flex align-items-center gap-3">
                                <div className="icon-container p-2 rounded-3 shadow-sm" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                                    <ClipboardList size={20} className="text-white" />
                                </div>
                                <div>
                                    <h5 className="mb-0 fw-bold text-dark">Peminjaman Terbaru</h5>
                                    <small className="text-muted" style={{ fontSize: "0.8rem" }}>Update real-time</small>
                                </div>
                            </div>

                            <button
                                className="btn btn-light btn-sm rounded-3 fw-semibold d-flex align-items-center gap-2 px-3 py-2 shadow-sm transition-all hover-lift"
                                onClick={() => setActiveMenu("loans")}
                                style={{ fontSize: "0.85rem", color: "#667eea", border: "1px solid #e0e7ff" }}
                            >
                                Lihat Semua
                                <ArrowUpRight size={14} />
                            </button>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-borderless align-middle premium-table mb-0">
                                <thead>
                                    <tr style={{ borderBottom: "2px solid #f1f5f9" }}>
                                        <th className="pb-3 text-muted fw-semibold small text-uppercase" style={{ letterSpacing: "0.5px" }}>Buku</th>
                                        <th className="pb-3 text-muted fw-semibold small text-uppercase" style={{ letterSpacing: "0.5px" }}>Peminjam</th>
                                        <th className="pb-3 text-muted fw-semibold small text-uppercase" style={{ letterSpacing: "0.5px" }}>Periode</th>
                                        <th className="pb-3 text-muted fw-semibold small text-uppercase text-end" style={{ letterSpacing: "0.5px" }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentLoans.length > 0 ? recentLoans.slice(0, 6).map((loan, idx) => {
                                        const style = getStatusStyle(loan.status);
                                        const StatusIcon = style.icon;

                                        return (
                                            <tr key={idx} className="hover-row transition-all" style={{ borderBottom: "1px solid #f8fafc" }}>
                                                <td className="py-3">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div className="book-icon p-2 rounded-3" style={{ background: "#f1f5f9" }}>
                                                            <Book size={18} className="text-primary" />
                                                        </div>
                                                        <div>
                                                            <div className="fw-semibold text-dark" style={{ fontSize: "0.95rem" }}>{loan.judul_buku}</div>
                                                            <small className="text-muted" style={{ fontSize: "0.75rem" }}>ID: {loan.id_peminjaman}</small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3">
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div className="avatar-circle shadow-sm fw-bold d-flex align-items-center justify-content-center"
                                                            style={{
                                                                width: '32px',
                                                                height: '32px',
                                                                fontSize: "0.8rem",
                                                                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                                                color: "white"
                                                            }}>
                                                            {getInitials(loan.nama_anggota)}
                                                        </div>
                                                        <span className="fw-medium text-dark" style={{ fontSize: "0.9rem" }}>{loan.nama_anggota}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3">
                                                    <div className="d-flex flex-column">
                                                        <span className="fw-medium text-dark" style={{ fontSize: "0.85rem" }}>{formatDate(loan.tgl_pinjam)}</span>
                                                        <span className="text-muted" style={{ fontSize: "0.75rem" }}>s/d {formatDate(loan.tgl_kembali)}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3 text-end">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1 shadow-sm"
                                                        style={{
                                                            background: style.bg,
                                                            color: style.text,
                                                            fontSize: "0.75rem",
                                                            border: `1px solid ${style.text}40`
                                                        }}
                                                    >
                                                        <StatusIcon size={14} strokeWidth={2.5} />
                                                        {style.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    }) : (
                                        <tr>
                                            <td colSpan="4" className="text-center py-5">
                                                <div className="text-muted d-flex flex-column align-items-center">
                                                    <div className="p-3 bg-light rounded-circle mb-3">
                                                        <ClipboardList size={32} className="opacity-50" />
                                                    </div>
                                                    <p className="mb-0 fw-medium">Belum ada data peminjaman</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* ===== RIGHT COLUMN ===== */}
                <div className="col-lg-4">

                    {/* ACTIVITY FEED */}

                    <div className="premium-card bg-white rounded-4 p-4 shadow-sm border-0 mb-4 animate__animated animate__fadeInRight">

                        {/* HEADER HEADER DENGAN LIVE PULSE */}
                        <div className="d-flex align-items-center justify-content-between mb-4">
                            <div className="d-flex align-items-center gap-3">
                                <div className="icon-container p-2 rounded-3 shadow-sm" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                                    <Activity size={20} className="text-white" />
                                </div>
                                <div>
                                    <h5 className="mb-0 fw-bold text-dark">Aktivitas Terkini</h5>
                                    <div className="d-flex align-items-center gap-2">
                                        {/* Titik hijau berkedip (Live Indicator) */}
                                        <span className="position-relative d-flex h-2 w-2" style={{ width: "8px", height: "8px" }}>
                                            <span className="animate-ping position-absolute h-100 w-100 rounded-circle opacity-75" style={{ background: "#10b981" }}></span>
                                            <span className="position-relative rounded-circle w-100 h-100" style={{ background: "#10b981" }}></span>
                                        </span>
                                        <small className="text-muted" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>Live updates</small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ACTIVITY LIST */}
                        <div className="activity-feed pe-2" style={{ maxHeight: '360px', overflowY: 'auto' }}>
                            {activities.map(activity => (
                                <div key={activity.id}
                                    className="activity-item d-flex gap-3 p-3 rounded-4 mb-3 position-relative overflow-hidden transition-all hover-lift"
                                    style={{
                                        background: "#f8fafc",
                                        border: "1px solid #f1f5f9"
                                    }}>

                                    {/* Aksen Garis Kiri Sesuai Status */}
                                    <div className="position-absolute top-0 start-0 h-100"
                                        style={{
                                            width: "4px",
                                            background: activity.type === 'loan' ? "linear-gradient(to bottom, #4facfe, #00f2fe)" : "linear-gradient(to bottom, #10b981, #34d399)"
                                        }}>
                                    </div>

                                    {/* Avatar User */}
                                    <div className="avatar-circle shadow-sm fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{
                                            width: '36px',
                                            height: '36px',
                                            fontSize: "0.85rem",
                                            background: `linear-gradient(135deg, hsl(${activity.id * 30 + 200}, 70%, 60%), hsl(${activity.id * 30 + 240}, 70%, 40%))`,
                                            color: "white"
                                        }}>
                                        {activity.avatar}
                                    </div>

                                    {/* Konten Teks */}
                                    <div className="flex-grow-1">
                                        <p className="mb-1" style={{ fontSize: "0.85rem", lineHeight: "1.5" }}>
                                            <strong className="text-dark">{activity.user}</strong>
                                            <span className="text-muted">
                                                {activity.type === 'loan' ? ' baru saja meminjam ' : ' telah mengembalikan '}
                                            </span>
                                            <strong style={{ color: activity.type === 'loan' ? '#0ea5e9' : '#10b981' }}>
                                                {activity.book}
                                            </strong>
                                        </p>
                                        <div className="d-flex align-items-center gap-1 mt-1">
                                            <Clock size={12} className="text-muted opacity-75" />
                                            <small className="text-muted fw-medium" style={{ fontSize: "0.7rem" }}>{activity.time}</small>
                                        </div>
                                    </div>

                                    {/* Icon Status Kanan */}
                                    <div className="flex-shrink-0 d-flex align-items-center">
                                        {activity.type === 'loan' ? (
                                            <div className="p-2 rounded-circle" style={{ background: "rgba(79, 172, 254, 0.15)" }}>
                                                <ArrowUpRight size={14} style={{ color: "#0ea5e9" }} strokeWidth={2.5} />
                                            </div>
                                        ) : (
                                            <div className="p-2 rounded-circle" style={{ background: "rgba(16, 185, 129, 0.15)" }}>
                                                <CheckCircle size={14} className="text-success" strokeWidth={2.5} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>


                    {/* ANGGOTA TERBAIK */}
                    <div className="premium-card bg-white rounded-4 p-4 shadow-sm border-0 mb-4 animate__animated animate__fadeInRight">

                        {/* HEADER */}
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div className="d-flex align-items-center gap-3">
                                <div className="icon-container p-2 rounded-3 shadow-sm" style={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
                                    <Award size={20} className="text-white" />
                                </div>
                                <div>
                                    <h5 className="mb-0 fw-bold text-dark">Top Peminjam</h5>
                                    <small className="text-muted" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>Bulan ini</small>
                                </div>
                            </div>
                        </div>

                        {/* LEADERBOARD LIST */}
                        <div className="d-flex flex-column gap-2">
                            {topPerformers.map((member, idx) => {
                                // Logika Warna Klasemen (Emas, Perak, Perunggu)
                                let medalColor = "#94a3b8"; // Default abu-abu untuk peringkat 4 dst
                                let medalBg = "transparent";
                                if (idx === 0) { medalColor = "#f59e0b"; medalBg = "#fef3c7"; } // Juara 1 (Emas)
                                else if (idx === 1) { medalColor = "#64748b"; medalBg = "#f1f5f9"; } // Juara 2 (Perak)
                                else if (idx === 2) { medalColor = "#b45309"; medalBg = "#ffedd5"; } // Juara 3 (Perunggu)

                                return (
                                    <div key={idx}
                                        className="d-flex align-items-center gap-3 p-2 rounded-3 hover-lift transition-all cursor-pointer"
                                        style={{ border: "1px solid transparent" }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                                        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>

                                        {/* ANGKA PERINGKAT (KIRI) */}
                                        <div className="fw-bold text-center" style={{ width: "24px", color: medalColor, fontSize: "0.95rem" }}>
                                            #{idx + 1}
                                        </div>

                                        {/* AVATAR DENGAN BINTANG */}
                                        <div className="position-relative flex-shrink-0">
                                            <div
                                                className="avatar-circle text-white fw-bold d-flex align-items-center justify-content-center shadow-sm"
                                                style={{
                                                    width: '38px',
                                                    height: '38px',
                                                    fontSize: "0.85rem",
                                                    background: `linear-gradient(135deg, hsl(${idx * 40 + 200}, 70%, 60%), hsl(${idx * 40 + 240}, 70%, 40%))`
                                                }}
                                            >
                                                {getInitials(member.nama)}
                                            </div>
                                            {idx < 3 && (
                                                <div className="position-absolute bottom-0 end-0 rounded-circle d-flex align-items-center justify-content-center border border-white"
                                                    style={{ width: '16px', height: '16px', background: medalColor, transform: "translate(20%, 20%)" }}>
                                                    <Star size={8} className="text-white" fill="white" />
                                                </div>
                                            )}
                                        </div>

                                        {/* NAMA & INFO */}
                                        <div className="flex-grow-1 overflow-hidden">
                                            <div className="fw-semibold text-dark text-truncate" style={{ fontSize: "0.9rem" }}>{member.nama}</div>
                                            <div className="d-flex align-items-center gap-1 mt-1">
                                                <Book size={12} className="text-muted opacity-75" />
                                                <small className="text-muted fw-medium" style={{ fontSize: "0.75rem" }}>{member.loanCount} peminjaman</small>
                                            </div>
                                        </div>

                                        {/* BADGE MVP KHUSUS JUARA 1 */}
                                        {idx === 0 && (
                                            <div className="px-2 py-1 rounded-2 fw-bold flex-shrink-0" style={{ fontSize: "0.65rem", background: medalBg, color: medalColor }}>
                                                MVP 🔥
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* TOMBOL KELOLA - LEBIH SLIM */}
                        <button
                            className="btn btn-primary w-100 mt-3 py-2 rounded-3 fw-semibold shadow-sm hover-lift transition-all d-flex align-items-center justify-content-center gap-2"
                            style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', fontSize: "0.9rem" }}
                            onClick={() => setActiveMenu("admin")}
                        >
                            <Users size={16} />
                            Kelola Anggota
                        </button>
                    </div>
                </div>
            </div>

            {/* ===== GLOBAL STYLES ===== */}
            <style>{`
                @import url('https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css');

                /* HERO BANNER EFFECTS */
                .hero-banner {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    position: relative;
                    min-height: auto;
                }

                .hero-bg-effect {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(60px);
                    opacity: 0.3;
                }

                .effect-1 {
                    width: 400px;
                    height: 400px;
                    background: #f093fb;
                    top: -100px;
                    left: -100px;
                    animation: float 8s ease-in-out infinite;
                }

                .effect-2 {
                    width: 300px;
                    height: 300px;
                    background: #4facfe;
                    bottom: -80px;
                    right: -80px;
                    animation: float 6s ease-in-out infinite reverse;
                }

                .effect-3 {
                    width: 250px;
                    height: 250px;
                    background: #fa709a;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    animation: pulse 4s ease-in-out infinite;
                }

                .hero-pattern {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
                    opacity: 0.2;
                }

                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-20px); }
                }

                @keyframes pulse {
                    0%, 100% { transform: translate(-50%, -50%) scale(1); }
                    50% { transform: translate(-50%, -50%) scale(1.1); }
                }

                @keyframes shimmer {
                    0% { background-position: -1000px 0; }
                    100% { background-position: 1000px 0; }
                }

                .animate-shimmer {
                    animation: shimmer 2s infinite;
                    background: linear-gradient(90deg, #f3f4f6 0%, #e5e7eb 50%, #f3f4f6 100%);
                    background-size: 1000px 100%;
                }

                /* GLASS EFFECTS */
                .glass-badge {
                    background: rgba(255, 255, 255, 0.15);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                }

                .glass-card {
                    background: rgba(255, 255, 255, 0.15);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                }

                .glass-mini-card {
                    background: rgba(255, 255, 255, 0.1);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.15);
                }

                .floating-animation {
                    animation: float 6s ease-in-out infinite;
                }

                /* PREMIUM CARDS */
                .premium-card {
                    transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }

                .premium-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15) !important;
                }

                .stat-card {
                    color: white;
                    transition: all 0.3s ease;
                }

                .stat-card:hover {
                    transform: translateY(-8px) scale(1.02);
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2) !important;
                }

                .card-blue {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                }

                .card-purple {
                    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                }

                .card-pink {
                    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
                }

                .card-orange {
                    background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
                }

                /* TABLE STYLES */
                .premium-table tbody tr {
                    transition: all 0.3s ease;
                }

                .hover-row:hover {
                    background: linear-gradient(90deg, rgba(102, 126, 234, 0.05) 0%, transparent 100%);
                    transform: translateX(5px);
                }

                /* BOOK CARDS */
                .popular-book-card {
                    transition: all 0.3s ease;
                    background: white;
                }

                .popular-book-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
                }

                /* AVATAR */
                .avatar-circle {
                    border-radius: 50%;
                }

                .bg-gradient-primary {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                }

                /* UTILITIES */
                .hover-lift {
                    transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }

                .hover-lift:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
                }

                .hover-bg-light:hover {
                    background-color: #f8fafc;
                }

                .cursor-pointer {
                    cursor: pointer;
                }

                .transition-all {
                    transition: all 0.3s ease;
                }

                .shadow-2xl {
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                }

                .spin {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                /* BACKGROUNDS */
                .bg-blue-50 { background-color: #eff6ff; }
                .bg-green-50 { background-color: #f0fdf4; }
                .bg-purple-50 { background-color: #faf5ff; }
                .bg-pink-50 { background-color: #fdf2f8; }
                .bg-yellow-50 { background-color: #fefce8; }

                /* SCROLL */
                .activity-feed::-webkit-scrollbar {
                    width: 6px;
                }

                .activity-feed::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 10px;
                }

                .activity-feed::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 10px;
                }

                .activity-feed::-webkit-scrollbar-thumb:hover {
                    background: #94a3b8;
                }

                /* DARK MODE */
                .dark-mode {
                    background: #1a1a2e;
                    color: white;
                }

                .dark-mode .premium-card {
                    background: #16213e !important;
                    border: 1px solid rgba(255, 255, 255, 0.1) !important;
                }

                .dark-mode .text-dark {
                    color: white !important;
                }

                .dark-mode .text-muted {
                    color: #94a3b8 !important;
                }

                /* RESPONSIVE */
                @media (max-width: 768px) {
                    .hero-banner {
                        min-height: auto;
                    }

                    .hero-title {
                        font-size: 2rem;
                    }

                    .glass-card {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default DashboardContent;