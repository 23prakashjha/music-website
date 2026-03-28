# 🎵 Soundwave - Music Streaming Platform

![Soundwave Banner](https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&h=400&fit=crop)

A modern, full-stack music streaming application built with React, Node.js, Express, and MongoDB. Upload, stream, and enjoy your favorite music with a beautiful, responsive interface.

---

## ✨ Features

### 🎤 Music Upload & Management
- Upload audio files with automatic metadata extraction
- Extract artist, album, genre, duration from audio files
- Auto-create artists and albums when uploading
- Add and edit song lyrics
- Upload custom cover images

### 🎧 Audio Playback
- Stream high-quality audio
- Full playback controls (play, pause, skip, previous)
- Shuffle and repeat modes
- Volume control with mute toggle
- Progress bar with seek functionality

### 📋 Playlists & Library
- Create custom playlists
- Add songs to multiple playlists
- Liked songs collection
- Browse your music library

### 🔍 Search
- Search songs, artists, and albums
- Real-time search results
- Filter by category

### 👤 User Authentication
- Secure registration and login
- JWT-based authentication
- Protected routes
- Personalized library

---

## 🛠️ Tech Stack

### Frontend
- **React** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **React Router** - Navigation
- **Axios** - HTTP client
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express** - Server framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Multer** - File uploads
- **JWT** - Authentication
- **jsmediatags** - Audio metadata

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/soundwave.git
cd soundwave
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

4. **Configure environment**
```bash
cd ../backend
cp .env.example .env
```

Edit `.env` with your MongoDB URI:
```
PORT=5001
MONGODB_URI=mongodb://localhost:27017/soundwave
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
```

5. **Start MongoDB**
```bash
mongod
```

6. **Run the application**

Backend:
```bash
cd backend
npm run dev
```

Frontend (new terminal):
```bash
cd frontend
npm run dev
```

7. **Open in browser**
```
http://localhost:5173
```

---

## 📱 Screenshots

### Home Page
![Home Page](https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?w=800&h=400&fit=crop)

### Music Player
![Player](https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=400&fit=crop)

### Dashboard - Upload Music
![Dashboard](https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&h=400&fit=crop)

### Library & Playlists
![Library](https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&h=400&fit=crop)

---

## 📁 Project Structure

```
soundwave/
├── backend/
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── middleware/      # Auth, upload middleware
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   └── server.js       # Express server
│   ├── uploads/            # Uploaded files
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── layout/    # Sidebar, Header
│   │   │   ├── player/     # Audio player
│   │   │   ├── playlists/ # Playlist cards
│   │   │   └── songs/      # Song, album, artist cards
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service
│   │   ├── store/          # Zustand stores
│   │   └── App.jsx         # Main app
│   └── package.json
│
├── uploads/                # Backend uploaded files
└── README.md
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user |

### Songs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/songs` | Get all songs |
| GET | `/api/songs/popular` | Get popular songs |
| GET | `/api/songs/recent` | Get recent songs |
| POST | `/api/songs` | Upload new song |
| DELETE | `/api/songs/:id` | Delete song |

### Playlists
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/playlists` | Get user playlists |
| POST | `/api/playlists` | Create playlist |
| PUT | `/api/playlists/:id` | Update playlist |
| DELETE | `/api/playlists/:id` | Delete playlist |
| POST | `/api/playlists/:id/songs` | Add song to playlist |

### Artists & Albums
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/artists` | Get all artists |
| GET | `/api/artists/:id` | Get artist details |
| GET | `/api/albums` | Get all albums |
| GET | `/api/albums/:id` | Get album details |

---

## 🎨 Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Primary | `#8B5CF6` | Accent, buttons |
| Secondary | `#EC4899` | Gradients, highlights |
| Background | `#09090B` | Main background |
| Card | `#18181B` | Card backgrounds |
| Text Primary | `#FFFFFF` | Main text |
| Text Secondary | `#A1A1AA` | Secondary text |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)

---

## 🙏 Acknowledgments

- [Unsplash](https://unsplash.com/) for beautiful images
- [Lucide](https://lucide.dev/) for icons
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [React](https://react.dev/) community

---

<p align="center">
  Made with ❤️ and 🎵
</p>
