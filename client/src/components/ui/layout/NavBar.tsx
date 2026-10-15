import { Link } from 'react-router-dom';
import { Bookmark, Search, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        
        {/* Brand Logo + Text Header */}
        <Link to="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
          <img
            src="/logo.png"
            alt="Fra Nation Icon"
            className="h-8 w-8 object-contain rounded-md"
          />
          <span className="font-extrabold text-xl tracking-tight text-foreground font-sans">
            Fra Nation
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/" className="transition-colors hover:text-foreground/80 text-foreground">
            Home
          </Link>
          <Link to="/#catalog" className="transition-colors hover:text-foreground/80 text-foreground/60">
            Browse Catalog
          </Link>
          <Link to="/#providers" className="transition-colors hover:text-foreground/80 text-foreground/60">
            Providers
          </Link>
          <Link to="/watchlist" className="flex items-center gap-1.5 transition-colors hover:text-foreground/80 text-foreground/60">
            <Bookmark className="h-4 w-4" /> Watchlist
          </Link>
        </nav>

        {/* Right Section Actions */}
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="hidden sm:inline-flex gap-1.5 text-xs">
            <Search className="h-3.5 w-3.5" /> Quick Search
          </Button>

          {/* Mobile Navigation Drawer */}
          <Sheet>
            <SheetTrigger >
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px]">
              <div className="flex flex-col space-y-6 mt-6">
                <Link to="/" className="flex items-center gap-2.5">
                  <img src="/logo.png" alt="Fra Nation Icon" className="h-7 w-7 object-contain rounded-md" />
                  <span className="font-extrabold text-lg tracking-tight">Fra Nation</span>
                </Link>
                <div className="flex flex-col space-y-3 font-medium">
                  <Link to="/" className="text-foreground hover:text-foreground/80">
                    Home
                  </Link>
                  <Link to="/#catalog" className="text-foreground/60 hover:text-foreground">
                    Browse Catalog
                  </Link>
                  <Link to="/#providers" className="text-foreground/60 hover:text-foreground">
                    Providers
                  </Link>
                  <Link to="/watchlist" className="text-foreground/60 hover:text-foreground flex items-center gap-2">
                    <Bookmark className="h-4 w-4" /> Watchlist
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}