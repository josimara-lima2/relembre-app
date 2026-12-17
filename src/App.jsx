import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PageHome from './pages/PageHome';
import PageMetaAgua from './pages/PageMetaAgua';
import Layout from './layout/Layout';
import useFocusSession from './hooks/useFocusSession';
import AuthScreen, { PasswordRecoveryScreen } from './components/AuthScreen';
import { isSupabaseConfigured, supabase } from './lib/supabase';

function AuthenticatedApp({ user }) {
  const focusSession = useFocusSession(user.id);
  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <Layout>
              <PageHome user={user} focusSession={focusSession} />
            </Layout>
          }
        />
        <Route
          path="/meta-agua"
          element={
            <Layout>
              <PageMetaAgua user={user} />
            </Layout>
          }
        />
      </Routes>
    </Router>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    if (!supabase) return undefined;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') setIsPasswordRecovery(true);
      setSessionError('');
      setIsLoading(false);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setSessionError(error.message);
      } else {
        setSession(data.session);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <section className="max-w-xl rounded-2xl bg-white p-8 shadow">
          <h1 className="mb-3 text-2xl font-bold text-indigo-700">Configuração necessária</h1>
          <p>
            Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.local
            e nas variáveis do serviço de hospedagem.
          </p>
        </section>
      </main>
    );
  }

  if (isLoading) {
    return <main className="p-8 text-center">Carregando...</main>;
  }

  if (sessionError) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <p role="alert" className="max-w-xl text-red-700">
          Não foi possível verificar a sessão: {sessionError}
        </p>
      </main>
    );
  }

  if (isPasswordRecovery && session) {
    return <PasswordRecoveryScreen onComplete={() => setIsPasswordRecovery(false)} />;
  }

  return session
    ? <AuthenticatedApp user={session.user} />
    : <AuthScreen />;
}

export default App;
