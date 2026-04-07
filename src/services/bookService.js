// bookService.js
const API_BASE = 'http://localhost:3000/api';

class BookService {
  async getAllBooks() {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/buku`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.json();
  }

  async getBookById(id) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/buku/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.json();
  }

  async getCategories() {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/buku/kategori/list`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.json();
  }

  async borrowBook(bookId) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/peminjaman`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id_buku: bookId })
    });
    return response.json();
  }
}

export const bookService = new BookService();