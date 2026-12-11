// Reads and writes: menu, settings, orders, and sign-in. Collections: menu, settings/main, orders.
import { db, auth, collection, doc, onSnapshot, addDoc, updateDoc, setDoc, deleteDoc, writeBatch, query, where,
         onAuthStateChanged, signInAnonymously, signInWithEmailAndPassword, signOut } from './firebase.js';

const list = s => s.docs.map(d => ({ id: d.id, ...d.data() }));

// Live listeners
export const watchMenu = (ok, err) => onSnapshot(collection(db, 'menu'), s => ok(list(s).sort((a, b) => (a.sort || 0) - (b.sort || 0))), err);
export const watchBanner = (ok, err) => onSnapshot(doc(db, 'settings', 'main'), s => ok(s.exists() ? (s.data().banner || '') : ''), err);
export const watchTodayOrders = (ok, err) => {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  return onSnapshot(query(collection(db, 'orders'), where('t0', '>=', d0.getTime())), s => ok(list(s).sort((a, b) => a.t0 - b.t0)), err);
};
export const watchMyOrders = (uid, ok, err) => onSnapshot(query(collection(db, 'orders'), where('uid', '==', uid)), s => ok(list(s).sort((a, b) => b.t0 - a.t0)), err);

// Auth
export const onUser = cb => onAuthStateChanged(auth, cb);
export const signInGuest = () => signInAnonymously(auth);
export const staffLogin = (email, pw) => signInWithEmailAndPassword(auth, email, pw);
export const staffLogout = () => signOut(auth);

// Orders
export const placeOrder = (uid, who, items, total) => addDoc(collection(db, 'orders'), { uid, who, items, total, status: 'Pending', t0: Date.now() });
export const setStatus = (id, status) => updateDoc(doc(db, 'orders', id), { status });

// Menu and promo
export const setOut = (id, out) => updateDoc(doc(db, 'menu', id), { out });
export const setPrice = (id, p) => updateDoc(doc(db, 'menu', id), { p });
export const removeItem = id => deleteDoc(doc(db, 'menu', id));
export const addItem = (n, p, d) => addDoc(collection(db, 'menu'), { n, p, d, out: false, sort: Date.now() });
export const saveBanner = banner => setDoc(doc(db, 'settings', 'main'), { banner }, { merge: true });
export const seedMenu = items => {
  const w = writeBatch(db);
  items.forEach((s, i) => w.set(doc(collection(db, 'menu')), { n: s[0], p: s[1], d: s[2], out: false, sort: i }));
  return w.commit();
};
