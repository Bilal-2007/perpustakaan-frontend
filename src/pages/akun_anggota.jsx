import { useState, useEffect, useCallback, useRef } from "react";
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Mail,
  CheckCircle,
  Lock,
  User,
  Phone,
  MapPin,
  Calendar,
  Copy,
  Check,
  X,
} from "lucide-react";

// ===== MODAL COMPONENTS (Form Anggota) =====
const MemberFormModal = ({
  showModal,
  modalType,
  formData,
  formErrors,
  loading,
  handleFormChange,
  handleSubmit,
  closeModal,
  getStatusColor
}) => {
  if (!showModal) return null;

  // Cek apakah ini mode Edit atau Tambah
  const isEditMode = modalType === "editAnggota";

  return (
    <div
      className="modal show d-block"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.85)",
        backdropFilter: "blur(8px)",
        animation: "fadeIn 0.3s ease",
        zIndex: 1050
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div
          className="modal-content border-0 shadow-lg rounded-4"
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)",
          }}
        >
          <div className="modal-header border-0 p-4 pb-2">
            <div>
              <h5 className="fw-bold mb-1">
                {isEditMode
                  ? "✏️ Edit Data Anggota"
                  : "✨ Tambah Anggota Baru"}
              </h5>
              <p className="text-muted small mb-0">
                {isEditMode
                  ? "Perbarui informasi & status anggota"
                  : "Tambahkan anggota baru (Otomatis Aktif)"}
              </p>
            </div>
            <button
              type="button"
              className="btn-close"
              onClick={closeModal}
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">

              {/* Nama Anggota */}
              <div className="mb-3">
                <label className="form-label small fw-bold d-flex align-items-center gap-2">
                  <User size={16} style={{ color: "#667eea" }} />
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  className={`form-control p-3 rounded-3 border-2 ${formErrors.nama ? "border-danger" : "border-light"}`}
                  placeholder="Masukkan nama anggota"
                  value={formData.nama}
                  onChange={(e) => handleFormChange("nama", e.target.value)}
                  disabled={loading}
                />
                {formErrors.nama && <small className="text-danger d-block mt-1">{formErrors.nama}</small>}
              </div>

              {/* Email */}
              <div className="mb-3">
                <label className="form-label small fw-bold d-flex align-items-center gap-2">
                  <Mail size={16} style={{ color: "#667eea" }} />
                  Email
                </label>
                <input
                  type="email"
                  className={`form-control p-3 rounded-3 border-2 ${formErrors.email ? "border-danger" : "border-light"}`}
                  placeholder="anggota@example.com"
                  value={formData.email}
                  onChange={(e) => handleFormChange("email", e.target.value)}
                  disabled={loading}
                />
                {formErrors.email && <small className="text-danger d-block mt-1">{formErrors.email}</small>}
              </div>

              {/* Password */}
              <div className="mb-3">
                <label className="form-label small fw-bold d-flex align-items-center gap-2">
                  <Lock size={16} style={{ color: "#667eea" }} />
                  Password
                </label>
                <input
                  type="password"
                  className={`form-control p-3 rounded-3 border-2 ${formErrors.password ? "border-danger" : "border-light"}`}
                  placeholder={isEditMode ? "Kosongkan jika tidak ingin mengubah password" : "Buat password baru"}
                  value={formData.password ?? ""}
                  onChange={(e) => handleFormChange("password", e.target.value)}
                  disabled={loading}
                  required={!isEditMode}
                />
                {formErrors.password && <small className="text-danger d-block mt-1">{formErrors.password}</small>}
                {isEditMode && (
                  <small className="text-muted d-block mt-1" style={{ fontSize: '0.75rem' }}>
                    *Biarkan kosong jika password tidak diganti
                  </small>
                )}
              </div>

              {/* Nomor Telepon */}
              <div className="mb-3">
                <label className="form-label small fw-bold d-flex align-items-center gap-2">
                  <Phone size={16} style={{ color: "#667eea" }} />
                  Nomor Telepon
                </label>
                <input
                  type="tel"
                  className={`form-control p-3 rounded-3 border-2 ${formErrors.no_telepon ? "border-danger" : "border-light"}`}
                  placeholder="08xxxxxxxxxx"
                  value={formData.no_telepon}
                  onChange={(e) => handleFormChange("no_telepon", e.target.value)}
                  disabled={loading}
                />
                {formErrors.no_telepon && <small className="text-danger d-block mt-1">{formErrors.no_telepon}</small>}
              </div>

              {/* Alamat */}
              <div className="mb-3">
                <label className="form-label small fw-bold d-flex align-items-center gap-2">
                  <MapPin size={16} style={{ color: "#667eea" }} />
                  Alamat
                </label>
                <textarea
                  className={`form-control p-3 rounded-3 border-2 ${formErrors.alamat ? "border-danger" : "border-light"}`}
                  placeholder="Masukkan alamat lengkap"
                  rows="3"
                  value={formData.alamat}
                  onChange={(e) => handleFormChange("alamat", e.target.value)}
                  disabled={loading}
                />
                {formErrors.alamat && <small className="text-danger d-block mt-1">{formErrors.alamat}</small>}
              </div>

              {/* 🔥 PERUBAHAN DI SINI:
                  Tanggal Bergabung HANYA MUNCUL jika BUKAN mode edit (!isEditMode)
              */}
              {!isEditMode && (
                <div className="mb-3">
                  <label className="form-label small fw-bold d-flex align-items-center gap-2">
                    <Calendar size={16} style={{ color: "#667eea" }} />
                    Tanggal Bergabung
                  </label>
                  <input
                    type="date"
                    className={`form-control p-3 rounded-3 border-2 ${formErrors.tanggal_daftar ? "border-danger" : "border-light"}`}
                    value={formData.tanggal_daftar}
                    onChange={(e) => handleFormChange("tanggal_daftar", e.target.value)}
                    disabled={loading}
                  />
                  {formErrors.tanggal_daftar && (
                    <small className="text-danger d-block mt-1">
                      {formErrors.tanggal_daftar}
                    </small>
                  )}
                </div>
              )}

              {/* Status (HANYA MUNCUL JIKA EDIT) */}
              {isEditMode && (
                <div
                  className="mb-4 p-4 rounded-4 position-relative overflow-hidden"
                  style={{
                    background: "rgba(255,255,255,0.75)",
                    backdropFilter: "blur(15px)",
                    border: "1px solid rgba(255,255,255,0.3)",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
                  }}
                >
                  {/* Header */}
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="p-2 rounded-3"
                      style={{
                        background: "linear-gradient(135deg,#667eea,#764ba2)",
                        color: "white",
                      }}
                    >
                      <CheckCircle size={16} />
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">Status Keanggotaan</h6>
                      <small className="text-muted" style={{ fontSize: "0.8rem" }}>
                        Jika dinonaktifkan, anggota tidak dapat login ke sistem.
                      </small>
                    </div>
                  </div>

                  {/* Toggle Container */}
                  <div
                    className="d-flex p-2 rounded-4 position-relative"
                    style={{
                      background: "#f8f9ff",
                      border: "1px solid #e0e7ff",
                    }}
                  >
                    {/* Active Button */}
                    <button
                      type="button"
                      className="flex-fill border-0 fw-semibold rounded-4 position-relative"
                      style={{
                        padding: "12px",
                        background:
                          formData.status === "Aktif"
                            ? "linear-gradient(135deg,#10b981,#34d399)"
                            : "transparent",
                        color:
                          formData.status === "Aktif" ? "white" : "#555",
                        transition: "all 0.3s ease",
                        transform:
                          formData.status === "Aktif"
                            ? "scale(1.05)"
                            : "scale(1)",
                        boxShadow:
                          formData.status === "Aktif"
                            ? "0 8px 20px rgba(16,185,129,0.3)"
                            : "none",
                      }}
                      onClick={() => handleFormChange("status", "Aktif")}
                      disabled={loading}
                    >
                      ✅ Aktif
                    </button>

                    {/* Nonaktif Button */}
                    <button
                      type="button"
                      className="flex-fill border-0 fw-semibold rounded-4 position-relative"
                      style={{
                        padding: "12px",
                        background:
                          formData.status === "Nonaktif"
                            ? "linear-gradient(135deg,#ef4444,#f87171)"
                            : "transparent",
                        color:
                          formData.status === "Nonaktif"
                            ? "white"
                            : "#555",
                        transition: "all 0.3s ease",
                        transform:
                          formData.status === "Nonaktif"
                            ? "scale(1.05)"
                            : "scale(1)",
                        boxShadow:
                          formData.status === "Nonaktif"
                            ? "0 8px 20px rgba(239,68,68,0.3)"
                            : "none",
                      }}
                      onClick={() => handleFormChange("status", "Nonaktif")}
                      disabled={loading}
                    >
                      ❌ Nonaktif
                    </button>
                  </div>

                  {/* Status Indicator */}
                  <div className="mt-3 text-center">
                    <span
                      className="fw-bold"
                      style={{
                        color:
                          formData.status === "Aktif"
                            ? "#10b981"
                            : "#ef4444",
                        transition: "all 0.3s",
                      }}
                    >
                      {formData.status === "Aktif"
                        ? "🟢 Anggota Diaktifkan"
                        : "🔴 Anggota Dinonaktifkan"}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer border-0 p-4 pt-0 gap-2">
              <button
                type="button"
                className="btn btn-light px-4 py-2 fw-bold rounded-3"
                onClick={closeModal}
                disabled={loading}
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn btn-primary px-4 py-2 fw-bold rounded-3 text-white shadow-sm"
                style={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  border: "none",
                }}
                disabled={loading}
              >
                {isEditMode ? "✏️ Simpan Perubahan" : "🚀 Tambah Anggota"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );

};

const DataAnggota = () => {
  // ===== STATE MANAGEMENT =====
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("nama");
  const [selectedMember, setSelectedMember] = useState(null);

  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  const [formData, setFormData] = useState({
    id_anggota: "",
    nama: "",
    email: "",
    password: "",
    no_telepon: "",
    alamat: "",
    tanggal_daftar: new Date().toISOString().split("T")[0],
    status: "Aktif",
  });

  const [formErrors, setFormErrors] = useState({});

  // Fetch members function
  const fetchMembers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:3000/api/anggota/", {
        headers: {
          "Authorization": `Bearer ${token}`
        },
      });

      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setMembers(result.data);
      } else {
        console.error("Gagal ambil data:", result.message);
        setMembers([]);
      }
    } catch (error) {
      console.error("Koneksi Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  // ===== NOTIFICATION SYSTEM =====
  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    const timer = setTimeout(() => {
      setNotification({ show: false, message: "", type: "" });
    }, 3500);
    return () => clearTimeout(timer);
  };

  // ===== VALIDATION =====
  const validateForm = (data) => {
    const errors = {};
    if (!data.nama?.trim()) errors.nama = "Nama anggota harus diisi";

    if (!data.email?.trim()) {
      errors.email = "Email harus diisi";
    } else if (!data.email.includes("@")) {
      errors.email = "Email tidak valid";
    }

    // Validasi Password: Wajib jika Tambah Baru, Opsional jika Edit
    if (modalType !== "editAnggota" && !data.password?.trim()) {
      errors.password = "Password harus diisi untuk anggota baru";
    }

    if (!data.no_telepon?.trim()) errors.no_telepon = "Nomor telepon harus diisi";
    if (!data.alamat?.trim()) errors.alamat = "Alamat harus diisi";
    if (!data.tanggal_daftar?.trim()) errors.tanggal_daftar = "Tanggal daftar harus diisi";

    return errors;
  };

  // ===== CRUD OPERATIONS =====
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm(formData);

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const isEdit = modalType === "editAnggota";
    const url = isEdit
      ? `http://localhost:3000/api/anggota/${formData.id_anggota}`
      : "http://localhost:3000/api/anggota/register";
    const method = isEdit ? "PUT" : "POST";

    try {
      const token = localStorage.getItem("token");

      // Payload data yang akan dikirim
      const payload = { ...formData };

      // Jika edit dan password kosong, hapus properti password agar tidak diupdate di backend
      if (isEdit && !payload.password) {
        delete payload.password;
      }

      // Jika tambah baru, paksa status jadi Aktif
      if (!isEdit) {
        payload.status = "Aktif";
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (result.success) {
        showNotification(
          isEdit
            ? "✏️ Data anggota berhasil diperbarui!"
            : "✨ Anggota baru berhasil ditambahkan!",
          "success"
        );
        setShowModal(false);
        setFormErrors({});
        fetchMembers();
      } else {
        showNotification("Error: " + result.message, "danger");
      }
    } catch (error) {
      console.error("Error:", error);
      showNotification("Gagal menyimpan data", "danger");
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("🗑️ Apakah Anda yakin ingin menghapus anggota ini?")) {
      const deleteAsync = async () => {
        try {
          const token = localStorage.getItem("token");
          const response = await fetch(`http://localhost:3000/api/anggota/${id}`, {
            method: "DELETE",
            headers: {
              "Authorization": `Bearer ${token}`
            }
          });

          const result = await response.json();

          if (result.success) {
            showNotification("✅ Anggota berhasil dihapus!", "success");
            fetchMembers(); // Refresh data
          } else {
            showNotification("Gagal: " + result.message, "danger");
          }
        } catch (error) {
          showNotification("Terjadi kesalahan koneksi", "danger");
        }
      };
      deleteAsync();
    }
  };

  // ===== UTILITY FUNCTIONS =====
  const getStatusColor = (status) => {
    return status === "Aktif"
      ? { bg: "#dcfce7", text: "#15803d", label: "✅ Aktif" }
      : { bg: "#fee2e2", text: "#dc2626", label: "❌ Nonaktif" };
  };

  // ===== FILTERING & SORTING =====
  const filteredMembers = () => {
    return members
      .filter((member) => {
        const name = member.nama || "";
        const email = member.email || "";
        const phone = member.no_telepon || "";
        const status = member.status || "";

        // Search Filter
        const matchSearch =
          name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          phone.toLowerCase().includes(searchTerm.toLowerCase());

        // Status Filter
        const matchStatus = filterStatus === "all" || status === filterStatus;

        return matchSearch && matchStatus;
      })
      .sort((a, b) => {
        if (sortBy === "nama")
          return (a.nama || "").localeCompare(b.nama || "");
        if (sortBy === "email")
          return (a.email || "").localeCompare(b.email || "");
        if (sortBy === "terbaru") return b.id_anggota - a.id_anggota;
        return 0;
      });
  };

  const filtered = filteredMembers();
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMembers = filtered.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // ===== MODAL FUNCTIONS =====
  const openModal = (type, item = null) => {
    setModalType(type);
    setFormErrors({});

    if (type === "editAnggota" && item) {
      setFormData({
        id_anggota: item.id_anggota,
        nama: item.nama || "",
        email: item.email || "",
        password: "", // Kosong saat edit
        no_telepon: item.no_telepon || "",
        alamat: item.alamat || "",
        tanggal_daftar: item.tanggal_daftar ? item.tanggal_daftar.split('T')[0] : new Date().toISOString().split("T")[0],
        status: item.status || "Aktif",
      });
    } else {
      setFormData({
        id_anggota: "",
        nama: "",
        email: "",
        password: "",
        no_telepon: "",
        alamat: "",
        tanggal_daftar: new Date().toISOString().split("T")[0],
        status: "Aktif", // Default aktif saat tambah baru
      });
    }

    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType("");
    setSelectedMember(null);
    setFormErrors({});
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setFormErrors((prev) => {
      if (prev[field]) {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      }
      return prev;
    });
  };

  // ===== NOTIFICATION COMPONENT =====
  const NotificationDisplay = () => {
    if (!notification.show) return null;

    return (
      <div
        className={`alert alert-${notification.type} shadow-lg border-0 rounded-4 position-fixed top-0 start-50 translate-middle-x mt-4`}
        style={{
          zIndex: 10000,
          minWidth: "350px",
          animation: "slideDown 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
          background:
            notification.type === "success"
              ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
              : "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
          color: "white",
          border: "none",
        }}
      >
        <div className="d-flex align-items-center gap-3">
          {notification.type === "success" ? (
            <Check size={24} className="flex-shrink-0" />
          ) : (
            <AlertCircle size={24} className="flex-shrink-0" />
          )}
          <div>
            <strong>{notification.message}</strong>
          </div>
          <button
            type="button"
            className="btn-close btn-close-white ms-auto"
            onClick={() =>
              setNotification({ show: false, message: "", type: "" })
            }
          ></button>
        </div>
      </div>
    );
  };

  // ===== DETAIL VIEW MODAL =====
  const MemberDetailModal = ({ member }) => {
    if (!member) return null;

    const statusColor = getStatusColor(member.status);

    return (
      <div
        className="modal show d-block"
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.85)",
          backdropFilter: "blur(8px)",
          zIndex: 1050
        }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div
            className="modal-content border-0 rounded-4 overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)",
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              }}
              className="p-5 position-relative overflow-hidden"
            >
              <div
                style={{
                  position: "absolute",
                  top: "-50%",
                  right: "-10%",
                  width: "300px",
                  height: "300px",
                  background: "rgba(255,255,255,0.1)",
                  borderRadius: "50%",
                }}
              ></div>
              <div className="position-relative d-flex align-items-center justify-content-between">
                <div>
                  <h4 className="fw-bold text-white mb-1">
                    {member.nama}
                  </h4>
                  <p className="text-white-50 mb-0">
                    Bergabung:{" "}
                    {member.tanggal_daftar ? new Date(member.tanggal_daftar).toLocaleDateString(
                      "id-ID"
                    ) : "-"}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={closeModal}
                ></button>
              </div>
            </div>

            <div className="modal-body p-5">
              <div className="row g-3">
                {/* Profile Avatar */}
                <div className="col-12 text-center mb-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{
                      width: "80px",
                      height: "80px",
                      background:
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      color: "white",
                      fontSize: "36px",
                      boxShadow: "0 10px 30px rgba(102, 126, 234, 0.3)",
                    }}
                  >
                    {member.nama?.charAt(0).toUpperCase()}
                  </div>
                </div>

                {/* Info Grid */}
                <div className="col-12">
                  <div
                    className="p-3 rounded-3"
                    style={{ backgroundColor: "#f3f4f6" }}
                  >
                    <small className="text-muted d-block mb-1 fw-bold">
                      EMAIL
                    </small>
                    <strong className="text-dark">{member.email || "-"}</strong>
                  </div>
                </div>
                <div className="col-6">
                  <div
                    className="p-3 rounded-3"
                    style={{ backgroundColor: "#f3f4f6" }}
                  >
                    <small className="text-muted d-block mb-1 fw-bold">
                      TELEPON
                    </small>
                    <strong className="text-dark">
                      {member.no_telepon || "-"}
                    </strong>
                  </div>
                </div>
                <div className="col-6">
                  <div
                    className="p-3 rounded-3"
                    style={{ backgroundColor: "#f3f4f6" }}
                  >
                    <small className="text-muted d-block mb-1 fw-bold">
                      STATUS
                    </small>
                    <span
                      style={{
                        background: statusColor.bg,
                        color: statusColor.text,
                        padding: "4px 12px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: "bold",
                      }}
                    >
                      {statusColor.label}
                    </span>
                  </div>
                </div>

                {/* Alamat */}
                <div className="col-12">
                  <div
                    className="p-3 rounded-3"
                    style={{ backgroundColor: "#f3f4f6" }}
                  >
                    <small className="text-muted d-block mb-1 fw-bold">
                      ALAMAT
                    </small>
                    <p className="text-dark mb-0">{member.alamat || "-"}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer border-0 p-4 gap-2">
              <button
                className="btn btn-light px-4 fw-bold rounded-3"
                onClick={closeModal}
              >
                Tutup
              </button>
              <button
                className="btn btn-primary px-4 fw-bold rounded-3 text-white shadow-sm"
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  border: "none",
                }}
                onClick={() => {
                  closeModal();
                  openModal("editAnggota", member);
                }}
              >
                ✏️ Edit
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <NotificationDisplay />

      {/* HEADER SECTION */}
      <div
        className="rounded-4 p-5 mb-5 shadow-sm position-relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-100px",
            right: "-100px",
            width: "300px",
            height: "300px",
            background: "rgba(255,255,255,0.1)",
            borderRadius: "50%",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            bottom: "-50px",
            left: "-50px",
            width: "200px",
            height: "200px",
            background: "rgba(255,255,255,0.05)",
            borderRadius: "50%",
          }}
        ></div>
        <div className="position-relative">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="fw-bold mb-2 d-flex align-items-center gap-3">
                <div
                  className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    background: "rgba(255,255,255,0.25)",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  <Users size={38} color="#fff" strokeWidth={2.5} />
                </div>
                Manajemen Anggota
              </h2>
              <p className="text-white-50 mb-0 fs-6">
                👥 Kelola semua anggota perpustakaan dengan mudah dan efisien
              </p>
            </div>
            <button
              className="btn btn-light px-4 py-3 fw-bold rounded-3 shadow-sm"
              style={{
                background: "#ffffff",
                color: "#667eea",
              }}
              onClick={() => openModal("addAnggota")}
            >
              <Plus size={20} className="me-2" />
              Tambah Anggota
            </button>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH SECTION */}
      <div className="bg-white rounded-4 p-4 shadow-sm mb-4">
        <div className="row g-3">
          {/* Search */}
          <div className="col-md-6">
            <div className="position-relative">
              <Search
                className="position-absolute"
                size={20}
                style={{
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#667eea",
                }}
              />
              <input
                type="text"
                className="form-control ps-5 py-3 rounded-3 border-2"
                style={{ borderColor: "#e5e7eb" }}
                placeholder="🔍 Cari nama, email, atau nomor telepon..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="col-md-3">
            <select
              className="form-select py-3 rounded-3 border-2"
              style={{ borderColor: "#e5e7eb" }}
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">📋 Semua Status</option>
              <option value="Aktif">✅ Aktif</option>
              <option value="Nonaktif">❌ Nonaktif</option>
            </select>
          </div>

          {/* Sort */}
          <div className="col-md-3">
            <select
              className="form-select py-3 rounded-3 border-2"
              style={{ borderColor: "#e5e7eb" }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="nama">📝 Nama</option>
              <option value="email">✉️ Email</option>
              <option value="terbaru">🆕 Terbaru</option>
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="row g-3 mt-4">
          <div className="col-md-3">
            <div
              className="p-4 rounded-4 text-center"
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
              }}
            >
              <Users size={28} className="mb-2" />
              <h3 className="mb-0 fw-bold">{members.length}</h3>
              <small>Total Anggota</small>
            </div>
          </div>
          <div className="col-md-3">
            <div
              className="p-4 rounded-4 text-center"
              style={{
                background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                color: "white",
              }}
            >
              <CheckCircle size={28} className="mb-2" />
              <h3 className="mb-0 fw-bold">
                {members.filter((a) => a.status === "Aktif").length}
              </h3>
              <small>Anggota Aktif</small>
            </div>
          </div>
          <div className="col-md-3">
            <div
              className="p-4 rounded-4 text-center"
              style={{
                background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                color: "white",
              }}
            >
              <AlertCircle size={28} className="mb-2" />
              <h3 className="mb-0 fw-bold">
                {members.filter((a) => a.status === "Nonaktif").length}
              </h3>
              <small>Anggota Nonaktif</small>
            </div>
          </div>
          <div className="col-md-3">
            <div
              className="p-4 rounded-4 text-center"
              style={{
                background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                color: "white",
              }}
            >
              <Users size={28} className="mb-2" />
              <h3 className="mb-0 fw-bold">{filtered.length}</h3>
              <small>Hasil Filter</small>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-white rounded-4 p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Memuat data anggota...</p>
          </div>
        ) : paginatedMembers.length > 0 ? (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th className="border-0 fw-semibold">👤 Nama</th>
                    <th className="border-0 fw-semibold">✉️ Email</th>
                    <th className="border-0 fw-semibold">📱 Telepon</th>
                    <th className="border-0 fw-semibold">📊 Status</th>
                    <th className="border-0 fw-semibold">⚙️ Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedMembers.map((member) => {
                    const statusColor = getStatusColor(member.status);
                    return (
                      <tr key={member.id_anggota}>
                        <td>
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{
                                width: "45px",
                                height: "45px",
                                background:
                                  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                color: "white",
                                fontSize: "18px",
                                fontWeight: "bold",
                                boxShadow:
                                  "0 4px 12px rgba(102, 126, 234, 0.2)",
                              }}
                            >
                              {member.nama
                                ? member.nama.charAt(0).toUpperCase()
                                : "A"}
                            </div>
                            <div>
                              <div className="fw-semibold text-dark">
                                {member.nama}
                              </div>
                              <small className="text-muted">
                                Daftar:{" "}
                                {member.tanggal_daftar
                                  ? new Date(
                                    member.tanggal_daftar
                                  ).toLocaleDateString("id-ID")
                                  : "-"}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Mail size={16} style={{ color: "#667eea" }} />
                            <span className="text-muted">{member.email}</span>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Phone size={16} style={{ color: "#667eea" }} />
                            <span className="text-muted">
                              {member.no_telepon || "-"}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span
                            className="badge rounded-pill"
                            style={{
                              backgroundColor: statusColor.bg,
                              color: statusColor.text,
                              padding: "8px 12px",
                              fontSize: "12px",
                            }}
                          >
                            {statusColor.label}
                          </span>
                        </td>
                        <td>
                          <div className="btn-group btn-group-sm" role="group">
                            <button
                              className="btn btn-outline-primary rounded-start-3"
                              onClick={() => {
                                setSelectedMember(member);
                                setShowModal(true);
                                setModalType("viewAnggota");
                              }}
                              title="Lihat Detail"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              className="btn btn-outline-warning"
                              onClick={() => openModal("editAnggota", member)}
                              title="Edit"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              className="btn btn-outline-danger rounded-end-3"
                              title="Hapus"
                              onClick={() => handleDelete(member.id_anggota)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center align-items-center gap-2 mt-5">
                <button
                  className="btn btn-light border-2 rounded-3"
                  style={{ borderColor: "#e5e7eb" }}
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={18} />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      className={`btn px-3 rounded-3 fw-bold ${currentPage === page
                        ? "btn-primary text-white"
                        : "btn-light border-2"
                        }`}
                      style={
                        currentPage === page
                          ? {
                            background:
                              "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                            border: "none",
                          }
                          : { borderColor: "#e5e7eb" }
                      }
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  className="btn btn-light border-2 rounded-3"
                  style={{ borderColor: "#e5e7eb" }}
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight size={18} />
                </button>

                <span className="text-muted small ms-3">
                  Halaman {currentPage} dari {totalPages}
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-5">
            <AlertCircle size={64} style={{ color: "#ccc" }} className="mb-3" />
            <h5 className="text-muted fw-bold">
              📭 Tidak Ada Anggota Ditemukan
            </h5>
            <p className="text-muted">
              Sesi anda sudah habis. Silakan login kembali.
            </p>
          </div>
        )}
      </div>

      {/* MODALS */}
      <MemberFormModal
        showModal={showModal && modalType !== "viewAnggota"}
        modalType={modalType}
        formData={formData}
        formErrors={formErrors}
        loading={loading}
        handleFormChange={handleFormChange}
        handleSubmit={handleSubmit}
        closeModal={closeModal}
        getStatusColor={getStatusColor}
      />
      {modalType === "viewAnggota" && selectedMember && (
        <MemberDetailModal member={selectedMember} />
      )}

      {/* GLOBAL STYLES */}
      <style>{`
        @keyframes slideDown {
          from {
            transform: translate(-50%, -100%);
            opacity: 0;
          }
          to {
            transform: translate(-50%, 0);
            opacity: 1;
          }
        }

        input:focus,
        select:focus,
        textarea:focus {
          border-color: #667eea !important;
          box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25) !important;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .table tbody tr:hover {
          background-color: #f9f9ff;
        }

        /* Fix flickering input */
        input[type="text"],
        input[type="email"],
        input[type="tel"],
        input[type="date"],
        textarea,
        select {
          transition: none !important;
          outline: none;
        }
      `}</style>
    </>
  );
};

export default DataAnggota;