import Image from 'next/image';
import clsx from 'clsx';

export function Photo({
  src, alt, className, priority, sizes = '(max-width:768px) 100vw, 50vw',
}: { src?: string | null; alt: string; className?: string; priority?: boolean; sizes?: string }) {
  // Shops and products without an image (e.g. newly registered shops) get a neutral placeholder instead of an empty src.
  if (!src) return <div role="img" aria-label={alt} className={clsx('absolute inset-0 bg-bone', className)} />;
  return (
    <Image
      src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized
      className={clsx('object-cover', className)}
    />
  );
}
