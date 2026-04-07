// src/services/userService.js
// User-specific service for member dashboard

// 🔥 KITA KEMBALIKAN KE API NORMAL BIAR YANG LAIN NGGAK ERROR
const API_URL = 'http://localhost:3000/api';

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

// User Profile Service
export const userProfileService = {
  // Get current user profile
  getCurrentProfile: async () => {
    try {
      // 🔥 INI SAJA YANG KITA TEMBAK KE /auth/profile
      const response = await fetch(`${API_URL}/auth/profile`, {
        headers: getAuthHeaders()
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  // Update user profile
  updateProfile: async (profileData) => {
    try {
      // 🔥 INI JUGA KE /auth/profile
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(profileData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update profile');
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }
};

// User Borrowing Service
export const borrowingService = {
  getCurrentBorrowings: async () => {
    try {
      const response = await fetch(`${API_URL}/peminjaman/user/current`, {
        headers: getAuthHeaders()
      });
      
      if (!response.ok) throw new Error('Failed to fetch current borrowings');
      return await response.json();
    } catch (error) {
      console.error('Error fetching current borrowings:', error);
      throw error;
    }
  },

  getBorrowingHistory: async () => {
    try {
      const response = await fetch(`${API_URL}/peminjaman/user/history`, {
        headers: getAuthHeaders()
      });
      
      if (!response.ok) throw new Error('Failed to fetch borrowing history');
      return await response.json();
    } catch (error) {
      console.error('Error fetching borrowing history:', error);
      throw error;
    }
  },

  borrowBook: async (bookId) => {
    try {
      const response = await fetch(`${API_URL}/peminjaman`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ id_buku: bookId })
      });
      
      if (!response.ok) throw new Error('Failed to borrow book');
      return await response.json();
    } catch (error) {
      console.error('Error borrowing book:', error);
      throw error;
    }
  },

  returnBook: async (peminjamanId) => {
    try {
      const response = await fetch(`${API_URL}/peminjaman/${peminjamanId}/return`, {
        method: 'PUT',
        headers: getAuthHeaders()
      });
      
      if (!response.ok) throw new Error('Failed to return book');
      return await response.json();
    } catch (error) {
      console.error('Error returning book:', error);
      throw error;
    }
  }
};

// User Statistics Service
export const userStatsService = {
  getDashboardStats: async () => {
    try {
      const response = await fetch(`${API_URL}/anggota/stats`, {
        headers: getAuthHeaders()
      });
      
      if (!response.ok) throw new Error('Failed to fetch dashboard stats');
      return await response.json();
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  },

  getReadingStats: async () => {
    try {
      const response = await fetch(`${API_URL}/anggota/reading-stats`, {
        headers: getAuthHeaders()
      });
      
      if (!response.ok) throw new Error('Failed to fetch reading stats');
      return await response.json();
    } catch (error) {
      console.error('Error fetching reading stats:', error);
      throw error;
    }
  }
};

// User Notifications Service
export const notificationService = {
  getNotifications: async () => {
    try {
      const response = await fetch(`${API_URL}/anggota/notifications`, {
        headers: getAuthHeaders()
      });
      
      if (!response.ok) throw new Error('Failed to fetch notifications');
      return await response.json();
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },

  markAsRead: async (notificationId) => {
    try {
      const response = await fetch(`${API_URL}/anggota/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: getAuthHeaders()
      });
      
      if (!response.ok) throw new Error('Failed to mark notification as read');
      return await response.json();
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }
};

// Book Catalog Service for Users
export const catalogService = {
  getAllBooks: async (filters = {}) => {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const url = queryParams ? `${API_URL}/buku?${queryParams}` : `${API_URL}/buku`;
        
      const response = await fetch(url, { headers: getAuthHeaders() });
      if (!response.ok) throw new Error('Failed to fetch books');
      return await response.json();
    } catch (error) {
      console.error('Error fetching books:', error);
      throw error;
    }
  },

  getBookById: async (bookId) => {
    try {
      const response = await fetch(`${API_URL}/buku/${bookId}`, { headers: getAuthHeaders() });
      if (!response.ok) throw new Error('Failed to fetch book details');
      return await response.json();
    } catch (error) {
      console.error('Error fetching book details:', error);
      throw error;
    }
  },

  searchBooks: async (query, filters = {}) => {
    try {
      const searchParams = new URLSearchParams({ q: query, ...filters });
      const response = await fetch(`${API_URL}/buku/search?${searchParams}`, { headers: getAuthHeaders() });
      if (!response.ok) throw new Error('Failed to search books');
      return await response.json();
    } catch (error) {
      console.error('Error searching books:', error);
      throw error;
    }
  }
};

export default {
  userProfileService,
  borrowingService,
  userStatsService,
  notificationService,
  catalogService
};