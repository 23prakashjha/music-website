import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, Music, User, Disc, ListMusic } from 'lucide-react';
import { searchService } from '../services/api';
import SongCard from '../components/songs/SongCard';
import AlbumCard from '../components/songs/AlbumCard';
import ArtistCard from '../components/songs/ArtistCard';
import PlaylistCard from '../components/playlists/PlaylistCard';
import { SongCardSkeleton, AlbumCardSkeleton, ArtistCardSkeleton } from '../components/ui/Skeleton';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [searchQuery, setSearchQuery] = useState(query);
  const [results, setResults] = useState({ songs: [], artists: [], albums: [], playlists: [] });
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (query) {
      setSearchQuery(query);
      performSearch(query);
    }
  }, [query]);

  const performSearch = async (q) => {
    if (!q.trim()) return;

    setIsLoading(true);
    setHasSearched(true);

    try {
      const response = await searchService.search({ q, type: activeTab === 'all' ? undefined : activeTab });
      setResults(response.data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ q: searchQuery });
    performSearch(searchQuery);
  };

  const tabs = [
    { id: 'all', label: 'All', icon: SearchIcon },
    { id: 'songs', label: 'Songs', icon: Music },
    { id: 'artists', label: 'Artists', icon: User },
    { id: 'albums', label: 'Albums', icon: Disc },
    { id: 'playlists', label: 'Playlists', icon: ListMusic },
  ];

  const totalResults =
    results.songs.length +
    results.artists.length +
    results.albums.length +
    results.playlists.length;

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <SongCardSkeleton key={i} />
            ))}
          </div>
        </div>
      );
    }

    if (!hasSearched) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-card flex items-center justify-center mb-4">
            <SearchIcon className="w-10 h-10 text-text-tertiary" />
          </div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">
            Search Soundwave
          </h2>
          <p className="text-text-secondary max-w-md">
            Find your favorite songs, artists, albums, and playlists.
          </p>
        </div>
      );
    }

    if (totalResults === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-card flex items-center justify-center mb-4">
            <SearchIcon className="w-10 h-10 text-text-tertiary" />
          </div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">
            No results found
          </h2>
          <p className="text-text-secondary max-w-md">
            Try different keywords or check your spelling.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        {(activeTab === 'all' || activeTab === 'songs') && results.songs.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-text-primary mb-4">
              Songs {activeTab !== 'all' && `(${results.songs.length})`}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {results.songs.map((song) => (
                <SongCard key={song._id} song={song} />
              ))}
            </div>
          </section>
        )}

        {(activeTab === 'all' || activeTab === 'artists') && results.artists.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-text-primary mb-4">
              Artists {activeTab !== 'all' && `(${results.artists.length})`}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {results.artists.map((artist) => (
                <ArtistCard key={artist._id} artist={artist} />
              ))}
            </div>
          </section>
        )}

        {(activeTab === 'all' || activeTab === 'albums') && results.albums.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-text-primary mb-4">
              Albums {activeTab !== 'all' && `(${results.albums.length})`}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {results.albums.map((album) => (
                <AlbumCard key={album._id} album={album} />
              ))}
            </div>
          </section>
        )}

        {(activeTab === 'all' || activeTab === 'playlists') && results.playlists.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-text-primary mb-4">
              Playlists {activeTab !== 'all' && `(${results.playlists.length})`}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {results.playlists.map((playlist) => (
                <PlaylistCard key={playlist._id} playlist={playlist} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  };

  return (
    <div className="p-6">
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative max-w-xl">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
          <input
            type="text"
            placeholder="What do you want to listen to?"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-card rounded-full text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-accent/50 transition-all"
          />
        </div>
      </form>

      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const count =
            tab.id === 'all'
              ? totalResults
              : tab.id === 'songs'
              ? results.songs.length
              : tab.id === 'artists'
              ? results.artists.length
              : tab.id === 'albums'
              ? results.albums.length
              : results.playlists.length;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-text-primary text-background'
                  : 'bg-card text-text-secondary hover:text-text-primary'
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon className="w-4 h-4" />
                {tab.label}
                {count > 0 && <span className="text-xs opacity-60">({count})</span>}
              </span>
            </button>
          );
        })}
      </div>

      {renderContent()}
    </div>
  );
};

export default Search;
