import React from 'react';
import { Route, Routes, BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';

// Banco de pruebas del carrusel: solo existe en desarrollo, no entra en el build.
const CarouselLab = import.meta.env.DEV ? React.lazy(() => import('./pages/CarouselLab')) : null;

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="cc-theme">
      <Router basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          {CarouselLab && <Route path="/lab/carrusel" element={<React.Suspense fallback={null}><CarouselLab /></React.Suspense>} />}
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
