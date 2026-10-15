import { useWatchlist } from '@/components/ui/context/WatchListContext';
import { BookmarkX, Play, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function WatchlistPage() {
  const { watchlist, removeFromWatchlist } = useWatchlist();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Your Saved Watchlist</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Keep track of movies and TV shows you plan to stream across Nigeria's platforms.
        </p>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-20 bg-card border rounded-xl space-y-3">
          <BookmarkX className="h-12 w-12 text-muted-foreground mx-auto" />
          <h3 className="text-lg font-bold">Your Watchlist is Empty</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Browse the catalog and click the bookmark icon on any movie or show to save it here for later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {watchlist.map((title) => (
            <div
              key={title.id}
              className="group relative bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              {/* Poster Image */}
              <div className="aspect-[2/3] bg-muted relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba"
                  alt={title.title}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                />
                <button
                  onClick={() => removeFromWatchlist(title.id)}
                  className="absolute top-2 right-2 bg-black/80 hover:bg-red-600 text-white p-1.5 rounded-md transition-colors"
                  title="Remove from Watchlist"
                >
                  <BookmarkX className="h-4 w-4" />
                </button>
              </div>

              {/* Card Details */}
              <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                <div>
                  <h3 className="font-bold text-lg leading-snug line-clamp-1">{title.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                    {title.synopsis}
                  </p>
                </div>

                <div className="pt-3 border-t space-y-2">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold block">
                    Watch Legally On:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {title.providers?.map((p) => (
                      <a
                        key={p.id}
                        href={p.source_url || p.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary text-xs px-2.5 py-1 rounded-md font-medium transition-colors"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        {p.name}
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}