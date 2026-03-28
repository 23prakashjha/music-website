import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Play, Pause } from 'lucide-react';
import { usePlayerStore, useLibraryStore, useAuthStore } from '../store';

const LikedSongs = () => {
  const { isAuthenticated } = useAuthStore();
  const { likedSongs, fetchLikedSongs, isLoading } = useLibraryStore();
  const { currentSong, isPlaying, setCurrentSong, setQueue, play, pause } = usePlayerStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchLikedSongs();
    }
  }, [isAuthenticated, fetchLikedSongs]);

  const handlePlayAll = () => {
    if (likedSongs.length === 0) return;

    setCurrentSong(likedSongs[0]);
    setQueue(likedSongs);
    play();
  };

  const handlePlaySong = (song, index) => {
    if (currentSong?._id === song._id && isPlaying) {
      pause();
    } else {
      setCurrentSong(song);
      setQueue(likedSongs, index);
      play();
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTotalDuration = () => {
    const total = likedSongs.reduce((acc, s) => acc + (s.duration || 0), 0);
    const hours = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    if (hours > 0) {
      return `${hours} hr ${mins} min`;
    }
    return `${mins} min`;
  };

  const isCurrentList = likedSongs.some((s) => s._id === currentSong?._id);

  if (!isAuthenticated) {
    return (
      <div className="p-6 flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-secondary to-accent flex items-center justify-center mb-4">
          <Heart className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-xl font-semibold text-text-primary mb-2">
          Sign in to view your Liked Songs
        </h2>
        <p className="text-text-secondary max-w-md mb-6">
          Sign in to see all the songs you've liked.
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
      <div className="flex items-end gap-6 mb-8 bg-gradient-to-b from-accent-secondary/20 to-transparent -mx-6 -mt-6 px-6 pb-6 pt-12">
        <div className="w-56 h-56 rounded-lg overflow-hidden bg-gradient-to-br from-accent-secondary to-accent flex items-center justify-center shadow-xl flex-shrink-0">
          <Heart className="w-24 h-24 text-white" fill="white" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-1">
            Playlist
          </p>
          <h1 className="text-4xl font-bold text-text-primary mb-3">Liked Songs</h1>
          <div className="flex items-center gap-4 text-sm text-text-secondary">
            <span>{likedSongs.length} songs</span>
            {likedSongs.length > 0 && (
              <>
                <span>•</span>
                <span>{formatTotalDuration()}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {likedSongs.length > 0 && (
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={handlePlayAll}
            className="w-14 h-14 rounded-full bg-accent flex items-center justify-center hover:bg-accent-hover hover:scale-105 transition-all"
          >
            {isCurrentList && isPlaying ? (
              <Pause className="w-7 h-7 text-white" fill="white" />
            ) : (
              <Play className="w-7 h-7 text-white ml-1" fill="white" />
            )}
          </button>
        </div>
      )}

      {likedSongs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-secondary/20 to-accent/20 flex items-center justify-center mb-4">
            <Heart className="w-10 h-10 text-text-tertiary" />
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
        <div className="space-y-1">
          {likedSongs.map((song, index) => {
            const isCurrentSong = currentSong?._id === song._id;

            return (
              <div
                key={song._id}
                className={`group flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer ${
                  isCurrentSong ? 'bg-white/10' : ''
                }`}
                onClick={() => handlePlaySong(song, index)}
              >
                <div className="w-8 text-center text-text-tertiary group-hover:hidden">
                  {index + 1}
                </div>
                <div className="w-8 hidden group-hover:flex items-center justify-center">
                  <Play className="w-4 h-4 text-text-primary" fill="white" />
                </div>

                <div className="w-12 h-12 rounded overflow-hidden flex-shrink-0">
                  {song.coverUrl ? (
                    <img
                      src={`http://localhost:5001${song.coverUrl}`}
                      alt={song.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-accent/20 flex items-center justify-center">
                      <Heart className="w-5 h-5 text-accent" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className={`font-medium truncate ${
                      isCurrentSong ? 'text-accent' : 'text-text-primary'
                    }`}
                  >
                    {song.title}
                  </p>
                  <p className="text-sm text-text-secondary truncate">
                    {song.artist?.name || 'Unknown Artist'}
                  </p>
                </div>

                <div className="hidden md:block w-40 truncate text-sm text-text-secondary">
                  {song.album?.title || '-'}
                </div>

                <span className="text-sm text-text-tertiary font-mono w-12 text-right">
                  {formatDuration(song.duration)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LikedSongs;
