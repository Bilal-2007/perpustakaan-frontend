# 📚 LibraSys - Library Management System

Complete library management system with modern React frontend and Node.js backend.

## 🚀 Features

### Backend API
- **Book Management**: GET /api/buku with category JOIN
- **Borrowing System**: POST /api/peminjaman with stock validation
- **Borrowing History**: GET /api/peminjaman/riwayat with user authentication
- **JWT Authentication**: Secure token-based authentication
- **MySQL Database**: Proper relational database design

### Frontend Pages
- **Book Catalog**: Modern glassmorphism design with dynamic filtering
- **My Borrowings**: Visual status tracking with overdue detection
- **Responsive Design**: Works on all device sizes
- **Real-time Updates**: Instant stock updates without page refresh

## 📁 Project Structure

```
librasys/
├── backend/
│   ├── config/
│   │   └── database.js          # MySQL connection
│   ├── middleware/
│   │   └── auth.js              # JWT authentication
│   ├── routes/
│   │   ├── buku.js              # Book API routes
│   │   └── peminjaman.js        # Borrowing API routes
│   ├── uploads/                 # Book cover images
│   ├── .env                     # Environment variables
│   ├── server.js                # Main server file
│   └── package.json             # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── pages/user/
│   │   │   ├── BookCatalog.jsx   # Book catalog page
│   │   │   └── PeminjamanSaya.jsx # Borrowing history page
│   │   ├── services/
│   │   │   ├── bookService.js    # Book API service
│   │   │   └── borrowingService.js # Borrowing API service
│   │   └── components/
│   └── package.json             # Frontend dependencies
└── librasys_database.sql         # Database schema
```

## 🛠️ Setup Instructions

### 1. Database Setup

1. **Create MySQL Database**:
```sql
CREATE DATABASE librasys;
```

2. **Import Database Schema**:
```bash
mysql -u root -p librasys < librasys_database.sql
```

### 2. Backend Setup

1. **Install Dependencies**:
```bash
npm install express mysql2 cors dotenv jsonwebtoken bcryptjs
npm install -D nodemon
```

2. **Configure Environment**:
```bash
# Create .env file with your database credentials
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=librasys
```

3. **Start Backend Server**:
```bash
npm run dev  # Development mode with nodemon
# or
npm start    # Production mode
```

### 3. Frontend Setup

1. **Install Dependencies** (if not already installed):
```bash
npm install lucide-react
```

2. **Update API Base URL** in service files:
```javascript
// In bookService.js and borrowingService.js
const API_BASE = 'http://localhost:3000/api';
```

3. **Run Frontend**:
```bash
npm run dev
```

## 🎨 Design Features

### Glassmorphism Theme
- **Purple/Indigo Gradient**: Modern gradient backgrounds
- **Glass Cards**: Semi-transparent cards with blur effect
- **Smooth Animations**: Hover effects and transitions
- **Responsive Layout**: Works on mobile and desktop

### User Experience
- **Real-time Updates**: Stock changes without page refresh
- **Visual Status Indicators**: Clear status for borrowed books
- **Smart Notifications**: Toast notifications for user actions
- **Dynamic Filtering**: Category and search filtering

## 🔧 API Endpoints

### Books
- `GET /api/buku` - Get all books with category JOIN
- `GET /api/buku/:id` - Get specific book details
- `GET /api/buku/kategori/list` - Get unique categories

### Borrowing
- `POST /api/peminjaman` - Borrow a book (requires auth)
- `GET /api/peminjaman/current` - Get current borrowings (requires auth)
- `GET /api/peminjaman/riwayat` - Get borrowing history (requires auth)

## 📱 Frontend Components

### BookCatalog.jsx
- Grid/List view toggle
- Dynamic category filtering
- Search functionality
- Real-time stock updates
- Modern card design

### PeminjamanSaya.jsx
- Tabbed interface (Current/History)
- Visual status indicators
- Overdue detection
- Detailed borrowing information

## 🔒 Security Features

- **JWT Authentication**: Secure token-based login
- **Input Validation**: Backend validation for all requests
- **SQL Injection Protection**: Prepared statements
- **CORS Configuration**: Controlled cross-origin requests

## 🎯 Key Features Implemented

✅ **Dynamic Category Filtering** - Categories generated from database
✅ **Case-insensitive Search** - Search without auto-refresh
✅ **Real-time Stock Updates** - Instant UI updates after borrowing
✅ **Visual Status Tracking** - Color-coded status indicators
✅ **Overdue Detection** - Automatic overdue calculation
✅ **Toast Notifications** - User feedback for all actions
✅ **Responsive Design** - Works on all screen sizes
✅ **Modern UI** - Glassmorphism design with gradients

## 🚀 Deployment

### Backend Deployment
```bash
# Production setup
npm install --production
NODE_ENV=production npm start
```

### Frontend Deployment
```bash
# Build for production
npm run build
# Serve from build directory
```

## 📞 Support

For issues and questions:
- Check the console for error messages
- Verify database connection
- Ensure all environment variables are set
- Test API endpoints with Postman

## 📄 License

MIT License - Feel free to use and modify for your projects!