import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Pause, Clock, Music2 } from 'lucide-react';
import { albumService } from '../services/api';
import { usePlayerStore, useLibraryStore, useAuthStore } from '../store';
import { TrackRowSkeleton } from '../components/ui/Skeleton';

const AlbumDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuthStore();
  const { currentSong, isPlaying, setCurrentSong, setQueue, play, pause } = usePlayerStore();
  const { toggleLike, likedSongs } = useLibraryStore();
  const [album, setAlbum] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAlbum = async () => {
      setIsLoading(true);
      try {
        const response = await albumService.getById(id);
        setAlbum(response.data);
      } catch (error) {
        console.error('Error fetching album:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAlbum();
  }, [id]);

  const handlePlayAll = () => {
    if (!album?.songs?.length) return;

    setCurrentSong(album.songs[0]);
    setQueue(album.songs);
    play();
  };

  const handlePlaySong = (song, index) => {
    if (currentSong?._id === song._id && isPlaying) {
      pause();
    } else {
      setCurrentSong(song);
      setQueue(album.songs, index);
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
    const total = album?.songs?.reduce((acc, s) => acc + (s.duration || 0), 0) || 0;
    const mins = Math.floor(total / 60);
    return `${mins} min`;
  };

  const isCurrentAlbum = album?.songs?.some((s) => s._id === currentSong?._id);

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

  if (!album) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-text-primary">Album not found</h2>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-end gap-6 mb-8 bg-gradient-to-b from-accent/20 to-transparent -mx-6 -mt-6 px-6 pb-6 pt-12">
        <div className="w-56 h-56 rounded-lg overflow-hidden bg-card shadow-xl flex-shrink-0">
          <img
            src={album.coverUrl || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300'}
            alt={album.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-1">
            Album
          </p>
          <h1 className="text-4xl font-bold text-text-primary mb-3 truncate">
            {album.title}
          </h1>
          <div className="flex items-center gap-3">
            {album.artist && (
              <Link
                to={`/artist/${album.artist._id}`}
                className="flex items-center gap-2 hover:text-accent transition-colors"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden">
                  <img
                    src={album.artist.imageUrl || 'https://via.placeholder.com/32'}
                    alt={album.artist.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="font-medium">{album.artist.name}</span>
              </Link>
            )}
          </div>
          <div className="flex items-center gap-4 mt-3 text-sm text-text-secondary">
            <span>{album.releaseYear}</span>
            <span>•</span>
            <span>{album.songs?.length || 0} songs</span>
            <span>•</span>
            <span>{formatTotalDuration()}</span>
          </div>
        </div>
      </div>

      {album.songs?.length > 0 && (
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={handlePlayAll}
            className="w-14 h-14 rounded-full bg-accent flex items-center justify-center hover:bg-accent-hover hover:scale-105 transition-all"
          >
            {isCurrentAlbum && isPlaying ? (
              <Pause className="w-7 h-7 text-white" fill="white" />
            ) : (
              <Play className="w-7 h-7 text-white ml-1" fill="white" />
            )}
          </button>
        </div>
      )}

      {album.songs?.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-text-secondary">This album has no songs</p>
        </div>
      ) : (
        <>
          <div className="border-b border-white/5 mb-2">
            <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-2 text-xs text-text-tertiary uppercase tracking-wider">
              <span>#</span>
              <span>Title</span>
              <span className="hidden md:block">Genre</span>
              <span><Clock className="w-4 h-4" /></span>
            </div>
          </div>

          <div className="space-y-1">
            {album.songs.map((song, index) => {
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

                  <div className="hidden md:block w-32 truncate text-sm text-text-secondary">
                    {song.genre}
                  </div>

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
                    <Music2 className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
                  </button>

                  <span className="text-sm text-text-tertiary font-mono w-12 text-right">
                    {formatDuration(song.duration)}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default AlbumDetail;
