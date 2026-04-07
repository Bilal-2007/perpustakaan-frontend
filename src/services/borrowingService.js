// borrowingService.js
const API_BASE = 'http://localhost:3000/api';

class BorrowingService {
  async getCurrentBorrowings() {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/peminjaman/current`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.json();
  }

  async getBorrowingHistory() {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/peminjaman/riwayat`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.json();
  }
}

export const borrowingService = new BorrowingService();