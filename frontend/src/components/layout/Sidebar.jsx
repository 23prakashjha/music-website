import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, Heart, PlusSquare, Music2, LayoutDashboard } from 'lucide-react';
import { useAuthStore, useLibraryStore } from '../../store';
import { useEffect } from 'react';

const Sidebar = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();
  const { playlists, fetchPlaylists } = useLibraryStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchPlaylists();
    }
  }, [isAuthenticated, fetchPlaylists]);

  const getImageUrl = (url) => {
    if (!url) return null;
    return url.startsWith('http') ? url : `http://localhost:5001${url}`;
  };

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    ...(isAuthenticated ? [{ icon: BookOpen, label: 'Library', path: '/library' }] : []),
    ...(isAuthenticated ? [{ icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' }] : []),
  ];

  return (
    <aside className="w-64 bg-background-secondary h-full flex flex-col border-r border-white/5">
      <div className="p-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center">
            <Music2 className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-text-primary">Soundwave</span>
        </Link>
      </div>

      <nav className="px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-white/10 text-text-primary'
                  : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {isAuthenticated && (
        <>
          <div className="mt-6 px-3">
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">
                Playlists
              </span>
              <button className="p-1 rounded hover:bg-white/10 transition-colors">
                <PlusSquare className="w-4 h-4 text-text-tertiary" />
              </button>
            </div>

            <div className="space-y-1 max-h-64 overflow-y-auto">
              <Link
                to="/liked-songs"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                  location.pathname === '/liked-songs'
                    ? 'bg-white/10 text-text-primary'
                    : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                }`}
              >
                <div className="w-8 h-8 rounded bg-gradient-to-br from-accent-secondary to-accent flex items-center justify-center">
                  <Heart className="w-4 h-4 text-white" fill="white" />
                </div>
                <span className="font-medium truncate">Liked Songs</span>
              </Link>

              {playlists.map((playlist) => (
                <Link
                  key={playlist._id}
                  to={`/playlist/${playlist._id}`}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                    location.pathname === `/playlist/${playlist._id}`
                      ? 'bg-white/10 text-text-primary'
                      : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                  }`}
                >
                  <div className="w-8 h-8 rounded bg-card flex items-center justify-center overflow-hidden">
                    {playlist.songs?.[0]?.song?.coverUrl ? (
                      <img
                        src={getImageUrl(playlist.songs[0].song.coverUrl)}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Music2 className="w-4 h-4 text-text-tertiary" />
                    )}
                  </div>
                  <span className="font-medium truncate">{playlist.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="mt-auto p-4 border-t border-white/5">
        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
              <span className="text-white font-semibold">
                {useAuthStore.getState().user?.username?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text-primary truncate">
                {useAuthStore.getState().user?.username}
              </p>
            </div>
          </div>
        ) : (
          <Link
            to="/login"
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold transition-colors"
          >
            Sign In
          </Link>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
