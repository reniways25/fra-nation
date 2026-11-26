export function Footer() {
  return (
    <footer className="border-t bg-card/50 py-8 mt-12 text-xs text-muted-foreground">
      <div className="container mx-auto px-4 md:px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        <div className="space-y-1">
          <p className="font-bold text-foreground text-sm tracking-tight">Fra Nation © {new Date().getFullYear()}</p>
          <p className="text-muted-foreground">Discover legal movie & TV streaming availability across Nigeria.</p>
          <div className="flex items-center justify-center gap-2 pt-2 text-xs sm:justify-start">
            <a href="/privacy" className="inline-flex min-h-[44px] items-center px-2 text-primary hover:underline">Privacy Policy</a>
            <span>•</span>
            <a href="/terms" className="inline-flex min-h-[44px] items-center px-2 text-primary hover:underline">Terms of Service</a>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-muted/50 border px-3.5 py-2 rounded-lg">
          <div className="bg-[#0d253f] text-[#90aea1] text-[10px] font-black tracking-tighter px-2 py-1 rounded select-none">
            TMDB
          </div>
          <p className="max-w-xs text-[11px] leading-tight text-muted-foreground">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
      </div>
    </footer>
  );
}