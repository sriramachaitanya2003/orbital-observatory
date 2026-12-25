import { useEffect, useState, type RefObject } from 'react';

/**
 * Keeps only nearby pages' WebGL canvases mounted so the site stays silky 60fps
 * and never hits browser WebGL context limits.
 */
export function useNearViewport(ref: RefObject<HTMLElement | null>, rootMargin = '480px 0px') {
  const [near, setNear] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setNear(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  return near;
}
