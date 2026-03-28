import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Pause, Heart, Music2, Edit2, Save, X, Download, Plus, ListMusic } from 'lucide-react';
import { songService, playlistService } from '../services/api';
import { usePlayerStore, useLibraryStore, useAuthStore } from '../store';
import api from '../services/api';

const SongDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuthStore();
  const { currentSong, isPlaying, setCurrentSong, setQueue, play, pause } = usePlayerStore();
  const { toggleLike, likedSongs, fetchPlaylists, playlists } = useLibraryStore();
  const [song, setSong] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editingLyrics, setEditingLyrics] = useState(false);
  const [lyrics, setLyrics] = useState('');
  const [savingLyrics, setSavingLyrics] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [addingToPlaylist, setAddingToPlaylist] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const isCurrentSong = currentSong?._id === song?._id;
  const isLiked = likedSongs.some((s) => s._id === song?._id);

  useEffect(() => {
    const fetchSong = async () => {
      setIsLoading(true);
      try {
        const response = await songService.getById(id);
        setSong(response.data);
        setLyrics(response.data.lyrics || '');
      } catch (error) {
        console.error('Error fetching song:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSong();
  }, [id]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchPlaylists();
    }
  }, [isAuthenticated, fetchPlaylists]);

  const handlePlay = () => {
    if (isCurrentSong) {
      if (isPlaying) {
        pause();
      } else {
        play();
      }
    } else {
      setCurrentSong(song);
      setQueue([song]);
      play();
    }
  };

  const handleSaveLyrics = async () => {
    setSavingLyrics(true);
    try {
      await api.put(`/songs/${id}`, { lyrics });
      setSong({ ...song, lyrics });
      setEditingLyrics(false);
    } catch (error) {
      console.error('Error saving lyrics:', error);
    } finally {
      setSavingLyrics(false);
    }
  };

  const handleDownload = async () => {
    if (!song?.audioUrl) return;
    
    setDownloading(true);
    try {
      const audioUrl = song.audioUrl.startsWith('http') 
        ? song.audioUrl 
        : `http://localhost:5001${song.audioUrl}`;
      
      const response = await fetch(audioUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${song.title}.mp3`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download error:', error);
    } finally {
      setDownloading(false);
    }
  };

  const handleAddToPlaylist = async (playlistId) => {
    setAddingToPlaylist(playlistId);
    try {
      await playlistService.addSong(playlistId, id);
      setShowPlaylistModal(false);
    } catch (error) {
      console.error('Error adding to playlist:', error);
    } finally {
      setAddingToPlaylist(null);
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getImageUrl = (url) => {
    if (!url) return null;
    const cleanUrl = url.startsWith('/') ? url : `/${url}`;
    return cleanUrl.startsWith('http') ? cleanUrl : `http://localhost:5001${cleanUrl}`;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="flex items-end gap-6 mb-8">
            <div className="w-56 h-56 bg-card rounded-lg" />
            <div className="space-y-3">
              <div className="h-4 bg-card rounded w-20" />
              <div className="h-12 bg-card rounded w-80" />
              <div className="h-6 bg-card rounded w-48" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!song) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-text-primary">Song not found</h2>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-end gap-6 mb-8 bg-gradient-to-b from-accent/20 to-transparent -mx-6 -mt-6 px-6 pb-6 pt-12">
        <div className="w-56 h-56 rounded-lg overflow-hidden bg-card shadow-xl flex-shrink-0">
          {song.coverUrl ? (
            <img
              src={getImageUrl(song.coverUrl)}
              alt={song.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-accent/20 flex items-center justify-center">
              <Music2 className="w-16 h-16 text-accent" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-1">
            Song
          </p>
          <h1 className="text-4xl font-bold text-text-primary mb-3 truncate">
            {song.title}
          </h1>
          <div className="flex items-center gap-3">
            {song.artist && (
              <Link
                to={`/artist/${song.artist._id}`}
                className="flex items-center gap-2 hover:text-accent transition-colors"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden bg-background">
                  {song.artist.imageUrl ? (
                    <img
                      src={getImageUrl(song.artist.imageUrl)}
                      alt={song.artist.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-accent/20 flex items-center justify-center">
                      <Music2 className="w-4 h-4 text-accent" />
                    </div>
                  )}
                </div>
                <span className="font-medium">{song.artist.name}</span>
              </Link>
            )}
          </div>
          <div className="flex items-center gap-4 mt-3 text-sm text-text-secondary">
            <span>{song.genre || 'Unknown Genre'}</span>
            {song.duration && <span>{formatDuration(song.duration)}</span>}
            {song.playCount > 0 && (
              <span>{song.playCount.toLocaleString()} plays</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={handlePlay}
          className="w-14 h-14 rounded-full bg-accent flex items-center justify-center hover:bg-accent-hover hover:scale-105 transition-all"
        >
          {isCurrentSong && isPlaying ? (
            <Pause className="w-7 h-7 text-white" fill="white" />
          ) : (
            <Play className="w-7 h-7 text-white ml-1" fill="white" />
          )}
        </button>

        <button
          onClick={() => toggleLike(song._id)}
          className={`p-3 rounded-full transition-colors ${
            isLiked
              ? 'bg-accent-secondary/20 text-accent-secondary'
              : 'bg-white/10 text-text-primary hover:bg-white/20'
          }`}
        >
          <Heart className="w-6 h-6" fill={isLiked ? 'currentColor' : 'none'} />
        </button>

        <button
          onClick={() => {
            if (!isAuthenticated) {
              window.location.href = '/login';
              return;
            }
            setShowPlaylistModal(true);
          }}
          className="p-3 rounded-full bg-white/10 text-text-primary hover:bg-white/20 transition-colors"
        >
          <Plus className="w-6 h-6" />
        </button>

        {song.audioUrl && (
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="p-3 rounded-full bg-white/10 text-text-primary hover:bg-white/20 transition-colors disabled:opacity-50"
          >
            <Download className="w-6 h-6" />
          </button>
        )}
      </div>

      {showPlaylistModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">Add to Playlist</h2>
              <button
                onClick={() => setShowPlaylistModal(false)}
                className="p-2 text-text-secondary hover:text-text-primary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {playlists.length === 0 ? (
              <p className="text-text-secondary text-center py-4">No playlists yet. Create one first!</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {playlists.map((playlist) => (
                  <button
                    key={playlist._id}
                    onClick={() => handleAddToPlaylist(playlist._id)}
                    disabled={addingToPlaylist === playlist._id}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left"
                  >
                    <div className="w-12 h-12 rounded bg-accent/20 flex items-center justify-center">
                      <ListMusic className="w-6 h-6 text-accent" />
                    </div>
                    <div className="flex-1">
                      <p className="text-text-primary font-medium">{playlist.name}</p>
                      <p className="text-sm text-text-secondary">{playlist.songs?.length || 0} songs</p>
                    </div>
                    {addingToPlaylist === playlist._id && (
                      <span className="text-text-tertiary">Adding...</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text-primary">Lyrics</h2>
          {isAuthenticated && (
            editingLyrics ? (
              <div className="flex gap-2">
                <button
                  onClick={handleSaveLyrics}
                  disabled={savingLyrics}
                  className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors"
                >
                  <Save className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    setEditingLyrics(false);
                    setLyrics(song.lyrics || '');
                  }}
                  className="p-2 text-text-secondary hover:bg-white/5 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setEditingLyrics(true)}
                className="p-2 text-text-secondary hover:bg-white/5 rounded-lg transition-colors"
              >
                <Edit2 className="w-5 h-5" />
              </button>
            )
          )}
        </div>
        <div className="bg-card rounded-xl p-6">
          {editingLyrics ? (
            <textarea
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder="Enter song lyrics here..."
              className="w-full h-64 bg-background rounded-lg p-4 text-text-primary resize-none focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          ) : lyrics ? (
            <pre className="text-text-secondary whitespace-pre-wrap font-sans leading-relaxed">
              {lyrics}
            </pre>
          ) : (
            <p className="text-text-tertiary italic">
              {isAuthenticated 
                ? 'No lyrics yet. Click the edit button to add them.' 
                : 'No lyrics available.'}
            </p>
          )}
        </div>
      </div>

      {song.album && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-text-primary mb-4">Album</h2>
          <Link
            to={`/album/${song.album._id}`}
            className="flex items-center gap-4 p-4 bg-card rounded-xl hover:bg-card-hover transition-colors"
          >
            <div className="w-20 h-20 rounded overflow-hidden flex-shrink-0 bg-background">
              {song.album.coverUrl ? (
                <img
                  src={getImageUrl(song.album.coverUrl)}
                  alt={song.album.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-accent/20 flex items-center justify-center">
                  <Music2 className="w-8 h-8 text-accent" />
                </div>
              )}
            </div>
            <div>
              <p className="font-medium text-text-primary">{song.album.title}</p>
              <p className="text-sm text-text-secondary">
                {song.album.releaseYear}
              </p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
};

export default SongDetail;
