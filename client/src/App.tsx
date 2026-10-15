import { useEffect, useState, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from '@/components/ui/layout/NavBar';
import { CatalogFilters } from '@/components/ui/catalog/CatalogFilters';
import { WatchlistProvider, useWatchlist, Title } from '@/components/ui/context/WatchListContext';
import { WatchlistPage } from '@/pages/WatchListPage';
import { Play, ExternalLink, Bookmark, BookmarkCheck, Film } from 'lucide-react';

function CatalogGrid() {
  const [titles, setTitles] = useState<Title[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');
  const [selectedType, setSelectedType] = useState('');

  useEffect(() => {
    fetch('/api/titles')
      .then((res) => res.json())
      .then((data) => {
        setTitles(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load titles:', err);
        setLoading(false);
      });
  }, []);

  const allProviders = useMemo(() => {
    const providerMap = new Map<string, { id: string; name: string }>();
    titles.forEach((t) => {
      t.providers?.forEach((p) => {
        if (!providerMap.has(p.name)) {
          providerMap.set(p.name, { id: p.id, name: p.name });
        }
      });
    });
    return Array.from(providerMap.values());
  }, [titles]);

  const filteredTitles = useMemo(() => {
    return titles.filter((title) => {
      const matchesSearch =
        searchQuery === '' ||
        title.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        title.synopsis?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = selectedType === '' || title.type === selectedType;
      const matchesProvider =
        selectedProvider === '' || title.providers?.some((p) => p.name === selectedProvider);

      return matchesSearch && matchesType && matchesProvider;
    });
  }, [titles, searchQuery, selectedType, selectedProvider]);

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="space-y-3 max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight">
          Discover Where to Stream Movies & TV in Nigeria
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Verify legal availability across Netflix Nigeria, Prime Video, and local platforms instantly.
        </p>
      </div>

      {/* Catalog Filters */}
      <CatalogFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedProvider={selectedProvider}
        setSelectedProvider={setSelectedProvider}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        providers={allProviders}
      />

      {/* Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">
            {selectedProvider || selectedType || searchQuery ? 'Filtered Results' : 'Trending Catalog'}
          </h2>
          <span className="text-xs text-muted-foreground">
            Showing {filteredTitles.length} of {titles.length} titles
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-muted/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredTitles.length === 0 ? (
          <div className="text-center py-16 bg-card border rounded-xl space-y-3">
            <Film className="h-10 w-10 text-muted-foreground mx-auto" />
            <p className="text-muted-foreground font-medium">No titles match your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredTitles.map((title) => {
              const bookmarked = isInWatchlist(title.id);
              return (
                <div
                  key={title.id}
                  className="group relative bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="aspect-[2/3] bg-muted relative overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba"
                      alt={title.title}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 right-2 flex gap-1.5 items-center">
                      <span className="bg-black/75 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded font-semibold uppercase">
                        {title.type}
                      </span>
                      {/* Bookmark Toggle Button */}
                      <button
                        onClick={() =>
                          bookmarked ? removeFromWatchlist(title.id) : addToWatchlist(title)
                        }
                        className={`p-1.5 rounded-md transition-colors ${
                          bookmarked
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-black/60 hover:bg-black/80 text-white'
                        }`}
                        title={bookmarked ? 'Remove from Watchlist' : 'Add to Watchlist'}
                      >
                        {bookmarked ? (
                          <BookmarkCheck className="h-4 w-4" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function App() {
  return (
    <WatchlistProvider>
      <Router>
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
          <Navbar />
          <main className="flex-1 container mx-auto px-4 py-8 md:px-6">
            <Routes>
              <Route path="/" element={<CatalogGrid />} />
              <Route path="/watchlist" element={<WatchlistPage />} />
            </Routes>
          </main>
        </div>
      </Router>
    </WatchlistProvider>
  );
}

export default App;