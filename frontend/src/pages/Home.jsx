import { useEffect, useState } from 'react';
import { Play, Music, Search, Clock, Disc } from 'lucide-react';
import { Link } from 'react-router-dom';
import { songService, searchService } from '../services/api';
import { usePlayerStore, useAuthStore } from '../store';

const Home = () => {
  const [songs, setSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const { setCurrentSong, setQueue, play } = usePlayerStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const res = await songService.getRecent();
        setSongs(res.data);
      } catch (error) {
        console.error('Error fetching songs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSongs();
  }, []);

  useEffect(() => {
    const searchTimeout = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true);
        try {
          const res = await searchService.search({ q: searchQuery });
          setSearchResults(res.data.songs || []);
        } catch (error) {
          console.error('Search error:', error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [searchQuery]);

  const displaySongs = searchQuery.trim() ? searchResults : songs;

  const playSong = (song, index) => {
    setCurrentSong(song);
    setQueue(displaySongs);
    play();
  };

  const playAll = () => {
    if (displaySongs.length > 0) {
      setCurrentSong(displaySongs[0]);
      setQueue(displaySongs);
      play();
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '-';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-full">
      <div className="bg-gradient-to-b from-accent/20 to-transparent -mx-6 -mt-6 px-6 pt-8 pb-12">
        <div className="max-w-2xl mx-auto text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-2">
            Welcome to Soundwave
          </h1>
          <p className="text-text-secondary text-lg">
            Discover, play, and enjoy your favorite music
          </p>
        </div>
        
        <div className="max-w-xl mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search songs, artists, albums..."
              className="w-full pl-12 pr-4 py-4 bg-card rounded-full text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-accent/50 transition-all text-lg shadow-lg"
            />
          </div>
        </div>
      </div>

      <div className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-card rounded-xl animate-pulse">
                <div className="w-12 h-12 bg-background rounded" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-background rounded w-3/4" />
                  <div className="h-3 bg-background rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : displaySongs.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto rounded-full bg-card flex items-center justify-center mb-4">
              <Music className="w-10 h-10 text-text-tertiary" />
            </div>
            <h2 className="text-2xl font-bold text-text-primary mb-2">
              {searchQuery ? 'No results found' : 'No Songs Yet'}
            </h2>
            <p className="text-text-secondary">
              {searchQuery ? 'Try different keywords' : (isAuthenticated ? 'Upload your first song from the Dashboard!' : 'Sign in to upload songs!')}
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-text-primary">
                {searchQuery ? `Results for "${searchQuery}"` : 'Recent Uploads'}
              </h2>
              {displaySongs.length > 0 && (
                <button
                  onClick={playAll}
                  className="px-6 py-2 bg-accent hover:bg-accent-hover text-white rounded-full font-medium transition-all flex items-center gap-2 hover:scale-105"
                >
                  <Play className="w-4 h-4" fill="white" />
                  Play All
                </button>
              )}
            </div>

            <div className="bg-card rounded-2xl overflow-hidden shadow-lg">
              <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-3 text-xs text-text-tertiary uppercase tracking-wider border-b border-white/5">
                <span className="w-8 text-center">#</span>
                <span>Title</span>
                <span className="hidden md:block">Album</span>
                <span className="w-16 text-right"><Clock className="w-4 h-4 inline" /></span>
              </div>
              
              {displaySongs.map((song, index) => (
                <div
                  key={song._id}
                  className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-3 hover:bg-white/5 transition-colors group items-center cursor-pointer"
                  onClick={() => playSong(song, index)}
                >
                  <div className="w-8 text-center text-text-tertiary group-hover:hidden">
                    {index + 1}
                  </div>
                  <div className="w-8 hidden group-hover:flex items-center justify-center text-text-primary">
                    <Play className="w-4 h-4" fill="currentColor" />
                  </div>
                  
                  <div className="flex items-center gap-3 min-w-0">
                    <Link 
                      to={`/song/${song._id}`} 
                      onClick={(e) => e.stopPropagation()}
                      className="w-12 h-12 rounded-lg overflow-hidden bg-background flex-shrink-0 hover:opacity-80 transition-opacity"
                    >
                      {song.coverUrl ? (
                        <img
                          src={`http://localhost:5001${song.coverUrl}`}
                          alt={song.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-accent/20 flex items-center justify-center">
                          <Music className="w-5 h-5 text-accent" />
                        </div>
                      )}
                    </Link>
                    <div className="min-w-0">
                      <Link 
                        to={`/song/${song._id}`} 
                        onClick={(e) => e.stopPropagation()}
                        className="text-text-primary font-medium truncate hover:text-accent transition-colors block"
                      >
                        {song.title}
                      </Link>
                      <p className="text-sm text-text-secondary truncate">
                        {song.artist?.name || 'Unknown Artist'}
                      </p>
                    </div>
                  </div>

                  <div className="hidden md:flex items-center gap-2 text-sm text-text-secondary truncate">
                    <Disc className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{song.album?.title || '-'}</span>
                  </div>

                  <div className="text-sm text-text-tertiary font-mono w-16 text-right">
                    {formatDuration(song.duration)}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 text-sm text-text-tertiary text-center">
              {displaySongs.length} {displaySongs.length === 1 ? 'song' : 'songs'}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
