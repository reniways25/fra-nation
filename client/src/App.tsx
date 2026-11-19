import { useEffect, useState, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from '@/components/ui/layout/NavBar';
import { CatalogFilters } from '@/components/ui/catalog/CatalogFilters';
import { WatchlistProvider, useWatchlist, Title } from '@/components/ui/context/WatchListContext';
import { WatchlistPage } from '@/pages/WatchListPage';
import { ProvidersPage } from '@/pages/ProvidersPage';
import { TitleDetailModal } from '@/components/ui/catalog/TitleDetailModal';
import { Play, Bookmark, BookmarkCheck, Film } from 'lucide-react';
import { Footer } from './components/ui/layout/Footer';
import { PrivacyPage, TermsPage } from '@/pages/LegalPages';
import { apiUrl } from '@/lib/api';


function TitleCard({ title, onSelect }: { title: Title; onSelect: (t: Title) => void }) {
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();
  const bookmarked = isInWatchlist(title.id);
  const displayTitle = title.title || (title as any).name || 'Untitled';

  const rawPoster = (title as any).poster_url || (title as any).poster_path;
  const initialPoster =
    rawPoster && rawPoster.startsWith('http') && !rawPoster.includes('photo-1489599849927')
      ? rawPoster
      : null;

  const [imgError, setImgError] = useState(false);
  const posterImage = imgError ? null : initialPoster;

  return (
    <div
      onClick={() => onSelect(title)}
      className="group relative bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col cursor-pointer"
    >
      <div className="aspect-[2/3] bg-muted relative overflow-hidden flex items-center justify-center">
        {posterImage ? (
          <img
            src={posterImage}
            alt={displayTitle}
            onError={() => setImgError(true)}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-800 to-black p-6 flex flex-col justify-between text-center">
            <Film className="h-10 w-10 text-muted-foreground mx-auto opacity-40 mt-8" />
            <span className="font-bold text-white text-sm line-clamp-3 mb-8">{displayTitle}</span>
          </div>
        )}

        <div className="absolute top-3 right-3 z-10 flex gap-1.5 items-center">
          <span className="bg-black/80 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded font-semibold uppercase shadow">
            {title.type}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              bookmarked ? removeFromWatchlist(title.id) : addToWatchlist(title);
            }}
            className={`p-1.5 rounded-md transition-colors shadow ${
              bookmarked
                ? 'bg-primary text-primary-foreground'
                : 'bg-black/70 hover:bg-black/90 text-white'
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
}

function CatalogGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
        <div key={n} className="bg-card border rounded-xl overflow-hidden shadow-sm flex flex-col animate-pulse">
          <div className="aspect-[2/3] bg-muted/70" />
          <div className="p-4 space-y-3">
            <div className="h-5 bg-muted/80 rounded w-3/4" />
            <div className="space-y-1.5">
              <div className="h-3 bg-muted/60 rounded w-full" />
              <div className="h-3 bg-muted/60 rounded w-5/6" />
            </div>
            <div className="pt-3 border-t space-y-2">
              <div className="h-2.5 bg-muted/50 rounded w-1/3" />
              <div className="h-6 bg-muted/60 rounded-md w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CatalogGrid() {
  const [titles, setTitles] = useState<Title[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTitle, setSelectedTitle] = useState<Title | null>(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');
  const [selectedType, setSelectedType] = useState('');
  
  useEffect(() => {
    fetch(apiUrl('/api/titles'))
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
    if (Array.isArray(titles)) {
      titles.forEach((t) => {
        t.providers?.forEach((p) => {
          if (!providerMap.has(p.name)) {
            providerMap.set(p.name, { id: p.id, name: p.name });
          }
        });
      });
    }
    return Array.from(providerMap.values());
  }, [titles]);
const filteredTitles = useMemo(() => {
    if (!Array.isArray(titles)) return [];
    const filtered = titles.filter((title) => {
      const titleName = title.title || (title as any).name || '';
      const matchesSearch =
        searchQuery === '' ||
        titleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        title.synopsis?.toLowerCase().includes(searchQuery.toLowerCase());

      const rawType = (title.type || '').toLowerCase();
      const filterType = (selectedType || '').toLowerCase();

      let matchesType = true;
      if (filterType && filterType !== 'all types' && filterType !== '') {
        if (filterType.includes('movie')) {
          matchesType = rawType === 'movie';
        } else if (filterType.includes('tv') || filterType.includes('show')) {
          matchesType = rawType === 'tv' || rawType === 'tv show' || rawType === 'tv_show';
        } else {
          matchesType = rawType === filterType;
        }
      }

      const matchesProvider =
        selectedProvider === '' ||
        selectedProvider === 'All Platforms' ||
        title.providers?.some((p) => p.name === selectedProvider);

      return matchesSearch && matchesType && matchesProvider;
    });

    // Interleave movies and TV shows so they mix evenly across the grid
    const movies = filtered.filter((t) => (t.type || '').toLowerCase() === 'movie');
    const tvShows = filtered.filter((t) => (t.type || '').toLowerCase() !== 'movie');

    const interleaved: Title[] = [];
    const maxLength = Math.max(movies.length, tvShows.length);
    for (let i = 0; i < maxLength; i++) {
      if (i < movies.length) interleaved.push(movies[i]);
      if (i < tvShows.length) interleaved.push(tvShows[i]);
    }

    return interleaved;
  }, [titles, searchQuery, selectedType, selectedProvider]);

  

  return (
    <div className="space-y-8 pt-6">
      <div className="space-y-3 max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight">
          Discover Where to Stream Movies & TV in Nigeria
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Verify legal availability across Netflix Nigeria, Prime Video, and local platforms instantly.
        </p>
      </div>

      <CatalogFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedProvider={selectedProvider}
        setSelectedProvider={setSelectedProvider}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        providers={allProviders}
      />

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
          <CatalogGridSkeleton />
        ) : filteredTitles.length === 0 ? (
          <div className="text-center py-16 bg-card border rounded-xl space-y-3">
            <Film className="h-10 w-10 text-muted-foreground mx-auto" />
            <p className="text-muted-foreground font-medium">No titles match your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredTitles.map((title) => (
              <TitleCard 
                key={title.id} 
                title={title} 
                onSelect={setSelectedTitle} 
              />
            ))}
          </div>
        )}
      </div>

      <TitleDetailModal
        title={selectedTitle}
        onClose={() => setSelectedTitle(null)}
      />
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
              <Route path="/catalog" element={<CatalogGrid />} />
              <Route path="/providers" element={<ProvidersPage />} />
              <Route path="/watchlist" element={<WatchlistPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </WatchlistProvider>
  );
}

export default App;