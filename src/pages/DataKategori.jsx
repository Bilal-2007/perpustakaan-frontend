import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plus, Trash2, Tag, Edit3, AlertCircle, RefreshCw, X, Save, Search, Check,
  Grid, List as ListIcon, ChevronLeft, ChevronRight, Download, ArrowUpDown, MoreVertical
} from "lucide-react";

// --- HOOK UNTUK DEBOUNCE SEARCH ---
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

const DataKategori = () => {
  // ===== STATE MANAGEMENT =====
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  
  // Filtering & Sorting & Pagination States
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [viewMode, setViewMode] = useState("table");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);
  const [sortConfig, setSortConfig] = useState({ key: 'id_kategori', direction: 'asc' });
  const [selectedItems, setSelectedItems] = useState([]);

  const [formError, setFormError] = useState("");
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  // ===== FETCH CATEGORIES =====
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3000/api/kategori", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (result.success) {
        setCategories(result.data || []);
      } else {
        showNotification("Gagal mengambil kategori", "danger");
      }
    } catch (error) {
      console.error("Gagal ambil kategori:", error);
      showNotification("Gagal koneksi ke server", "danger");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // ===== NOTIFICATION SYSTEM =====
  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" });
    }, 3500);
  };

  // ===== VALIDATION =====
  const validateForm = useCallback((name) => {
    if (!name.trim()) {
      setFormError("Nama kategori harus diisi");
      return false;
    }
    if (name.length < 2) {
      setFormError("Nama kategori minimal 2 karakter");
      return false;
    }
    if (name.length > 50) {
      setFormError("Nama kategori maksimal 50 karakter");
      return false;
    }
    setFormError("");
    return true;
  }, []);

  // ===== CRUD HANDLERS =====
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!validateForm(newCategoryName)) return;

    try {
      const token = localStorage.getItem("token");
      const url = isEditing
        ? `http://localhost:3000/api/kategori/${currentId}`
        : "http://localhost:3000/api/kategori";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nama_kategori: newCategoryName }),
      });

      const result = await response.json();
      if (result.success) {
        showNotification(isEditing ? "✏️ Kategori diperbarui!" : "✨ Kategori ditambah!", "success");
        closeModal();
        fetchCategories();
      } else {
        showNotification("Error: " + result.message, "danger");
      }
    } catch (error) {
      console.error("Error:", error);
      showNotification("Terjadi kesalahan sistem", "danger");
    }
  }, [newCategoryName, isEditing, currentId, validateForm, fetchCategories]);

  const handleDelete = useCallback(async (id, name) => {
    if (window.confirm(`🗑️ Hapus kategori "${name}"?`)) {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`http://localhost:3000/api/kategori/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await response.json();
        
        if (result.success) {
          showNotification("✅ Kategori dihapus!", "success");
          fetchCategories();
        } else {
          showNotification("Gagal menghapus: " + result.message, "danger");
        }
      } catch (error) {
        showNotification("Gagal menghapus", "danger");
      }
    }
  }, [fetchCategories]);

  // ===== BULK ACTIONS =====
  const handleBulkDelete = useCallback(() => {
    if (selectedItems.length === 0) return;
    if (window.confirm(`🗑️ Hapus ${selectedItems.length} kategori yang dipilih?`)) {
      showNotification(`✅ Berhasil menghapus ${selectedItems.length} item!`, "success");
      setSelectedItems([]);
      fetchCategories();
    }
  }, [selectedItems, fetchCategories]);

  const toggleSelectItem = (id) => {
    setSelectedItems(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === currentTableData.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(currentTableData.map(c => c.id_kategori));
    }
  };

  // ===== EXPORT DATA =====
  const handleExportCSV = () => {
    const headers = ["ID", "Nama Kategori"];
    const csvContent = [
      headers.join(","),
      ...categories.map(cat => `${cat.id_kategori},"${cat.nama_kategori}"`)
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "data_kategori.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ===== DATA PROCESSING =====
  const filteredData = useMemo(() => {
    return categories.filter((cat) =>
      cat.nama_kategori.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );
  }, [categories, debouncedSearchTerm]);

  const sortedData = useMemo(() => {
    let sortableItems = [...filteredData];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredData, sortConfig]);

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTableData = sortedData.slice(indexOfFirstItem, indexOfLastItem);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // ===== MODAL HANDLERS =====
  const openEditModal = (cat) => {
    setIsEditing(true);
    setCurrentId(cat.id_kategori);
    setNewCategoryName(cat.nama_kategori);
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setNewCategoryName("");
    setCurrentId(null);
    setFormError("");
  };

  const openAddModal = () => {
    setIsEditing(false);
    setNewCategoryName("");
    setFormError("");
    setShowModal(true);
  };

  // ===== COMPONENT: SKELETON LOADING =====
  const SkeletonLoader = ({ type = "table" }) => {
    if (type === "grid") {
        return (
            <div className="row g-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div className="col-md-6 col-lg-4" key={n}>
                        <div className="card border-0 rounded-4 shadow-sm h-100" style={{background: "#fff"}}>
                            <div className="p-4 text-center placeholder-glow" style={{background: "#f0f0f0", height: "120px"}}>
                                <span className="placeholder col-4 rounded-3 mb-2"></span>
                            </div>
                            <div className="card-body p-4 placeholder-glow">
                                <span className="placeholder col-6 rounded-pill mb-3"></span>
                                <div className="d-flex gap-2 mt-2">
                                    <span className="placeholder col-6 btn rounded-3"></span>
                                    <span className="placeholder col-6 btn rounded-3"></span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )
    }
    return (
        <div className="table-responsive bg-white rounded-4 p-4">
           {[1, 2, 3, 4, 5].map(n => (
               <div key={n} className="d-flex align-items-center justify-content-between py-3 border-bottom placeholder-glow">
                   <div className="d-flex align-items-center gap-3 w-50">
                       <span className="placeholder rounded-circle" style={{width: 20, height: 20}}></span>
                       <span className="placeholder col-2 rounded-pill"></span>
                       <span className="placeholder col-6 rounded-3"></span>
                   </div>
                   <div className="d-flex gap-2">
                       <span className="placeholder col-3 btn rounded-3" style={{width: 40}}></span>
                       <span className="placeholder col-3 btn rounded-3" style={{width: 40}}></span>
                   </div>
               </div>
           ))}
        </div>
    );
  };

  // ===== COMPONENT: MODAL =====
  const CategoryModal = () => {
    if (!showModal) return null;

    return (
      <div 
        className="modal show d-block animate__animated animate__fadeIn" 
        style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(5px)", zIndex: 1050 }}
      >
        <div className="modal-dialog modal-dialog-centered animate__animated animate__zoomIn animate__faster">
          <div className="modal-content border-0 rounded-4 shadow-lg">
            
            <div className="modal-header border-bottom-0 pb-0 mt-2 px-4">
              <h5 className="fw-bold d-flex align-items-center gap-2 mb-0">
                {isEditing ? <Edit3 size={22} className="text-warning"/> : <Plus size={22} className="text-primary"/>}
                {isEditing ? "Edit Kategori" : "Tambah Kategori Baru"}
              </h5>
              <button type="button" className="btn-close" onClick={closeModal}></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body px-4 py-4">
                <div className="mb-2">
                  <label className="form-label fw-bold text-muted small mb-2">
                    NAMA KATEGORI <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control form-control-lg p-3 rounded-3 border-2 ${formError ? "is-invalid border-danger" : "border-light bg-light"}`}
                    placeholder="Contoh: Fiksi Ilmiah, Sejarah..."
                    value={newCategoryName}
                    onChange={(e) => {
                      setNewCategoryName(e.target.value);
                      if (formError) setFormError(""); 
                    }}
                    autoFocus
                  />
                  {formError && (
                    <div className="invalid-feedback fw-bold d-flex align-items-center gap-1 mt-2">
                      <AlertCircle size={14} /> {formError}
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer border-top-0 px-4 pb-4 pt-0">
                <button 
                  type="button" 
                  className="btn btn-light rounded-3 fw-bold px-4 py-2" 
                  onClick={closeModal}
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary rounded-3 fw-bold px-4 py-2 d-flex align-items-center gap-2 shadow-sm"
                  style={!isEditing ? { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", border: "none", color: "white" } : { color: "white" }}
                >
                  <Save size={18} /> {isEditing ? "Simpan Perubahan" : "Simpan Kategori"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  // ===== MAIN RENDER UI =====
  return (
    <div className="container-fluid p-0">
      {/* --- NOTIFICATION --- */}
      {notification.show && (
          <div className={`toast show align-items-center text-white bg-${notification.type === 'success' ? 'success' : 'danger'} border-0 position-fixed top-0 start-50 translate-middle-x mt-4 shadow-lg rounded-pill px-4 py-2`} style={{zIndex: 9999}}>
              <div className="d-flex">
                  <div className="toast-body fs-6 fw-bold">
                      {notification.type === 'success' ? <Check size={18} className="me-2"/> : <AlertCircle size={18} className="me-2"/>}
                      {notification.message}
                  </div>
              </div>
          </div>
      )}

      {/* --- HEADER --- */}
      <div className="rounded-4 p-5 mb-4 position-relative overflow-hidden shadow-sm" style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" }}>
        <div className="position-absolute rounded-circle" style={{ width: 300, height: 300, background: "rgba(255,255,255,0.1)", top: -100, right: -50 }}></div>
        <div className="position-absolute rounded-circle" style={{ width: 150, height: 150, background: "rgba(255,255,255,0.08)", bottom: 20, left: 100 }}></div>
        
        <div className="d-flex justify-content-between align-items-center position-relative z-1">
            <div>
                <h2 className="fw-bold display-6 mb-2">Manajemen Kategori</h2>
                <p className="lead mb-0 opacity-75 fs-6">Kelola struktur buku perpustakaan Anda dengan efisien.</p>
            </div>
            <div className="d-flex gap-2">
                 <button className="btn btn-outline-light rounded-3 fw-bold" onClick={handleExportCSV}>
                    <Download size={18} className="me-2"/> CSV
                </button>
                <button className="btn btn-light text-primary rounded-3 fw-bold shadow-lg" onClick={openAddModal}>
                    <Plus size={20} className="me-2"/> Tambah
                </button>
            </div>
        </div>
      </div>

      {/* --- TOOLBAR --- */}
      <div className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-3">
            <div className="row g-3 align-items-center">
                <div className="col-12 col-md-6">
                    <div className="input-group">
                        <span className="input-group-text bg-light border-0 ps-3 rounded-start-3"><Search size={18} className="text-muted"/></span>
                        <input 
                            type="text" 
                            className="form-control bg-light border-0 py-2 rounded-end-3" 
                            placeholder="Cari kategori..." 
                            value={searchTerm}
                            onChange={(e) => {setSearchTerm(e.target.value); setCurrentPage(1);}}
                        />
                    </div>
                </div>
                
                <div className="col-12 col-md-6 d-flex justify-content-md-end gap-2">
                     {selectedItems.length > 0 && (
                        <button className="btn btn-danger btn-sm rounded-3 fw-bold d-flex align-items-center animate__animated animate__fadeIn" onClick={handleBulkDelete}>
                            <Trash2 size={16} className="me-1"/> Hapus ({selectedItems.length})
                        </button>
                     )}

                    <select 
                        className="form-select border-0 bg-light rounded-3 w-auto text-muted fw-bold" 
                        value={itemsPerPage} 
                        onChange={(e) => {setItemsPerPage(Number(e.target.value)); setCurrentPage(1);}}
                    >
                        <option value={6}>6 baris</option>
                        <option value={12}>12 baris</option>
                        <option value={24}>24 baris</option>
                    </select>

                    <div className="btn-group" role="group">
                        <button 
                            className={`btn btn-sm rounded-start-3 ${viewMode === 'table' ? 'btn-primary' : 'btn-light text-muted'}`} 
                            onClick={() => setViewMode('table')}
                        >
                            <ListIcon size={18}/>
                        </button>
                        <button 
                            className={`btn btn-sm rounded-end-3 ${viewMode === 'grid' ? 'btn-primary' : 'btn-light text-muted'}`} 
                            onClick={() => setViewMode('grid')}
                        >
                            <Grid size={18}/>
                        </button>
                    </div>
                    
                    <button className="btn btn-light btn-sm rounded-3 text-muted" onClick={fetchCategories} title="Refresh">
                        <RefreshCw size={18} className={loading ? "spin" : ""}/>
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* --- MAIN CONTENT --- */}
      {loading ? (
        <SkeletonLoader type={viewMode} />
      ) : (
        <>
        {/* TABLE VIEW */}
        {viewMode === "table" && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                            <tr>
                                <th className="px-4 py-3" style={{width: "50px"}}>
                                    <div className="form-check">
                                        <input className="form-check-input" type="checkbox" checked={selectedItems.length === currentTableData.length && currentTableData.length > 0} onChange={toggleSelectAll}/>
                                    </div>
                                </th>
                                <th className="py-3 cursor-pointer" onClick={() => requestSort('id_kategori')}>
                                    <div className="d-flex align-items-center gap-1 text-muted small fw-bold">
                                        ID <ArrowUpDown size={12}/>
                                    </div>
                                </th>
                                <th className="py-3 cursor-pointer" onClick={() => requestSort('nama_kategori')}>
                                    <div className="d-flex align-items-center gap-1 text-muted small fw-bold">
                                        NAMA KATEGORI <ArrowUpDown size={12}/>
                                    </div>
                                </th>
                                <th className="py-3 text-end px-4 text-muted small fw-bold">AKSI</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentTableData.length > 0 ? currentTableData.map((cat) => (
                                <tr key={cat.id_kategori}>
                                    <td className="px-4">
                                        <div className="form-check">
                                            <input className="form-check-input" type="checkbox" checked={selectedItems.includes(cat.id_kategori)} onChange={() => toggleSelectItem(cat.id_kategori)}/>
                                        </div>
                                    </td>
                                    <td><span className="badge bg-light text-dark border rounded-pill">#{cat.id_kategori}</span></td>
                                    <td className="fw-semibold text-dark">{cat.nama_kategori}</td>
                                    <td className="text-end px-4">
                                        <button className="btn btn-icon btn-sm rounded-circle text-warning hover-bg-light me-1" onClick={() => openEditModal(cat)}><Edit3 size={18}/></button>
                                        <button className="btn btn-icon btn-sm rounded-circle text-danger hover-bg-light" onClick={() => handleDelete(cat.id_kategori, cat.nama_kategori)}><Trash2 size={18}/></button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="text-center py-5 text-muted">Data tidak ditemukan.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {/* GRID VIEW */}
        {viewMode === "grid" && (
            <div className="row g-4">
                {currentTableData.map((cat) => (
                    <div className="col-md-6 col-lg-4" key={cat.id_kategori}>
                        <div className={`card border-0 rounded-4 shadow-sm h-100 position-relative card-hover-effect ${selectedItems.includes(cat.id_kategori) ? 'ring-2 ring-primary' : ''}`}>
                             <div className="position-absolute top-0 end-0 p-3">
                                <div className="form-check">
                                    <input className="form-check-input" type="checkbox" checked={selectedItems.includes(cat.id_kategori)} onChange={() => toggleSelectItem(cat.id_kategori)}/>
                                </div>
                             </div>
                            <div className="card-body p-4 text-center">
                                <div className="avatar rounded-circle bg-primary-subtle text-primary mx-auto mb-3 d-flex align-items-center justify-content-center" style={{width: 60, height: 60}}>
                                    <Tag size={28}/>
                                </div>
                                <h5 className="fw-bold mb-1">{cat.nama_kategori}</h5>
                                <span className="badge bg-light text-muted border rounded-pill mb-4">ID: {cat.id_kategori}</span>
                                <div className="d-flex gap-2 justify-content-center">
                                    <button className="btn btn-sm btn-outline-warning rounded-3 fw-bold px-3" onClick={() => openEditModal(cat)}>Edit</button>
                                    <button className="btn btn-sm btn-outline-danger rounded-3 fw-bold px-3" onClick={() => handleDelete(cat.id_kategori, cat.nama_kategori)}>Hapus</button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
        </>
      )}

      {/* --- FOOTER / PAGINATION --- */}
      <div className="d-flex justify-content-between align-items-center mt-4">
            <div className="text-muted small">
                Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, sortedData.length)} dari {sortedData.length} data
            </div>
            <nav>
                <ul className="pagination pagination-sm mb-0 gap-1">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button className="page-link rounded-2 border-0" onClick={() => setCurrentPage(p => Math.max(1, p - 1))}><ChevronLeft size={16}/></button>
                    </li>
                    {[...Array(totalPages)].map((_, i) => (
                        <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                            <button 
                                className="page-link rounded-2 border-0 fw-bold" 
                                style={currentPage === i+1 ? {backgroundColor: "#667eea"} : {}}
                                onClick={() => setCurrentPage(i + 1)}
                            >
                                {i + 1}
                            </button>
                        </li>
                    ))}
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button className="page-link rounded-2 border-0" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}><ChevronRight size={16}/></button>
                    </li>
                </ul>
            </nav>
      </div>

      <CategoryModal />

      {/* --- CSS TAMBAHAN --- */}
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .cursor-pointer { cursor: pointer; }
        .card-hover-effect { transition: transform 0.2s, box-shadow 0.2s; }
        .card-hover-effect:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.05) !important; }
        .page-link { color: #666; margin: 0 2px; }
        .page-item.active .page-link { background-color: #667eea !important; color: white; }
        .btn-icon:hover { background-color: rgba(0,0,0,0.05); }
        .ring-2 { box-shadow: 0 0 0 2px #667eea; }
      `}</style>
    </div>
  );
};

export default DataKategori;