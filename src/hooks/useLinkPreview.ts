import { useEffect, useState } from 'react';
import { fetchLinkPreview, LinkPreview } from '../utils/linkPreview';

/** Vista previa (imagen, título, descripción) de un enlace; `undefined` mientras carga. */
export function useLinkPreview(url: string | undefined): LinkPreview | undefined {
  const [state, setState] = useState<{ url: string; preview: LinkPreview }>();

  useEffect(() => {
    if (!url) return;
    let alive = true;
    fetchLinkPreview(url).then((preview) => alive && setState({ url, preview }));
    return () => { alive = false; };
  }, [url]);

  // Si el enlace cambió, no se muestra la vista previa del anterior.
  return state && state.url === url ? state.preview : undefined;
}
