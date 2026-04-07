
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Plus,
  Trash2,
  Edit3,
  Search,
  Book,
  CheckCircle,
  XCircle,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  RefreshCcw,
  DollarSign,
  Calendar,
  AlertCircle,
  Wallet,
  Clock,
  Eye,
  Printer,
  TrendingUp,
  Users,
  FileText,
  Settings,
  Bell,
  Star,
  Heart,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";

// --- KOMPONEN KARTU STATISTIK (REDESIGN) ---
const StatCard = ({ title, value, icon: Icon, color, trend, trendType }) => {
  // Mapping warna untuk konsistensi
  const colorMap = {
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    danger: "bg-rose-50 text-rose-600 border-rose-100",
    primary: "bg-blue-50 text-blue-600 border-blue-100",
  };

  const bgClass = colorMap[color] || colorMap.indigo;

  return (
    <div className="col-md-3 mb-4">
      <div className="card border-0 shadow-sm h-100 overflow-hidden rounded-4 position-relative stat-card-hover">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h6 className="text-muted fw-bold text-uppercase small mb-1 letter-spacing-1">{title}</h6>
              <h3 className="fw-bold text-dark mb-0 display-6">{value}</h3>
            </div>
            <div className={`p-3 rounded-4 ${bgClass}`}>
              <Icon size={24} strokeWidth={2} />
            </div>
          </div>
          
          {trend !== undefined && (
            <div className="d-flex align-items-center gap-2 mt-3 pt-3 border-top border-light">
              <div className={`d-flex align-items-center gap-1 small fw-bold ${trendType === 'up' ? 'text-success' : 'text-danger'}`}>
                {trendType === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                <span>{trend}%</span>
              </div>
              <span className="text-muted small">dari bulan lalu</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DataPengembalian = () => {
  // ================= STATE =================
  const [returns, setReturns] = useState([]);
  const [activeLoans, setActiveLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  // Data State
  const [formData, setFormData] = useState({
    id_peminjaman: "",
    tgl_kembali: new Date().toISOString().split('T')[0],
    denda: 0,
    status_denda: "Lunas"
  });
  
  const [selectedLoanInfo, setSelectedLoanInfo] = useState(null);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [selectedReturn, setSelectedReturn] = useState(null);
  
  // UI State
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [notification, setNotification] = useState({ show: false, message: "", type: "" });
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filterStatus, setFilterStatus] = useState('all');
  const [isProcessing, setIsProcessing] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  
  const tableRef = useRef(null);
  const API_BASE = "http://localhost:3000/api";
  const token = localStorage.getItem("token");
  const DENDA_PER_HARI = 5000;

  // ================= FETCH DATA =================
  const fetchActiveLoans = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/peminjaman`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (result.success) {
        setActiveLoans(result.data.filter(l => l.status === 'dipinjam'));
      }
    } catch (error) { console.error(error); }
  }, [token]);

  const fetchReturns = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/pengembalian`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (result.success) setReturns(result.data);
    } catch (error) {
      showNotification("Gagal mengambil data", "danger");
    } finally { setLoading(false); }
  }, [token]);

  useEffect(() => {
    fetchReturns();
    fetchActiveLoans();
  }, [fetchReturns, fetchActiveLoans]);

  // ================= LOGIKA DENDA OTOMATIS =================
  useEffect(() => {
    if (formData.id_peminjaman) {
      const loan = activeLoans.find(l => l.id_peminjaman == formData.id_peminjaman);
      if (loan) {
        setSelectedLoanInfo(loan);
        const tenggatDate = new Date(loan.tgl_tenggat || loan.tgl_kembali);
        const returnDate = new Date(formData.tgl_kembali);
        const diffTime = returnDate - tenggatDate;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays > 0) {
          setFormData(prev => ({ ...prev, denda: diffDays * DENDA_PER_HARI }));
        } else {
          setFormData(prev => ({ ...prev, denda: 0 }));
        }
      }
    }
  }, [formData.id_peminjaman, formData.tgl_kembali, activeLoans]);

  // ================= SORTING LOGIC =================
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // ================= FILTER & PAGINATION (FIXED DUPLICATE) =================
const filteredReturns = returns
    .sort((a, b) => {
      // Prioritas 1: Bandingkan Tanggal Kembali (Yang baru di atas)
      const dateA = new Date(a.tgl_kembali);
      const dateB = new Date(b.tgl_kembali);
      if (dateB - dateA !== 0) return dateB - dateA;

      // Prioritas 2: Jika tanggal sama, urutkan berdasarkan ID (ID Besar di atas)
      return b.id_pengembalian - a.id_pengembalian;
    })
    .filter(item => {
      const s = searchTerm.toLowerCase();
      return (
        item.nama_anggota?.toLowerCase().includes(s) ||
        item.judul_buku?.toLowerCase().includes(s)
      );
    });

  const sortedReturns = [...filteredReturns].sort((a, b) => {
    if (!sortConfig.key) return 0;
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];
    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedReturns.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedReturns.length / itemsPerPage);

  // ================= KALKULASI STATISTIK =================
  const totalDendaLunas = returns
    .filter(r => r.status_denda === 'Lunas')
    .reduce((acc, curr) => acc + (parseInt(curr.denda) || 0), 0);
    
  const totalHutang = returns
    .filter(r => r.status_denda === 'Belum Lunas')
    .reduce((acc, curr) => acc + (parseInt(curr.denda) || 0), 0);
    
  const todayReturns = returns.filter(r =>
    new Date(r.tgl_kembali).toDateString() === new Date().toDateString()
  ).length;
  
  const lateReturns = returns.filter(r => r.denda > 0).length;
  
  const paymentRate = returns.length > 0
    ? Math.round((returns.filter(r => r.status_denda === 'Lunas').length / returns.length) * 100)
    : 0;

  // ================= HANDLERS =================
  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ ...notification, show: false }), 3000);
  };

  const triggerConfetti = () => {
    setConfettiActive(true);
    setTimeout(() => setConfettiActive(false), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.id_peminjaman) return showNotification("Pilih Peminjam dulu!", "warning");
    setIsProcessing(true);
    try {
      const response = await fetch(`${API_BASE}/peminjaman/${formData.id_peminjaman}/kembali`, {
        method: 'PUT',
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          tgl_dikembalikan: formData.tgl_kembali,
          denda: formData.denda,
          status_denda: formData.status_denda
        }),
      });
      const result = await response.json();
      if (result.success) {
        showNotification(`Buku dikembalikan! Status: ${formData.status_denda}`, "success");
        triggerConfetti();
        setShowModal(false);
        fetchReturns();
        fetchActiveLoans();
      } else {
        showNotification(result.message, "danger");
      }
    } catch (error) {
      showNotification("Error Server", "danger");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayDebt = async () => {
    if (!selectedDebt) return;
    setIsProcessing(true);
    try {
      const response = await fetch(`${API_BASE}/peminjaman/${selectedDebt.id_peminjaman}/lunas`, {
        method: 'PUT',
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });
      const result = await response.json();
      if (result.success) {
        showNotification("Hutang berhasil dilunasi!", "success");
        triggerConfetti();
        setShowPayModal(false);
        fetchReturns();
      } else {
        showNotification(result.message || "Gagal melunasi.", "danger");
      }
    } catch (e) {
      showNotification("Error koneksi server", "danger");
    } finally {
      setIsProcessing(false);
    }
  };

  const openModalAdd = () => {
    setFormData({
      id_peminjaman: "",
      tgl_kembali: new Date().toISOString().split('T')[0],
      denda: 0,
      status_denda: "Lunas"
    });
    setSelectedLoanInfo(null);
    fetchActiveLoans();
    setShowModal(true);
  };

  const openDetailModal = (returnItem) => {
    setSelectedReturn(returnItem);
    setShowDetailModal(true);
  };

  return (
    <div className="container-fluid min-vh-100 p-4 font-sans bg-light-gray">
      {/* Confetti Animation */}
      {confettiActive && (
        <div className="confetti-container">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="confetti-piece"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: `hsl(${Math.random() * 360}, 70%, 60%)`,
                animationDelay: `${Math.random() * 2}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Toast Notification */}
      {notification.show && (
        <div className={`toast-notification show position-fixed top-0 start-50 translate-middle-x mt-4 align-items-center text-white border-0 shadow-lg p-3 rounded-pill px-4`} style={{ zIndex: 9999, backgroundColor: notification.type === 'success' ? '#10b981' : '#ef4444' }}>
          <div className="d-flex align-items-center gap-2">
            {notification.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
            <span className="fw-medium">{notification.message}</span>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="card border-0 rounded-4 shadow-lg overflow-hidden position-relative header-card">
            <div className="card-body p-5 text-white position-relative z-10">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div 
                    className="d-flex align-items-center justify-content-center rounded-circle shadow-lg"
                    style={{
                      width: '75px',
                      height: '75px',
                      background: 'rgba(255, 255, 255, 0.2)', // Transparan putih
                      backdropFilter: 'blur(12px)',           // Efek blur kaca
                      border: '1px solid rgba(255, 255, 255, 0.4)', // Border tipis berkilau
                      boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)' // Bayangan lembut
                    }}
                  >
                    <Book size={35} className="text-white" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h1 className="display-6 fw-bold mb-0">Pengembalian & Denda</h1>
                    <p className="mb-0 opacity-75">Kelola retur buku dan keuangan anggota</p>
                  </div>
                </div>
                <div className="d-flex flex-wrap gap-3">
                  <button
                    onClick={openModalAdd}
                    className="btn btn-light text-indigo fw-bold px-4 py-2 rounded-pill shadow-sm d-flex align-items-center gap-2 hover-lift"
                  >
                    <Plus size={20} /> Catat Pengembalian
                  </button>
                  <button
                    onClick={fetchReturns}
                    className="btn btn-outline-light text-white fw-medium px-4 py-2 rounded-pill d-flex align-items-center gap-2 hover-lift"
                  >
                    <RefreshCcw size={18} /> Refresh
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistik Cards */}
      <div className="row mb-4 g-4">
        <StatCard title="Total Dikembalikan" value={returns.length} icon={Book} color="indigo" trend={returns.length > 0 ? Math.round((todayReturns / returns.length) * 100) : 0} trendType="up" />
        <StatCard title="Penerimaan Denda" value={`Rp ${totalDendaLunas.toLocaleString('id-ID')}`} icon={Wallet} color="emerald" trend={paymentRate} trendType="up" />
        <StatCard title="Hutang Aktif" value={`Rp ${totalHutang.toLocaleString('id-ID')}`} icon={AlertCircle} color="danger" trend={lateReturns} trendType="down" />
        <StatCard title="Retur Hari Ini" value={todayReturns} icon={Calendar} color="primary" trend={todayReturns > 0 ? 100 : 0} trendType="up" />
      </div>

      {/* Tabel Data Section */}
      <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
        <div className="card-header bg-white border-0 py-4 px-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div className="search-box-wrapper d-flex align-items-center gap-2 bg-light px-3 py-2 rounded-pill w-100 w-md-auto">
            <Search size={18} className="text-muted" />
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none p-0"
              placeholder="Cari Nama Anggota atau Judul Buku..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <div className="dropdown">
              <button className="btn btn-white border shadow-sm rounded-pill px-3 d-flex align-items-center gap-2 text-dark" data-bs-toggle="dropdown">
                <Filter size={16} />
                <span className="fw-medium">
                  {filterStatus === 'all' ? 'Semua Status' :
                    filterStatus === 'lunas' ? 'Lunas' :
                      filterStatus === 'hutang' ? 'Hutang' : 'Tepat Waktu'}
                </span>
              </button>
              <div className="dropdown-menu mt-2 shadow-lg border-0 rounded-4">
                <button className="dropdown-item py-2" onClick={() => setFilterStatus('all')}>Semua Status</button>
                <button className="dropdown-item py-2" onClick={() => setFilterStatus('lunas')}>Sudah Lunas</button>
                <button className="dropdown-item py-2" onClick={() => setFilterStatus('hutang')}>Belum Lunas</button>
                <button className="dropdown-item py-2" onClick={() => setFilterStatus('tepat')}>Tepat Waktu</button>
              </div>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 custom-table" ref={tableRef}>
            <thead className="bg-light text-uppercase small text-muted fw-bold">
              <tr>
                <th className="px-4 py-3 border-0" onClick={() => handleSort('nama_anggota')} style={{ cursor: 'pointer' }}>
                  Anggota {sortConfig.key === 'nama_anggota' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="py-3 border-0" onClick={() => handleSort('judul_buku')} style={{ cursor: 'pointer' }}>
                  Buku {sortConfig.key === 'judul_buku' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="py-3 border-0" onClick={() => handleSort('tgl_kembali')} style={{ cursor: 'pointer' }}>
                  Tgl Kembali {sortConfig.key === 'tgl_kembali' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="py-3 border-0" onClick={() => handleSort('denda')} style={{ cursor: 'pointer' }}>
                  Denda {sortConfig.key === 'denda' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="py-3 border-0 text-center">Status Pembayaran</th>
                <th className="px-4 py-3 border-0 text-end">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-5 text-muted">
                  <div className="d-flex flex-column align-items-center">
                    <div className="spinner-border text-indigo mb-2" role="status"></div>
                    <span>Memuat data pengembalian...</span>
                  </div>
                </td></tr>
              ) : currentItems.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-5 text-muted">
                  <div className="d-flex flex-column align-items-center">
                    <div className="bg-light rounded-circle p-4 mb-3">
                      <Book size={48} className="opacity-50" />
                    </div>
                    <h5 className="fw-bold mb-2">Tidak ada data pengembalian</h5>
                    <p className="mb-0">Data akan muncul setelah ada buku yang dikembalikan.</p>
                  </div>
                </td></tr>
              ) : (
                currentItems.map((item, index) => (
                  <tr key={index} className="border-bottom border-light">
                    <td className="px-4">
                      <div className="d-flex align-items-center gap-3">
                        <div className="rounded-circle bg-indigo-100 text-indigo-600 d-flex align-items-center justify-content-center fw-bold" style={{ width: '40px', height: '40px', fontSize: '18px' }}>
                          {item.nama_anggota ? item.nama_anggota.charAt(0).toUpperCase() : "?"}
                        </div>
                        <div>
                          <span className="fw-bold text-dark d-block">{item.nama_anggota || "Tanpa Nama"}</span>
                          <span className="text-muted small">ID: {item.id_anggota}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex flex-column">
                        <span className="text-dark fw-medium">{item.judul_buku || "Judul Hilang"}</span>
                        <span className="text-muted small">Kode: {item.kode_buku}</span>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex flex-column">
                        <span className="text-dark">
                          {new Date(item.tgl_kembali).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        {item.denda > 0 && (
                          <span className="badge bg-soft-danger text-danger small mt-1 w-50 text-center">
                            <Clock size={10} className="me-1" /> Terlambat
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      {item.denda > 0 ? (
                        <span className="fw-bold text-danger">
                          Rp {parseInt(item.denda).toLocaleString('id-ID')}
                        </span>
                      ) : (
                        <span className="text-success fw-bold">Rp 0</span>
                      )}
                    </td>
                    <td className="text-center">
                      {item.denda > 0 ? (
                        item.status_denda === 'Lunas' ? (
                          // KONDISI 1: Telat tapi Sudah Bayar (Warna Biru/Indigo - Netral)
                          <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary px-3 py-2">
                            <CheckCircle size={14} className="me-1 mb-1" /> Lunas
                          </span>
                        ) : (
                          // KONDISI 2: Masih Hutang (Warna Merah Rose - Warning)
                          <span className="badge rounded-pill bg-danger bg-opacity-10 text-danger px-3 py-2">
                            <XCircle size={14} className="me-1 mb-1" /> Belum Lunas
                          </span>
                        )
                      ) : (
                        // KONDISI 3: Tepat Waktu (Warna Hijau Emerald - Sukses)
                        <span className="badge rounded-pill bg-success bg-opacity-10 text-success px-3 py-2">
                          <CheckCircle size={14} className="me-1 mb-1" /> Tepat Waktu
                        </span>
                      )}
                    </td>
                    <td className="px-4 text-end">
                      <div className="d-flex gap-2 justify-content-end">
                        <button
                          onClick={() => openDetailModal(item)}
                          className="btn btn-sm btn-light rounded-circle p-2 text-muted hover-primary"
                          title="Lihat Detail"
                        >
                          <Eye size={16} />
                        </button>
                        {item.denda > 0 && item.status_denda === 'Belum Lunas' ? (
                          <button
                            onClick={() => { setSelectedDebt(item); setShowPayModal(true); }}
                            className="btn btn-sm btn-indigo-custom rounded-pill px-3 fw-bold d-inline-flex align-items-center gap-1 shadow-sm"
                          >
                            <DollarSign size={14} /> Lunaskan
                          </button>
                        ) : (
                          <button className="btn btn-sm btn-light text-success rounded-circle p-2" disabled title="Selesai">
                            <CheckCircle size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="card-footer bg-white border-0 py-4 px-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
          
          {/* Bagian Kiri: Info & Selector */}
          <div className="d-flex align-items-center gap-3">
            <span className="text-muted small fw-medium">
              Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredReturns.length)} dari {filteredReturns.length} data
            </span>
            <select
              className="form-select form-select-sm w-auto border-secondary-subtle bg-light text-secondary fw-bold focus:ring-2 focus:ring-indigo-200"
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1); // Reset ke halaman 1 kalau ganti jumlah baris
              }}
            >
              <option value={5}>5 Baris</option>
              <option value={10}>10 Baris</option>
              <option value={20}>20 Baris</option>
              <option value={50}>50 Baris</option>
            </select>
          </div>

          {/* Bagian Kanan: Tombol Pagination */}
          <div className="d-flex gap-2">
            {/* Tombol Previous */}
            <button
              className="btn btn-light rounded-circle shadow-sm w-10 h-10 p-0 d-flex align-items-center justify-content-center border-0 hover:bg-slate-200 transition-all"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              style={{ width: '40px', height: '40px' }}
            >
              <ChevronLeft size={20} className="text-slate-500" />
            </button>

            {/* Tombol Angka (Smart Logic) */}
            <div className="d-flex align-items-center gap-1">
              {(() => {
                // Logika Pintar untuk membatasi tombol halaman (Maksimal 5 tombol)
                let startPage, endPage;
                if (totalPages <= 5) {
                  startPage = 1;
                  endPage = totalPages;
                } else {
                  if (currentPage <= 3) {
                    startPage = 1;
                    endPage = 5;
                  } else if (currentPage + 1 >= totalPages) {
                    startPage = totalPages - 4;
                    endPage = totalPages;
                  } else {
                    startPage = currentPage - 2;
                    endPage = currentPage + 2;
                  }
                }

                // Render tombol berdasarkan startPage s/d endPage
                const pages = [];
                for (let i = startPage; i <= endPage; i++) {
                  pages.push(
                    <button
                      key={i}
                      className={`btn rounded-circle p-0 fw-bold transition-all ${currentPage === i 
                        ? 'text-white shadow-md transform scale-105' 
                        : 'btn-light text-slate-500 hover:bg-slate-200'}`}
                      style={{ 
                        width: '40px', 
                        height: '40px',
                        backgroundColor: currentPage === i ? '#6366f1' : undefined // Indigo color
                      }}
                      onClick={() => setCurrentPage(i)}
                    >
                      {i}
                    </button>
                  );
                }
                return pages;
              })()}
            </div>

            {/* Tombol Next */}
            <button
              className="btn btn-light rounded-circle shadow-sm w-10 h-10 p-0 d-flex align-items-center justify-content-center border-0 hover:bg-slate-200 transition-all"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              style={{ width: '40px', height: '40px' }}
            >
              <ChevronRight size={20} className="text-slate-500" />
            </button>
          </div>
        </div>
      </div>

      {/* ================= MODAL ADD PENGEMBALIAN ================= */}
      {showModal && (
        <div className="modal d-block fade show" style={{ backgroundColor: "rgba(30, 27, 75, 0.6)", backdropFilter: "blur(4px)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
              
              {/* HEADER MODAL */}
              <div className="modal-header border-0 p-4" style={{ background: "linear-gradient(135deg, #6366f1 0%, #818cf8 100%)" }}>
                <h5 className="modal-title fw-bold text-white d-flex align-items-center gap-2">
                  <Book size={20} /> Catat Pengembalian Buku
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4 bg-white">

                  {/* 1. PILIH PEMINJAM */}
                  <div className="mb-4">
                    <label className="form-label fw-bold small text-primary text-uppercase tracking-wide" style={{ color: '#4338ca' }}>
                      Pilih Peminjam
                    </label>
                    <select
                      className="form-select form-select-lg rounded-3 border-secondary-subtle bg-light focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-all"
                      value={formData.id_peminjaman}
                      onChange={(e) => setFormData({ ...formData, id_peminjaman: e.target.value })}
                      required
                    >
                      <option value="">-- Cari Nama / Buku --</option>
                      {activeLoans.map((loan) => (
                        <option key={loan.id_peminjaman} value={loan.id_peminjaman}>
                          {loan.nama_anggota} — {loan.judul_buku} (Tenggat: {new Date(loan.tgl_tenggat || loan.tgl_kembali).toLocaleDateString('id-ID')})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 2. INFO ALERT (DENDA OTOMATIS) */}
                  {selectedLoanInfo && (
                    <div className={`alert d-flex align-items-start gap-3 rounded-3 mb-4 border ${formData.denda > 0 ? 'bg-danger-subtle border-danger-subtle text-danger' : 'bg-success-subtle border-success-subtle text-success'}`}>
                      {formData.denda > 0 ? <AlertCircle size={24} className="mt-1 flex-shrink-0" /> : <CheckCircle size={24} className="mt-1 flex-shrink-0" />}
                      <div>
                        <h6 className="fw-bold mb-1">
                          {formData.denda > 0 ? "Terlambat Mengembalikan!" : "Tepat Waktu"}
                        </h6>
                        <p className="mb-0 small opacity-75">
                          {formData.denda > 0
                            ? `Terlambat ${Math.ceil((new Date(formData.tgl_kembali) - new Date(selectedLoanInfo.tgl_tenggat || selectedLoanInfo.tgl_kembali)) / (1000 * 60 * 60 * 24))} hari. Total denda sistem: Rp ${formData.denda.toLocaleString('id-ID')}`
                            : "Tidak ada denda. Terima kasih telah disiplin!"
                          }
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 3. OPSI PEMBAYARAN (HANYA MUNCUL JIKA ADA DENDA) */}
                  {selectedLoanInfo && formData.denda > 0 && (
                    <div className="mb-4 p-3 rounded-3 border" style={{ backgroundColor: '#eef2ff', borderColor: '#c7d2fe' }}>
                      <label className="form-label fw-bold small text-primary mb-2" style={{ color: '#4338ca' }}>Status Pembayaran</label>
                      <div className="d-flex gap-3">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="status_denda"
                            id="lunas"
                            value="Lunas"
                            checked={formData.status_denda === 'Lunas'}
                            onChange={(e) => {
                              // Reset nominal ke hitungan asli jika kembali ke Lunas
                              const loan = activeLoans.find(l => l.id_peminjaman == formData.id_peminjaman);
                              const diff = Math.ceil((new Date(formData.tgl_kembali) - new Date(loan.tgl_tenggat || loan.tgl_kembali)) / (86400000));
                              const hitungUlang = diff > 0 ? diff * DENDA_PER_HARI : 0;
                              setFormData({ ...formData, status_denda: 'Lunas', denda: hitungUlang });
                            }}
                          />
                          <label className="form-check-label fw-medium text-dark" htmlFor="lunas">
                            Lunas
                          </label>
                        </div>
                      </div>
                      {formData.status_denda === 'Belum Lunas' && (
                        <small className="text-muted d-block mt-2 fst-italic border-top pt-2 mt-2" style={{ borderColor: '#c7d2fe' }}>
                          *Silakan edit nominal di bawah jika anggota membayar sebagian.
                        </small>
                      )}
                    </div>
                  )}

                  {/* 4. INPUT TANGGAL & NOMINAL */}
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-primary" style={{ color: '#4338ca' }}>Tanggal Kembali</label>
                      <input
                        type="date"
                        className="form-control rounded-3 border-secondary-subtle bg-light"
                        value={formData.tgl_kembali}
                        onChange={(e) => setFormData({ ...formData, tgl_kembali: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-primary" style={{ color: '#4338ca' }}>
                        {formData.status_denda === 'Lunas' ? 'Total Tagihan' : 'Sisa Hutang (Input Manual)'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-secondary-subtle text-muted">Rp</span>
                        <input
                          type={formData.status_denda === 'Lunas' ? "text" : "number"}
                          className={`form-control rounded-end-3 fw-bold ${formData.status_denda === 'Lunas' ? 'bg-secondary-subtle text-secondary cursor-not-allowed' : 'bg-white border-primary text-primary shadow-sm'}`}
                          
                          // Jika Lunas: Tampilkan format ribuan (10.000)
                          // Jika Hutang: Tampilkan angka biasa (10000) agar bisa diedit
                          value={formData.status_denda === 'Lunas' ? formData.denda.toLocaleString('id-ID') : formData.denda}
                          
                          // Kunci input jika status Lunas
                          readOnly={formData.status_denda === 'Lunas'}
                          
                          // Handler edit (Hanya jalan jika status Hutang)
                          onChange={(e) => setFormData({ ...formData, denda: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>

                </div>

                {/* FOOTER BUTTONS */}
                <div className="modal-footer border-0 p-4 pt-0 bg-white">
                  <button 
                    type="button" 
                    className="btn btn-light rounded-pill px-4 fw-bold text-muted" 
                    onClick={() => setShowModal(false)}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="btn rounded-pill px-5 fw-bold shadow-lg d-flex align-items-center gap-2 text-white"
                    style={{ backgroundColor: '#4f46e5' }} // Indigo color
                  >
                    <CheckCircle size={18} /> Simpan Data
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}


      {/* ================= MODAL DETAIL PENGEMBALIAN ================= */}
      {showDetailModal && selectedReturn && (
        <div className="modal d-block fade show custom-modal-backdrop">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 shadow-2xl overflow-hidden">
              <div className="modal-header border-0 p-4 bg-indigo-gradient">
                <h5 className="modal-title fw-bold text-white d-flex align-items-center gap-2">
                  <FileText size={20} /> Detail Pengembalian
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowDetailModal(false)}></button>
              </div>
              <div className="modal-body p-4 bg-white">
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="fw-bold text-indigo-900 mb-3">Informasi Anggota</h6>
                    <div className="mb-3">
                      <div className="d-flex align-items-center gap-3 mb-2">
                        <div className="rounded-circle bg-indigo-100 text-indigo-600 d-flex align-items-center justify-content-center fw-bold" style={{ width: '50px', height: '50px' }}>
                          {selectedReturn.nama_anggota ? selectedReturn.nama_anggota.charAt(0).toUpperCase() : "?"}
                        </div>
                        <div>
                          <h5 className="fw-bold mb-0">{selectedReturn.nama_anggota}</h5>
                          <p className="text-muted mb-0 small">ID: {selectedReturn.id_anggota}</p>
                        </div>
                      </div>
                      <div className="bg-light p-3 rounded-3">
                        <div className="d-flex justify-content-between mb-2">
                          <span className="text-muted">Kelas</span>
                          <span className="fw-medium">{selectedReturn.kelas || "Tidak tersedia"}</span>
                        </div>
                        <div className="d-flex justify-content-between">
                          <span className="text-muted">No. Telepon</span>
                          <span className="fw-medium">{selectedReturn.no_telepon || "Tidak tersedia"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <h6 className="fw-bold text-indigo-900 mb-3">Informasi Buku</h6>
                    <div className="mb-3">
                      <h5 className="fw-bold mb-2">{selectedReturn.judul_buku}</h5>
                      <div className="bg-light p-3 rounded-3">
                        <div className="d-flex justify-content-between mb-2">
                          <span className="text-muted">Kode Buku</span>
                          <span className="fw-medium">{selectedReturn.kode_buku}</span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span className="text-muted">Penulis</span>
                          <span className="fw-medium">{selectedReturn.penulis || "Tidak tersedia"}</span>
                        </div>
                        <div className="d-flex justify-content-between">
                          <span className="text-muted">Kategori</span>
                          <span className="fw-medium">{selectedReturn.kategori || "Tidak tersedia"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="row mt-4">
                  <div className="col-12">
                    <h6 className="fw-bold text-indigo-900 mb-3">Rincian Pengembalian</h6>
                    <div className="bg-light p-3 rounded-3">
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Tanggal Pinjam</span>
                        <span className="fw-medium">{new Date(selectedReturn.tgl_pinjam).toLocaleDateString('id-ID')}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Tanggal Jatuh Tempo</span>
                        <span className="fw-medium">{new Date(selectedReturn.tgl_tenggat).toLocaleDateString('id-ID')}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Tanggal Dikembalikan</span>
                        <span className="fw-medium">{new Date(selectedReturn.tgl_kembali).toLocaleDateString('id-ID')}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Status Denda</span>
                        <span className={`fw-bold ${selectedReturn.status_denda === 'Lunas' ? 'text-success' : selectedReturn.denda > 0 ? 'text-danger' : 'text-primary'}`}>
                          {selectedReturn.denda > 0 ? (selectedReturn.status_denda === 'Lunas' ? 'Lunas' : 'Belum Lunas') : 'Tepat Waktu'}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span className="text-muted">Jumlah Denda</span>
                        <span className={`fw-bold ${selectedReturn.denda > 0 ? 'text-danger' : 'text-success'}`}>
                          {selectedReturn.denda > 0 ? `Rp ${parseInt(selectedReturn.denda).toLocaleString('id-ID')}` : 'Gratis'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="d-flex justify-content-end mt-4 gap-2">
                  <button className="btn btn-outline-secondary rounded-pill px-4" onClick={() => setShowDetailModal(false)}>Tutup</button>
                  <button className="btn btn-indigo-custom rounded-pill px-4 d-flex align-items-center gap-2 text-white">
                    <Printer size={18} /> Cetak Nota
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= CUSTOM STYLES ================= */}
      <style>{`
        :root {
          --indigo-primary: #6366f1;
          --indigo-dark: #4f46e5;
          --emerald-primary: #10b981;
          --rose-primary: #f43f5e;
        }
        
        body {
          background-color: #f8fafc;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }

        .bg-light-gray {
          background: #f1f5f9;
        }

        /* Stat Card Hover Effect */
        .stat-card-hover {
          transition: all 0.3s ease;
        }
        .stat-card-hover:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.1) !important;
        }

        /* Header Card */
        .header-card {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        }

        /* Buttons */
        .btn-indigo-custom {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          color: white;
          transition: all 0.3s ease;
        }
        .btn-indigo-custom:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
          color: white;
        }

        .btn-emerald-custom {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          border: none;
          color: white;
        }
        .btn-emerald-custom:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
          color: white;
        }

        .btn-white {
          background: white;
          color: #475569;
        }
        .btn-white:hover {
          background: #f8fafc;
          color: #6366f1;
        }

        .hover-lift {
          transition: transform 0.2s;
        }
        .hover-lift:hover {
          transform: translateY(-2px);
        }

        /* Table Styles */
        .custom-table tbody tr {
          transition: all 0.2s ease;
        }
        .custom-table tbody tr:hover {
          background-color: #f8fafc;
          transform: scale(1.005);
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          z-index: 1;
          position: relative;
        }

        /* Status Badges - CLEAR & VISIBLE */
        .badge-status {
          display: inline-flex;
          align-items: center;
          padding: 0.5em 0.8em;
          border-radius: 20px;
          font-weight: 600;
          font-size: 0.85rem;
          min-width: 110px;
          justify-content: center;
        }
        .status-lunas {
          background-color: #d1fae5;
          color: #065f46;
          border: 1px solid #a7f3d0;
        }
        .status-hutang {
          background-color: #ffe4e6;
          color: #9f1239;
          border: 1px solid #fecdd3;
        }
        .status-tepat {
          background-color: #f1f5f9;
          color: #475569;
          border: 1px solid #e2e8f0;
        }

        .bg-soft-danger { background-color: #ffe4e6; }
        .bg-soft-success { background-color: #d1fae5; }

        /* Modal Backdrop */
        .custom-modal-backdrop {
          background-color: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(4px);
        }

        .bg-indigo-gradient {
          background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%);
        }

        /* Search Box */
        .search-box-wrapper {
          transition: all 0.2s;
          border: 1px solid #e2e8f0;
        }
        .search-box-wrapper:focus-within {
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
          border-color: #6366f1;
        }

        /* Confetti */
        .confetti-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 9998;
        }
        .confetti-piece {
          position: absolute;
          width: 10px;
          height: 20px;
          background: linear-gradient(to bottom, #ff4d8d, #4d79ff, #4dff91);
          border-radius: 0 0 4px 4px;
          animation: confettiFall 3s ease-in-out forwards;
        }
        @keyframes confettiFall {
          0% { transform: translateY(-100%) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }

        /* Toast */
        .toast-notification {
          animation: slideDown 0.3s ease-out;
        }
        @keyframes slideDown {
          from { transform: translate(-50%, -100%); opacity: 0; }
          to { transform: translate(-50%, 0); opacity: 1; }
        }

        .letter-spacing-1 { letter-spacing: 0.05em; }
        
        .hover-primary:hover {
          color: #6366f1 !important;
          background-color: #e0e7ff !important;
        }
      `}</style>
    </div>
  );
};

export default DataPengembalian;
