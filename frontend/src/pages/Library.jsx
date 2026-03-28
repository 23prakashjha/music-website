import { useEffect, useState } from 'react';
import { Heart, BookOpen, ListMusic, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore, useLibraryStore } from '../store';
import PlaylistCard from '../components/playlists/PlaylistCard';
import { PlaylistCardSkeleton } from '../components/ui/Skeleton';
import { playlistService } from '../services/api';

const LibraryPage = () => {
  const { isAuthenticated } = useAuthStore();
  const { playlists, likedSongs, isLoading, fetchLikedSongs, fetchPlaylists } = useLibraryStore();
  const [activeTab, setActiveTab] = useState('playlists');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchLikedSongs();
      fetchPlaylists();
    }
  }, [isAuthenticated, fetchLikedSongs, fetchPlaylists]);

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    setCreating(true);
    try {
      await playlistService.create({
        name: newPlaylistName,
        description: newPlaylistDesc
      });
      await fetchPlaylists();
      setShowCreateModal(false);
      setNewPlaylistName('');
      setNewPlaylistDesc('');
    } catch (error) {
      console.error('Error creating playlist:', error);
    } finally {
      setCreating(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="p-6 flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-card flex items-center justify-center mb-4">
          <BookOpen className="w-10 h-10 text-text-tertiary" />
        </div>
        <h2 className="text-xl font-semibold text-text-primary mb-2">
          Sign in to your account
        </h2>
        <p className="text-text-secondary max-w-md mb-6">
          Sign in to see your library and create playlists.
        </p>
        <Link
          to="/login"
          className="px-6 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-full transition-colors"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-text-primary mb-6">Your Library</h1>

      <div className="flex gap-2 mb-8">
        <button
          onClick={() => setActiveTab('playlists')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            activeTab === 'playlists'
              ? 'bg-text-primary text-background'
              : 'bg-card text-text-secondary hover:text-text-primary'
          }`}
        >
          <span className="flex items-center gap-2">
            <ListMusic className="w-4 h-4" />
            Playlists
          </span>
        </button>
        <button
          onClick={() => setActiveTab('liked')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            activeTab === 'liked'
              ? 'bg-text-primary text-background'
              : 'bg-card text-text-secondary hover:text-text-primary'
          }`}
        >
          <span className="flex items-center gap-2">
            <Heart className="w-4 h-4" />
            Liked Songs
            {likedSongs.length > 0 && (
              <span className="opacity-60">({likedSongs.length})</span>
            )}
          </span>
        </button>
      </div>

      {activeTab === 'playlists' && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-full text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Playlist
            </button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[...Array(10)].map((_, i) => (
                <PlaylistCardSkeleton key={i} />
              ))}
            </div>
          ) : playlists.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-card flex items-center justify-center mb-4">
                <ListMusic className="w-10 h-10 text-text-tertiary" />
              </div>
              <h2 className="text-xl font-semibold text-text-primary mb-2">
                Create your first playlist
              </h2>
              <p className="text-text-secondary max-w-md mb-6">
                Start building your collection by creating a playlist.
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-full transition-colors"
              >
                Create Playlist
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {playlists.map((playlist) => (
                <PlaylistCard key={playlist._id} playlist={playlist} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'liked' && (
        <div>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-card rounded-lg animate-pulse">
                  <div className="w-12 h-12 rounded bg-background" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-background rounded w-3/4" />
                    <div className="h-3 bg-background rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : likedSongs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-secondary to-accent flex items-center justify-center mb-4">
                <Heart className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-text-primary mb-2">
                Songs you like will appear here
              </h2>
              <p className="text-text-secondary max-w-md mb-6">
                Save songs by tapping the heart icon.
              </p>
              <Link
                to="/search"
                className="px-6 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-full transition-colors"
              >
                Find Songs
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {likedSongs.map((song) => (
                <Link
                  key={song._id}
                  to={`/song/${song._id}`}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors group"
                >
                  <div className="w-12 h-12 rounded overflow-hidden flex-shrink-0">
                    {song.coverUrl ? (
                      <img
                        src={`http://localhost:5001${song.coverUrl}`}
                        alt={song.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-accent/20 flex items-center justify-center">
                        <ListMusic className="w-5 h-5 text-accent" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-text-primary truncate">{song.title}</p>
                    <p className="text-sm text-text-secondary truncate">
                      {song.artist?.name || 'Unknown Artist'}
                    </p>
                  </div>
                  <div className="text-sm text-text-tertiary font-mono">
                    {song.duration
                      ? `${Math.floor(song.duration / 60)}:${String(Math.floor(song.duration % 60)).padStart(2, '0')}`
                      : '-'}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">Create Playlist</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 text-text-secondary hover:text-text-primary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePlaylist} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  placeholder="My awesome playlist"
                  className="w-full px-4 py-3 bg-background rounded-lg text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-accent/50"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={newPlaylistDesc}
                  onChange={(e) => setNewPlaylistDesc(e.target.value)}
                  placeholder="Add a description..."
                  rows={3}
                  className="w-full px-4 py-3 bg-background rounded-lg text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-accent/50 resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 bg-background hover:bg-white/5 text-text-primary rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newPlaylistName.trim()}
                  className="flex-1 px-4 py-3 bg-accent hover:bg-accent-hover text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibraryPage;
