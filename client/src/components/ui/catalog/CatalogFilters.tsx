import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface CatalogFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedProvider: string;
  setSelectedProvider: (provider: string) => void;
  selectedType: string;
  setSelectedType: (type: string) => void;
  providers: { id: string; name: string }[];
  showResetButton?: boolean;
}

export function CatalogFilters({
  searchQuery,
  setSearchQuery,
  selectedProvider,
  setSelectedProvider,
  selectedType,
  setSelectedType,
  providers,
  showResetButton = true,
}: CatalogFiltersProps) {
  const hasActiveFilters = searchQuery || selectedProvider || selectedType;

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedProvider('');
    setSelectedType('');
  };

  return (
    <div className="min-w-0 space-y-4 bg-card border rounded-xl p-4 md:p-6 shadow-sm">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search Bar */}
        <div className="relative w-full min-w-0 md:w-96">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by movie name, synopsis, genre..."
            aria-label="Search titles"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="min-h-[44px] pl-9 pr-12 bg-background"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Media Type Filter (Movies vs Shows) */}
        <div className="flex w-full min-w-0 max-w-full flex-nowrap items-center gap-2 overflow-x-auto overscroll-x-contain scroll-smooth pb-1 md:w-auto md:overflow-visible md:pb-0">
          <Button
            variant={selectedType === '' ? 'default' : 'outline'}
            size="sm"
            aria-pressed={selectedType === ''}
            className="min-h-[44px] min-w-[44px] shrink-0"
            onClick={() => setSelectedType('')}
          >
            All Types
          </Button>
          <Button
            variant={selectedType === 'MOVIE' ? 'default' : 'outline'}
            size="sm"
            aria-pressed={selectedType === 'MOVIE'}
            className="min-h-[44px] min-w-[44px] shrink-0"
            onClick={() => setSelectedType('MOVIE')}
          >
            Movies
          </Button>
          <Button
            variant={selectedType === 'SHOW' ? 'default' : 'outline'}
            size="sm"
            aria-pressed={selectedType === 'SHOW'}
            className="min-h-[44px] min-w-[44px] shrink-0"
            onClick={() => setSelectedType('SHOW')}
          >
            TV Shows
          </Button>
        </div>
      </div>

      {/* Streaming Provider Quick Filters */}
      <div className="flex min-w-0 max-w-full flex-nowrap items-center gap-2 overflow-x-auto overscroll-x-contain scroll-smooth whitespace-nowrap border-t pt-3 md:flex-wrap md:overflow-visible">
        <span className="mr-2 flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <SlidersHorizontal className="h-3.5 w-3.5" /> Provider:
        </span>
        <Button
          variant={selectedProvider === '' ? 'secondary' : 'ghost'}
          size="sm"
          aria-pressed={selectedProvider === ''}
          className="min-h-[44px] min-w-[44px] shrink-0 px-3 text-xs"
          onClick={() => setSelectedProvider('')}
        >
          All Platforms
        </Button>
        {providers.map((p) => (
          <Button
            key={p.id}
            variant={selectedProvider === p.name ? 'secondary' : 'ghost'}
            size="sm"
            aria-pressed={selectedProvider === p.name}
            className="min-h-[44px] min-w-[44px] shrink-0 px-3 text-xs"
            onClick={() => setSelectedProvider(p.name)}
          >
            {p.name}
          </Button>
        ))}

        {hasActiveFilters && showResetButton && (
          <Button
            variant="ghost"
            size="sm"
            className="min-h-[44px] min-w-[44px] shrink-0 text-xs text-red-500 hover:text-red-600 md:ml-auto"
            onClick={clearFilters}
          >
            Reset Filters
          </Button>
        )}
      </div>
    </div>
  );
}
