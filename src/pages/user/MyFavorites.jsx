import React, { useState, useEffect } from 'react';
import { 
  Heart, Search, BookOpen, Star, 
  Trash2, ShoppingBag 
} from 'lucide-react';

const MyFavorites = ({ onNavigateToCatalog }) => {
  // 1. State dikosongkan dulu dari awal
  const [favorites, setFavorites] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest'); 

  // 2. Ambil data dari LocalStorage saat halaman pertama kali dibuka
  useEffect(() => {
    const savedFavorites = JSON.parse(localStorage.getItem('dataFavoritKu')) || [];
    setFavorites(savedFavorites);
  }, []);

  // 3. Fungsi Hapus Favorit
  const handleRemove = (id) => {
    if (window.confirm("Hapus buku ini dari koleksi favorit?")) {
      const updatedFavs = favorites.filter(book => (book.id || book.id_buku) !== id);
      setFavorites(updatedFavs);
      
      // Update juga di LocalStorage biar nggak balik lagi pas direfresh
      localStorage.setItem('dataFavoritKu', JSON.stringify(updatedFavs));
    }
  };

  // 4. Logika Filter & Sort
  const filteredData = favorites
    .filter(book => {
      const judul = book.judul || '';
      const pengarang = book.pengarang || '';
      return judul.toLowerCase().includes(searchQuery.toLowerCase()) || 
             pengarang.toLowerCase().includes(searchQuery.toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      return new Date(b.addedAt || 0) - new Date(a.addedAt || 0);
    });

  return (
    <div className="favorites-wrapper">
      <style>{`
        .favorites-wrapper { color: white; padding-top: 1rem; animation: fadeIn 0.5s ease; }
        .page-header { margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; }
        .page-title { font-size: 2.2rem; font-weight: 800; background: linear-gradient(90deg, #ec4899, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 0.5rem; }
        .page-subtitle { color: rgba(255,255,255,0.6); font-size: 1rem; }

        .toolbar { background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 16px; border: 1px solid rgba(255,255,255,0.1); display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap; }
        .search-box { flex: 1; position: relative; min-width: 250px; }
        .search-input { width: 100%; padding: 10px 10px 10px 40px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.2); color: white; outline: none; transition: 0.3s; }
        .search-input:focus { border-color: #ec4899; box-shadow: 0 0 10px rgba(236, 72, 153, 0.2); }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: rgba(255,255,255,0.5); }
        .sort-select { padding: 0 1rem; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.2); color: white; outline: none; cursor: pointer; height: 42px; }
        .sort-select option { background: #1e1b4b; color: white; }

        .fav-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 2rem; }
        .fav-card { background: rgba(255,255,255,0.05); border-radius: 20px; border: 1px solid rgba(255,255,255,0.1); overflow: hidden; transition: 0.4s; position: relative; display: flex; flex-direction: column; }
        .fav-card:hover { transform: translateY(-10px); box-shadow: 0 15px 30px rgba(0,0,0,0.3); border-color: rgba(236, 72, 153, 0.4); }
        .card-img-box { position: relative; height: 320px; overflow: hidden; }
        .card-img { width: 100%; height: 100%; object-fit: cover; transition: 0.5s; }
        .fav-card:hover .card-img { transform: scale(1.1); }
        
        .card-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.9), transparent); opacity: 0; transition: 0.3s; display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem; }
        .fav-card:hover .card-overlay { opacity: 1; }

        .card-actions { display: flex; gap: 0.5rem; margin-top: 1rem; }
        .btn-action { flex: 1; padding: 0.8rem; border-radius: 10px; border: none; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; transition: 0.2s; font-size: 0.9rem; }
        .btn-borrow { background: white; color: #1e1b4b; }
        .btn-borrow:hover { background: #f0f0f0; }
        .btn-remove { background: rgba(239, 68, 68, 0.2); color: white; backdrop-filter: blur(5px); border: 1px solid rgba(239, 68, 68, 0.5); }
        .btn-remove:hover { background: rgba(239, 68, 68, 0.4); }

        .card-info { padding: 1.25rem; flex: 1; display: flex; flex-direction: column; }
        .card-cat { font-size: 0.75rem; text-transform: uppercase; color: #ec4899; font-weight: 700; letter-spacing: 1px; margin-bottom: 0.5rem; }
        .card-title { font-size: 1.1rem; font-weight: 700; color: white; margin-bottom: 0.25rem; line-height: 1.4; }
        .card-author { color: rgba(255,255,255,0.6); font-size: 0.9rem; margin-bottom: auto; }
        .card-rating { margin-top: 1rem; display: flex; align-items: center; gap: 4px; color: #fbbf24; font-weight: 600; font-size: 0.9rem; }

        .empty-state { text-align: center; padding: 4rem 2rem; background: rgba(255,255,255,0.02); border-radius: 20px; border: 1px dashed rgba(255,255,255,0.1); margin-top: 2rem; }
        .empty-icon { opacity: 0.2; color: #ec4899; margin-bottom: 1.5rem; }
        .btn-catalog { margin-top: 1.5rem; padding: 10px 24px; background: linear-gradient(135deg, #ec4899, #8b5cf6); border: none; border-radius: 50px; color: white; font-weight: 600; cursor: pointer; transition: 0.3s; display: inline-flex; align-items: center; gap: 8px; }
        .btn-catalog:hover { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(236, 72, 153, 0.3); }

        @media (max-width: 768px) {
          .page-header { flex-direction: column; align-items: flex-start; }
          .toolbar { flex-direction: column; }
          .search-box { width: 100%; }
          .sort-select { width: 100%; }
        }
      `}</style>

      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Koleksi Favorit</h1>
          <p className="page-subtitle">Simpan buku impianmu di sini agar mudah ditemukan nanti.</p>
        </div>
        <div style={{ background: 'rgba(236, 72, 153, 0.1)', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid rgba(236, 72, 153, 0.2)', color: '#ec4899', fontWeight: '600' }}>
          {favorites.length} Buku Tersimpan
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-box">
          <Search size={18} className="search-icon"/>
          <input 
            type="text" 
            className="search-input" 
            placeholder="Cari di favorit..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="newest">Baru Ditambahkan</option>
          <option value="rating">Rating Tertinggi</option>
        </select>
      </div>

      {/* Grid Content */}
      {filteredData.length > 0 ? (
        <div className="fav-grid">
          {filteredData.map((book, index) => {
            // Pintar baca gambar dari backend atau URL biasa
            const gambarSrc = book.gambar 
              ? (book.gambar.startsWith('http') ? book.gambar : `http://localhost:3000/uploads/${book.gambar}`) 
              : "https://placehold.co/300x400/222/fff?text=No+Cover";

            return (
              <div key={book.id || book.id_buku || index} className="fav-card">
                <div className="card-img-box">
                  <img 
                    src={gambarSrc} 
                    alt={book.judul} 
                    className="card-img" 
                    onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/300x400/222/fff?text=Err"; }}
                  />
                  
                  <div className="card-overlay">
                    <div className="card-actions">
                      <button 
                        className="btn-action btn-remove" 
                        onClick={() => handleRemove(book.id || book.id_buku)}
                        title="Hapus dari Favorit"
                      >
                        <Trash2 size={16}/>
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="card-info">
                  <div className="card-cat">{book.kategori || book.nama_kategori || "Buku"}</div>
                  <h3 className="card-title">{book.judul}</h3>
                  <p className="card-author">{book.pengarang}</p>
                  <div className="card-rating">
                    <Star size={16} fill="currentColor"/> {book.rating || "4.5"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="empty-state">
          <Heart size={64} className="empty-icon" />
          <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>Belum ada Favorit</h3>
          <p style={{ color: 'rgba(255,255,255,0.5)', maxWidth: '400px', margin: '0 auto' }}>
            Anda belum menambahkan buku apapun ke daftar favorit. Jelajahi katalog kami dan temukan bacaan menarik!
          </p>
          {onNavigateToCatalog && (
            <button className="btn-catalog" onClick={onNavigateToCatalog}>
              <BookOpen size={18}/> Jelajahi Katalog
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default MyFavorites;