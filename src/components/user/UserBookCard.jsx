// src/components/user/UserBookCard.jsx
import React from 'react';
import { BookOpen, Star } from 'lucide-react';

const UserBookCard = ({ book, onBorrow, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="card border-0 shadow-sm h-100">
        <div className="card-body">
          <div className="placeholder-glow">
            <span className="placeholder rounded" style={{ width: '100%', height: '200px' }}></span>
          </div>
          <div className="mt-3">
            <div className="placeholder-glow">
              <span className="placeholder col-7 mb-2"></span>
              <span className="placeholder col-4 mb-3"></span>
              <span className="placeholder col-6"></span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Early return if book is undefined or null
  if (!book) {
    return (
      <div className="card border-0 shadow-sm h-100">
        <div className="card-body text-center">
          <BookOpen size={48} className="text-muted mb-3" />
          <p className="text-muted">Data buku tidak tersedia</p>
        </div>
      </div>
    );
  }

  const isAvailable = book?.stok > 0;

  return (
    <div className="card border-0 shadow-sm h-100 hover-shadow">
      <div className="position-relative">
        {book?.gambar ? (
          <img
            src={`http://localhost:3000/uploads/${book?.gambar}`}
            alt={book?.judul || 'Book Cover'}
            className="card-img-top object-fit-cover"
            style={{ height: '250px' }}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        
        {/* Fallback when no image */}
        <div 
          className="d-flex align-items-center justify-content-center bg-light"
          style={{ 
            height: '250px',
            display: book?.gambar ? 'none' : 'flex'
          }}
        >
          <BookOpen size={48} className="text-muted" />
        </div>

        {/* Availability badge */}
        <div className="position-absolute top-0 end-0 m-3">
          <span className={`badge ${isAvailable ? 'bg-success' : 'bg-danger'} rounded-pill`}>
            {isAvailable ? 'Tersedia' : 'Habis'}
          </span>
        </div>
      </div>

      <div className="card-body d-flex flex-column">
        <h6 className="card-title fw-bold mb-2">{book?.judul || 'Judul Buku'}</h6>
        <p className="card-text text-muted small mb-2">
          oleh <strong>{book?.pengarang || 'Penulis'}</strong>
        </p>
        
        <div className="d-flex align-items-center gap-2 mb-3">
          <Star size={16} className="text-warning" fill="currentColor" />
          <span className="small">4.5</span>
          <span className="text-muted small">•</span>
          <span className="text-muted small">{book?.tahun_terbit || 'Tahun'}</span>
        </div>

        <div className="mt-auto">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <small className="text-muted">Stok</small>
              <div className="fw-bold text-success">{book?.stok || 0}</div>
            </div>
            <div>
              <small className="text-muted">ISBN</small>
              <div className="fw-bold">{book?.isbn || 'ISBN'}</div>
            </div>
          </div>

          <button
            className={`btn w-100 ${isAvailable ? 'btn-primary' : 'btn-outline-secondary'}`}
            disabled={!isAvailable}
            onClick={() => isAvailable && onBorrow && onBorrow(book?.id_buku || book?.id)}
          >
            {isAvailable ? '_Pinjam Sekarang' : 'Stok Habis'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserBookCard;