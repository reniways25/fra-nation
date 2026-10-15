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
}

export function CatalogFilters({
  searchQuery,
  setSearchQuery,
  selectedProvider,
  setSelectedProvider,
  selectedType,
  setSelectedType,
  providers,
}: CatalogFiltersProps) {
  const hasActiveFilters = searchQuery || selectedProvider || selectedType;

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedProvider('');
    setSelectedType('');
  };

  return (
    <div className="space-y-4 bg-card border rounded-xl p-4 md:p-6 shadow-sm">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search Bar */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by movie name, synopsis, genre..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-background"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Media Type Filter (Movies vs Shows) */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <Button
            variant={selectedType === '' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedType('')}
          >
            All Types
          </Button>
          <Button
            variant={selectedType === 'MOVIE' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedType('MOVIE')}
          >
            Movies
          </Button>
          <Button
            variant={selectedType === 'SHOW' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedType('SHOW')}
          >
            TV Shows
          </Button>
        </div>
      </div>

      {/* Streaming Provider Quick Filters */}
      <div className="flex flex-wrap items-center gap-2 pt-3 border-t">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mr-2">
          <SlidersHorizontal className="h-3.5 w-3.5" /> Provider:
        </span>
        <Button
          variant={selectedProvider === '' ? 'secondary' : 'ghost'}
          size="sm"
          className="text-xs h-7 px-3"
          onClick={() => setSelectedProvider('')}
        >
          All Platforms
        </Button>
        {providers.map((p) => (
          <Button
            key={p.id}
            variant={selectedProvider === p.name ? 'secondary' : 'ghost'}
            size="sm"
            className="text-xs h-7 px-3"
            onClick={() => setSelectedProvider(p.name)}
          >
            {p.name}
          </Button>
        ))}

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7 text-red-500 hover:text-red-600 ml-auto"
            onClick={clearFilters}
          >
            Reset Filters
          </Button>
        )}
      </div>
    </div>
  );
}
