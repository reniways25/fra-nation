import { useState } from 'react';
import { Film } from 'lucide-react';

interface PosterImageProps {
  src: string | null;
  title: string;
  imageClassName?: string;
}

export function PosterImage({ src, title, imageClassName = '' }: PosterImageProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!src || imageFailed) {
    return (
      <div
        role="img"
        aria-label={`${title} poster unavailable`}
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-zinc-900 to-black p-6 text-center"
      >
        <Film className="h-10 w-10 text-muted-foreground opacity-50" />
        <span className="line-clamp-3 text-sm font-bold text-white">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      loading="lazy"
      decoding="async"
      onError={() => setImageFailed(true)}
      className={`h-full w-full object-cover ${imageClassName}`}
    />
  );
}
