/* Admin: días trabajados (cocina, meseros, etc.) y gastos.
   Se guarda en el dispositivo y en el documento privado de Firebase (campo "nomina"). */
(function () {
  const LS = 'juquila_nomina_v1';
  const SECS = ['emp', 'pago', 'asis', 'gas', 'hist'];
  let D = { emp: {}, pago: {}, asis: {}, gas: {}, hist: {} };
  try { Object.assign(D, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
  let semana = 0, rango = 'semana';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const key = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dinero = (n) => '$' + (Number(n) || 0).toFixed(2);
  const aviso = (m, t) => { try { showToast(m, t); } catch (e) {} };
  const guardarLocal = () => { try { localStorage.setItem(LS, JSON.stringify(D)); } catch (e) { aviso('No se pudo guardar en este dispositivo', 'error'); } };

  function subir(cambios) {
    try {
      if (!cloudDb || !SPLIT_ON) return;
      privRef().set({ nomina: cambios }, { merge: true }).catch(() => aviso('No se pudo guardar en la nube (quedó en este dispositivo)', 'error'));
    } catch (e) {}
  }
  // Cada dato lleva su hora (t): gana siempre el más nuevo
  function poner(sec, k, val) {
    D[sec][k] = Object.assign({}, val, { t: Date.now() });
    guardarLocal(); subir({ [sec]: { [k]: D[sec][k] } });
  }

  function empleados() {
    const lista = (staff || []).filter((s) => s.status === 'active').map((s) => ({ id: 's' + s.id, name: s.name, role: s.role || 'Mesera', fijo: true }));
    Object.entries(D.emp).forEach(([id, e]) => { if (!e.del) lista.push({ id, name: e.name, role: e.role }); });
    return lista.sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name));
  }
  // Días marcados que todavía no se han pagado (de cualquier semana)
  const pendientes = (id) => Object.entries(D.asis).filter(([k, x]) => k.slice(11) === id && x.v > 0 && !x.p);
  function diasSemana() {
    const h = new Date(); h.setHours(12, 0, 0, 0);
    h.setDate(h.getDate() - ((h.getDay() + 6) % 7) + semana * 7); // lunes
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(h); d.setDate(h.getDate() + i); return d; });
  }

  const INPUT = 'bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-amber-500';
  const BTN = 'px-4 py-2.5 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white';
  const BTN2 = 'px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 border border-slate-700 text-slate-300';

  function pintarAsistencia() {
    const box = $('admin-sub-asistencia'); if (!box) return;
    const dias = diasSemana(), hoy = key(new Date());
    const corto = (d) => d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
    let totalPagar = 0;
    const filas = empleados().map((e) => {
      const n = pendientes(e.id).reduce((t, [, x]) => t + x.v, 0);
      const celdas = dias.map((d) => {
        const k = key(d) + '_' + e.id, x = D.asis[k] || {}, v = x.v || 0;
        const color = x.p && v ? 'bg-slate-700 text-slate-400 border-slate-600' : v === 1 ? 'bg-emerald-600 text-white border-emerald-500' : v === 0.5 ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-950 text-slate-600 border-slate-700';
        return `<td class="p-1 text-center"><button type="button" onclick="Nomina.marcar('${k}')" class="w-10 h-10 rounded-lg border font-black ${color}" aria-label="${esc(e.name)} ${corto(d)}">${v === 1 ? '✓' : v === 0.5 ? '½' : '·'}</button></td>`;
      }).join('');
      const pago = (D.pago[e.id] || {}).v || 0; totalPagar += n * pago;
      return `<tr class="border-t border-slate-800"><td class="p-2 min-w-[140px]"><b class="text-white block">${esc(e.name)}</b><span class="text-slate-500 text-[11px]">${esc(e.role)}</span>${e.fijo ? '' : ` <button type="button" onclick="Nomina.quitarEmpleado('${e.id}')" class="text-rose-400 text-[11px] ml-1">Quitar</button>`}${Object.entries(D.hist).filter(([, h]) => h.emp === e.id && !h.del).sort((a, b) => b[1].t - a[1].t).map(([id, h]) => `<span class="mt-1 flex items-center gap-2 whitespace-nowrap"><b class="text-emerald-400">Pagado ${dinero(h.total)}</b><span class="text-slate-500 text-[11px]">${h.day.slice(8)}/${h.day.slice(5, 7)}</span><button type="button" onclick="Nomina.borrarPago('${id}')" class="text-rose-400 text-[11px] font-bold">Borrar</button></span>`).join('')}</td>${celdas}
        <td class="p-2 text-center font-black text-amber-400">${n}</td>
        <td class="p-1"><input type="number" min="0" inputmode="decimal" value="${pago || ''}" placeholder="$" onchange="Nomina.sueldo('${e.id}', this.value)" class="${INPUT} w-24" aria-label="Pago por día de ${esc(e.name)}"></td>
        <td class="p-2 text-right font-black text-emerald-400">${dinero(n * pago)}</td>
        <td class="p-1">${n ? `<button type="button" onclick="Nomina.pagar('${e.id}')" class="${BTN} whitespace-nowrap">Marcar pagado</button>` : ''}</td></tr>`;
    }).join('');
    const th = dias.map((d) => `<th class="p-1 text-center ${key(d) === hoy ? 'text-amber-400' : ''}">${d.toLocaleDateString('es-MX', { weekday: 'short' })}<br>${d.getDate()}</th>`).join('');
    box.innerHTML = `
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h3 class="font-bold text-white text-base">Agregar empleado</h3>
        <div class="flex flex-wrap gap-2">
          <input id="nom-nombre" maxlength="40" placeholder="Nombre" class="${INPUT} flex-1 min-w-[160px]">
          <select id="nom-puesto" class="${INPUT}"><option>Cocina</option><option>Mesero</option><option>Mesera</option><option>Ayudante</option><option>Limpieza</option><option>Caja</option></select>
          <button type="button" onclick="Nomina.agregarEmpleado()" class="${BTN}">Agregar</button>
        </div>
        <p class="text-[11px] text-slate-500">Los meseros registrados en Personal ya aparecen solos.</p>
      </div>
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-bold text-white text-base">Semana del ${corto(dias[0])} al ${corto(dias[6])}</h3>
          <div class="flex gap-2"><button type="button" onclick="Nomina.semana(-1)" class="${BTN2}">Anterior</button><button type="button" onclick="Nomina.semana(0)" class="${BTN2}">Esta semana</button><button type="button" onclick="Nomina.semana(1)" class="${BTN2}">Siguiente</button></div>
        </div>
        <p class="text-[11px] text-slate-400">Toca un día: ✓ trabajó, ½ medio día, otro toque lo borra. En gris: ya pagado.</p>
        <div class="overflow-x-auto"><table class="w-full text-xs text-slate-300"><thead><tr><th class="p-2 text-left">Empleado</th>${th}<th class="p-2">Días por pagar</th><th class="p-2">Pago por día</th><th class="p-2 text-right">A pagar</th><th></th></tr></thead>
          <tbody>${filas || '<tr><td colspan="12" class="p-4 text-slate-500">Agrega a tu primer empleado arriba.</td></tr>'}</tbody></table></div>
        <p class="text-right text-sm text-white">Total por pagar: <b class="text-emerald-400">${dinero(totalPagar)}</b></p>
      </div>
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 text-xs">
        <h3 class="font-bold text-white text-base">Pagos hechos</h3>
        ${Object.entries(D.hist).filter(([, h]) => !h.del).sort((a, b) => b[1].t - a[1].t).slice(0, 30).map(([id, h]) => `<div class="flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2"><span><b class="text-slate-200">${esc(h.name)}</b><span class="block text-[11px] text-slate-500">${h.day}, ${h.dias} día(s)</span></span><span class="flex items-center gap-3"><b class="text-emerald-400">${dinero(h.total)}</b><button type="button" onclick="Nomina.deshacer('${id}')" class="text-slate-500 hover:text-amber-400">Deshacer</button><button type="button" onclick="Nomina.borrarPago('${id}')" class="text-rose-400 hover:text-rose-300">Borrar</button></span></div>`).join('') || '<p class="text-slate-500">Todavía no hay pagos.</p>'}
      </div>`;
  }

  function listaGastos() {
    const hoy = key(new Date());
    const desde = rango === 'hoy' ? hoy : rango === 'semana' ? (() => { const s = semana; semana = 0; const d = key(diasSemana()[0]); semana = s; return d; })() : rango === 'mes' ? hoy.slice(0, 8) + '01' : '';
    const l = Object.entries(D.gas).filter(([, g]) => !g.del).map(([id, g]) => ({ id, day: g.day, c: g.c, a: g.a }));
    // Gastos anotados en Caja (salieron del dinero de la caja)
    Object.keys(storeConfig.cashCount || {}).forEach((day) => ccExpensesOf(day).forEach((g, i) => l.push({ day, c: g.c, a: ccNum(g.a), caja: i })));
    return l.filter((g) => g.day >= desde).sort((a, b) => b.day.localeCompare(a.day));
  }
  function pintarGastos() {
    const box = $('admin-sub-gastos'); if (!box) return;
    const l = listaGastos(), total = l.reduce((t, g) => t + g.a, 0);
    const chips = [['hoy', 'Hoy'], ['semana', 'Esta semana'], ['mes', 'Este mes'], ['todo', 'Todo']]
      .map(([k, t]) => `<button type="button" onclick="Nomina.rango('${k}')" class="${rango === k ? BTN : BTN2}">${t}</button>`).join('');
    box.innerHTML = `
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h3 class="font-bold text-white text-base">Anotar gasto</h3>
        <div class="flex flex-wrap gap-2">
          <input type="date" id="gas-dia" value="${key(new Date())}" class="${INPUT}" aria-label="Fecha">
          <input id="gas-concepto" list="gas-sugeridos" maxlength="40" placeholder="¿Qué se compró? (ej. Coca-Cola)" class="${INPUT} flex-1 min-w-[200px]">
          <datalist id="gas-sugeridos"><option>Coca-Cola</option><option>Refrescos</option><option>Cerveza</option><option>Hielo</option><option>Gas</option><option>Tortillas</option><option>Verduras</option><option>Carne</option><option>Mariscos</option></datalist>
          <input type="number" id="gas-monto" min="0" step="0.01" inputmode="decimal" placeholder="Monto $" class="${INPUT} w-32">
          <button type="button" onclick="Nomina.agregarGasto()" class="${BTN}">Guardar gasto</button>
        </div>
        <label class="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" id="gas-caja"> Se pagó con dinero de la caja (se descuenta en el cuadre de ese día)</label>
      </div>
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div class="flex flex-wrap gap-2">${chips}</div>
        <p class="text-sm text-white">Total gastado: <b class="text-rose-300">${dinero(total)}</b></p>
        <div class="space-y-1.5 text-xs">${l.map((g) => `<div class="flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2">
          <span class="min-w-0"><b class="text-slate-200">${esc(g.c)}</b><span class="block text-[11px] text-slate-500">${g.day}${g.caja !== undefined ? ', de la caja' : ''}</span></span>
          <span class="flex items-center gap-3 shrink-0"><b class="text-rose-300">${dinero(g.a)}</b><button type="button" onclick="Nomina.borrarGasto('${g.caja !== undefined ? '' : g.id}','${g.day}',${g.caja !== undefined ? g.caja : -1})" class="text-slate-500 hover:text-rose-400">Borrar</button></span></div>`).join('') || '<p class="text-slate-500">No hay gastos en este periodo.</p>'}</div>
      </div>`;
  }

  // Vuelve a pintar la pestaña abierta, sin borrar lo que se está escribiendo
  function refrescar() {
    [['admin-sub-asistencia', pintarAsistencia], ['admin-sub-gastos', pintarGastos]].forEach(([id, f]) => {
      const el = $(id);
      if (el && !el.classList.contains('hidden') && !(el.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName))) f();
    });
  }

  window.Nomina = {
    pintarAsistencia, pintarGastos,
    desdeNube(remoto) {
      const r = remoto || {}, pendientes = {};
      SECS.forEach((s) => {
        Object.entries(r[s] || {}).forEach(([k, v]) => { if (!D[s][k] || v.t > D[s][k].t) D[s][k] = v; });
        Object.entries(D[s]).forEach(([k, v]) => { if (!(r[s] || {})[k] || v.t > r[s][k].t) (pendientes[s] = pendientes[s] || {})[k] = v; });
      });
      guardarLocal();
      if (Object.keys(pendientes).length) subir(pendientes); // lo anotado sin internet
      refrescar();
    },
    pagar(id) {
      const e = empleados().find((x) => x.id === id), l = pendientes(id);
      if (!e || !l.length) return;
      const dias = l.reduce((t, [, x]) => t + x.v, 0), total = dias * ((D.pago[id] || {}).v || 0);
      if (!confirm('¿Marcar como pagado a ' + e.name + '? ' + dias + ' día(s), ' + dinero(total))) return;
      const pid = 'p' + Date.now().toString(36);
      l.forEach(([k, x]) => poner('asis', k, { v: x.v, p: pid }));
      poner('hist', pid, { emp: id, name: e.name, day: key(new Date()), dias, total });
      aviso('Pago guardado, la cuenta vuelve a 0', 'success'); pintarAsistencia();
    },
    borrarPago(pid) {
      if (!confirm('¿Borrar este pago? Desaparece de la lista y se quitan sus días en gris. No se puede deshacer.')) return;
      Object.entries(D.asis).filter(([, x]) => x.p === pid).forEach(([k]) => poner('asis', k, { v: 0 }));
      poner('hist', pid, Object.assign({}, D.hist[pid], { del: true })); pintarAsistencia();
    },
    deshacer(pid) {
      if (!confirm('¿Deshacer este pago? Sus días vuelven a quedar por pagar.')) return;
      Object.entries(D.asis).filter(([, x]) => x.p === pid).forEach(([k, x]) => poner('asis', k, { v: x.v }));
      poner('hist', pid, Object.assign({}, D.hist[pid], { del: true })); pintarAsistencia();
    },
    marcar(k) { if ((D.asis[k] || {}).p && D.asis[k].v) return aviso('Ese día ya está pagado. Para cambiarlo, deshaz el pago.', 'warning'); const v = (D.asis[k] || {}).v || 0; poner('asis', k, { v: v === 0 ? 1 : v === 1 ? 0.5 : 0 }); pintarAsistencia(); },
    sueldo(id, v) { poner('pago', id, { v: Math.max(0, parseFloat(v) || 0) }); pintarAsistencia(); },
    semana(n) { semana = n === 0 ? 0 : semana + n; pintarAsistencia(); },
    agregarEmpleado() {
      const name = $('nom-nombre').value.trim();
      if (!name) return aviso('Escribe el nombre del empleado', 'warning');
      poner('emp', 'e' + Date.now().toString(36), { name, role: $('nom-puesto').value }); pintarAsistencia();
    },
    quitarEmpleado(id) {
      if (!confirm('¿Quitar a este empleado de la lista?')) return;
      poner('emp', id, Object.assign({}, D.emp[id], { del: true })); pintarAsistencia();
    },
    rango(r) { rango = r; pintarGastos(); },
    agregarGasto() {
      const day = $('gas-dia').value, c = $('gas-concepto').value.trim(), a = Math.round((parseFloat($('gas-monto').value) || 0) * 100) / 100;
      if (!day || !c || !(a > 0)) return aviso('Pon la fecha, qué se compró y el monto', 'warning');
      if ($('gas-caja').checked) ccSaveExpenses(day, ccExpensesOf(day).concat({ c, a, at: new Date().toISOString() }));
      else poner('gas', 'g' + Date.now().toString(36), { day, c, a });
      aviso('Gasto guardado', 'success'); pintarGastos();
    },
    borrarGasto(id, day, i) {
      if (!confirm('¿Borrar este gasto?')) return;
      if (i >= 0) { const ex = ccExpensesOf(day).slice(); ex.splice(i, 1); ccSaveExpenses(day, ex); }
      else poner('gas', id, Object.assign({}, D.gas[id], { del: true }));
      pintarGastos();
    }
  };
})();