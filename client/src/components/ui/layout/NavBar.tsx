import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Film, 
  Tv, 
  Bookmark, 
  Menu, 
  X, 
  Search 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Browse Catalog', path: '/catalog', icon: Film },
    { name: 'Providers', path: '/providers', icon: Tv },
    { name: 'Watchlist', path: '/watchlist', icon: Bookmark },
  ];

  const handleQuickSearch = () => {
    const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
    
    if (searchInput) {
      searchInput.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // If we are on a different page (like Providers or Watchlist), navigate home first
      navigate('/');
      setTimeout(() => {
        const input = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
        if (input) {
          input.focus();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 100);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        
        {/* Brand Logo & Title */}
        <Link to="/" className="flex min-h-[44px] items-center gap-3">
          <img 
            src="/logo.png" 
            alt="Fra Nation" 
            className="h-8 w-8 object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
          <span className="font-extrabold text-xl tracking-tight">Fra Nation</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = 
              link.path === '/' 
                ? location.pathname === '/' 
                : location.pathname.startsWith(link.path);

            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                  isActive
                    ? 'text-foreground font-semibold bg-muted'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleQuickSearch}
            className="hidden min-h-[44px] gap-1.5 rounded-full px-4 text-xs font-medium sm:inline-flex"
          >
            <Search className="h-3.5 w-3.5" /> Quick Search
          </Button>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div id="mobile-navigation" className="fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-y-contain border-b bg-background/98 backdrop-blur-lg shadow-xl animate-in slide-in-from-top duration-200 md:hidden">
          <div className="container mx-auto space-y-2 px-4 py-6">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = 
                link.path === '/' 
                  ? location.pathname === '/' 
                  : location.pathname.startsWith(link.path);

              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex min-h-[44px] items-center gap-3.5 rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            <div className="pt-4 mt-2 border-t">
              <Button
                variant="outline"
                className="min-h-[44px] w-full justify-center gap-2 rounded-lg py-5 text-sm"
                onClick={() => {
                  setIsOpen(false);
                  handleQuickSearch();
                }}
              >
                <Search className="h-4 w-4" /> Quick Search
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}