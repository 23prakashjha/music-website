import { Play, Music } from 'lucide-react';
import { Link } from 'react-router-dom';

const AlbumCard = ({ album }) => {
  return (
    <Link
      to={`/album/${album._id}`}
      className="group p-4 rounded-xl bg-card hover:bg-card-hover transition-all duration-200"
    >
      <div className="relative mb-3">
        <div className="aspect-square rounded-lg overflow-hidden bg-background shadow-lg">
          {album.coverUrl ? (
            <img
              src={`http://localhost:5001${album.coverUrl}`}
              alt={album.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-accent/20 flex items-center justify-center">
              <Music className="w-12 h-12 text-accent" />
            </div>
          )}
        </div>

        <button className="absolute bottom-2 right-2 w-12 h-12 rounded-full bg-accent flex items-center justify-center shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:bg-accent-hover hover:scale-105">
          <Play className="w-6 h-6 text-white ml-1" fill="white" />
        </button>
      </div>

      <div className="space-y-1">
        <h3 className="font-semibold text-text-primary truncate">{album.title}</h3>
        <p className="text-sm text-text-secondary truncate">
          {album.artist?.name || 'Unknown Artist'}
        </p>
        <p className="text-xs text-text-tertiary">{album.releaseYear}</p>
      </div>
    </Link>
  );
};

export default AlbumCard;
