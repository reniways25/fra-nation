import { useEffect, useState, useMemo } from 'react';
import { Title } from '@/components/ui/context/WatchListContext';
import { Tv, ExternalLink, Film, } from 'lucide-react';
import { apiUrl } from '@/lib/api';

interface ProviderStats {
  id: string;
  name: string;
  official_url?: string;
  count: number;
  titles: Title[];
}

export function ProvidersPage() {
  const [titles, setTitles] = useState<Title[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProviderName, setSelectedProviderName] = useState<string | null>(null);

  useEffect(() => {
    fetch(apiUrl('/api/titles'))
      .then((res) => res.json())
      .then((data) => {
        setTitles(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load titles for providers page:', err);
        setLoading(false);
      });
  }, []);

  // Group titles by provider
  const providersStats = useMemo(() => {
    const map = new Map<string, ProviderStats>();

    titles.forEach((t) => {
      t.providers?.forEach((p) => {
        if (!map.has(p.name)) {
          map.set(p.name, {
            id: p.id,
            name: p.name,
            official_url: p.official_url,
            count: 0,
            titles: [],
          });
        }
        const stat = map.get(p.name)!;
        stat.count += 1;
        stat.titles.push(t);
      });
    });

    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [titles]);

  const activeProvider = useMemo(() => {
    if (!selectedProviderName) return null;
    return providersStats.find((p) => p.name === selectedProviderName) || null;
  }, [selectedProviderName, providersStats]);

  return (
    <div className="space-y-8 pt-6">
      {/* Page Header */}
      <div className="space-y-3 max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight">
          Streaming Providers in Nigeria
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Browse licensed platforms and explore catalog availability across local and international services.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-card border rounded-xl animate-pulse p-6 space-y-3" />
          ))}
        </div>
      ) : providersStats.length === 0 ? (
        <div className="text-center py-16 bg-card border rounded-xl space-y-3">
          <Tv className="h-10 w-10 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground font-medium">No streaming provider data found.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Provider Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {providersStats.map((provider) => {
              const isSelected = selectedProviderName === provider.name;
              return (
                <div
                  key={provider.id || provider.name}
                  onClick={() =>
                    setSelectedProviderName(isSelected ? null : provider.name)
                  }
                  className={`group cursor-pointer bg-card border rounded-xl p-6 transition-all shadow-sm hover:shadow-md flex flex-col justify-between space-y-4 ${
                    isSelected ? 'ring-2 ring-primary border-primary' : 'hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Tv className="h-5 w-5 text-primary" />
                        <h3 className="font-bold text-lg leading-none">{provider.name}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground pt-1">
                        {provider.count} {provider.count === 1 ? 'Title' : 'Titles'} available
                      </p>
                    </div>

                    {provider.official_url && (
                      <a
                        href={provider.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Visit official website"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 text-xs font-semibold text-primary">
                    <span>{isSelected ? 'Viewing Catalog' : 'View Catalog'}</span>
                    <span>→</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Provider Catalog Section */}
          {activeProvider && (
            <div className="space-y-6 pt-4 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Available on {activeProvider.name}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Showing all {activeProvider.count} titles available on this service.
                  </p>
                </div>
                <button
                  onClick={() => setSelectedProviderName(null)}
                  className="text-xs text-muted-foreground hover:text-foreground underline"
                >
                  Clear filter
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {activeProvider.titles.map((title) => {
                  const displayTitle = title.title || (title as any).name || 'Untitled';
                  const rawPoster = (title as any).poster_url || (title as any).poster_path;
                  const posterImage =
                    rawPoster && rawPoster.startsWith('http') ? rawPoster : null;

                  return (
                    <div
                      key={title.id}
                      className="bg-card border rounded-xl overflow-hidden shadow-sm flex flex-col"
                    >
                      <div className="aspect-2/3 bg-muted relative overflow-hidden flex items-center justify-center">
                        {posterImage ? (
                          <img
                            src={posterImage}
                            alt={displayTitle}
                            className="object-cover w-full h-full"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-linear-to-br from-zinc-900 to-black p-6 flex flex-col justify-between text-center">
                            <Film className="h-10 w-10 text-muted-foreground mx-auto opacity-40 mt-8" />
                            <span className="font-bold text-white text-sm line-clamp-3 mb-8">
                              {displayTitle}
                            </span>
                          </div>
                        )}
                        <span className="absolute top-3 right-3 bg-black/80 text-white text-[10px] px-2 py-1 rounded font-semibold uppercase">
                          {title.type}
                        </span>
                      </div>
                      <div className="p-4 flex flex-col justify-between flex-1">
                        <div>
                          <h4 className="font-bold text-base line-clamp-1">{displayTitle}</h4>
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                            {title.synopsis || 'No synopsis available.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}