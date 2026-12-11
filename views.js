// Screens for each tab. Pure rendering, no Firebase code.
import { S, ui, TABS, NEXT, $, esc, peso, code } from './state.js';

function vLogin() {
  return `<h2>Staff sign in</h2><div class="stack"><input id="em" type="email" placeholder="Staff email" autocomplete="username" aria-label="Staff email"><input id="pw" type="password" placeholder="Password" autocomplete="current-password" aria-label="Password"></div><button class="btn" id="login">Sign in</button>`;
}

function vCust() {
  const mine = S.mine.slice(0, 3).map(o => `<div class="row"><div class="g"><div class="name">Order #${code(o)} <span class="tag ${o.status}">${o.status}</span></div><div class="sub">${o.items.map(i => esc(i.n)).join(', ')}</div></div></div>`).join('');
  const menu = S.menu.length
    ? S.menu.map(m => `<div class="row ${m.out ? 'out' : ''}"><div class="g"><div class="name">${esc(m.n)}</div><div class="sub">${m.out ? 'Sold out today' : m.d ? 'Customize size, sugar, ice' : 'Ready to grab'}</div></div><span class="price">${peso(m.p)}</span><button class="btn" data-add="${m.id}" ${m.out ? 'disabled' : ''}>Add</button></div>`).join('')
    : '<p class="empty">The menu is empty. Staff can add items in the Marketing tab.</p>';
  return `${S.banner ? `<div class="banner">${esc(S.banner)}</div>` : ''}${mine ? `<h2>Your orders</h2>${mine}` : ''}<h2>Menu</h2>${menu}`;
}

function vBar() {
  const live = S.orders.filter(o => o.status !== 'Done');
  if (!live.length) return '<p class="empty">No open orders. New orders appear here the moment a customer places them.</p>';
  return live.map(o => `<div class="row" style="align-items:flex-start"><div class="g"><div class="name">#${code(o)} · ${esc(o.who)} <span class="tag ${o.status}">${o.status}</span></div>${o.items.map(i => `<div class="sub">${esc(i.n)}${i.o ? ' · ' + esc(i.o) : ''}</div>`).join('')}</div><button class="btn" data-adv="${o.id}">${NEXT[o.status] === 'Done' ? 'Hand off' : 'Mark ' + NEXT[o.status].toLowerCase()}</button></div>`).join('');
}

function vMkt() {
  const rows = S.menu.map(m => `<div class="row"><div class="g"><div class="name">${esc(m.n)}</div><button class="btn alt" data-out="${m.id}" style="padding:4px 10px;margin-top:4px">${m.out ? 'Back in stock' : 'Mark sold out'}</button> <button class="btn alt" data-del="${m.id}" style="padding:4px 10px;margin-top:4px">Remove</button></div><input class="p" type="number" min="0" value="${m.p}" data-pr="${m.id}" aria-label="Price for ${esc(m.n)}"></div>`).join('');
  return `<h2>Promo banner</h2><input id="bn" value="${esc(S.banner)}" placeholder="e.g. Buy 2 iced drinks, get a pastry free" aria-label="Promo banner text"><h2>Menu</h2>${S.menu.length ? '' : '<button class="btn alt" id="seed">Load sample menu</button>'}${rows}<h2>Add item</h2><div class="stack"><input id="ni" placeholder="Item name" aria-label="Item name"><input id="np" type="number" min="0" placeholder="Price" aria-label="Price"><select id="nd" aria-label="Item type"><option value="1">Drink (size, sugar, ice)</option><option value="0">Food</option></select></div><button class="btn" id="newitem">Add to menu</button>`;
}

function vOwn() {
  const rev = S.orders.reduce((a, o) => a + o.total, 0), cnt = {};
  S.orders.forEach(o => o.items.forEach(i => cnt[i.n] = (cnt[i.n] || 0) + 1));
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5), mx = top[0] ? top[0][1] : 1;
  const list = top.length ? top.map(([n, c]) => `<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><span class="name">${esc(n)}</span><span class="price">${c} sold</span></div><div class="bar-in" style="width:${c / mx * 100}%"></div></div>`).join('') : '<p class="empty">No sales yet today.</p>';
  return `<div class="stats"><div class="stat"><b>${S.orders.length}</b><span class="sub">orders today</span></div><div class="stat"><b>${peso(rev)}</b><span class="sub">sales today</span></div></div><h2>Best sellers</h2>${list}`;
}

export function draw() {
  $('#tabs').innerHTML = TABS.map(t => `<button role="tab" aria-selected="${t === ui.tab}" data-t="${t}">${t}</button>`).join('');
  $('#who').innerHTML = ui.staff ? '<button class="btn alt" id="logout" style="padding:4px 10px">Sign out</button>' : '';
  let h = S.err ? `<p class="err" role="alert">${esc(S.err)}</p>` : '';
  h += ui.tab === 'Customer' ? vCust() : ui.staff ? { Barista: vBar, Marketing: vMkt, Owner: vOwn }[ui.tab]() : vLogin();
  $('#v').innerHTML = h;
  const show = ui.tab === 'Customer' && ui.cart.length;
  $('#cartbar').classList.toggle('hide', !show);
  if (show) $('#ct').innerHTML = `<b>${ui.cart.length} item${ui.cart.length > 1 ? 's' : ''}</b><br><span class="sub">${peso(ui.cart.reduce((a, c) => a + c.p, 0))}</span>`;
}

// Skip redraws while someone is typing in a field so live updates don't wipe their input.
export function redraw() {
  const a = document.activeElement;
  if (a && a.closest('#v') && ['INPUT', 'SELECT'].includes(a.tagName)) return;
  draw();
}
