import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
    Calendar, Clock, CheckCircle, AlertCircle, Search, Filter,
    ChevronRight, BookOpen, AlertTriangle, Download, ArrowUpRight,
    RefreshCw, Bell, Trophy, XCircle, Info
} from 'lucide-react';

const MyBorrowings = () => {
    const [activeFilter, setActiveFilter] = useState('semua');
    const [searchQuery, setSearchQuery] = useState('');
    const [borrowings, setBorrowings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [debugMode, setDebugMode] = useState(false); // Toggle debug
    const containerRef = useRef(null);
    const [showExtendModal, setShowExtendModal] = useState(false);
    const [selectedBorrowing, setSelectedBorrowing] = useState(null);
    const [newDueDate, setNewDueDate] = useState('');
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [returnItem, setReturnItem] = useState(null);
    const [paymentStatus, setPaymentStatus] = useState('Lunas');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentItem, setPaymentItem] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('Transfer BCA');
    const [isProcessingPay, setIsProcessingPay] = useState(false);
    const [showNotaModal, setShowNotaModal] = useState(false);
    const [notaItem, setNotaItem] = useState(null);

    // ==================== HELPER FUNCTIONS ====================

    const parseDate = (dateString) => {
        if (!dateString) return null;
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            const parts = dateString.split(/[\/\-]/);
            if (parts.length === 3) {
                if (parts[0].length === 4) {
                    return new Date(parts[0], parts[1] - 1, parts[2]);
                } else {
                    return new Date(parts[2], parts[1] - 1, parts[0]);
                }
            }
            return null;
        }
        return date;
    };

    const normalizeDate = (date) => {
        if (!date) return null;
        const d = typeof date === 'string' ? parseDate(date) : date;
        if (!d || isNaN(d.getTime())) return null;
        d.setHours(0, 0, 0, 0);
        return d;
    };

    const normalizeStatus = (status) => {
        const s = (status || '').toLowerCase();
        if (['dipinjam', 'borrowed', 'active', 'proses', 'proses_pinjam'].includes(s)) return 'dipinjam';
        if (['dikembalikan', 'returned', 'selesai', 'completed'].includes(s)) return 'dikembalikan';
        if (['terlambat', 'overdue', 'late'].includes(s)) return 'terlambat';
        return s;
    };

    const handleOpenNota = (item) => {
        setNotaItem(item);
        setShowNotaModal(true);
    };

    const handlePrintNota = () => {
        window.print(); // Memanggil fitur Print/Save to PDF dari browser
    };

    const checkIsOverdue = (item) => {
        const status = normalizeStatus(item.status);
        if (status !== 'dipinjam') return false;

        const dueDateStr = item.tgl_tenggat || item.tgl_kembali;
        if (!dueDateStr) {
            if (debugMode) console.warn('⚠️ Tidak ada tanggal tenggat:', item);
            return false;
        }

        const today = normalizeDate(new Date());
        const dueDate = normalizeDate(dueDateStr);

        if (!today || !dueDate) return false;

        const isOverdue = today > dueDate;

        if (debugMode) {
            console.log('🔍 Overdue Check:', {
                id: item.id_peminjaman,
                buku: item.buku?.judul || item.judul,
                today: today.toISOString().split('T')[0],
                dueDate: dueDate.toISOString().split('T')[0],
                isOverdue
            });
        }

        return isOverdue;
    };

    const getActualStatus = (item) => {
        const statusDenda = (item.status_denda || '').toLowerCase().trim();
        const adaDenda = Number(item.denda) > 0;

        // 🔥 1. JIKA ADA DENDA TAPI BUKAN 'LUNAS', PAKSA MASUK TAB TERLAMBAT
        if (adaDenda && statusDenda !== 'lunas') {
            return 'terlambat';
        }

        // 2. Prioritaskan is_overdue dari backend
        if (item.is_overdue === true) {
            return 'terlambat';
        }

        // 3. Fallback ke status_display
        if (item.status_display) {
            return item.status_display.toLowerCase();
        }

        // 4. Fallback ke status biasa + kalkulasi frontend
        const baseStatus = (item.status || '').toLowerCase();
        if (baseStatus === 'dipinjam') {
            const dueDate = new Date(item.tgl_tenggat || item.tgl_kembali);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            dueDate.setHours(0, 0, 0, 0);
            if (today > dueDate) {
                return 'terlambat';
            }
        }
        return baseStatus;
    };

    const getDaysRemaining = (item) => {
        const dueDateStr = item.tgl_tenggat || item.tgl_kembali;
        if (!dueDateStr) return { days: 0, isLate: false, isValid: false };

        const today = normalizeDate(new Date());
        const dueDate = normalizeDate(dueDateStr);

        if (!today || !dueDate) return { days: 0, isLate: false, isValid: false };

        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return { days: diffDays, isLate: diffDays < 0, isValid: true };
    };

    const calculateFine = (item) => {
        // Jika dari database sudah ada jumlah denda, gunakan itu
        if (item.denda && Number(item.denda) > 0) return Number(item.denda);

        // Jika tidak ada, hitung manual sisa harinya
        const { days, isLate } = getDaysRemaining(item);
        if (!isLate) return 0;
        return Math.abs(days) * 5000; // Rp 5.000 per hari telat
    };

    // ==================== FETCH DATA ====================
    const fetchMyBorrowings = async () => {
        setIsLoading(true);
        const token = localStorage.getItem("token");

        if (!token) {
            setIsLoading(false);
            setToastMessage('Silakan login terlebih dahulu');
            setShowToast(true);
            setTimeout(() => setShowToast(false), 3000);
            return;
        }

        try {
            console.log('🔍 Mengambil data peminjaman...');

            const response = await fetch('http://localhost:3000/api/peminjaman/riwayat', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                cache: 'no-store' // ✅ TARUH DI SINI (Di luar headers)
            });

            const result = await response.json();
            console.log('📦 Response dari API:', result);

            if (response.ok && result.success) {
                const data = result.data || [];
                console.log('✅ Data diterima:', data.length, 'peminjaman');

                // Debug log untuk setiap item
                if (debugMode) {
                    console.log('📊 DEBUG MODE - Detail Data:');
                    data.forEach((item, i) => {
                        console.log(`\n--- Item #${i + 1} ---`);
                        console.log('Status:', item.status, '→', getActualStatus(item));
                        console.log('Tgl Tenggat:', item.tgl_tenggat || item.tgl_kembali);
                        console.log('Overdue:', checkIsOverdue(item));
                        console.log('Days Info:', getDaysRemaining(item));
                    });
                }

                const enrichedData = data.map(item => ({
                    ...item,
                    _isOverdue: checkIsOverdue(item),
                    _actualStatus: getActualStatus(item),
                    _daysInfo: getDaysRemaining(item),
                    _fine: calculateFine(item)
                }));

                console.log('📊 Data setelah enrichment:', enrichedData);
                setBorrowings(enrichedData);
            } else {
                console.error('❌ Gagal mengambil data:', result.message);
                setToastMessage(result.message || 'Gagal memuat data');
                setShowToast(true);
                setTimeout(() => setShowToast(false), 3000);
            }
        } catch (error) {
            console.error('💥 Error koneksi:', error);
            setToastMessage('Gagal menghubungi server');
            setShowToast(true);
            setTimeout(() => setShowToast(false), 3000);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMyBorrowings();
    }, []);

    // ==================== FILTER & SEARCH ====================
    const filteredData = useMemo(() => {
        return borrowings.filter(item => {
            const actualStatus = item._actualStatus || getActualStatus(item);

            const matchStatus = activeFilter === 'semua' ? true : actualStatus === activeFilter;

            const buku = item.buku || item;
            const judulBuku = (buku.judul || item.judul || '').toLowerCase();
            const pengarang = (buku.pengarang || item.pengarang || '').toLowerCase();
            const matchSearch = searchQuery === '' ||
                judulBuku.includes(searchQuery.toLowerCase()) ||
                pengarang.includes(searchQuery.toLowerCase());

            return matchStatus && matchSearch;
        });
    }, [borrowings, activeFilter, searchQuery]);

    // ==================== STATS ====================
    const stats = useMemo(() => {
        let countDipinjam = 0;
        let countTerlambat = 0;
        let countSelesai = 0;

        borrowings.forEach(item => {
            const actualStatus = item._actualStatus || getActualStatus(item);

            if (actualStatus === 'terlambat') countTerlambat++;
            else if (actualStatus === 'dipinjam') countDipinjam++;
            else if (actualStatus === 'dikembalikan') countSelesai++;
        });

        console.log('📊 Stats:', { countDipinjam, countTerlambat, countSelesai });

        return { countDipinjam, countTerlambat, countSelesai };
    }, [borrowings]);

    // ==================== UI HELPERS ====================
    const getStatusBadge = (item) => {
        const statusDB = item.status ? String(item.status).toLowerCase().trim() : 'dipinjam';
        const statusDenda = (item.status_denda || '').toLowerCase().trim();
        const adaDenda = Number(item.denda) > 0;

        // 🔥 1. JIKA DIKEMBALIKAN TAPI DENDA BELUM LUNAS
        if (statusDB === 'dikembalikan' && adaDenda && statusDenda !== 'lunas') {
            return (
                <span className="badge badge-warning">
                    <AlertTriangle size={14} /> Hutang Denda
                </span>
            );
        }

        // 2. JIKA SELESAI & (TIDAK ADA DENDA ATAU SUDAH LUNAS)
        if ((statusDB === 'dikembalikan' || statusDB === 'selesai') && (!adaDenda || statusDenda === 'lunas')) {
            return (
                <span className="badge badge-success">
                    <CheckCircle size={14} /> Selesai
                </span>
            );
        }

        // 3. HITUNG TANGGAL MANUAL
        const tglBatas = item.tgl_tenggat || item.tgl_kembali;
        let beneranTelat = false;
        if (statusDB === 'dipinjam' && tglBatas) {
            const hariIni = new Date();
            hariIni.setHours(0, 0, 0, 0);
            const batas = new Date(tglBatas);
            batas.setHours(0, 0, 0, 0);
            if (hariIni > batas) beneranTelat = true;
        }

        // 4. CEK TELAT
        if (statusDB === 'terlambat' || beneranTelat) {
            return (
                <span className="badge badge-danger">
                    <AlertTriangle size={14} /> Terlambat
                </span>
            );
        }

        // 5. DEFAULT
        return (
            <span className="badge badge-active">
                <Clock size={14} /> Dipinjam
            </span>
        );
    };

    const getDaysDisplay = (item) => {
        const daysInfo = item._daysInfo || getDaysRemaining(item);

        if (!daysInfo.isValid) return <span className="text-secondary">-</span>;

        if (daysInfo.isLate) {
            return (
                <span className="text-danger" style={{ fontWeight: 700 }}>
                    <AlertCircle size={12} style={{ marginRight: '4px' }} />
                    Lewat {Math.abs(daysInfo.days)} hari
                </span>
            );
        }

        if (daysInfo.days === 0) {
            return (
                <span className="text-warning" style={{ fontWeight: 700 }}>
                    <Bell size={12} style={{ marginRight: '4px' }} />
                    Hari ini!
                </span>
            );
        }

        if (daysInfo.days <= 3) {
            return (
                <span className="text-warning" style={{ fontWeight: 600 }}>
                    <Clock size={12} style={{ marginRight: '4px' }} />
                    {daysInfo.days} hari lagi
                </span>
            );
        }

        return (
            <span className="text-info" style={{ fontWeight: 500 }}>
                <Clock size={12} style={{ marginRight: '4px' }} />
                {daysInfo.days} hari lagi
            </span>
        );
    };

    const handleRefresh = () => {
        fetchMyBorrowings();
        setToastMessage('Data berhasil diperbarui!');
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    // Fungsi untuk arahkan ke halaman pengembalian
    const handleReturn = (item) => {
        setReturnItem(item);
        setPaymentStatus('Lunas');
        setShowReturnModal(true);
    };


    useEffect(() => {
        if (showToast) {
            const timer = setTimeout(() => {
                setShowToast(false);
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [showToast]);

    const submitReturnWithFine = (e) => {
        e.preventDefault();

        // Gunakan properti yang sudah diproses di awal
        const isTelat = returnItem._isOverdue || returnItem._actualStatus === 'terlambat';

        let dendaAmount = 0;
        let statusDendaKirim = 'Lunas';

        // Kalau telat, ambil nominal denda yang sudah dihitung
        if (isTelat) {
            dendaAmount = returnItem._fine || 0;
            statusDendaKirim = paymentStatus;
        }

        processReturnAPI(returnItem.id_peminjaman, dendaAmount, statusDendaKirim);
    };

    const processReturnAPI = async (id, dendaAmount, statusDenda) => {
        try {
            const token = localStorage.getItem("token");
            const tgl_dikembalikan = new Date().toISOString().split('T')[0];

            const response = await fetch(`http://localhost:3000/api/peminjaman/${id}/kembali`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    tgl_dikembalikan,
                    denda: dendaAmount,
                    status_denda: statusDenda
                })
            });

            const result = await response.json();
            if (result.success) {
                setShowReturnModal(false);
                fetchMyBorrowings(); // Refresh layar biar statusnya langsung berubah
                alert("Buku berhasil dikembalikan!");
            } else {
                alert("Gagal: " + result.message);
            }
        } catch (error) {
            alert("Terjadi kesalahan koneksi sistem.");
        }
    };

    const openPaymentModal = (item) => {
        setPaymentItem(item);
        setShowPaymentModal(true);
        setPaymentMethod('Transfer BCA'); // Default pilihan
    };

    // 2. Fungsi proses pembayaran (Simulasi Transfer)
    const submitPayment = async (e) => {
        e.preventDefault();
        setIsProcessingPay(true);

        setTimeout(async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(`http://localhost:3000/api/peminjaman/${paymentItem.id_peminjaman}/lunas`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                const result = await response.json();

                if (result.success) {
                    alert(`✅ Pembayaran via ${paymentMethod} Berhasil!\nDenda Lunas.`);
                    setShowPaymentModal(false);

                    // 🔥 OPTIMISTIC UPDATE: Ubah semua flag status secara paksa & instan
                    setBorrowings(prev => prev.map(item =>
                        item.id_peminjaman === paymentItem.id_peminjaman
                            ? {
                                ...item,
                                status_denda: 'Lunas',
                                status: 'dikembalikan',
                                _actualStatus: 'dikembalikan', // Paksa pindah ke tab Selesai
                                is_overdue: false,             // Matikan status telat DB
                                _isOverdue: false              // Matikan status telat Frontend
                            }
                            : item
                    ));

                    // 🔥 MATIKAN FUNGSI INI BIAR DATA BARU TIDAK KETIMPA DATA LAMA DARI DATABASE
                    // fetchMyBorrowings(); 
                } else {
                    alert("Gagal melunasi denda: " + result.message);
                }
            } catch (error) {
                alert("Terjadi kesalahan koneksi sistem.");
            } finally {
                setIsProcessingPay(false);
            }
        }, 1500);
    };

    // ==================== RENDER ====================
    return (
        <div className="borrowings-wrapper" ref={containerRef}>
            <style>{`
    /* =========================================
       1. VARIABLES & GLOBAL THEME
       ========================================= */
    :root {
        --primary: #a855f7;
        --secondary: #3b82f6;
        --success: #10b981;
        --warning: #f59e0b;
        --danger: #ef4444;
        --card-bg: rgba(255, 255, 255, 0.03);
        --glass-bg: rgba(255, 255, 255, 0.08);
        --border-color: rgba(255, 255, 255, 0.12);
        --text-primary: #ffffff;
        --text-secondary: rgba(255, 255, 255, 0.75);
        --text-tertiary: rgba(255, 255, 255, 0.5);
        --transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    }

    .borrowings-wrapper {
        background: transparent;
        color: var(--text-primary);
        padding: 1.5rem;
        position: relative;
        overflow-x: hidden;
        min-height: 100vh;
    }

    /* =========================================
       2. HEADER & STATISTICS
       ========================================= */
    .page-header {
        text-align: center;
        margin-bottom: 1.5rem;
    }

    .page-title {
        font-size: 2.2rem;
        font-weight: 800;
        margin-bottom: 0.5rem;
        color: var(--text-primary);
        background: linear-gradient(90deg, #fff, #a855f7);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    .page-subtitle {
        font-size: 1rem;
        color: var(--text-secondary);
        max-width: 600px;
        margin: 0 auto;
        line-height: 1.6;
    }

    .stats-row {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 1.2rem;
        margin-bottom: 1.8rem;
    }

    .mini-stat {
        background: var(--card-bg);
        padding: 1.2rem;
        border-radius: 16px;
        border: 1px solid var(--border-color);
        display: flex;
        align-items: center;
        gap: 1rem;
        transition: var(--transition);
        position: relative;
        overflow: hidden;
    }

    .mini-stat:hover {
        transform: translateY(-3px);
        border-color: rgba(168, 85, 247, 0.3);
    }

    .stat-icon-box {
        width: 48px;
        height: 48px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.4rem;
        position: relative;
        z-index: 1;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid var(--border-color);
    }

    .stat-icon-box.danger {
        background: rgba(239, 68, 68, 0.15);
        color: var(--danger);
        border-color: rgba(239, 68, 68, 0.3);
        animation: pulse-danger 2s ease-in-out infinite;
    }

    .stat-icon-box.success {
        background: rgba(16, 185, 129, 0.15);
        color: var(--success);
        border-color: rgba(16, 185, 129, 0.3);
    }

    .stat-icon-box.primary {
        background: rgba(168, 85, 247, 0.15);
        color: var(--primary);
        border-color: rgba(168, 85, 247, 0.3);
    }

    .stat-content {
        flex: 1;
        z-index: 1;
    }

    .stat-label {
        font-size: 0.85rem;
        color: var(--text-tertiary);
        margin-bottom: 4px;
    }

    .stat-value {
        font-size: 1.8rem;
        font-weight: 800;
        color: var(--text-primary);
    }

    /* =========================================
       3. TOOLBAR & SEARCH
       ========================================= */
    .toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        flex-wrap: wrap;
        gap: 1rem;
        background: var(--card-bg);
        padding: 1rem 1.5rem;
        border-radius: 16px;
        border: 1px solid var(--border-color);
        backdrop-filter: blur(10px);
        position: relative;
        overflow: hidden;
    }

    .filter-group {
        display: flex;
        gap: 0.5rem;
        background: rgba(0, 0, 0, 0.2);
        padding: 4px;
        border-radius: 10px;
    }

    .filter-btn {
        padding: 8px 16px;
        border-radius: 8px;
        border: none;
        background: transparent;
        color: var(--text-tertiary);
        cursor: pointer;
        transition: var(--transition);
        font-size: 0.9rem;
        font-weight: 500;
        position: relative;
    }

    .filter-btn.active {
        background: rgba(255, 255, 255, 0.15);
        color: white;
        font-weight: 600;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    }

    .filter-btn:hover:not(.active) {
        color: var(--text-secondary);
        background: rgba(255, 255, 255, 0.08);
    }

    .filter-badge {
        position: absolute;
        top: -4px;
        right: -4px;
        background: var(--danger);
        color: white;
        font-size: 0.65rem;
        padding: 2px 6px;
        border-radius: 10px;
        font-weight: 700;
    }

    .search-wrapper {
        position: relative;
        min-width: 250px;
        flex: 1;
        max-width: 400px;
    }

    .search-input {
        width: 100%;
        padding: 10px 10px 10px 40px;
        border-radius: 10px;
        border: 1px solid var(--border-color);
        background: rgba(0, 0, 0, 0.2);
        color: white;
        outline: none;
        font-size: 0.95rem;
        transition: var(--transition);
    }

    .search-input:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.2);
    }

    .search-icon {
        position: absolute;
        left: 12px;
        top: 50%;
        transform: translateY(-50%);
        color: var(--text-tertiary);
    }

    .toolbar-actions {
        display: flex;
        gap: 12px;
    }

    .action-btn {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        border: none;
        background: var(--glass-bg);
        color: var(--text-secondary);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: var(--transition);
    }

    .action-btn:hover {
        background: rgba(255, 255, 255, 0.15);
        color: var(--primary);
        transform: translateY(-2px);
    }

    .action-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none;
    }

    /* =========================================
       4. LIST LAYOUT & CARDS
       ========================================= */
    .borrowing-list {
        display: flex;
        flex-direction: column;
        gap: 1.2rem;
    }

    .borrow-card {
        display: flex;
        align-items: center;
        gap: 1.2rem;
        background: var(--card-bg);
        padding: 1.2rem;
        border-radius: 16px;
        border: 1px solid var(--border-color);
        transition: var(--transition);
        position: relative;
        overflow: hidden;
    }

    .borrow-card:hover {
        transform: translateX(5px);
        border-color: rgba(168, 85, 247, 0.3);
    }

    .borrow-card.overdue {
        border-color: rgba(239, 68, 68, 0.5);
        background: rgba(239, 68, 68, 0.05);
    }

    .book-thumb {
        width: 70px;
        height: 95px;
        border-radius: 8px;
        object-fit: cover;
        flex-shrink: 0;
        border: 2px solid var(--border-color);
        transition: var(--transition);
    }

    .borrow-card:hover .book-thumb {
        transform: scale(1.05);
        border-color: var(--primary);
    }

    .card-info {
        flex: 1;
    }

    .card-title {
        font-size: 1.15rem;
        font-weight: 700;
        margin-bottom: 4px;
        color: var(--text-primary);
    }

    .card-author {
        color: var(--text-secondary);
        font-size: 0.9rem;
        margin-bottom: 8px;
    }

    .meta-row {
        display: flex;
        gap: 1rem;
        font-size: 0.85rem;
        color: var(--text-tertiary);
        align-items: center;
        flex-wrap: wrap;
    }

    .meta-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 8px;
        background: rgba(0, 0, 0, 0.2);
        border-radius: 8px;
    }

    .meta-item svg {
        color: var(--primary);
        flex-shrink: 0;
    }

    .card-actions {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 0.6rem;
        min-width: 120px;
    }

    /* =========================================
       5. BADGES & BUTTONS
       ========================================= */
    .badge {
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .badge-active {
        background: rgba(59, 130, 246, 0.2);
        color: #60a5fa;
        border: 1px solid rgba(59, 130, 246, 0.3);
    }

    .badge-success {
        background: rgba(16, 185, 129, 0.2);
        color: #34d399;
        border: 1px solid rgba(16, 185, 129, 0.3);
    }

    .badge-danger {
        background: rgba(239, 68, 68, 0.2);
        color: #f87171;
        border: 1px solid rgba(239, 68, 68, 0.3);
        animation: pulse-badge 2s ease-in-out infinite;
    }

    .badge-warning {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: linear-gradient(135deg, rgb(180, 120, 30), rgb(150, 85, 25));
        color: #fef3c7;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 700;
        box-shadow: 0 4px 12px rgba(150, 85, 25, 0.4);
        border: 1px solid rgba(180, 120, 30, 0.4);
        transition: all 0.2s ease;
    }

    .badge-warning:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 18px rgba(150, 85, 25, 0.6);
    }

    .text-danger { color: var(--danger); }
    .text-warning { color: var(--warning); }
    .text-info { color: var(--secondary); }
    .text-secondary { color: var(--text-secondary); }

    .btn-action {
        padding: 8px 16px;
        border-radius: 8px;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        border: none;
        transition: var(--transition);
        display: flex;
        align-items: center;
        gap: 6px;
        width: 100%;
        justify-content: center;
    }

    .btn-action:hover {
        background: rgba(255, 255, 255, 0.1);
        transform: translateY(-2px);
    }

    .btn-detail {
        background: transparent;
        color: var(--text-primary);
        border: 1px solid var(--border-color);
    }

    .btn-extend {
        background: rgba(168, 85, 247, 0.15);
        color: var(--primary);
    }

    .btn-return {
        background: rgba(239, 68, 68, 0.15);
        color: var(--danger);
    }

    .denda-box {
        margin-top: 8px;
        font-size: 0.85rem;
        color: var(--danger);
        display: flex;
        align-items: center;
        gap: 4px;
        background: rgba(239, 68, 68, 0.1);
        padding: 4px 8px;
        border-radius: 6px;
        border-left: 2px solid var(--danger);
    }

    /* =========================================
       6. EMPTY STATE & LOADING
       ========================================= */
    .empty-state {
        text-align: center;
        padding: 2.5rem;
        border-radius: 16px;
        background: var(--card-bg);
        border: 1px solid var(--border-color);
        margin: 1.5rem auto;
        max-width: 500px;
        backdrop-filter: blur(10px);
    }

    .empty-icon {
        font-size: 3.5rem;
        margin-bottom: 1rem;
        color: var(--primary);
        opacity: 0.5;
    }

    .empty-title {
        font-size: 1.5rem;
        font-weight: 700;
        margin-bottom: 8px;
        color: var(--text-primary);
    }

    .empty-subtitle {
        color: var(--text-secondary);
        font-size: 1rem;
        max-width: 80%;
        margin: 0 auto;
        line-height: 1.6;
    }

    .skeleton {
        background: linear-gradient(90deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.08));
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite;
        border-radius: 12px;
        margin-bottom: 1rem;
    }

    .skeleton-card {
        height: 120px;
        margin-bottom: 1.2rem;
    }

    /* =========================================
       7. TOAST NOTIFICATION
       ========================================= */
    .toast-notification {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        background: rgba(30, 27, 75, 0.95);
        color: white;
        padding: 12px 20px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
        transform: translateX(400px);
        transition: transform 0.3s ease-out;
        z-index: 10000;
        border: 1px solid var(--border-color);
        backdrop-filter: blur(10px);
    }

    .toast-notification.show {
        transform: translateX(0);
    }

    .toast-content {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 500;
    }

    /* =========================================
       8. MODAL STYLES (PAYMENT)
       ========================================= */
    .modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(10, 10, 20, 0.75);
        backdrop-filter: blur(6px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 999;
    }

    .modal-content {
        background: #1e1b2e;
        width: 440px;
        border-radius: 18px;
        padding: 26px;
        box-shadow: 0 30px 60px rgba(0,0,0,0.5);
        animation: fadeUp 0.3s ease;
        border: 1px solid rgba(139, 92, 246, 0.2);
    }

    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 22px;
    }

    .modal-title {
        margin: 0;
        font-size: 1.35rem;
        font-weight: 700;
        color: #c4b5fd;
    }

    .modal-subtitle {
        margin: 4px 0 0;
        font-size: 0.85rem;
        color: #a1a1aa;
    }

    .close-btn {
        background: none;
        border: none;
        font-size: 22px;
        cursor: pointer;
        color: #a1a1aa;
        transition: 0.2s;
    }

    .close-btn:hover {
        color: #f87171;
        transform: rotate(90deg);
    }

    .info-box {
        background: linear-gradient(135deg, #2e1065, #3b0764);
        padding: 14px;
        border-radius: 14px;
        margin-bottom: 20px;
    }

    .info-label {
        font-size: 0.75rem;
        color: #c4b5fd;
    }

    .info-value {
        font-weight: 600;
        margin-top: 4px;
        color: #ffffff;
    }

    .form-group {
        margin-bottom: 20px;
    }

    .form-label {
        font-weight: 600;
        display: block;
        margin-bottom: 6px;
        color: #e4e4e7;
    }

    .form-input {
        width: 100%;
        padding: 12px;
        border-radius: 12px;
        border: 1px solid #3f3f46;
        background: #18181b;
        color: white;
        transition: 0.2s;
        font-size: 0.9rem;
    }

    .form-input:focus {
        outline: none;
        border-color: #8b5cf6;
        box-shadow: 0 0 0 4px rgba(139,92,246,0.25);
    }

    .form-hint {
        font-size: 0.75rem;
        color: #a1a1aa;
        margin-top: 6px;
    }

    .preview-box {
        background: #27272a;
        padding: 12px;
        border-radius: 12px;
        margin-bottom: 18px;
        display: flex;
        justify-content: space-between;
        font-size: 0.9rem;
        color: #d4d4d8;
    }

    .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        margin-top: 10px;
    }

    .btn-cancel {
        padding: 9px 16px;
        border-radius: 10px;
        border: 1px solid #3f3f46;
        background: transparent;
        color: #e4e4e7;
        cursor: pointer;
        transition: 0.2s;
    }

    .btn-cancel:hover {
        background: #27272a;
    }

    .btn-confirm {
        padding: 9px 18px;
        border-radius: 10px;
        border: none;
        background: linear-gradient(135deg, #6d28d9, #7c3aed);
        color: white;
        cursor: pointer;
        font-weight: 600;
        transition: 0.2s;
    }

    .btn-confirm:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 25px rgba(124,58,237,0.5);
    }

    .btn-confirm:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    /* =========================================
       9. ANIMATIONS
       ========================================= */
    @keyframes pulse-danger {
        0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
        50% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
    }

    @keyframes pulse-badge {
        0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
        50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
    }

    @keyframes shimmer {
        0% { background-position: -1000px 0; }
        100% { background-position: 1000px 0; }
    }

    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }

    @keyframes fadeUp {
        from { opacity: 0; transform: translateY(15px); }
        to { opacity: 1; transform: translateY(0); }
    }

    .fade-in {
        animation: fadeIn 0.4s ease-out forwards;
    }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }

    .stagger-item {
        opacity: 0;
    }

    .stagger-item.visible {
        animation: fadeInStagger 0.4s ease-out forwards;
    }

    @keyframes fadeInStagger {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }

        /* =========================================
       10. E-Nota
       ========================================= */
                @media print {
                    body * { visibility: hidden !important; } /* Sembunyikan web asli */
                    .print-area, .print-area * { visibility: visible !important; color: black !important; }
                    .print-area { position: absolute; left: 0; top: 0; width: 100%; display: block; }
                    .no-print { display: none !important; } /* Sembunyikan tombol saat dicetak */
                    .modal-overlay { background: white !important; }
                }

`}</style>
            {/* Debug Toggle */}
            <button
                onClick={() => setDebugMode(!debugMode)}
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    left: '20px',
                    padding: '10px 16px',
                    background: debugMode ? '#ef4444' : '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    zIndex: 9999,
                    fontSize: '0.8rem',
                    fontWeight: '600'
                }}
            >
                🐛 {debugMode ? 'Debug ON' : 'Debug OFF'}
            </button>

            {/* Header */}
            <div className="page-header">
                <h1 className="page-title">Peminjaman Saya</h1>
                <p className="page-subtitle">Kelola buku yang sedang dipinjam dan lihat riwayat bacaanmu.</p>
            </div>

            {/* Stats */}
            <div className="stats-row">
                <div className="mini-stat">
                    <div className="stat-icon-box primary">
                        <BookOpen size={20} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Sedang Dipinjam</div>
                        <div className="stat-value">{stats.countDipinjam}</div>
                    </div>
                </div>
                <div className="mini-stat">
                    <div className="stat-icon-box danger">
                        <Bell size={20} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Terlambat</div>
                        <div className="stat-value">{stats.countTerlambat}</div>
                    </div>
                </div>
                <div className="mini-stat">
                    <div className="stat-icon-box success">
                        <Trophy size={20} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Total Selesai</div>
                        <div className="stat-value">{stats.countSelesai}</div>
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="toolbar">
                <div className="filter-group">
                    {[, 'dipinjam', 'terlambat', 'dikembalikan', 'semua'].map((filter) => (
                        <button
                            key={filter}
                            className={`filter-btn ${activeFilter === filter ? 'active' : ''}`}
                            onClick={() => setActiveFilter(filter)}
                        >
                            {filter === 'dipinjam' && 'Dipinjam'}
                            {filter === 'terlambat' && 'Terlambat'}
                            {filter === 'dikembalikan' && 'Selesai'}
                            {filter === 'semua' && 'Semua'}
                            {filter === 'terlambat' && stats.countTerlambat > 0 && (
                                <span className="filter-badge">{stats.countTerlambat}</span>
                            )}
                        </button>
                    ))}
                </div>

                <div className="search-wrapper">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Cari judul buku..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Search size={18} className="search-icon" />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            style={{
                                position: 'absolute',
                                right: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-tertiary)',
                                cursor: 'pointer'
                            }}
                        >
                            <XCircle size={16} />
                        </button>
                    )}
                </div>
            </div>

            {/* List */}
            <div className="borrowing-list">
                {isLoading ? (
                    <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Memuat data...</p>
                ) : filteredData.length > 0 ? (
                    filteredData.map((item, index) => {
                        const buku = item.buku || item;
                        const isOverdue = item._isOverdue || checkIsOverdue(item);
                        const fine = item._fine || calculateFine(item);

                        return (
                            <div key={item.id_peminjaman || index} className={`borrow-card ${isOverdue ? 'overdue' : ''}`}>
                                <img
                                    src={buku.gambar ? `http://localhost:3000/uploads/${buku.gambar}` : "https://placehold.co/70x95/222/fff?text=No+Cover"}
                                    alt={buku.judul}
                                    className="book-thumb"
                                />

                                <div className="card-info">
                                    <h3 className="card-title">{buku.judul || "Tanpa Judul"}</h3>
                                    <p className="card-author">oleh {buku?.pengarang || "Pengarang Tidak Diketahui"}</p>

                                    <div className="meta-row">
                                        <div className="meta-item">
                                            <Calendar size={14} />
                                            <span>Pinjam: {item.tgl_pinjam ? new Date(item.tgl_pinjam).toLocaleDateString('id-ID') : '-'}</span>
                                        </div>
                                        <div className="meta-item">
                                            <Clock size={14} />
                                            <span className={isOverdue ? 'text-danger' : 'text-info'}>
                                                Kembali: {item.tgl_tenggat || item.tgl_kembali ? new Date(item.tgl_tenggat || item.tgl_kembali).toLocaleDateString('id-ID') : '-'}
                                            </span>
                                        </div>
                                        {item.status === 'dipinjam' && <div className="meta-item">{getDaysDisplay(item)}</div>}
                                    </div>

                                    {fine > 0 && (
                                        <div className="denda-box">
                                            <AlertTriangle size={14} /> Denda: Rp {fine.toLocaleString('id-ID')}
                                        </div>
                                    )}
                                </div>

                                <div className="card-actions">
                                    {/* Badge Status Utama */}
                                    {getStatusBadge(item)}


                                    {/* 1. Tombol Kembalikan */}
                                    {(item.status === 'dipinjam' || item.status === 'terlambat' || item.is_overdue) && (
                                        <button className="btn-action btn-return" onClick={() => handleReturn(item)}>
                                            <ArrowUpRight size={16} /> Kembalikan
                                        </button>
                                    )}

                                    {(item.status === 'dikembalikan' && Number(item.denda) > 0 && (item.status_denda || '').toLowerCase().trim() !== 'lunas') && (
                                        <button
                                            className="btn-action"
                                            style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--danger)' }}
                                            onClick={() => openPaymentModal(item)} /* 🔥 UBAH INI 🔥 */
                                        >
                                            <AlertTriangle size={16} /> Bayar Rp {(Number(item.denda) || 0).toLocaleString('id-ID')}
                                        </button>
                                    )}

                                    {/* 3. Tombol E-Nota: Muncul jika Tidak Ada Denda ATAU Sudah Lunas */}
                                    {(item.status === 'dikembalikan' && (Number(item.denda) === 0 || (item.status_denda || '').toLowerCase().trim() === 'lunas')) && (
                                        <button className="btn-action btn-detail" onClick={() => handleOpenNota(item)}>
                                            <Download size={16} /> E-Nota
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="empty-state">
                        <BookOpen className="empty-icon" />
                        <h3 className="empty-title">Data tidak ditemukan</h3>
                        <p className="empty-subtitle">
                            {searchQuery
                                ? `Tidak ada hasil untuk "${searchQuery}"`
                                : activeFilter === 'terlambat'
                                    ? "Selamat! Tidak ada buku yang terlambat."
                                    : "Belum ada riwayat peminjaman."}
                        </p>
                        {debugMode && (
                            <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', fontSize: '0.8rem' }}>
                                <p style={{ color: '#f87171', fontWeight: '600' }}>🐛 Debug Info:</p>
                                <p>Total Data: {borrowings.length}</p>
                                <p>Terlambat (stats): {stats.countTerlambat}</p>
                                <p>Filter Aktif: {activeFilter}</p>
                                <p>Filtered: {filteredData.length}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Toast */}
            {showToast && toastMessage && (
                <div className="toast-notification show">
                    <div className="toast-content">
                        <CheckCircle size={16} />
                        <span>{toastMessage}</span>
                    </div>
                </div>
            )}


            {/* --- MODAL PENGEMBALIAN (PINTAR: BISA TEPAT WAKTU & TELAT) --- */}
            {showReturnModal && returnItem && (
                <div className="modal-overlay">
                    <div className="modal-content fade-in" style={{ borderTop: (returnItem._isOverdue || returnItem._actualStatus === 'terlambat') ? '4px solid var(--danger)' : '4px solid var(--primary)' }}>
                        <div className="modal-header">
                            <h2 className="modal-title" style={{ color: (returnItem._isOverdue || returnItem._actualStatus === 'terlambat') ? 'var(--danger)' : 'var(--primary)' }}>
                                {(returnItem._isOverdue || returnItem._actualStatus === 'terlambat') ? 'Pengembalian Terlambat' : 'Konfirmasi Pengembalian'}
                            </h2>
                            <button className="close-btn" type="button" onClick={() => setShowReturnModal(false)}>×</button>
                        </div>

                        <form onSubmit={submitReturnWithFine}>
                            <div className="form-group">
                                <label className="form-label">Judul Buku</label>
                                <input
                                    type="text"
                                    value={returnItem.buku?.judul || returnItem.judul || "Tanpa Judul"}
                                    readOnly
                                    className="form-input"
                                    style={{ color: 'var(--text-tertiary)' }}
                                />
                            </div>

                            {/* JIKA TELAT: Tampilkan Form Denda */}
                            {(returnItem._isOverdue || returnItem._actualStatus === 'terlambat') ? (
                                <>
                                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '15px', borderRadius: '10px', marginBottom: '20px', borderLeft: '4px solid var(--danger)' }}>
                                        <p style={{ margin: '0 0 5px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                            Waktu Terlambat: <span style={{ color: '#fca5a5', fontWeight: 'bold' }}>{Math.abs(returnItem._daysInfo?.days || 0)} hari</span>
                                        </p>
                                        <p style={{ margin: 0, color: 'var(--danger)', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                            Total Denda: Rp {(returnItem._fine || 0).toLocaleString('id-ID')}
                                        </p>
                                        <small style={{ color: 'var(--text-tertiary)' }}>*Nominal denda otomatis disesuaikan</small>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Pilih Status Pembayaran Denda</label>
                                        <select
                                            className="form-input"
                                            value={paymentStatus}
                                            onChange={(e) => setPaymentStatus(e.target.value)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <option value="Lunas">💳 Bayar Sekarang (Lunas)</option>
                                            <option value="Belum Lunas">📝 Bayar Nanti (Catat Hutang)</option>
                                        </select>
                                    </div>
                                </>
                            ) : (
                                /* JIKA TEPAT WAKTU: Tampilkan Pesan Aman */
                                <div style={{ background: 'rgba(168, 85, 247, 0.1)', padding: '15px', borderRadius: '10px', marginBottom: '20px', borderLeft: '4px solid var(--primary)', color: 'var(--text-secondary)' }}>
                                    Buku ini dikembalikan tepat waktu. Tidak ada denda yang dikenakan. Stok buku di perpustakaan akan otomatis diperbarui.
                                </div>
                            )}

                            <div className="modal-footer">
                                <button type="button" className="btn-cancel" onClick={() => setShowReturnModal(false)}>Batal</button>
                                <button
                                    type="submit"
                                    className="btn-confirm"
                                    style={{ background: (returnItem._isOverdue || returnItem._actualStatus === 'terlambat') ? 'var(--danger)' : 'var(--primary)' }}
                                >
                                    Proses Pengembalian
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL PEMBAYARAN DENDA (MOCK VIRTUAL ACCOUNT) --- */}
            {showPaymentModal && paymentItem && (
                <div className="modal-overlay" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0, 0, 0, 0.75)', // Background gelap transparan
                    backdropFilter: 'blur(8px)', // Efek blur di belakang modal
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000, padding: '20px'
                }}>
                    <div className="modal-content fade-in" style={{
                        background: '#1e1e2d', // Warna dasar kartu (gelap)
                        width: '100%', maxWidth: '420px',
                        borderRadius: '20px', padding: '30px',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', // Bayangan dramatis
                        border: '1px solid rgba(255, 255, 255, 0.08)', // Border halus
                        color: '#fff', position: 'relative'
                    }}>

                        {/* Header */}
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                            <div>
                                <h2 className="modal-title" style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700', color: '#fff' }}>
                                    Selesaikan Pembayaran
                                </h2>
                                <p className="modal-subtitle" style={{ margin: '5px 0 0', color: '#a0a0b0', fontSize: '0.9rem' }}>
                                    Silakan selesaikan denda buku Anda.
                                </p>
                            </div>
                            <button className="close-btn" onClick={() => setShowPaymentModal(false)} disabled={isProcessingPay} style={{
                                background: 'transparent', border: 'none', color: '#6c757d', fontSize: '1.5rem', cursor: 'pointer', lineHeight: 1
                            }}>×</button>
                        </div>

                        <form onSubmit={submitPayment}>
                            {/* Kotak Tagihan - Style Dark Card */}
                            <div style={{
                                background: 'linear-gradient(145deg, rgba(245, 158, 11, 0.15), rgba(245, 158, 11, 0.05))',
                                padding: '25px', borderRadius: '16px', marginBottom: '25px',
                                border: '1px solid rgba(245, 158, 11, 0.2)', textAlign: 'center'
                            }}>
                                <p style={{ margin: '0 0 10px', color: '#a0a0b0', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Denda</p>
                                <h1 style={{ margin: 0, color: 'var(--warning)', fontSize: '2.2rem', fontWeight: '800', textShadow: '0 0 20px rgba(245, 158, 11, 0.3)' }}>
                                    Rp {(Number(paymentItem.denda) || 0).toLocaleString('id-ID')}
                                </h1>
                                <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px dashed rgba(255,255,255,0.1)' }}>
                                    <p style={{ margin: 0, color: '#a0a0b0', fontSize: '0.85rem' }}>
                                        Untuk buku: <span style={{ color: '#fff', fontWeight: '500' }}>{paymentItem.judul || paymentItem.buku?.judul}</span>
                                    </p>
                                </div>
                            </div>

                            <div className="form-group" style={{ marginBottom: '20px' }}>
                                <label className="form-label" style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#fff', fontSize: '0.9rem' }}>Metode Pembayaran</label>
                                <select
                                    className="form-input"
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    disabled={isProcessingPay}
                                    style={{
                                        width: '100%', padding: '12px 15px', borderRadius: '10px',
                                        border: '1px solid #333', background: '#151521',
                                        color: '#fff', fontSize: '1rem', outline: 'none', cursor: 'pointer',
                                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)'
                                    }}
                                >
                                    <optgroup label="Virtual Account" style={{ color: '#ccc' }}>
                                        <option value="BCA Virtual Account">BCA Virtual Account</option>
                                        <option value="Mandiri Virtual Account">Mandiri Virtual Account</option>
                                        <option value="BRI Virtual Account">BRI Virtual Account</option>
                                    </optgroup>
                                    <optgroup label="E-Wallet" style={{ color: '#ccc' }}>
                                        <option value="GoPay">GoPay</option>
                                        <option value="OVO">OVO</option>
                                        <option value="Dana">DANA</option>
                                    </optgroup>
                                </select>
                            </div>

                            {/* Nomor Rekening - Dark Style */}
                            <div className="preview-box" style={{
                                background: '#151521', padding: '15px', borderRadius: '12px',
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                border: '1px solid #333', marginBottom: '25px'
                            }}>
                                <div>
                                    <small style={{ display: 'block', color: '#6c757d', marginBottom: '4px', fontSize: '0.8rem' }}>No. {paymentMethod}</small>
                                    <strong style={{ fontSize: '1.1rem', letterSpacing: '1px', color: '#fff', fontFamily: 'monospace' }}>
                                        8801 {Math.floor(1000 + Math.random() * 9000)} {Math.floor(1000 + Math.random() * 9000)}
                                    </strong>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => alert("Nomor disalin!")}
                                    style={{
                                        background: 'rgba(255,255,255,0.1)', border: 'none', padding: '6px 12px',
                                        borderRadius: '6px', cursor: 'pointer', color: '#fff', fontWeight: '600', fontSize: '0.75rem',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
                                    onMouseOut={(e) => e.target.style.background = 'rgba(255,255,255,0.1)'}
                                >
                                    Salin
                                </button>
                            </div>

                            <div className="modal-footer" style={{ display: 'flex', gap: '12px' }}>
                                <button type="button" className="btn-cancel" onClick={() => setShowPaymentModal(false)} disabled={isProcessingPay} style={{
                                    flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #333', background: 'transparent', color: '#a0a0b0', fontWeight: '600', cursor: 'pointer'
                                }}>
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="btn-confirm"
                                    disabled={isProcessingPay}
                                    style={{
                                        flex: 1.5, padding: '12px', borderRadius: '10px', border: 'none',
                                        background: isProcessingPay ? '#444' : 'var(--warning)',
                                        color: '#fff', fontWeight: '700', cursor: isProcessingPay ? 'not-allowed' : 'pointer',
                                        boxShadow: isProcessingPay ? 'none' : '0 4px 15px rgba(245, 158, 11, 0.4)',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseDown={(e) => !isProcessingPay && (e.target.style.transform = 'scale(0.98)')}
                                    onMouseUp={(e) => !isProcessingPay && (e.target.style.transform = 'scale(1)')}
                                >
                                    {isProcessingPay ? 'Memproses...' : 'Bayar Sekarang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* --- MODAL E-NOTA (STRUK DIGITAL) --- */}
            {/* --- MODAL E-NOTA (STRUK DIGITAL PREMIUM) --- */}
            {showNotaModal && notaItem && (
                <div className="modal-overlay">
                    {/* Kertas Struk */}
                    <div className="fade-in print-area" style={{
                        background: '#ffffff',
                        borderRadius: '20px',
                        width: '420px',
                        maxWidth: '95vw',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
                        overflow: 'hidden',
                        position: 'relative',
                        color: '#1f2937' // Text gelap agar jelas saat diprint
                    }}>

                        {/* Header Ungu */}
                        <div style={{
                            background: 'linear-gradient(135deg, #a855f7, #7e22ce)',
                            padding: '30px 20px 20px',
                            textAlign: 'center',
                            color: 'white',
                            position: 'relative'
                        }}>
                            <div style={{
                                width: '56px', height: '56px', background: 'rgba(255,255,255,0.2)',
                                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 12px auto', border: '2px solid rgba(255,255,255,0.5)'
                            }}>
                                <CheckCircle size={30} color="white" />
                            </div>
                            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '800', letterSpacing: '1px' }}>E-PERPUSTAKAAN</h2>
                            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', opacity: 0.9 }}>Bukti Pengembalian Resmi</p>
                        </div>

                        {/* Isi Struk */}
                        <div style={{ padding: '24px 32px' }}>
                            {/* Baris Info */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>No. Transaksi</span>
                                <strong style={{ fontSize: '0.9rem' }}>TRX-{String(notaItem.id_peminjaman).padStart(5, '0')}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>Tanggal Cetak</span>
                                <strong style={{ fontSize: '0.9rem' }}>{new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>Status</span>
                                <span style={{ background: '#d1fae5', color: '#059669', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700' }}>SELESAI</span>
                            </div>

                            <hr style={{ border: 'none', borderTop: '2px dashed #d1d5db', margin: '20px 0' }} />

                            {/* Detail Buku */}
                            <div style={{ marginBottom: '16px' }}>
                                <span style={{ color: '#6b7280', fontSize: '0.85rem', display: 'block', marginBottom: '4px' }}>Judul Buku</span>
                                <strong style={{ fontSize: '1.1rem', lineHeight: '1.3', display: 'block' }}>
                                    {notaItem.buku?.judul || notaItem.judul}
                                </strong>
                                <span style={{ fontSize: '0.85rem', color: '#4b5563' }}>oleh {notaItem.buku?.pengarang || notaItem.pengarang || '-'}</span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>Tgl Dipinjam</span>
                                <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{new Date(notaItem.tgl_pinjam).toLocaleDateString('id-ID')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>Tgl Dikembalikan</span>
                                <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{notaItem.tgl_dikembalikan ? new Date(notaItem.tgl_dikembalikan).toLocaleDateString('id-ID') : new Date().toLocaleDateString('id-ID')}</span>
                            </div>

                            {/* Kotak Denda (Akan beda warna kalau ada denda) */}
                            <div style={{
                                background: (Number(notaItem.denda) > 0) ? '#fef2f2' : '#f3f4f6',
                                padding: '16px', borderRadius: '12px', marginTop: '20px',
                                border: (Number(notaItem.denda) > 0) ? '1px solid #fecaca' : 'none'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: '#4b5563', fontSize: '0.9rem' }}>Total Denda</span>
                                    <strong style={{ fontSize: '1.2rem', color: (Number(notaItem.denda) > 0) ? '#ef4444' : '#111827' }}>
                                        Rp {(Number(notaItem.denda) || 0).toLocaleString('id-ID')}
                                    </strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                                    <span style={{ color: '#6b7280', fontSize: '0.8rem' }}>Keterangan</span>
                                    <strong style={{ fontSize: '0.85rem', color: '#059669' }}>
                                        {notaItem.status_denda || 'LUNAS'}
                                    </strong>
                                </div>
                            </div>

                            {/* Fake Barcode / Footer */}
                            <div style={{ textAlign: 'center', marginTop: '24px' }}>
                                {/* Garis-garis Barcode pakai CSS murni */}
                                <div style={{
                                    height: '40px', width: '80%', margin: '0 auto 10px',
                                    background: 'repeating-linear-gradient(90deg, #111827, #111827 2px, transparent 2px, transparent 4px, #111827 4px, #111827 5px, transparent 5px, transparent 8px, #111827 8px, #111827 12px, transparent 12px, transparent 14px)',
                                    opacity: 0.8
                                }} />
                                <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af', letterSpacing: '2px' }}>
                                    {notaItem.id_peminjaman}8801{Math.floor(100 + Math.random() * 900)}
                                </p>
                            </div>
                        </div>

                        {/* Tombol Aksi (Otomatis hilang saat diprint) */}
                        <div className="no-print" style={{
                            display: 'flex', gap: '12px', padding: '0 32px 32px', background: '#ffffff'
                        }}>
                            <button
                                onClick={() => setShowNotaModal(false)}
                                style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #d1d5db', background: 'white', color: '#4b5563', cursor: 'pointer', fontWeight: '600', transition: '0.2s' }}
                                onMouseEnter={(e) => e.target.style.background = '#f3f4f6'}
                                onMouseLeave={(e) => e.target.style.background = 'white'}
                            >
                                Tutup
                            </button>
                            <button
                                onClick={handlePrintNota}
                                style={{ flex: 2, padding: '12px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #a855f7, #7e22ce)', color: 'white', cursor: 'pointer', fontWeight: '700', transition: '0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                            >
                                <Download size={18} /> Cetak Struk
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default MyBorrowings;