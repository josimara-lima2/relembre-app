import { useEffect, useRef } from 'react';
import respiracao from './../assets/images/respiracao.png';
import alongamento from './../assets/images/alongamento.png';
import pausa from './../assets/images/pausa.png';
import postura from './../assets/images/postura.png';
import desconectar from './../assets/images/andando.png';
import alimentacao from './../assets/images/salada.png';
import agua from './../assets/images/agua.png';
import { fetchRandomHabitTip, fetchWaterGoal } from '../lib/relembreApi';

export default function useAlertScheduler(userId) {
  const timeoutRef = useRef(null);
  const meta = useRef(2000);

  useEffect(() => {
    let active = true;
    const imagesHabitos = {
      pausa, alongamento, respiracao, postura, desconectar, alimentacao, agua
    };

    async function disparaNotificacao() {
      if (Notification.permission !== 'granted') return;

      try {
        const habit = await fetchRandomHabitTip();
        if (!active || !habit) return;

        const corpo = habit.habit_key.startsWith('agua')
          ? `${habit.body}! Sua Meta é: ${meta.current || '2000'} ml`
          : habit.body;
        const keyPrefix = habit.habit_key.split('_')[0];
        const iconImg = imagesHabitos[keyPrefix] || imagesHabitos[habit.habit_key];

        new Notification(habit.title, {
          body: corpo,
          icon: iconImg,
          tag: habit.habit_key,
          silent: false,
          renotify: true,
        });
      } catch (error) {
        console.error('Erro ao buscar alerta:', error);
      }
    }

    function scheduleNotification() {
      timeoutRef.current = window.setTimeout(async () => {
        await disparaNotificacao();
        if (active) scheduleNotification();
      }, 30000);
    }

    async function initialize() {
      if (!('Notification' in window)) return;

      try {
        const goal = await fetchWaterGoal(userId);
        if (goal) meta.current = goal;
      } catch (error) {
        console.error('Erro ao buscar meta de água para notificações:', error);
      }

      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }
      if (active && Notification.permission === 'granted') {
        scheduleNotification();
      }
    }

    initialize().catch((error) => {
      console.error('Erro ao inicializar notificações:', error);
    });

    return () => {
      active = false;
      window.clearTimeout(timeoutRef.current);
    };
  }, [userId]);
}