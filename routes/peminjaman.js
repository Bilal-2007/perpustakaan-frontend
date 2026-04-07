const express = require('express');
const db = require('../config/database');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/peminjaman - User meminjam buku
router.post('/', verifyToken, async (req, res) => {
  try {
    const { id_buku } = req.body;
    const id_anggota = req.user.id; // Dari middleware verifyToken
    
    if (!id_buku) {
      return res.status(400).json({
        success: false,
        message: 'ID buku harus diisi'
      });
    }
    
    // Cek stok buku
    const [books] = await db.query(
      'SELECT stok, judul FROM buku WHERE id_buku = ?', 
      [id_buku]
    );
    
    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Buku tidak ditemukan'
      });
    }
    
    const book = books[0];
    if (book.stok <= 0) {
      return res.status(400).json({
        success: false,
        message: `Maaf, buku "${book.judul}" sedang habis`
      });
    }
    
    // Hitung tanggal tenggat (7 hari dari sekarang)
    const tgl_pinjam = new Date();
    const tgl_tenggat = new Date();
    tgl_tenggat.setDate(tgl_tenggat.getDate() + 7);
    
    // Mulai transaksi
    await db.query('START TRANSACTION');
    
    try {
      // Kurangi stok buku
      await db.query(
        'UPDATE buku SET stok = stok - 1 WHERE id_buku = ?', 
        [id_buku]
      );
      
      // Insert data peminjaman
      const [result] = await db.query(
        `INSERT INTO peminjaman (id_anggota, id_buku, tgl_pinjam, tgl_tenggat, status) 
         VALUES (?, ?, ?, ?, ?)`,
        [id_anggota, id_buku, tgl_pinjam, tgl_tenggat, 'dipinjam']
      );
      
      // Commit transaksi
      await db.query('COMMIT');
      
      res.status(201).json({
        success: true,
        data: {
          id_peminjaman: result.insertId,
          id_buku,
          id_anggota,
          tgl_pinjam,
          tgl_tenggat,
          status: 'dipinjam'
        },
        message: `Berhasil meminjam buku "${book.judul}"`
      });
      
    } catch (error) {
      // Rollback jika ada error
      await db.query('ROLLBACK');
      throw error;
    }
    
  } catch (error) {
    console.error('Error creating borrowing:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal melakukan peminjaman',
      error: error.message
    });
  }
});

// GET /api/peminjaman/riwayat - Ambil riwayat peminjaman user
router.get('/riwayat', verifyToken, async (req, res) => {
  try {
    const id_anggota = req.user.id;
    
    const query = `
      SELECT 
        p.id_peminjaman,
        p.id_buku,
        p.tgl_pinjam,
        p.tgl_tenggat,
        p.tgl_dikembalikan,
        p.status,
        p.denda,
        b.judul as judul_buku,
        b.gambar,
        b.pengarang,
        k.nama_kategori as kategori
      FROM peminjaman p
      JOIN buku b ON p.id_buku = b.id_buku
      LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
      WHERE p.id_anggota = ?
      ORDER BY p.tgl_pinjam DESC
    `;
    
    const [borrowings] = await db.query(query, [id_anggota]);
    
    // Format data dan tambah informasi tambahan
    const formattedBorrowings = borrowings.map(borrowing => {
      const tgl_tenggat = new Date(borrowing.tgl_tenggat);
      const now = new Date();
      const isOverdue = borrowing.status === 'dipinjam' && now > tgl_tenggat;
      const daysOverdue = isOverdue ? Math.ceil((now - tgl_tenggat) / (1000 * 60 * 60 * 24)) : 0;
      
      return {
        ...borrowing,
        is_overdue: isOverdue,
        days_overdue: daysOverdue,
        formatted_tgl_pinjam: new Date(borrowing.tgl_pinjam).toLocaleDateString('id-ID'),
        formatted_tgl_tenggat: tgl_tenggat.toLocaleDateString('id-ID'),
        formatted_tgl_dikembalikan: borrowing.tgl_dikembalikan ? 
          new Date(borrowing.tgl_dikembalikan).toLocaleDateString('id-ID') : null
      };
    });
    
    res.json({
      success: true,
      data: formattedBorrowings,
      message: 'Berhasil mengambil riwayat peminjaman'
    });
  } catch (error) {
    console.error('Error fetching borrowing history:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil riwayat peminjaman',
      error: error.message
    });
  }
});

// GET /api/peminjaman/current - Ambil buku yang sedang dipinjam
router.get('/current', verifyToken, async (req, res) => {
  try {
    const id_anggota = req.user.id;
    
    const query = `
      SELECT 
        p.id_peminjaman,
        p.id_buku,
        p.tgl_pinjam,
        p.tgl_tenggat,
        p.status,
        b.judul as judul_buku,
        b.gambar,
        b.pengarang,
        k.nama_kategori as kategori
      FROM peminjaman p
      JOIN buku b ON p.id_buku = b.id_buku
      LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
      WHERE p.id_anggota = ? AND p.status = 'dipinjam'
      ORDER BY p.tgl_pinjam DESC
    `;
    
    const [currentBorrowings] = await db.query(query, [id_anggota]);
    
    // Format data dengan informasi keterlambatan
    const formattedBorrowings = currentBorrowings.map(borrowing => {
      const tgl_tenggat = new Date(borrowing.tgl_tenggat);
      const now = new Date();
      const isOverdue = now > tgl_tenggat;
      const daysOverdue = isOverdue ? Math.ceil((now - tgl_tenggat) / (1000 * 60 * 60 * 24)) : 0;
      
      return {
        ...borrowing,
        is_overdue: isOverdue,
        days_overdue: daysOverdue,
        formatted_tgl_pinjam: new Date(borrowing.tgl_pinjam).toLocaleDateString('id-ID'),
        formatted_tgl_tenggat: tgl_tenggat.toLocaleDateString('id-ID')
      };
    });
    
    res.json({
      success: true,
      data: formattedBorrowings,
      message: 'Berhasil mengambil daftar buku yang sedang dipinjam'
    });
  } catch (error) {
    console.error('Error fetching current borrowings:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil daftar buku yang sedang dipinjam',
      error: error.message
    });
  }
});

module.exports = router;