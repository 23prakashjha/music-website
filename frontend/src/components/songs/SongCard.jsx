import { Play, Pause, Heart, Lock, Music } from 'lucide-react';
import { usePlayerStore, useLibraryStore, useAuthStore } from '../../store';
import { useNavigate } from 'react-router-dom';

const SongCard = ({ song, showArtist = true }) => {
  const navigate = useNavigate();
  const { currentSong, isPlaying, setCurrentSong, setQueue, play } = usePlayerStore();
  const { likedSongs, toggleLike } = useLibraryStore();
  const { isAuthenticated } = useAuthStore();

  const isCurrentSong = currentSong?._id === song._id;
  const isLiked = likedSongs.some((s) => s._id === song._id);
  const hasAudio = !!song.audioUrl;

  const handlePlay = (e) => {
    e.stopPropagation();
    if (!hasAudio) return;
    
    if (isCurrentSong) {
      usePlayerStore.getState().togglePlay();
    } else {
      setCurrentSong(song);
      setQueue([song]);
      play();
    }
  };

  const handleLike = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toggleLike(song._id);
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={`group p-4 rounded-xl bg-card hover:bg-card-hover transition-all duration-200 cursor-pointer ${
        isCurrentSong ? 'ring-2 ring-success' : ''
      }`}
      onClick={() => navigate(`/song/${song._id}`)}
    >
      <div className="relative mb-3">
        <div className="aspect-square rounded-lg overflow-hidden bg-background">
          {song.coverUrl ? (
            <img
              src={`http://localhost:5001${song.coverUrl}`}
              alt={song.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-accent/20 flex items-center justify-center">
              <Music className="w-12 h-12 text-accent" />
            </div>
          )}
          {!hasAudio && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Lock className="w-8 h-8 text-text-tertiary" />
            </div>
          )}
        </div>

        {hasAudio && (
          <button
            onClick={handlePlay}
            className="absolute bottom-2 right-2 w-12 h-12 rounded-full bg-accent flex items-center justify-center shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:bg-accent-hover hover:scale-105"
          >
            {isCurrentSong && isPlaying ? (
              <Pause className="w-6 h-6 text-white" fill="white" />
            ) : (
              <Play className="w-6 h-6 text-white ml-1" fill="white" />
            )}
          </button>
        )}
      </div>

      <div className="space-y-1">
        <h3 className="font-semibold text-text-primary truncate">{song.title}</h3>
        {showArtist && (
          <p
            className="text-sm text-text-secondary truncate hover:text-text-primary transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              if (song.artist?._id) {
                navigate(`/artist/${song.artist._id}`);
              }
            }}
          >
            {song.artist?.name || 'Unknown Artist'}
          </p>
        )}
        <div className="flex items-center justify-between">
          <p className="text-xs text-text-tertiary">{song.genre}</p>
          <div className="flex items-center gap-2">
            {song.duration && (
              <span className="text-xs text-text-tertiary font-mono">
                {formatDuration(song.duration)}
              </span>
            )}
            <button
              onClick={handleLike}
              className={`p-1 rounded-full transition-colors ${
                isLiked
                  ? 'text-accent-secondary'
                  : 'text-text-tertiary hover:text-accent-secondary'
              }`}
            >
              <Heart
                className="w-4 h-4"
                fill={isLiked ? 'currentColor' : 'none'}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SongCard;
