import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Pause, Heart, Clock, Trash2, User, Music } from 'lucide-react';
import { playlistService } from '../services/api';
import { usePlayerStore, useLibraryStore, useAuthStore } from '../store';
import { TrackRowSkeleton } from '../components/ui/Skeleton';

const PlaylistDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuthStore();
  const { currentSong, isPlaying, setCurrentSong, setQueue, play, pause } = usePlayerStore();
  const { toggleLike, likedSongs } = useLibraryStore();
  const [playlist, setPlaylist] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const isOwner = isAuthenticated && playlist?.owner?._id === user?._id;
  const songs = playlist?.songs || [];

  useEffect(() => {
    const fetchPlaylist = async () => {
      setIsLoading(true);
      try {
        const response = await playlistService.getById(id);
        setPlaylist(response.data);
      } catch (error) {
        console.error('Error fetching playlist:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlaylist();
  }, [id]);

  const handlePlayAll = () => {
    if (songs.length === 0) return;

    const songList = songs.map((s) => s.song);
    const firstSong = songList[0];
    setCurrentSong(firstSong);
    setQueue(songList);
    play();
  };

  const handlePlaySong = (song, index) => {
    const songList = songs.map((s) => s.song);
    if (currentSong?._id === song._id && isPlaying) {
      pause();
    } else {
      setCurrentSong(song);
      setQueue(songList, index);
      play();
    }
  };

  const getImageUrl = (url) => {
    if (!url) return null;
    return url.startsWith('http') ? url : `http://localhost:5001${url}`;
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTotalDuration = () => {
    const total = songs.reduce((acc, s) => acc + (s.song?.duration || 0), 0);
    const hours = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    if (hours > 0) {
      return `${hours} hr ${mins} min`;
    }
    return `${mins} min`;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="flex items-end gap-6 mb-8">
            <div className="w-56 h-56 bg-card rounded-lg" />
            <div className="space-y-3">
              <div className="h-4 bg-card rounded w-20" />
              <div className="h-8 bg-card rounded w-64" />
              <div className="h-4 bg-card rounded w-48" />
            </div>
          </div>
          <div className="space-y-2">
            {[...Array(8)].map((_, i) => (
              <TrackRowSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-text-primary">Playlist not found</h2>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-end gap-6 mb-8 bg-gradient-to-b from-accent/20 to-transparent -mx-6 -mt-6 px-6 pb-6 pt-12">
        <div className="w-56 h-56 rounded-lg overflow-hidden bg-card shadow-xl flex-shrink-0">
          {playlist.coverUrl ? (
            <img
              src={getImageUrl(playlist.coverUrl)}
              alt={playlist.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent/30 to-accent-secondary/30">
              <Music className="w-16 h-16 text-text-primary/20" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-1">
            Playlist
          </p>
          <h1 className="text-4xl font-bold text-text-primary mb-3 truncate">
            {playlist.name}
          </h1>
          {playlist.description && (
            <p className="text-text-secondary mb-2">{playlist.description}</p>
          )}
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            {playlist.owner && (
              <span className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {playlist.owner.username}
              </span>
            )}
            <span>•</span>
            <span>{songs.length} songs</span>
            {songs.length > 0 && (
              <>
                <span>•</span>
                <span>{formatTotalDuration()}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {songs.length > 0 && (
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={handlePlayAll}
            className="w-14 h-14 rounded-full bg-accent flex items-center justify-center hover:bg-accent-hover hover:scale-105 transition-all"
          >
            {isPlaying && songs.some((s) => s.song?._id === currentSong?._id) ? (
              <Pause className="w-7 h-7 text-white" fill="white" />
            ) : (
              <Play className="w-7 h-7 text-white ml-1" fill="white" />
            )}
          </button>
        </div>
      )}

      {songs.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-text-secondary">This playlist is empty</p>
        </div>
      ) : (
        <div className="border-b border-white/5 mb-2">
          <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-2 text-xs text-text-tertiary uppercase tracking-wider">
            <span>#</span>
            <span>Title</span>
            <span>Album</span>
            <span><Clock className="w-4 h-4" /></span>
          </div>
        </div>
      )}

      <div className="space-y-1">
        {songs.map((item, index) => {
          const song = item.song;
          if (!song) return null;

          const isCurrentSong = currentSong?._id === song._id;
          const isLiked = likedSongs.some((s) => s._id === song._id);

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
                    src={getImageUrl(song.coverUrl)}
                    alt={song.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-accent/20 flex items-center justify-center">
                    <Music className="w-5 h-5 text-accent" />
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

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(song._id);
                  }}
                  className={`p-2 rounded-full transition-colors ${
                    isLiked
                      ? 'text-accent-secondary'
                      : 'text-text-tertiary hover:text-accent-secondary opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
                </button>

                <span className="text-sm text-text-tertiary font-mono w-12 text-right">
                  {formatDuration(song.duration)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PlaylistDetail;
