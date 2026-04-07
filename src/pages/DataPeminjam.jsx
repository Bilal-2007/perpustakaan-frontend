import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plus,
  Trash2,
  Search,
  BookOpen,
  User,
  Calendar,
  Filter,
  CheckCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  AlertCircle,
  RefreshCw,
  MoreHorizontal,
  Download,
  Upload,
  X,
  Eye,
  Edit,
  TrendingUp,
  TrendingDown,
  Award,
  Bell,
  Settings,
  ChevronDown,
  FileText,
  BarChart3,
  PieChart,
  Printer,
  Mail,
  Phone,
  MapPin,
  Star,
  Heart,
  Bookmark,
  Share2,
  Calendar as CalendarIcon,
  DollarSign,
  Package,
  Users,
  Book,
  Activity,
  Zap,
  Target,
  Grid,
  List,
  SortAsc,
  SortDesc,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Copy,
  CheckCheck,
  XCircle,
  Info,
  HelpCircle,
  Moon,
  Sun
} from "lucide-react";

const DataPeminjaman = () => {
  // ================= CORE STATE =================
  const [loans, setLoans] = useState([]);
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ================= UI STATE =================
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("dipinjam");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [viewMode, setViewMode] = useState("table"); // table, grid, compact
  const [sortBy, setSortBy] = useState("tgl_pinjam");
  const [sortOrder, setSortOrder] = useState("desc");
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // ================= MODAL STATES =================
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);

  // ================= FORM STATE =================
  const [formData, setFormData] = useState({
    id_anggota: "",
    id_buku: "",
    tgl_kembali: "",
    catatan: "",
    denda: 0
  });

  const [editFormData, setEditFormData] = useState({
    tgl_kembali: "",
    catatan: "",
    denda: 0
  });

  // ================= FILTER ADVANCED =================
  const [advancedFilter, setAdvancedFilter] = useState({
    dateFrom: "",
    dateTo: "",
    memberType: "all",
    bookCategory: "all",
    isLate: false,
    minDenda: 0,
    maxDenda: 1000000
  });

  // ================= NOTIFICATION STATE =================
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
    icon: null
  });

  // ================= BULK ACTIONS =================
  const [selectedItems, setSelectedItems] = useState([]);
  const [bulkActionMode, setBulkActionMode] = useState(false);

  // ================= ANALYTICS STATE =================
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analyticsRange, setAnalyticsRange] = useState("week"); // week, month, year

  const API_BASE = "http://localhost:3000/api";
  const token = localStorage.getItem("token");

  // ================= FETCH DATA WITH LOADING ANIMATION =================
  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [resLoans, resMembers, resBooks] = await Promise.all([
        fetch(`${API_BASE}/peminjaman`, { headers }),
        fetch(`${API_BASE}/anggota`, { headers }),
        fetch(`${API_BASE}/buku`, { headers })
      ]);

      const dataLoans = await resLoans.json();
      const dataMembers = await resMembers.json();
      const dataBooks = await resBooks.json();

      if (dataLoans.success) setLoans(dataLoans.data || []);
      if (dataMembers.success) setMembers(dataMembers.data || []);
      if (dataBooks.success) setBooks(dataBooks.data || []);

      // if (isRefresh) {
      //   showNotification("Data berhasil di-refresh!", "success", <RefreshCw size={18}/>);
      // }

    } catch (error) {
      console.error("Error fetching data:", error);
      showNotification("Gagal memuat data dari server", "danger", <XCircle size={18} />);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();

    // Auto refresh every 30 seconds
    const interval = setInterval(() => {
      fetchData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchData]);

  // ================= NOTIFICATION SYSTEM =================
  const showNotification = (message, type = "success", icon = null) => {
    setNotification({ show: true, message, type, icon });
    setTimeout(() => setNotification({ show: false, message: "", type: "", icon: null }), 4000);
  };

  // ================= FORM HANDLERS =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.id_anggota || !formData.id_buku || !formData.tgl_kembali) {
      return showNotification("Harap lengkapi semua field yang wajib!", "danger", <AlertCircle size={18} />);
    }

    // Validasi tanggal
    const selectedDate = new Date(formData.tgl_kembali);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return showNotification("Tanggal kembali tidak boleh di masa lalu!", "danger", <Calendar size={18} />);
    }

    try {
      const response = await fetch(`${API_BASE}/peminjaman`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        showNotification("✨ Transaksi peminjaman berhasil dibuat!", "success", <CheckCircle size={18} />);
        setShowModal(false);
        setFormData({ id_anggota: "", id_buku: "", tgl_kembali: "", catatan: "", denda: 0 });
        fetchData();

        // Play success sound (optional)
        playSuccessSound();
      } else {
        showNotification(result.message || "Gagal menyimpan transaksi.", "danger", <XCircle size={18} />);
      }
    } catch (error) {
      showNotification("Error koneksi ke server.", "danger", <AlertCircle size={18} />);
    }
  };

  // ================= DIRECT RETURN WITH ANIMATION =================
  const handleDirectReturn = async (loan) => {
    if (!window.confirm(`🎯 Konfirmasi pengembalian buku:\n\n"${loan.judul_buku}"\n\nOleh: ${loan.nama_anggota}\n\nLanjutkan?`)) return;

    // Optimistic UI Update
    setLoans(prevLoans => prevLoans.map(item =>
      item.id_peminjaman === loan.id_peminjaman
        ? { ...item, status: 'dikembalikan', tgl_dikembalikan: new Date().toISOString() }
        : item
    ));

    showNotification(`📚 Buku "${loan.judul_buku}" berhasil dikembalikan!`, "success", <CheckCheck size={18} />);

    try {
      const response = await fetch(`${API_BASE}/peminjaman/${loan.id_peminjaman}/kembali`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Server error");
      }

    } catch (error) {
      console.log("Background sync error:", error);
    }

    setTimeout(() => {
      fetchData(true);
    }, 1500);
  };

  // ================= UPDATE/EDIT HANDLER =================
  const handleEdit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_BASE}/peminjaman/${selectedLoan.id_peminjaman}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editFormData),
      });

      const result = await response.json();

      if (result.success) {
        showNotification("📝 Data berhasil diperbarui!", "success", <CheckCircle size={18} />);
        setShowEditModal(false);
        fetchData();
      } else {
        showNotification(result.message || "Gagal update.", "danger", <XCircle size={18} />);
      }
    } catch (error) {
      showNotification("Error koneksi server.", "danger", <AlertCircle size={18} />);
    }
  };

  // ================= DELETE HANDLER =================
  const handleDelete = async (id) => {
    if (!window.confirm("⚠️ PERHATIAN!\n\nHapus riwayat peminjaman ini?\nData yang dihapus tidak dapat dikembalikan.\n\nLanjutkan?")) return;

    try {
      const response = await fetch(`${API_BASE}/peminjaman/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        showNotification("🗑️ Data berhasil dihapus.", "success", <Trash2 size={18} />);
        fetchData();
      } else {
        showNotification("Gagal menghapus data.", "danger", <XCircle size={18} />);
      }
    } catch (error) {
      showNotification("Error koneksi server.", "danger", <AlertCircle size={18} />);
    }
  };

  // ================= BULK DELETE =================
  const handleBulkDelete = async () => {
    if (selectedItems.length === 0) return;

    if (!window.confirm(`Hapus ${selectedItems.length} item yang dipilih?`)) return;

    try {
      await Promise.all(
        selectedItems.map(id =>
          fetch(`${API_BASE}/peminjaman/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
          })
        )
      );

      showNotification(`${selectedItems.length} item berhasil dihapus!`, "success", <CheckCircle size={18} />);
      setSelectedItems([]);
      setBulkActionMode(false);
      fetchData();
    } catch (error) {
      showNotification("Gagal menghapus beberapa item.", "danger", <XCircle size={18} />);
    }
  };

  // ================= EXPORT FUNCTIONS =================
  const exportToCSV = () => {
    const headers = ["ID", "Anggota", "Buku", "Tgl Pinjam", "Tgl Kembali", "Status"];
    const csvData = filteredAndSortedLoans.map(loan => [
      loan.id_peminjaman,
      loan.nama_anggota,
      loan.judul_buku,
      new Date(loan.tgl_pinjam).toLocaleDateString('id-ID'),
      new Date(loan.tgl_tenggat || loan.tgl_kembali).toLocaleDateString('id-ID'),
      loan.status
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `peminjaman_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    showNotification("📊 Data berhasil di-export ke CSV!", "success", <Download size={18} />);
  };

  const exportToPDF = () => {
    window.print();
    showNotification("🖨️ Membuka dialog print...", "info", <Printer size={18} />);
  };

  // ================= SORTING =================
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  // ================= FILTERING & SORTING LOGIC =================
  const filteredAndSortedLoans = useMemo(() => {
    let result = [...loans];

    // Text Search
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      result = result.filter(item =>
        (item.nama_anggota && item.nama_anggota.toLowerCase().includes(s)) ||
        (item.judul_buku && item.judul_buku.toLowerCase().includes(s)) ||
        (item.id_peminjaman && item.id_peminjaman.toString().includes(s))
      );
    }

    // Status Filter
    if (filterStatus !== 'all') {
      result = result.filter(item => item.status === filterStatus);
    }

    // Advanced Filters
    if (advancedFilter.dateFrom) {
      result = result.filter(item => new Date(item.tgl_pinjam) >= new Date(advancedFilter.dateFrom));
    }

    if (advancedFilter.dateTo) {
      result = result.filter(item => new Date(item.tgl_pinjam) <= new Date(advancedFilter.dateTo));
    }

    if (advancedFilter.isLate) {
      result = result.filter(item =>
        item.status === 'dipinjam' &&
        new Date(item.tgl_tenggat || item.tgl_kembali) < new Date()
      );
    }

    result.sort((a, b) => {
      let aVal, bVal;

      switch (sortBy) {
        case 'tgl_pinjam':
          aVal = new Date(a.tgl_pinjam);
          bVal = new Date(b.tgl_pinjam);
          break;
        case 'nama_anggota':
          aVal = (a.nama_anggota || "").toLowerCase();
          bVal = (b.nama_anggota || "").toLowerCase();
          break;
        case 'judul_buku':
          aVal = (a.judul_buku || "").toLowerCase();
          bVal = (b.judul_buku || "").toLowerCase();
          break;
        default:
          aVal = a[sortBy];
          bVal = b[sortBy];
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [loans, searchTerm, filterStatus, advancedFilter, sortBy, sortOrder]);

  // ================= PAGINATION =================
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAndSortedLoans.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredAndSortedLoans.length / itemsPerPage);

  // ================= STATISTICS =================
  const stats = useMemo(() => {
    const dipinjam = loans.filter(l => l.status === 'dipinjam');
    const selesai = loans.filter(l => l.status === 'dikembalikan');
    const telat = loans.filter(l =>
      l.status === 'dipinjam' &&
      new Date(l.tgl_tenggat || l.tgl_kembali) < new Date()
    );

    const totalDenda = loans.reduce((sum, l) => sum + (parseFloat(l.denda) || 0), 0);

    // This week
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const thisWeek = loans.filter(l => new Date(l.tgl_pinjam) >= weekAgo);

    // This month
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    const thisMonth = loans.filter(l => new Date(l.tgl_pinjam) >= monthAgo);

    return {
      dipinjam: dipinjam.length,
      selesai: selesai.length,
      telat: telat.length,
      total: loans.length,
      totalDenda,
      thisWeek: thisWeek.length,
      thisMonth: thisMonth.length,
      avgPerDay: (loans.length / 30).toFixed(1)
    };
  }, [loans]);

  // ================= HELPER FUNCTIONS =================
  const playSuccessSound = () => {
    // Simple beep using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      console.log("Audio not supported");
    }
  };

  const getStatusColor = (status) => {
    return status === 'dipinjam'
      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white'
      : 'bg-gradient-to-r from-emerald-400 to-green-500 text-white';
  };

  const isLateCheck = (loan) => {
    return loan.status === 'dipinjam' && new Date(loan.tgl_tenggat || loan.tgl_kembali) < new Date();
  };

  const getDaysRemaining = (loan) => {
    const targetDate = new Date(loan.tgl_tenggat || loan.tgl_kembali);
    const today = new Date();
    const diffTime = targetDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // ================= RENDER =================
  return (
    <div className={`min-vh-100 ${darkMode ? 'bg-slate-900 text-white' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50'} transition-all duration-300`}>

      {/* ===== NOTIFICATION TOAST ===== */}
      {notification.show && (
        <div
          className={`toast show position-fixed top-0 start-50 translate-middle-x mt-4 border-0 shadow-2xl rounded-4 py-3 px-4 animate__animated animate__fadeInDown`}
          style={{
            zIndex: 9999,
            minWidth: '320px',
            background: notification.type === 'success'
              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
              : notification.type === 'danger'
                ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            color: 'white'
          }}
        >
          <div className="d-flex align-items-center gap-3">
            <div className="bg-white bg-opacity-20 p-2 rounded-3">
              {notification.icon || <CheckCircle size={20} />}
            </div>
            <div className="flex-grow-1">
              <span className="fw-bold">{notification.message}</span>
            </div>
            <button
              onClick={() => setNotification({ ...notification, show: false })}
              className="btn btn-sm text-white p-0 opacity-75 hover-opacity-100"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <div className="container-fluid p-4">

        {/* ===== HEADER WITH GRADIENT ===== */}
        <div className="row mb-5 align-items-center">
          <div className="col-lg-6 mb-3 mb-lg-0">
            <div className="d-flex align-items-center gap-3 mb-2">
              <div className="p-3 bg-white rounded-4 shadow-sm">
                <BookOpen size={32} className="text-indigo-600" />
              </div>
              <div>
                <h1 className={`h2 fw-bold mb-1 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                  🎯 Sirkulasi Peminjaman Pro
                </h1>
                <p className={`mb-0 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  Kelola peminjaman dengan efisien dan modern
                </p>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="d-flex gap-2 justify-content-lg-end flex-wrap">
              <button
                onClick={() => fetchData(true)}
                disabled={refreshing}
                className="btn btn-light rounded-3 px-4 shadow-sm hover-shadow-lg transition-all d-flex align-items-center gap-2"
              >
                <RefreshCw size={18} className={refreshing ? 'spin' : ''} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>

              <button
                onClick={() => setShowExportModal(true)}
                className="btn btn-outline-primary rounded-3 px-4 shadow-sm hover-shadow-lg transition-all d-flex align-items-center gap-2"
              >
                <Download size={18} /> Export
              </button>

              <button
                onClick={() => setShowAnalytics(!showAnalytics)}
                className="btn btn-outline-success rounded-3 px-4 shadow-sm hover-shadow-lg transition-all d-flex align-items-center gap-2"
              >
                <BarChart3 size={18} /> Analytics
              </button>

              <button
                onClick={() => setShowModal(true)}
                className="btn rounded-3 px-4 shadow-lg hover-shadow-xl transition-all d-flex align-items-center gap-2 text-white"
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
              >
                <Plus size={18} /> Transaksi Baru
              </button>

              <button
                onClick={() => setDarkMode(!darkMode)}
                className="btn btn-light rounded-3 px-3 shadow-sm"
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </div>
        </div>

        {/* ===== ANALYTICS PANEL (Collapsible) ===== */}
        {showAnalytics && (
          <div className="row g-4 mb-4 animate__animated animate__fadeIn">
            <div className="col-12">
              <div className={`card border-0 shadow-lg rounded-4 overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                      <Activity size={20} className="text-primary" />
                      Analytics Dashboard
                    </h5>
                    <button onClick={() => setShowAnalytics(false)} className="btn btn-sm btn-light rounded-3">
                      <X size={16} />
                    </button>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-3">
                      <div className="p-3 bg-blue-50 rounded-3">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <small className="text-muted fw-bold">Minggu Ini</small>
                            <h3 className="h4 fw-bold text-blue-600 mb-0">{stats.thisWeek}</h3>
                          </div>
                          <TrendingUp size={24} className="text-blue-600" />
                        </div>
                      </div>
                    </div>

                    <div className="col-md-3">
                      <div className="p-3 bg-purple-50 rounded-3">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <small className="text-muted fw-bold">Bulan Ini</small>
                            <h3 className="h4 fw-bold text-purple-600 mb-0">{stats.thisMonth}</h3>
                          </div>
                          <CalendarIcon size={24} className="text-purple-600" />
                        </div>
                      </div>
                    </div>

                    <div className="col-md-3">
                      <div className="p-3 bg-green-50 rounded-3">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <small className="text-muted fw-bold">Rata-rata/Hari</small>
                            <h3 className="h4 fw-bold text-green-600 mb-0">{stats.avgPerDay}</h3>
                          </div>
                          <Target size={24} className="text-green-600" />
                        </div>
                      </div>
                    </div>

                    <div className="col-md-3">
                      <div className="p-3 bg-amber-50 rounded-3">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <small className="text-muted fw-bold">Total Denda</small>
                            <h3 className="h4 fw-bold text-amber-600 mb-0">Rp {stats.totalDenda.toLocaleString('id-ID')}</h3>
                          </div>
                          <DollarSign size={24} className="text-amber-600" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== STATISTICS CARDS ===== */}
        <div className="row g-4 mb-5">
          <div className="col-lg-3 col-md-6">
            <div className={`card border-0 shadow-lg rounded-4 h-100 overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="card-body p-4 position-relative">
                <div className="position-absolute top-0 end-0 opacity-10">
                  <Clock size={120} className="text-indigo-600" />
                </div>
                <div className="position-relative z-1">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <p className="text-secondary small fw-bold text-uppercase mb-1" style={{ letterSpacing: '1px' }}>
                        Sedang Dipinjam
                      </p>
                      <h2 className="display-5 fw-bold mb-0" style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}>
                        {stats.dipinjam}
                      </h2>
                    </div>
                  </div>
                  <div className="progress rounded-pill" style={{ height: '6px' }}>
                    <div
                      className="progress-bar rounded-pill"
                      style={{
                        width: `${(stats.dipinjam / stats.total * 100)}%`,
                        background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)'
                      }}
                    />
                  </div>
                  <p className="text-muted small mt-2 mb-0">
                    {((stats.dipinjam / stats.total) * 100).toFixed(1)}% dari total
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-3 col-md-6">
            <div className={`card border-0 shadow-lg rounded-4 h-100 overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="card-body p-4 position-relative">
                <div className="position-absolute top-0 end-0 opacity-10">
                  <CheckCircle size={120} className="text-emerald-600" />
                </div>
                <div className="position-relative z-1">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <p className="text-secondary small fw-bold text-uppercase mb-1" style={{ letterSpacing: '1px' }}>
                        Selesai Dikembalikan
                      </p>
                      <h2 className="display-5 fw-bold mb-0" style={{
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}>
                        {stats.selesai}
                      </h2>
                    </div>
                  </div>
                  <div className="progress rounded-pill" style={{ height: '6px' }}>
                    <div
                      className="progress-bar rounded-pill"
                      style={{
                        width: `${(stats.selesai / stats.total * 100)}%`,
                        background: 'linear-gradient(90deg, #10b981 0%, #059669 100%)'
                      }}
                    />
                  </div>
                  <p className="text-muted small mt-2 mb-0">
                    {((stats.selesai / stats.total) * 100).toFixed(1)}% dari total
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-3 col-md-6">
            <div className={`card border-0 shadow-lg rounded-4 h-100 overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="card-body p-4 position-relative">
                <div className="position-absolute top-0 end-0 opacity-10">
                  <AlertCircle size={120} className="text-rose-600" />
                </div>
                <div className="position-relative z-1">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <p className="text-secondary small fw-bold text-uppercase mb-1" style={{ letterSpacing: '1px' }}>
                        Terlambat 🚨
                      </p>
                      <h2 className="display-5 fw-bold mb-0" style={{
                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}>
                        {stats.telat}
                      </h2>
                    </div>
                  </div>
                  <div className="progress rounded-pill" style={{ height: '6px' }}>
                    <div
                      className="progress-bar rounded-pill bg-danger"
                      style={{ width: `${stats.telat > 0 ? 100 : 0}%` }}
                    />
                  </div>
                  <p className="text-danger small mt-2 mb-0 fw-bold">
                    {stats.telat > 0 ? '⚠️ Memerlukan tindakan segera!' : '✅ Semua tepat waktu'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-3 col-md-6">
            <div className={`card border-0 shadow-lg rounded-4 h-100 overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="card-body p-4 position-relative">
                <div className="position-absolute top-0 end-0 opacity-10">
                  <Package size={120} className="text-blue-600" />
                </div>
                <div className="position-relative z-1">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <p className="text-secondary small fw-bold text-uppercase mb-1" style={{ letterSpacing: '1px' }}>
                        Total Transaksi
                      </p>
                      <h2 className="display-5 fw-bold mb-0" style={{
                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}>
                        {stats.total}
                      </h2>
                    </div>
                  </div>
                  <div className="d-flex gap-2 mt-3">
                    <span
                      className="badge rounded-pill px-3 py-2 fw-semibold"
                      style={{
                        background: "linear-gradient(135deg, #60a5fa, #3b82f6)",
                        color: "#fff",
                        boxShadow: "0 4px 12px rgba(59,130,246,0.4)",
                        fontSize: "0.85rem",
                      }}
                    >
                      📊 All Time
                    </span>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== MAIN CONTENT CARD ===== */}
        <div className={`card border-0 shadow-xl rounded-4 overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>

          {/* ===== TOOLBAR ===== */}
          <div className={`p-4 border-bottom ${darkMode ? 'border-slate-700' : ''}`}>
            <div className="row g-3 align-items-center">

              {/* Status Tabs */}
              <div className="col-lg-5">
                {/* Container dibuat seperti kapsul dengan background sedikit transparan */}
                <div className="d-flex p-1 bg-white rounded-pill shadow-sm border position-relative" style={{ backdropFilter: 'blur(10px)' }}>
                  {[
                    {
                      key: 'dipinjam', label: 'Dipinjam', icon: <Clock size={18} />,
                      color: '#f59e0b', gradient: 'linear-gradient(135deg, #fcd34d 0%, #f59e0b 100%)', shadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                    },

                    {
                      key: 'dikembalikan', label: 'Selesai', icon: <CheckCircle size={18} />,
                      color: '#10b981', gradient: 'linear-gradient(135deg, #34d399 0%, #059669 100%)', shadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                    },

                    {
                      key: 'all', label: 'Semua', icon: <Grid size={18} />,
                      color: '#64748b', gradient: 'linear-gradient(135deg, #94a3b8 0%, #475569 100%)', shadow: '0 4px 12px rgba(100, 116, 139, 0.3)'
                    }
                  ].map((tab) => {
                    const isActive = filterStatus === tab.key;

                    return (
                      <button
                        key={tab.key}
                        onClick={() => { setFilterStatus(tab.key); setCurrentPage(1); }}
                        className="btn flex-grow-1 rounded-pill fw-bold d-flex align-items-center justify-content-center gap-2 position-relative overflow-hidden"
                        style={{
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          border: 'none',
                          padding: '10px 16px',
                          fontSize: '0.9rem',
                          // Logika Warna Active vs Inactive
                          background: isActive ? tab.gradient : 'transparent',
                          color: isActive ? 'white' : '#64748b', // Text abu-abu kalau tidak aktif
                          boxShadow: isActive ? tab.shadow : 'none',
                          transform: isActive ? 'translateY(-1px)' : 'none', // Efek naik sedikit saat aktif
                        }}
                      >
                        {/* Ikon */}
                        <span style={{ transition: 'transform 0.3s', transform: isActive ? 'scale(1.1)' : 'scale(1)' }}>
                          {tab.icon}
                        </span>

                        {tab.label}

                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Search */}
              <div className="col-lg-4">
                <div className="position-relative">
                  <Search size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                  <input
                    type="text"
                    className={`form-control ps-5 rounded-3 border-0 shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-light'}`}
                    placeholder="🔍 Cari peminjam, buku, atau ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* View Mode & Bulk Actions */}
              <div className="col-lg-3">
                <div className="d-flex gap-2 justify-content-end">
                  <div className="btn-group shadow-sm rounded-3">
                    <button
                      onClick={() => setViewMode('table')}
                      className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-light'}`}
                      title="Table View"
                    >
                      <List size={16} />
                    </button>
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-light'}`}
                      title="Grid View"
                    >
                      <Grid size={16} />
                    </button>
                  </div>

                  <button
                    onClick={() => setBulkActionMode(!bulkActionMode)}
                    className={`btn btn-sm shadow-sm rounded-3 ${bulkActionMode ? 'btn-warning' : 'btn-light'}`}
                  >
                    <CheckCheck size={16} /> Bulk
                  </button>
                </div>
              </div>
            </div>

            {/* Bulk Actions Bar */}
            {bulkActionMode && (
              <div className="mt-3 p-3 bg-warning bg-opacity-10 rounded-3 border border-warning animate__animated animate__fadeIn">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-bold text-warning">
                    ✓ {selectedItems.length} item dipilih
                  </span>
                  <div className="d-flex gap-2">
                    <button
                      onClick={handleBulkDelete}
                      disabled={selectedItems.length === 0}
                      className="btn btn-sm btn-danger rounded-3"
                    >
                      <Trash2 size={16} /> Hapus Pilihan
                    </button>
                    <button
                      onClick={() => { setSelectedItems([]); setBulkActionMode(false); }}
                      className="btn btn-sm btn-light rounded-3"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ===== TABLE VIEW ===== */}
          {viewMode === 'table' && (
            <div className="table-responsive">
              <table className="table align-middle mb-0 table-hover">
                <thead className={`${darkMode ? 'bg-slate-700 text-slate-300' : 'bg-light text-secondary'} text-uppercase small`} style={{ letterSpacing: '1px' }}>
                  <tr>
                    {bulkActionMode && (
                      <th className="px-4 py-3 border-0">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={selectedItems.length === currentItems.length && currentItems.length > 0}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedItems(currentItems.map(item => item.id_peminjaman));
                            } else {
                              setSelectedItems([]);
                            }
                          }}
                        />
                      </th>
                    )}
                    <th className="px-4 py-3 border-0 cursor-pointer" onClick={() => handleSort('nama_anggota')}>
                      <div className="d-flex align-items-center gap-2">
                        Anggota
                        {sortBy === 'nama_anggota' && (sortOrder === 'asc' ? <SortAsc size={14} /> : <SortDesc size={14} />)}
                      </div>
                    </th>
                    <th className="py-3 border-0 cursor-pointer" onClick={() => handleSort('judul_buku')}>
                      <div className="d-flex align-items-center gap-2">
                        Buku
                        {sortBy === 'judul_buku' && (sortOrder === 'asc' ? <SortAsc size={14} /> : <SortDesc size={14} />)}
                      </div>
                    </th>
                    <th className="py-3 border-0 cursor-pointer" onClick={() => handleSort('tgl_pinjam')}>
                      <div className="d-flex align-items-center gap-2">
                        Tanggal
                        {sortBy === 'tgl_pinjam' && (sortOrder === 'asc' ? <SortAsc size={14} /> : <SortDesc size={14} />)}
                      </div>
                    </th>
                    <th className="py-3 border-0">Status</th>
                    <th className="px-4 py-3 border-0 text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={bulkActionMode ? "6" : "5"} className="text-center py-5">
                        <div className="d-flex flex-column align-items-center gap-3">
                          <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                          <p className="text-muted mb-0">Memuat data...</p>
                        </div>
                      </td>
                    </tr>
                  ) : currentItems.length === 0 ? (
                    <tr>
                      <td colSpan={bulkActionMode ? "6" : "5"} className="text-center py-5">
                        <div className="d-flex flex-column align-items-center gap-3">
                          <div className="p-4 bg-light rounded-circle">
                            <BookOpen size={48} className="text-muted opacity-50" />
                          </div>
                          <div>
                            <h5 className="fw-bold mb-1">Tidak ada data ditemukan</h5>
                            <p className="text-muted mb-0">Coba ubah filter atau kata kunci pencarian</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentItems.map((item) => {
                      const isLate = isLateCheck(item);
                      const daysRemaining = getDaysRemaining(item);

                      return (
                        <tr
                          key={item.id_peminjaman}
                          className={`${isLate ? 'bg-red-50 border-start border-danger border-3' : ''} transition-all hover-bg-slate-50`}
                        >
                          {bulkActionMode && (
                            <td className="px-4">
                              <input
                                type="checkbox"
                                className="form-check-input"
                                checked={selectedItems.includes(item.id_peminjaman)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedItems([...selectedItems, item.id_peminjaman]);
                                  } else {
                                    setSelectedItems(selectedItems.filter(id => id !== item.id_peminjaman));
                                  }
                                }}
                              />
                            </td>
                          )}
                          <td className="px-4">
                            <div className="d-flex align-items-center gap-3">
                              {/* Avatar dengan Badge Terlambat */}
                              <div className="position-relative" style={{ width: "40px", height: "40px" }}>
                                <div
                                  className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white shadow-sm w-100 h-100"
                                  style={{
                                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                    fontSize: "1.2rem"
                                  }}
                                >
                                  {item.nama_anggota ? item.nama_anggota.charAt(0).toUpperCase() : "U"}
                                </div>

                                {/* Badge merah (!) yang disempurnakan */}
                                {isLate && (
                                  <div
                                    className="position-absolute bg-danger rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                                    style={{
                                      top: "-2px",
                                      right: "-2px",
                                      width: "18px",
                                      height: "18px",
                                      border: "2px solid white"
                                    }}
                                    title="Terlambat"
                                  >
                                    <span className="text-white fw-bold" style={{ fontSize: "11px" }}>!</span>
                                  </div>
                                )}
                              </div>
                              <div>
                                <div className={`fw-bold ${darkMode ? 'text-white' : 'text-dark'}`}>
                                  {item.nama_anggota || "Tanpa Nama"}
                                </div>
                                <small className="text-muted d-flex align-items-center gap-1">
                                  <Bookmark size={12} /> ID: {item.id_anggota}
                                </small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div>
                              <div className={`fw-semibold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                {item.judul_buku || "Buku Dihapus"}
                              </div>
                              {isLate && (
                                <small className="text-danger fw-bold d-flex align-items-center gap-1">
                                  <AlertCircle size={12} />
                                  Lewat {Math.abs(daysRemaining)} hari
                                </small>
                              )}
                              {!isLate && item.status === 'dipinjam' && daysRemaining <= 3 && (
                                <small className="text-warning fw-bold d-flex align-items-center gap-1">
                                  <Clock size={12} />
                                  {daysRemaining} hari lagi
                                </small>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="d-flex flex-column small">
                              <span className={`${darkMode ? 'text-slate-400' : 'text-muted'}`}>
                                Pinjam: <span className={`fw-medium ${darkMode ? 'text-white' : 'text-dark'}`}>
                                  {new Date(item.tgl_pinjam).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric'
                                  })}
                                </span>
                              </span>
                              <span className={`${isLate ? 'text-danger fw-bold' : darkMode ? 'text-slate-400' : 'text-muted'}`}>
                                Kembali: {new Date(item.tgl_tenggat || item.tgl_kembali).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`badge rounded-pill px-3 py-2 fw-bold shadow-sm ${item.status === 'dipinjam'
                                ? 'text-white'
                                : 'text-white'
                                }`}
                              style={{
                                background: item.status === 'dipinjam'
                                  ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                                  : 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                              }}
                            >
                              {item.status === 'dipinjam' ? '📚 Dipinjam' : '✅ Selesai'}
                            </span>
                          </td>
                          <td className="px-4 text-end">
                            <div className="d-flex justify-content-end gap-2">

                              <button
                                onClick={() => {
                                  setSelectedLoan(item);
                                  setShowDetailModal(true);
                                }}
                                className="btn btn-sm btn-light rounded-3 p-2 shadow-sm hover-shadow-lg transition-all"
                                title="Lihat Detail"
                              >
                                <Eye size={16} />
                              </button>

                              {item.status === 'dipinjam' && (
                                <>
                                  <button
                                    onClick={() => {
                                      setSelectedLoan(item);
                                      setEditFormData({
                                        tgl_kembali: item.tgl_tenggat || item.tgl_kembali,
                                        catatan: item.catatan || "",
                                        denda: item.denda || 0
                                      });
                                      setShowEditModal(true);
                                    }}
                                    className="btn btn-sm btn-info text-white rounded-3 p-2 shadow-sm hover-shadow-lg transition-all"
                                    title="Edit"
                                  >
                                    <Edit size={16} />
                                  </button>

                                </>
                              )}

                              <button
                                onClick={() => handleDelete(item.id_peminjaman)}
                                className="btn btn-sm btn-light text-danger rounded-3 p-2 shadow-sm hover-shadow-lg transition-all"
                                title="Hapus Data"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* ===== GRID VIEW ===== */}
          {viewMode === 'grid' && (
            <div className="p-4">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-muted mt-3">Memuat data...</p>
                </div>
              ) : currentItems.length === 0 ? (
                <div className="text-center py-5">
                  <BookOpen size={48} className="text-muted mb-3" />
                  <h5 className="fw-bold">Tidak ada data</h5>
                </div>
              ) : (
                <div className="row g-4">
                  {currentItems.map(item => {
                    const isLate = isLateCheck(item);
                    const daysRemaining = getDaysRemaining(item);

                    return (
                      <div key={item.id_peminjaman} className="col-lg-4 col-md-6">
                        <div className={`card border-0 shadow-lg rounded-4 h-100 overflow-hidden ${isLate ? 'border-danger border-3' : ''} ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
                          <div className="card-body p-4">
                            {/* Header */}
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <div className="p-3 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-3 shadow">
                                <BookOpen size={24} color="white" />
                              </div>
                              <span
                                className="badge rounded-pill px-3 py-2 fw-bold"
                                style={{
                                  background: item.status === 'dipinjam'
                                    ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                                    : 'linear-gradient(135deg, #10b981, #059669)',
                                  color: 'white'
                                }}
                              >
                                {item.status === 'dipinjam' ? 'Dipinjam' : 'Selesai'}
                              </span>
                            </div>

                            {/* Book Info */}
                            <h5 className={`fw-bold mb-2 ${darkMode ? 'text-white' : 'text-dark'}`}>
                              {item.judul_buku || "Buku Dihapus"}
                            </h5>

                            {/* Member Info */}
                            <div className="d-flex align-items-center gap-2 mb-3 text-muted">
                              <User size={16} />
                              <span className="small">{item.nama_anggota || "Tanpa Nama"}</span>
                            </div>

                            {/* Dates */}
                            <div className="d-flex flex-column gap-2 mb-3">
                              <div className="d-flex justify-content-between text-sm">
                                <span className="text-muted">Pinjam:</span>
                                <span className={`fw-medium ${darkMode ? 'text-white' : 'text-dark'}`}>
                                  {new Date(item.tgl_pinjam).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                </span>
                              </div>
                              <div className="d-flex justify-content-between text-sm">
                                <span className="text-muted">Kembali:</span>
                                <span className={`fw-medium ${isLate ? 'text-danger' : darkMode ? 'text-white' : 'text-dark'}`}>
                                  {new Date(item.tgl_tenggat || item.tgl_kembali).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                </span>
                              </div>
                            </div>

                            {/* Warning */}
                            {isLate && (
                              <div className="alert alert-danger py-2 px-3 mb-3 d-flex align-items-center gap-2">
                                <AlertCircle size={16} />
                                <small className="fw-bold mb-0">Terlambat {Math.abs(daysRemaining)} hari!</small>
                              </div>
                            )}

                            {/* Actions */}
                            <div className="d-flex gap-2">
                              {item.status === 'dipinjam' && (
                                <button
                                  onClick={() => handleDirectReturn(item)}
                                  className="btn btn-sm btn-success flex-grow-1 rounded-3 fw-bold"
                                >
                                  <CheckCircle size={16} /> Selesai
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  setSelectedLoan(item);
                                  setShowDetailModal(true);
                                }}
                                className="btn btn-sm btn-light rounded-3"
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(item.id_peminjaman)}
                                className="btn btn-sm btn-light text-danger rounded-3"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ===== PAGINATION FOOTER ===== */}
          <div className={`p-4 border-top ${darkMode ? 'border-slate-700' : ''}`}>
            <div className="row align-items-center">
              <div className="col-md-4">
                <div className="d-flex align-items-center gap-2">
                  <span className="text-muted small">Tampilkan:</span>
                  <select
                    className={`form-select form-select-sm w-auto ${darkMode ? 'bg-slate-700 text-white border-slate-600' : ''}`}
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    <option value="5">5</option>
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                  <span className="text-muted small">
                    dari {filteredAndSortedLoans.length} data
                  </span>
                </div>
              </div>

              <div className="col-md-4 text-center my-3 my-md-0">
                <span className={`${darkMode ? 'text-slate-300' : 'text-muted'} small fw-medium`}>
                  Halaman {currentPage} dari {totalPages || 1}
                </span>
              </div>

              <div className="col-md-4">
                <div className="d-flex justify-content-md-end gap-2">
                  <button
                    className="btn btn-light rounded-3 shadow-sm"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    className="btn btn-light rounded-3 shadow-sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {/* Page Numbers */}
                  {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = idx + 1;
                    } else if (currentPage <= 3) {
                      pageNum = idx + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + idx;
                    } else {
                      pageNum = currentPage - 2 + idx;
                    }

                    return (
                      <button
                        key={pageNum}
                        className={`btn rounded-3 shadow-sm ${currentPage === pageNum ? 'btn-primary' : 'btn-light'}`}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    className="btn btn-light rounded-3 shadow-sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight size={16} />
                  </button>
                  <button
                    className="btn btn-light rounded-3 shadow-sm"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ===== MODAL: ADD NEW TRANSACTION ===== */}
      {showModal && (
        <div className="modal d-block animate__animated animate__fadeIn" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className={`modal-content rounded-4 border-0 shadow-2xl ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="modal-header border-0 p-4 pb-0">
                <div>
                  <h5 className={`fw-bold mb-1 ${darkMode ? 'text-white' : 'text-dark'}`}>
                    ✨ Buat Transaksi Peminjaman Baru
                  </h5>
                  <p className="text-muted small mb-0">Lengkapi form di bawah untuk mencatat peminjaman</p>
                </div>
                <button onClick={() => setShowModal(false)} className="btn-close"></button>
              </div>
              <div className="modal-body p-4">
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted text-uppercase" style={{ letterSpacing: '1px' }}>
                        <User size={14} className="me-1" /> Pilih Anggota *
                      </label>
                      <select
                        className={`form-select py-2 rounded-3 border-0 shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-light'}`}
                        value={formData.id_anggota}
                        onChange={(e) => setFormData({ ...formData, id_anggota: e.target.value })}
                        required
                      >
                        <option value="">-- Pilih Anggota --</option>
                        {members.map(m => (
                          <option key={m.id_anggota} value={m.id_anggota}>
                            {m.nama_anggota || m.nama} (ID: {m.id_anggota})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted text-uppercase" style={{ letterSpacing: '1px' }}>
                        <BookOpen size={14} className="me-1" /> Pilih Buku *
                      </label>
                      <select
                        className={`form-select py-2 rounded-3 border-0 shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-light'}`}
                        value={formData.id_buku}
                        onChange={(e) => setFormData({ ...formData, id_buku: e.target.value })}
                        required
                      >
                        <option value="">-- Pilih Buku --</option>
                        {books.map(b => (
                          <option
                            key={b.id_buku}
                            value={b.id_buku}
                            disabled={b.stok <= 0}
                            className={b.stok <= 0 ? "text-danger" : ""}
                          >
                            {b.judul} {b.stok <= 0 ? '(Habis)' : `(Stok: ${b.stok})`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted text-uppercase" style={{ letterSpacing: '1px' }}>
                        <Calendar size={14} className="me-1" /> Tanggal Kembali *
                      </label>
                      <input
                        type="date"
                        className={`form-control py-2 rounded-3 border-0 shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-light'}`}
                        value={formData.tgl_kembali}
                        onChange={(e) => setFormData({ ...formData, tgl_kembali: e.target.value })}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>


                    <div className="col-12">
                      <label className="form-label small fw-bold text-muted text-uppercase" style={{ letterSpacing: '1px' }}>
                        <FileText size={14} className="me-1" /> Catatan (Opsional)
                      </label>
                      <textarea
                        className={`form-control rounded-3 border-0 shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-light'}`}
                        rows="3"
                        placeholder="Tambahkan catatan jika diperlukan..."
                        value={formData.catatan}
                        onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="d-flex gap-2 mt-4">
                    <button
                      type="submit"
                      className="btn btn-primary flex-grow-1 py-3 rounded-3 fw-bold shadow-lg hover-shadow-xl transition-all"
                      style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
                    >
                      <Plus size={18} /> Simpan Transaksi
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="btn btn-light px-4 py-3 rounded-3 fw-bold shadow-sm"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL: DETAIL ===== */}
      {showDetailModal && selectedLoan && (
        <div className="modal d-block animate__animated animate__fadeIn" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className={`modal-content rounded-4 border-0 shadow-2xl ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="modal-header border-0 p-4">
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-3 shadow">
                    <Info size={24} color="white" />
                  </div>
                  <div>
                    <h5 className={`fw-bold mb-1 ${darkMode ? 'text-white' : 'text-dark'}`}>
                      Detail Peminjaman
                    </h5>
                    <p className="text-muted small mb-0">ID: {selectedLoan.id_peminjaman}</p>
                  </div>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="btn-close"></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-4">
                  <div className="col-md-6">
                    <div className={`p-4 rounded-4 ${darkMode ? 'bg-slate-700' : 'bg-light'}`}>
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <User size={20} className="text-primary" />
                        <h6 className={`fw-bold mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>Informasi Anggota</h6>
                      </div>
                      <div className="mb-2">
                        <small className="text-muted text-uppercase" style={{ letterSpacing: '1px' }}>Nama</small>
                        <p className={`fw-bold mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>{selectedLoan.nama_anggota || "Tanpa Nama"}</p>
                      </div>
                      <div>
                        <small className="text-muted text-uppercase" style={{ letterSpacing: '1px' }}>ID Anggota</small>
                        <p className={`fw-bold mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>{selectedLoan.id_anggota}</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className={`p-4 rounded-4 ${darkMode ? 'bg-slate-700' : 'bg-light'}`}>
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <BookOpen size={20} className="text-success" />
                        <h6 className={`fw-bold mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>Informasi Buku</h6>
                      </div>
                      <div className="mb-2">
                        <small className="text-muted text-uppercase" style={{ letterSpacing: '1px' }}>Judul</small>
                        <p className={`fw-bold mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>{selectedLoan.judul_buku || "Buku Dihapus"}</p>
                      </div>
                      <div>
                        <small className="text-muted text-uppercase" style={{ letterSpacing: '1px' }}>ID Buku</small>
                        <p className={`fw-bold mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>{selectedLoan.id_buku}</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className={`p-4 rounded-4 ${darkMode ? 'bg-slate-700' : 'bg-light'}`}>
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <Calendar size={20} className="text-info" />
                        <h6 className={`fw-bold mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>Timeline</h6>
                      </div>
                      <div className="row g-3">
                        <div className="col-md-4">
                          <small className="text-muted text-uppercase" style={{ letterSpacing: '1px' }}>Tanggal Pinjam</small>
                          <p className={`fw-bold mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>
                            {new Date(selectedLoan.tgl_pinjam).toLocaleDateString('id-ID', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                        <div className="col-md-4">
                          <small className="text-muted text-uppercase" style={{ letterSpacing: '1px' }}>Tenggat Kembali</small>
                          <p className={`fw-bold mb-0 ${isLateCheck(selectedLoan) ? 'text-danger' : darkMode ? 'text-white' : 'text-dark'}`}>
                            {new Date(selectedLoan.tgl_tenggat || selectedLoan.tgl_kembali).toLocaleDateString('id-ID', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                        <div className="col-md-4">
                          <small className="text-muted text-uppercase" style={{ letterSpacing: '1px' }}>Status</small>
                          <p className="mb-0">
                            <span
                              className="badge rounded-pill px-3 py-2 fw-bold"
                              style={{
                                background: selectedLoan.status === 'dipinjam'
                                  ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                                  : 'linear-gradient(135deg, #10b981, #059669)',
                                color: 'white'
                              }}
                            >
                              {selectedLoan.status === 'dipinjam' ? 'Sedang Dipinjam' : 'Sudah Dikembalikan'}
                            </span>
                          </p>
                        </div>
                      </div>

                      {isLateCheck(selectedLoan) && (
                        <div className="alert alert-danger mt-3 mb-0 d-flex align-items-center gap-2">
                          <AlertCircle size={20} />
                          <div>
                            <strong>Peringatan Keterlambatan!</strong>
                            <p className="mb-0 small">Peminjaman ini sudah lewat {Math.abs(getDaysRemaining(selectedLoan))} hari dari tenggat waktu.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {selectedLoan.catatan && (
                    <div className="col-12">
                      <div className={`p-4 rounded-4 ${darkMode ? 'bg-slate-700' : 'bg-light'}`}>
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <FileText size={20} className="text-warning" />
                          <h6 className={`fw-bold mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>Catatan</h6>
                        </div>
                        <p className={`mb-0 ${darkMode ? 'text-slate-300' : 'text-muted'}`}>{selectedLoan.catatan}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer border-0 p-4 pt-0">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="btn btn-light px-4 py-2 rounded-3 fw-bold shadow-sm"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL: PERPANJANG PEMINJAMAN ===== */}
      {showEditModal && selectedLoan && (
        <div className="modal d-block animate__animated animate__fadeIn" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className={`modal-content rounded-4 border-0 shadow-2xl ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="modal-header border-0 p-4">
                <div>
                  <h5 className={`fw-bold mb-1 ${darkMode ? 'text-white' : 'text-dark'}`}>
                    <Edit size={20} className="me-2" /> Perpanjang Peminjaman
                  </h5>
                  <div className="d-flex align-items-center gap-2 text-muted small mb-0">
                    <span>ID: {selectedLoan.id_peminjaman}</span>
                    <span>•</span>
                    <span className="text-truncate" style={{ maxWidth: '200px' }}>{selectedLoan.judul_buku}</span>
                  </div>
                </div>
                <button onClick={() => setShowEditModal(false)} className="btn-close"></button>
              </div>
              <div className="modal-body p-4">
                <form onSubmit={handleEdit}>

                  {/* Info Tanggal Lama (Read Only) */}
                  <div className="mb-3">
                    <label className="form-label small fw-bold text-muted">Tenggat Saat Ini</label>
                    <input
                      type="text"
                      className={`form-control py-2 rounded-3 border-0 shadow-sm opacity-75 ${darkMode ? 'bg-slate-700 text-white' : 'bg-light'}`}
                      value={new Date(selectedLoan.tgl_tenggat || selectedLoan.tgl_kembali).toLocaleDateString('id-ID', {
                        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                      })}
                      disabled
                      readOnly
                    />
                  </div>

                  {/* Input Tanggal Baru */}
                  <div className="mb-3">
                    <label className="form-label small fw-bold text-primary">Perpanjang Sampai Tanggal</label>
                    <input
                      type="date"
                      className={`form-control py-2 rounded-3 border-2 border-primary shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-white'}`}
                      value={editFormData.tgl_kembali}
                      onChange={(e) => setEditFormData({ ...editFormData, tgl_kembali: e.target.value })}
                      min={new Date().toISOString().split('T')[0]} // Tidak boleh pilih tanggal masa lalu
                      required
                    />
                    <div className="form-text small">Pilih tanggal pengembalian yang baru.</div>
                  </div>

                  {/* Input Catatan */}
                  <div className="mb-4">
                    <label className="form-label small fw-bold text-muted">Alasan / Catatan</label>
                    <textarea
                      className={`form-control rounded-3 border-0 shadow-sm ${darkMode ? 'bg-slate-700 text-white' : 'bg-light'}`}
                      rows="3"
                      value={editFormData.catatan}
                      onChange={(e) => setEditFormData({ ...editFormData, catatan: e.target.value })}
                      placeholder="Contoh: Anggota meminta perpanjangan 3 hari..."
                    />
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary flex-grow-1 py-2 rounded-3 fw-bold shadow-sm"
                      style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
                    >
                      <CheckCircle size={18} className="me-2" /> Konfirmasi Perpanjangan
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEditModal(false)}
                      className="btn btn-light px-4 py-2 rounded-3 fw-bold"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL: EXPORT ===== */}
      {showExportModal && (
        <div className="modal d-block animate__animated animate__fadeIn" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className={`modal-content rounded-4 border-0 shadow-2xl ${darkMode ? 'bg-slate-800' : 'bg-white'}`}>
              <div className="modal-header border-0 p-4">
                <h5 className={`fw-bold ${darkMode ? 'text-white' : 'text-dark'}`}>
                  <Download size={20} /> Export Data
                </h5>
                <button onClick={() => setShowExportModal(false)} className="btn-close"></button>
              </div>
              <div className="modal-body p-4">
                <p className="text-muted mb-4">Pilih format export yang diinginkan:</p>

                <div className="d-grid gap-3">
                  <button
                    onClick={() => { exportToCSV(); setShowExportModal(false); }}
                    className="btn btn-outline-success rounded-3 py-3 d-flex align-items-center justify-content-between"
                  >
                    <div className="d-flex align-items-center gap-3">
                      <FileText size={24} />
                      <div className="text-start">
                        <div className="fw-bold">Export ke CSV</div>
                        <small className="text-muted">Format Excel-compatible</small>
                      </div>
                    </div>
                    <Download size={20} />
                  </button>

                  <button
                    onClick={() => { exportToPDF(); setShowExportModal(false); }}
                    className="btn btn-outline-danger rounded-3 py-3 d-flex align-items-center justify-content-between"
                  >
                    <div className="d-flex align-items-center gap-3">
                      <Printer size={24} />
                      <div className="text-start">
                        <div className="fw-bold">Print / Save PDF</div>
                        <small className="text-muted">Cetak atau simpan sebagai PDF</small>
                      </div>
                    </div>
                    <ExternalLink size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== CUSTOM STYLES ===== */}
      <style jsx>{`
        .hover-shadow-lg:hover {
          box-shadow: 0 10px 25px rgba(0,0,0,0.15) !important;
          transform: translateY(-2px);
          transition: all 0.3s ease;
        }

        .hover-shadow-xl:hover {
          box-shadow: 0 20px 40px rgba(0,0,0,0.2) !important;
          transform: translateY(-3px);
          transition: all 0.3s ease;
        }

        .hover-lift:hover {
          transform: translateY(-3px);
          transition: all 0.3s ease;
        }

        .hover-bg-slate-50:hover {
          background-color: #f8fafc;
        }

        .hover-bg-danger-subtle:hover {
          background-color: #fee2e2 !important;
        }

        .hover-opacity-100:hover {
          opacity: 1 !important;
        }

        .hover-text-dark:hover {
          color: #1e293b !important;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .cursor-pointer {
          cursor: pointer;
        }

        .transition-all {
          transition: all 0.3s ease;
        }

        .ls-1 {
          letter-spacing: 1px;
        }

        .bg-indigo-50 { background-color: #eef2ff; }
        .bg-indigo-100 { background-color: #e0e7ff; }
        .text-indigo-600 { color: #4f46e5; }
        .text-indigo-700 { color: #4338ca; }
        
        .bg-emerald-50 { background-color: #ecfdf5; }
        .bg-emerald-100 { background-color: #d1fae5; }
        .text-emerald-600 { color: #059669; }
        .text-emerald-700 { color: #047857; }
        
        .bg-rose-50 { background-color: #fff1f2; }
        .bg-rose-100 { background-color: #ffe4e6; }
        .text-rose-600 { color: #e11d48; }
        .text-rose-700 { color: #be123c; }
        
        .bg-amber-50 { background-color: #fffbeb; }
        .bg-amber-100 { background-color: #fef3c7; }
        .text-amber-600 { color: #d97706; }
        .text-amber-700 { color: #b45309; }

        .bg-blue-50 { background-color: #eff6ff; }
        .bg-blue-100 { background-color: #dbeafe; }
        .text-blue-600 { color: #2563eb; }
        
        .bg-purple-50 { background-color: #faf5ff; }
        .bg-purple-100 { background-color: #f3e8ff; }
        .text-purple-600 { color: #9333ea; }
        
        .bg-green-50 { background-color: #f0fdf4; }
        .bg-green-100 { background-color: #dcfce7; }
        .text-green-600 { color: #16a34a; }

        .text-slate-200 { color: #e2e8f0; }
        .text-slate-300 { color: #cbd5e1; }
        .text-slate-400 { color: #94a3b8; }
        .text-slate-600 { color: #475569; }
        .text-slate-700 { color: #334155; }
        .text-slate-800 { color: #1e293b; }

        .bg-slate-700 { background-color: #334155; }
        .bg-slate-800 { background-color: #1e293b; }
        .bg-slate-900 { background-color: #0f172a; }

        .border-slate-600 { border-color: #475569 !important; }
        .border-slate-700 { border-color: #334155 !important; }

        .shadow-2xl {
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        .bg-red-50 {
          background-color: #fef2f2;
        }

        @media print {
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default DataPeminjaman;