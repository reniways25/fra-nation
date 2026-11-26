import { useState } from 'react';
import { useWatchlist, Title } from '@/components/ui/context/WatchListContext';
import { TitleDetailModal } from '@/components/ui/catalog/TitleDetailModal';
import { PosterImage } from '@/components/ui/catalog/PosterImage';
import { BookmarkCheck, Film, Play, } from 'lucide-react';

export function WatchlistPage() {
  const { watchlist, removeFromWatchlist } = useWatchlist();
  const [selectedTitle, setSelectedTitle] = useState<Title | null>(null);

  return (
    <div className="space-y-8 pt-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Your Saved Watchlist</h1>
        <p className="text-muted-foreground">
          Keep track of movies and TV shows you plan to stream across Nigeria's platforms.
        </p>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-20 bg-card border rounded-xl space-y-3">
          <Film className="h-12 w-12 text-muted-foreground mx-auto opacity-50" />
          <h3 className="font-semibold text-lg">Your watchlist is empty</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Browse the catalog and click the bookmark icon on any movie or TV show to save it for later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {watchlist.map((title: Title) => {
            const displayTitle = title.title || 'Untitled';
            const rawPoster = title.poster_url;
            const posterImage =
              rawPoster && rawPoster.startsWith('http') ? rawPoster : null;

            return (
              <div
                key={title.id}
                onClick={() => setSelectedTitle(title)}
                onKeyDown={(event) => {
                  if (
                    event.target === event.currentTarget &&
                    (event.key === 'Enter' || event.key === ' ')
                  ) {
                    event.preventDefault();
                    setSelectedTitle(title);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`View details for ${displayTitle}`}
                className="group relative bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col cursor-pointer"
              >
                <div className="aspect-[2/3] bg-muted relative overflow-hidden flex items-center justify-center">
                  <PosterImage
                    src={posterImage}
                    title={displayTitle}
                    imageClassName="group-hover:scale-105 transition-transform duration-300"
                  />

                  <div className="absolute top-3 right-3 z-10 flex gap-1.5 items-center">
                    <span className="bg-black/80 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded font-semibold uppercase shadow">
                      {title.type}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromWatchlist(title.id);
                      }}
                      aria-label={`Remove ${displayTitle} from watchlist`}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors shadow"
                      title="Remove from Watchlist"
                    >
                      <BookmarkCheck className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-lg leading-snug line-clamp-1">{displayTitle}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                      {title.synopsis || 'No synopsis available.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t space-y-2">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold block">
                      Watch Legally On:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {title.providers && title.providers.length > 0 ? (
                        title.providers.map((p, pIndex) => (
                          <span
                            key={`${p.id}-${pIndex}`}
                            className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-md font-medium"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            {p.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground italic">
                          Availability check pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Title Detail Modal */}
      <TitleDetailModal
        title={selectedTitle}
        onClose={() => setSelectedTitle(null)}
      />
    </div>
  );
}