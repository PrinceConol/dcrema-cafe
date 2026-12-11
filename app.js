// Entry point: checks config, connects live data, starts the UI.
import { firebaseConfig, BRAND } from './config.js';
import { S, ui, $ } from './state.js';
import { draw, redraw } from './views.js';

document.title = BRAND.name;
$('#brand').textContent = BRAND.name;

draw();

const missing = !firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith('PASTE');
if (missing) {
  $('#v').innerHTML = '<div class="banner">Add your Firebase keys to config.js to go live. Steps are in SETUP.md.</div>';
} else {
try {
  const data = await import('./data.js');
  const { bindEvents } = await import('./events.js');
  const fail = e => {
    console.error(e);
    S.err = e.code === 'permission-denied' ? 'Not allowed. Check the Firestore rules and staff email.' : (e.code || e.message);
    draw();
  };

  data.watchMenu(m => { S.menu = m; redraw(); }, fail);
  data.watchBanner(b => { S.banner = b; redraw(); }, fail);

  let stopOrders = null;
  data.onUser(u => {
    stopOrders && stopOrders(); stopOrders = null;
    S.orders = []; S.mine = [];
    if (!u) { data.signInGuest().catch(fail); return; }
    ui.uid = u.uid; ui.staff = !u.isAnonymous;
    stopOrders = ui.staff
      ? data.watchTodayOrders(o => { S.orders = o; redraw(); }, fail)
      : data.watchMyOrders(u.uid, o => { S.mine = o; redraw(); }, fail);
    draw();
  });

  bindEvents(data, fail);
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
} catch (e) {
  console.error(e);
  S.err = 'Could not start the app: ' + (e.message || e);
  draw();
}
}
