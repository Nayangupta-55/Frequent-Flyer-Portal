// Simulated async backend (localStorage) so loading states can be exercised on "slow 3G".
const KEY = 'ff-portal-members';
export const LATENCY = 500;

const seed = [
  { id: 'm1', name: 'Aarav Mehta', email: 'aarav.mehta@example.com', points: 62400 },
  { id: 'm2', name: 'Priya Nair', email: 'priya.nair@example.com', points: 28150 },
  { id: 'm3', name: 'Rohan Kapoor', email: 'rohan.kapoor@example.com', points: 11900 },
  { id: 'm4', name: 'Sara Williams', email: 'sara.williams@example.com', points: 3200 },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : seed;
  } catch {
    return seed;
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    throw new Error('Storage unavailable');
  }
}

export async function fetchMembers() {
  await wait(LATENCY);
  return read();
}

export async function saveMember(member) {
  await wait(LATENCY);
  const list = read();
  const saved = { ...member, id: member.id ?? `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
  write(member.id ? list.map((m) => (m.id === saved.id ? saved : m)) : [saved, ...list]);
  return saved;
}

export async function removeMember(id) {
  await wait(LATENCY);
  write(read().filter((m) => m.id !== id));
}
