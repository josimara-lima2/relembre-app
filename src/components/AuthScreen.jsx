import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AuthScreen() {
  const [mode, setMode] = useState('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      if (mode === 'recovery') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setSuccessMessage('Enviamos um link de recuperação para seu e-mail.');
        return;
      }

      if (mode === 'signIn') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;

      if (!data.session) {
        setAwaitingConfirmation(true);
        setSuccessMessage('Cadastro realizado. Confira seu e-mail para confirmar a conta.');
      }
    } catch (error) {
      setErrorMessage(error.message || 'Não foi possível concluir a autenticação.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setErrorMessage('');
    setSuccessMessage('');
    setAwaitingConfirmation(false);
  }

  async function resendConfirmation() {
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      setSuccessMessage('Enviamos um novo link de confirmação para seu e-mail.');
    } catch (error) {
      setErrorMessage(error.message || 'Não foi possível reenviar o e-mail de confirmação.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow">
        <h1 className="mb-2 text-3xl font-bold text-indigo-700">ReLembre</h1>
        <p className="mb-6 text-gray-600">
          {mode === 'signIn'
            ? 'Entre na sua conta'
            : mode === 'signUp'
              ? 'Crie sua conta'
              : 'Recupere o acesso à sua conta'}
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-gray-700">
            E-mail
            <input
              autoComplete="email"
              className="mt-1 w-full rounded border border-gray-300 p-3"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>

          {mode !== 'recovery' && (
            <label className="block text-sm font-medium text-gray-700">
              Senha
              <input
                autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
                className="mt-1 w-full rounded border border-gray-300 p-3"
                minLength={6}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
          )}

          {errorMessage && <p role="alert" className="text-sm text-red-700">{errorMessage}</p>}
          {successMessage && <p role="status" className="text-sm text-green-700">{successMessage}</p>}
          {awaitingConfirmation && (
            <button
              className="w-full text-sm text-indigo-700 underline disabled:opacity-60"
              disabled={isSubmitting}
              onClick={resendConfirmation}
              type="button"
            >
              Reenviar e-mail de confirmação
            </button>
          )}

          <button
            className="w-full rounded bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting
              ? 'Aguarde...'
              : mode === 'signIn'
                ? 'Entrar'
                : mode === 'signUp'
                  ? 'Criar conta'
                  : 'Enviar link de recuperação'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          {mode === 'recovery'
            ? 'Lembrou sua senha?'
            : mode === 'signIn'
              ? 'Ainda não tem conta?'
              : 'Já tem uma conta?'}{' '}
          <button
            className="font-semibold text-indigo-700 underline"
            onClick={() => changeMode(mode === 'signIn' ? 'signUp' : 'signIn')}
            type="button"
          >
            {mode === 'signIn' ? 'Cadastre-se' : 'Entrar'}
          </button>
        </p>
        {mode === 'signIn' && (
          <button
            className="mt-3 block w-full text-center text-sm text-indigo-700 underline"
            onClick={() => changeMode('recovery')}
            type="button"
          >
            Esqueci minha senha
          </button>
        )}
      </section>
    </main>
  );
}

export function PasswordRecoveryScreen({ onComplete }) {
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      onComplete();
    } catch (error) {
      setErrorMessage(error.message || 'Não foi possível atualizar a senha.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow" onSubmit={handleSubmit}>
        <h1 className="text-2xl font-bold text-indigo-700">Defina uma nova senha</h1>
        <label className="block text-sm font-medium text-gray-700">
          Nova senha
          <input
            autoComplete="new-password"
            className="mt-1 w-full rounded border border-gray-300 p-3"
            minLength={6}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>
        {errorMessage && <p role="alert" className="text-sm text-red-700">{errorMessage}</p>}
        <button
          className="w-full rounded bg-indigo-600 px-4 py-3 font-semibold text-white disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Aguarde...' : 'Atualizar senha'}
        </button>
      </form>
    </main>
  );
}
