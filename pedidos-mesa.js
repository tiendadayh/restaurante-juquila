// Pedidos desde el celular de la mesa: el cliente envía, la mesera acepta o rechaza.
(function () {
  const esc = (s) => escapeHtmlText(String(s == null ? '' : s));
  const roomRef = () => cloudDb.collection('gastropos_rooms').doc(FIRESTORE_ROOM_DOC);
  let cart = {}, cartSid = '', notes = {}, open = false, sending = false;
  // El pedido sin enviar se guarda en el teléfono para que no se borre al actualizar
  const CART_KEY = 'juquila_cart_mesa';
  try { const g = JSON.parse(localStorage.getItem(CART_KEY) || 'null'); if (g) { cart = g.cart || {}; notes = g.notes || {}; cartSid = g.sid || ''; } } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CART_KEY, JSON.stringify({ sid: cartSid, cart, notes })); } catch (e) {} };

  // El primer pedido es libre; para agregar más, la mesera tiene que activarlo
  const abierto = (t) => !!(t.abrirMas && t.abrirMas.sid === t.sid && t.abrirMas.on);
  const puedePedir = (t) => !!t && (!(t.items || []).length || abierto(t));

  // --- Sincronización: ningún dispositivo borra las solicitudes de otro (lo ya resuelto gana) ---
  function union(win, a, b) {
    if (!win) return win;
    const map = {};
    [a, b].forEach(t => ((t && t.solicitudes) || []).forEach(s => {
      if (s.sid === win.sid && (!map[s.id] || map[s.id].st === 'wait')) map[s.id] = s;
    }));
    const list = Object.values(map);
    if (list.length || win.solicitudes) win.solicitudes = list;
    const m = [a, b].map(t => t && t.abrirMas).filter(x => x && x.sid === win.sid).sort((x, y) => y.at - x.at)[0];
    if (m) win.abrirMas = m;
    return win;
  }
  ['mergeTablesByStamp', 'mergeIncomingTables'].forEach(name => {
    const base = window[name];
    window[name] = function (x, y) {
      const incoming = name === 'mergeIncomingTables';
      const A = incoming ? tables : x, B = incoming ? x : y;
      return base.apply(this, arguments).map(w => union(w, (A || []).find(t => t.id === w.id), (B || []).find(t => t.id === w.id)));
    };
  });

  // --- CLIENTE ---
  const baseCard = customerMenuCardHtml;
  customerMenuCardHtml = function (p) {
    const html = baseCard(p);
    if (!customerLockedMesaCode || !isItemAvailable(p) || !puedePedir(getCustomerTable())) return html;
    const i = html.lastIndexOf('</div>');
    return html.slice(0, i) + `<button type="button" onclick="pmAdd('${esc(p.sku)}',1)" class="w-full py-2.5 bg-orange-500 text-slate-950 text-xs font-black">+ Agregar</button>` + html.slice(i);
  };

  const baseRender = renderCustomerView;
  renderCustomerView = function () {
    const a = document.activeElement;
    const id = a && a.id && a.id.indexOf('pm-note-') === 0 ? a.id : '';
    const desde = id ? a.selectionStart : 0, hasta = id ? a.selectionEnd : 0;
    baseRender.apply(this, arguments);
    drawCart();
    const n = id && document.getElementById(id); // sigue escribiendo en la misma nota
    if (n) { n.focus({ preventScroll: true }); n.setSelectionRange(desde, hasta); }
  };

  function drawCart() {
    const footer = document.getElementById('customer-mobile-footer');
    const old = document.getElementById('pm-cart');
    const lista = document.getElementById('pm-list'), subido = lista ? lista.scrollTop : 0;
    if (old) old.remove();
    if (!customerLockedMesaCode || !footer) return;
    const t = getCustomerTable();
    if (!t || !t.sid || t.status === 'free' || customerSessionGate(t) !== 'ok') return;
    if (cartSid !== t.sid) { cart = {}; notes = {}; cartSid = t.sid; }
    const rows = Object.keys(cart).map(sku => ({ p: catalog.find(c => c.sku === sku), q: cart[sku] })).filter(r => r.p);
    const count = rows.reduce((s, r) => s + r.q, 0);
    const total = rows.reduce((s, r) => s + r.q * r.p.price, 0);
    const sent = (t.solicitudes || []).filter(s => s.sid === t.sid && s.st !== 'ok').slice(-3);
    const label = { wait: '⏳ Esperando a tu mesera', ok: '✅ Aceptado', no: '❌ No aceptado, pregunta a tu mesera' };
    let h = sent.map(s => `<p class="text-[11px] text-slate-300 mb-1"><b>${label[s.st]}:</b> ${s.items.map(i => i.qty + '× ' + esc(i.name) + (i.note ? ' (' + esc(i.note) + ')' : '')).join(', ')}</p>`).join('');
    if (!puedePedir(t)) h += '<p class="text-[11px] text-center text-amber-300 font-bold mb-1">¿Quieres agregar más? Llama a tu mesera para que lo active.</p>';
    else if (abierto(t) && !count) h += '<p class="text-[11px] text-center text-emerald-300 font-bold mb-1">Ya puedes agregar más desde el menú.</p>';
    if (count && puedePedir(t)) {
      h += `<button type="button" onclick="pmToggle()" class="w-full py-3 bg-orange-500 text-slate-950 font-black rounded-2xl text-xs">Tu pedido: ${count} · $${total.toFixed(2)} ${open ? '▾' : '▸ Revisar'}</button>`;
      if (open) h += '<div id="pm-list" style="max-height:40vh;overflow:auto">' + rows.map(r => `<div class="py-1.5 border-b border-slate-800"><div class="flex items-center gap-2 text-xs text-white"><span class="flex-1">${esc(r.p.name)}</span><button onclick="pmAdd('${esc(r.p.sku)}',-1)" class="px-3 py-1 bg-slate-800 rounded-lg">−</button><b>${r.q}</b><button onclick="pmAdd('${esc(r.p.sku)}',1)" class="px-3 py-1 bg-slate-800 rounded-lg">+</button></div>
        <input id="pm-note-${esc(r.p.sku)}" maxlength="80" value="${esc(notes[r.p.sku] || '')}" oninput="pmNote('${esc(r.p.sku)}',this.value)" placeholder="Nota para este: sin cebolla…" class="w-full mt-1 p-2 rounded-lg bg-slate-950 border border-slate-700 text-amber-200 text-base"></div>`).join('') + `</div>
        <button type="button" onclick="pmSend()" ${sending ? 'disabled' : ''} class="w-full py-3 bg-emerald-500 text-slate-950 font-black rounded-2xl text-xs">${sending ? 'Enviando…' : 'Enviar a la mesera'}</button>`;
    }
    if (h) footer.insertAdjacentHTML('afterbegin', `<div id="pm-cart" class="mb-2">${h}</div>`);
    const nueva = document.getElementById('pm-list'); if (nueva) nueva.scrollTop = subido;
  }
  window.pmAdd = (sku, d) => {
    const t = getCustomerTable();
    if (!t || !t.sid || t.status === 'free') { showToast('Pide a tu mesera que abra la mesa', 'warning'); return; }
    if (!puedePedir(t)) { showToast('Llama a tu mesera para agregar más', 'warning'); return; }
    if (cartSid !== t.sid) { cart = {}; notes = {}; cartSid = t.sid; }
    cart[sku] = Math.min(20, (cart[sku] || 0) + d);
    if (cart[sku] <= 0) { delete cart[sku]; delete notes[sku]; }
    guardar();
    if (d > 0) showToast('Agregado a tu pedido', 'success');
    drawCart();
  };
  window.pmNote = (sku, v) => { notes[sku] = v; guardar(); };
  window.pmToggle = () => { open = !open; drawCart(); };
  window.pmSend = async () => {
    const t = getCustomerTable();
    if (sending || !t || !cloudDb || (window.__net && !window.__net.online)) { if (!sending) showToast('Sin internet: avisa a tu mesera', 'error'); return; }
    const items = Object.keys(cart).map(sku => { const p = catalog.find(c => c.sku === sku); return p && { sku, name: p.name, qty: cart[sku], note: (notes[sku] || '').trim() }; }).filter(Boolean);
    if (!items.length) return;
    const req = { id: 'S' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), sid: t.sid, st: 'wait', items };
    sending = true; drawCart();
    try {
      await cloudDb.runTransaction(async (tx) => {
        const snap = await tx.get(roomRef());
        let found = false;
        const arr = ((snap.data() || {}).tables || []).map(x => {
          if (x.id !== t.id || x.sid !== req.sid || !puedePedir(x)) return x;
          found = true;
          return { ...x, solicitudes: (x.solicitudes || []).filter(s => s.sid === x.sid).concat(req) };
        });
        if (!found) throw new Error('cerrada');
        tx.update(roomRef(), { tables: arr, updatedAt: new Date().toISOString() });
      });
      t.solicitudes = (t.solicitudes || []).filter(s => s.id !== req.id).concat(req);
      cart = {}; notes = {}; open = false; guardar();
      showToast('Pedido enviado. Tu mesera lo va a confirmar', 'success');
    } catch (e) { showToast('No se pudo enviar. Intenta de nuevo o llama a tu mesera', 'error'); }
    sending = false; renderCustomerView();
  };

  // --- MESERA / ADMIN ---
  const seen = new Set();
  let lastHtml = '', busy = false;
  function drawInbox() {
    let box = document.getElementById('pm-inbox');
    const staff = !customerLockedMesaCode && !window.__LLEVAR && (currentRole === 'waitress' ? !!(currentWaitressSession || isAdminUnlocked) : currentRole === 'admin' && isAdminUnlocked);
    const list = [];
    if (staff) tables.forEach(t => { if (t.status !== 'free' && canViewTable(t)) (t.solicitudes || []).forEach(s => { if (s.st === 'wait' && s.sid === t.sid) list.push({ t, s }); }); });
    list.forEach(({ s }) => { if (!seen.has(s.id)) { seen.add(s.id); playUiSound('confirm'); } });
    const html = list.map(({ t, s }) => `<div style="background:#170908;border:2px solid #e63a2e;border-radius:16px;padding:12px;margin-top:8px;color:#fff">
      <b>${esc(t.name)} quiere pedir</b>${s.items.map(i => `<div style="font-size:14px">${i.qty} × ${esc(i.name)}</div>${i.note ? `<div style="color:#fcd34d;font-size:13px;margin-left:12px">📝 ${esc(i.note)}</div>` : ''}`).join('')}
      ${s.note ? `<div style="color:#fcd34d;font-size:13px">Nota: ${esc(s.note)}</div>` : ''}
      <div style="display:flex;gap:8px;margin-top:8px"><button onclick="pmAnswer(${t.id},'${esc(s.id)}',false)" style="flex:1;padding:10px;border-radius:10px;background:#4a2318;font-weight:800">Rechazar</button>
      <button onclick="pmAnswer(${t.id},'${esc(s.id)}',true)" style="flex:2;padding:10px;border-radius:10px;background:#10b981;color:#022c22;font-weight:800">Aceptar y mandar a cocina</button></div></div>`).join('');
    if (html === lastHtml) return;
    lastHtml = html;
    if (!box) { box = document.createElement('div'); box.id = 'pm-inbox'; box.style.cssText = 'position:fixed;right:10px;left:10px;bottom:10px;max-width:420px;margin-left:auto;max-height:60vh;overflow:auto;z-index:9000'; document.body.appendChild(box); }
    box.innerHTML = html;
  }
  window.pmAnswer = async (tableId, id, accept) => {
    if (busy) return;
    if (waitressSupervising() && !viewPass.waitress) { showToast('Estás en solo vista: desbloquea para aceptar', 'warning'); return; }
    busy = true;
    try {
      const find = () => tables.find(x => x.id === tableId);
      let t = find(), folio = null;
      if (accept && t && (!(t.folioN > 0) || t.folioDay !== localDayKey())) { rolloverKitchenSeqIfNewDay(); folio = await reserveFolio(); t = find(); }
      const s = t && (t.solicitudes || []).find(x => x.id === id && x.st === 'wait');
      if (!s) return;
      if (accept) {
        const kitchen = [];
        s.items.forEach(r => {
          const p = catalog.find(c => c.sku === r.sku);
          if (!p || !isItemAvailable(p)) { showToast(r.name + ' está agotado, no se agregó', 'warning'); return; }
          let it = t.items.find(i => i.sku === r.sku);
          if (!it) { it = { sku: p.sku, name: p.name, price: p.price, notes: '', qty: 0, confirmedQty: 0 }; t.items.push(it); }
          const confirmed = getConfirmedQty(it);
          it.qty += r.qty; it.confirmedQty = confirmed + r.qty;
          kitchen.push({ sku: p.sku, name: p.name, qty: r.qty, notes: r.note || s.note || '' });
        });
        if (kitchen.length) { t.orderRounds = (t.orderRounds || 0) + 1; t.lastConfirmedAt = new Date().toISOString(); queueKitchenTicket(t, kitchen, 'order', 'Pedido desde la mesa', folio); }
        s.st = kitchen.length ? 'ok' : 'no';
      } else s.st = 'no';
      if (s.st === 'ok' && !t.solicitudes.some(x => x.st === 'wait' && x.sid === t.sid)) t.abrirMas = { sid: t.sid, on: false, at: Date.now() };
      saveData();
      refreshAllTableViews();
    } finally { busy = false; drawInbox(); }
  };
  function drawToggle() {
    const anchor = document.getElementById('waitress-comanda-scroll');
    let btn = document.getElementById('pm-more');
    const t = tables.find(x => x.id === activeWaitressTableId);
    if (!anchor || !t || !t.sid || !(t.items || []).length || customerLockedMesaCode || currentRole !== 'waitress') { if (btn) btn.remove(); return; }
    if (!btn) { btn = document.createElement('button'); btn.id = 'pm-more'; btn.type = 'button'; anchor.parentNode.insertBefore(btn, anchor.nextSibling); }
    btn.onclick = () => window.pmMore(t.id);
    const on = abierto(t);
    btn.style.cssText = 'animation:none;transition:none;width:100%;margin-top:8px;padding:12px;border-radius:12px;font-weight:800;font-size:13px;flex-shrink:0;' + (on ? 'background:#10b981;color:#022c22' : 'background:#0ea5e9;color:#120605');
    const text = on ? 'El cliente ya puede agregar más (tocar para cerrar)' : 'Permitir que el cliente agregue más';
    if (btn.textContent !== text) btn.textContent = text;
  }
  // Se vuelve a poner en el mismo instante en que se redibuja la comanda, para que no desaparezca y salte
  if (typeof window.renderWaitressOrderPanel === 'function') {
    const basePanel = window.renderWaitressOrderPanel;
    window.renderWaitressOrderPanel = function () { const r = basePanel.apply(this, arguments); try { drawToggle(); } catch (e) {} return r; };
  }
  window.pmMore = (tableId) => {
    const t = tables.find(x => x.id === tableId);
    if (!t) return;
    if (waitressSupervising() && !viewPass.waitress) { showToast('Estás en solo vista: desbloquea para activarlo', 'warning'); return; }
    const on = !abierto(t);
    t.abrirMas = { sid: t.sid, on, at: Date.now() };
    if (on) t.calling = false;
    saveData();
    refreshAllTableViews();
    drawToggle();
  };
  setInterval(() => { try { drawInbox(); drawToggle(); } catch (e) {} }, 1200);
})();

// ===== Animación al tocar: cada cosa con su movimiento y su color =====
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const TOCABLE = 'button, a[href], label, summary, select, [onclick], [role="button"], input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"], .mon-card, .fp-t, .stf-card, .caja-card, .mon-stat';

  function buscar(el) {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (!el.matches) return null;
      if (el.matches(TOCABLE) || typeof el.onclick === 'function') {
        const solo = (el.getAttribute('onclick') || '').trim();
        if (/^event\.stopPropagation\(\);?$/.test(solo)) return null; // fondo de una ventana, no es botón
        return el;
      }
    }
    return null;
  }

  // --- Que nada se quede marcado alrededor después de tocar o mantener apretado ---
  const estilo = document.createElement('style');
  estilo.textContent = `
    button, a, label, summary, [onclick], [role="button"], .mon-card, .fp-t, .stf-card, .caja-card, .mon-stat {
      -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; }
    button, [role="button"], .mon-card, .fp-t { -webkit-user-select: none; user-select: none; }
    .pm-sin-marca { outline-color: transparent !important; filter: none !important; translate: 0 0 !important; }
    .pm-sin-marca:hover { box-shadow: none !important; transform: none !important; }
    @media (hover: none) { .mon-card:hover, .stf-card:hover, .fp-t:hover { transform: none !important; } }`;
  document.head.appendChild(estilo);
  function desmarcar(el) {
    el.classList.add('pm-sin-marca');
    el.addEventListener('pointerleave', () => el.classList.remove('pm-sin-marca'), { once: true });
    if (el.matches('button, a, [role="button"], .fp-t')) el.blur();
  }

  // --- El color sale de la misma cosa que se toca ---
  function vivo(c) { // devuelve "r,g,b" solo si es un color de verdad (no gris, blanco ni transparente)
    const m = String(c || '').match(/rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)(?:[,\/ ]+([\d.]+))?/);
    if (!m) return null;
    const v = [+m[1], +m[2], +m[3]];
    if (m[4] !== undefined && +m[4] < 0.1) return null;
    return Math.max(...v) - Math.min(...v) > 70 && Math.max(...v) > 110 ? v.join(',') : null;
  }
  function hex(h) {
    const m = String(h || '').trim().match(/^#([0-9a-f]{6})$/i);
    return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)).join(',') : null;
  }
  function colorDe(el) {
    const cs = getComputedStyle(el);
    if (el.matches('.mon-card')) { const a = cs.getPropertyValue('--acc').trim(); return hex(a) || vivo(a) || '16,185,129'; }
    if (el.matches('.fp-t')) return vivo(cs.color) || vivo(cs.borderTopColor) || '16,185,129';
    const icono = el.querySelector('i');
    return vivo(cs.backgroundColor) || vivo(cs.backgroundImage) || vivo(cs.color) ||
      (icono && vivo(getComputedStyle(icono).color)) || vivo(cs.borderTopColor) || '255,162,31';
  }

  function capa(r, radio, extra) {
    const d = document.createElement('div');
    d.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${radio};box-sizing:border-box;pointer-events:none;z-index:2147483000;${extra}`;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 750);
    return d;
  }

  function onda(el, r, x, y, c) {
    const radio = getComputedStyle(el).borderRadius;
    const caja = capa(r, radio, 'overflow:hidden');
    const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    const gota = document.createElement('div');
    gota.style.cssText = `position:absolute;left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.5) 0%,rgba(${c},.55) 45%,rgba(${c},0) 72%)`;
    caja.appendChild(gota);
    gota.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
  }

  // --- Cada icono se mueve según lo que hace ---
  const R = (...g) => g.map(v => ({ rotate: v + 'deg' }));
  const T = (...p) => p.map(v => ({ translate: v }));
  const MOVIMIENTOS = [
    [/trash|xmark|ban/, [...T('0', '-5px', '5px', '-4px', '4px', '0')]],                 // borrar: tiembla
    [/plus|rotate|sync|arrows-spin|gear|moon|sun/, R(0, 360)],                            // agregar / ajustes: gira
    [/bell/, R(0, -28, 24, -18, 12, 0)],                                                  // campana: suena
    [/check|dollar|money|cash|receipt|credit/, [{ scale: 1 }, { scale: 1.8 }, { scale: .85 }, { scale: 1 }]], // cobrar / listo: salta
    [/print|download|file/, T('0', '0 6px', '0 -4px', '0 2px', '0')],                     // imprimir / bajar: rebota hacia abajo
    [/arrow|chevron|paper-plane/, T('0', '9px -3px', '-3px 0', '0')],                     // enviar / avanzar: se desliza
    [/fire|utensils|bowl|fish|shrimp|martini|mug|glass/, R(0, -22, 22, -12, 0)]           // cocina y comida: se menea
  ];
  function icono(el) {
    const i = el.querySelector('i[class*="fa-"]');
    if (!i || i.classList.contains('fa-spin')) return;
    const clases = i.className.replace(/fa-(solid|regular|brands)/g, '');
    const m = MOVIMIENTOS.find(x => x[0].test(clases));
    const antes = i.style.display;
    if (getComputedStyle(i).display === 'inline') { i.style.display = 'inline-block'; setTimeout(() => { i.style.display = antes; }, 600); }
    i.animate(m ? m[1] : [{ rotate: '0deg', scale: 1 }, { rotate: '-16deg', scale: 1.35 }, { rotate: '12deg', scale: 1.15 }, { rotate: '0deg', scale: 1 }], { duration: 550, easing: 'ease-in-out' });
  }

  // --- Las mesas: la mesa late y las sillas se abren ---
  function mesa(el) {
    const top = el.querySelector('.mesa-top');
    if (!top) return;
    top.animate([{ scale: 1 }, { scale: .86 }, { scale: 1.13 }, { scale: .97 }, { scale: 1 }], { duration: 600, easing: 'ease-out' });
    el.querySelectorAll('.mesa-chair').forEach(s => s.animate([{ scale: 1 }, { scale: 1.28 }, { scale: .95 }, { scale: 1 }], { duration: 600, easing: 'ease-out' }));
  }

  document.addEventListener('click', (e) => { try {
    const el = buscar(e.target);
    if (!el || el.disabled || !el.animate) return;
    if (!e.clientX && !e.clientY && el.tagName === 'INPUT' && el.closest('label')) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.width * r.height > innerWidth * innerHeight * 0.5) return;
    const porTeclado = !e.clientX && !e.clientY;
    if (!porTeclado) desmarcar(el);
    const c = colorDe(el);
    onda(el, r, porTeclado ? r.width / 2 : e.clientX - r.left, porTeclado ? r.height / 2 : e.clientY - r.top, c);

    const entrega = /deliverKitchen/.test(el.getAttribute('onclick') || '');
    if (entrega) return; // entregar debe responder al instante, sin animaciones encima
    const f = r.width > 220 ? 0.4 : 1;
    if (r.width * r.height > 40000) return; // tarjetas muy grandes: solo la onda, para no trabar el celular
    el.animate([{ scale: 1 }, { scale: 1 - 0.09 * f, offset: .25 }, { scale: 1 + 0.06 * f, offset: .6 }, { scale: 1 - 0.015 * f, offset: .82 }, { scale: 1 }], { duration: 420, easing: 'ease-out' });

    if (el.querySelector('.mesa-top')) mesa(el); else icono(el);
  } catch (err) { /* una animación nunca debe estorbar al botón */ } }, true);
})();


// ===== Cliente: la barra de categorías se queda donde la dejó (no regresa a "Todos") =====
(function () {
  const barra = () => document.querySelector('#customer-menu-body > div:first-child');
  let pos = 0;
  ['refreshCustomerMenuBody', 'renderCustomerView'].forEach(nombre => {
    const base = window[nombre];
    if (typeof base !== 'function') return;
    window[nombre] = function () {
      const antes = barra();
      if (antes && antes.clientWidth) pos = antes.scrollLeft;
      const res = base.apply(this, arguments);
      const ahora = barra();
      if (ahora) ahora.scrollLeft = pos;
      return res;
    };
  });
})();


// =====================================================================
// DISEÑO NUEVO: seguimiento animado, barra de cuenta, esqueleto, sonido,
// confeti, tema suave, cocina, plano y gráficas del dueño
// =====================================================================
(function () {
  const quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => escapeHtmlText(String(s == null ? '' : s));
  const dinero = (n) => '$' + (Number(n) || 0).toLocaleString('es-MX', { maximumFractionDigits: 0 });

  // ---- 2. Seguimiento del pedido con pasos que se llenan ----
  if (typeof window.customerKitchenHtml === 'function') {
    window.customerKitchenHtml = function (table) {
      const ks = (table.kitchen || []).filter(k => k.kind !== 'cancel');
      if (!ks.length) return '';
      const act = ks.filter(k => k.status !== 'served');
      const rank = { new: 1, cooking: 2, ready: 3 };
      const step = act.length ? Math.min.apply(null, act.map(k => rank[k.status] || 1)) : 4;
      const anyReady = act.some(k => k.status === 'ready');
      const msgs = {
        1: '👨‍🍳 Tu pedido ya está en cocina',
        2: '🔥 Tu pedido se está preparando' + (tableKitchenState(table) === 'cooking' ? customerProgress(table) : ''),
        3: '🍽️ ¡Tu pedido está listo! Ya te lo llevan',
        4: '✅ Tu pedido fue entregado. ¡Buen provecho!'
      };
      const nombres = ['Enviado', 'Cocinando', 'Listo', 'Entregado'], iconos = ['📨', '🔥', '🍽️', '🎉'];
      const pasos = nombres.map((n, i) => `<div class="pm-st ${i + 1 < step || step === 4 ? 'done' : (i + 1 === step ? 'now' : '')}"><span class="pm-dot">${i + 1 < step || step === 4 ? '✓' : iconos[i]}</span><em>${n}</em></div>`).join('');
      return `<div class="pm-track ${step >= 3 ? 'pm-good' : ''}"><p class="pm-track-t">Seguimiento de tu pedido</p>
        <div class="pm-steps"><b class="pm-line"><i style="width:${Math.round((step - 1) / 3 * 100)}%"></i></b>${pasos}</div>
        <p class="pm-msg">${msgs[step]}${anyReady && step < 3 ? '<br><span style="color:#6ee7b7">🍽️ Ya hay platillos listos, enseguida te los llevan</span>' : ''}</p></div>`;
    };
  }

  // ---- 1 y 7. Cliente: barra "Mi cuenta" y esqueleto de carga ----
  function barraCuenta() {
    const footer = document.getElementById('customer-mobile-footer');
    const vieja = document.getElementById('pm-bar'); if (vieja) vieja.remove();
    if (!customerLockedMesaCode || !footer) return;
    const t = getCustomerTable();
    if (!t || !t.sid || t.status === 'free' || customerSessionGate(t) !== 'ok' || !(t.items || []).length) return;
    const bebidas = t.items.reduce((s, i) => s + (isDrinkItem(i) ? i.qty : 0), 0), comida = t.items.reduce((s, i) => s + i.qty, 0) - bebidas;
    const detalle = [comida ? comida + (comida === 1 ? ' platillo' : ' platillos') : '', bebidas ? bebidas + (bebidas === 1 ? ' bebida' : ' bebidas') : ''].filter(Boolean).join(' y ');
    const total = t.items.reduce((s, i) => s + i.price * i.qty, 0);
    footer.insertAdjacentHTML('afterbegin', `<button type="button" id="pm-bar" onclick="pmBarIr()"><span><i class="fa-solid fa-receipt"></i>Mi cuenta · ${detalle}</span><b>$${total.toFixed(2)}</b></button>`);
  }
  window.pmBarIr = () => { const c = document.getElementById('customer-mobile-content'); if (c) c.scrollTo({ top: 0, behavior: 'smooth' }); };
  const renderBase = window.renderCustomerView;
  window.renderCustomerView = function () {
    const r = renderBase.apply(this, arguments);
    try {
      const c = document.getElementById('customer-mobile-content');
      if (customerLockedMesaCode && c && /Cargando tu mesa/.test(c.textContent) && !c.querySelector('.pm-sk')) c.innerHTML = '<div class="pm-sk"><i></i><i></i><i></i><i></i></div>';
      barraCuenta();
    } catch (e) {}
    return r;
  };

  // ---- 7. Sonido suave al tocar (solo en el celular del cliente) ----
  let ctxSon = null, ultimo = 0;
  document.addEventListener('click', (e) => {
    if (!customerLockedMesaCode || !e.target.closest || !e.target.closest('button, [onclick]')) return;
    const ahora = Date.now(); if (ahora - ultimo < 120) return; ultimo = ahora;
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ctxSon = ctxSon || new A(); if (ctxSon.state === 'suspended') ctxSon.resume();
      const o = ctxSon.createOscillator(), g = ctxSon.createGain(), t = ctxSon.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(760, t); o.frequency.exponentialRampToValueAtTime(1100, t + .05);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .09);
      o.connect(g); g.connect(ctxSon.destination); o.start(t); o.stop(t + .1);
    } catch (err) {}
  }, true);

  // ---- 3. Tema claro/oscuro con transición suave ----
  if (typeof window.pargoToggleTheme === 'function') {
    const base = window.pargoToggleTheme;
    window.pargoToggleTheme = function () {
      const h = document.documentElement; h.classList.add('pm-tema');
      const r = base.apply(this, arguments);
      try {
        const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', h.classList.contains('light') ? '#f4efe6' : '#170908');
        const b = document.getElementById('theme-toggle'); if (b && b.animate && !quieto) b.animate([{ rotate: '0deg', scale: 1 }, { rotate: '200deg', scale: 1.3 }, { rotate: '360deg', scale: 1 }], { duration: 600, easing: 'ease-in-out' });
      } catch (e) {}
      setTimeout(() => h.classList.remove('pm-tema'), 700);
      return r;
    };
  }

  // ---- 4. Cocina: las comandas nuevas (o que cambian de columna) entran con animación ----
  (function () {
    const vistas = new Set(); let sembrado = false, timer = null, tablero = null;
    function revisar() {
      const b = document.getElementById('kitchen-board'); if (!b || !b.children.length) return;
      const nuevas = [];
      b.querySelectorAll('.rounded-2xl.border-2').forEach(c => {
        const col = Array.prototype.indexOf.call(b.children, c.closest('#kitchen-board > *'));
        const num = c.querySelector('.text-3xl'), mesa = c.querySelector('.text-xl');
        const clave = (num ? num.textContent : c.textContent.slice(0, 24)) + '|' + (mesa ? mesa.textContent : '') + '|' + col;
        if (!vistas.has(clave)) { vistas.add(clave); nuevas.push(c); }
      });
      if (sembrado && !quieto) nuevas.forEach(c => c.animate([{ opacity: 0, transform: 'translateY(-22px) scale(.95)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 500, easing: 'cubic-bezier(.2,.9,.3,1.25)' }));
      sembrado = true;
    }
    setInterval(() => {
      const b = document.getElementById('kitchen-board');
      if (b && b !== tablero) { tablero = b; new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(revisar, 60); }).observe(b, { childList: true, subtree: true }); revisar(); }
    }, 800);
  })();

  // ---- 6. Gráficas del dueño (en el Corte de caja) ----
  let firma = '';
  function svgBarras(datos, etiquetaX, resaltar) {
    const W = 560, H = 170, base = 140, max = Math.max.apply(null, datos.map(d => d.v)) || 1, ancho = W / datos.length;
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">` + datos.map((d, i) => {
      const alto = Math.max(d.v ? 3 : 0, d.v / max * 110), x = i * ancho + ancho * .16, w = ancho * .68, pico = resaltar && d.v === max && max > 0;
      return `<rect class="pm-bar" style="animation-delay:${i * 25}ms" x="${x}" y="${base - alto}" width="${w}" height="${alto}" rx="4" fill="${pico ? '#ffc21a' : '#38bdf8'}" opacity="${d.v ? 1 : .25}"/>` +
        (pico ? `<text x="${x + w / 2}" y="${base - alto - 6}" text-anchor="middle" font-size="12" font-weight="800" fill="#ffc21a">${dinero(d.v)}</text>` : '') +
        `<text x="${x + w / 2}" y="${base + 16}" text-anchor="middle" font-size="11" fill="#94a3b8">${etiquetaX(d, i)}</text>`;
    }).join('') + '</svg>';
  }
  function pintarGraficas() {
    const ancla = document.getElementById('top-dishes-box');
    if (!ancla || customerLockedMesaCode || typeof corteBase !== 'function') return;
    const tarjeta = ancla.closest('.caja-card'); if (!tarjeta) return;
    const SH = corteBase();
    const todasOp = (Array.isArray(tables) ? tables : []).flatMap(t => t.ratings || []);
    const f = SH.length + '|' + SH.reduce((a, s) => a + (Number(s.total) || 0), 0) + '|' + todasOp.length + '|' + (document.documentElement.classList.contains('light') ? 1 : 0);
    let caja = document.getElementById('pm-charts');
    if (caja && f === firma) return;
    firma = f;
    if (!caja) { caja = document.createElement('div'); caja.id = 'pm-charts'; caja.className = 'caja-card p-4'; tarjeta.insertAdjacentElement('beforebegin', caja); }
    if (!SH.length) { caja.innerHTML = '<h4 class="font-extrabold text-white text-sm mb-2">📊 Gráficas</h4><p class="text-xs text-slate-400">Cuando haya ventas en este periodo, aquí verás las horas fuertes, los días y las formas de pago.</p>'; return; }

    // Ventas por hora
    const horas = Array(24).fill(0); SH.forEach(s => { if (s.closedAt) horas[new Date(s.closedAt).getHours()] += Number(s.total) || 0; });
    const con = horas.map((v, h) => v ? h : -1).filter(h => h >= 0), desde = Math.min(8, con[0]), hasta = Math.max(21, con[con.length - 1]);
    const datosH = []; for (let h = desde; h <= hasta; h++) datosH.push({ h, v: horas[h] });
    const pico = datosH.reduce((a, d) => d.v > a.v ? d : a, datosH[0]);
    const h12 = h => (h % 12 || 12) + (h < 12 ? 'a' : 'p');

    // Ventas por día
    const dias = {}; SH.forEach(s => { const k = saleDayKey(s); dias[k] = (dias[k] || 0) + (Number(s.total) || 0); });
    const llaves = Object.keys(dias).sort().slice(-14);
    const graficaDias = llaves.length >= 2 ? `<div><h4 class="font-extrabold text-white text-sm mb-1">📅 Ventas por día</h4>${svgBarras(llaves.map(k => ({ k, v: dias[k] })), d => d.k.slice(8) + '/' + d.k.slice(5, 7), true)}</div>` : '';

    // Formas de pago
    const pagos = {}; SH.forEach(s => { const m = s.method || 'Efectivo'; pagos[m] = (pagos[m] || 0) + (Number(s.total) || 0); });
    const totalPagos = Object.values(pagos).reduce((a, b) => a + b, 0) || 1, colores = ['#10b981', '#38bdf8', '#ffc21a', '#e879f9', '#fde047'];
    let acum = 0; const R = 42, C = 2 * Math.PI * R;
    const arcos = Object.keys(pagos).map((m, i) => { const largo = pagos[m] / totalPagos * C, a = `<circle class="pm-arc" cx="60" cy="60" r="${R}" fill="none" stroke="${colores[i % 5]}" stroke-width="18" stroke-dasharray="${largo} ${C - largo}" stroke-dashoffset="${-acum}" transform="rotate(-90 60 60)"/>`; acum += largo; return a; }).join('');
    const leyenda = Object.keys(pagos).map((m, i) => `<div class="pm-leg"><b style="background:${colores[i % 5]}"></b>${esc(m)} · ${dinero(pagos[m])} (${Math.round(pagos[m] / totalPagos * 100)}%)</div>`).join('');

    // Opiniones
    const cuenta = [0, 0, 0, 0, 0, 0]; todasOp.forEach(r => { const k = Math.max(1, Math.min(5, Math.round(Number(r.stars)) || 1)); cuenta[k]++; });
    const totOp = cuenta.reduce((a, b) => a + b, 0), maxOp = Math.max.apply(null, cuenta) || 1;
    const opiniones = totOp ? `<div><h4 class="font-extrabold text-white text-sm mb-2">⭐ Calificaciones</h4>${[5, 4, 3, 2, 1].map(n => `<div class="flex items-center gap-2 text-xs mb-1"><span class="w-8 text-amber-400 font-black">${n} ★</span><div class="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden"><div style="width:${cuenta[n] / maxOp * 100}%;height:100%;border-radius:99px;background:${n <= 2 ? '#f43f5e' : n === 3 ? '#f59e0b' : '#10b981'};transition:width .8s"></div></div><span class="w-6 text-right text-slate-300 font-bold">${cuenta[n]}</span></div>`).join('')}</div>` : '';

    caja.innerHTML = `<h4 class="font-extrabold text-white text-sm mb-3">📊 Gráficas del periodo</h4>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div><h4 class="font-extrabold text-white text-sm mb-1">🕐 Ventas por hora</h4>${svgBarras(datosH, d => h12(d.h), true)}
          <p class="text-[11px] text-slate-400">${pico && pico.v ? 'Hora pico: <b class="text-amber-300">' + h12(pico.h).replace('a', ' am').replace('p', ' pm') + '</b> con ' + dinero(pico.v) : ''}</p></div>
        ${graficaDias}
        <div><h4 class="font-extrabold text-white text-sm mb-2">💳 Formas de pago</h4><div class="flex items-center gap-4"><svg viewBox="0 0 120 120" style="width:120px;flex:none">${arcos}<text x="60" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">${dinero(totalPagos)}</text></svg><div class="space-y-1.5">${leyenda}</div></div></div>
        ${opiniones}
      </div>`;
  }
  if (typeof window.renderAdminReports === 'function') {
    const base = window.renderAdminReports;
    window.renderAdminReports = function () { const r = base.apply(this, arguments); setTimeout(() => { try { pintarGraficas(); } catch (e) { console.warn('graficas', e); } }, 30); return r; };
  }
})();



// =====================================================================
// ENTREGAR platillos/bebidas: responde al instante y no se pierde el toque
// =====================================================================
(function () {
  if (typeof window.deliverKitchenItem !== 'function') return;
  
  window.deliverKitchenItem = function (tableId, kid, idx) {
    const t = tables.find(x => x.id === tableId);
    const k = t && (t.kitchen || []).find(x => x.id === kid);
    if (!k || !k.items[idx]) return;
    // Entregar ya cuenta como recibido de cocina (no hay que confirmar antes)
    if (k.status === 'ready' && awaitingPickup(k)) { k.receivedAt = new Date().toISOString(); k.receivedBy = currentWaitressSession || t.waiter || ''; }
    const ahora = Date.now();
    if (k.items[idx].delivered) return; // tocar solo marca; para corregir está "Deshacer"
    
    const it = k.items[idx];
    it.delivered = true; it._ft = Math.max(ahora, (it._ft || 0) + 1);
    // 1) Se ve marcado YA, antes de volver a dibujar todo
    try {
      const b = document.querySelector('button[onclick="deliverKitchenItem(' + tableId + ",'" + kid + "'," + idx + ')"]');
      if (b) {
        const on = !!it.delivered, cuadro = b.firstElementChild;
        if (on) { b.style.background = 'rgba(16,185,129,.2)'; b.style.borderColor = '#10b981'; if (cuadro) { cuadro.style.background = '#10b981'; cuadro.style.color = '#020617'; } }
        b.classList.toggle('bg-emerald-500/20', on); b.classList.toggle('border-emerald-500/50', on); b.classList.toggle('text-emerald-200', on);
        if (cuadro) { cuadro.classList.toggle('bg-emerald-500', on); cuadro.classList.toggle('text-slate-950', on); cuadro.classList.toggle('text-transparent', !on); }
      }
    } catch (e) {}
    playUiSound('confirm');
    // 2) Lo pesado (redibujar y guardar) va un instante después
    requestAnimationFrame(() => setTimeout(() => {
      finishKitchenIfDelivered(k);
      quickRenderWaiter();
      try { renderAdminLiveMonitor(); } catch (e) {}
      scheduleSaveRefresh();
    }, 0));
  };

  // Si la pantalla se redibuja justo entre que el dedo baja y sube, el clic se perdía: aquí se rescata
  let pend = null;
  const reg = /deliverKitchenItem\((\d+),'([^']+)',(\d+)\)/;
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest('button[onclick*="deliverKitchenItem"]');
    const m = b && reg.exec(b.getAttribute('onclick'));
    pend = m ? { a: [Number(m[1]), m[2], Number(m[3])], x: e.clientX, y: e.clientY, t: Date.now(), click: false } : null;
  }, true);
  document.addEventListener('click', () => { if (pend) pend.click = true; }, true);
  document.addEventListener('pointercancel', () => { pend = null; }, true);
  document.addEventListener('pointerup', (e) => {
    const p = pend; if (!p) return;
    if (Date.now() - p.t > 800 || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12) { pend = null; return; }
    setTimeout(() => { if (!p.click) window.deliverKitchenItem.apply(null, p.a); if (pend === p) pend = null; }, 80);
  }, true);
})();


// =====================================================================
// MONITOR EN VIVO (admin): gente en las mesas, meseros y cocina
// =====================================================================
(function () {
  if (typeof window.renderFloorPlan !== 'function') return;
  const esc = (s) => escapeHtmlText(String(s == null ? '' : s));
  const money = (n) => '$' + (Number(n) || 0).toLocaleString('es-MX', { maximumFractionDigits: 0 });
  const CARAS = ['🧑', '👩', '👨', '🧔', '👧', '👦', '👵', '🧓'];
  const prev = {}; let sembrado = false;

  // 1) Las personas aparecen sentadas en la mesa (con animación al llegar)
  function decorar() {
    const fp = document.getElementById('admin-floor'); if (!fp) return;
    fp.querySelectorAll('.fp-t').forEach(tile => {
      const m = /focusMonCard\((\d+)\)/.exec(tile.getAttribute('onclick') || ''); if (!m) return;
      const t = tables.find(x => x.id === Number(m[1])); if (!t) return;
      const ocupada = t.status !== 'free', n = ocupada ? Math.min(8, Math.max(1, Number(t.guests) || 2)) : 0;
      const antes = prev[t.id], sig = t.status + '|' + n + '|' + (t.waiter || '') + '|' + (t.calling ? 1 : 0);
      const cambio = sembrado && antes && antes.sig !== sig;
      const desde = !antes || antes.st === 'free' ? 0 : antes.n; // solo "entran" los que no estaban
      if (ocupada) {
        tile.querySelectorAll('.ch').forEach(c => c.remove());
        let gente = '';
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 2 * Math.PI - Math.PI / 2, x = 50 + 57 * Math.cos(a), y = 50 + 57 * Math.sin(a);
          const nuevo = sembrado && cambio && i >= desde;
          gente += `<i class="fp-p${nuevo ? ' pop' : ''}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--d:${(i - desde) * 140}ms">${CARAS[(t.id * 3 + i) % CARAS.length]}</i>`;
        }
        tile.insertAdjacentHTML('afterbegin', `<span class="fp-ppl">${gente}</span>`);
        if (t.waiter && typeof staffAvatarHtml === 'function') tile.insertAdjacentHTML('beforeend', `<span class="fp-w" title="${esc(t.waiter)}">${staffAvatarHtml(t.waiter, 26, true)}</span>`);
      }
      if (cambio && !(antes.st === t.status && antes.n === n && antes.waiter === (t.waiter || ''))) tile.classList.add('fp-flash');
      prev[t.id] = { sig, st: t.status, n, waiter: t.waiter || '' };
    });
    sembrado = true;
  }

  // 2) Meseros y cocina en vivo, debajo del plano
  function vivo() {
    const fp = document.getElementById('admin-floor'); if (!fp) return;
    let box = document.getElementById('pm-live');
    if (!box) { box = document.createElement('div'); box.id = 'pm-live'; }
    if (box.nextElementSibling !== fp) fp.insertAdjacentElement('beforebegin', box); // arriba del plano
    const hoy = localDayKey();
    const ventasHoy = {}; (salesHistory || []).forEach(s => { if (s && s.closedAt && saleDayKey(s) === hoy) ventasHoy[s.waiter] = (ventasHoy[s.waiter] || 0) + (Number(s.total) || 0); });

    // Meseros
    const nombres = new Set((staff || []).filter(s => /mes[eé]r/i.test(s.role || '')).map(s => s.name));
    tables.forEach(t => { if (t.waiter && t.status !== 'free' && t.waiter !== 'Para llevar') nombres.add(t.waiter); });
    const meseros = Array.from(nombres).map(nom => {
      const mias = tables.filter(t => t.waiter === nom && t.status !== 'free');
      const listos = mias.filter(t => (t.kitchen || []).some(k => k.status === 'ready' && !k.receivedAt && k.kind !== 'cancel'));
      const llaman = mias.filter(t => t.calling), cobrar = mias.filter(t => t.status === 'paying');
      const pideDesdeMesa = mias.filter(t => (t.solicitudes || []).some(x => x.st === 'wait' && x.sid === t.sid));
      let est = mias.length ? '☕ Atendiendo ' + mias.length + (mias.length === 1 ? ' mesa' : ' mesas') : '😌 Sin mesas por ahora', cls = mias.length ? 'on' : '';
      if (mias.some(t => tableKitchenState(t) === 'cooking')) est = '👨‍🍳 Esperando a cocina';
      if (cobrar.length) { est = '💳 Cobrando ' + cobrar.map(t => t.name).join(', '); cls = 'alerta'; }
      if (pideDesdeMesa.length) { est = '📲 Pedido nuevo de ' + pideDesdeMesa[0].name; cls = 'alerta'; }
      if (llaman.length) { est = '🙋 La llaman en ' + llaman.map(t => t.name).join(', '); cls = 'alerta'; }
      if (listos.length) { est = '🍽️ Debe recoger en cocina: ' + listos.map(t => t.name).join(', '); cls = 'alerta'; }
      const chips = mias.map(t => `<span class="pm-chip">${esc(t.name)} · ${money(t.items.reduce((s, i) => s + i.price * i.qty, 0))}</span>`).join('');
      return `<div class="pm-mes ${cls}"><div class="pm-av">${typeof staffAvatarHtml === 'function' ? staffAvatarHtml(nom, 44, true) : ''}</div>
        <div class="min-w-0 flex-1"><b>${esc(nom)}</b> <span class="pm-chip" style="margin:0 0 0 4px">Hoy ${money(ventasHoy[nom])}</span><div class="st">${est}</div><div>${chips}</div></div></div>`;
    }).join('');

    // Cocina
    const tks = (typeof allKitchenTickets === 'function' ? allKitchenTickets() : []).filter(x => kitchenNeedsTicket(x.k) && !x.k.receivedAt && x.k.kind !== 'cancel');
    const por = st => tks.filter(x => x.k.status === st).length;
    const lista = tks.slice(0, 5).map(({ t, k }) => {
      const fl = foodItemsOf(k), dn = kitchenDoneCount(k), pct = k.status === 'ready' ? 100 : (fl.length ? Math.round(dn / fl.length * 100) : 0);
      const min = kitchenElapsedMin(k.at), cls = k.status === 'ready' ? 'l' : (k.status === 'cooking' ? 'c' : 'n');
      return `<div class="pm-tk ${cls}"><span class="fl">${cls === 'l' ? '🍽️' : cls === 'c' ? '🔥' : '🆕'}</span>
        <div style="flex:1;min-width:0"><b>${kitchenNumLabel(k.n)} · ${esc(t.name)}</b><div class="bar"><i style="width:${pct}%"></i></div></div>
        <span class="min" style="color:${min >= 20 ? '#fb7185' : min >= 12 ? '#fbbf24' : '#94a3b8'}">${min} min</span></div>`;
    }).join('');

    box.innerHTML = `<div class="pm-box"><h3>🧑‍🍳 Meseros en vivo <small>${meseros ? 'se actualiza solo' : ''}</small></h3>${meseros || '<p class="pm-vacio">Aún no hay meseros registrados.</p>'}</div>
      <div class="pm-box"><h3>🔥 Cocina en vivo <small>${tks.length} por atender</small></h3>
        <div class="pm-cnt"><div class="n"><strong>${por('new')}</strong><span>Nuevos</span></div><div class="c"><strong>${por('cooking')}</strong><span>Cocinando</span></div><div class="l"><strong>${por('ready')}</strong><span>Listos</span></div></div>
        ${lista || '<p class="pm-vacio">La cocina está libre 🎉</p>'}${tks.length > 5 ? `<p class="pm-vacio">y ${tks.length - 5} más…</p>` : ''}</div>`;
  }

  const base = window.renderFloorPlan;
  window.renderFloorPlan = function () {
    const r = base.apply(this, arguments);
    try { decorar(); vivo(); } catch (e) { console.warn('monitor en vivo', e); }
    return r;
  };
  // Los minutos y el avance se refrescan solos aunque nadie toque nada
  setInterval(() => { try { const fp = document.getElementById('admin-floor'); if (fp && fp.offsetParent) vivo(); } catch (e) {} }, 15000);
})();


// =====================================================================
// Monitor del admin: al tocar una mesa del plano se abre una ventana solo con esa mesa
// =====================================================================
(function () {
  let abierta = null, ultimo = '', cerrando = false;
  const quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function contenido() {
    const c = document.getElementById('mon-card-' + abierta);
    return c ? c.outerHTML.replace('id="mon-card-' + abierta + '"', 'data-clon="' + abierta + '"').replace(/\bmon-hl\b/g, '') : '';
  }
  function pintar(forzar) {
    const win = document.getElementById('pm-mesa-win'); if (!win || abierta == null) return;
    const t = tables.find(x => x.id === abierta);
    const html = contenido();
    if (!t || !html) { cerrar(); return; }
    const cuerpo = win.querySelector('.pm-w-body'), cab = win.querySelector('h2');
    if (cab) cab.textContent = t.name + (t.waiter ? ' · ' + t.waiter : '');
    if (forzar || html !== ultimo) {
      const y = cuerpo.scrollTop; ultimo = html;
      cuerpo.innerHTML = html; cuerpo.scrollTop = y;
    }
  }
  function abrir(id) {
    if (!document.getElementById('mon-card-' + id)) return;
    if (abierta != null) { abierta = id; pintar(true); return; }
    abierta = id; ultimo = ''; cerrando = false;
    const win = document.createElement('div'); win.id = 'pm-mesa-win';
    win.innerHTML = '<div class="pm-w-top"><button type="button" onclick="pmMesaCerrar()">← Volver al plano</button><h2></h2><small>Se actualiza en vivo</small></div><div class="pm-w-body"></div>';
    document.body.appendChild(win);
    document.body.style.overflow = 'hidden';
    pintar(true);
    if (!quieto && win.animate) win.animate([{ opacity: 0, transform: 'scale(.94) translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.9,.3,1)' });
    try { history.pushState({ pmMesa: id }, ''); } catch (e) {}
  }
  function cerrar(desdeAtras) {
    const win = document.getElementById('pm-mesa-win'); if (!win || cerrando) return;
    cerrando = true; abierta = null; ultimo = '';
    document.body.style.overflow = '';
    const quitar = () => win.remove();
    if (!quieto && win.animate) win.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.96)' }], { duration: 180 }).onfinish = quitar; else quitar();
    if (!desdeAtras) { try { if (history.state && history.state.pmMesa != null) history.back(); } catch (e) {} }
  }
  window.focusMonCard = abrir;
  window.pmMesaCerrar = () => cerrar(false);
  window.addEventListener('popstate', () => cerrar(true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(false); });

  // Se mantiene al día con lo que pasa en la mesa
  ['renderAdminLiveMonitor', 'refreshAllTableViews'].forEach(n => {
    const base = window[n]; if (typeof base !== 'function') return;
    window[n] = function () { const r = base.apply(this, arguments); setTimeout(() => pintar(false), 60); return r; };
  });
  setInterval(() => { if (abierta != null) pintar(false); }, 1500);
})();