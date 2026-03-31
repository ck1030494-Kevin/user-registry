// lib/store.ts
// In-memory store (resets on server restart)
// For production, replace with a real database (e.g. SQLite, PostgreSQL, Supabase)

export interface UserRecord {
  id: string;
  name: string;
  birthdate: string; // ISO format: YYYY-MM-DD
  createdAt: string;
}

// Global store persisted across requests in the same server session
declare global {
  // eslint-disable-next-line no-var
  var __userStore: UserRecord[] | undefined;
}

function getStore(): UserRecord[] {
  if (!global.__userStore) {
    global.__userStore = [];
  }
  return global.__userStore;
}

export function getAllUsers(): UserRecord[] {
  return [...getStore()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function addUser(name: string, birthdate: string): UserRecord {
  const record: UserRecord = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: name.trim(),
    birthdate,
    createdAt: new Date().toISOString(),
  };
  getStore().push(record);
  return record;
}

export function deleteUser(id: string): boolean {
  const store = getStore();
  const idx = store.findIndex((u) => u.id === id);
  if (idx === -1) return false;
  store.splice(idx, 1);
  return true;
}

export function calculateAge(birthdate: string): number {
  const birth = new Date(birthdate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}
