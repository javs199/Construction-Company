import React from 'react';
import { Route, Routes, BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import { LanguageProvider } from './i18n/LanguageContext';

// Banco de pruebas del carrusel: solo existe en desarrollo, no entra en el build.
const CarouselLab = import.meta.env.DEV ? React.lazy(() => import('./pages/CarouselLab')) : null;

// Rutas compartidas por el navegador (BrowserRouter) y el prerenderizado (StaticRouter).
export function AppRoutes() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="cc-theme">
      <LanguageProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/es" element={<HomePage />} />
          {CarouselLab && <Route path="/lab/carrusel" element={<React.Suspense fallback={null}><CarouselLab /></React.Suspense>} />}
        </Routes>
      </LanguageProvider>
    </ThemeProvider>
  );
}

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <AppRoutes />
    </Router>
  );
}

export default App;
