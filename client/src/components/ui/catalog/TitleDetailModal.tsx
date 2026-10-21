import { Title } from '@/components/ui/context/WatchListContext';
import { X, Play, ExternalLink, Bookmark, BookmarkCheck, Calendar, Film } from 'lucide-react';
import { useWatchlist } from '@/components/ui/context/WatchListContext';
import { useState } from 'react';

interface TitleDetailModalProps {
  title: Title | null;
  onClose: () => void;
}

export function TitleDetailModal({ title, onClose }: TitleDetailModalProps) {
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();
  const [imgError, setImgError] = useState(false);

  if (!title) return null;

  const bookmarked = isInWatchlist(title.id);
  const displayTitle = title.title || (title as any).name || 'Untitled';
  const rawPoster = (title as any).poster_url || (title as any).poster_path;
  const posterImage = !imgError && rawPoster && rawPoster.startsWith('http') ? rawPoster : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-card border rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div className="flex items-center gap-2">
            <span className="bg-primary/10 text-primary text-xs px-2.5 py-1 rounded font-semibold uppercase tracking-wider">
              {title.type}
            </span>
            {title.release_date && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {title.release_date}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Poster Thumbnail */}
            <div className="w-full sm:w-1/3 aspect-[2/3] bg-muted relative rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center shadow-md">
              {posterImage ? (
                <img
                  src={posterImage}
                  alt={displayTitle}
                  onError={() => setImgError(true)}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 to-black p-4 flex flex-col justify-between text-center">
                  <Film className="h-8 w-8 text-muted-foreground mx-auto opacity-40 mt-6" />
                  <span className="font-bold text-white text-xs line-clamp-3 mb-6">{displayTitle}</span>
                </div>
              )}
            </div>

            {/* Information & Description */}
            <div className="flex-1 space-y-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">{displayTitle}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                  {title.synopsis || 'No synopsis available for this title.'}
                </p>
              </div>

              {/* Watchlist Bookmark Action */}
              <div className="pt-2">
                <button
                  onClick={() =>
                    bookmarked ? removeFromWatchlist(title.id) : addToWatchlist(title)
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm ${
                    bookmarked
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80 text-foreground'
                  }`}
                >
                  {bookmarked ? (
                    <>
                      <BookmarkCheck className="h-4 w-4" /> In Your Watchlist
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" /> Add to Watchlist
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Streaming Availability Section */}
<div className="pt-4 border-t space-y-3">
  <div className="flex items-center justify-between">
    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
      Available Streaming Providers in Nigeria
    </h3>
    <span className="text-[10px] text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded font-semibold">
      Verified NG Region
    </span>
  </div>

  <div className="flex flex-wrap gap-2.5">
    {title.providers && title.providers.length > 0 ? (
      title.providers.map((p, pIndex) => (
        <a
          key={`${p.id}-${pIndex}`}
          href={p.source_url || p.official_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary text-sm px-3.5 py-2 rounded-lg font-medium transition-colors"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          {p.name}
          <ExternalLink className="h-3.5 w-3.5 opacity-60" />
        </a>
      ))
    ) : (
      <p className="text-xs text-muted-foreground italic">
        No confirmed legal streaming availability found for Nigeria.
      </p>
    )}
  </div>
</div>
        </div>
      </div>
    </div>
  );
}