import React from "react";
import {
    LayoutDashboard,
    Users,
    Book,
    TrendingUp,
    Tag,
    LogOut,
    RotateCcw,
    FileText,
    Award,
    Bell
} from "lucide-react";

const Sidebar = ({ activeMenu, setActiveMenu, handleLogout }) => {
    const menuItems = [
        {
            id: "dashboard",
            icon: <LayoutDashboard size={20} />,
            label: "Dashboard Utama",
            gradient: "linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)"
        },
        {
            id: "admin",
            icon: <Users size={20} />,
            label: "Kelola Anggota",
            gradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)"
        },
        {
            id: "books",
            icon: <Book size={20} />,
            label: "Daftar Koleksi Buku",
            gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)"
        },
        {
            id: "loans",
            icon: <FileText size={20} />,
            label: "Transaksi Peminjaman",
            gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
        },
        {
            id: "returns",
            icon: <RotateCcw size={20} />,
            label: "Pengembalian & Denda",
            gradient: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)"
        },
        {
            id: "categories",
            icon: <Tag size={20} />,
            label: "Kategori Buku",
            gradient: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
        }
    ];

    return (
        <div
            className="bg-white d-flex flex-column"
            style={{
                width: "280px",
                minWidth: "280px",
                maxWidth: "280px",
                minHeight: "100vh",
                boxShadow: "4px 0 25px rgba(0,0,0,0.1)",
                position: "sticky",
                top: 0,
                height: "100vh",
                zIndex: 1000,
                flexShrink: 0,
                background: "linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%)",
                borderRight: "1px solid rgba(0,0,0,0.05)"
            }}
        >
            {/* Header / Logo */}
            <div
                className="p-4 border-bottom"
                style={{ borderBottom: "2px solid rgba(126, 34, 206, 0.1)" }}
            >
                <div className="d-flex align-items-center gap-3">

                    <div className="logo-box text-white rounded-3 d-flex align-items-center justify-content-center">
                        <Book size={24} />
                    </div>

                    <div>
                        <h5
                            className="mb-0 fw-bold"
                            style={{
                                color: "#7e22ce",
                                fontSize: "1.3rem",
                                letterSpacing: "0.5px"
                            }}
                        >
                            LibraSys
                        </h5>
                        <small className="text-muted" style={{ fontSize: "0.80rem" }}>
                            Sistem Perpustakaan
                        </small>
                    </div>

                </div>

                {/* STYLE SATU PAKET */}
                <style>
                    {`
      .logo-box {
        width: 53px;
        height: 53px;
        flex-shrink: 0;
        background: linear-gradient(135deg, #a855f7 0%, #7e22ce 100%);
        box-shadow: 0 8px 20px rgba(168, 85, 247, 0.4);
        background-size: 200% 200%;
        animation: glow 2.5s ease-in-out infinite,
                   gradientMove 6s ease infinite;
      }

      @keyframes glow {
        0% {
          box-shadow: 0 8px 20px rgba(168, 85, 247, 0.4);
        }
        50% {
          box-shadow: 0 12px 28px rgba(168, 85, 247, 0.7);
        }
        100% {
          box-shadow: 0 8px 20px rgba(168, 85, 247, 0.4);
        }
      }

      @keyframes gradientMove {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
    `}
                </style>
            </div>

            {/* Menu Navigasi */}
            <div className="p-3 flex-grow-1 overflow-auto">
                {menuItems.map((item) => (
                    <div
                        key={item.id}
                        className={`d-flex align-items-center gap-3 p-3 rounded-3 mb-2 cursor-pointer position-relative overflow-hidden ${activeMenu === item.id ? "text-white" : "text-secondary"
                            }`}
                        onClick={() => setActiveMenu(item.id)}
                        style={{
                            cursor: "pointer",
                            background: activeMenu === item.id ? item.gradient : "transparent",
                            transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                            transform: activeMenu === item.id ? "translateX(8px)" : "translateX(0)",
                            boxShadow: activeMenu === item.id
                                ? "0 8px 25px rgba(0,0,0,0.15)"
                                : "0 2px 8px rgba(0,0,0,0.05)",
                            borderLeft: activeMenu === item.id
                                ? `4px solid ${item.gradient.split(' ')[2]}`
                                : "4px solid transparent",
                            borderRadius: "12px"
                        }}
                        onMouseEnter={(e) => {
                            if (activeMenu !== item.id) {
                                e.currentTarget.style.transform = "translateX(4px)";
                                e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.08)";
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (activeMenu !== item.id) {
                                e.currentTarget.style.transform = "translateX(0)";
                                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)";
                            }
                        }}
                    >
                        <div
                            className="d-flex align-items-center justify-content-center"
                            style={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "8px",
                                background: activeMenu === item.id
                                    ? "rgba(255,255,255,0.2)"
                                    : "rgba(0,0,0,0.05)",
                                transition: "all 0.3s ease"
                            }}
                        >
                            {item.icon}
                        </div>
                        <span
                            className="fw-semibold"
                            style={{
                                fontSize: "0.95rem",
                                transition: "all 0.3s ease",
                                letterSpacing: "0.3px"
                            }}
                        >
                            {item.label}
                        </span>
                        {activeMenu === item.id && (
                            <div
                                className="position-absolute top-0 start-0 w-100 h-100"
                                style={{
                                    background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
                                    animation: "ripple 2s infinite"
                                }}
                            />
                        )}
                    </div>
                ))}
            </div>

            {/* Divider */}
            <div className="px-3 py-2" style={{ borderTop: "1px solid rgba(0,0,0,0.05)" }}>
                <div style={{ height: "1px", background: "linear-gradient(90deg, transparent, rgba(126, 34, 206, 0.3), transparent)" }} />
            </div>

            {/* Tombol Logout */}
            <div className="p-3 px-4">
                <div
                    className="p-3 rounded-3 d-flex align-items-center gap-3 w-100"
                    onClick={handleLogout}
                    style={{
                        cursor: "pointer",
                        background: "linear-gradient(135deg, #fee2e2 0%, #fef2f2 100%)",
                        border: "1px solid #fecaca",
                        color: "#ef4444",
                        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                        borderRadius: "12px",
                        boxShadow: "0 2px 8px rgba(239, 68, 68, 0.1)"
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)";
                        e.currentTarget.style.color = "#fff";
                        e.currentTarget.style.transform = "translateX(8px)";
                        e.currentTarget.style.boxShadow = "0 8px 25px rgba(239, 68, 68, 0.3)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = "linear-gradient(135deg, #fee2e2 0%, #fef2f2 100%)";
                        e.currentTarget.style.color = "#ef4444";
                        e.currentTarget.style.transform = "translateX(0)";
                        e.currentTarget.style.boxShadow = "0 2px 8px rgba(239, 68, 68, 0.1)";
                    }}
                >
                    <div
                        className="d-flex align-items-center justify-content-center"
                        style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "8px",
                            background: "rgba(239, 68, 68, 0.1)",
                            transition: "all 0.3s ease"
                        }}
                    >
                        <LogOut size={20} />
                    </div>
                    <span className="fw-bold" style={{ fontSize: "0.95rem" }}>
                        Keluar Sistem
                    </span>
                </div>
            </div>

            <style jsx>{`
                @keyframes pulse {
                    0%, 100% {
                        box-shadow: 0 0 0 0 rgba(168, 85, 247, 0.4);
                    }
                    50% {
                        box-shadow: 0 0 0 8px rgba(168, 85, 247, 0);
                    }
                }
                
                @keyframes ripple {
                    0% {
                        transform: scale(0);
                        opacity: 0.5;
                    }
                    100% {
                        transform: scale(2);
                        opacity: 0;
                    }
                }
                
                .cursor-pointer {
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
};

export default Sidebar;