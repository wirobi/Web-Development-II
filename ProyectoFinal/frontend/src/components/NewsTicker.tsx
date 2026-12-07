import { useState } from 'react';
import type { News } from '../types';
import { MARQUEE_SPEED, useMarqueeDuration } from '../hooks/useMarqueeDuration';

const WIDE = /\/\d+px-([^/]+)$/;
const MAX_COVERS = 8;

// Pide primero la versión de 1280px y, si no existe, usa la URL original.
function Cover({ url }: { url: string }) {
  const [hd, setHd] = useState(true);
  const [portrait, setPortrait] = useState(false);
  return (
    <img
      src={hd ? url.replace(WIDE, '/1280px-$1') : url}
      alt=""
      loading="lazy"
      decoding="async"
      onLoad={(e) => setPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth)}
      onError={(e) => (hd ? setHd(false) : (e.currentTarget.style.visibility = 'hidden'))}
      className={`h-full w-64 shrink-0 sm:w-[26rem] rounded-lg object-cover ${portrait ? 'object-[50%_28%]' : 'object-[50%_35%]'}`}
    />
  );
}

export function NewsTicker({ news }: { news: News[] | null }) {
  // Un tope de portadas mantiene la pista animada por debajo del tamaño máximo de textura de la GPU móvil.
  const covers = (news ?? []).filter((n) => n.imageUrl).slice(0, MAX_COVERS);
  const trackRef = useMarqueeDuration<HTMLDivElement>(MARQUEE_SPEED.covers, [covers.length]);
  if (covers.length === 0) return null;

  // La lista se duplica para que la animación en bucle no muestre saltos.
  const track = [...covers, ...covers];
  return (
    <div aria-hidden="true" className="pointer-events-none relative -mx-5 -mt-5 mb-4 flex h-36 overflow-hidden sm:-mx-8 sm:-mt-8 sm:mb-5 sm:h-48 md:absolute md:inset-0 md:m-0 md:h-auto">
      <div ref={trackRef} className="ticker__track flex shrink-0 gap-3">
        {track.map((n, i) => (
          <Cover key={`${n.id}-${i}`} url={n.imageUrl ?? ''} />
        ))}
      </div>
      <div className="absolute inset-0 bg-linear-to-r from-hero-from/30 via-transparent to-hero-from/30 md:from-hero-from/90 md:via-hero-from/55 md:to-hero-from/20" />
    </div>
  );
}
