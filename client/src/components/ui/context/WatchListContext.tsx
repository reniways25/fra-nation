import React, { createContext, useContext, useState, useEffect } from 'react';

interface Provider {
  id: string;
  name: string;
  official_url: string | null;
  source_url: string | null;
  viewing_type: string | null;
}

export interface Title {
  id: string;
  title: string;
  synopsis: string | null;
  type: string;
  release_date: string | null;
  poster_url?: string | null;
  genres?: string[] | null;
  providers: Provider[];
}

interface WatchlistContextType {
  watchlist: Title[];
  addToWatchlist: (title: Title) => void;
  removeFromWatchlist: (id: string) => void;
  isInWatchlist: (id: string) => boolean;
}

const STORAGE_KEY = 'fra_nation_watchlist';

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

function readWatchlistFromStorage(): Title[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const WatchlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [watchlist, setWatchlist] = useState<Title[]>(readWatchlistFromStorage);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
    }
  }, [watchlist]);

  const addToWatchlist = (title: Title) => {
    setWatchlist((prev) => {
      if (prev.some((item) => item.id === title.id)) {
        return prev;
      }

      return [...prev, title];
    });
  };

  const removeFromWatchlist = (id: string) => {
    setWatchlist((prev) => prev.filter((item) => item.id !== id));
  };

  const isInWatchlist = (id: string) => {
    return watchlist.some((item) => item.id === id);
  };

  return (
    <WatchlistContext.Provider value={{ watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist }}>
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
};