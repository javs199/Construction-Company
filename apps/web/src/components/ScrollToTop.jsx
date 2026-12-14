import { useLocation } from 'react-router-dom';
import { useLayoutEffect } from 'react';

// Al cambiar de idioma (state.keepScroll) se conserva la posición: es la misma
// página en otra URL, como cuando el idioma cambiaba sin navegar.
const ScrollToTop = () => {
    const { pathname, hash, state } = useLocation();
    const keepScroll = Boolean(state?.keepScroll);

    useLayoutEffect(() => {
        if (keepScroll) return;

        if (hash) {
            const target = document.getElementById(hash.slice(1));

            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
            }
        }

        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [pathname, hash, keepScroll]);

    return null;
}

export default ScrollToTop;

export { ScrollToTop };
