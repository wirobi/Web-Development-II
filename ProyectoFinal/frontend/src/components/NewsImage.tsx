import { useState } from 'react';

// Las imágenes de Wikimedia siguen el patrón /<ancho>px-<archivo>, lo que permite pedir versiones de distinto tamaño.
const THUMB = /\/(\d+)px-([^/]+)$/;
const WIDTHS = [330, 500, 960];

const srcSetOf = (src: string) => {
  if (!THUMB.test(src)) return undefined;
  return WIDTHS.map((w) => `${src.replace(THUMB, `/${w}px-$2`)} ${w}w`).join(', ');
};

interface Props {
  src: string | null;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fit?: 'cover' | 'contain';
}

export function NewsImage({ src, className = '', priority = false, sizes = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw', fit = 'cover' }: Props) {
  const [failed, setFailed] = useState(false);
  const [portrait, setPortrait] = useState(false);
  if (!src || failed) {
    return <div aria-hidden="true" className={`bg-linear-to-br from-hero-from to-hero-tile ${className}`} />;
  }
  const srcSet = srcSetOf(src);
  if (fit === 'contain') {
    const full = src.replace(THUMB, '/960px-$2');
    return (
      <div className={`relative overflow-hidden bg-hero-from ${className}`}>
        <img src={src.replace(THUMB, '/330px-$2')} alt="" aria-hidden="true" decoding="async" className="absolute inset-0 size-full scale-110 object-cover opacity-70 blur-2xl" />
        <img
          src={full}
          alt=""
          width={960}
          height={640}
          decoding="async"
          fetchPriority="high"
          onError={() => setFailed(true)}
          className="relative size-full object-contain"
        />
      </div>
    );
  }
  return (
    <img
      src={srcSet ? src.replace(THUMB, '/500px-$2') : src}
      {...(srcSet && { srcSet, sizes })}
      alt=""
      width={640}
      height={352}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority && { fetchPriority: 'high' as const })}
      // Las fotos verticales se encuadran más arriba para no cortar los rostros.
      onLoad={(e) => setPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth)}
      onError={() => setFailed(true)}
      className={`object-cover ${portrait ? 'object-[50%_32%]' : ''} ${className}`}
    />
  );
}
