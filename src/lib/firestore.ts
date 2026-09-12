import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
  Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { Habit, HabitFormData, Completion, UserProfile, DailyTrack } from '../types';
import {
  getMockHabits,
  saveMockHabits,
  getMockCompletions,
  saveMockCompletions,
  getMockProfile,
  saveMockProfile,
  getMockDailyTracks,
  saveMockDailyTracks,
} from './mockStore';

function habitsCollection(userId: string) {
  return collection(db as any, 'users', userId, 'habits');
}

export function subscribeToHabits(
  userId: string,
  callback: (habits: Habit[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    // Return mock habits and listen for local updates
    const handler = () => callback(getMockHabits());
    handler();
    window.addEventListener('habitflow_habits_changed', handler);
    return () => window.removeEventListener('habitflow_habits_changed', handler);
  }

  const q = query(habitsCollection(userId), orderBy('startTime', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const habits: Habit[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Habit[];
      callback(habits);
    },
    onError
  );
}

export async function addHabit(userId: string, data: HabitFormData): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    const habits = getMockHabits();
    const newId = `habit-${Date.now()}`;
    const newHabit: Habit = {
      id: newId,
      ...data,
      createdAt: Timestamp.now(),
    };
    saveMockHabits([...habits, newHabit]);
    return newId;
  }

  const docRef = await addDoc(habitsCollection(userId), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateHabit(userId: string, habitId: string, data: Partial<HabitFormData>) {
  if (!isFirebaseConfigured || !db) {
    const habits = getMockHabits();
    const updated = habits.map((h) => (h.id === habitId ? { ...h, ...data } : h));
    saveMockHabits(updated);
    return;
  }

  const docRef = doc(db, 'users', userId, 'habits', habitId);
  await updateDoc(docRef, data);
}

export async function deleteHabit(userId: string, habitId: string) {
  if (!isFirebaseConfigured || !db) {
    const habits = getMockHabits();
    saveMockHabits(habits.filter((h) => h.id !== habitId));
    return;
  }

  const docRef = doc(db, 'users', userId, 'habits', habitId);
  await deleteDoc(docRef);
}

export async function toggleHabitActive(userId: string, habitId: string, active: boolean) {
  if (!isFirebaseConfigured || !db) {
    const habits = getMockHabits();
    saveMockHabits(habits.map((h) => (h.id === habitId ? { ...h, active } : h)));
    return;
  }

  const docRef = doc(db, 'users', userId, 'habits', habitId);
  await updateDoc(docRef, { active });
}

function completionsCollection(userId: string) {
  return collection(db as any, 'users', userId, 'completions');
}

export function subscribeToCompletionsForDate(
  userId: string,
  date: string,
  callback: (completions: Completion[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const handler = () => {
      const all = getMockCompletions();
      callback(all.filter((c) => c.date === date));
    };
    handler();
    window.addEventListener('habitflow_completions_changed', handler);
    return () => window.removeEventListener('habitflow_completions_changed', handler);
  }

  const q = query(completionsCollection(userId), where('date', '==', date));
  return onSnapshot(
    q,
    (snapshot) => {
      const completions: Completion[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Completion[];
      callback(completions);
    },
    onError
  );
}

export async function getCompletionsForDateRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<Completion[]> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockCompletions();
    return all.filter((c) => c.date >= startDate && c.date <= endDate);
  }

  const q = query(
    completionsCollection(userId),
    where('date', '>=', startDate),
    where('date', '<=', endDate)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Completion[];
}

export async function completeHabit(
  userId: string,
  habitId: string,
  date: string,
  scheduledTime: string,
  deadlineTime: string
): Promise<string> {
  const completedAt = new Date().toISOString();

  if (!isFirebaseConfigured || !db) {
    const all = getMockCompletions();
    const newCompletion: Completion = {
      id: `comp-${Date.now()}`,
      habitId,
      date,
      completed: true,
      completedAt,
      scheduledTime,
      deadlineTime,
    };
    saveMockCompletions([...all, newCompletion]);
    return completedAt;
  }

  await addDoc(completionsCollection(userId), {
    habitId,
    date,
    completed: true,
    completedAt,
    scheduledTime,
    deadlineTime,
  });
  return completedAt;
}

export function subscribeToProfile(
  userId: string,
  callback: (profile: UserProfile | null) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const handler = () => callback(getMockProfile());
    handler();
    window.addEventListener('habitflow_profile_changed', handler);
    return () => window.removeEventListener('habitflow_profile_changed', handler);
  }

  const docRef = doc(db, 'users', userId);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as UserProfile);
      } else {
        callback(null);
      }
    },
    onError
  );
}

export async function updateUserProfile(userId: string, data: Partial<UserProfile>) {
  if (!isFirebaseConfigured || !db) {
    const prof = getMockProfile();
    saveMockProfile({ ...prof, ...data });
    return;
  }

  const docRef = doc(db, 'users', userId);
  await updateDoc(docRef, data);
}

function dailyTracksCollection(userId: string) {
  return collection(db as any, 'users', userId, 'dailyTracks');
}

export function subscribeToDailyTracks(
  userId: string,
  callback: (tracks: DailyTrack[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const handler = () => callback(getMockDailyTracks());
    handler();
    window.addEventListener('habitflow_daily_tracks_changed', handler);
    return () => window.removeEventListener('habitflow_daily_tracks_changed', handler);
  }

  const q = query(dailyTracksCollection(userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const tracks: DailyTrack[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as DailyTrack[];
      callback(tracks);
    },
    onError
  );
}

export async function saveDailyTrack(
  userId: string,
  date: string,
  data: Partial<DailyTrack>
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockDailyTracks();
    const existingIndex = all.findIndex((t) => t.date === date);
    if (existingIndex >= 0) {
      all[existingIndex] = { ...all[existingIndex], ...data };
    } else {
      all.push({ ...data, date } as DailyTrack);
    }
    saveMockDailyTracks(all);
    return;
  }

  const q = query(dailyTracksCollection(userId), where('date', '==', date));
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    const docRef = snapshot.docs[0].ref;
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } else {
    await addDoc(dailyTracksCollection(userId), {
      ...data,
      date,
      updatedAt: serverTimestamp(),
    });
  }
}
