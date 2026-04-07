import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DataBuku from "./DataBuku";
import DataKategori from "./DataKategori";
import DataAkunAdmin from "./akun_anggota";
import DataPeminjam from "./DataPeminjam";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import ProfileModal from "../components/ProfileModal";
// import { BookOpenCheck } from "lucide-react";
import DataPengembalian from "./DataPengembalian";
import DashboardContent from "../components/DashboardContent";

const DigitalLibraryDashboard = () => {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  const [user, setUser] = useState({
    nama: "Admin",
    role: "Administrator",
    id: null
  });

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const [stats, setStats] = useState({
    totalBuku: 0,
    totalAdmin: 0,
    totalPinjam: 0,
    totalDenda: 0,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch books data to calculate stats
        const response = await fetch("http://localhost:3000/api/buku");
        const result = await response.json();

        if (result.success && result.data) {
          const books = result.data;
          const totalBuku = books.length;
          const totalStok = books.reduce((sum, book) => sum + (book.stok || 0), 0);
          
          setStats({
            totalBuku: totalBuku,
            totalAdmin: 4, // Static data for now
            totalPinjam: Math.floor(totalBuku * 0.7), // Estimate 70% borrowed
            totalDenda: Math.floor(totalBuku * 0.1 * 5000) // Estimate 10% with average 5000 fine
          });
        }
      } catch (error) {
        console.error("Gagal ambil data dashboard:", error);
        // Set default values if API fails
        setStats({
          totalBuku: 0,
          totalAdmin: 4,
          totalPinjam: 0,
          totalDenda: 0
        });
      }
    };

    fetchDashboardData();
  }, []);

  const [admins] = useState([
    { id: 1, name: "Dewi Sari", username: "@dewisari", avatar: "👩" },
    { id: 2, name: "Bambang Haryanto", username: "@bambang_gg_gaming", avatar: "👨" },
    { id: 3, name: "Rina Kusuma", username: "@rinakusuma", avatar: "👩" },
    { id: 4, name: "Budi Hartono", username: "@budihartono", avatar: "👨" },
  ]);

  const [loans] = useState([
    { id: 1, book: "Laskar Pelangi", borrower: "Ahmad Zaki", loanDate: "12 Des 2025", returnDate: "19 Des 2025", status: "Terlambat" },
    { id: 2, book: "Bumi Manusia", borrower: "Siti Nurhaliza", loanDate: "5 Jan 2026", returnDate: "12 Jan 2026", status: "Dikembalikan" },
    { id: 3, book: "Sang Pemimpi", borrower: "Budi Santoso", loanDate: "8 Jan 2026", returnDate: "23 Jan 2026", status: "Dipinjam" },
    { id: 4, book: "Perahu Kertas", borrower: "Rina Wijaya", loanDate: "3 Jan 2026", returnDate: "10 Jan 2026", status: "Dipinjam" },
  ]);

  const chartData = [
    { month: "Jan", borrowed: 22, returned: 20 },
    { month: "Feb", borrowed: 28, returned: 25 },
    { month: "Mar", borrowed: 35, returned: 32 },
    { month: "Apr", borrowed: 32, returned: 30 },
    { month: "Mei", borrowed: 38, returned: 36 },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="d-flex" style={{ minHeight: "100vh", backgroundColor: "#f0f4f8" }}>
      <Sidebar
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        handleLogout={handleLogout}
      />

      <div className="flex-grow-1">
        <Topbar
          activeMenu={activeMenu}
          setShowProfileModal={setShowProfileModal}
          user={user}
        />

        <div className="p-4" style={{ width: "100%", overflowY: "auto", height: "calc(100vh - 73px)" }}>
          {activeMenu === "dashboard" && (
            <DashboardContent
              stats={stats}
              loans={loans}
              admins={admins}
              chartData={chartData}
              setActiveMenu={setActiveMenu}
              user={user}
            />
          )}
          {activeMenu === "books" && (
            <DataBuku onSelectBook={(book) => setSelectedBook(book)} />
          )}
          {activeMenu === "loans" && <DataPeminjam />}
          {activeMenu === "admin" && <DataAkunAdmin />}
          {activeMenu === "categories" && <DataKategori />}
          {activeMenu === "returns" && <DataPengembalian />}
        </div>
      </div>

      <ProfileModal
        show={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        handleLogout={handleLogout}
        user={user}
        setUser={setUser}
      />
    </div>
  );
};

export default DigitalLibraryDashboard;
