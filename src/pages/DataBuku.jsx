import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Book,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Filter,
  AlertCircle,
  Star,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
  Printer,
  BarChart3,
  TrendingUp,
  Clock,
  FileText,
  Zap,
  Upload,
  Image as ImageIcon,
  Download,
  Share2,
  Heart,
  Bookmark,
  BookOpen,
  Library,
  Award,
  Target,
  Sparkles,
  Flame,
  TrendingDown,
  Grid,
  List,
  Layers,
  Package,
  ShoppingCart,
  Users,
  Activity,
  PieChart,
  Settings,
  RefreshCw,
  Moon,
  Sun,
  ExternalLink,
  Copy,
  CheckCircle,
  XCircle,
  Info,
  Mail,
  Phone,
  MapPin,
  Globe,
  Wifi,
  WifiOff,
  Radio,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  ImagePlus,
  FileImage,
  UploadCloud,
  Film,
  Feather
} from "lucide-react";

// =============================================
// KOMPONEN MODAL FORM BUKU DENGAN ANIMASI 3D
// =============================================
const BookFormModal = ({
  isOpen,
  isEdit,
  data,
  formErrors,
  categories,
  selectedFile,
  imagePreview,
  onClose,
  onSubmit,
  onInputChange,
  onDataChange,
  onFileChange
}) => {
  const [step, setStep] = useState(1);
  const [showPreview, setShowPreview] = useState(false);
  const totalSteps = 3;

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setShowPreview(false);
    }
  }, [isOpen]);

  const handleNextStep = (e) => {
    e.preventDefault();
    if (step < 3) {
      setStep((prev) => prev + 1);
    }
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();
    if (step < 3) return;
    onSubmit(e);
  };


  // Hanya return null jika modal tidak dibuka
  if (!isOpen) return null;

  // Jika data null saat edit, jangan render form tapi tetap tampilkan modal loading
  if (isEdit && !data) {
    return (
      <div className="modal show d-block" style={{ backgroundColor: "rgba(0, 0, 0, 0.5)", zIndex: 9999 }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body text-center py-5">
              <div className="spinner-border text-primary mb-3"></div>
              <p>Memuat data...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="modal show d-block animate__animated animate__fadeIn"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.92)",
        backdropFilter: "blur(15px)",
        zIndex: 9999
      }}
    >
      <div className="modal-dialog modal-xl modal-dialog-centered">
        <div
          className="modal-content border-0 rounded-5 shadow-2xl overflow-hidden animate__animated animate__zoomIn"
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            boxShadow: "0 30px 60px rgba(102, 126, 234, 0.4)",
          }}
        >
          {/* HEADER */}
          <div className="position-relative p-5" style={{ background: "rgba(0,0,0,0.2)" }}>
            <div className="position-absolute top-0 start-0 w-100 h-100" style={{
              background: "linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%)",
              backgroundSize: "200% 200%",
              animation: "shimmer 3s infinite"
            }}></div>

            <div className="position-relative d-flex justify-content-between align-items-start">
              <div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="p-3 bg-white bg-opacity-25 rounded-4 backdrop-blur">
                    {isEdit ? <Edit2 size={32} color="white" /> : <BookOpen size={32} color="white" />}
                  </div>
                  <div>
                    <h3 className="fw-bold text-white mb-1">
                      {isEdit ? "✏️ Edit Informasi Buku" : "✨ Tambah Koleksi Baru"}
                    </h3>
                    <p className="text-white-50 mb-0">
                      {isEdit ? "Perbarui data dengan informasi terbaru" : "Tambahkan buku baru ke perpustakaan digital"}
                    </p>
                  </div>
                </div>

                {/* PROGRESS STEPS */}
                <div className="d-flex gap-3 mt-4">
                  {[1, 2, 3].map(num => (
                    <div key={num} className="d-flex align-items-center gap-2">
                      <div
                        className={`rounded-circle d-flex align-items-center justify-content-center fw-bold transition-all ${step >= num ? 'bg-white text-purple-600' : 'bg-white bg-opacity-25 text-white'
                          }`}
                        style={{ width: '35px', height: '35px' }}
                      >
                        {step > num ? <Check size={18} /> : num}
                      </div>
                      <span className={`text-white ${step >= num ? 'opacity-100' : 'opacity-50'}`}>
                        {num === 1 ? 'Info Dasar' : num === 2 ? 'Detail & Media' : 'Review'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="btn-close btn-close-white p-3"
                onClick={onClose}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: '50%'
                }}
              ></button>
            </div>
          </div>

          <form onSubmit={handleFinalSubmit}>
            <div className="modal-body p-5 bg-white">

              {/* STEP 1: INFORMASI DASAR */}
              {step === 1 && (
                <div className="animate__animated animate__fadeInRight">
                  <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                    <FileText size={24} className="text-primary" />
                    Informasi Dasar Buku
                  </h5>

                  <div className="row g-4">
                    <div className="col-12">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <Book size={18} style={{ color: "#667eea" }} />
                        Judul Buku *
                      </label>
                      <input
                        type="text"
                        className={`form-control form-control-lg p-3 rounded-4 border-2 shadow-sm ${formErrors.judul ? "border-danger" : "border-light"}`}
                        placeholder="Masukkan judul lengkap buku..."
                        value={data.judul || ""}
                        onChange={(e) => onInputChange("judul", e.target.value)}
                      />
                      {formErrors.judul && (
                        <small className="text-danger d-flex align-items-center gap-1 mt-2">
                          <AlertCircle size={14} /> {formErrors.judul}
                        </small>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <User size={18} style={{ color: "#667eea" }} />
                        Nama Pengarang *
                      </label>
                      <input
                        type="text"
                        className={`form-control p-3 rounded-4 border-2 shadow-sm ${formErrors.pengarang ? "border-danger" : "border-light"}`}
                        placeholder="Nama pengarang"
                        value={data.pengarang || ""}
                        onChange={(e) => onInputChange("pengarang", e.target.value)}
                      />
                      {formErrors.pengarang && (
                        <small className="text-danger d-flex align-items-center gap-1 mt-2">
                          <AlertCircle size={14} /> {formErrors.pengarang}
                        </small>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <Printer size={18} style={{ color: "#667eea" }} />
                        Penerbit *
                      </label>
                      <input
                        type="text"
                        className={`form-control p-3 rounded-4 border-2 shadow-sm ${formErrors.penerbit ? "border-danger" : "border-light"}`}
                        placeholder="Nama penerbit"
                        value={data.penerbit || ""}
                        onChange={(e) => onInputChange("penerbit", e.target.value)}
                      />
                      {formErrors.penerbit && (
                        <small className="text-danger d-flex align-items-center gap-1 mt-2">
                          <AlertCircle size={14} /> {formErrors.penerbit}
                        </small>
                      )}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <Zap size={18} style={{ color: "#667eea" }} />
                        ISBN *
                      </label>
                      <input
                        type="text"
                        className={`form-control p-3 rounded-4 border-2 shadow-sm ${formErrors.isbn ? "border-danger" : "border-light"}`}
                        placeholder="978-XXXXX"
                        value={data.isbn || ""}
                        onChange={(e) => onInputChange("isbn", e.target.value)}
                      />
                      {formErrors.isbn && (
                        <small className="text-danger d-flex align-items-center gap-1 mt-2">
                          <AlertCircle size={14} /> {formErrors.isbn}
                        </small>
                      )}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <Calendar size={18} style={{ color: "#667eea" }} />
                        Tahun Terbit *
                      </label>
                      <input
                        type="number"
                        className={`form-control p-3 rounded-4 border-2 shadow-sm ${formErrors.tahun_terbit ? "border-danger" : "border-light"}`}
                        placeholder="2024"
                        value={data.tahun_terbit || ""}
                        onChange={(e) => onInputChange("tahun_terbit", parseInt(e.target.value) || "")}
                      />
                      {formErrors.tahun_terbit && (
                        <small className="text-danger d-flex align-items-center gap-1 mt-2">
                          <AlertCircle size={14} /> {formErrors.tahun_terbit}
                        </small>
                      )}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <Package size={18} style={{ color: "#667eea" }} />
                        Stok Buku *
                      </label>
                      <input
                        type="number"
                        className={`form-control p-3 rounded-4 border-2 shadow-sm ${formErrors.stok ? "border-danger" : "border-light"}`}
                        placeholder="0"
                        value={data.stok ?? 0}
                        onChange={(e) => onInputChange("stok", parseInt(e.target.value) || 0)}
                      />
                      {formErrors.stok && (
                        <small className="text-danger d-flex align-items-center gap-1 mt-2">
                          <AlertCircle size={14} /> {formErrors.stok}
                        </small>
                      )}
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <Layers size={18} style={{ color: "#667eea" }} />
                        Kategori *
                      </label>
                      <select
                        className="form-select form-select-lg p-3 rounded-4 border-2 border-light shadow-sm"
                        value={data.id_kategori || ""}
                        onChange={(e) => onDataChange({ ...data, id_kategori: e.target.value })}
                        required
                      >
                        <option value="">-- Pilih Kategori --</option>
                        {categories.map((kat) => (
                          <option key={kat.id_kategori || kat.id} value={kat.id_kategori || kat.id}>
                            📚 {kat.nama_kategori || kat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: DETAIL & MEDIA */}
              {step === 2 && (
                <div className="animate__animated animate__fadeInRight">
                  <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                    <ImagePlus size={24} className="text-primary" />
                    Detail & Media
                  </h5>

                  <div className="row g-4">
                    <div className="col-12">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <UploadCloud size={18} style={{ color: "#667eea" }} />
                        Upload Cover Buku
                      </label>

                      <div className="position-relative">
                        <input
                          type="file"
                          accept="image/*"
                          className="form-control p-3 rounded-4 border-2 border-light shadow-sm"
                          onChange={onFileChange}
                          id="fileUpload"
                        />

                        <div
                          className="mt-3 p-5 border-3 border-dashed rounded-4 text-center"
                          style={{
                            borderColor: '#e5e7eb',
                            background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)'
                          }}
                        >
                          <UploadCloud size={48} className="text-primary mb-3 opacity-50" />
                          <p className="fw-bold mb-2">Drag & Drop atau Klik untuk Upload</p>
                          <small className="text-muted d-block">
                            Format: JPG, PNG, JPEG • Maksimal 5MB
                          </small>
                        </div>
                      </div>

                      {imagePreview && (
                        <div className="mt-4 animate__animated animate__fadeIn">
                          <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="card-header bg-gradient-primary text-white p-3">
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="fw-bold">📸 Preview Cover</span>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-light rounded-3"
                                  onClick={() => setShowPreview(!showPreview)}
                                >
                                  {showPreview ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                                </button>
                              </div>
                            </div>
                            <div className="card-body p-4 text-center bg-light">
                              <img
                                src={imagePreview}
                                alt="Preview"
                                className="rounded-4 shadow-lg"
                                style={{
                                  maxWidth: showPreview ? "100%" : "300px",
                                  maxHeight: showPreview ? "500px" : "350px",
                                  objectFit: "cover",
                                  border: "4px solid white",
                                  transition: "all 0.3s ease"
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {isEdit && data.gambar && !imagePreview && (
                        <div className="mt-4 animate__animated animate__fadeIn">
                          <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="card-header bg-warning bg-opacity-10 p-3">
                              <span className="fw-bold text-warning">🖼️ Cover Saat Ini</span>
                            </div>
                            <div className="card-body p-4 text-center bg-light">
                              <img
                                src={
                                  data.gambar.startsWith('/uploads')
                                    ? `http://localhost:3000${data.gambar}`
                                    : `http://localhost:3000/uploads/${data.gambar}`
                                }
                                alt="Current"
                                className="rounded-4 shadow-lg"
                                style={{
                                  maxWidth: "300px",
                                  maxHeight: "350px",
                                  objectFit: "cover",
                                  border: "4px solid white"
                                }}
                              />
                              <p className="text-muted small mt-3 mb-0">
                                <Info size={14} /> Upload gambar baru untuk menggantinya
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <FileText size={18} style={{ color: "#667eea" }} />
                        Deskripsi / Sinopsis
                      </label>
                      <textarea
                        className="form-control p-3 rounded-4 border-2 border-light shadow-sm"
                        placeholder="Tulis deskripsi singkat atau sinopsis buku (opsional)..."
                        rows="5"
                        value={data.deskripsi || ""}
                        onChange={(e) => onDataChange({ ...data, deskripsi: e.target.value })}
                        style={{ resize: 'vertical' }}
                      />
                      <small className="text-muted d-block mt-2">
                        {(data.deskripsi || '').length} karakter
                      </small>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-bold d-flex align-items-center gap-2">
                        <MapPin size={18} style={{ color: "#667eea" }} />
                        Lokasi Rak Perpustakaan
                      </label>
                      <input
                        type="text"
                        className="form-control p-3 rounded-4 border-2 border-light shadow-sm"
                        placeholder="Contoh: Rak A-1-3, Lantai 2, Sektor Fiksi"
                        value={data.lokasi_rak || ""}
                        onChange={(e) => onDataChange({ ...data, lokasi_rak: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: REVIEW & KONFIRMASI */}
              {step === 3 && (
                <div className="animate__animated animate__fadeInRight">
                  <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                    <CheckCircle size={24} className="text-success" />
                    Review Data Buku
                  </h5>

                  <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                    <div className="card-body p-0">
                      <div className="row g-0">
                        <div className="col-md-4 bg-gradient-primary p-5 d-flex align-items-center justify-content-center">
                          {imagePreview ? (
                            <img
                              src={imagePreview}
                              alt="Preview"
                              className="rounded-4 shadow-lg w-100"
                              style={{ maxHeight: '400px', objectFit: 'cover' }}
                            />
                          ) : data.gambar ? (
                            <img
                              src={
                                data.gambar.startsWith('/uploads')
                                  ? `http://localhost:3000${data.gambar}`
                                  : `http://localhost:3000/uploads/${data.gambar}`
                              }
                              alt="Current"
                              className="rounded-4 shadow-lg w-100"
                              style={{ maxHeight: '400px', objectFit: 'cover' }}
                            />
                          ) : (
                            <div className="text-center text-white">
                              <Book size={80} className="mb-3 opacity-50" />
                              <p className="small">Tidak ada cover</p>
                            </div>
                          )}
                        </div>

                        <div className="col-md-8 p-4">
                          <div className="row g-3">
                            <div className="col-12">
                              <div className="p-3 bg-light rounded-3">
                                <small className="text-muted d-block mb-1 fw-bold">JUDUL BUKU</small>
                                <h5 className="fw-bold text-dark mb-0">{data.judul || '-'}</h5>
                              </div>
                            </div>
                            <div className="col-6">
                              <div className="p-3 bg-light rounded-3">
                                <small className="text-muted d-block mb-1 fw-bold">PENGARANG</small>
                                <strong className="text-dark">{data.pengarang || '-'}</strong>
                              </div>
                            </div>
                            <div className="col-6">
                              <div className="p-3 bg-light rounded-3">
                                <small className="text-muted d-block mb-1 fw-bold">PENERBIT</small>
                                <strong className="text-dark">{data.penerbit || '-'}</strong>
                              </div>
                            </div>
                            <div className="col-4">
                              <div className="p-3 bg-light rounded-3">
                                <small className="text-muted d-block mb-1 fw-bold">ISBN</small>
                                <strong className="text-dark">{data.isbn || '-'}</strong>
                              </div>
                            </div>
                            <div className="col-4">
                              <div className="p-3 bg-light rounded-3">
                                <small className="text-muted d-block mb-1 fw-bold">TAHUN</small>
                                <strong className="text-dark">{data.tahun_terbit || '-'}</strong>
                              </div>
                            </div>
                            <div className="col-4">
                              <div className="p-3 bg-light rounded-3">
                                <small className="text-muted d-block mb-1 fw-bold">STOK</small>
                                <strong className="text-success">{data.stok ?? 0}</strong>
                              </div>
                            </div>

                            {data.deskripsi && (
                              <div className="col-12">
                                <div className="p-3 bg-light rounded-3">
                                  <small className="text-muted d-block mb-2 fw-bold">DESKRIPSI / SINOPSIS</small>
                                  <p className="text-dark small mb-0" style={{ lineHeight: '1.6' }}>
                                    {data.deskripsi}
                                  </p>
                                </div>
                              </div>
                            )}

                            {data.lokasi_rak && (
                              <div className="col-12">
                                <div className="p-3 bg-light rounded-3">
                                  <small className="text-muted d-block mb-1 fw-bold">LOKASI RAK</small>
                                  <strong className="text-dark">{data.lokasi_rak}</strong>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="alert alert-info border-0 rounded-4 mt-4 d-flex align-items-center gap-3">
                    <Info size={24} />
                    <div>
                      <strong>Periksa kembali data Anda</strong>
                      <p className="mb-0 small">Pastikan semua informasi sudah benar sebelum menyimpan.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* FOOTER */}
            <div className="modal-footer border-0 p-4 bg-light d-flex justify-content-between">
              <div>
                {step > 1 && (
                  <button
                    type="button"
                    className="btn btn-light px-4 py-2 fw-bold rounded-3 shadow-sm"
                    onClick={() => setStep(step - 1)}
                  >
                    <ChevronLeft size={18} /> Kembali
                  </button>
                )}
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary px-4 py-2 fw-bold rounded-3"
                  onClick={onClose}
                >
                  Batal
                </button>

                {step < totalSteps ? (
                  <button
                    type="button"
                    className="btn btn-primary px-4 py-2 fw-bold rounded-3 text-white shadow-sm"
                    style={{
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      border: "none",
                    }}
                    onClick={handleNextStep}
                  >
                    Lanjut <ChevronRight size={18} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="btn btn-success px-5 py-2 fw-bold rounded-3 text-white shadow-lg"
                    style={{
                      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                      border: "none",
                    }}
                  >
                    <CheckCircle size={18} /> {isEdit ? "Simpan Perubahan" : "Tambah Buku"}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .bg-gradient-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
      `}</style>
    </div>
  );
};

// =============================================
// KOMPONEN UTAMA DATA BUKU
// =============================================
const DataBuku = ({ onSelectBook = null }) => {
  // ========== STATE MANAGEMENT ==========
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("terbaru");
  const [kategoriList, setKategoriList] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [darkMode, setDarkMode] = useState(false);
  const [favoriteBooks, setFavoriteBooks] = useState([]);
  const [showStats, setShowStats] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const itemsPerPage = 12;

  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
    icon: null,
  });

  const [newBook, setNewBook] = useState({
    judul: "",
    pengarang: "",
    penerbit: "",
    tahun_terbit: new Date().getFullYear(),
    isbn: "",
    stok: 0,
    id_kategori: "",
    deskripsi: "",
    lokasi_rak: "",
  });

  const [formErrors, setFormErrors] = useState({});

// ✅ Helper function untuk URL gambar
const getBookImageUrl = (gambar, fallback = null) => {
  if (!gambar || gambar.trim() === '') return fallback;
  if (gambar.startsWith('http://') || gambar.startsWith('https://')) return gambar;
  
  const baseUrl = 'http://localhost:3000';
  let normalizedPath = gambar
    .replace(/^\/+/, '')
    .replace(/^uploads\//i, '');
  
  return `${baseUrl}/uploads/${normalizedPath}`;
};

// ✅ Fallback image (offline-safe)
const FALLBACK_IMAGE = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400">
    <rect fill="#667eea" width="300" height="400"/>
    <text fill="white" font-family="sans-serif" font-size="14" x="50%" y="50%" text-anchor="middle">No Cover</text>
  </svg>
`)}`;

  // ========== DATA FETCHING ==========
  const fetchKategori = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch("http://localhost:3000/api/kategori", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setKategoriList(result.data);
      }
    } catch (error) {
      console.error("Gagal ambil data kategori:", error);
    }
  };

  const fetchBooks = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch("http://localhost:3000/api/buku", {
        headers: token ? { "Authorization": `Bearer ${token}` } : {}
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setBooks(result.data);
        if (isRefresh) {
          showNotification("✨ Data berhasil di-refresh!", "success");
        }
      } else {
        console.error("Format data tidak sesuai:", result);
        setBooks([]); // Set empty array jika format salah
      }
    } catch (error) {
      console.error("❌ Gagal ambil data buku:", error);
      showNotification("Gagal mengambil data buku: " + error.message, "danger");
      setBooks([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  useEffect(() => {
    fetchBooks();
    fetchKategori();
    const savedFavorites = JSON.parse(localStorage.getItem('favoriteBooks') || '[]');
    setFavoriteBooks(savedFavorites);
  }, []);

  // ========== NOTIFICATION SYSTEM ==========
  const showNotification = useCallback((message, type = "success", icon = null) => {
    setNotification({ show: true, message, type, icon });
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "", icon: null });
    }, 4000);
  }, []);

  // ========== FORM VALIDATION ==========
  const validateForm = useCallback((data) => {
    const errors = {};
    if (!data.judul?.trim()) errors.judul = "Judul buku harus diisi";
    if (!data.pengarang?.trim()) errors.pengarang = "Pengarang harus diisi";
    if (!data.penerbit?.trim()) errors.penerbit = "Penerbit harus diisi";
    if (!data.isbn?.trim()) errors.isbn = "ISBN harus diisi";
    if (data.stok == null || data.stok < 0) errors.stok = "Stok tidak valid";
    if (!data.tahun_terbit || data.tahun_terbit < 1900 || data.tahun_terbit > new Date().getFullYear())
      errors.tahun_terbit = "Tahun terbit tidak valid";
    return errors;
  }, []);

  // ========== CRUD HANDLERS ==========
  const handleAddBook = async (e) => {
    e.preventDefault();

    const errors = validateForm(newBook);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const token = localStorage.getItem('token');
    const formData = new FormData();

    formData.append('judul', newBook.judul);
    formData.append('pengarang', newBook.pengarang);
    formData.append('penerbit', newBook.penerbit);
    formData.append('tahun_terbit', newBook.tahun_terbit);
    formData.append('isbn', newBook.isbn);
    formData.append('stok', newBook.stok);
    formData.append('id_kategori', newBook.id_kategori);
    formData.append('deskripsi', newBook.deskripsi || "");
    formData.append('lokasi_rak', newBook.lokasi_rak || "");

    if (selectedFile) {
      formData.append('gambar', selectedFile);
    }

    try {
      const response = await fetch('http://localhost:3000/api/buku', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        showNotification('✨ Buku berhasil ditambahkan!', 'success');
        // ✅ FIX: Tutup modal & reset form setelah berhasil tambah
        setShowAddModal(false);
        resetFileState();
        setNewBook({
          judul: "",
          pengarang: "",
          penerbit: "",
          tahun_terbit: new Date().getFullYear(),
          isbn: "",
          stok: 0,
          id_kategori: "",
          deskripsi: "",
          lokasi_rak: "",
        });
        setFormErrors({});
        fetchBooks(true);
      } else {
        showNotification(result.message || 'Gagal menambah buku', 'danger');
      }
    } catch (error) {
      console.error('Error adding book:', error);
      showNotification('Terjadi kesalahan koneksi', 'danger');
    }
  };

  const handleUpdateBook = async (e) => {
    e.preventDefault();

    const errors = validateForm(editData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      // ✅ FIX: Append semua field termasuk deskripsi & lokasi_rak, kecuali gambar
      const fieldsToSend = ['judul', 'pengarang', 'penerbit', 'tahun_terbit', 'isbn', 'stok', 'id_kategori', 'deskripsi', 'lokasi_rak', 'jumlah'];
      fieldsToSend.forEach(key => {
        formData.append(key, editData[key] ?? "");
      });

      if (selectedFile) {
        formData.append("gambar", selectedFile);
      }

      const response = await fetch(`http://localhost:3000/api/buku/${editData.id_buku}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        showNotification("✅ Buku berhasil diperbarui!", "success");
        setShowEditModal(false);
        resetFileState();
        fetchBooks(true);
      } else {
        showNotification(result.message || "Gagal update buku", "danger");
      }
    } catch (error) {
      console.error("Error update buku:", error);
      showNotification("Terjadi kesalahan koneksi", "danger");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("🗑️ Yakin ingin menghapus buku ini secara permanen?\n\nData yang dihapus tidak dapat dikembalikan.")) {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`http://localhost:3000/api/buku/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await response.json();

        if (result.success) {
          showNotification("✅ Buku berhasil dihapus dari sistem!", "success");
          fetchBooks(true);
        } else {
          showNotification("Gagal menghapus: " + result.message, "danger");
        }
      } catch (error) {
        showNotification("Terjadi kesalahan koneksi", "danger");
      }
    }
  };

  // ========== UTILITY FUNCTIONS ==========
  const toggleFavorite = (bookId) => {
    const newFavorites = favoriteBooks.includes(bookId)
      ? favoriteBooks.filter(id => id !== bookId)
      : [...favoriteBooks, bookId];

    setFavoriteBooks(newFavorites);
    localStorage.setItem('favoriteBooks', JSON.stringify(newFavorites));

    showNotification(
      favoriteBooks.includes(bookId) ? "Dihapus dari favorit" : "Ditambahkan ke favorit",
      "success"
    );
  };

  const openEditModal = (book) => {
    if (!book || !book.id_buku) {
      showNotification("Data buku tidak valid", "danger");
      return;
    }

    setEditData({
      ...book,
      // Pastikan semua field ada
      judul: book.judul || "",
      pengarang: book.pengarang || "",
      penerbit: book.penerbit || "",
      tahun_terbit: book.tahun_terbit || new Date().getFullYear(),
      isbn: book.isbn || "",
      stok: book.stok || 0,
      id_kategori: book.id_kategori || "",
      deskripsi: book.deskripsi || "",
      lokasi_rak: book.lokasi_rak || "",
    });
    setFormErrors({});
    resetFileState();
    setShowEditModal(true);
  };

  const openModal = (book) => {
    console.log("🔍 Opening modal for book:", book);
    if (!book || !book.id_buku) {
      console.error("❌ Invalid book data:", book);
      alert("Data buku tidak valid!");
      return;
    }
    setSelectedBook(book);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedBook(null);
    resetFileState();
  };

  const handleInputChange = (field, value, isEdit) => {
    if (isEdit) {
      setEditData(prev => ({ ...prev, [field]: value }));
    } else {
      setNewBook(prev => ({ ...prev, [field]: value }));
    }
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showNotification("⚠️ Ukuran file terlalu besar. Maksimal 5MB", "danger");
        e.target.value = "";
        return;
      }
      if (!file.type.startsWith("image/")) {
        showNotification("⚠️ File harus berupa gambar", "danger");
        e.target.value = "";
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const resetFileState = () => {
    setSelectedFile(null);
    setImagePreview(null);
  };

  const getCategoryName = (categoryId) => {
    const kategori = kategoriList.find((c) => (c.id_kategori || c.id)?.toString() === categoryId?.toString());
    return kategori ? (kategori.nama_kategori || kategori.name) : "Umum";
  };

  // ========== FILTERING & SORTING ==========
  const sortedAndFilteredBooks = useMemo(() => {
    let filtered = books.filter((book) => {
      const matchSearch =
        (book.judul || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (book.pengarang || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (book.isbn || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchCategory = filterCategory === "all" || book.id_kategori?.toString() === filterCategory;
      const matchStatus = filterStatus === "all" || (book.stok > 0 ? "Tersedia" : "Habis") === filterStatus;

      return matchSearch && matchCategory && matchStatus;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "terbaru": return b.tahun_terbit - a.tahun_terbit;
        case "terlama": return a.tahun_terbit - b.tahun_terbit;
        case "judul_az": return (a.judul || "").localeCompare(b.judul || "");
        case "judul_za": return (b.judul || "").localeCompare(a.judul || "");
        case "stok_tinggi": return b.stok - a.stok;
        case "favorit": return (favoriteBooks.includes(b.id_buku) ? 1 : 0) - (favoriteBooks.includes(a.id_buku) ? 1 : 0);
        default: return 0;
      }
    });

    return filtered;
  }, [books, searchTerm, filterCategory, filterStatus, sortBy, favoriteBooks]);

  const totalPages = Math.ceil(sortedAndFilteredBooks.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedBooks = sortedAndFilteredBooks.slice(startIdx, startIdx + itemsPerPage);

  // ========== STATISTICS ==========
  const stats = useMemo(() => {
    const totalBooks = books.length;
    const availableBooks = books.filter(b => b.stok > 0).length;
    const totalStock = books.reduce((sum, b) => sum + (b.stok || 0), 0);

    return {
      totalBooks,
      availableBooks,
      totalStock,
      outOfStock: totalBooks - availableBooks,
      avgStock: totalBooks > 0 ? (totalStock / totalBooks).toFixed(1) : 0
    };
  }, [books]);

  // ========== RENDER COMPONENTS ==========
  const NotificationDisplay = React.memo(() => {
    if (!notification.show) return null;
    return (
      <div
        className="position-fixed top-0 start-50 translate-middle-x mt-4 animate__animated animate__fadeInDown"
        style={{ zIndex: 99999 }}
      >
        <div
          className="alert border-0 shadow-2xl rounded-4 d-flex align-items-center gap-3 px-4 py-3"
          style={{
            minWidth: "400px",
            background: notification.type === "success"
              ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
              : "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
            color: "white"
          }}
        >
          <div className="bg-white bg-opacity-25 p-2 rounded-3">
            {notification.type === "success" ? <Check size={24} /> : <XCircle size={24} />}
          </div>
          <div className="flex-grow-1">
            <strong>{notification.message}</strong>
          </div>
          <button
            type="button"
            className="btn-close btn-close-white"
            onClick={() => setNotification({ show: false, message: "", type: "" })}
          ></button>
        </div>
      </div>
    );
  });

const BookDetailModal = React.memo(() => {
  if (!showModal || !selectedBook) {
    console.log("❌ Modal tidak render - showModal:", showModal, "selectedBook:", selectedBook);
    return null;
  }

  console.log("✅ Rendering modal for:", selectedBook.judul);

  const isAvailable = selectedBook.stok > 0;

  return (
    <div
      className="modal show d-block animate__animated animate__fadeIn"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.92)",
        backdropFilter: "blur(15px)",
        zIndex: 1050
      }}
    >
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div
          className="modal-content border-0 rounded-5 shadow-2xl overflow-hidden animate__animated animate__zoomIn"
          style={{ background: "#ffffff" }}
        >
          {/* Header dengan background blur */}
          <div className="position-relative">
            <div
              style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, height: '300px',
                backgroundImage: selectedBook.gambar
                  ? `url(${getBookImageUrl(selectedBook.gambar)})`  // ✅ Pakai selectedBook
                  : 'linear-gradient(135deg, #667eea, #764ba2)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'blur(20px) brightness(0.7)',
                zIndex: 0
              }}
            />

            <button
              type="button"
              className="btn-close btn-close-white position-absolute top-0 end-0 m-4 p-3"
              onClick={() => {
                console.log("❌ Closing modal");
                closeModal();
              }}
              style={{ 
                zIndex: 10, 
                background: 'rgba(255,255,255,0.2)', 
                borderRadius: '50%', 
                backdropFilter: 'blur(5px)' 
              }}
            ></button>

            <div className="position-relative p-5 d-flex align-items-end gap-4" style={{ zIndex: 1, minHeight: '280px' }}>
              <div 
                className="shadow-lg rounded-4 overflow-hidden flex-shrink-0 border border-4 border-white" 
                style={{ width: '180px', height: '260px', transform: 'translateY(40px)' }}
              >
                {selectedBook.gambar ? (
                  <img
                    src={getBookImageUrl(selectedBook.gambar, FALLBACK_IMAGE)}  // ✅ selectedBook
                    alt={selectedBook.judul || 'Book cover'}
                    className="w-100 h-100 object-fit-cover"
                    onError={(e) => {
                      console.error("❌ Failed to load image:", getBookImageUrl(selectedBook.gambar));
                      e.target.src = FALLBACK_IMAGE;
                      e.target.onerror = null;
                    }}
                    onLoad={() => console.log("✅ Image loaded successfully")}
                    loading="lazy"
                  />
                ) : (
                  <div className="w-100 h-100 bg-light d-flex align-items-center justify-content-center text-muted">
                    <Book size={60} />
                  </div>
                )}
              </div>

              <div className="text-white mb-2">
                <div className="badge bg-white bg-opacity-25 backdrop-blur mb-2 border border-white border-opacity-25">
                  {getCategoryName(selectedBook.id_kategori)}
                </div>
                <h1 className="fw-bold display-6 mb-1 text-shadow">{selectedBook.judul}</h1>
                <p className="fs-5 opacity-90 mb-0">
                  <User size={18} className="me-2" />
                  {selectedBook.pengarang}
                </p>
              </div>
            </div>
          </div>

          {/* Modal Body */}
          <div className="modal-body p-5" style={{ marginTop: '20px' }}>
            <div className="row g-4 mb-5">
              <div className="col-md-3 col-6">
                <div className="p-3 rounded-4 h-100" style={{ background: '#f8f9fa' }}>
                  <small className="text-muted d-block fw-bold mb-1" style={{ fontSize: '0.75rem' }}>PENERBIT</small>
                  <div className="d-flex align-items-center gap-2 text-dark fw-bold">
                    <Printer size={18} className="text-primary" /> {selectedBook.penerbit}
                  </div>
                </div>
              </div>
              <div className="col-md-3 col-6">
                <div className="p-3 rounded-4 h-100" style={{ background: '#f8f9fa' }}>
                  <small className="text-muted d-block fw-bold mb-1" style={{ fontSize: '0.75rem' }}>TAHUN TERBIT</small>
                  <div className="d-flex align-items-center gap-2 text-dark fw-bold">
                    <Calendar size={18} className="text-primary" /> {selectedBook.tahun_terbit}
                  </div>
                </div>
              </div>
              <div className="col-md-3 col-6">
                <div className="p-3 rounded-4 h-100" style={{ background: '#f8f9fa' }}>
                  <small className="text-muted d-block fw-bold mb-1" style={{ fontSize: '0.75rem' }}>ISBN</small>
                  <div className="d-flex align-items-center gap-2 text-dark fw-bold">
                    <Zap size={18} className="text-primary" /> {selectedBook.isbn}
                  </div>
                </div>
              </div>
              <div className="col-md-3 col-6">
                <div className="p-3 rounded-4 h-100" style={{ background: '#f8f9fa' }}>
                  <small className="text-muted d-block fw-bold mb-1" style={{ fontSize: '0.75rem' }}>LOKASI RAK</small>
                  <div className="d-flex align-items-center gap-2 text-dark fw-bold">
                    <MapPin size={18} className="text-primary" /> {selectedBook.lokasi_rak || '-'}
                  </div>
                </div>
              </div>
            </div>

            <div className="row g-5">
              <div className="col-lg-8">
                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <FileText size={22} className="text-primary" /> Sinopsis Buku
                </h5>
                <div className="p-4 rounded-4" style={{ background: '#fff', border: '1px solid #eee' }}>
                  {selectedBook.deskripsi ? (
                    <p className="text-secondary mb-0" style={{ lineHeight: '1.8', textAlign: 'justify', fontSize: '1.05rem' }}>
                      {selectedBook.deskripsi}
                    </p>
                  ) : (
                    <div className="text-center text-muted py-4 opacity-50">
                      <Info size={40} className="mb-2" />
                      <p>Belum ada sinopsis/deskripsi untuk buku ini.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-lg-4">
                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <Activity size={22} className="text-success" /> Status Ketersediaan
                </h5>

                <div className="card border-0 shadow-sm rounded-4 mb-4" style={{ background: isAvailable ? '#f0fdf4' : '#fef2f2' }}>
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="fw-bold text-dark">Status Stok</span>
                      <span className={`badge rounded-pill px-3 py-2 ${isAvailable ? 'bg-success' : 'bg-danger'}`}>
                        {isAvailable ? "Tersedia" : "Habis"}
                      </span>
                    </div>
                    <div className="d-flex align-items-end gap-2 mb-2">
                      <h2 className={`fw-bold mb-0 ${isAvailable ? 'text-success' : 'text-danger'}`}>{selectedBook.stok}</h2>
                      <small className="text-muted mb-1">buku tersedia di rak</small>
                    </div>
                    <div className="progress rounded-pill" style={{ height: '6px', background: 'rgba(0,0,0,0.05)' }}>
                      <div
                        className={`progress-bar ${isAvailable ? 'bg-success' : 'bg-danger'}`}
                        style={{ width: `${Math.min(100, (selectedBook.stok / 20) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="d-grid gap-2">
                  <button
                    className="btn btn-outline-primary py-3 rounded-4 fw-bold d-flex align-items-center justify-content-center gap-2"
                    onClick={() => toggleFavorite(selectedBook.id_buku)}
                  >
                    <Heart size={20} fill={favoriteBooks.includes(selectedBook.id_buku) ? "currentColor" : "none"} />
                    {favoriteBooks.includes(selectedBook.id_buku) ? "Hapus dari Favorit" : "Simpan ke Favorit"}
                  </button>
                  <button
                    className="btn btn-primary py-3 rounded-4 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                    onClick={() => {
                      openEditModal(selectedBook);
                      closeModal();
                    }}
                  >
                    <Edit2 size={20} /> Edit Data Buku
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

  // ========== MAIN RENDER ==========
  return (
    <div className={`min-vh-100 ${darkMode ? 'bg-dark text-white' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50'}`}>
      <NotificationDisplay />

      <div className="container-fluid p-4">

        {/* ===== HEADER ===== */}
        <div
          className="rounded-5 p-5 mb-5 shadow-2xl position-relative overflow-hidden animate__animated animate__fadeInDown"
          style={{
            background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #9333ea 100%)",
            color: "white",
          }}
        >
          <div
            className="position-absolute w-100 h-100 top-0 start-0"
            style={{
              background: "url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.08\"%3E%3Cpath d=\"M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')",
              opacity: 0.25,
            }}
          />

          <div className="position-relative">
            <div className="row align-items-center">
              <div className="col-lg-8">
                <div className="d-flex align-items-center gap-4 mb-3">
                  <div
                    className="p-4 rounded-5"
                    style={{
                      background: "linear-gradient(135deg, rgba(255,255,255,0.25), rgba(255,255,255,0.1))",
                      backdropFilter: "blur(10px)",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
                    }}
                  >
                    <Library size={60} />
                  </div>
                  <div>
                    <h1 className="fw-bold mb-2 display-5">📚 Perpustakaan Digital</h1>
                    <p className="mb-0 fs-5 opacity-90">
                      Kelola koleksi buku dengan sistem manajemen modern dan elegan
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-lg-4 text-end">
                <div className="d-flex flex-column gap-2">
                  <button
                    onClick={() => {
                      setShowAddModal(true);
                      setFormErrors({});
                    }}
                    className="btn btn-lg px-5 py-3 fw-bold rounded-4 shadow-lg"
                    style={{
                      background: "linear-gradient(135deg, #22d3ee, #6366f1)",
                      color: "white",
                      border: "none",
                    }}
                  >
                    <Plus size={24} className="me-2" />
                    Tambah Buku Baru
                  </button>

                  <div className="d-flex gap-2">
                    <button
                      onClick={() => fetchBooks(true)}
                      disabled={refreshing}
                      className="btn rounded-3 shadow-sm flex-grow-1"
                      style={{ background: "rgba(255,255,255,0.2)", color: "white" }}
                    >
                      <RefreshCw size={18} className={refreshing ? "spin" : ""} /> Refresh
                    </button>
                    <button
                      onClick={() => setShowStats(!showStats)}
                      className="btn rounded-3 shadow-sm"
                      style={{ background: "rgba(255,255,255,0.2)", color: "white" }}
                    >
                      <BarChart3 size={18} />
                    </button>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className="btn rounded-3 shadow-sm"
                      style={{ background: "rgba(255,255,255,0.2)", color: "white" }}
                    >
                      {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== ANALYTICS DASHBOARD ===== */}
        {showStats && (
          <div className="mb-4 animate__animated animate__fadeIn">
            <div className="card border-0 shadow-lg rounded-5 overflow-hidden">
              <div className="card-body p-5">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                    <PieChart size={24} className="text-primary" />
                    Analytics Dashboard
                  </h5>
                  <button onClick={() => setShowStats(false)} className="btn btn-sm btn-light rounded-3 shadow-sm">
                    <X size={16} />
                  </button>
                </div>

                <div className="row g-4">
                  <div className="col-md-3">
                    <div className="card border-0 rounded-4 h-100 shadow-md position-relative overflow-hidden"
                      style={{ background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)", color: "white" }}>
                      <div className="position-absolute top-0 start-0 w-100 h-100"
                        style={{ background: "radial-gradient(circle at top right, rgba(255,255,255,0.2), transparent 60%)" }} />
                      <div className="card-body p-4 position-relative">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div className="p-3 rounded-4" style={{ background: "rgba(255,255,255,0.2)" }}>
                            <Library size={24} color="white" />
                          </div>
                          <span className="badge bg-white bg-opacity-25 rounded-pill">Total</span>
                        </div>
                        <h3 className="fw-bold mb-1">{stats.totalBooks}</h3>
                        <p className="mb-0 small opacity-90">Judul Buku Terdaftar</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div className="card border-0 rounded-4 h-100 shadow-md position-relative overflow-hidden"
                      style={{ background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", color: "white" }}>
                      <div className="position-absolute top-0 start-0 w-100 h-100"
                        style={{ background: "radial-gradient(circle at top right, rgba(255,255,255,0.2), transparent 60%)" }} />
                      <div className="card-body p-4 position-relative">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div className="p-3 rounded-4" style={{ background: "rgba(255,255,255,0.2)" }}>
                            <Package size={24} color="white" />
                          </div>
                          <span className="badge bg-white bg-opacity-25 rounded-pill">Fisik</span>
                        </div>
                        <h3 className="fw-bold mb-1">{stats.totalStock}</h3>
                        <p className="mb-0 small opacity-90">Total Stok Buku</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div className="card border-0 rounded-4 h-100 shadow-md position-relative overflow-hidden"
                      style={{ background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)", color: "white" }}>
                      <div className="position-absolute top-0 start-0 w-100 h-100"
                        style={{ background: "radial-gradient(circle at top right, rgba(255,255,255,0.2), transparent 60%)" }} />
                      <div className="card-body p-4 position-relative">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div className="p-3 rounded-4" style={{ background: "rgba(255,255,255,0.2)" }}>
                            <AlertCircle size={24} color="white" />
                          </div>
                          <span className="badge bg-white bg-opacity-25 rounded-pill">Alert</span>
                        </div>
                        <h3 className="fw-bold mb-1">{stats.outOfStock}</h3>
                        <p className="mb-0 small opacity-90">Buku Stok Habis</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div className="card border-0 rounded-4 h-100 shadow-md position-relative overflow-hidden"
                      style={{ background: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)", color: "white" }}>
                      <div className="position-absolute top-0 start-0 w-100 h-100"
                        style={{ background: "radial-gradient(circle at top right, rgba(255,255,255,0.2), transparent 60%)" }} />
                      <div className="card-body p-4 position-relative">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div className="p-3 rounded-4" style={{ background: "rgba(255,255,255,0.2)" }}>
                            <TrendingUp size={24} color="white" />
                          </div>
                          <span className="badge bg-white bg-opacity-25 rounded-pill">Avg</span>
                        </div>
                        <h3 className="fw-bold mb-1">{stats.avgStock}</h3>
                        <p className="mb-0 small opacity-90">Rata-rata Stok/Judul</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== FILTER & SEARCH TOOLBAR ===== */}
        <div className="card border-0 shadow-lg rounded-5 mb-4 overflow-hidden">
          <div className="card-body p-4">
            <div className="row g-3 align-items-center">
              <div className="col-md-4">
                <div className="position-relative">
                  <Search
                    className="position-absolute"
                    size={20}
                    style={{ left: "20px", top: "50%", transform: "translateY(-50%)", color: "#667eea" }}
                  />
                  <input
                    type="text"
                    className="form-control form-control-lg ps-5 py-3 rounded-4 border-2"
                    style={{ borderColor: "#e5e7eb" }}
                    placeholder="🔍 Cari judul, pengarang, atau ISBN..."
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  />
                </div>
              </div>

              <div className="col-md-2">
                <select
                  className="form-select form-select-lg py-3 rounded-4 border-2"
                  style={{ borderColor: "#e5e7eb" }}
                  value={filterCategory}
                  onChange={(e) => { setFilterCategory(e.target.value); setCurrentPage(1); }}
                >
                  <option value="all">📚 Semua Kategori</option>
                  {kategoriList.map((kat) => (
                    <option key={kat.id_kategori || kat.id} value={kat.id_kategori || kat.id}>
                      {kat.nama_kategori || kat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-2">
                <select
                  className="form-select form-select-lg py-3 rounded-4 border-2"
                  style={{ borderColor: "#e5e7eb" }}
                  value={filterStatus}
                  onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
                >
                  <option value="all">📋 Semua Status</option>
                  <option value="Tersedia">✅ Tersedia</option>
                  <option value="Habis">❌ Habis</option>
                </select>
              </div>

              <div className="col-md-2">
                <select
                  className="form-select form-select-lg py-3 rounded-4 border-2"
                  style={{ borderColor: "#e5e7eb" }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="terbaru">⬇️ Terbaru</option>
                  <option value="terlama">⬆️ Terlama</option>
                  <option value="judul_az">A → Z</option>
                  <option value="judul_za">Z → A</option>
                  <option value="stok_tinggi">📊 Stok Tinggi</option>
                  <option value="favorit">❤️ Favorit</option>
                </select>
              </div>

              <div className="col-md-2">
                <div className="d-flex gap-2">
                  <div className="btn-group flex-grow-1 shadow-sm rounded-4">
                    <button
                      className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-light'}`}
                      onClick={() => setViewMode('grid')}
                    >
                      <Grid size={18} />
                    </button>
                    <button
                      className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-light'}`}
                      onClick={() => setViewMode('list')}
                    >
                      <List size={18} />
                    </button>
                  </div>
                  <button
                    className="btn btn-outline-secondary rounded-3"
                    onClick={() => {
                      setSearchTerm(""); setFilterCategory("all");
                      setFilterStatus("all"); setSortBy("terbaru"); setCurrentPage(1);
                    }}
                    title="Reset Filter"
                  >
                    🔄
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3">
              <small className="text-muted">
                📊 Menampilkan <strong className="text-primary">{paginatedBooks.length}</strong> dari{" "}
                <strong className="text-primary">{sortedAndFilteredBooks.length}</strong> buku
                {favoriteBooks.length > 0 && (
                  <> • <Heart size={14} className="text-danger" /> <strong>{favoriteBooks.length}</strong> favorit</>
                )}
              </small>
            </div>
          </div>
        </div>

        {/* ===== BOOKS DISPLAY ===== */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted fs-5">Memuat koleksi buku...</p>
          </div>
        ) : paginatedBooks.length > 0 ? (
          <>
            {/* GRID VIEW */}
            {viewMode === 'grid' && (
              <div className="row g-4 mb-5">
                {paginatedBooks.map((book) => {
                  const imageUrl = book.gambar
                    ? (book.gambar.startsWith('/uploads')
                      ? `http://localhost:3000${book.gambar}`
                      : `http://localhost:3000/uploads/${book.gambar}`)
                    : null;

                  return (
                    <div className="col-md-6 col-lg-4 col-xl-3" key={book.id_buku}>
                      <div
                        className="card border-0 h-100 rounded-5 overflow-hidden shadow-lg hover-lift-lg animate__animated animate__fadeInUp"
                        style={{
                          transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                          background: "linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)",
                          cursor: "pointer",
                        }}
                      >
                        <div className="position-relative overflow-hidden" style={{ height: "280px" }}>
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={book.judul}
                              className="w-100 h-100 object-fit-cover hover-scale"
                              onClick={() => openModal(book)}
                              onError={(e) => {
                                e.target.src = FALLBACK_IMAGE;  // ✅ Pakai fallback yang sama
                                e.target.onerror = null;
                              }}
                            />
                          ) : (
                            <div
                              className="w-100 h-100 d-flex align-items-center justify-content-center"
                              style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                              onClick={() => openModal(book)}
                            >
                              <div className="text-center">
                                <Book size={70} color="white" className="opacity-50" />
                                <p className="text-white small mt-2 mb-0">No Cover</p>
                              </div>
                            </div>
                          )}

                          <div className="position-absolute top-0 start-0 m-3">
                            <span
                              className="badge rounded-pill px-3 py-2 fw-bold shadow-lg"
                              style={{
                                background: book.stok > 0
                                  ? "linear-gradient(135deg, #10b981, #059669)"
                                  : "linear-gradient(135deg, #ef4444, #dc2626)",
                                color: "white",
                              }}
                            >
                              {book.stok > 0 ? "✅ Tersedia" : "❌ Habis"}
                            </span>
                          </div>

                          <button
                            className="btn btn-light position-absolute top-0 end-0 m-3 rounded-circle p-2 shadow-lg"
                            onClick={(e) => { e.stopPropagation(); toggleFavorite(book.id_buku); }}
                          >
                            <Heart
                              size={18}
                              fill={favoriteBooks.includes(book.id_buku) ? "#ef4444" : "none"}
                              color={favoriteBooks.includes(book.id_buku) ? "#ef4444" : "#6b7280"}
                            />
                          </button>
                        </div>

                        <div className="card-body p-4">
                          <div className="mb-3">
                            <span className="badge rounded-pill px-3 py-1 fw-bold" style={{ background: "#667eea", color: "#ffffff" }}>
                              {getCategoryName(book.id_kategori)}
                            </span>
                          </div>

                          <h5 className="fw-bold text-dark mb-2 text-truncate-2" style={{ lineHeight: "1.4", minHeight: "3em" }}>
                            {book.judul}
                          </h5>

                          <p className="text-muted small mb-3">
                            oleh <span className="fw-semibold text-primary">{book.pengarang}</span>
                          </p>

                          <div className="d-flex justify-content-around py-3 rounded-3 mb-3" style={{ background: "#f3f4f6" }}>
                            <div className="text-center">
                              <small className="text-muted d-block fw-bold">STOK</small>
                              <span className="fw-bold text-success">{book.stok}</span>
                            </div>
                            <div className="vr opacity-25"></div>
                            <div className="text-center">
                              <small className="text-muted d-block fw-bold">TAHUN</small>
                              <span className="fw-bold text-dark">{book.tahun_terbit}</span>
                            </div>
                            <div className="vr opacity-25"></div>
                            <div className="text-center">
                              <small className="text-muted d-block fw-bold">RATING</small>
                              <div className="d-flex justify-content-center">
                                <Star size={14} fill="#fbbf24" color="#f59e0b" />
                                <span className="fw-bold text-dark ms-1">4.0</span>
                              </div>
                            </div>
                          </div>

                          <div className="d-flex gap-2">
                            <button
                              className="btn flex-grow-1 rounded-3 fw-bold text-white shadow-sm"
                              style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", border: "none" }}
                              onClick={() => openModal(book)}
                            >
                              <Eye size={16} className="me-1" /> Detail
                            </button>
                            <button
                              className="btn btn-light rounded-3 border-2 fw-bold"
                              style={{ borderColor: "#e5e7eb" }}
                              onClick={() => openEditModal(book)}
                            >
                              <Edit2 size={16} style={{ color: "#667eea" }} />
                            </button>
                            <button
                              className="btn btn-light rounded-3 border-2 fw-bold"
                              style={{ borderColor: "#fee2e2" }}
                              onClick={() => handleDelete(book.id_buku)}
                            >
                              <Trash2 size={16} color="#dc2626" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* LIST VIEW */}
            {viewMode === 'list' && (
              <div className="mb-5">
                {paginatedBooks.map((book) => {
                  const imageUrl = book.gambar
                    ? (book.gambar.startsWith('/uploads')
                      ? `http://localhost:3000${book.gambar}`
                      : `http://localhost:3000/uploads/${book.gambar}`)
                    : null;

                  return (
                    <div key={book.id_buku} className="card border-0 shadow-lg rounded-4 mb-3 overflow-hidden hover-lift animate__animated animate__fadeInRight">
                      <div className="card-body p-0">
                        <div className="row g-0">
                          <div className="col-md-2">
                            <div style={{ height: "200px", overflow: "hidden" }}>
                              {imageUrl ? (
                                <img src={imageUrl} alt={book.judul} className="w-100 h-100 object-fit-cover"
                                  onError={(e) => { e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover'; }} />
                              ) : (
                                <div className="w-100 h-100 d-flex align-items-center justify-content-center"
                                  style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}>
                                  <Book size={50} color="white" className="opacity-50" />
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="col-md-7 p-4">
                            <div className="mb-2">
                              <span className="badge bg-primary rounded-pill px-3 py-1">
                                {getCategoryName(book.id_kategori)}
                              </span>
                            </div>
                            <h4 className="fw-bold mb-2">{book.judul}</h4>
                            <p className="text-muted mb-3">
                              oleh <strong>{book.pengarang}</strong> • {book.penerbit} • {book.tahun_terbit}
                            </p>
                            <div className="d-flex gap-4 small">
                              <div><strong>ISBN:</strong> {book.isbn}</div>
                              <div>
                                <strong>Stok:</strong>{" "}
                                <span className={book.stok > 0 ? "text-success" : "text-danger"}>{book.stok}</span>
                              </div>
                              {book.lokasi_rak && <div><strong>Lokasi:</strong> {book.lokasi_rak}</div>}
                            </div>
                          </div>

                          <div className="col-md-3 p-4 d-flex flex-column justify-content-center gap-2 bg-light">
                            <button className="btn btn-primary rounded-3 fw-bold" onClick={() => openModal(book)}>
                              <Eye size={18} /> Detail
                            </button>
                            <button className="btn btn-outline-primary rounded-3 fw-bold" onClick={() => openEditModal(book)}>
                              <Edit2 size={18} /> Edit
                            </button>
                            <button className="btn btn-outline-danger rounded-3 fw-bold" onClick={() => handleDelete(book.id_buku)}>
                              <Trash2 size={18} /> Hapus
                            </button>
                            <button className="btn btn-outline-secondary rounded-3 fw-bold" onClick={() => toggleFavorite(book.id_buku)}>
                              <Heart size={18} fill={favoriteBooks.includes(book.id_buku) ? "currentColor" : "none"} /> Favorit
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ===== PAGINATION ===== */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center align-items-center gap-2 mb-5">
                <button
                  className="btn btn-light border-2 rounded-4 px-4 py-3 shadow-sm"
                  style={{ borderColor: "#e5e7eb" }}
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={20} />
                </button>

                {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 7) pageNum = i + 1;
                  else if (currentPage <= 4) pageNum = i + 1;
                  else if (currentPage >= totalPages - 3) pageNum = totalPages - 6 + i;
                  else pageNum = currentPage - 3 + i;

                  return (
                    <button
                      key={pageNum}
                      className={`btn rounded-4 px-4 py-3 fw-bold shadow-sm ${currentPage === pageNum ? "btn-primary text-white" : "btn-light border-2"}`}
                      style={currentPage === pageNum
                        ? { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", border: "none" }
                        : { borderColor: "#e5e7eb" }}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  className="btn btn-light border-2 rounded-4 px-4 py-3 shadow-sm"
                  style={{ borderColor: "#e5e7eb" }}
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight size={20} />
                </button>

                <span className="text-muted small ms-3 fw-bold">
                  Halaman {currentPage} dari {totalPages}
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-5">
            <div className="mb-4">
              <BookOpen size={100} style={{ color: "#e5e7eb" }} />
            </div>
            <h3 className="fw-bold text-muted mb-3">📚 Tidak Ada Buku Ditemukan</h3>
            <p className="text-muted mb-4">Coba ubah filter atau kata kunci pencarian Anda</p>
            <button
              className="btn btn-primary rounded-3 px-5 py-3"
              onClick={() => { setSearchTerm(""); setFilterCategory("all"); setFilterStatus("all"); }}
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>

      {/* ===== MODALS ===== */}
      <BookFormModal
        isOpen={showAddModal}
        isEdit={false}
        data={newBook}
        formErrors={formErrors}
        categories={kategoriList}
        selectedFile={selectedFile}
        imagePreview={imagePreview}
        onClose={() => { setShowAddModal(false); resetFileState(); }}
        onSubmit={handleAddBook}
        onInputChange={(field, value) => handleInputChange(field, value, false)}
        onDataChange={setNewBook}
        onFileChange={handleFileChange}
      />

      <BookFormModal
        isOpen={showEditModal}
        isEdit={true}
        data={editData}
        formErrors={formErrors}
        categories={kategoriList}
        selectedFile={selectedFile}
        imagePreview={imagePreview}
        onClose={() => { setShowEditModal(false); resetFileState(); }}
        onSubmit={handleUpdateBook}
        onInputChange={(field, value) => handleInputChange(field, value, true)}
        onDataChange={setEditData}
        onFileChange={handleFileChange}
      />

      <BookDetailModal />

      <style>{`
        @import url('https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css');

        .text-truncate-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .hover-lift {
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .hover-lift:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(102, 126, 234, 0.3) !important;
        }

        .hover-lift-lg:hover {
          transform: translateY(-12px) scale(1.02);
          box-shadow: 0 30px 60px rgba(102, 126, 234, 0.4) !important;
        }

        .hover-scale:hover { transform: scale(1.1); }

        .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); }

        .backdrop-blur { backdrop-filter: blur(10px); }

        .bg-gradient-to-br {
          background: linear-gradient(to bottom right, var(--tw-gradient-stops));
        }

        .from-slate-50 {
          --tw-gradient-from: #f8fafc;
          --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to, rgba(248, 250, 252, 0));
        }

        .via-blue-50 {
          --tw-gradient-stops: var(--tw-gradient-from), #eff6ff, var(--tw-gradient-to, rgba(239, 246, 255, 0));
        }

        .to-indigo-50 { --tw-gradient-to: #eef2ff; }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        input:focus, select:focus, textarea:focus {
          border-color: #667eea !important;
          box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.25) !important;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .object-fit-cover { object-fit: cover; }
      `}</style>
    </div>
  );
};

export default DataBuku;