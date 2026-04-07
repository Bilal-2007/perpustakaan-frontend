// src/services/apiService.js
// API Service untuk MySQL Backend

const API_URL = 'http://localhost:3000/api';

// ==================== HELPER FUNCTIONS ====================
const getToken = () => localStorage.getItem('token');

const getHeaders = (includeAuth = true) => {
  const headers = { 'Content-Type': 'application/json' };
  if (includeAuth && getToken()) {
    headers.Authorization = `Bearer ${getToken()}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'API Error');
  }
  return data;
};

// ==================== AUTH SERVICE ====================
export const authService = {
// Di api.js
// Di file api.js
login: async (identifier, password, role) => {
  const endpoint = role === 'admin' ? '/admin/login' : '/anggota/login';
  
  // LOGIKA PAYLOAD:
  // Jika admin, kirim field 'username'
  // Jika anggota, kirim field 'email'
  const payload = role === 'admin' 
    ? { username: identifier, password } 
    : { email: identifier, password };

  console.log("Cek Data yang dikirim:", payload); // Intip di Console F12

  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await response.json();
  
  if (!response.ok) {
    // Ini biar kita tahu pesan error dari backend
    throw new Error(data.message || 'Terjadi kesalahan pada server');
  }
  
  return data;
},


  register: async (name, email, password) => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: getHeaders(false),
        body: JSON.stringify({ name, email, password })
      });
      const data = await handleResponse(response);
      
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      return data;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

// ==================== ADMIN DASHBOARD SERVICE ====================
export const dashboardService = {
  // Get statistik dashboard
  getStats: async () => {
    try {
      const response = await fetch(`${API_URL}/admin/dashboard/stats`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  },

  // Get aktivitas terbaru
  getActivities: async () => {
    try {
      const response = await fetch(`${API_URL}/admin/dashboard/activities`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching activities:', error);
      throw error;
    }
  },

  // Get chart data
  getChartData: async () => {
    try {
      const response = await fetch(`${API_URL}/admin/dashboard/chart-data`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching chart data:', error);
      throw error;
    }
  }
};

// ==================== BOOKS SERVICE ====================
export const bookService = {
  // Get semua buku
  getAll: async () => {
    try {
      const response = await fetch(`${API_URL}/books`, {
        headers: getHeaders(false)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching books:', error);
      throw error;
    }
  },

  // Get buku by ID
  getById: async (id) => {
    try {
      const response = await fetch(`${API_URL}/books/${id}`, {
        headers: getHeaders(false)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching book:', error);
      throw error;
    }
  },

  // Create buku baru
  create: async (bookData) => {
    try {
      const response = await fetch(`${API_URL}/books`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify(bookData)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error creating book:', error);
      throw error;
    }
  },

  // Update buku
  update: async (id, bookData) => {
    try {
      const response = await fetch(`${API_URL}/books/${id}`, {
        method: 'PUT',
        headers: getHeaders(true),
        body: JSON.stringify(bookData)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error updating book:', error);
      throw error;
    }
  },

  // Delete buku
  delete: async (id) => {
    try {
      const response = await fetch(`${API_URL}/books/${id}`, {
        method: 'DELETE',
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error deleting book:', error);
      throw error;
    }
  },

  // Get top books
  getTopBooks: async () => {
    try {
      const response = await fetch(`${API_URL}/books/top`, {
        headers: getHeaders(false)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching top books:', error);
      // Return dummy data jika endpoint belum ada
      return [];
    }
  }
};

// ==================== USERS SERVICE ====================
export const userService = {
  // Get semua user
  getAll: async () => {
    try {
      const response = await fetch(`${API_URL}/users`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  // Get user by ID
  getById: async (id) => {
    try {
      const response = await fetch(`${API_URL}/users/${id}`, {
        headers: getHeaders(false)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  },

  // Create user baru
  create: async (userData) => {
    try {
      const response = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify(userData)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  },

  // Update user
  update: async (id, userData) => {
    try {
      const response = await fetch(`${API_URL}/users/${id}`, {
        method: 'PUT',
        headers: getHeaders(true),
        body: JSON.stringify(userData)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },

  // Delete user
  delete: async (id) => {
    try {
      const response = await fetch(`${API_URL}/users/${id}`, {
        method: 'DELETE',
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }
};

// ==================== LOANS SERVICE ====================
export const loanService = {
  // Get semua peminjaman
  getAll: async () => {
    try {
      const response = await fetch(`${API_URL}/loans`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching loans:', error);
      throw error;
    }
  },

  // Get peminjaman by ID
  getById: async (id) => {
    try {
      const response = await fetch(`${API_URL}/loans/${id}`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching loan:', error);
      throw error;
    }
  },

  // Create peminjaman baru
  create: async (loanData) => {
    try {
      const response = await fetch(`${API_URL}/loans`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify(loanData)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error creating loan:', error);
      throw error;
    }
  },

  // Return buku
  returnBook: async (id, returnData) => {
    try {
      const response = await fetch(`${API_URL}/loans/${id}/return`, {
        method: 'PUT',
        headers: getHeaders(true),
        body: JSON.stringify(returnData)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error returning book:', error);
      throw error;
    }
  },

  // Get peminjaman user
  getUserLoans: async (userId) => {
    try {
      const response = await fetch(`${API_URL}/users/${userId}/loans`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching user loans:', error);
      throw error;
    }
  }
};

// ==================== ADMIN SERVICE ====================
export const adminService = {
  // Get semua admin
  getAll: async () => {
    try {
      const response = await fetch(`${API_URL}/admins`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching admins:', error);
      throw error;
    }
  },

  // Get admin by ID
  getById: async (id) => {
    try {
      const response = await fetch(`${API_URL}/admins/${id}`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error fetching admin:', error);
      throw error;
    }
  },

  // Create admin baru
  create: async (adminData) => {
    try {
      const response = await fetch(`${API_URL}/admins`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify(adminData)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error creating admin:', error);
      throw error;
    }
  },

  // Update admin
  update: async (id, adminData) => {
    try {
      const response = await fetch(`${API_URL}/admins/${id}`, {
        method: 'PUT',
        headers: getHeaders(true),
        body: JSON.stringify(adminData)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error updating admin:', error);
      throw error;
    }
  }
};

// ==================== SEARCH SERVICE ====================
export const searchService = {
  // Search buku
  searchBooks: async (query) => {
    try {
      const response = await fetch(`${API_URL}/books/search?q=${encodeURIComponent(query)}`, {
        headers: getHeaders(false)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error searching books:', error);
      throw error;
    }
  },

  // Search user
  searchUsers: async (query) => {
    try {
      const response = await fetch(`${API_URL}/users/search?q=${encodeURIComponent(query)}`, {
        headers: getHeaders(true)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  }
};

export default {
  authService,
  dashboardService,
  bookService,
  userService,
  loanService,
  adminService,
  searchService
};