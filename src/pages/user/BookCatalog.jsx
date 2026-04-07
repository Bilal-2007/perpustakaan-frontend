import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Search, Grid, List, BookOpen, Star,
  Heart, Info, X, CheckCircle, AlertCircle, ShoppingBag,
  Calendar, User as UserIcon, Book, Filter, SortAsc, SortDesc,
  ChevronLeft, ChevronRight, Loader, Sparkles, Eye, EyeOff,
  Share2, Bookmark, BookmarkCheck, Clock, Tag, Award, TrendingUp,
  Download, Printer, Share, MessageSquare, ThumbsUp, ThumbsDown,
  MoreVertical, Plus, Minus, RefreshCw, User, Target
} from 'lucide-react';

// Import Service
import { bookService } from '../../services/bookService';

// ================= BORROW FORM MODAL COMPONENT =================
const BorrowFormModal = ({ isOpen, onClose, book, onSubmit }) => {
  const [borrowDate] = useState(new Date().toISOString().split('T')[0]);
  const [returnDate, setReturnDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !book) return null;

  const minReturnDate = (() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  })();

  const maxReturnDate = (() => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().split('T')[0];
  })();

  const calculateDuration = () => {
    const start = new Date(borrowDate);
    const end = new Date(returnDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({
        id_buku: book.id_buku,
        tgl_pinjam: borrowDate,
        tgl_kembali: returnDate,
        catatan: notes
      });
      onClose();
    } catch (error) {
      console.error('Error submitting borrow:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const [refreshFav, setRefreshFav] = useState(false); // State pancingan biar UI langsung berubah

  return (
    <>
      <style>{`
        @keyframes modalSlideIn {
          from { opacity: 0; transform: translateY(-20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 12px 30px rgba(168, 85, 247, 0.4); }
          50% { box-shadow: 0 12px 40px rgba(168, 85, 247, 0.6); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input[type="date"]::-webkit-calendar-picker-indicator {
          filter: invert(1);
          cursor: pointer;
          opacity: 0.7;
        }
        input[type="date"]::-webkit-calendar-picker-indicator:hover {
          opacity: 1;
        }
        textarea::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }
      `}</style>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.92)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 3000,
          animation: 'fadeIn 0.3s ease'
        }}
        onClick={onClose}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.98), rgba(23, 20, 58, 0.98))',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '32px',
            padding: '3rem',
            width: '700px',
            maxWidth: '95vw',
            maxHeight: '90vh',
            overflowY: 'auto',
            position: 'relative',
            boxShadow: '0 30px 80px rgba(0, 0, 0, 0.7), 0 0 60px rgba(168, 85, 247, 0.3)',
            animation: 'modalSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '1.5rem',
              right: '1.5rem',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '12px',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255, 255, 255, 0.8)',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              zIndex: 10
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(239, 68, 68, 0.2)';
              e.target.style.transform = 'rotate(90deg)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.1)';
              e.target.style.transform = 'rotate(0deg)';
            }}
          >
            <X size={24} />
          </button>

          {/* Header */}
          <div style={{
            textAlign: 'center',
            marginBottom: '2.5rem',
            paddingBottom: '2rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem',
              boxShadow: '0 12px 30px rgba(168, 85, 247, 0.4)',
              animation: 'pulse-glow 2s ease-in-out infinite'
            }}>
              <BookOpen size={40} color="white" strokeWidth={2} />
            </div>
            <h2 style={{
              fontSize: '2rem',
              fontWeight: '800',
              color: 'white',
              marginBottom: '0.5rem',
              background: 'linear-gradient(135deg, #fff, #e9d5ff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Form Peminjaman Buku
            </h2>
            <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '1rem' }}>
              Lengkapi data peminjaman untuk melanjutkan
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Book Identity Section */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '20px',
              padding: '1.5rem',
              marginBottom: '2rem'
            }}>
              <h3 style={{
                color: 'white',
                fontSize: '1.1rem',
                fontWeight: '700',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Info size={20} /> Identitas Buku
              </h3>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'start' }}>
                <div style={{
                  flexShrink: 0,
                  width: '120px',
                  height: '160px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                  border: '2px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <img
                    src={book.gambar ? `http://localhost:3000/uploads/${book.gambar}` : 'https://placehold.co/120x160/222/fff?text=No+Image'}
                    alt={book.judul}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.onerror = null; // Mencegah loop
                      e.target.src = 'https://placehold.co/120x160/222/fff?text=No+Image';
                    }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{
                      display: 'block',
                      color: 'rgba(255, 255, 255, 0.5)',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: '0.5rem'
                    }}>Judul Buku</label>
                    <div style={{ color: 'white', fontSize: '1.1rem', fontWeight: '700', lineHeight: '1.4' }}>
                      {book.judul}
                    </div>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{
                      display: 'block',
                      color: 'rgba(255, 255, 255, 0.5)',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: '0.5rem'
                    }}>Penulis/Pengarang</label>
                    <div style={{
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontSize: '0.95rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <UserIcon size={16} />
                      {book.pengarang}
                    </div>
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      color: 'rgba(255, 255, 255, 0.5)',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: '0.5rem'
                    }}>Kategori</label>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: 'rgba(168, 85, 247, 0.2)',
                      color: '#e9d5ff',
                      padding: '0.4rem 1rem',
                      borderRadius: '10px',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      border: '1px solid rgba(168, 85, 247, 0.3)'
                    }}>
                      <Tag size={14} />
                      {book.kategori || 'Umum'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Time Settings Section */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '20px',
              padding: '1.5rem',
              marginBottom: '2rem'
            }}>
              <h3 style={{
                color: 'white',
                fontSize: '1.1rem',
                fontWeight: '700',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Calendar size={20} /> Pengaturan Waktu
              </h3>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{
                  display: 'block',
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontSize: '0.9rem',
                  marginBottom: '0.75rem',
                  fontWeight: '600'
                }}>Tanggal Pinjam</label>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  background: 'rgba(0, 0, 0, 0.3)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '12px',
                  padding: '1rem 1.25rem',
                  position: 'relative'
                }}>
                  <Calendar size={20} color="rgba(255, 255, 255, 0.5)" />
                  <input
                    type="date"
                    value={borrowDate}
                    disabled
                    style={{
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      color: 'rgba(255, 255, 255, 0.6)',
                      fontSize: '1rem',
                      fontWeight: '500',
                      outline: 'none',
                      cursor: 'not-allowed'
                    }}
                  />
                  <div style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    padding: '0.35rem 0.85rem',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    color: 'rgba(255, 255, 255, 0.7)'
                  }}>Hari Ini</div>
                </div>
                <p style={{
                  color: 'rgba(255, 255, 255, 0.4)',
                  fontSize: '0.8rem',
                  marginTop: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Info size={14} />
                  Tanggal peminjaman otomatis hari ini dan tidak dapat diubah
                </p>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{
                  display: 'block',
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontSize: '0.9rem',
                  marginBottom: '0.75rem',
                  fontWeight: '600'
                }}>Rencana Tanggal Kembali <span style={{ color: '#ef4444' }}>*</span></label>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '2px solid rgba(168, 85, 247, 0.3)',
                  borderRadius: '12px',
                  padding: '1rem 1.25rem',
                  transition: 'all 0.3s ease'
                }}>
                  <Clock size={20} color="#a855f7" />
                  <input
                    type="date"
                    value={returnDate}
                    min={minReturnDate}
                    max={maxReturnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    required
                    style={{
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      color: 'white',
                      fontSize: '1rem',
                      fontWeight: '500',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  />
                </div>
                <p style={{
                  color: 'rgba(255, 255, 255, 0.5)',
                  fontSize: '0.8rem',
                  marginTop: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Sparkles size={14} />
                  Anda dapat memilih tanggal antara besok hingga 30 hari ke depan
                </p>
              </div>
              <div style={{
                background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(236, 72, 153, 0.15))',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '12px',
                padding: '1rem 1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                    Durasi Peminjaman
                  </div>
                  <div style={{
                    color: 'white',
                    fontSize: '1.5rem',
                    fontWeight: '800',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Target size={24} color="#a855f7" />
                    {calculateDuration()} Hari
                  </div>
                </div>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  padding: '0.5rem 1rem',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <div style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.7rem', marginBottom: '0.25rem' }}>
                    Tenggat Waktu
                  </div>
                  <div style={{ color: 'white', fontSize: '0.9rem', fontWeight: '700' }}>
                    {new Date(returnDate).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Notes Section */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '20px',
              padding: '1.5rem',
              marginBottom: '2rem'
            }}>
              <h3 style={{
                color: 'white',
                fontSize: '1.1rem',
                fontWeight: '700',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <MessageSquare size={20} /> Catatan (Opsional)
              </h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tulis catatan atau pesan untuk admin di sini... (contoh: Untuk tugas makalah, Kondisi buku sudah ada lipatan di halaman 10)"
                maxLength={500}
                style={{
                  width: '100%',
                  minHeight: '120px',
                  padding: '1rem',
                  background: 'rgba(0, 0, 0, 0.3)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '0.95rem',
                  resize: 'vertical',
                  outline: 'none',
                  fontFamily: 'inherit',
                  lineHeight: '1.6',
                  transition: 'all 0.3s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(168, 85, 247, 0.5)';
                  e.target.style.background = 'rgba(0, 0, 0, 0.4)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                  e.target.style.background = 'rgba(0, 0, 0, 0.3)';
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                <p style={{
                  color: 'rgba(255, 255, 255, 0.5)',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Info size={14} />
                  Catatan akan dilihat oleh admin perpustakaan
                </p>
                <span style={{
                  color: notes.length > 450 ? '#ef4444' : 'rgba(255, 255, 255, 0.5)',
                  fontSize: '0.8rem',
                  fontWeight: '600'
                }}>
                  {notes.length}/500
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '1rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                style={{
                  flex: 1,
                  padding: '1rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '14px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  opacity: isSubmitting ? 0.5 : 1
                }}
                onMouseEnter={(e) => {
                  if (!isSubmitting) {
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    e.target.style.transform = 'translateY(-2px)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.05)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !returnDate}
                style={{
                  flex: 2,
                  padding: '1rem',
                  background: isSubmitting || !returnDate
                    ? 'linear-gradient(135deg, #6b7280, #4b5563)'
                    : 'linear-gradient(135deg, #10b981, #059669, #047857)',
                  border: 'none',
                  borderRadius: '14px',
                  color: 'white',
                  fontSize: '1rem',
                  fontWeight: '700',
                  cursor: isSubmitting || !returnDate ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: isSubmitting || !returnDate
                    ? 'none'
                    : '0 6px 20px rgba(16, 185, 129, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem'
                }}
                onMouseEnter={(e) => {
                  if (!isSubmitting && returnDate) {
                    e.target.style.transform = 'translateY(-3px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(16, 185, 129, 0.7)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = isSubmitting || !returnDate
                    ? 'none'
                    : '0 6px 20px rgba(16, 185, 129, 0.5)';
                }}
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw size={20} className="spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <CheckCircle size={20} />
                    Konfirmasi Peminjaman
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

// Fungsi ini ditaruh di halaman KatalogBuku.jsx
const handleAddFavorite = (book) => {
  // 1. Ambil data favorit yang sudah ada
  let currentFavs = JSON.parse(localStorage.getItem('dataFavoritKu')) || [];

  // 2. Cek apakah buku sudah ada di favorit (biar nggak double)
  const isAlreadyFav = currentFavs.find(fav => (fav.id || fav.id_buku) === (book.id || book.id_buku));

  if (!isAlreadyFav) {
    // 3. Tambahkan tanggal penambahan (untuk fitur sorting "Baru Ditambahkan")
    const bookWithDate = { ...book, addedAt: new Date().toISOString() };

    // 4. Masukkan ke array dan simpan lagi ke localStorage
    currentFavs.push(bookWithDate);
    localStorage.setItem('dataFavoritKu', JSON.stringify(currentFavs));
    alert(`${book.judul} berhasil ditambahkan ke Favorit!`);
  } else {
    alert("Buku ini sudah ada di daftar Favorit kamu.");
  }
};

// ================= CUSTOM HOOKS =================
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

const useIntersectionObserver = (ref, options) => {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    }, options);
    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [ref, options]);
  return isVisible;
};

// ================= SUB-COMPONENTS =================
const SkeletonCard = () => (
  <div className="skeleton-card" style={{
    background: 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.1))',
    borderRadius: '20px',
    padding: '1.25rem',
    animation: 'pulse 1.5s ease-in-out infinite'
  }}>
    <div style={{
      height: '240px',
      background: 'linear-gradient(90deg, rgba(255,255,255,0.08), rgba(255,255,255,0.15), rgba(255,255,255,0.08))',
      borderRadius: '16px',
      marginBottom: '1rem',
      animation: 'pulse 1.5s ease-in-out infinite'
    }} />
    <div style={{ height: '16px', background: 'rgba(255,255,255,0.1)', borderRadius: '8px', marginBottom: '8px', width: '80%' }} />
    <div style={{ height: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '8px', marginBottom: '16px', width: '60%' }} />
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <div style={{ height: '20px', width: '60px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }} />
      <div style={{ height: '32px', width: '80px', background: 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(236,72,153,0.2))', borderRadius: '10px' }} />
    </div>
  </div>
);

const Toast = ({ toast }) => {
  if (!toast.show) return null;

  const toastStyles = {
    info: { background: 'linear-gradient(135deg, #3b82f6, #2563eb)', icon: <Info size={20} /> },
    success: { background: 'linear-gradient(135deg, #10b981, #059669)', icon: <CheckCircle size={20} /> },
    error: { background: 'linear-gradient(135deg, #ef4444, #dc2626)', icon: <AlertCircle size={20} /> },
    warning: { background: 'linear-gradient(135deg, #f59e0b, #d97706)', icon: <AlertCircle size={20} /> }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px', // <--- UBAH INI (Dulu 'top: 20px')
      right: '20px',
      background: toastStyles[toast.type].background,
      color: 'white',
      padding: '16px 24px',
      borderRadius: '12px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      zIndex: 4000, // Pastikan zIndex tinggi
      transform: 'translateX(400px)', // Mulai dari luar layar kanan
      animation: 'toastSlideIn 0.3s ease forwards, toastSlideOut 0.3s ease 2.7s forwards',
      border: '1px solid rgba(255,255,255,0.2)'
    }}>
      {toastStyles[toast.type].icon}
      <span style={{ fontWeight: '500' }}>{toast.message}</span>
    </div>
  );
};

const FilterModal = ({ isOpen, onClose, filters, setFilters, onApply }) => {
  if (!isOpen) return null;
  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1500,
        animation: 'fadeIn 0.3s ease'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'rgba(30, 27, 75, 0.95)', border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '24px', padding: '2.5rem', width: '500px', maxWidth: '95vw',
          position: 'relative', boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '1.5rem', right: '1.5rem',
            background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer'
          }}
        >
          <X size={24} />
        </button>
        <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'white', marginBottom: '1.5rem' }}>
          Filter Lanjutan
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', marginBottom: '8px', fontSize: '0.85rem' }}>
              Tahun Terbit (Min - Max)
            </label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <input
                type="number"
                placeholder="Min"
                value={filters.minYear}
                onChange={(e) => setFilters({ ...filters, minYear: e.target.value })}
                style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxYear}
                onChange={(e) => setFilters({ ...filters, maxYear: e.target.value })}
                style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
              />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', marginBottom: '8px', fontSize: '0.85rem' }}>Ketersediaan</label>
            <div style={{ display: 'flex', gap: '12px' }}>
              {['all', 'available', 'unavailable'].map((option) => (
                <button
                  key={option}
                  onClick={() => setFilters({ ...filters, availability: option })}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    background: filters.availability === option ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
                    color: filters.availability === option ? 'white' : 'rgba(255,255,255,0.7)',
                    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500'
                  }}
                >
                  {option === 'all' && 'Semua'}
                  {option === 'available' && 'Tersedia'}
                  {option === 'unavailable' && 'Habis'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', marginBottom: '8px', fontSize: '0.85rem' }}>Rating Minimum</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <input
                type="range"
                min="0" max="5" step="0.5"
                value={filters.minRating}
                onChange={(e) => setFilters({ ...filters, minRating: parseFloat(e.target.value) })}
                style={{ flex: 1, accentColor: '#a855f7' }}
              />
              <span style={{ color: 'white', fontWeight: '600', minWidth: '30px' }}>{filters.minRating}</span>
              <Star size={16} fill="#f59e0b" color="#f59e0b" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button
              onClick={() => setFilters({ minYear: '', maxYear: '', minRating: 0, availability: 'all', sortBy: 'terbaru' })}
              style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: 'white', cursor: 'pointer', fontWeight: '600' }}
            >
              Reset
            </button>
            <button
              onClick={onApply}
              style={{ flex: 1, padding: '12px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #a855f7, #ec4899)', color: 'white', cursor: 'pointer', fontWeight: '600' }}
            >
              Terapkan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Grid Card Component
const GridCard = ({ book, index, wishlist, readingProgress, bookStats, toggleWishlist, handleBorrow, handleShare, handleDownload, setSelectedBook, addToRecentlyViewed }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const isInWishlist = wishlist.includes(book.id_buku);
  const progress = readingProgress[book.id_buku]?.progress || 0;
  const stats = bookStats[book.id_buku] || {};

  return (
    <div
      className={`book-card-grid ${isHovered ? 'hovered' : ''}`}
      onMouseEnter={() => { setIsHovered(true); setShowActions(true); }}
      onMouseLeave={() => { setIsHovered(false); setShowActions(false); }}
      onClick={() => { setSelectedBook(book); addToRecentlyViewed(book); }}
      style={{
        background: isHovered ? 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.12))' : 'rgba(255, 255, 255, 0.04)',
        border: isHovered ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px', padding: '1.25rem', cursor: 'pointer',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isHovered ? 'translateY(-8px)' : 'translateY(0)',
        boxShadow: isHovered ? '0 20px 40px rgba(0,0,0,0.4), 0 0 40px rgba(168,85,247,0.2)' : '0 8px 24px rgba(0,0,0,0.3)',
        animation: `fadeInUp 0.5s ease ${index * 0.1}s both`, position: 'relative', overflow: 'hidden'
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: isHovered ? 'radial-gradient(circle at center, rgba(168,85,247,0.1) 0%, transparent 70%)' : 'none', pointerEvents: 'none', transition: 'all 0.4s ease' }} />

      <div className="book-cover-wrapper" style={{ position: 'relative', marginBottom: '1.25rem', borderRadius: '16px', overflow: 'hidden', aspectRatio: '3/4', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', transform: isHovered ? 'scale(1.05)' : 'scale(1)', transition: 'transform 0.4s ease' }}>
        <img
          src={book.gambar ? `http://localhost:3000/uploads/${book.gambar}` : "https://placehold.co/300x400/222/fff?text=No+Image"}
          alt={book.judul}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease', transform: isHovered ? 'scale(1.1)' : 'scale(1)' }}
          onLoad={() => setShowActions(true)}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/300x400/222/fff?text=No+Image';
          }}
        />
        {/* <div style={{ position: 'absolute', top: '10px', right: '10px', padding: '4px 10px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 'bold', background: book.stok > 0 ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.95), rgba(5, 150, 105, 0.95))' : 'linear-gradient(135deg, rgba(239, 68, 68, 0.95), rgba(220, 38, 38, 0.95))', color: 'white', backdropFilter: 'blur(4px)', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', animation: book.stok > 0 ? 'pulseBadge 2s ease-in-out infinite' : 'none' }}>
          {book.stok > 0 ? `${book.stok} Tersedia` : 'Habis'}
        </div> */}
        {progress > 0 && (
          <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '10px', height: '6px', background: 'rgba(0,0,0,0.5)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #3b82f6, #6366f1)', transition: 'width 0.5s ease' }} />
          </div>
        )}
        {isHovered && (
          <div style={{ position: 'absolute', bottom: '0', left: '0', right: '0', background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)', padding: '16px', color: 'white', transform: 'translateY(100%)', transition: 'transform 0.3s ease', animation: 'slideInUp 0.3s ease forwards' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>👁️ {stats.views || 0}</span>
              <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>⭐ {stats.averageRating || '4.5'}</span>
              <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>❤️ {stats.favorites || 0}</span>
            </div>
          </div>
        )}
      </div>
      <div className="book-info">
        <div style={{ fontSize: '0.75rem', background: 'linear-gradient(135deg, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: '700', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {book.kategori || "Umum"}
        </div>
        <h6 style={{ fontSize: '1rem', fontWeight: '700', color: 'white', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.3 }}>
          {book.judul}
        </h6>
        <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', marginBottom: '1rem', height: '32px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
          {book.pengarang}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f59e0b', fontSize: '0.85rem', fontWeight: '600' }}>
            <Star size={14} fill="currentColor" /> {stats.averageRating || '4.8'}
          </div>
          <button
            disabled={book.stok === 0}
            onClick={(e) => { e.stopPropagation(); handleBorrow(book); }}
            style={{
              padding: '6px 16px', borderRadius: '10px', border: 'none',
              background: book.stok > 0 ? 'linear-gradient(135deg, #10b981, #059669, #047857)' : 'linear-gradient(135deg, #334155, #1e293b)',
              color: 'white', fontSize: '0.8rem', fontWeight: '600',
              cursor: book.stok > 0 ? 'pointer' : 'not-allowed',
              transition: 'all 0.3s ease',
              boxShadow: book.stok > 0 ? '0 4px 12px rgba(16, 185, 129, 0.4)' : 'none'
            }}
            onMouseEnter={(e) => { if (book.stok > 0) { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 6px 20px rgba(16, 185, 129, 0.6)'; } }}
            onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = book.stok > 0 ? '0 4px 12px rgba(16, 185, 129, 0.4)' : 'none'; }}
          >
            {book.stok > 0 ? 'Pinjam' : 'Antri'}
          </button>
        </div>
      </div>
    </div>
  );
};

// List Card Component
const ListCard = ({ book, wishlist, bookStats, toggleWishlist, handleBorrow, setSelectedBook, addToRecentlyViewed }) => {
  const isInWishlist = wishlist.includes(book.id_buku);
  const stats = bookStats[book.id_buku] || {};

  return (
    <div
      className="book-card-list"
      onClick={() => { setSelectedBook(book); addToRecentlyViewed(book); }}
      style={{
        background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '16px', padding: '1.5rem', cursor: 'pointer', transition: 'all 0.3s ease',
        display: 'grid', gridTemplateColumns: '120px 1fr auto', gap: '1.5rem', alignItems: 'center'
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; e.currentTarget.style.transform = 'translateX(8px)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)'; e.currentTarget.style.transform = 'translateX(0)'; }}
    >
      <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}>
        <img
          src={book.gambar ? `http://localhost:3000/uploads/${book.gambar}` : "https://placehold.co/120x160/222/fff?text=No+Image"}
          alt={book.judul}
          style={{ width: '120px', height: '160px', objectFit: 'cover' }}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/120x160/222/fff?text=No+Image';
          }}
        />
        <div style={{ position: 'absolute', top: '8px', right: '8px', padding: '2px 8px', borderRadius: '6px', fontSize: '0.65rem', fontWeight: 'bold', background: book.stok > 0 ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)', color: 'white', backdropFilter: 'blur(4px)' }}>
          {book.stok > 0 ? '✅' : '❌'}
        </div>
      </div>
      <div>
        <div style={{ fontSize: '0.7rem', color: '#a855f7', fontWeight: '700', marginBottom: '6px', textTransform: 'uppercase' }}>{book.kategori}</div>
        <h5 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', marginBottom: '4px', lineHeight: 1.3 }}>{book.judul}</h5>
        <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', marginBottom: '8px' }}>{book.pengarang}</p>
        <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', marginBottom: '12px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {book.deskripsi?.substring(0, 100)}{book.deskripsi?.length > 100 ? '...' : ''}
        </p>
        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> <span>{book.tahun_terbit}</span></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Star size={14} color="#f59e0b" fill="#f59e0b" /> <span>{stats.averageRating || '4.8'}</span></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Book size={14} /> <span>{book.stok} Tersedia</span></div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
        <button
          onClick={(e) => { e.stopPropagation(); toggleWishlist(book.id_buku); }}
          style={{ width: '36px', height: '36px', borderRadius: '10px', background: isInWishlist ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255,255,255,0.1)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.3s ease', color: isInWishlist ? 'white' : 'rgba(255,255,255,0.7)', marginBottom: '4px' }}
        >
          {isInWishlist ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        </button>
        <button
          disabled={book.stok === 0}
          onClick={(e) => { e.stopPropagation(); handleBorrow(book); }}
          style={{ padding: '8px 20px', borderRadius: '10px', border: 'none', background: book.stok > 0 ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #334155, #1e293b)', color: 'white', fontSize: '0.85rem', fontWeight: '600', cursor: book.stok > 0 ? 'pointer' : 'not-allowed', transition: 'all 0.3s ease' }}
        >
          {book.stok > 0 ? 'Pinjam' : 'Habis'}
        </button>
      </div>
    </div>
  );
};

// Book Modal Component
const BookModal = ({ book, onClose, favorites, toggleFavorite, onBorrow, wishlist, bookStats, readingProgress, updateReadingProgress, toggleWishlist, handleShare, showToast, books, setSelectedBook, addToRecentlyViewed }) => {
  const [activeTab, setActiveTab] = useState('detail');
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const stats = bookStats[book.id_buku] || {};
  const isInWishlist = wishlist.includes(book.id_buku);
  const progress = readingProgress[book.id_buku]?.progress || 0;

  const tabs = [
    { id: 'detail', label: 'Detail Buku', icon: <Info size={18} /> },
  ];

  const handleProgressChange = (e) => {
    const value = parseInt(e.target.value);
    updateReadingProgress(book.id_buku, value);
  };

  const favoriteList = JSON.parse(localStorage.getItem('dataFavoritKu')) || [];
  const isFavorite = favorites.some(fav => (fav.id_buku || fav.id) === (book.id_buku || book.id));

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, animation: 'modalFadeIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
      onClick={onClose}
    >
      <div
        style={{ background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.98), rgba(23, 20, 58, 0.98))', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '28px', padding: '2.5rem', width: '950px', maxWidth: '95vw', position: 'relative', boxShadow: '0 30px 80px rgba(0,0,0,0.7), 0 0 60px rgba(168,85,247,0.3)', maxHeight: '90vh', overflowY: 'auto', transform: 'scale(1.02)', animation: 'modalScaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.8)', cursor: 'pointer', transition: 'all 0.3s ease', zIndex: 10 }}
        >
          <X size={20} />
        </button>
        <div style={{ display: 'flex', gap: '2.5rem', flexDirection: 'row', flexWrap: 'wrap' }}>
          <div style={{ width: '300px', flexShrink: 0, position: 'relative' }}>
            <div style={{ position: 'relative', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', border: '2px solid rgba(255,255,255,0.1)' }}>
              <img
                src={book.gambar ? `http://localhost:3000/uploads/${book.gambar}` : "https://placehold.co/300x450/222/fff?text=No+Image"}
                alt={book.judul}
                style={{ width: '100%', borderRadius: '18px', transition: 'transform 0.5s ease', transform: 'scale(1.02)' }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://placehold.co/300x450/222/fff?text=No+Image';
                }}
              />
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.6) 100%)', pointerEvents: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '1.5rem', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <button
                onClick={() => toggleFavorite(book)}
                style={{
                  flex: 1, padding: '10px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)',
                  background: isFavorite ? 'linear-gradient(135deg, #ec4899, #8b5cf6)' : 'rgba(255,255,255,0.05)',
                  color: isFavorite ? 'white' : 'rgba(255,255,255,0.8)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', cursor: 'pointer', transition: 'all 0.3s ease'
                }}
              >
                <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
                <span style={{ fontSize: '0.75rem', fontWeight: '500' }}>
                  {isFavorite ? 'Difavoritkan' : 'Favorit'}
                </span>
              </button>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: '300px' }}>
            <div style={{ display: 'inline-block', background: 'linear-gradient(135deg, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', padding: '4px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', marginBottom: '1rem', border: '1px solid rgba(168,85,247,0.3)' }}>
              {book.kategori || "Umum"}
            </div>
            <h2 style={{ fontSize: '2.2rem', fontWeight: '800', lineHeight: 1.2, marginBottom: '0.5rem', color: 'white', background: 'linear-gradient(90deg, #fff, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {book.judul}
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: '500' }}>
              oleh <span style={{ color: 'white', fontWeight: '600' }}>{book.pengarang}</span>
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', background: 'rgba(255,255,255,0.06)', padding: '1.5rem', borderRadius: '16px', marginBottom: '2rem', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Tahun Terbit</label>
                <span style={{ color: 'white', fontWeight: '700', fontSize: '1.1rem' }}>{book.tahun_terbit}</span>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Stok Tersedia</label>
                <span style={{ color: book.stok > 0 ? '#10b981' : '#ef4444', fontWeight: '700', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {book.stok > 0 ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                  {book.stok} Eks
                </span>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Rating</label>
                <span style={{ color: '#f59e0b', fontWeight: '700', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <Star size={16} fill="currentColor" />
                  {stats.averageRating || '4.8'}/5
                </span>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>Populer</label>
                <span style={{ color: '#3b82f6', fontWeight: '700', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Eye size={16} />
                  {stats.views || 0}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1px', marginBottom: '2rem', background: 'rgba(255,255,255,0.1)', borderRadius: '12px', overflow: 'hidden' }}>
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{ flex: 1, padding: '12px 20px', background: activeTab === tab.id ? 'linear-gradient(135deg, #a855f7, #ec4899)' : 'transparent', border: 'none', color: activeTab === tab.id ? 'white' : 'rgba(255,255,255,0.7)', fontWeight: activeTab === tab.id ? '600' : '500', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.3s ease' }}
                >
                  {tab.icon}{tab.label}
                </button>
              ))}
            </div>
            <div>
              {activeTab === 'detail' && (
                <div>
                  <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={20} /> Sinopsis
                  </h4>
                  <p style={{ color: 'rgba(255,255,255,0.75)', lineHeight: '1.8', fontSize: '0.95rem', whiteSpace: 'pre-line' }}>
                    {book.deskripsi || "Tidak ada deskripsi untuk buku ini. Silakan hubungi administrator untuk informasi lebih lanjut."}
                  </p>
                </div>
              )}
              {activeTab === 'reviews' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h4 style={{ color: 'white', fontSize: '1.2rem', fontWeight: '700' }}>Ulasan Pengguna</h4>
                    <button
                      onClick={() => setShowReviewForm(!showReviewForm)}
                      style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.8)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Plus size={16} /> Tulis Ulasan
                    </button>
                  </div>
                  {showReviewForm && (
                    <div style={{ marginBottom: '1.5rem', padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', marginBottom: '8px', fontSize: '0.85rem' }}>Rating Anda</label>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {[1, 2, 3, 4, 5].map(star => (
                            <button
                              key={star}
                              onClick={() => setRating(star)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: star <= rating ? '#f59e0b' : 'rgba(255,255,255,0.3)' }}
                            >
                              <Star size={24} fill={star <= rating ? '#f59e0b' : 'none'} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Tulis ulasan Anda..."
                        style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white', minHeight: '100px', resize: 'vertical', fontSize: '0.9rem', marginBottom: '12px' }}
                      />
                      <button
                        onClick={() => { showToast('Ulasan berhasil dikirim!', 'success'); setShowReviewForm(false); setReviewText(''); }}
                        style={{ padding: '10px 24px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #a855f7, #ec4899)', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}
                      >
                        Kirim Ulasan
                      </button>
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {[1, 2, 3].map((_, i) => (
                      <div key={i} style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #a855f7, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '0.9rem' }}>U{i + 1}</div>
                            <div>
                              <div style={{ color: 'white', fontWeight: '600', fontSize: '0.95rem' }}>User {i + 1}</div>
                              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>2 hari yang lalu</div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f59e0b' }}>
                            {[...Array(5)].map((_, j) => <Star key={j} size={16} fill={j < 4 ? '#f59e0b' : 'rgba(255,255,255,0.2)'} />)}
                          </div>
                        </div>
                        <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: '1.6', marginTop: '8px' }}>Buku ini sangat bagus dan informatif. Sangat direkomendasikan untuk semua kalangan!</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activeTab === 'related' && (
                <div>
                  <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '1.5rem' }}>Buku-buku dengan kategori yang sama atau topik terkait:</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                    {books.filter(b => b.kategori === book.kategori && b.id_buku !== book.id_buku).slice(0, 4).map((relatedBook, i) => (
                      <div
                        key={i}
                        onClick={() => { setSelectedBook(relatedBook); addToRecentlyViewed(relatedBook); }}
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem', cursor: 'pointer', transition: 'all 0.3s ease' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.transform = 'translateX(4px)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.transform = 'translateX(0)'; }}
                      >
                        <div style={{ display: 'flex', gap: '12px' }}>
                          <img
                            src={relatedBook.gambar ? `http://localhost:3000/uploads/${relatedBook.gambar}` : "https://placehold.co/60x80/222/fff?text=No+Image"}
                            alt={relatedBook.judul}
                            style={{ width: '60px', height: '80px', borderRadius: '8px', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://placehold.co/60x80/222/fff?text=No+Image';
                            }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '0.7rem', color: '#a855f7', fontWeight: '600', marginBottom: '4px' }}>{relatedBook.kategori}</div>
                            <h6 style={{ fontSize: '0.9rem', fontWeight: '600', color: 'white', marginBottom: '2px', lineHeight: 1.3 }}>{relatedBook.judul}</h6>
                            <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>{relatedBook.pengarang}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)' }}>{relatedBook.stok} Tersedia</span>
                              <button
                                onClick={(e) => { e.stopPropagation(); onBorrow(relatedBook); }}
                                style={{ padding: '4px 12px', borderRadius: '6px', border: 'none', background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', fontSize: '0.7rem', fontWeight: '600', cursor: 'pointer' }}
                              >
                                Pinjam
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <button
                onClick={() => onBorrow(book)}
                disabled={book.stok === 0}
                style={{ flex: 1, padding: '1rem', background: book.stok > 0 ? 'linear-gradient(135deg, #10b981, #059669, #047857)' : 'linear-gradient(135deg, #334155, #1e293b)', border: 'none', borderRadius: '14px', color: 'white', fontWeight: '700', fontSize: '1rem', cursor: book.stok > 0 ? 'pointer' : 'not-allowed', transition: 'all 0.3s ease', boxShadow: book.stok > 0 ? '0 6px 20px rgba(16, 185, 129, 0.5)' : 'none' }}
                onMouseEnter={(e) => { if (book.stok > 0) { e.target.style.transform = 'translateY(-3px)'; e.target.style.boxShadow = '0 8px 25px rgba(16, 185, 129, 0.7)'; } }}
                onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = book.stok > 0 ? '0 6px 20px rgba(16, 185, 129, 0.5)' : 'none'; }}
              >
                {book.stok > 0 ? '📚 Pinjam Sekarang' : 'Stok Habis'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ================= MAIN COMPONENT =================
const BookCatalog = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedBook, setSelectedBook] = useState(null);
  const [sortOption, setSortOption] = useState('terbaru');
  const [wishlist, setWishlist] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(18);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
    minYear: '',
    maxYear: '',
    minRating: 0,
    availability: 'all',
    sortBy: 'terbaru'
  });
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const [readingProgress, setReadingProgress] = useState({});
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [bookStats, setBookStats] = useState({});
  const [popularBooks, setPopularBooks] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [showRecentlyViewed, setShowRecentlyViewed] = useState(true);
  const [showPopular, setShowPopular] = useState(true);
  const [themeMode, setThemeMode] = useState('dark');
  const [showFilters, setShowFilters] = useState(false);
  const [showBorrowForm, setShowBorrowForm] = useState(false);
  const [bookToBorrow, setBookToBorrow] = useState(null);
  const [favorites, setFavorites] = useState([]);

  // Favorite toggle function
  const toggleFavorite = (bookItem) => {
    // Ambil data terbaru dari state
    let currentFavs = [...favorites];

    // Cari apakah buku sudah ada?
    const existingIndex = currentFavs.findIndex(fav => (fav.id_buku || fav.id) === (bookItem.id_buku || bookItem.id));

    if (existingIndex >= 0) {
      // KALAU UDAH ADA: Hapus
      currentFavs.splice(existingIndex, 1);
    } else {
      // KALAU BELUM ADA: Tambahkan
      const bookWithDate = { ...bookItem, addedAt: new Date().toISOString() };
      currentFavs.push(bookWithDate);
    }

    // Update state
    setFavorites(currentFavs);

    // Simpan ke localStorage

    localStorage.setItem('dataFavoritKu', JSON.stringify(currentFavs));

    // Show toast notification
    const isNowFavorite = existingIndex < 0;
    showToast(
      isNowFavorite
        ? `${bookItem.judul} ditambahkan ke favorit!`
        : `${bookItem.judul} dihapus dari favorit`,
      isNowFavorite ? 'success' : 'info'
    );
  };

  const categories = useMemo(() => {
    const allCats = books.map(book => book.kategori).filter(Boolean);
    const uniqueCats = [...new Set(allCats.map(cat => cat.trim()))];
    return ["Semua", ...uniqueCats.sort()];
  }, [books]);

  const debouncedSearch = useDebounce(searchQuery, 500);
  const containerRef = useRef(null);
  const isVisible = useIntersectionObserver(containerRef, { threshold: 0.1 });

  // --- FETCH DATA ---
  useEffect(() => {
    fetchBooks();
    fetchPopularBooks();
    loadWishlist();
    loadRecentlyViewed();
    loadReadingProgress();
  }, []);

  useEffect(() => {
    if (isVisible) {
      setShowSkeleton(false);
    }
  }, [isVisible]);

  useEffect(() => {
    const savedFavorites = JSON.parse(localStorage.getItem('dataFavoritKu')) || [];
    setFavorites(savedFavorites);
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await bookService.getAllBooks();
      if (response.success) {
        setBooks(response.data);
        calculateBookStats(response.data);
      }
    } catch (error) {
      console.error("Gagal ambil buku", error);
      showToastMessage('Gagal memuat buku. Silakan coba lagi.', 'error');
    } finally {
      setLoading(false);
      setTimeout(() => setShowSkeleton(false), 800);
    }
  };

  const fetchPopularBooks = async () => {
    try {
      const response = await bookService.getPopularBooks();
      if (response.success) {
        setPopularBooks(response.data.slice(0, 5));
      }
    } catch (error) {
      console.error("Gagal ambil buku populer", error);
    }
  };

  const calculateBookStats = (booksData) => {
    const stats = {};
    booksData.forEach(book => {
      stats[book.id_buku] = {
        views: Math.floor(Math.random() * 1000) + 50,
        borrows: Math.floor(Math.random() * 300) + 20,
        favorites: Math.floor(Math.random() * 500) + 30,
        averageRating: (Math.random() * 2 + 3.5).toFixed(1)
      };
    });
    setBookStats(stats);
  };

  const loadWishlist = () => {
    const saved = localStorage.getItem('bookWishlist');
    if (saved) {
      setWishlist(JSON.parse(saved));
    }
  };

  const saveWishlist = (list) => {
    localStorage.setItem('bookWishlist', JSON.stringify(list));
  };

  const toggleWishlist = (bookId) => {
    setWishlist(prev => {
      const newWishlist = prev.includes(bookId)
        ? prev.filter(id => id !== bookId)
        : [...prev, bookId];
      saveWishlist(newWishlist);
      showToastMessage(
        prev.includes(bookId)
          ? 'Dihapus dari wishlist'
          : 'Ditambahkan ke wishlist!',
        'success'
      );
      return newWishlist;
    });
  };

  const loadRecentlyViewed = () => {
    const saved = localStorage.getItem('recentlyViewedBooks');
    if (saved) {
      setRecentlyViewed(JSON.parse(saved));
    }
  };

  const addToRecentlyViewed = (book) => {
    setRecentlyViewed(prev => {
      const exists = prev.find(b => b.id_buku === book.id_buku);
      let newViewed = exists
        ? [book, ...prev.filter(b => b.id_buku !== book.id_buku)]
        : [book, ...prev];
      newViewed = newViewed.slice(0, 10);
      localStorage.setItem('recentlyViewedBooks', JSON.stringify(newViewed));
      return newViewed;
    });
  };

  const loadReadingProgress = () => {
    const saved = localStorage.getItem('readingProgress');
    if (saved) {
      setReadingProgress(JSON.parse(saved));
    }
  };

  const updateReadingProgress = (bookId, progress) => {
    setReadingProgress(prev => {
      const newProgress = {
        ...prev,
        [bookId]: {
          ...prev[bookId],
          progress: Math.min(100, Math.max(0, progress)),
          lastRead: new Date().toISOString()
        }
      };
      localStorage.setItem('readingProgress', JSON.stringify(newProgress));
      return newProgress;
    });
  };

  // --- FILTER & SEARCH ---
  const filteredBooks = useMemo(() => {
    return books.filter(book => {
      const matchSearch = debouncedSearch === '' ||
        book.judul.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        book.pengarang.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        book.deskripsi?.toLowerCase().includes(debouncedSearch.toLowerCase());

      const matchCategory = selectedCategory === 'Semua' ||
        (book.kategori && book.kategori.toLowerCase() === selectedCategory.toLowerCase());
      const matchYear = (!advancedFilters.minYear || book.tahun_terbit >= parseInt(advancedFilters.minYear)) &&
        (!advancedFilters.maxYear || book.tahun_terbit <= parseInt(advancedFilters.maxYear));

      const matchAvailability = advancedFilters.availability === 'all' ||
        (advancedFilters.availability === 'available' && book.stok > 0) ||
        (advancedFilters.availability === 'unavailable' && book.stok === 0);

      return matchSearch && matchCategory && matchYear && matchAvailability;
    });
  }, [books, debouncedSearch, selectedCategory, advancedFilters]);

  const sortedBooks = useMemo(() => {
    const sorted = [...filteredBooks];
    switch (sortOption) {
      case 'terbaru':
        return sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      case 'terlama':
        return sorted.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      case 'az':
        return sorted.sort((a, b) => a.judul.localeCompare(b.judul));
      case 'za':
        return sorted.sort((a, b) => b.judul.localeCompare(a.judul));
      case 'rating':
        return sorted.sort((a, b) => (bookStats[b.id_buku]?.averageRating || 0) - (bookStats[a.id_buku]?.averageRating || 0));
      case 'popular':
        return sorted.sort((a, b) => (bookStats[b.id_buku]?.views || 0) - (bookStats[a.id_buku]?.views || 0));
      case 'stok':
        return sorted.sort((a, b) => b.stok - a.stok);
      default:
        return sorted;
    }
  }, [filteredBooks, sortOption, bookStats]);

  const paginatedBooks = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedBooks.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedBooks, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(sortedBooks.length / itemsPerPage);

  const showToastMessage = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'info' });
    }, 3000);
  };

  // Alias for BookModal component
  const showToast = showToastMessage;

  const handleBorrow = async (book) => {
    if (book.stok <= 0) {
      showToastMessage('Maaf, stok buku ini habis.', 'warning');
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      showToastMessage('Login dulu untuk meminjam.', 'error');
      return;
    }

    setBookToBorrow(book);
    setShowBorrowForm(true);
  };

  // --- GANTI FUNGSI handleSubmitBorrow DENGAN INI ---
  const handleSubmitBorrow = async (borrowData) => {
    try {
      showToastMessage('Memproses peminjaman...', 'info');

      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/peminjaman`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(borrowData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showToastMessage(`✅ Berhasil pinjam: ${bookToBorrow.judul}`, 'success');
        fetchBooks();
        setShowBorrowForm(false);
        setBookToBorrow(null);
      } else {
        // --- LOGIKA BARU UNTUK DETEKSI ERROR USER ---
        const errorMsg = result.message || '';

        // Cek jika errornya mengandung kata 'foreign key' atau 'constraint'
        if (errorMsg.includes('foreign key') || errorMsg.includes('constraint')) {
          showToastMessage('⚠️ Akun bermasalah/tidak ditemukan. Mohon Login ulang.', 'error');

          // Otomatis Logout & Pindah ke Login setelah 2 detik
          setTimeout(() => {
            localStorage.removeItem("token"); // Hapus token rusak
            localStorage.removeItem("user");  // Hapus data user
            window.location.href = "/login";  // Arahkan ke halaman login (sesuaikan path routermu)
          }, 2000);
        } else {
          // Error biasa (misal stok habis saat bersamaan)
          showToastMessage(errorMsg || 'Gagal meminjam.', 'error');
        }
      }
    } catch (error) {
      console.error(error);
      showToastMessage('Gagal menghubungi server.', 'error');
    }
  };

  const handleShare = async (book) => {
    const shareData = {
      title: book.judul,
      text: `Saya merekomendasikan buku "${book.judul}" karya ${book.pengarang}`,
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        showToastMessage('Berhasil dibagikan!', 'success');
      } else {
        await navigator.clipboard.writeText(`${shareData.title} - ${shareData.text}`);
        showToastMessage('Link disalin ke clipboard!', 'success');
      }
    } catch (err) {
      console.error('Error sharing', err);
      showToastMessage('Gagal membagikan', 'error');
    }
  };

  const handleDownload = (book) => {
    showToastMessage('Fitur download akan segera hadir!', 'info');
  };

  const toggleTheme = () => {
    setThemeMode(prev => prev === 'dark' ? 'light' : 'dark');
    showToastMessage(themeMode === 'dark' ? 'Mode terang aktif' : 'Mode gelap aktif', 'info');
  };

  return (
    <div style={{ animation: 'fadeInUp 0.6s ease', paddingBottom: '2rem' }}>
      <style>{`
        @keyframes pulse { 0% { opacity: 0.6; } 50% { opacity: 1; } 100% { opacity: 0.6; } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes modalFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalScaleIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes pulseBadge { 0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); } 70% { box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); } 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); } }
        @keyframes toastSlideIn { from { transform: translateX(400px); } to { transform: translateX(0); } }
        @keyframes toastSlideOut { from { transform: translateX(0); } to { transform: translateX(400px); } }
        .book-card-grid.hovered .book-info { transform: translateY(-5px); }
        .category-scroll::-webkit-scrollbar { height: 4px; }
        .category-scroll::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
        .category-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
        .category-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>

      <Toast toast={toast} />
      <FilterModal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        filters={advancedFilters}
        setFilters={setAdvancedFilters}
        onApply={() => { setFilterModalOpen(false); showToastMessage('Filter diterapkan!', 'success'); }}
      />

      {showBorrowForm && bookToBorrow && (
        <BorrowFormModal
          isOpen={showBorrowForm}
          onClose={() => {
            setShowBorrowForm(false);
            setBookToBorrow(null);
          }}
          book={bookToBorrow}
          onSubmit={handleSubmitBorrow}
        />
      )}

      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(90deg, #fff, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem', letterSpacing: '-0.5px' }}>
              Jelajahi Koleksi
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem' }}>Temukan ribuan buku dari berbagai kategori untuk memperluas wawasanmu</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Total Buku</span>
              <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white' }}>{books.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '300px' }}>
          <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.5)' }} />
          <input
            type="text"
            placeholder="Cari judul, penulis, atau ISBN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '0.9rem 1rem 0.9rem 3rem', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', color: 'white', outline: 'none', fontSize: '0.95rem', transition: 'all 0.3s ease' }}
            onFocus={(e) => e.target.style.borderColor = '#a855f7'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
          <button onClick={() => setFilterModalOpen(true)} style={{ padding: '0 1.2rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)', background: filterModalOpen ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.05)', color: filterModalOpen ? '#a855f7' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500', transition: 'all 0.3s ease' }}>
            <Filter size={18} /> Filter
            {(advancedFilters.minYear || advancedFilters.availability !== 'all' || advancedFilters.minRating > 0) && (<span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ec4899' }} />)}
          </button>

          <div style={{ position: 'relative' }}>
            <select value={sortOption} onChange={(e) => setSortOption(e.target.value)} style={{ appearance: 'none', padding: '0 2.5rem 0 1.2rem', height: '100%', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'white', cursor: 'pointer', fontWeight: '500', outline: 'none', minWidth: '160px' }}>
              <option value="terbaru">Terbaru</option><option value="popular">Terpopuler</option><option value="rating">Rating Tertinggi</option><option value="az">Judul (A-Z)</option><option value="za">Judul (Z-A)</option><option value="stok">Stok Terbanyak</option>
            </select>
            <ChevronRight size={16} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%) rotate(90deg)', pointerEvents: 'none', color: 'rgba(255,255,255,0.5)' }} />
          </div>

          <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <button onClick={() => setViewMode('grid')} style={{ padding: '8px', borderRadius: '10px', border: 'none', background: viewMode === 'grid' ? 'rgba(255,255,255,0.1)' : 'transparent', color: viewMode === 'grid' ? 'white' : 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'all 0.3s ease' }}><Grid size={20} /></button>
            <button onClick={() => setViewMode('list')} style={{ padding: '8px', borderRadius: '10px', border: 'none', background: viewMode === 'list' ? 'rgba(255,255,255,0.1)' : 'transparent', color: viewMode === 'list' ? 'white' : 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'all 0.3s ease' }}><List size={20} /></button>
          </div>
        </div>
      </div>

      <div className="category-scroll" style={{ display: 'flex', gap: '0.8rem', overflowX: 'auto', paddingBottom: '1rem', marginBottom: '2rem', maskImage: 'linear-gradient(to right, black 95%, transparent 100%)' }}>
        {categories.map((cat) => (
          <button key={cat} onClick={() => { setSelectedCategory(cat); setCurrentPage(1); }} style={{ padding: '0.6rem 1.4rem', borderRadius: '50px', border: '1px solid rgba(255,255,255,0.1)', background: selectedCategory === cat ? 'linear-gradient(135deg, #a855f7, #ec4899)' : 'rgba(255,255,255,0.05)', color: selectedCategory === cat ? 'white' : 'rgba(255,255,255,0.7)', cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: selectedCategory === cat ? '600' : '500', transition: 'all 0.3s ease', boxShadow: selectedCategory === cat ? '0 4px 15px rgba(168, 85, 247, 0.4)' : 'none' }}>
            {cat}
          </button>
        ))}
      </div>

{showSkeleton ? (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(225px, 1fr))', gap: '1.5rem' }}>{[...Array(9)].map((_, i) => <SkeletonCard key={i} />)}</div>
) : paginatedBooks.length > 0 ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(225px, 1fr))' : '1fr', gap: '1.5rem', marginBottom: '3rem' }} ref={containerRef}>            
            {paginatedBooks.map((book, index) => (
            viewMode === 'grid'
              ? <GridCard key={book.id_buku} book={book} index={index} wishlist={wishlist} readingProgress={readingProgress} bookStats={bookStats} toggleWishlist={toggleWishlist} handleBorrow={handleBorrow} handleShare={handleShare} handleDownload={handleDownload} setSelectedBook={setSelectedBook} addToRecentlyViewed={addToRecentlyViewed} />
              : <ListCard key={book.id_buku} book={book} wishlist={wishlist} bookStats={bookStats} toggleWishlist={toggleWishlist} handleBorrow={handleBorrow} setSelectedBook={setSelectedBook} addToRecentlyViewed={addToRecentlyViewed} />
          ))}
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
              <button onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1} style={{ padding: '10px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: currentPage === 1 ? 'rgba(255,255,255,0.3)' : 'white', cursor: currentPage === 1 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}><ChevronLeft size={18} /> Sebelumnya</button>
              <div style={{ display: 'flex', gap: '6px' }}>{[...Array(totalPages)].map((_, i) => (<button key={i} onClick={() => setCurrentPage(i + 1)} style={{ width: '36px', height: '36px', borderRadius: '10px', border: 'none', background: currentPage === i + 1 ? 'linear-gradient(135deg, #a855f7, #ec4899)' : 'rgba(255,255,255,0.05)', color: 'white', fontWeight: currentPage === i + 1 ? '700' : '400', cursor: 'pointer', transition: 'all 0.3s ease' }}>{i + 1}</button>))}</div>
              <button onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} style={{ padding: '10px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: currentPage === totalPages ? 'rgba(255,255,255,0.3)' : 'white', cursor: currentPage === totalPages ? 'default' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>Selanjutnya <ChevronRight size={18} /></button>
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '6rem 2rem', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '30px', color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ width: '80px', height: '80px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}><Search size={40} style={{ opacity: 0.5 }} /></div>
          <h3 style={{ color: 'white', fontSize: '1.5rem', marginBottom: '0.5rem' }}>Tidak ada buku ditemukan</h3>
          <p style={{ maxWidth: '400px', margin: '0 auto' }}>Coba ubah kata kunci pencarian atau reset filter untuk melihat lebih banyak buku.</p>
          <button onClick={() => { setSearchQuery(''); setAdvancedFilters({ minYear: '', maxYear: '', minRating: 0, availability: 'all', sortBy: 'terbaru' }); setSelectedCategory('Semua'); }} style={{ marginTop: '1.5rem', padding: '10px 24px', borderRadius: '12px', border: 'none', background: 'rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer', fontWeight: '600' }}>Reset Pencarian</button>
        </div>
      )}

      {selectedBook && (
        <BookModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onBorrow={handleBorrow}
          wishlist={wishlist}
          bookStats={bookStats}
          readingProgress={readingProgress}
          updateReadingProgress={updateReadingProgress}
          toggleWishlist={toggleWishlist}
          handleShare={handleShare}
          showToast={showToastMessage}
          books={books}
          setSelectedBook={setSelectedBook}
          addToRecentlyViewed={addToRecentlyViewed}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
        />
      )}
    </div>
  );
};

export default BookCatalog;