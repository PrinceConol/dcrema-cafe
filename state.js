// Shared state and small helpers. No Firebase code here.
export const S = { menu: [], orders: [], mine: [], banner: '', err: '' };
export const ui = { tab: 'Customer', cart: [], pending: null, uid: null, staff: false };
export const TABS = ['Customer', 'Barista', 'Marketing', 'Owner'];
export const NEXT = { Pending: 'Preparing', Preparing: 'Ready', Ready: 'Done' };
export const $ = s => document.querySelector(s);
export const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const peso = n => '₱' + Number(n).toLocaleString();
export const code = o => o.id.slice(0, 4).toUpperCase();
