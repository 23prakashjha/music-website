import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Player from './components/player/Player';
import Home from './pages/Home';
import LibraryPage from './pages/Library';
import Login from './pages/Login';
import Register from './pages/Register';
import PlaylistDetail from './pages/PlaylistDetail';
import SongDetail from './pages/SongDetail';
import AlbumDetail from './pages/AlbumDetail';
import ArtistDetail from './pages/ArtistDetail';
import LikedSongs from './pages/LikedSongs';
import Dashboard from './pages/Dashboard';
import { useAuthStore, useLibraryStore } from './store';

function Layout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
        <Player />
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function App() {
  const { checkAuth, isAuthenticated } = useAuthStore();
  const { fetchLikedSongs, fetchPlaylists } = useLibraryStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchLikedSongs();
      fetchPlaylists();
    }
  }, [isAuthenticated, fetchLikedSongs, fetchPlaylists]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/library" element={
                  <ProtectedRoute>
                    <LibraryPage />
                  </ProtectedRoute>
                } />
                <Route path="/liked-songs" element={
                  <ProtectedRoute>
                    <LikedSongs />
                  </ProtectedRoute>
                } />
                <Route path="/playlist/:id" element={
                  <ProtectedRoute>
                    <PlaylistDetail />
                  </ProtectedRoute>
                } />
                <Route path="/song/:id" element={<SongDetail />} />
                <Route path="/album/:id" element={<AlbumDetail />} />
                <Route path="/artist/:id" element={<ArtistDetail />} />
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
