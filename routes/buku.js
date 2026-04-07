const express = require('express');
const db = require('../config/database');

const router = express.Router();

// GET /api/buku - Ambil semua buku dengan JOIN kategori
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        b.id_buku,
        b.judul,
        b.id_kategori,
        k.nama_kategori as kategori,
        b.stok,
        b.gambar,
        b.pengarang,
        b.penerbit,
        b.tahun_terbit,
        b.isbn,
        b.deskripsi,
        b.lokasi_rak
      FROM buku b
      LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
      ORDER BY b.judul ASC
    `;
    
    const [books] = await db.query(query);
    
    res.json({
      success: true,
      data: books,
      message: 'Berhasil mengambil data buku'
    });
  } catch (error) {
    console.error('Error fetching books:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data buku',
      error: error.message
    });
  }
});

// GET /api/buku/:id - Ambil detail buku spesifik
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT 
        b.id_buku,
        b.judul,
        b.id_kategori,
        k.nama_kategori as kategori,
        b.stok,
        b.gambar,
        b.pengarang,
        b.penerbit,
        b.tahun_terbit,
        b.isbn,
        b.deskripsi,
        b.lokasi_rak
      FROM buku b
      LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
      WHERE b.id_buku = ?
    `;
    
    const [books] = await db.query(query, [id]);
    
    if (books.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Buku tidak ditemukan'
      });
    }
    
    res.json({
      success: true,
      data: books[0],
      message: 'Berhasil mengambil detail buku'
    });
  } catch (error) {
    console.error('Error fetching book detail:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil detail buku',
      error: error.message
    });
  }
});

// GET /api/buku/kategori/list - Ambil daftar kategori unik
router.get('/kategori/list', async (req, res) => {
  try {
    const query = `
      SELECT DISTINCT 
        k.id_kategori,
        k.nama_kategori
      FROM kategori k
      INNER JOIN buku b ON k.id_kategori = b.id_kategori
      WHERE b.stok > 0
      ORDER BY k.nama_kategori ASC
    `;
    
    const [categories] = await db.query(query);
    
    res.json({
      success: true,
      data: categories,
      message: 'Berhasil mengambil daftar kategori'
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil daftar kategori',
      error: error.message
    });
  }
});

module.exports = router;