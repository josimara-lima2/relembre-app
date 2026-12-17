import { supabase } from './supabase';

export async function fetchWaterGoal(userId) {
  const { data, error } = await supabase
    .from('water_goals')
    .select('goal_ml')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data?.goal_ml ?? null;
}

export async function saveWaterGoal(userId, goalMl) {
  const { data, error } = await supabase
    .from('water_goals')
    .upsert(
      { user_id: userId, goal_ml: goalMl, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' }
    )
    .select('goal_ml')
    .single();

  if (error) throw error;
  return data.goal_ml;
}

export async function fetchHabitTips(habitKey) {
  const { data, error } = await supabase
    .from('habit_tips')
    .select('id, body')
    .eq('habit_key', habitKey)
    .order('id');

  if (error) throw error;
  return data ?? [];
}

export async function fetchRandomHabitTip() {
  const { data, error } = await supabase
    .from('habit_tips')
    .select('id, habit_key, title, body');

  if (error) throw error;
  if (!data?.length) return null;

  return data[Math.floor(Math.random() * data.length)];
}
