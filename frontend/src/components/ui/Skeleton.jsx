export const SongCardSkeleton = () => (
  <div className="p-4 rounded-xl bg-card animate-pulse">
    <div className="aspect-square rounded-lg bg-background mb-3" />
    <div className="space-y-2">
      <div className="h-4 bg-background rounded w-3/4" />
      <div className="h-3 bg-background rounded w-1/2" />
    </div>
  </div>
);

export const AlbumCardSkeleton = () => (
  <div className="p-4 rounded-xl bg-card animate-pulse">
    <div className="aspect-square rounded-lg bg-background mb-3" />
    <div className="space-y-2">
      <div className="h-4 bg-background rounded w-3/4" />
      <div className="h-3 bg-background rounded w-1/2" />
    </div>
  </div>
);

export const ArtistCardSkeleton = () => (
  <div className="p-4 rounded-xl bg-card animate-pulse text-center">
    <div className="w-32 h-32 rounded-full bg-background mx-auto mb-3" />
    <div className="space-y-2">
      <div className="h-4 bg-background rounded w-3/4 mx-auto" />
      <div className="h-3 bg-background rounded w-1/2 mx-auto" />
    </div>
  </div>
);

export const PlaylistCardSkeleton = () => (
  <div className="p-4 rounded-xl bg-card animate-pulse">
    <div className="aspect-square rounded-lg bg-background mb-3" />
    <div className="space-y-2">
      <div className="h-4 bg-background rounded w-3/4" />
      <div className="h-3 bg-background rounded w-1/2" />
    </div>
  </div>
);

export const TrackRowSkeleton = () => (
  <div className="flex items-center gap-4 p-3 animate-pulse">
    <div className="w-12 h-12 rounded bg-background flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-4 bg-background rounded w-3/4" />
      <div className="h-3 bg-background rounded w-1/2" />
    </div>
    <div className="w-12 h-3 bg-background rounded" />
  </div>
);
