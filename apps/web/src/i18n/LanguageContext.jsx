import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LANGUAGES, languageFromPath } from '@/config/site';
import translations from './translations';

export const LANGUAGE_STORAGE_KEY = 'cc-language';

const LanguageContext = createContext();

// El idioma sale de la URL (/ en inglés, /es/ en español), así el HTML
// prerenderizado, los rastreadores y los visitantes ven lo mismo. Elegir un
// idioma navega a su URL y guarda la preferencia; un script en index.html la
// aplica al volver a la portada (ver tools/prerender.js).
export function LanguageProvider({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const language = languageFromPath(pathname);

  const setLanguage = useCallback((lang) => {
    if (!LANGUAGES[lang]) return;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // almacenamiento no disponible: el idioma sigue en la URL
    }
    if (lang !== language) navigate(LANGUAGES[lang].path, { state: { keepScroll: true } });
  }, [language, navigate]);

  const value = useMemo(() => {
    const t = (path) => {
      const keys = path.split('.');
      let current = translations[language];
      for (const key of keys) {
        if (current === undefined || current === null) return path;
        current = current[key];
      }
      return current || path;
    };
    return { language, setLanguage, toggleLanguage: () => setLanguage(language === 'en' ? 'es' : 'en'), t };
  }, [language, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
