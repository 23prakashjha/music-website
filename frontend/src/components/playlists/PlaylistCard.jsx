import { Play, Music2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const PlaylistCard = ({ playlist }) => {
  const songs = playlist.songs || [];
  const songCount = songs.length;

  const getImageUrl = (url) => {
    if (!url) return null;
    return url.startsWith('http') ? url : `http://localhost:5001${url}`;
  };

  const getCoverImages = () => {
    if (songs.length === 0) return [];
    return songs.slice(0, 4).map((s) =>
      s.song?.coverUrl || s.coverUrl
    ).filter(Boolean);
  };

  const coverImages = getCoverImages();

  return (
    <Link
      to={`/playlist/${playlist._id}`}
      className="group p-4 rounded-xl bg-card hover:bg-card-hover transition-all duration-200"
    >
      <div className="relative mb-3">
        <div className="aspect-square rounded-lg overflow-hidden bg-background shadow-lg">
          {coverImages.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent/20 to-accent-secondary/20">
              <Music2 className="w-16 h-16 text-text-tertiary" />
            </div>
          ) : coverImages.length === 1 ? (
            <img
              src={getImageUrl(coverImages[0])}
              alt={playlist.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="grid grid-cols-2 grid-rows-2 w-full h-full">
              {coverImages.map((img, i) => (
                <img
                  key={i}
                  src={getImageUrl(img)}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ))}
            </div>
          )}
        </div>

        <button className="absolute bottom-2 right-2 w-12 h-12 rounded-full bg-accent flex items-center justify-center shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:bg-accent-hover hover:scale-105">
          <Play className="w-6 h-6 text-white ml-1" fill="white" />
        </button>
      </div>

      <div className="space-y-1">
        <h3 className="font-semibold text-text-primary truncate">{playlist.name}</h3>
        <p className="text-sm text-text-secondary truncate">
          {playlist.description || `${songCount} songs`}
        </p>
      </div>
    </Link>
  );
};

export default PlaylistCard;
