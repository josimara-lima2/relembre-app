import { useEffect, useRef, useState } from 'react';

const SESSION_STORAGE_PREFIX = 'relembre-focus-session:';
const sessionReminders = [
  {
    title: 'Hora de se movimentar',
    body: 'Levante-se e caminhe um pouco antes de começar outro bloco.',
  },
  {
    title: 'Lembrete de hidratação',
    body: 'Faça uma pausa para beber água.',
  },
  {
    title: 'Descanse os olhos',
    body: 'Olhe para longe da tela por alguns instantes.',
  },
  {
    title: 'Confira sua postura',
    body: 'Relaxe os ombros e ajuste sua posição antes de continuar.',
  },
];

function readStoredSession(storageKey) {
  try {
    const storedSession = window.localStorage.getItem(storageKey);
    if (!storedSession) return { session: null, error: '' };

    const session = JSON.parse(storedSession);
    if (
      typeof session?.id === 'string'
      && Number.isFinite(session.endsAt)
      && Number.isSafeInteger(session.durationMinutes)
      && session.durationMinutes > 0
    ) {
      return { session, error: '' };
    }

    return { session: null, error: 'A sessão salva estava inválida e foi descartada.' };
  } catch (error) {
    console.error('Não foi possível restaurar a sessão salva:', error);
    return { session: null, error: 'Não foi possível restaurar a sessão salva.' };
  }
}

function getNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export default function useFocusSession(userId) {
  const storageKey = `${SESSION_STORAGE_PREFIX}${userId}`;
  const [initialSession] = useState(() => readStoredSession(storageKey));
  const [session, setSession] = useState(initialSession.session);
  const [remainingMs, setRemainingMs] = useState(() => (
    initialSession.session
      ? Math.max(0, initialSession.session.endsAt - Date.now())
      : 0
  ));
  const [notificationPermission, setNotificationPermission] = useState(getNotificationPermission);
  const [completionMessage, setCompletionMessage] = useState(null);
  const [error, setError] = useState(initialSession.error);
  const completedSessionIdRef = useRef(null);

  useEffect(() => {
    try {
      if (session) {
        window.localStorage.setItem(storageKey, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(storageKey);
      }
      setError((currentError) => (
        currentError === 'Não foi possível salvar a sessão neste navegador.' ? '' : currentError
      ));
    } catch (storageError) {
      console.error('Não foi possível salvar a sessão:', storageError);
      setError('Não foi possível salvar a sessão neste navegador.');
    }
  }, [session, storageKey]);

  useEffect(() => {
    if (!session) {
      setRemainingMs(0);
      return undefined;
    }

    let completed = false;
    const updateCountdown = () => {
      const timeLeft = Math.max(0, session.endsAt - Date.now());
      setRemainingMs(timeLeft);

      if (timeLeft > 0 || completed || completedSessionIdRef.current === session.id) return;

      completed = true;
      completedSessionIdRef.current = session.id;
      const reminder = sessionReminders[Math.floor(Math.random() * sessionReminders.length)];
      setSession(null);
      setCompletionMessage(reminder);

      if (getNotificationPermission() === 'granted') {
        try {
          new Notification(reminder.title, { body: reminder.body });
        } catch (notificationError) {
          console.error('Não foi possível mostrar a notificação da sessão:', notificationError);
          setError('A sessão terminou, mas o navegador não conseguiu mostrar a notificação.');
        }
      }
    };

    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(intervalId);
  }, [session]);

  async function startSession(durationMinutes) {
    if (!Number.isSafeInteger(durationMinutes) || durationMinutes < 1) {
      setError('Informe uma duração válida em minutos.');
      return;
    }

    setError('');
    setCompletionMessage(null);

    if ('Notification' in window && Notification.permission === 'default') {
      try {
        const permission = await Notification.requestPermission();
        setNotificationPermission(permission);
      } catch (notificationError) {
        console.error('Não foi possível solicitar permissão para notificações:', notificationError);
        setError('A sessão começará, mas não foi possível solicitar permissão para notificações.');
        setNotificationPermission(getNotificationPermission());
      }
    }

    const startedAt = Date.now();
    setSession({
      id: `${startedAt}-${Math.random().toString(36).slice(2)}`,
      durationMinutes,
      endsAt: startedAt + durationMinutes * 60 * 1000,
    });
  }

  function stopSession() {
    setSession(null);
    setRemainingMs(0);
    setCompletionMessage(null);
  }

  function dismissCompletion() {
    setCompletionMessage(null);
  }

  return {
    session,
    remainingMs,
    notificationPermission,
    completionMessage,
    error,
    startSession,
    stopSession,
    dismissCompletion,
  };
}
