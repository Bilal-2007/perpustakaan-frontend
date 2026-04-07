import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DataBuku from "./pages/DataBuku.jsx";
import UserDashboard from "./pages/user/UserDashboard";

function App() {
  const isAuthenticated = !!localStorage.getItem('token');

  const [books, setBooks] = useState([
    { id: 1, title: 'Laskar Pelangi', author: 'Andrea Hirata', category: 'Novel', stock: 5, borrowed: 45, status: 'Tersedia', cover: '📗' },
    { id: 2, title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', category: 'Novel', stock: 3, borrowed: 38, status: 'Tersedia', cover: '📘' },
    { id: 3, title: 'Sang Pemimpi', author: 'Andrea Hirata', category: 'Novel', stock: 6, borrowed: 22, status: 'Tersedia', cover: '📕' },
  ]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* DASHBOARD ADMIN */}
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              <Dashboard books={books} />
            ) : (
              <Navigate to="/" />
            )
          }
        />

        {/* DATA BUKU ADMIN */}
        <Route
          path="/data-buku"
          element={
            isAuthenticated ? (
              <DataBuku books={books} setBooks={setBooks} />
            ) : (
              <Navigate to="/" />
            )
          }
        />

        {/* DASHBOARD USER */}
        <Route
          path="/user-dashboard"
          element={
            isAuthenticated ? (
              <UserDashboard />
            ) : (
              <Navigate to="/" />
            )
          }
        />

        {/* USER CATALOG */}
        <Route
          path="/user/catalog"
          element={
            isAuthenticated ? (
              <div>User Catalog Page</div>
            ) : (
              <Navigate to="/" />
            )
          }
        />

        {/* USER BORROWINGS */}
        <Route
          path="/user/borrowings"
          element={
            isAuthenticated ? (
              <div>User Borrowings Page</div>
            ) : (
              <Navigate to="/" />
            )
          }
        />

        {/* USER PROFILE */}
        <Route
          path="/user/profile"
          element={
            isAuthenticated ? (
              <div>User Profile Page</div>
            ) : (
              <Navigate to="/" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
