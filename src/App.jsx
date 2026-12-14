import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import Login from './pages/Login';
import Home from './pages/Home';
import { APP_CONFIG } from './config';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Inyectar variables CSS dinámicas del tema
    const root = document.documentElement;
    const theme = APP_CONFIG.theme;
    root.style.setProperty('--color-bg', theme.bg);
    root.style.setProperty('--color-text', theme.text);
    root.style.setProperty('--color-primary', theme.primary);
    root.style.setProperty('--color-accent', theme.accent);
    root.style.setProperty('--color-light', theme.light);
    root.style.setProperty('--color-button-text', theme.buttonText);

    // Capturar el código de la URL antes de que se pierda en las redirecciones (ej. hacia /login)
    const urlParams = new URLSearchParams(window.location.search);
    const codeFromUrl = urlParams.get('code');
    // Filtrar códigos de OAuth (que suelen tener más de 50 caracteres) para no pisar el código de Lulo
    if (codeFromUrl && codeFromUrl.length < 30) {
      localStorage.setItem('lulo_promo_code', codeFromUrl);
    }

    // Verificar sesión inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Escuchar cambios en el estado de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tenant-bg text-tenant-primary font-bold">
        Cargando...
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={session ? <Home /> : <Navigate to="/login" />} />
        <Route path="/login" element={!session ? <Login /> : <Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;