// All taps, form submits, and field changes.
import { S, ui, $, NEXT } from './state.js';
import { draw } from './views.js';
import { openItem, openCheckout, addToCart, showSent } from './dialogs.js';

const SAMPLE = [['Espresso', 90, 1], ['Cappuccino', 120, 1], ['Caramel Macchiato', 150, 1], ['Iced Spanish Latte', 140, 1], ['Matcha Latte', 145, 1], ['Butter Croissant', 85, 0], ['Cheesecake Slice', 120, 0]];

export function bindEvents(data, fail) {
  const run = p => p.catch(fail);

  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const D = b.dataset;
    if (D.t) { ui.tab = D.t; S.err = ''; draw(); }
    else if (D.add) openItem(D.add);
    else if (b.id === 'co') openCheckout();
    else if (D.rm !== undefined) { ui.cart.splice(+D.rm, 1); draw(); ui.cart.length ? openCheckout() : $('#dlg').close(); }
    else if (D.close !== undefined) $('#dlg').close();
    else if (b.id === 'place') {
      const who = $('#nm').value.trim() || 'Guest';
      const items = ui.cart.map(c => ({ n: c.n, o: c.o })), total = ui.cart.reduce((a, c) => a + c.p, 0);
      b.disabled = true;
      try {
        const r = await data.placeOrder(ui.uid, who, items, total);
        ui.cart = []; showSent({ code: r.id.slice(0, 4).toUpperCase(), who }); draw();
      } catch (x) { b.disabled = false; fail(x); }
    }
    else if (D.adv) { const o = S.orders.find(x => x.id === D.adv); run(data.setStatus(o.id, NEXT[o.status])); }
    else if (D.out) { const m = S.menu.find(x => x.id === D.out); run(data.setOut(m.id, !m.out)); }
    else if (D.del) { if (confirm('Remove this item from the menu?')) run(data.removeItem(D.del)); }
    else if (b.id === 'seed') run(data.seedMenu(SAMPLE));
    else if (b.id === 'newitem') {
      const n = $('#ni').value.trim(), raw = $('#np').value;
      if (!n || raw === '' || !(+raw >= 0)) { S.err = 'Enter an item name and a price.'; draw(); return; }
      S.err = ''; await run(data.addItem(n, +raw, +$('#nd').value)); $('#ni').value = ''; $('#np').value = '';
    }
    else if (b.id === 'login') {
      S.err = '';
      try { await data.staffLogin($('#em').value.trim(), $('#pw').value); }
      catch (x) { S.err = 'Sign in failed. Check the email and password.'; draw(); }
    }
    else if (b.id === 'logout') { ui.tab = 'Customer'; data.staffLogout(); }
  });

  document.addEventListener('submit', e => {
    if (e.target.id !== 'f' || (e.submitter && e.submitter.value !== 'ok')) return;
    addToCart(new FormData(e.target));
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'bn') run(data.saveBanner(t.value));
    if (t.dataset.pr) run(data.setPrice(t.dataset.pr, Math.max(0, +t.value || 0)));
  });
}
