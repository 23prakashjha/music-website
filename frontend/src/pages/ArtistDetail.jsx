import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Pause, Music2, Disc } from 'lucide-react';
import { artistService } from '../services/api';
import { usePlayerStore, useLibraryStore, useAuthStore } from '../store';
import AlbumCard from '../components/songs/AlbumCard';
import SongCard from '../components/songs/SongCard';
import { SongCardSkeleton, AlbumCardSkeleton } from '../components/ui/Skeleton';

const ArtistDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuthStore();
  const { currentSong, isPlaying, setCurrentSong, setQueue, play, pause } = usePlayerStore();
  const { toggleLike, likedSongs } = useLibraryStore();
  const [artist, setArtist] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchArtist = async () => {
      setIsLoading(true);
      try {
        const response = await artistService.getById(id);
        setArtist(response.data);
      } catch (error) {
        console.error('Error fetching artist:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArtist();
  }, [id]);

  const handlePlayAll = () => {
    if (!artist?.topSongs?.length) return;

    setCurrentSong(artist.topSongs[0]);
    setQueue(artist.topSongs);
    play();
  };

  const handlePlaySong = (song, index) => {
    if (!artist?.topSongs) return;

    if (currentSong?._id === song._id && isPlaying) {
      pause();
    } else {
      setCurrentSong(song);
      setQueue(artist.topSongs, index);
      play();
    }
  };

  const isCurrentArtist = artist?.topSongs?.some((s) => s._id === currentSong?._id);

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="flex items-end gap-6 mb-8">
            <div className="w-56 h-56 bg-card rounded-full" />
            <div className="space-y-3">
              <div className="h-4 bg-card rounded w-20" />
              <div className="h-12 bg-card rounded w-64" />
              <div className="h-4 bg-card rounded w-48" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-text-primary">Artist not found</h2>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-end gap-6 mb-8 bg-gradient-to-b from-accent/20 to-transparent -mx-6 -mt-6 px-6 pb-6 pt-12">
        <div className="w-56 h-56 rounded-full overflow-hidden bg-card shadow-xl flex-shrink-0">
          <img
            src={artist.imageUrl || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=300'}
            alt={artist.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-1">
            Artist
          </p>
          <h1 className="text-4xl font-bold text-text-primary mb-3 truncate">
            {artist.name}
          </h1>
          <div className="flex items-center gap-4 text-sm text-text-secondary">
            {artist.genre && <span>{artist.genre}</span>}
            {artist.followers > 0 && (
              <>
                <span>•</span>
                <span>{artist.followers.toLocaleString()} followers</span>
              </>
            )}
          </div>
        </div>
      </div>

      {artist.bio && (
        <div className="mb-8">
          <p className="text-text-secondary max-w-2xl">{artist.bio}</p>
        </div>
      )}

      {artist.topSongs?.length > 0 && (
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={handlePlayAll}
            className="w-14 h-14 rounded-full bg-accent flex items-center justify-center hover:bg-accent-hover hover:scale-105 transition-all"
          >
            {isCurrentArtist && isPlaying ? (
              <Pause className="w-7 h-7 text-white" fill="white" />
            ) : (
              <Play className="w-7 h-7 text-white ml-1" fill="white" />
            )}
          </button>
        </div>
      )}

      {artist.topSongs?.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-text-primary mb-4">Popular</h2>
          <div className="space-y-2">
            {artist.topSongs.slice(0, 5).map((song, index) => {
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

                  <div className="w-10 h-10 rounded overflow-hidden flex-shrink-0">
                    <img
                      src={song.coverUrl || 'https://via.placeholder.com/40'}
                      alt={song.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-medium truncate ${
                        isCurrentSong ? 'text-accent' : 'text-text-primary'
                      }`}
                    >
                      {song.title}
                    </p>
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
                    {song.duration
                      ? `${Math.floor(song.duration / 60)}:${String(Math.floor(song.duration % 60)).padStart(2, '0')}`
                      : '-'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {artist.albums?.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-text-primary mb-4">Discography</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {artist.albums.map((album) => (
              <AlbumCard key={album._id} album={album} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ArtistDetail;
