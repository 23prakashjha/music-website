import { Play, Music } from 'lucide-react';
import { Link } from 'react-router-dom';

const ArtistCard = ({ artist }) => {
  return (
    <Link
      to={`/artist/${artist._id}`}
      className="group p-4 rounded-xl bg-card hover:bg-card-hover transition-all duration-200 text-center"
    >
      <div className="relative mb-3 mx-auto w-32 h-32">
        <div className="w-full h-full rounded-full overflow-hidden bg-background shadow-lg">
          {artist.imageUrl ? (
            <img
              src={`http://localhost:5001${artist.imageUrl}`}
              alt={artist.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-accent/20 flex items-center justify-center">
              <Music className="w-12 h-12 text-accent" />
            </div>
          )}
        </div>

        <button className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-accent flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-accent-hover">
          <Play className="w-5 h-5 text-white ml-0.5" fill="white" />
        </button>
      </div>

      <div className="space-y-1">
        <h3 className="font-semibold text-text-primary truncate">{artist.name}</h3>
        <p className="text-sm text-text-secondary">
          {artist.genre || 'Artist'}
        </p>
        {artist.followers > 0 && (
          <p className="text-xs text-text-tertiary">
            {artist.followers.toLocaleString()} followers
          </p>
        )}
      </div>
    </Link>
  );
};

export default ArtistCard;
