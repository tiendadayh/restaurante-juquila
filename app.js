// --- 1. CONFIGURACIÓN INICIAL Y FIREBASE ---
        // Seguridad: la contraseña anterior ya NO está en el código (solo su huella, para migrar una única vez)
        const LEGACY_ADMIN_HASH = '22fbadae57f3a1e7fe22c6f74394af4a021e8131087b20b3a96e2b9bbfeb1856';
        const PBKDF2_ITER = 210000;
        // Credenciales iniciales de Admin (usuario: admin). Se aplican una sola vez; después se cambian en Admin > "Usuario y contraseña".
        const ADMIN_SEED = { user: 'admin', salt: '2af4d0cf0e347fd04f5b519888afca0d', hash: '62650af27a8ab6afdcfe791fab49cdd7f204ae4872b27446bad9078176fe54d5', iter: 210000 };
        function applyAdminSeed() {
            if (storeConfig.adminSeed === 'v1' && storeConfig.adminAuth && storeConfig.adminAuth.hash && storeConfig.adminAuth.salt) return; // si faltan las credenciales, se restablece el usuario inicial
            storeConfig.adminAuth = { ...ADMIN_SEED, updatedAt: new Date().toISOString() };
            storeConfig.adminSeed = 'v1';
            try { saveData(true); } catch (e) {}
        }
        // 0 = nunca se bloquea solo. Para volver a bloquear: 10 * 60 * 1000 (10 min) y 15 * 60 * 1000 (15 min)
        const ADMIN_IDLE_MS = 0;
        const WAITRESS_IDLE_MS = 0;
        // FIREBASE_CONFIG, FIRESTORE_ROOM_DOC y BUSINESS_NAME vienen de config.js (una copia de ese archivo por cliente)
        const ALERT_CHANNEL_NAME = 'juquila_bill_alerts_v1';
        const ALERT_STORAGE_KEY = 'juquila_pro_v3_last_bill_alert';

        const INITIAL_TABLES = [
            { id: 1, name: 'Mesa 1', code: 'MESA-1', status: 'free', guests: 0, waiter: '', items: [] },
            { id: 2, name: 'Mesa 2', code: 'MESA-2', status: 'free', guests: 0, waiter: '', items: [] },
            { id: 3, name: 'Mesa 3', code: 'MESA-3', status: 'free', guests: 0, waiter: '', items: [] },
            { id: 4, name: 'Mesa 4', code: 'MESA-4', status: 'free', guests: 0, waiter: '', items: [] },
            { id: 5, name: 'Mesa 5', code: 'MESA-5', status: 'free', guests: 0, waiter: '', items: [] },
            { id: 6, name: 'Mesa 6', code: 'MESA-6', status: 'free', guests: 0, waiter: '', items: [] },
            { id: 7, name: 'Mesa 7', code: 'MESA-7', status: 'free', guests: 0, waiter: '', items: [] },
            { id: 8, name: 'Mesa 8', code: 'MESA-8', status: 'free', guests: 0, waiter: '', items: [] }
        ];

        const INITIAL_STAFF = [];

        const MENU_CATEGORIES = [
            { key: "platillos", label: "Platillos", emoji: "🍲", color: "#dc2626" },
            { key: "temporada", label: "Especiales de Temporada", emoji: "🐍", color: "#7c3aed" },
            { key: "mariscos", label: "Mariscos", emoji: "🦐", color: "#c92a22" },
            { key: "carnes", label: "Carnes y Aves", emoji: "🍗", color: "#b45309" },
            { key: "desayunos", label: "Desayunos", emoji: "🍳", color: "#ca8a04" },
            { key: "extras", label: "Extras", emoji: "🥑", color: "#16a34a" },
            { key: "bebidas", label: "Refrescos y Aguas", emoji: "🥤", color: "#0891b2" },
            { key: "cervezas", label: "Cervezas", emoji: "🍺", color: "#d97706" },
            { key: "tragos", label: "Piña Colada y Azulitos", emoji: "🍹", color: "#db2777" }
        ];

        function menuIcon(cat) {
            const c = MENU_CATEGORIES.find(x => x.key === cat) || { emoji: '🍽️', color: '#0ea5e9' };
            const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect width='120' height='120' rx='24' fill='${c.color}'/><text x='60' y='82' font-size='64' text-anchor='middle'>${c.emoji}</text></svg>`;
            return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        }
        function menuCategoryLabel(key) { return (MENU_CATEGORIES.find(x => x.key === key) || { label: key }).label; }

        const MENU_DATA = [
            ["platillos", "Prau Prau", 300, "Caldo en chile rojo con camarones, cuatete, iguana y venado"],
            ["platillos", "Caldo de Chivo", 190, ""],
            ["platillos", "Caldo de Iguana", 200, ""],
            ["platillos", "Mole de Iguana", 200, ""],
            ["platillos", "Iguana al Chingadazo", 200, "Sabor costeño, con chile serrano (salsa bruta)"],
            ["platillos", "Caldo de Venado", 200, ""],
            ["platillos", "Adobo de Venado", 200, ""],
            ["platillos", "Venado en Salsa Ranchera", 200, "Guisado con salsa de jitomate"],
            ["platillos", "Mole de Armadillo", 200, ""],
            ["platillos", "Codorniz (ord. 2 piezas)", 220, "Al mojo de ajo, al chingadazo o a la diabla"],
            ["temporada", "Víbora de Cascabel", 250, "Preparada al gusto"],
            ["temporada", "Mole de Guajolote", 250, ""],
            ["temporada", "Conejo Asado", 230, ""],
            ["temporada", "Mole de Conejo", 230, ""],
            ["temporada", "Bistec de Venado", 250, ""],
            ["mariscos", "Mojarra", 200, "Al ajo o a la diabla"],
            ["mariscos", "Pulpo", 200, "Al mojo de ajo, a la diabla, al chingadazo o enamorado"],
            ["mariscos", "Camarones", 200, "Al mojo de ajo, a la diabla o al chingadazo"],
            ["mariscos", "Caldo de Camarón", 200, ""],
            ["mariscos", "Caldo de Cuatete", 230, ""],
            ["mariscos", "Sopa de Mariscos", 250, "Camarones, pulpo y cuatete"],
            ["mariscos", "Caldo de Camarón con Cuatete", 230, ""],
            ["mariscos", "Filete de Pescado Empanizado", 200, "Empanizado o a la diabla"],
            ["carnes", "Milanesa de Pollo", 150, ""],
            ["carnes", "Pierna de Pollo", 150, "Frita o adobada"],
            ["carnes", "Chuleta de Puerco", 150, "Frita o adobada"],
            ["carnes", "Cecina de Res", 150, "Asada o frita"],
            ["carnes", "Carne de Puerco", 150, "Entomatada"],
            ["desayunos", "Huevos al Gusto", 70, ""],
            ["desayunos", "Sopes (ord. 3 piezas)", 70, "Queso, crema y frijoles"],
            ["desayunos", "Quesadillas (ord. 3 piezas)", 70, "Hechas de queso con epazote"],
            ["extras", "Ord. de Queso", 40, ""],
            ["extras", "Ord. de Frijol", 25, ""],
            ["extras", "Ord. de Arroz", 25, ""],
            ["extras", "Consomé", 50, ""],
            ["extras", "Ord. de Guacamole", 50, ""],
            ["bebidas", "Yoli 500 ml", 30, ""],
            ["bebidas", "Fanta 500 ml", 30, ""],
            ["bebidas", "Fresca 500 ml", 30, ""],
            ["bebidas", "Sidral Mundet 500 ml", 30, ""],
            ["bebidas", "Coca-Cola 500 ml", 30, ""],
            ["bebidas", "Sprite 500 ml", 30, ""],
            ["bebidas", "Agua Natural 600 ml", 30, ""],
            ["bebidas", "Agua Natural 1 L", 35, ""],
            ["bebidas", "Coca-Cola 600 ml", 40, ""],
            ["bebidas", "Coca-Cola Lata", 40, ""],
            ["bebidas", "Power 600 ml", 40, ""],
            ["bebidas", "Delaware 600 ml", 40, ""],
            ["bebidas", "Jarra de Agua de Fruta Natural", 120, "Guanábana y/o maracuyá"],
            ["cervezas", "Corona", 40, ""],
            ["cervezas", "Victoria", 40, ""],
            ["cervezas", "Negra Modelo", 45, ""],
            ["cervezas", "Modelo Especial", 45, ""],
            ["cervezas", "Ultra", 45, ""],
            ["tragos", "Piña Colada", 100, ""],
            ["tragos", "Azulitos", 100, ""]
        ];

        const INITIAL_CATALOG = MENU_DATA.map((m, i) => ({
            id: i + 1,
            sku: 'JUQ-' + String(i + 1).padStart(3, '0'),
            name: m[1],
            category: m[0],
            price: m[2],
            desc: m[3],
            available: true,
            image: menuIcon(m[0])
        }));

        const INITIAL_STORE_CONFIG = {
            businessName: (typeof BUSINESS_NAME !== 'undefined' ? BUSINESS_NAME : 'Mi negocio'),
            hasWifi: false,
            wifiSsid: '',
            wifiPass: '',
            soundAlerts: true,
            kitchenStations: 1,
            kitchenSeq: 0,
            kitchenSeqDay: '',
            prepLog: [],
            bankName: '',
            bankHolder: '',
            bankClabe: ''
        };

        const INITIAL_CLOUD_CONFIG = {
            enabled: false,
            roomId: FIRESTORE_ROOM_DOC,
            firebaseJson: ''
        };

        // --- ESTADO DE LA APLICACIÓN ---
        // Lee un dato guardado; si está dañado, deja una copia aparte y la app sigue abriendo
        function leerGuardado(clave) {
            const texto = localStorage.getItem(clave);
            try { return JSON.parse(texto); }
            catch (e) { try { localStorage.setItem(clave + '_dañado', texto); } catch (_) {} return null; }
        }

        let tables = leerGuardado('juquila_pro_v3_tables') || INITIAL_TABLES;
        let staff = leerGuardado('juquila_pro_v3_staff') || INITIAL_STAFF;
        let catalog = (leerGuardado('juquila_pro_v3_catalog') || INITIAL_CATALOG).map(p => ({
            ...p,
            available: p.available !== false
        }));
        let salesHistory = (leerGuardado('juquila_pro_v3_sales') || []).map(s => ({
            ...s,
            method: s.method || 'Efectivo'
        }));
        let storeConfig = { ...INITIAL_STORE_CONFIG, ...(leerGuardado('juquila_pro_v3_config') || {}) };
        let cloudConfig = { ...INITIAL_CLOUD_CONFIG, ...(leerGuardado('juquila_pro_v3_cloud') || {}) };

        let currentRole = 'waitress';
        let customerLockedMesaCode = '';
        let customerGridMode = true;
        var _custGridTabs = {};
        var _custGridSig = '';
        let kitchenLocked = false;
        let waiterLocked = false;
        let customerPhoneDraft = '';
        let customerCatFilter = 'all', customerNumQ = '', customerMenuOpen = null;
        let currentTicketData = null;
        let cloudSyncStatus = { state: 'connecting', msg: 'Conectando…' };
        let lastCloudErrorToastAt = 0;
        let isAdminUnlocked = (function(){ try { return sessionStorage.getItem('juquila_admin_unlocked') === '1'; } catch(e) { return false; } })();
        let currentWaitressSession = '';
        let activeWaitressTableId = null;
        let pendingCheckoutTableId = null;
        let pendingScanTableId = null;
        let pendingReleaseTableId = null;
        const PAYMENT_METHOD_CASH = 'Efectivo';
        let selectedPaymentMethod = 'Efectivo';
        let checkoutSplitMode = false;
        let checkoutSplitQty = {};
        let checkoutSplitPeople = 2;
        let uploadedBase64Photo = '';
        let printAllTablesMode = false;
        let cloudDb = null;
        let cloudUnsubscribe = null;
        let isApplyingCloudUpdate = false;
        let audioCtxInstance = null;
        let alertChannel = null;
        let lastPlayedAlertId = '';

        // --- NUMERACIÓN DE PLATILLOS (el mismo número en mesera, cliente, admin, cocina, menú impreso y ticket) ---
        let _dishNumKey = '';
        let _dishNumCache = {};
        function dishNumberMap() {
            const key = catalog.map(p => p.sku + ':' + p.category).join('|');
            if (key !== _dishNumKey) {
                const order = MENU_CATEGORIES.map(c => c.key);
                const rank = c => { const i = order.indexOf(c); return i === -1 ? 999 : i; };
                const sorted = catalog.map((p, idx) => ({ p, idx }))
                    .sort((a, b) => rank(a.p.category) - rank(b.p.category) || a.idx - b.idx)
                    .map(o => o.p);
                _dishNumCache = {};
                sorted.forEach((p, i) => { _dishNumCache[p.sku] = i + 1; });
                _dishNumKey = key;
            }
            return _dishNumCache;
        }
        function dishNum(prod) { return (prod && dishNumberMap()[prod.sku]) || ''; }
        function dishNumByItem(item) {
            const m = dishNumberMap();
            if (item && item.sku && m[item.sku]) return m[item.sku];
            const p = item ? catalog.find(c => c.name === item.name) : null;
            return p ? (m[p.sku] || '') : '';
        }
        function catalogByNumber() {
            const m = dishNumberMap();
            return catalog.slice().sort((a, b) => (m[a.sku] || 9999) - (m[b.sku] || 9999));
        }
        function dishBadge(n, big) { return n ? `<span class="dish-num${big ? ' dish-num-lg' : ''}">${n}</span>` : ''; }
        // Versión con estilos en línea para PDF (ticket y menú impreso)
        function dishBadgePrint(n) {
            return n ? `<span style="display:inline-block;min-width:18px;text-align:center;background:#170908;color:#fbbf24;border-radius:5px;padding:1px 5px;font-size:9px;font-weight:900;margin-right:5px;">${n}</span>` : '';
        }
        // Foto del platillo (misma imagen en mesera, cliente, admin y cocina); busca por sku en el catálogo
        // Marco de foto 3:2: la foto se ve COMPLETA y lo que sobra se rellena con la misma foto difuminada
        function dishBgStyle(src) { return src ? `--bg:url('${String(src).replace(/'/g, '%27')}')` : ''; }
        function dishImgHtml(entry, cls) {
            const prod = entry && entry.sku ? catalog.find(p => p.sku === entry.sku) : null;
            const src = (entry && entry.image) || (prod && prod.image) || '';
            const cat = escapeHtmlText((prod && prod.category) || '');
            return `<img src="${escapeHtmlText(src || menuIcon(cat))}" alt="" loading="lazy" class="${cls} dish-fit dish-thumb shrink-0" onerror="this.onerror=null;this.src=menuIcon('${cat}')">`;
        }
        // Foto grande del platillo al tocarla (cliente y mesera)
        function dishZoomSku(sku) {
            const p = catalog.find(x => x.sku === sku); if (!p) return;
            let o = document.getElementById('dish-zoom');
            if (!o) { o = document.createElement('div'); o.id = 'dish-zoom'; o.style.cssText = 'position:fixed;inset:0;z-index:100001;background:rgba(2,6,15,.92);display:flex;align-items:center;justify-content:center;padding:16px;cursor:zoom-out'; o.onclick = () => o.remove(); document.body.appendChild(o); }
            const fb = menuIcon(p.category);
            o.innerHTML = `<div style="max-width:560px;width:100%;background:#170908;border:1px solid #4a2318;border-radius:20px;overflow:hidden" onclick="event.stopPropagation()"><img src="${escapeHtmlText(p.image || fb)}" onerror="this.onerror=null;this.src=menuIcon('${escapeHtmlText(p.category || '')}')" style="width:100%;max-height:60vh;object-fit:contain;background:#0b1220;display:block"><div style="padding:14px 16px;color:#fff"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><b style="font-size:18px">${escapeHtmlText(p.name)}</b><b style="font-size:18px;color:#34d399">$${Number(p.price).toFixed(2)}</b></div>${p.desc ? `<p style="font-size:13px;color:#94a3b8;margin-top:6px;line-height:1.4">${escapeHtmlText(p.desc)}</p>` : ''}<button onclick="document.getElementById('dish-zoom').remove()" style="margin-top:12px;width:100%;padding:10px;border-radius:12px;background:#4a2318;color:#fff;font-weight:800">Cerrar</button></div></div>`;
        }
        function parseDishEntry(raw) {
            const m = String(raw || '').trim().toLowerCase().match(/^(?:(\d{1,2})\s*[x*]\s*)?(\d{1,3})$/);
            if (!m) return null;
            return { qty: m[1] ? Math.max(1, parseInt(m[1], 10)) : 1, num: parseInt(m[2], 10) };
        }
        function prodByNumber(num) {
            const m = dishNumberMap();
            const sku = Object.keys(m).find(k => m[k] === num);
            return sku ? catalog.find(p => p.sku === sku) : null;
        }

        // Escribir el número que pide el cliente ("dame la 10") y agregarlo directo a la comanda
        let waitressNumDraft = '';
        let waitressNumRefocus = false;
        function dishPreviewInfo(raw) {
            if (!String(raw || '').trim()) return { text: 'Escribe el número y pulsa Enter. Para varios: 2*10 (dos del número 10).', cls: 'text-slate-500' };
            const e = parseDishEntry(raw);
            if (!e) return { text: 'Formato: 10  ó  2*10', cls: 'text-amber-400' };
            const p = prodByNumber(e.num);
            if (!p) return { text: `No existe el platillo número ${e.num}`, cls: 'text-rose-400' };
            return { text: `${e.qty > 1 ? e.qty + ' × ' : ''}${e.num} · ${p.name} · $${p.price.toFixed(2)}${isItemAvailable(p) ? '' : ' (AGOTADO)'}`, cls: isItemAvailable(p) ? 'text-emerald-400' : 'text-rose-400' };
        }
        function waitressNumSearchHtml() {
            const pv = dishPreviewInfo(waitressNumDraft);
            return `
                <div class="flex items-center gap-2 bg-slate-950 border border-amber-500/30 rounded-xl p-2">
                    <span class="dish-num dish-num-lg">Nº</span>
                    <input id="waitress-num-input" type="text" inputmode="tel" autocomplete="off" maxlength="6" value="${escAttr(waitressNumDraft)}" placeholder="Número del platillo (ej. 10)" oninput="onWaitressNumInput(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();addDishByNumber();}" class="flex-1 min-w-0 bg-slate-900 border border-slate-700 text-white text-sm font-bold rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500">
                    <button type="button" onclick="addDishByNumber()" class="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg text-xs whitespace-nowrap">AGREGAR</button>
                </div>
                <p id="waitress-num-preview" class="text-[11px] font-semibold min-h-[1rem] ${pv.cls}">${escapeHtmlText(pv.text)}</p>`;
        }
        function onWaitressNumInput(v) {
            waitressNumDraft = String(v || '').replace(/[^0-9xX*\s]/g, '');
            const el = document.getElementById('waitress-num-preview');
            if (el) {
                const pv = dishPreviewInfo(waitressNumDraft);
                el.textContent = pv.text;
                el.className = 'text-[11px] font-semibold min-h-[1rem] ' + pv.cls;
            }
        }
        function addDishByNumber() {
            if (!activeWaitressTableId) { showToast('Primero abre o selecciona una mesa', 'warning'); return; }
            const e = parseDishEntry(waitressNumDraft);
            if (!e) { playUiSound('deny'); showToast('Escribe el número del platillo, ej. 10 (o 2*10 para dos)', 'warning'); return; }
            const prod = prodByNumber(e.num);
            if (!prod) { playUiSound('deny'); showToast(`No existe el platillo número ${e.num}`, 'warning'); return; }
            if (!isItemAvailable(prod)) { addProductSKUToActiveTable(prod.sku); return; }
            waitressNumDraft = '';
            waitressNumRefocus = true;
            addProductSKUToActiveTable(prod.sku);
            if (e.qty > 1) {
                const table = tables.find(t => t.id === activeWaitressTableId);
                const it = table && table.items.find(i => i.sku === prod.sku);
                if (it) {
                    it.qty += e.qty - 1;
                    saveData();
                    refreshAllTableViews();
                    showToast(`+${e.qty - 1} más de ${prod.name}`, 'success');
                }
            }
        }

        // --- COCINA: los pedidos confirmados llegan solos, en orden de llegada ---
        // Cada ticket vive dentro de su mesa (table.kitchen) y viaja con la sincronización en la nube.
        const DRINK_CATS = ['bebidas', 'cervezas', 'tragos'];
        function isDrinkItem(i) {
            if (!i) return false;
            if (typeof i.drink === 'boolean') return i.drink;
            const p = catalog.find(x => x.sku === i.sku);
            return !!(p && DRINK_CATS.includes(p.category));
        }
        // La cocina solo ve lo que hay que cocinar: comida pendiente de entregar
        function kitchenNeedsTicket(k) {
            if (k.kind === 'cancel') return (k.items || []).some(i => !isDrinkItem(i));
            return (k.items || []).some(i => !isDrinkItem(i) && !i.delivered);
        }
        function localDayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
        function kitchenHasOpenTickets() { return tables.some(t => (t.kitchen || []).some(k => k.status !== 'served' && kitchenNeedsTicket(k))); }
        // ---- Seguridad: inicio de sesión del personal + datos privados separados (interruptores en config.js) ----
        const AUTH_ON = (typeof AUTH_ENABLED !== 'undefined' && AUTH_ENABLED === true);
        const SPLIT_ON = (typeof SPLIT_PRIVATE_DATA !== 'undefined' && SPLIT_PRIVATE_DATA === true);
        let cloudAuthUser = null;
        let cloudIsAdmin = false; // la cuenta de Firebase con la que se entró está en la lista de admins
        function pubRef() { return cloudDb.collection('gastropos_rooms').doc(FIRESTORE_ROOM_DOC); }
        function privRef() { return cloudDb.collection('gastropos_private').doc(FIRESTORE_ROOM_DOC); }
        // Documento público (lo lee el cliente por QR): mesas, menú y datos del negocio. Sin ventas ni claves.
        function cloudPublicPayload(tbls) {
            const now = new Date().toISOString();
            if (!SPLIT_ON) return { tables: tbls, staff, catalog, ...salesPayloadField(), storeConfig, updatedAt: now };
            const FV = firebase.firestore.FieldValue;
            const cfg = Object.assign({}, storeConfig);
            cfg.adminAuth = FV.delete();
            return { tables: tbls, catalog, storeConfig: cfg, staff: FV.delete(), salesHistory: FV.delete(), updatedAt: now };
        }
        // Documento privado (solo personal con sesión): meseras (con claves), ventas y clave del admin.
        function cloudPrivatePayload() {
            return { staff, ...salesPayloadField(), adminAuth: storeConfig.adminAuth || null, updatedAt: new Date().toISOString() };
        }
        function applyPrivateCloudData(data) {
            if (!data) return;
            isApplyingCloudUpdate = true;
            try {
                if (Array.isArray(data.staff)) staff = data.staff;
                if (window.Nomina) Nomina.desdeNube(data.nomina);
                if (Array.isArray(data.salesHistory) && salesColBroken) {
                    const _ms = mergeCloudSales(data.salesHistory, storeConfig);
                    salesHistory = _ms.list;
                    if (_ms.pushBack) setTimeout(() => { try { pushStateToFirestore(true); } catch (e) {} }, 500);
                } else if (Array.isArray(data.salesHistory)) absorbLegacySales(data.salesHistory, storeConfig);
                salesDocSeen = true; scheduleSalesSync();
                if (data.adminAuth) storeConfig.adminAuth = data.adminAuth;
                saveData(true);
                populateWaitressSessionSelect();
                refreshAllTableViews();
                renderAdminStaff();
                renderAdminReports();
            } catch (e) { console.error('Error aplicando datos privados', e); }
            finally { isApplyingCloudUpdate = false; }
        }
        function showStaffLogin(auth) {
            let el = document.getElementById('staff-login-overlay');
            if (el) { el.style.display = 'flex'; return; }
            el = document.createElement('div');
            el.id = 'staff-login-overlay';
            el.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#020617;padding:16px;font-family:system-ui,sans-serif';
            el.innerHTML = '<form id="staff-login-form" style="width:100%;max-width:340px;background:#170908;border:1px solid #4a2318;border-radius:20px;padding:24px;color:#fff">'
                + '<div style="text-align:center">' + ((document.getElementById('brand-logo') && document.getElementById('brand-logo').src) ? '<img src="' + document.getElementById('brand-logo').src + '" alt="" style="width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #fbbf24">' : '<span style="font-size:34px">🔐</span>') + '</div>'
                + '<h2 style="text-align:center;font-weight:900;font-size:18px;margin:8px 0 4px">' + escapeHtmlText(storeConfig.businessName || 'Punto de venta') + '</h2>'
                + '<p style="text-align:center;font-size:12px;color:#94a3b8;margin:0 0 16px">Inicia sesión (usuario y contraseña)</p>'
                + '<input id="staff-login-email" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="username" placeholder="Usuario" required style="width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid #6b3a2c;background:#020617;color:#fff;margin-bottom:10px;font-size:16px">'
                + '<div style="position:relative;margin-bottom:10px"><input id="staff-login-pass" type="password" autocomplete="current-password" placeholder="Contraseña" required style="width:100%;box-sizing:border-box;padding:12px 44px 12px 12px;border-radius:12px;border:1px solid #6b3a2c;background:#020617;color:#fff;font-size:16px"><button type="button" id="staff-login-eye" aria-label="Mostrar contraseña" style="position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:0;color:#94a3b8;font-size:18px;padding:8px;cursor:pointer">👁</button></div>'
                + '<p id="staff-login-err" style="color:#fb7185;font-size:12px;min-height:16px;margin:0 0 8px"></p>'
                + '<button type="submit" style="width:100%;padding:12px;border-radius:12px;background:#10b981;color:#020617;font-weight:900;font-size:14px;border:0">Entrar</button>'
                + '</form>';
            document.body.appendChild(el);
            document.getElementById('staff-login-eye').addEventListener('click', () => {
                const i = document.getElementById('staff-login-pass');
                i.type = i.type === 'password' ? 'text' : 'password';
            });
            document.getElementById('staff-login-form').addEventListener('submit', async (ev) => {
                ev.preventDefault();
                const err = document.getElementById('staff-login-err');
                err.textContent = '';
                try {
                    let _u = document.getElementById('staff-login-email').value.trim().toLowerCase();
                    // Sin @: se completa con el dominio interno (no es un correo real)
                    if (_u.indexOf('@') === -1) _u += '@' + ((typeof AUTH_EMAIL_DOMAIN !== 'undefined' && AUTH_EMAIL_DOMAIN) || 'pargo.mx');
                    await auth.signInWithEmailAndPassword(_u, document.getElementById('staff-login-pass').value);
                } catch (e) {
                    const c = e && e.code || '';
                    err.textContent = (c === 'auth/network-request-failed') ? 'Sin conexión a internet.' : (c === 'auth/too-many-requests') ? 'Demasiados intentos. Espera unos minutos.' : 'Usuario o contraseña incorrectos.';
                }
            });
        }
        function staffSignOut() { try { const a = firebase.apps.find(x => x.name === 'juquila_pos_cloud'); if (a) a.auth().signOut().then(() => location.reload()); } catch (e) {} }

        // ---- Folios atómicos en la nube ----
        // El contador vive en un documento aparte y se incrementa con una transacción de Firestore,
        // así dos meseras que confirman al mismo instante NUNCA reciben el mismo folio.
        // Sin internet se usa el contador local (el POS sigue funcionando) y se sincroniza al volver.
        function folioCounterRef() { return cloudDb.collection('gastropos_rooms').doc(FIRESTORE_ROOM_DOC + '__folio'); }
        function _folioTimeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('folio-timeout')), ms)); }
        async function reserveFolio() {
            const today = localDayKey();
            if (typeof cloudDb === 'undefined' || !cloudDb || navigator.onLine === false) return null;
            try {
                const n = await Promise.race([cloudDb.runTransaction(async (tx) => {
                    const ref = folioCounterRef();
                    const snap = await tx.get(ref);
                    let seq = snap.exists ? (Number(snap.data().seq) || 0) : 0;
                    const day = snap.exists ? snap.data().day : '';
                    // Mismo criterio que el reinicio local: nuevo día solo si ya no hay pendientes de ayer
                    if (day !== today && !kitchenHasOpenTickets()) seq = 0;
                    const next = seq + 1;
                    tx.set(ref, { seq: next, day: (day !== today && kitchenHasOpenTickets()) ? day : today, updatedAt: new Date().toISOString() });
                    return next;
                }), _folioTimeout(5000)]);
                return n;
            } catch (e) { console.warn('reserveFolio: usando contador local', e); return null; }
        }
        // Avisa a la nube que ya se usó el folio n (asignado en local/offline) para que nadie más lo reciba
        function bumpCloudFolio(n) {
            try {
                if (typeof cloudDb === 'undefined' || !cloudDb || navigator.onLine === false) return;
                const today = localDayKey();
                cloudDb.runTransaction(async (tx) => {
                    const ref = folioCounterRef();
                    const snap = await tx.get(ref);
                    const cur = snap.exists ? (Number(snap.data().seq) || 0) : 0;
                    const day = snap.exists ? snap.data().day : '';
                    if (day === today && cur >= n) return;
                    tx.set(ref, { seq: Math.max(day === today ? cur : 0, n), day: today, updatedAt: new Date().toISOString() });
                }).catch(() => {});
            } catch (e) {}
        }
        function resetCloudFolio() {
            try {
                if (typeof cloudDb === 'undefined' || !cloudDb) return;
                folioCounterRef().set({ seq: 0, day: localDayKey(), updatedAt: new Date().toISOString() }).catch(() => {});
            } catch (e) {}
        }
        // Numeración nueva cada día: el primer pedido del día es #001 (si queda algo pendiente de ayer, espera)
        function rolloverKitchenSeqIfNewDay() {
            const today = localDayKey();
            if (storeConfig.kitchenSeqDay === today) return;
            if (kitchenHasOpenTickets()) return;
            storeConfig.kitchenSeq = 0;
            storeConfig.kitchenSeqDay = today;
            storeConfig.webSeq = {}; storeConfig.webArrived = {};
        }
        // Pedidos de la web: entran a la misma numeración que las mesas (mesa1, mesa2, web3, mesa4...) cuando el admin los acepta
        function assignWebSeq(id) {
            rolloverKitchenSeqIfNewDay();
            if (!storeConfig.kitchenSeqDay) storeConfig.kitchenSeqDay = localDayKey();
            if (!storeConfig.webSeq) storeConfig.webSeq = {};
            if (storeConfig.webSeq[id]) return storeConfig.webSeq[id];
            storeConfig.kitchenSeq = (storeConfig.kitchenSeq || 0) + 1;
            storeConfig.webSeq[id] = storeConfig.kitchenSeq;
            bumpCloudFolio(storeConfig.kitchenSeq);
            saveData();
            return storeConfig.webSeq[id];
        }
        function webArrivedGet(id) { return !!(storeConfig.webArrived && storeConfig.webArrived[id]); }
        function webArrivedSet(id) { if (!storeConfig.webArrived) storeConfig.webArrived = {}; storeConfig.webArrived[id] = new Date().toISOString(); saveData(); }
        // La cocina no puede cobrarse mientras haya platillos de la mesa sin terminar
        function kitchenPendingForTable(table) {
            return (table.kitchen || []).some(k => k.kind !== 'cancel' && k.status !== 'served' && k.status !== 'ready' && kitchenNeedsTicket(k));
        }
        function prepStatsFor(day) {
            const l = (storeConfig.prepLog || []).filter(x => x.day === day);
            const avg = f => l.length ? Math.round(l.reduce((a, x) => a + (x[f] || 0), 0) / l.length * 10) / 10 : 0;
            const slow = l.slice().sort((a, b) => b.total - a.total)[0] || null;
            return { count: l.length, wait: avg('wait'), cook: avg('cook'), total: avg('total'), slow };
        }
        function kitchenTimingText(k) {
            if (k.kind === 'cancel') return '';
            const mm = (a, b) => Math.max(0, Math.round((b - a) / 60000));
            if (k.status === 'new') return ' · ⏳ esperando';
            if (k.status === 'cooking' && k.startedAt) return ` · 🔥 cocinando ${mm(new Date(k.startedAt), Date.now())} min`;
            if ((k.status === 'ready') && k.startedAt && k.readyAt && !k.drinksOnly) return ` · ✅ tardó ${mm(new Date(k.startedAt), new Date(k.readyAt))} min en cocina`;
            return '';
        }
        function kitchenOrdersToday() { return storeConfig.kitchenSeqDay === localDayKey() ? (storeConfig.kitchenSeq || 0) : 0; }
        function queueKitchenTicket(table, items, kind, note, reservedFolio) {
            if (!items || !items.length) return;
            rolloverKitchenSeqIfNewDay();
            if (!storeConfig.kitchenSeqDay) storeConfig.kitchenSeqDay = localDayKey();
            // Folio por CLIENTE: se asigna en la primera comanda de la mesa y se conserva hasta que pague / se libere
            const _today = localDayKey();
            if (!(table.folioN > 0) || table.folioDay !== _today) {
                if (reservedFolio > 0) {
                    storeConfig.kitchenSeq = reservedFolio; // folio ya reservado de forma atómica en la nube
                } else {
                    storeConfig.kitchenSeq = (storeConfig.kitchenSeq || 0) + 1;
                    bumpCloudFolio(storeConfig.kitchenSeq);
                }
                storeConfig.kitchenSeqDay = _today;
                table.folioN = storeConfig.kitchenSeq;
                table.folioDay = _today;
            }
            const n = table.folioN;
            if (!Array.isArray(table.kitchen)) table.kitchen = [];
            table.kitchen.push({
                id: 'K' + n + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
                n: n,
                kind: kind || 'order',
                note: note || '',
                round: (table.kitchen.filter(x => (x.kind || 'order') === 'order').length + 1),
                at: new Date().toISOString(),
                status: 'new',
                tableName: table.name,
                waiter: table.waiter || '',
                guests: table.guests || 0,
                items: items.map(i => ({ sku: i.sku, name: i.name, qty: i.qty, notes: i.notes || '', num: dishNumByItem(i), drink: isDrinkItem(i) }))
            });
            // Solo bebidas: no pasan por cocina, quedan listas para que la mesera las lleve
            const _k = table.kitchen[table.kitchen.length - 1];
            if (_k.items.every(i => i.drink)) {
                if (_k.kind === 'cancel') { _k.status = 'served'; _k.servedAt = _k.at; }
                else { _k.status = 'ready'; _k.readyAt = _k.at; _k.startedAt = _k.at; _k.drinksOnly = true; }
            }
        }
        // Número de ronda real = cuántos pedidos (no cancelaciones) lleva la mesa, contando este.
        // Antes se usaba un contador guardado que podía quedar con valores viejos y marcar "volvió a pedir" en el primer pedido.
        function kitchenRoundOf(t, k) {
            try {
                const list = (t.kitchen || []).filter(x => (x.kind || 'order') === 'order').slice().sort((a, b) => kTime(a.at) - kTime(b.at));
                const i = list.findIndex(x => x.id === k.id);
                return i >= 0 ? i + 1 : (k.round || 1);
            } catch (e) { return k.round || 1; }
        }
        function kTime(at) { const t = new Date(at).getTime(); return isNaN(t) ? 0 : t; }
        function kitchenNumLabel(n) { return '#' + String(((Number(n) || 1) - 1) % 999 + 1).padStart(3, '0'); }
        function kitchenElapsedMin(iso) { return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000)); }
        function allKitchenTickets() {
            const list = [];
            tables.forEach(t => (t.kitchen || []).forEach(k => { if (k.status !== 'served') list.push({ t, k }); }));
            list.sort((a, b) => kTime(a.k.at) - kTime(b.k.at));
            return list;
        }
        function tableKitchenState(table) {
            const act = (table.kitchen || []).filter(k => k.status !== 'served' && k.kind !== 'cancel');
            if (act.some(k => k.status === 'ready')) return 'ready';
            if (act.some(k => k.status === 'cooking')) return 'cooking';
            if (act.some(k => k.status === 'new')) return 'new';
            return '';
        }
        function webQueueRaw() { try { return (typeof window.llvKitchenOrders === 'function' ? window.llvKitchenOrders() : []).slice().sort((a, b) => kTime(a.at) - kTime(b.at)); } catch (e) { return []; } }
        function webKitchenEntries(tk, selfId) {
            const out = [];
            webQueueRaw().forEach(w => {
                if (selfId && ('W' + w.id) === selfId) return;
                out.push({ t: { id: 0, name: 'WEB · ' + w.name }, k: { id: 'W' + w.id, n: w.n, at: w.at, kind: 'order', status: w.status === 'preparando' ? 'cooking' : 'new', items: [] } });
            });
            return out;
        }
        window.kitchenWebBlocker = function (wid) {
            const me = webQueueRaw().find(w => w.id === wid);
            if (!me || me.status === 'preparando') return null;
            return kitchenBlocker({ id: 'W' + wid, n: me.n, at: me.at, kind: 'order', status: 'new' });
        };
        // Prioridad: no se puede empezar un pedido mientras haya uno anterior sin terminar
        function kitchenBlocker(k) {
            if (!k || k.kind === 'cancel') return null;
            const n = Math.max(1, Math.min(3, Number(storeConfig.kitchenStations) || 1));
            const tk = allKitchenTickets().filter(x => x.k.id !== k.id && x.k.kind !== 'cancel' && kitchenNeedsTicket(x.k) && (x.k.status === 'new' || x.k.status === 'cooking'));
            const act = tk.concat(webKitchenEntries(tk, k.id));
            const before = x => kTime(x.k.at) < kTime(k.at);
            // 1) hay un pedido anterior que aún no se empieza: ese va primero
            const waiting = act.find(x => x.k.status === 'new' && before(x));
            if (waiting) return waiting;
            // 2) todas las cocinas están ocupadas: espera a que termine la más antigua
            const cooking = act.filter(x => x.k.status === 'cooking');
            if (cooking.length >= n) return cooking[0];
            return null;
        }
        function cycleKitchenStations() {
            const n = (Math.max(1, Math.min(3, Number(storeConfig.kitchenStations) || 1)) % 3) + 1;
            storeConfig.kitchenStations = n;
            saveData(true);
            renderKitchenView();
            showToast(n === 1 ? 'Una cocina: se prepara un pedido a la vez' : `${n} cocinas: se pueden preparar ${n} pedidos a la vez, siempre en orden de llegada`, 'info');
        }
        function setKitchenStatus(tableId, kid, status) {
            const t = tables.find(x => x.id === tableId);
            const k = t && (t.kitchen || []).find(x => x.id === kid);
            if (!k) return;
            const now = new Date().toISOString();
            if (status === 'ready' && k.kind !== 'cancel' && !kitchenAllDone(k)) { showToast('Marca ✓ todos los platillos antes de dar LISTO', 'warning'); return; }
            if (status === 'cooking' && k.status !== 'new') return;
            if (status === 'cooking') { const b = kitchenBlocker(k); if (b) { showToast(`Primero termina ${kitchenNumLabel(b.k.n)} · ${b.t.name}`, 'warning'); return; } }
            k.status = status;
            if (status === 'cooking') k.startedAt = now;
            if (status === 'ready') {
                k.readyAt = now; if (!k.startedAt) k.startedAt = now; foodItemsOf(k).forEach(i => { i.done = true; i._ft = Math.max(Date.now(), (i._ft || 0) + 1); });
                if (k.kind !== 'cancel' && !k.drinksOnly) {
                    const m = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / 6000) / 10);
                    if (!Array.isArray(storeConfig.prepLog)) storeConfig.prepLog = [];
                    storeConfig.prepLog.push({ day: localDayKey(), n: k.n, table: t.name, wait: m(k.at, k.startedAt), cook: m(k.startedAt, k.readyAt), total: m(k.at, k.readyAt), dishes: foodItemsOf(k).reduce((a, i) => a + (i.qty || 1), 0) });
                    if (storeConfig.prepLog.length > 500) storeConfig.prepLog = storeConfig.prepLog.slice(-500);
                }
            }
            if (status === 'served') { k.servedAt = now; if (k.kind !== 'cancel') (k.items || []).forEach(i => { i.delivered = true; i._ft = Math.max(Date.now(), (i._ft || 0) + 1); }); }
            saveData();
            refreshAllTableViews();
            playUiSound(status === 'ready' ? 'confirm' : 'tick');
        }
        // --- AVANCE DE COCINA (el cocinero palomea cada platillo; es distinto de "entregado") ---
        function foodItemsOf(k) { return (k.items || []).filter(i => !isDrinkItem(i)); }
        function kitchenAllDone(k) { return foodItemsOf(k).every(i => i.done || k.status === 'ready' || k.status === 'served'); }
        function kitchenDoneCount(k) { return foodItemsOf(k).filter(i => i.done || k.status === 'ready' || k.status === 'served').length; }
        function toggleKitchenItemDone(tableId, kid, idx) {
            const t = tables.find(x => x.id === tableId);
            const k = t && (t.kitchen || []).find(x => x.id === kid);
            if (!k || !k.items[idx] || k.status !== 'cooking') return;
            k.items[idx].done = !k.items[idx].done; k.items[idx]._ft = Math.max(Date.now(), (k.items[idx]._ft || 0) + 1);
            saveData();
            refreshAllTableViews();
            playUiSound('tick');
        }
        function itemDoneQty(table, sku) {
            let n = 0;
            (table.kitchen || []).forEach(k => { if (k.kind !== 'cancel' && k.status === 'cooking') (k.items || []).forEach(i => { if (i.sku === sku && i.done && !i.delivered) n += i.qty; }); });
            return n;
        }
        // --- ENTREGA AL CLIENTE (la marca la mesera, platillo por platillo) ---
        function awaitingPickup(k) { return k.kind !== 'cancel' && !k.drinksOnly && foodItemsOf(k).length > 0 && !k.receivedAt; }
        function confirmKitchenPickup(tableId, kid) {
            const t = tables.find(x => x.id === tableId);
            const k = t && (t.kitchen || []).find(x => x.id === kid);
            if (!k || k.status !== 'ready' || k.receivedAt) return;
            k.receivedAt = new Date().toISOString();
            k.receivedBy = currentWaitressSession || t.waiter || '';
            saveData();
            refreshAllTableViews();
            playUiSound('confirm');
        }
        function pickedUpHtml() {
            const list = [];
            tables.forEach(t => (t.kitchen || []).forEach(k => { if (k.receivedAt && Date.now() - new Date(k.receivedAt).getTime() < 10 * 60000) list.push({ t, k }); }));
            if (!list.length) return '';
            list.sort((a, b) => String(b.k.receivedAt).localeCompare(String(a.k.receivedAt)));
            return `<div style="grid-column:1/-1" class="rounded-2xl border border-emerald-500/30 p-3 text-xs"><p class="font-black text-emerald-300 mb-1">🤝 Recibidos por meseras (últimos 10 min)</p>`
                + list.slice(0, 5).map(({ t, k }) => `<p class="text-slate-300">${kitchenNumLabel(k.n)} · ${escapeHtmlText(t.name)} · ${escapeHtmlText(k.receivedBy || '')} · ${new Date(k.receivedAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</p>`).join('') + '</div>';
        }
        function finishKitchenIfDelivered(k) {
            if ((k.items || []).length && k.items.every(i => i.delivered)) {
                k.status = 'served';
                k.servedAt = new Date().toISOString();
                if (!k.readyAt) k.readyAt = k.servedAt;
            }
        }
        function deliverKitchenItem(tableId, kid, idx) {
            const t = tables.find(x => x.id === tableId);
            const k = t && (t.kitchen || []).find(x => x.id === kid);
            if (!k || !k.items[idx]) return;
            if (!isDrinkItem(k.items[idx]) && awaitingPickup(k)) { showToast('Primero confirma que recibiste el pedido de cocina', 'warning'); return; }
            // Anti doble toque: un segundo toque casi inmediato en el mismo platillo se ignora (antes lo desmarcaba)
            const _gk = tableId + '|' + kid + '|' + idx, _now = Date.now();
            window.__delivGuard = window.__delivGuard || {};
            if (_now - (window.__delivGuard[_gk] || 0) < 700) return;
            window.__delivGuard[_gk] = _now;
            k.items[idx].delivered = !k.items[idx].delivered; k.items[idx]._ft = Math.max(Date.now(), (k.items[idx]._ft || 0) + 1);
            finishKitchenIfDelivered(k);
            quickRenderWaiter();
            try { renderAdminLiveMonitor(); } catch (e) {}
            scheduleSaveRefresh();
            playUiSound('confirm');
        }
        function undoKitchenDelivery(tableId, kid, idx) {
            const t = tables.find(x => x.id === tableId);
            const k = t && (t.kitchen || []).find(x => x.id === kid);
            const i = k && k.items[idx];
            if (!i || !i.delivered) return;
            i.delivered = false; i._ft = Math.max(Date.now(), (i._ft || 0) + 1);
            saveData();
            refreshAllTableViews();
            playUiSound('confirm');
        }
        function deliverKitchenAll(tableId, kid) {
            const t = tables.find(x => x.id === tableId);
            const k = t && (t.kitchen || []).find(x => x.id === kid);
            if (!k) return;
            if (k.status === 'ready' && awaitingPickup(k)) { k.receivedAt = new Date().toISOString(); k.receivedBy = currentWaitressSession || t.waiter || ''; }
            (k.items || []).filter(i => isDrinkItem(i) || i.done || k.status === 'ready').forEach(i => { i.delivered = true; i._ft = Math.max(Date.now(), (i._ft || 0) + 1); });
            finishKitchenIfDelivered(k);
            saveData();
            refreshAllTableViews();
            playUiSound('confirm');
        }
        function itemDeliveredQty(table, sku) {
            let n = 0;
            (table.kitchen || []).forEach(k => { if (k.kind !== 'cancel') (k.items || []).forEach(i => { if (i.sku === sku && i.delivered) n += i.qty; }); });
            return n;
        }
        function itemReadyQty(table, sku) {
            let n = 0;
            (table.kitchen || []).forEach(k => { if (k.kind !== 'cancel' && k.status === 'ready') (k.items || []).forEach(i => { if (i.sku === sku && !i.delivered) n += i.qty; }); });
            return n;
        }
        // Notas del platillo: las ya confirmadas viajan en los tickets de cocina; las nuevas viven en item.notes
        function itemNoteParts(table, item) {
            const parts = [];
            ((table && table.kitchen) || []).forEach(k => { if (k.kind === 'cancel') return; (k.items || []).forEach(i => { if (i.sku === item.sku && i.notes) parts.push({ qty: i.qty, text: i.notes }); }); });
            if (item.notes) parts.push({ qty: getPendingQty(item), text: item.notes, pending: true });
            return parts;
        }
        function itemNotesHtml(table, item, cls) {
            const p = itemNoteParts(table, item); if (!p.length) return '';
            const single = p.length === 1 && p[0].qty === item.qty;
            return p.map(x => `<p class="${cls || 'text-[10px] text-amber-300 italic font-semibold'}">📝 ${single ? '' : x.qty + '× '}${escapeHtmlText(x.text)}${x.pending ? ' (por confirmar)' : ''}</p>`).join('');
        }
        function itemKitchenBadgesHtml(table, item) {
            if (!table || !item) return '';
            const del = Math.min(item.qty, itemDeliveredQty(table, item.sku));
            const rdy = Math.min(item.qty - del, itemReadyQty(table, item.sku));
            const dn = Math.min(item.qty - del - rdy, itemDoneQty(table, item.sku));
            return (dn > 0 ? `<span class="inline-block mt-0.5 mr-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-orange-500/15 text-orange-300 border border-orange-500/30">✓ ${dn} hecho${dn > 1 ? 's' : ''} en cocina</span>` : '') + (del > 0 ? `<span class="inline-block mt-0.5 mr-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-500 text-slate-950">✓ ${del} entregado${del > 1 ? 's' : ''}</span>` : '')
                 + (rdy > 0 ? `<span class="inline-block mt-0.5 mr-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">🍽️ ${rdy} listo${rdy > 1 ? 's' : ''} en cocina</span>` : '');
        }

        function kitchenCardHtml(x) {
            const t = x.t, k = x.k;
            const mins = kitchenElapsedMin(k.at);
            const isCancel = k.kind === 'cancel';
            const timeCls = k.status === 'ready'
                ? 'bg-emerald-500/20 text-emerald-300'
                : (mins >= 20 ? 'bg-rose-500/30 text-rose-200 animate-pulse' : (mins >= 10 ? 'bg-amber-500/25 text-amber-200' : 'bg-emerald-500/20 text-emerald-300'));
            const tl = (isCancel || k.status === 'ready') ? '' : (mins >= 20 ? 'red' : (mins >= 10 ? 'amber' : 'green'));
            const border = isCancel ? 'border-rose-500/70 bg-rose-950/40'
                : (k.status === 'ready' ? 'border-emerald-500/50 bg-emerald-950/20'
                : (k.status === 'cooking' ? 'border-orange-500/60 bg-orange-950/20' : 'border-amber-500/60 bg-slate-900'));
            const hora = new Date(k.at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
            const idxItems = (k.items || []).map((i, idx) => ({ i, idx }));
            const foodRows = idxItems.filter(x => !isDrinkItem(x.i)).map(({ i, idx }) => `
                <div class="flex items-start gap-3 py-2 border-b border-slate-800/80 last:border-0 ${i.done ? 'opacity-60' : ''}">
                    <span class="text-2xl font-black text-white w-12 shrink-0 text-right">${i.qty}×</span>
                    ${dishImgHtml(i, 'w-24 rounded-xl border border-slate-700')}
                    <div class="min-w-0 flex-1">
                        <p class="text-base font-extrabold text-white leading-tight ${i.done ? 'line-through' : ''}">${dishBadge(i.num, true)} ${escapeHtmlText(i.name)}</p>
                        ${dishDescHtml(i.sku, 'mt-0.5 text-[11px] text-slate-400 leading-snug')}
                        ${i.notes ? `<p class="mt-1 inline-block px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-black">📝 ${escapeHtmlText(i.notes)}</p>` : ''}
                    </div>
                    ${isCancel || k.status === 'new' ? '' : `<button type="button" ${k.status === 'cooking' ? `onclick="toggleKitchenItemDone(${t.id},'${k.id}',${idx})"` : 'disabled'} class="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center text-lg font-black border ${(i.done || k.status === 'ready') ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-900 text-slate-500 border-slate-600'}" title="Platillo preparado">✓</button>`}
                </div>`).join('');
            const drinkItems = idxItems.filter(x => isDrinkItem(x.i));
            const drinkRows = drinkItems.length ? `
                <div class="mt-1 rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-2">
                    <p class="text-[10px] font-extrabold text-cyan-300 uppercase tracking-wider mb-1">🍺 Bebidas · las lleva la mesera, no se cocinan</p>
                    ${drinkItems.map(({ i }) => `<p class="text-xs font-bold ${i.delivered ? 'text-emerald-400 line-through opacity-70' : 'text-slate-300'}">${i.qty}× ${escapeHtmlText(i.name)}${i.delivered ? ' ✓ entregada' : ''}</p>`).join('')}
                </div>` : '';
            const rows = foodRows + drinkRows;
            const btn = (st, label, cls) => `<button onclick="setKitchenStatus(${t.id},'${k.id}','${st}')" class="flex-1 py-3 ${cls} text-white font-black rounded-xl text-sm shadow-md">${label}</button>`;
            let actions;
            if (isCancel) actions = btn('served', 'ENTERADO', 'bg-rose-600 hover:bg-rose-500');
            else if (k.status === 'new') {
                const b = kitchenBlocker(k);
                actions = b
                    ? `<p class="flex-1 text-center text-xs font-bold text-amber-300 py-2">⏳ En espera · primero termina ${kitchenNumLabel(b.k.n)} (${escapeHtmlText(b.t.name)})</p>`
                    : btn('cooking', '🔥 EMPEZAR', 'bg-orange-600 hover:bg-orange-500');
            }
            else if (k.status === 'cooking') {
                const fl = foodItemsOf(k), dn = fl.filter(i => i.done).length;
                actions = dn >= fl.length
                    ? btn('ready', '✅ ¡LISTO!', 'bg-emerald-600 hover:bg-emerald-500')
                    : `<button disabled class="flex-1 py-3 bg-slate-800 text-slate-500 font-black rounded-xl text-sm cursor-not-allowed">✅ LISTO · palomea todo (${dn}/${fl.length})</button>`;
            }
            else actions = '<p class="flex-1 text-center text-xs font-bold text-emerald-300 py-2">✅ Listo · esperando que la mesera confirme que lo recibió</p>';
            return `
                <div class="rounded-2xl border-2 ${border} p-3 shadow-xl${tl ? ' k-sem k-sem-' + tl : ''}">
                    <div class="flex items-start justify-between gap-2 pb-2 border-b border-slate-800">
                        <div class="min-w-0">
                            <div class="flex flex-wrap items-baseline gap-x-2">
                                <span class="text-3xl font-black text-amber-400">${kitchenNumLabel(k.n)}</span>
                                <span class="text-xl font-black text-white">${escapeHtmlText(t.name)}</span>
                            </div>
                            ${isCancel ? '' : (kitchenRoundOf(t, k) > 1
                                ? `<span class="inline-block mt-1 px-2 py-0.5 rounded-md bg-yellow-400 text-slate-950 text-[11px] font-black">🟡 VOLVIÓ A PEDIR (pedido ${kitchenRoundOf(t, k)})</span>`
                                : '<span class="inline-block mt-1 px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[11px] font-black">🟢 NUEVO</span>')}
                            <p class="text-[11px] text-slate-400 font-semibold">${staffAvatarHtml(k.waiter || t.waiter, 26, true)}${escapeHtmlText(k.waiter || t.waiter || '')}${t.guests ? ' · ' + t.guests + ' pers.' : ''} · ${hora}${kitchenTimingText(k)}</p>
                        </div>
                        <span class="px-2 py-1 rounded-lg text-xs font-black whitespace-nowrap ${timeCls}"><i class="fa-regular fa-clock mr-1"></i>${mins} min</span>
                    </div>
                    ${isCancel ? `<p class="mt-2 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-black">🚫 CANCELAR / NO PREPARAR${k.note ? ' · ' + escapeHtmlText(k.note) : ''}</p>`
                        : (k.note ? `<p class="mt-2 px-3 py-1 rounded-lg bg-sky-700/60 text-sky-100 text-[11px] font-bold">${escapeHtmlText(k.note)}</p>` : '')}
                    ${tl ? `<div class="k-sembar" title="Tiempo de espera"><i style="width:${Math.min(100, Math.round(mins / 20 * 100))}%"></i></div>` : ''}
                    <div class="py-1">${rows}</div>
                    <div class="flex gap-2 pt-2">${actions}</div>
                </div>`;
        }
        function renderKitchenView() {
            const board = document.getElementById('kitchen-board');
            if (!board) return;
            const all = allKitchenTickets().filter(x => kitchenNeedsTicket(x.k) && !x.k.receivedAt);
            const webCards = (key) => { try { return (typeof window.llvKitchenCards === 'function') ? window.llvKitchenCards(key) : []; } catch (e) { return []; } };
            const cols = [
                { key: 'new', title: '🆕 Nuevos', hint: 'Por empezar' },
                { key: 'cooking', title: '🔥 En preparación', hint: 'En la estufa' },
                { key: 'ready', title: '✅ Listos', hint: 'Esperando a la mesera' }
            ];
            const counts = {};
            cols.forEach(c => { counts[c.key] = all.filter(x => x.k.status === c.key).length + webCards(c.key).length; });
            const cnt = document.getElementById('kitchen-counters');
            const _ns = Math.max(1, Math.min(3, Number(storeConfig.kitchenStations) || 1));
            const _late = all.filter(x => x.k.status !== 'ready' && x.k.kind !== 'cancel' && kitchenElapsedMin(x.k.at) >= 20).length;
            if (cnt) cnt.innerHTML = `
 <span class="k-semlegend"><b class="g"></b>menos de 10 min <b class="a"></b>10–20 <b class="r"></b>más de 20</span>
                ${_late ? `<span class="px-2.5 py-1 rounded-full bg-rose-500/25 text-rose-200 border border-rose-500/50 font-black animate-pulse">⚠️ ${_late} con retraso</span>` : ''}
                <span class="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 font-bold">Pedidos hoy ${kitchenOrdersToday()}</span>
                ${(() => { const st = prepStatsFor(localDayKey()); return st.count ? `<span class="px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 font-bold">⏱ Prom. cocina ${st.cook} min · total ${st.total} min</span>` : ''; })()}
                <button type="button" onclick="cycleKitchenStations()" class="px-2.5 py-1 rounded-full bg-slate-800 text-slate-200 border border-slate-600 font-bold" title="Cuántos pedidos se preparan a la vez">👨‍🍳 Cocinas: ${_ns}</button>
                <span class="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">Nuevos ${counts.new}</span>
                <span class="px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30">En preparación ${counts.cooking}</span>
                <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Listos ${counts.ready}</span>`;
            board.innerHTML = cols.map(col => {
                const entries = all.filter(x => x.k.status === col.key).map(x => ({ at: kTime(x.k.at), html: kitchenCardHtml(x) }))
                    .concat(webCards(col.key).map(w => ({ at: kTime(w.at), html: w.html })))
                    .sort((a, b) => a.at - b.at);
                const cards = entries;
                return `
                    <div class="space-y-3">
                        <div class="flex items-center justify-between px-1">
                            <h3 class="text-sm font-black text-white uppercase tracking-wider">${col.title} <span class="text-slate-400">(${cards.length})</span></h3>
                            <span class="text-[10px] text-slate-500 font-semibold">${col.hint}</span>
                        </div>
                        ${cards.length ? cards.map(c => c.html).join('') : '<div class="py-8 text-center text-xs text-slate-600 border border-dashed border-slate-800 rounded-2xl">Sin pedidos</div>'}
                    </div>`;
            }).join('');
            board.insertAdjacentHTML('beforeend', pickedUpHtml());
            if (window.Nomina) board.insertAdjacentHTML('afterbegin', Nomina.totalPreparar());
            try { kitchenLateAlert(all); } catch (e) {}
        }
        // Aviso (una sola vez por pedido) cuando un pedido cruza los 20 minutos
        const _kLateSeen = {};
        function kitchenLateAlert(all) {
            const ids = {};
            all.forEach(x => {
                const k = x.k; if (k.status === 'ready' || k.kind === 'cancel') return;
                const m = kitchenElapsedMin(k.at); ids[k.id] = 1;
                if (m >= 20 && !_kLateSeen[k.id]) {
                    _kLateSeen[k.id] = 1;
                    if (currentRole === 'kitchen') {
                        showToast(`⏰ ${x.t.name} lleva ${m} min esperando`, 'warning');
                        if (storeConfig.soundAlerts) { try { alertChime(); } catch (e) {} }
                    }
                }
            });
            Object.keys(_kLateSeen).forEach(id => { if (!ids[id]) delete _kLateSeen[id]; });
        }

        // --- Menú Accesos (Mesera / Cocina / Vista Cliente / Para llevar) y menú Enlaces ---
        function placePanel(ev, id) {
            if (ev) ev.stopPropagation();
            const p = document.getElementById(id), b = ev && ev.currentTarget; if (!p) return;
            const open = p.classList.contains('hidden');
            ['access-menu-panel', 'links-menu-panel'].forEach(x => { const e = document.getElementById(x); if (e) e.classList.add('hidden'); });
            if (!open) return;
            p.classList.remove('hidden');
            const r = b.getBoundingClientRect(), w = p.offsetWidth || 240;
            p.style.top = (r.bottom + 8) + 'px';
            p.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';
        }
        function toggleAccessMenu(ev) { placePanel(ev, 'access-menu-panel'); }
        function toggleLinksMenu(ev) { placePanel(ev, 'links-menu-panel'); }
        function closeTeamMenu() { const p = document.getElementById('access-menu-panel'); if (p) p.classList.add('hidden'); }
        function closeLinksMenu() { const p = document.getElementById('links-menu-panel'); if (p) p.classList.add('hidden'); }
        function copyTeamLink(vista) { copyKitchenLink(vista); closeTeamMenu(); }
        function updateTeamMenuBtn() {
            const bb = document.getElementById('back-admin-btn');
            if (bb) bb.style.display = (isAdminUnlocked && currentRole !== 'admin' && !waiterLocked && !kitchenLocked && !customerLockedMesaCode) ? 'flex' : 'none';
            [['waitress', 'role-btn-waitress'], ['kitchen', 'role-btn-kitchen'], ['customer', 'role-btn-customer']].forEach(x => { const e = document.getElementById(x[1]); if (e) e.classList.toggle('team-active', currentRole === x[0]); });
        }
        document.addEventListener('click', function (e) {
            const am = document.getElementById('access-menu'); if (am && !am.contains(e.target)) closeTeamMenu();
            const lm = document.getElementById('links-menu'); if (lm && !lm.contains(e.target)) closeLinksMenu();
        });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeTeamMenu(); closeLinksMenu(); } });
        let _accW = window.innerWidth; window.addEventListener('resize', function () { if (window.innerWidth === _accW) return; _accW = window.innerWidth; closeTeamMenu(); closeLinksMenu(); }); // en el celular la barra del navegador cambia el alto y cerraba el menú window.addEventListener('scroll', function () { closeTeamMenu(); closeLinksMenu(); }, true);

        // La barra de abajo (teléfono) se esconde cuando no tiene ningún botón visible
        (function () {
            function sync() {
                const nav = document.getElementById('role-nav'); if (!nav) return;
                const any = Array.from(nav.children).some(el => el.tagName === 'BUTTON' && getComputedStyle(el).display !== 'none');
                if (nav.classList.contains('nav-empty') === !any) return;
                nav.classList.toggle('nav-empty', !any);
                document.body.classList.toggle('nav-empty', !any);
            }
            function start() {
                const nav = document.getElementById('role-nav'); if (!nav) return;
                new MutationObserver(sync).observe(nav, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
                sync(); setTimeout(sync, 800);
            }
            if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
        })();
        function copyWaiterLink() { copyKitchenLink('mesero'); }
        function copyKitchenLink(vista) {
            vista = (typeof vista === 'string') ? vista : 'cocina';
            const base = getEffectiveBaseUrl();
            if (!base) { showToast('Para tener enlace, el sistema debe estar publicado en internet (no abierto como archivo)', 'warning'); return; }
            const url = base + (base.includes('?') ? '&' : '?') + 'vista=' + vista;
            const done = () => showToast(vista === 'mesero' ? 'Enlace de meseras copiado. Mándalo por WhatsApp al celular de cada mesera' : 'Enlace copiado. Ábrelo en la tablet o pantalla de la cocina', 'success');
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => prompt('Copia este enlace:', url));
            else prompt('Copia este enlace:', url);
        }

        // Avisos: pedido nuevo (suena en cocina) y pedido listo (suena a la mesera / admin)
        let kitchenSeen = null;
        function checkKitchenChanges() {
            const nowMap = {};
            const fresh = [], ready = [], started = [], progressed = [];
            tables.forEach(t => (t.kitchen || []).forEach(k => {
                const dc = foodItemsOf(k).filter(i => i.done).length;
                nowMap[k.id] = { s: k.status, d: dc, r: !!k.receivedAt };
                if (!kitchenSeen) return;
                const recent = (Date.now() - new Date(k.at).getTime()) < 120000;
                if (!(k.id in kitchenSeen)) {
                    if (k.status === 'new' && recent) fresh.push({ t, k });
                } else {
                    const prev = kitchenSeen[k.id] || {};
                    if (k.receivedAt && !prev.r && currentRole === 'kitchen' && !customerLockedMesaCode) {
                        showToast(`🤝 ${escapeHtmlText(k.receivedBy || 'La mesera')} recibió ${kitchenNumLabel(k.n)} · ${escapeHtmlText(t.name)}`, 'success');
                        if (storeConfig.soundAlerts) alertChime();
                    }
                    if (prev.s !== 'ready' && k.status === 'ready' && k.kind !== 'cancel') ready.push({ t, k });
                    else if (prev.s === 'new' && k.status === 'cooking' && k.kind !== 'cancel') started.push({ t, k });
                    else if (k.status === 'cooking' && dc > (prev.d || 0)) progressed.push({ t, k, dc });
                }
            }));
            kitchenSeen = nowMap;
            if (customerLockedMesaCode) return;
            if (currentRole === 'kitchen' && fresh.length) {
                const names = fresh.map(x => x.t.name).join(', ');
                showToast(`🆕 Pedido nuevo: ${names}`, 'info');
                if (storeConfig.soundAlerts) { alertChime(); alertSpeak('Nuevo pedido, ' + names); }
            }
            if (currentRole !== 'kitchen') {
                const st = started.filter(x => canViewTable(x.t));
                if (st.length) {
                    const names = st.map(x => x.t.name).join(', ');
                    showToast(`🔥 Cocina empezó a preparar: ${names}`, 'info');
                    if (storeConfig.soundAlerts) alertChime();
                }
                progressed.filter(x => canViewTable(x.t)).forEach(x => showToast(`✓ ${x.t.name}: ${x.dc} de ${foodItemsOf(x.k).length} platillos listos en cocina`, 'info'));
                const mine = ready.filter(x => canViewTable(x.t));
                if (mine.length) {
                    const names = mine.map(x => x.t.name).join(', ');
                    showToast(`🍽️ Pedido listo en cocina: ${names}`, 'success');
                    if (storeConfig.soundAlerts) { alertChime(); alertSpeak('Pedido listo, ' + names); }
                }
            }
        }
        function waiterKitchenStripHtml(table) {
            const act = (table.kitchen || []).filter(k => k.status !== 'served' && k.kind !== 'cancel').sort((a, b) => (a.n || 0) - (b.n || 0));
            if (!act.length) return '';
            const lbl = { new: ['Enviado a cocina', 'text-amber-200 bg-amber-500/10 border-amber-500/30'], cooking: ['En preparación 🔥', 'text-orange-200 bg-orange-500/10 border-orange-500/30'], ready: ['¡LISTO PARA LLEVAR! 🍽️', 'text-emerald-100 bg-emerald-500/15 border-emerald-500/50'] };
            return `<div class="space-y-2">` + act.map(k => {
                const l = lbl[k.status] || lbl.new;
                const wait = awaitingPickup(k);
                const pend = (k.items || []).filter(i => !i.delivered && (isDrinkItem(i) || ((i.done || k.status === 'ready')))).length;
                const fl = foodItemsOf(k);
                const prog = (!k.drinksOnly && k.status === 'cooking' && fl.length) ? ` · ${kitchenDoneCount(k)} de ${fl.length} listos` : '';
                const rows = (k.items || []).map((i, idx) => {
                    const can = true; // el mesero puede marcar aunque cocina no haya tocado "listo"
                    const hecho = !i.delivered && !isDrinkItem(i) && (i.done || k.status === 'ready');
                    return `<div class="flex gap-1">
                    <button type="button" ${can ? `onclick="deliverKitchenItem(${table.id},'${k.id}',${idx})"` : 'disabled'} class="flex-1 min-w-0 flex items-center gap-2 text-left px-2 py-1.5 rounded-lg border ${i.delivered ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200' : (can ? 'bg-slate-950/60 border-slate-700 text-slate-200' : 'bg-slate-950/30 border-slate-800 text-slate-500 cursor-not-allowed')}">
                        <span class="w-6 h-6 rounded-md shrink-0 flex items-center justify-center text-xs font-black ${i.delivered ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-transparent border border-slate-600'}">✓</span>
                        <span class="text-xs font-bold">${i.qty}× ${dishBadge(i.num)}${escapeHtmlText(i.name)}${i.notes ? ` <span class="text-amber-300 italic">📝 ${escapeHtmlText(i.notes)}</span>` : ''}${isDrinkItem(i) && !i.delivered ? ' <span class="text-cyan-300">🍺 llévala ya</span>' : ''}${i.delivered ? ' · entregado' : (hecho ? ' <span class="text-emerald-300">· ✅ listo en cocina, llévalo</span>' : (!i.delivered && !isDrinkItem(i) ? (k.status === 'ready' ? ' · confirma que lo recibiste' : ' · 🔥 en preparación') : ''))}</span>
                    </button>${i.delivered ? `<button type="button" onclick="undoKitchenDelivery(${table.id},'${k.id}',${idx})" class="shrink-0 px-2 rounded-lg border border-slate-600 text-slate-300 text-[10px] font-bold">↩ Deshacer</button>` : ''}</div>`; }).join('');
                return `<div class="border rounded-xl p-2.5 space-y-1.5 ${l[1]}">
                    <p class="text-xs font-extrabold"><i class="fa-solid fa-fire-burner mr-1.5"></i>${k.drinksOnly ? 'Bebidas · listas para llevar 🍺' : `Cocina ${kitchenNumLabel(k.n)} · ${l[0]}${prog}`}</p>
                    ${wait && k.status === 'ready' ? `<button type="button" onclick="confirmKitchenPickup(${table.id},'${k.id}')" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg text-sm">🤝 YA RECIBÍ EL PEDIDO DE COCINA</button>` : ''}
                    <div class="space-y-1">${rows}</div>
                    ${pend > 1 ? `<button type="button" onclick="deliverKitchenAll(${table.id},'${k.id}')" class="w-full py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-lg text-[11px]">✓ MARCAR TODO ENTREGADO</button>` : ''}
                    <p class="text-[10px] opacity-70">Toca cada platillo al entregarlo al cliente.</p>
                </div>`;
            }).join('') + `</div>`;
        }
        function customerProgress(table) {
            let tot = 0, dn = 0;
            (table.kitchen || []).filter(k => k.status === 'cooking' && k.kind !== 'cancel').forEach(k => { tot += foodItemsOf(k).length; dn += kitchenDoneCount(k); });
            return tot ? ` · ${dn} de ${tot} platillos listos` : '';
        }
        function customerKitchenHtml(table) {
            const ks = (table.kitchen || []).filter(k => k.kind !== 'cancel');
            if (!ks.length) return '';
            const act = ks.filter(k => k.status !== 'served');
            const rank = { new: 1, cooking: 2, ready: 3 };
            const step = act.length ? Math.min.apply(null, act.map(k => rank[k.status] || 1)) : 4;
            const anyReady = act.some(k => k.status === 'ready');
            const msgs = { 1: '👨‍🍳 Tu pedido ya está en cocina', 2: '🔥 Tu pedido se está preparando' + (tableKitchenState(table) === 'cooking' ? customerProgress(table) : ''), 3: '🍽️ ¡Tu pedido está listo! Ya te lo llevan', 4: '✅ Tu pedido fue entregado. ¡Buen provecho!' };
            const labels = ['Enviado', 'Cocinando', 'Listo', 'Entregado'];
            const good = step >= 3;
            const cls = good ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-orange-500/10 border-orange-500/30 text-orange-200';
            const segs = labels.map((lb, i) => `<div><div class="h-1.5 rounded-full ${i + 1 <= step ? (good ? 'bg-emerald-400' : 'bg-orange-400') : 'bg-slate-700'} ${i + 1 === step && step < 4 ? 'animate-pulse' : ''}"></div><p class="text-[9px] mt-1 text-center font-bold ${i + 1 <= step ? 'text-slate-200' : 'text-slate-600'}">${lb}</p></div>`).join('');
            return `<div class="border rounded-2xl p-3 text-xs font-bold ${cls}"><p class="text-[10px] uppercase tracking-wider opacity-70 mb-1">Seguimiento de tu pedido</p><p>${msgs[step]}</p>${window.Nomina ? Nomina.espera(table) : ''}${anyReady && step < 3 ? '<p class="mt-1 text-emerald-300">🍽️ Ya hay platillos listos, enseguida te los llevan</p>' : ''}<div class="grid grid-cols-4 gap-1.5 mt-3">${segs}</div></div>`;
        }
        function customerTicketBtnHtml(table) {
            if (!table || table.items.length === 0) return '';
            return `<button onclick="openCustomerTicket()" class="w-full py-3 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2"><i class="fa-solid fa-file-invoice"></i> VER MI CUENTA</button>`;
        }
        function openCustomerTicket() {
            const t = getCustomerTable();
            if (t && customerSessionGate(t) !== 'ok') return;
            if (t) openTicketModalForTable(t.id);
        }
        function setTicketShareVisibility() {
            const cust = currentRole === 'customer', wait = currentRole === 'waitress';
            const sb = document.getElementById('ticket-share-block');
            if (sb) sb.classList.toggle('hidden', cust || wait);
            const dl = document.getElementById('btn-download-ticket-pdf');
            if (dl) dl.classList.toggle('hidden', wait || cust);
        }

        // --- WHATSAPP: normalizar y mostrar números ---
        function normalizePhone(raw) {
            const d = String(raw || '').replace(/\D/g, '');
            if (d.length === 10) return '52' + d;
            if (d.length === 13 && d.startsWith('521')) return '52' + d.slice(3);
            if (d.length >= 11 && d.length <= 15) return d;
            return null;
        }

        function formatPhoneDisplay(p) {
            if (!p) return '';
            if (p.length === 12 && p.startsWith('52')) {
                return `+52 ${p.slice(2, 5)} ${p.slice(5, 8)} ${p.slice(8)}`;
            }
            return '+' + p;
        }

        // --- TRADUCCIÓN DE ESTADOS A ESPAÑOL ---
        function getTableStatusLabel(status) {
            if (status === 'free') return 'Libre';
            if (status === 'occupied') return 'Ocupada';
            if (status === 'paying') return 'Cuenta pedida';
            return 'Libre';
        }

        function isItemAvailable(prod) {
            return prod && prod.available !== false;
        }

        function getEffectiveBaseUrl() {
            if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
                return `${window.location.origin}${window.location.pathname}`;
            }
            return '';
        }

        function buildTableCustomerUrl(tableCode) {
            const base = getEffectiveBaseUrl();
            if (!base) return tableCode;
            const sep = base.includes('?') ? '&' : '?';
            return `${base}${sep}mesa=${encodeURIComponent(tableCode)}`;
        }

        function applyUrlMesaParamIfPresent() {
            try {
                const params = new URLSearchParams(window.location.search);
                if ((params.get('vista') || '').trim().toLowerCase() === 'cocina') {
                    kitchenLocked = true;
                    document.body.classList.add('kitchen-locked');
                    switchRole('kitchen');
                    return;
                }
                if ((params.get('vista') || '').trim().toLowerCase() === 'mesero') {
                    waiterLocked = true;
                    document.body.classList.add('waiter-locked');
                    switchRole('waitress');
                    return;
                }
                const mesaParam = (params.get('mesa') || '').trim().toUpperCase();
                if (!mesaParam) return;
                customerLockedMesaCode = mesaParam;
                document.body.classList.add('customer-locked');
                switchRole('customer');
            } catch (e) {}
        }

        function getCustomerTable() {
            if (customerLockedMesaCode) {
                const m = customerLockedMesaCode;
                return tables.find(t =>
                    t.code.toUpperCase() === m ||
                    t.name.toUpperCase() === m ||
                    `MESA-${m}` === t.code.toUpperCase()
                ) || null;
            }
            const tableId = parseInt(document.getElementById('customer-table-select').value) || tables[0]?.id;
            return tables.find(t => t.id === tableId) || tables[0];
        }

        // --- AISLAMIENTO POR SERVICIO: el cliente anterior no ve al siguiente ---
        function customerClaimKey(table) { return 'juquila_csid_' + String(table.code || table.id); }
        function customerSessionGate(table) {
            if (!customerLockedMesaCode || !table) return 'ok';
            const key = customerClaimKey(table);
            let claim = '';
            try { claim = localStorage.getItem(key) || ''; } catch (e) {}
            if (table.status === 'free') {
                if (claim && claim !== 'ended') { try { localStorage.setItem(key + '_last', claim); localStorage.setItem(key, 'ended'); } catch (e) {} claim = 'ended'; }
                return claim === 'ended' ? 'ended-free' : 'ok';
            }
            if (!table.sid) return 'ok';
            if (!claim) return table.pin ? 'needpin' : 'ok';
            if (claim !== table.sid && claim !== 'ended') { try { localStorage.setItem(key + '_last', claim); } catch (e) {} }
            return claim === table.sid ? 'ok' : 'ended';
        }
        function customerPinGateHtml(table) {
            return `
                <div class="cv-pin">
                    <div class="cv-pin-ic"><i class="fa-solid fa-lock"></i></div>
                    <h3 class="cv-title">Bienvenido</h3>
                    <p class="cv-pin-help">Escribe el código de 4 números que te dio tu mesera para ver tu cuenta y pedir desde tu celular.</p>
                    <input id="customer-join-pin" type="tel" inputmode="numeric" maxlength="4" autocomplete="one-time-code" placeholder="····" aria-label="Código de 4 números"
                        oninput="this.value=this.value.replace(/[^0-9]/g,'').slice(0,4); if(this.value.length===4) joinCustomerTable()"
                        onkeydown="if(event.key==='Enter')joinCustomerTable()" class="cv-pin-input">
                    <button onclick="joinCustomerTable()" class="cv-pin-btn">Ver mi mesa</button>
                    <p class="cv-pin-foot">Si vienen varios en la mesa, todos usan el mismo código.</p>
                </div>`;
        }
        // --- TICKET PDF PARA EL CLIENTE DE MESA (QR): solo el suyo, y él decide si lo descarga ---
        function customerLastSale(table) {
            try {
                if (!table) return null;
                const last = localStorage.getItem(customerClaimKey(table) + '_last') || '';
                if (!last) return null;
                const lim = Date.now() - 24 * 3600 * 1000;
                const list = salesHistory.filter(x => x.sid === last && x.closedAt && new Date(x.closedAt).getTime() > lim);
                if (list.length) { list.sort((a, b) => new Date(b.closedAt) - new Date(a.closedAt)); return list[0]; }
                // Respaldo: la copia local de su cuenta (el cliente no lee las ventas del documento privado)
                const sk = 'juquila_csnap_' + String(table.code || table.id);
                const snap = JSON.parse(localStorage.getItem(sk) || 'null');
                if (!snap || snap.sid !== last || !(snap.items || []).length) return null;
                if (!snap.endedAt) { snap.endedAt = new Date().toISOString(); localStorage.setItem(sk, JSON.stringify(snap)); }
                if (new Date(snap.endedAt).getTime() < lim) return null;
                const lp = (table.lastPay && table.lastPay.sid === snap.sid) ? table.lastPay : (snap.paid || null);
                // Mesa liberada sin cobrar: no hay ticket. El pago se recuerda en el celular aunque la mesa se vuelva a abrir.
                if (!lp) return null;
                if (!snap.paid) { snap.paid = lp; localStorage.setItem(sk, JSON.stringify(snap)); }
                return { id: 'SNAP:' + snap.sid, snap: true, sid: snap.sid, closedAt: (lp && lp.at) || snap.endedAt, tableName: snap.tableName, guests: snap.guests,
                    waiter: snap.waiter, folioNum: snap.folioN, method: (lp && lp.method) || snap.method || 'Efectivo', items: snap.items, total: (lp && lp.total != null) ? lp.total : snap.total,
                    received: (lp && lp.received != null) ? lp.received : null, change: lp ? (lp.change || 0) : 0 };
            } catch (e) { return null; }
        }
        function customerTicketBlockHtml(table) {
            const sale = customerLastSale(table);
            if (!sale) return '';
            return `<div class="bg-slate-900 border border-emerald-500/30 rounded-2xl p-4 space-y-2 text-center mb-3">
                <p class="text-xs font-bold text-slate-200">🧾 ¿Quieres tu ticket en PDF?</p>
                <button onclick="customerGetTicket('${sale.id}')" class="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2"><i class="fa-solid fa-file-arrow-down"></i> DESCARGAR MI TICKET PDF</button>
            </div>`;
        }
        function openTicketModalForSnap(sale) {
            const closed = new Date(sale.closedAt);
            currentTicketData = {
                kind: 'venta', tableId: null, saleFolio: sale.id, businessName: storeConfig.businessName || ('' + NEG.nombre + ''),
                tableName: sale.tableName, guests: sale.guests, waiter: sale.waiter, folio: (sale.folioNum ? kitchenNumLabel(sale.folioNum) : 'Mesa'), method: sale.method || 'Efectivo',
                dateStr: closed.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
                timeStr: closed.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
                when: closed.toLocaleString('es-MX'), items: sale.items || [], total: sale.total, received: (sale.received != null ? sale.received : null), change: sale.change || 0
            };
            renderTicketSheet(currentTicketData);
            setTicketShareVisibility();
            openModal('modal-ticket-receipt');
            scheduleTicketPdfPrefetch();
        }
        async function customerGetTicket(folio) {
            if (String(folio).indexOf('SNAP:') === 0) { const _t = getCustomerTable(), _s = customerLastSale(_t); if (!_s) return; openTicketModalForSnap(_s); }
            else openTicketModalForSale(folio);
            await new Promise(r => setTimeout(r, 450));
            try { await downloadTicketPDF(); } catch (e) {}
            closeModal('modal-ticket-receipt');
        }
        function askCustomerTicket(sale) {
            try {
                if (!sale || document.getElementById('cust-ask-tk')) return;
                const k = 'juquila_tk_ask_' + sale.id;
                try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) {}
                const d = document.createElement('div');
                d.id = 'cust-ask-tk';
                d.style.cssText = 'position:fixed;inset:0;z-index:100003;background:rgba(2,8,20,.78);display:flex;align-items:center;justify-content:center;padding:16px';
                d.innerHTML = '<div style="width:100%;max-width:360px;background:#170908;border:1px solid #4a2318;border-radius:22px;padding:22px;text-align:center;color:#fff;box-shadow:0 24px 60px rgba(0,0,0,.6)"><div style="font-size:40px">🧾</div><h3 style="margin:6px 0 4px;font-size:20px;font-weight:900">¡Pago recibido!</h3><p style="margin:0 0 16px;font-size:14px;color:#94a3b8">¿Quieres descargar tu ticket en PDF?</p><button id="cust-tk-yes" style="display:block;width:100%;padding:13px;border-radius:14px;background:#10b981;color:#052e1f;font-weight:900;font-size:15px;margin-bottom:8px;border:0">Sí, descargar PDF</button><button id="cust-tk-no" style="display:block;width:100%;padding:12px;border-radius:14px;background:#26100c;color:#cbd5e1;font-weight:800;font-size:14px;border:0">No, gracias</button></div>';
                document.body.appendChild(d);
                document.getElementById('cust-tk-yes').onclick = function () { d.remove(); customerGetTicket(sale.id); };
                document.getElementById('cust-tk-no').onclick = function () { d.remove(); };
            } catch (e) {}
        }
        function customerFarewellHtml(table) {
            const canJoin = table.status !== 'free';
            const _ls = customerLastSale(table);
            return `<div id="customer-farewell" data-join="${canJoin ? 1 : 0}" data-tk="${_ls ? _ls.id : ''}">
                <div class="py-10 px-4 text-center space-y-3">
                    <div class="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-3xl">🙏</div>
                    <h3 class="text-lg font-black text-white">¡Gracias por tu visita!</h3>
                    <p class="text-xs text-slate-400">Tu servicio en ${escapeHtmlText(table.name)} ya terminó. Esperamos verte pronto.</p>
                </div>
                ${canJoin ? `
                <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                    <p class="text-xs font-bold text-slate-300">¿Quieres pedir algo más o llegó alguien nuevo a la mesa?</p>
                    <p class="text-[10px] text-slate-500">Escribe el código de 4 dígitos que te da tu mesera.</p>
                    <div class="flex gap-2">
                        <input id="customer-join-pin2" type="tel" inputmode="numeric" maxlength="4" placeholder="0000" class="flex-1 min-w-0 bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white text-center text-sm font-black tracking-[0.4em] focus:outline-none focus:border-emerald-500">
                        <button onclick="joinCustomerTable()" class="px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl">Entrar</button>
                    </div>
                </div>` : `
                <div class="bg-slate-900 border border-dashed border-slate-700 rounded-2xl p-4 space-y-2 text-center">
                    <p class="text-xs font-bold text-slate-300">¿Quieres pedir algo más?</p>
                    <p class="text-[11px] text-slate-400 leading-snug">Avisa a tu mesera: ella vuelve a abrir tu mesa y te da un <b class="text-sky-300">código de 4 dígitos</b>. En cuanto lo haga, aquí mismo aparecerá el espacio para escribirlo.</p>
                </div>`}
                <a href="?vista=llevar" class="block text-center text-[11px] font-bold text-sky-300 py-3">🥡 ¿Prefieres pedir para llevar? Toca aquí</a>
                </div>`;
        }
        // Bienvenida animada cuando el cliente pone bien su código
        function showCustomerWelcome(mesa) {
            const old = document.getElementById('pargo-welcome'); if (old) old.remove();
            const d = document.createElement('div'); d.id = 'pargo-welcome';
            const logo = (document.getElementById('brand-logo') || {}).src || 'logo.jpg';
            d.innerHTML = '<img alt="" src="' + logo + '"><div class="wl-check"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
            const h = document.createElement('h2'); h.textContent = '¡Bienvenido a ' + (mesa || 'tu mesa') + '!';
            const p = document.createElement('p'); p.textContent = 'Abriendo tu cuenta en vivo';
            d.appendChild(h); d.appendChild(p); document.body.appendChild(d);
            setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 600); }, 1500);
        }
        function joinCustomerTable() {
            const t = getCustomerTable();
            const v = ((document.getElementById('customer-join-pin') || document.getElementById('customer-join-pin2'))?.value || '').trim();
            if (!t || !t.pin || v !== String(t.pin)) {
                playUiSound('deny'); showToast('Código incorrecto', 'error');
                const pe = document.getElementById('customer-join-pin');
                if (pe) { pe.classList.remove('cv-shake'); void pe.offsetWidth; pe.classList.add('cv-shake'); pe.value = ''; pe.focus(); }
                return;
            }
            try { localStorage.setItem(customerClaimKey(t), t.sid); } catch (e) {}
            showCustomerWelcome(t.name);
            setTimeout(renderCustomerView, 350);
        }

        // --- INICIALIZACIÓN ---
        window.addEventListener('DOMContentLoaded', () => {
            setupAlertListeners();
            startLiveClock();
            syncStoreConfigInputs();
            syncCloudConfigInputs();
            updateSoundToggleUI();
            populateWaitressSessionSelect();
            renderWaitressTablesList();
            renderWaitressOrderPanel();
            renderPayingTablesBanner();
            try {
                if (isAdminUnlocked && sessionStorage.getItem('juquila_current_role') === 'admin') switchRole('admin');
                else if (sessionStorage.getItem('juquila_current_role') === 'kitchen' && !/[?&]vista=/.test(location.search)) switchRole('kitchen');
            } catch (e) {}
            renderAdminLiveMonitor();
            renderAdminStaff();
            renderAdminTables();
            renderAdminCatalog();
            renderAdminReports();
            populatePrintDropdown();
            populateCustomerDropdown();
            applyUrlMesaParamIfPresent();
            try { applyAdminSeed(); } catch (e) {}
            updateRoleNavVisibility();
            initFirebaseSync();
            setTimeout(optimizeStoredPhotos, 8000);
            setInterval(() => { if (currentRole === 'kitchen') renderKitchenView(); }, 15000);
        });

        function unlockAudioContextOnce() {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) {
                    if (!audioCtxInstance) audioCtxInstance = new AudioCtx();
                    if (audioCtxInstance.state === 'suspended') {
                        audioCtxInstance.resume();
                    }
                }
            } catch (e) {}
        }

        document.addEventListener('pointerdown', unlockAudioContextOnce, { passive: true });
        document.addEventListener('keydown', unlockAudioContextOnce, { passive: true });

        // --- SONIDOS DE INTERFAZ (agregar, quitar, error, confirmar). Se silencian con el botón "Alertas" ---
        function playUiSound(kind) {
            if (!storeConfig.soundAlerts) return;
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!audioCtxInstance) audioCtxInstance = new AudioCtx();
                const ctx = audioCtxInstance;
                if (ctx.state === 'suspended') ctx.resume();
                const t0 = ctx.currentTime;
                const patterns = {
                    add: [{ f: 660, d: 0.07, t: 0 }, { f: 990, d: 0.11, t: 0.06 }],
                    remove: [{ f: 520, d: 0.07, t: 0 }, { f: 340, d: 0.13, t: 0.06 }],
                    deny: [{ f: 200, d: 0.12, t: 0 }, { f: 160, d: 0.17, t: 0.11 }],
                    tick: [{ f: 780, d: 0.04, t: 0 }],
                    confirm: [{ f: 523.25, d: 0.09, t: 0 }, { f: 659.25, d: 0.09, t: 0.09 }, { f: 783.99, d: 0.2, t: 0.18 }]
                };
                const notes = patterns[kind];
                if (!notes) return;
                notes.forEach(n => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = kind === 'deny' ? 'square' : 'sine';
                    osc.frequency.setValueAtTime(n.f, t0 + n.t);
                    gain.gain.setValueAtTime(0.0001, t0 + n.t);
                    gain.gain.exponentialRampToValueAtTime(kind === 'deny' ? 0.07 : 0.18, t0 + n.t + 0.01);
                    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.t + n.d);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(t0 + n.t);
                    osc.stop(t0 + n.t + n.d + 0.02);
                });
            } catch (e) {}
        }

        // ---- Ventas: no se pierden al sincronizar entre dispositivos ----
        const PENDING_SALES_KEY = 'juquila_pending_sales';
        let lastCloudAppliedAt = '';
        function getPendingSales() { try { return JSON.parse(localStorage.getItem(PENDING_SALES_KEY) || '[]') || []; } catch (e) { return []; } }
        function setPendingSales(a) { try { localStorage.setItem(PENDING_SALES_KEY, JSON.stringify(a.slice(-300))); } catch (e) {} }
        function markSalePending(id) { const a = getPendingSales(); if (a.indexOf(id) < 0) { a.push(id); setPendingSales(a); } }
        // Une las ventas de la nube con las de ESTE dispositivo que todavía no llegan a la nube
        function mergeCloudSales(cloudList, cloudCfg) {
            const cloud = (Array.isArray(cloudList) ? cloudList : []).map(s => ({ ...s, method: s.method || 'Efectivo' }));
            const ids = new Set(cloud.map(s => s.id));
            const resetAt = (cloudCfg && cloudCfg.salesResetAt) || '';
            const pending = getPendingSales();
            const keep = [], still = [];
            (Array.isArray(salesHistory) ? salesHistory : []).forEach(s => {
                if (!s || pending.indexOf(s.id) < 0 || ids.has(s.id)) return;
                if (resetAt && s.closedAt && s.closedAt < resetAt) return; // el admin reinició las ventas
                keep.push(s); still.push(s.id);
            });
            setPendingSales(still);
            if (!keep.length) return { list: cloud, pushBack: false };
            const list = keep.concat(cloud);
            list.sort((a, b) => String(b.closedAt || '').localeCompare(String(a.closedAt || '')));
            return { list, pushBack: true };
        }


        // ===== VENTAS EN DOCUMENTOS SEPARADOS =====
        // Cada venta vive en su propio documento: gastropos_private/{sala}/ventas/{folio}.
        // Así el documento principal (mesas, menú, configuración) ya no crece con cada cobro.
        // Si Firebase no da permiso para esa ruta, el sistema sigue guardando las ventas como antes.
        const SALES_WINDOW_DAYS = 90; // ventas que se descargan al abrir el sistema
        const SALES_SYNC_KEY = 'juquila_sales_synced_v1';
        let salesColBroken = false, salesColUnsub = null, salesDocSeen = false, salesFirstServer = false;
        let __salesSyncRunning = false, __salesSyncAgain = false, __salesSyncT = null;
        let salesSynced = {}; try { salesSynced = JSON.parse(localStorage.getItem(SALES_SYNC_KEY) || '{}') || {}; } catch (e) {}
        function saveSalesSynced() { try { localStorage.setItem(SALES_SYNC_KEY, JSON.stringify(salesSynced)); } catch (e) {} }
        function salesColRef() { return cloudDb.collection('gastropos_private').doc(FIRESTORE_ROOM_DOC).collection('ventas'); }
        function stableStr(v) { if (v === null || typeof v !== 'object') return JSON.stringify(v); if (Array.isArray(v)) return '[' + v.map(stableStr).join(',') + ']'; return '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + stableStr(v[k])).join(',') + '}'; }
        function saleHash(o) { const str = stableStr(o); let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return str.length + ':' + (h >>> 0).toString(36); }
        function cleanSale(o) { return JSON.parse(JSON.stringify(o)); }
        function saleDocId(id) { return String(id).replace(/\//g, '_').slice(0, 300); }
        function canWriteSales() { return !!cloudDb && !customerLockedMesaCode && !window.__LLEVAR && !(AUTH_ON && !cloudAuthUser); }
        function salesPayloadField() {
            if (salesColBroken) return { salesHistory };
            if (salesDocSeen) return { salesHistory: firebase.firestore.FieldValue.delete() };
            return {};
        }
        function sortSales() { salesHistory.sort((a, b) => String(b.closedAt || '').localeCompare(String(a.closedAt || ''))); }
        // Ventas que venían dentro del documento viejo: se juntan con las de este dispositivo y luego se suben por separado
        function absorbLegacySales(list, cfg) {
            if (!Array.isArray(list) || !list.length) return;
            const have = new Set(salesHistory.map(x => x && x.id)), resetAt = (cfg && cfg.salesResetAt) || storeConfig.salesResetAt || '';
            let n = 0;
            list.forEach(x => { if (x && x.id != null && !have.has(x.id) && !(resetAt && x.closedAt && x.closedAt < resetAt)) { salesHistory.push({ ...x, method: x.method || 'Efectivo' }); have.add(x.id); n++; } });
            if (n) { sortSales(); scheduleSalesSync(); }
        }
        function scheduleSalesSync() {
            clearTimeout(__salesSyncT);
            __salesSyncT = setTimeout(() => { try { startSalesListener(); syncSalesToCloud(); } catch (e) {} }, 1200);
        }
        function salesColDenied() {
            if (salesColBroken) return;
            salesColBroken = true;
            showToast('Firebase no dio permiso para guardar las ventas por separado (falta la regla de "ventas"). Se siguen guardando como antes.', 'warning');
            setTimeout(() => { try { pushStateToFirestore(true); } catch (e) {} }, 300);
        }
        async function syncSalesToCloud() {
            if (salesColBroken || !canWriteSales()) return;
            if (__salesSyncRunning) { __salesSyncAgain = true; return; }
            __salesSyncRunning = true;
            try {
                const resetAt = storeConfig.salesResetAt || '', now = new Date().toISOString();
                if (resetAt) salesHistory = salesHistory.filter(x => !(x && x.closedAt && x.closedAt < resetAt));
                const ops = [], local = new Set();
                salesHistory.forEach(x => {
                    if (!x || x.id == null) return;
                    if (!x.closedAt) x.closedAt = now;
                    const id = saleDocId(x.id); local.add(id);
                    const c = cleanSale(x), h = saleHash(c);
                    if (salesSynced[id] !== h) ops.push({ id, data: c, h });
                });
                Object.keys(salesSynced).forEach(id => { if (!local.has(id)) ops.push({ id, del: true }); });
                for (let i = 0; i < ops.length; i += 400) {
                    const part = ops.slice(i, i + 400), b = cloudDb.batch();
                    part.forEach(o => { if (o.del) b.delete(salesColRef().doc(o.id)); else b.set(salesColRef().doc(o.id), o.data); });
                    await b.commit();
                    part.forEach(o => { if (o.del) delete salesSynced[o.id]; else salesSynced[o.id] = o.h; });
                    saveSalesSynced();
                }
            } catch (e) {
                if (e && e.code === 'permission-denied') salesColDenied();
            } finally {
                __salesSyncRunning = false;
                if (__salesSyncAgain) { __salesSyncAgain = false; setTimeout(syncSalesToCloud, 200); }
            }
        }
        function startSalesListener() {
            if (salesColBroken || salesColUnsub || !cloudDb || customerLockedMesaCode || window.__LLEVAR) return;
            if (AUTH_ON && !cloudAuthUser) return;
            const cutoff = new Date(Date.now() - SALES_WINDOW_DAYS * 864e5).toISOString();
            salesColUnsub = salesColRef().where('closedAt', '>=', cutoff).onSnapshot((snap) => {
                const resetAt = storeConfig.salesResetAt || '';
                const byId = new Map(); salesHistory.forEach((x, i) => { if (x && x.id != null) byId.set(saleDocId(x.id), i); });
                const removed = new Set(), stale = [];
                let changed = false;
                snap.docChanges().forEach(ch => {
                    const id = ch.doc.id, d = ch.doc.data() || {};
                    if (ch.type === 'removed') { if (byId.has(id)) { removed.add(id); changed = true; } delete salesSynced[id]; return; }
                    if (resetAt && d.closedAt && d.closedAt < resetAt) { stale.push(id); return; }
                    const h = saleHash(d), idx = byId.get(id);
                    if (idx !== undefined) {
                        const lh = saleHash(cleanSale(salesHistory[idx]));
                        if (lh === h) { salesSynced[id] = h; return; }
                        if (salesSynced[id] && salesSynced[id] === h) return; // este dispositivo tiene un cambio más nuevo que aún no sube
                        salesHistory[idx] = { ...d, method: d.method || 'Efectivo' };
                    } else {
                        salesHistory.push({ ...d, method: d.method || 'Efectivo' }); byId.set(id, salesHistory.length - 1);
                    }
                    salesSynced[id] = h; changed = true;
                });
                // Primera lectura del servidor: lo que ya se había subido y ya no está, otro dispositivo lo borró
                if (!salesFirstServer && !snap.metadata.fromCache) {
                    salesFirstServer = true;
                    const inCloud = new Set(snap.docs.map(x => x.id));
                    salesHistory.forEach(x => { if (!x || x.id == null) return; const id = saleDocId(x.id); if (salesSynced[id] && !inCloud.has(id) && String(x.closedAt || '') >= cutoff) { removed.add(id); delete salesSynced[id]; changed = true; } });
                }
                if (removed.size) salesHistory = salesHistory.filter(x => !(x && x.id != null && removed.has(saleDocId(x.id))));
                saveSalesSynced();
                if (stale.length && canWriteSales()) { const b = cloudDb.batch(); stale.slice(0, 400).forEach(id => b.delete(salesColRef().doc(id))); b.commit().catch(() => {}); }
                if (changed) {
                    sortSales();
                    try { localStorage.setItem('juquila_pro_v3_sales', JSON.stringify(salesHistory)); } catch (e) {}
                    try { renderAdminReports(); } catch (e) {}
                }
            }, (err) => {
                salesColUnsub = null;
                if (err && err.code === 'permission-denied') salesColDenied();
            });
        }

        // Fotos del menú que se subieron grandes: se recomprimen una sola vez (las nuevas ya entran ligeras)
        function shrinkDataImage(src, maxS, q) {
            return new Promise(res => {
                const img = new Image();
                img.onload = () => { try { const k = Math.min(1, maxS / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k)); const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); } catch (e) { res(''); } };
                img.onerror = () => res('');
                img.src = src;
            });
        }
        async function optimizeStoredPhotos() {
            try {
                if (customerLockedMesaCode || window.__LLEVAR || !isAdminUnlocked) return;
                if (localStorage.getItem('juquila_photos_opt_v1') === '1') return;
                if (cloudDb && !lastCloudAppliedAt) { setTimeout(optimizeStoredPhotos, 5000); return; }
                const big = catalog.filter(p => p && typeof p.image === 'string' && p.image.startsWith('data:image') && p.image.length > 45000);
                const done = {};
                for (const p of big) { const small = await shrinkDataImage(p.image, 480, 0.68); if (small && small.length < p.image.length * 0.9) done[p.sku] = { from: p.image, to: small }; }
                let saved = 0;
                catalog.forEach(p => { const d = p && done[p.sku]; if (d && p.image === d.from) { saved += d.from.length - d.to.length; p.image = d.to; } });
                localStorage.setItem('juquila_photos_opt_v1', '1');
                if (saved > 0) {
                    saveData();
                    try { renderAdminCatalog(); } catch (e) {}
                    showToast('Fotos del menú optimizadas: se liberaron ' + Math.round(saved / 1024) + ' KB de la nube', 'success');
                }
            } catch (e) {}
        }

        // Cada mesa lleva la hora de su último cambio (_ts). Al subir a la nube, la versión más reciente de cada mesa gana,
        // así dos meseras que editan mesas distintas casi al mismo tiempo ya no se borran el trabajo.
        const __tblSig = {};
        function __tblSigOf(t) { const c = Object.assign({}, t); delete c._ts; return JSON.stringify(c); }
        try { tables.forEach(t => { __tblSig[t.id] = __tblSigOf(t); }); } catch (e) {}
        // La foto del platillo vive en el menú; copiarla en cada mesa abierta llenaba la nube. Se quita la copia (se muestra la del menú por SKU).
        function stripTableItemImages(list) {
            try {
                (list || []).forEach(t => {
                    if (!t || !Array.isArray(t.items)) return;
                    let ch = false;
                    t.items.forEach(i => { if (i && i.image && i.sku && catalog.some(p => p.sku === i.sku && p.image)) { delete i.image; ch = true; } });
                    if (ch && __tblSig[t.id] !== undefined) __tblSig[t.id] = __tblSigOf(t); // no cuenta como cambio de la mesa
                });
            } catch (e) {}
        }
        function stampChangedTables() {
            const now = Date.now();
            tables.forEach(t => {
                const sig = __tblSigOf(t);
                if (__tblSig[t.id] !== sig) {
                    if (!isApplyingCloudUpdate && __tblSig[t.id] !== undefined) t._ts = now;
                    __tblSig[t.id] = sig;
                }
            });
        }
        // Si dos dispositivos tocan la misma mesa (cocina palomea y la mesera entrega), gana la paloma más reciente de cada platillo
        function graftItemFlags(win, lose) {
            if (!win || !lose || !Array.isArray(win.kitchen) || !Array.isArray(lose.kitchen)) return win;
            win.kitchen.forEach(k => {
                const lk = lose.kitchen.find(x => x && x.id === k.id);
                if (!lk || !Array.isArray(k.items) || !Array.isArray(lk.items)) return;
                if (lk.receivedAt && !k.receivedAt) { k.receivedAt = lk.receivedAt; k.receivedBy = lk.receivedBy; }
                let ch = false;
                k.items.forEach((it, idx) => {
                    const li = lk.items[idx];
                    if (!li || li.sku !== it.sku) return;
                    if ((li._ft || 0) > (it._ft || 0)) { it.done = li.done; it.delivered = li.delivered; it._ft = li._ft; ch = true; }
                });
                if (ch) finishKitchenIfDelivered(k);
            });
            return win;
        }
        function mergeTablesByStamp(local, cloud) {
            return local.map(l => {
                const c = (cloud || []).find(x => x && x.id === l.id);
                if (!c) return l;
                const win = (c._ts || 0) > (l._ts || 0) ? c : l;
                return graftItemFlags(win, win === c ? l : c);
            });
        }
        // Antes de aplicar lo que llega de la nube: guarda lo que se tocó hace un instante (el guardado espera 350 ms)
        function flushLocalBeforeCloud() { try { if (typeof flushSaveRefresh === 'function') flushSaveRefresh(); } catch (e) {} }
        // La nube ya no pisa un cambio tuyo que todavía se está subiendo; lo demás sí se actualiza igual que antes
        function mergeIncomingTables(cloud) {
            const local = Array.isArray(tables) ? tables : [];
            const now = Date.now();
            const inFlight = (typeof __pushRunning !== 'undefined' && __pushRunning) || (typeof __pushAgain !== 'undefined' && __pushAgain);
            return cloud.map(c => {
                const l = local.find(x => x && c && x.id === c.id);
                if (!l || !c) return c;
                const lts = l._ts || 0, cts = c._ts || 0;
                const localWins = lts > cts && (inFlight || now - lts < 10000);
                const win = localWins ? l : c;
                return graftItemFlags(win, win === l ? c : l);
            });
        }
        function saveData(skipCloud = false) {
            if (!customerLockedMesaCode) {
                tables.forEach(t => {
                    if (t.status === 'free') { t.sid = ''; t.pin = ''; t.openedAt = ''; }
                    else if (!t.sid) {
                        delete t.lastPay;
                        t.sid = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
                        t.pin = String(Math.floor(1000 + Math.random() * 9000));
                        t.openedAt = new Date().toISOString();
                    }
                });
            }
            stripTableItemImages(tables);
            stampChangedTables();
            localStorage.setItem('juquila_pro_v3_tables', JSON.stringify(tables));
            localStorage.setItem('juquila_pro_v3_staff', JSON.stringify(staff));
            localStorage.setItem('juquila_pro_v3_catalog', JSON.stringify(catalog));
            localStorage.setItem('juquila_pro_v3_sales', JSON.stringify(salesHistory));
            localStorage.setItem('juquila_pro_v3_config', JSON.stringify(storeConfig));

            if (!skipCloud && !isApplyingCloudUpdate && !customerLockedMesaCode && (!navigator.onLine || (window.__net && !window.__net.online))) {
                try { localStorage.setItem('juquila_offline_dirty', '1'); } catch (e) {}
            }
            if (!skipCloud && !isApplyingCloudUpdate && cloudDb) {
                pushStateToFirestore(true);
            }
        }

        // Ingredientes / descripción del platillo (viene del catálogo, no se guarda en el ticket)
        function dishDesc(sku) { const p = catalog.find(x => x.sku === sku); return (p && p.desc) ? p.desc : ''; }
        function dishDescHtml(sku, cls) { const d = dishDesc(sku); return d ? `<p class="${cls}">${escapeHtmlText(d)}</p>` : ''; }
        // Pone al día las descripciones de catálogos guardados antes (solo si estaban vacías o son los aguachiles sin ingredientes)
        function syncMenuDescs() {
            INITIAL_CATALOG.forEach(ini => {
                if (!ini.desc) return;
                const cur = catalog.find(p => p.name === ini.name && p.category === ini.category);
                if (!cur) return;
                if (!cur.desc || (ini.category === 'aguachiles' && !/aguacate/i.test(cur.desc))) cur.desc = ini.desc;
            });
        }
        // ---- Tiempo por mesa y alerta de mesas olvidadas ----
        var tableTouch = {}; try { tableTouch = JSON.parse(localStorage.getItem('gp_table_touch_v1') || '{}') || {}; } catch (e) {}
        function saveTouch() { try { localStorage.setItem('gp_table_touch_v1', JSON.stringify(tableTouch)); } catch (e) {} }
        function tableSig(t) { return [t.status, t.calling ? 1 : 0, t.guests, t.waiter, (t.items || []).map(function (i) { return (i.sku || i.name) + ':' + i.qty + ':' + (i.delivered || 0); }).join(','), (t.kitchen || []).map(function (k) { return k.status; }).join('')].join('|'); }
        // Minutos desde el último movimiento de la mesa (pedido, cocina, cuenta, llamado...)
        function tableIdle(t) {
            if (!t || t.status === 'free') { if (t && tableTouch[t.id]) { delete tableTouch[t.id]; saveTouch(); } return 0; }
            var sig = tableSig(t), k = tableTouch[t.id];
            if (!k || k.sid !== (t.sid || '') || k.sig !== sig) { k = tableTouch[t.id] = { sig: sig, sid: t.sid || '', at: Date.now() }; saveTouch(); }
            return Math.max(0, Math.floor((Date.now() - k.at) / 60000));
        }
        function tableTimeInfo(t) {
            var out = { mins: null, text: '', chip: '', badge: '', level: '', cardCls: '', idle: 0 };
            if (!t || t.status === 'free') return out;
            out.idle = tableIdle(t);
            if (t.openedAt) {
                var m = Math.max(0, Math.floor((Date.now() - new Date(t.openedAt).getTime()) / 60000)); out.mins = m;
                out.text = m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min' : m + ' min';
                out.chip = '<span class="mesa-time ' + (m >= 90 ? 't-bad' : m >= 45 ? 't-mid' : 't-ok') + '"><i class="fa-regular fa-clock"></i>' + out.text + '</span>';
            }
            var ks = tableKitchenState(t);
            if (ks === 'ready' && !(t.kitchen || []).some(function (k) { return k.status === 'ready' && !k.receivedAt; })) ks = '';
            if (ks === 'new' || ks === 'cooking') return out; // la cocina trabaja: no es descuido de la mesera
            var th = ks === 'ready' ? [3, 6] : t.status === 'paying' ? [3, 6] : [10, 20]; // minutos: [aviso, urgente]
            var lvl = out.idle >= th[1] ? 'bad' : out.idle >= th[0] ? 'warn' : '';
            if (lvl) {
                var lbl = ks === 'ready' ? '🍽️ Comida lista hace ' + out.idle + ' min' : t.status === 'paying' ? '💳 Esperando cobro ' + out.idle + ' min' : '⏳ Sin atender ' + out.idle + ' min';
                out.level = lvl; out.cardCls = 'idle-' + lvl;
                out.badge = '<span class="px-2 py-0.5 rounded text-[10px] font-black ' + (lvl === 'bad' ? 'bg-rose-600 text-white animate-pulse' : 'bg-amber-400 text-slate-950') + '">' + lbl + '</span>';
            }
            return out;
        }
        var idleAlerted = {};
        function checkIdleTables() {
            if (customerLockedMesaCode || currentRole === 'customer' || currentRole === 'kitchen') return;
            tables.forEach(function (t) {
                if (!canViewTable(t)) return;
                var inf = tableTimeInfo(t), key = tableTouch[t.id] ? tableTouch[t.id].at : 0;
                if (inf.level === 'bad' && idleAlerted[t.id] !== key) {
                    idleAlerted[t.id] = key;
                    showToast('⏳ ' + t.name + ' lleva ' + inf.idle + ' min sin movimiento' + (t.waiter ? ' · ' + t.waiter : ''), 'warning');
                    if (storeConfig.soundAlerts) { try { alertChime(); alertSpeak(t.name + ' lleva ' + inf.idle + ' minutos sin atenderse'); } catch (e) {} }
                }
            });
        }
        setInterval(function () {
            if (customerLockedMesaCode || currentRole === 'customer' || currentRole === 'kitchen') return;
            try { renderWaitressTablesList(); } catch (e) {}
            try { renderAdminLiveMonitor(); } catch (e) {}
            try { checkIdleTables(); } catch (e) {}
        }, 60000);
        // Si llega un cambio de otro celular justo cuando se toca un botón, repintar borraba el botón y el toque se perdía.
        // Se registra el toque y se pospone el repintado unos instantes.
        (function () {
            const down = () => { window.__ptrAt = Date.now(); }, up = () => { window.__ptrAt = 0; };
            ['pointerdown', 'touchstart', 'mousedown'].forEach(ev => document.addEventListener(ev, down, { passive: true, capture: true }));
            ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'mouseup'].forEach(ev => document.addEventListener(ev, up, { passive: true, capture: true }));
        })();
        function refreshAllTableViews() {
            if (window.__ptrAt && Date.now() - window.__ptrAt < 1200) {
                if (!window.__refreshDeferred) window.__refreshDeferred = setTimeout(() => { window.__refreshDeferred = null; refreshAllTableViews(); }, 150);
                return;
            }
            try { syncMenuDescs(); } catch (e) {}
            try { applyAdminSeed(); } catch (e) {}
            try { if (adminGateNeeded()) updateRoleNavVisibility(); } catch (e) {}
            const _co = document.getElementById('modal-checkout-sale');
            if (_co && !_co.classList.contains('hidden') && pendingCheckoutTableId) renderTransferInfo();
            renderWaitressTablesList();
            renderWaitressOrderPanel();
            renderWaiterMenuModal();
            renderPayingTablesBanner();
            renderAdminLiveMonitor();
            renderAdminTables();
            populateCustomerDropdown();
            renderKitchenView();
            checkKitchenChanges();
            if (currentRole === 'customer') renderCustomerView();
            try { if (window.llvRender) window.llvRender(); } catch (e) {}
        }

        function renderPayingTablesBanner() {
            const banner = document.getElementById('paying-tables-alert-banner');
            const chips = document.getElementById('paying-tables-chips');
            if (!banner || !chips) return;

            const payingTables = tables.filter(t => t.status === 'paying' && canViewTable(t));
            const callingTables = tables.filter(t => t.calling && canViewTable(t));
            const proofTables = isAdminUnlocked ? tables.filter(t => t.transferProof && t.transferProof.status === 'pending') : [];
            const confirmedTables = currentWaitressSession
                ? tables.filter(t => t.waiter === currentWaitressSession && t.payMethod === 'Transferencia' && t.transferProof && t.transferProof.status === 'confirmed')
                : [];
            if (payingTables.length === 0 && callingTables.length === 0 && proofTables.length === 0 && confirmedTables.length === 0) {
                banner.classList.add('hidden');
                chips.innerHTML = '';
                return;
            }

            banner.classList.remove('hidden');
            const billChips = payingTables.map(t => `
                <button onclick="switchRole('waitress'); selectWaitressTable(${t.id})" class="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] flex items-center gap-1.5 shadow">
                    <span>🧾 ${t.name}${t.payMethod ? (t.payMethod === 'Transferencia' ? ' · transferencia' : ' · efectivo') : ''}</span>
                    <span class="text-[10px] text-purple-100">(${t.waiter})</span>
                </button>
            `).join('');
            const callChips = callingTables.map(t => `
                <button onclick="switchRole('waitress'); selectWaitressTable(${t.id})" class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[11px] flex items-center gap-1.5 shadow">
                    <span>🙋 ${t.name} llama</span>
                    <span class="text-[10px] text-slate-800">(${t.waiter})</span>
                </button>
            `).join('');
            const proofChips = proofTables.map(t => `
                <button onclick="switchRole('admin'); setAdminSubtab('live-monitor')" class="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-[11px] flex items-center gap-1.5 shadow">
                    <span>💳 ${t.name}: comprobante por confirmar</span>
                </button>
            `).join('');
            const confirmedChips = confirmedTables.map(t => `
                <button onclick="switchRole('waitress'); selectWaitressTable(${t.id})" class="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px] flex items-center gap-1.5 shadow">
                    <span>✅ ${t.name}: transferencia confirmada, ya puedes cobrar</span>
                </button>
            `).join('');
            chips.innerHTML = callChips + proofChips + confirmedChips + billChips;
        }

        function startLiveClock() {
            const updateTime = () => {
                const now = new Date();
                document.getElementById('live-clock-time').textContent = now.toLocaleTimeString('es-MX');
                document.getElementById('live-clock-date').textContent = now.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
                const phoneClock = document.getElementById('customer-phone-clock');
                if (phoneClock) phoneClock.textContent = now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
            };
            updateTime();
            setInterval(updateTime, 1000);
        }

        // --- ALERTAS DE SONIDO Y VOZ COMPARTIDAS PARA MESERA Y ADMIN ---
        function setupAlertListeners() {
            try {
                if ('BroadcastChannel' in window) {
                    alertChannel = new BroadcastChannel(ALERT_CHANNEL_NAME);
                    alertChannel.onmessage = (event) => {
                        if (event.data && event.data.type === 'bill_alert') {
                            handleIncomingBillAlert(event.data.payload);
                        }
                    };
                }
            } catch (e) {}

            window.addEventListener('storage', (e) => {
                if (e.key === ALERT_STORAGE_KEY && e.newValue) {
                    try {
                        const payload = JSON.parse(e.newValue);
                        handleIncomingBillAlert(payload);
                    } catch (err) {}
                } else if (e.key === 'juquila_pro_v3_tables' && e.newValue) {
                    try {
                        tables = JSON.parse(e.newValue);
                        refreshAllTableViews();
                    } catch (err) {}
                } else if (e.key === 'juquila_pro_v3_catalog' && e.newValue) {
                    try {
                        catalog = JSON.parse(e.newValue).map(p => ({ ...p, available: p.available !== false }));
                        renderAdminCatalog();
                        renderWaitressOrderPanel();
                        if (currentRole === 'customer') renderCustomerView();
                    } catch (err) {}
                }
            });
        }

        function broadcastBillAlert(tableName, waiterName, kind = 'bill') {
            const payload = {
                id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                tableName,
                waiterName,
                kind,
                at: Date.now()
            };

            try {
                localStorage.setItem(ALERT_STORAGE_KEY, JSON.stringify(payload));
            } catch (e) {}

            try {
                if (alertChannel) {
                    alertChannel.postMessage({ type: 'bill_alert', payload });
                }
            } catch (e) {}

            handleIncomingBillAlert(payload);
        }

        const callRemindState = {};
        const CALL_REMIND_MS = 20000;

        function alertChime() {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!audioCtxInstance) audioCtxInstance = new AudioCtx();
                if (audioCtxInstance.state === 'suspended') audioCtxInstance.resume();
                const osc = audioCtxInstance.createOscillator();
                const gain = audioCtxInstance.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, audioCtxInstance.currentTime);
                osc.frequency.setValueAtTime(1174.66, audioCtxInstance.currentTime + 0.14);
                gain.gain.setValueAtTime(0.2, audioCtxInstance.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtxInstance.currentTime + 0.45);
                osc.connect(gain);
                gain.connect(audioCtxInstance.destination);
                osc.start();
                osc.stop(audioCtxInstance.currentTime + 0.45);
            } catch (e) {}
        }

        function alertSpeak(text) {
            try {
                if ('speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    const msg = new SpeechSynthesisUtterance(text);
                    msg.lang = 'es-MX';
                    msg.rate = 1.05;
                    window.speechSynthesis.speak(msg);
                }
            } catch (e) {}
        }

        // Recordatorio cada 20 s hasta que se atienda: pedido sin aceptar (cocina) y comida lista sin recoger (mesera/admin)
        const KITCHEN_REMIND_MS = 20000;
        function kitchenReminderTick() {
            try {
                if (!storeConfig.soundAlerts || customerLockedMesaCode || currentRole === 'customer') return;
                const pend = [], ready = [];
                tables.forEach(t => (t.kitchen || []).forEach(k => {
                    if (k.kind === 'cancel' || k.drinksOnly) return;
                    if (k.status === 'new') pend.push(t);
                    else if (k.status === 'ready' && !k.receivedAt && kitchenNeedsTicket(k)) ready.push(t); // ya recogido: no vuelve a sonar
                }));
                const uniq = a => [...new Set(a.map(t => t.name))].join(', ');
                if (currentRole === 'kitchen') {
                    // Cocina ya no repite pitidos: solo suena una vez al llegar el pedido
                } else {
                    const mine = ready.filter(t => canViewTable(t));
                    if (mine.length) { alertChime(); setTimeout(() => alertSpeak('Pedido listo en cocina, ' + uniq(mine)), 700); }
                }
            } catch (e) {}
        }
        setInterval(kitchenReminderTick, KITCHEN_REMIND_MS);

        function handleIncomingBillAlert(payload) {
            if (!payload || !payload.id || payload.id === lastPlayedAlertId) return;
            lastPlayedAlertId = payload.id;
            if (customerLockedMesaCode) return;

            const kind = payload.kind || 'bill';
            // El comprobante solo le avisa al admin; la confirmación solo a la mesera de esa mesa
            if (kind === 'proof' && !isAdminUnlocked) return;
            if (kind === 'confirmed' && !(currentWaitressSession && currentWaitressSession === payload.waiterName)) return;

            let toastMsg, speech;
            if (kind === 'call') {
                toastMsg = `🙋 ${payload.tableName} llama a la mesera • Atiende: ${payload.waiterName}`;
                speech = `Aviso para mesera y administración: ${payload.tableName} llama a la mesera. Atiende ${payload.waiterName}.`;
                callRemindState[payload.tableName] = Date.now();
            } else if (kind === 'proof') {
                toastMsg = `💳 ${payload.tableName} subió su comprobante de transferencia. Revísalo y confírmalo.`;
                speech = `Aviso para administración: ${payload.tableName} subió su comprobante de transferencia.`;
            } else if (kind === 'confirmed') {
                toastMsg = `✅ El admin confirmó la transferencia de ${payload.tableName}. Ya puedes cobrar.`;
                speech = `${payload.tableName}: el administrador confirmó la transferencia. Ya puedes cobrar.`;
            } else {
                toastMsg = `🔔 Cuenta pedida en ${payload.tableName} • Atiende: ${payload.waiterName}`;
                speech = `Aviso para mesera y caja: cuenta pedida en ${payload.tableName}. Atiende ${payload.waiterName}.`;
            }

            showToast(toastMsg, 'info');
            renderPayingTablesBanner();

            if (!storeConfig.soundAlerts) return;
            alertChime();
            alertSpeak(speech);
        }

        // Mientras una mesa siga llamando, suena de nuevo cada 20 s (admin y la mesera de esa mesa) hasta marcar "Ya lo atendí"
        setInterval(() => {
            if (customerLockedMesaCode) return;
            const now = Date.now();
            const due = [];
            tables.forEach(t => {
                if (!t.calling) { delete callRemindState[t.name]; return; }
                const mine = (isAdminUnlocked && currentRole === 'admin') || (currentWaitressSession && t.waiter === currentWaitressSession);
                if (!mine) return;
                if (callRemindState[t.name] === undefined) { callRemindState[t.name] = now; return; }
                if (now - callRemindState[t.name] >= CALL_REMIND_MS) {
                    callRemindState[t.name] = now;
                    due.push(t);
                }
            });
            if (due.length === 0 || !storeConfig.soundAlerts) return;
            alertChime();
            alertSpeak(due.length === 1
                ? `Recordatorio: ${due[0].name} sigue llamando a la mesera. Atiende ${due[0].waiter}.`
                : `Recordatorio: ${due.map(t => t.name).join(' y ')} siguen llamando a la mesera.`);
        }, 1000);

        // Compara mesas antes/después de un cambio en la nube y dispara los avisos que correspondan
        function detectTableAlerts(previousTables) {
            tables.forEach(t => {
                const prev = previousTables.find(pt => pt.id === t.id);
                if (t.status === 'paying' && (!prev || prev.status !== 'paying')) {
                    broadcastBillAlert(t.name, t.waiter);
                }
                if (t.calling && (!prev || !prev.calling)) {
                    broadcastBillAlert(t.name, t.waiter, 'call');
                }
                const st = t.transferProof && t.transferProof.status;
                const prevProof = prev && prev.transferProof;
                if (st === 'pending' && (!prevProof || prevProof.at !== t.transferProof.at)) {
                    broadcastBillAlert(t.name, t.waiter, 'proof');
                }
                if (st === 'confirmed' && prev && !(prevProof && prevProof.status === 'confirmed')) {
                    broadcastBillAlert(t.name, t.waiter, 'confirmed');
                }
            });
        }

        function testBillVoiceAlert() {
            unlockAudioContextOnce();
            const sampleTable = tables.find(t => t.status === 'paying') || tables[0] || { name: 'Mesa 1', waiter: 'Mesera' };
            broadcastBillAlert(sampleTable.name, sampleTable.waiter);
        }

        function toggleSoundAlerts() {
            unlockAudioContextOnce();
            storeConfig.soundAlerts = !storeConfig.soundAlerts;
            saveData(true);
            updateSoundToggleUI();
            showToast(storeConfig.soundAlerts ? 'Alertas de sonido y voz activadas para mesera y admin' : 'Alertas de sonido y voz silenciadas', 'info');
        }

        function updateSoundToggleUI() {
            const btn = document.getElementById('btn-sound-toggle');
            const icon = document.getElementById('sound-toggle-icon');
            const text = document.getElementById('sound-toggle-text');
            if (!btn || !icon || !text) return;

            if (storeConfig.soundAlerts) {
                btn.className = "px-2.5 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 font-bold text-[11px] flex items-center gap-1.5 transition-all";
                icon.className = "fa-solid fa-volume-high";
                text.textContent = "Alertas ON";
            } else {
                btn.className = "px-2.5 py-1.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-400 font-bold text-[11px] flex items-center gap-1.5 transition-all";
                icon.className = "fa-solid fa-volume-xmark";
                text.textContent = "Silencio";
            }
        }

        // --- CAMBIO DE MODO Y CONTRASEÑA ADMIN ---
        // --- CONTRASEÑA OPCIONAL PARA LOS ENLACES DE MESERA Y COCINA ---
        let viewLockRole = '', viewLockMode = 'set';
        const VIEW_LOCK_NAMES = { waitress: 'Mesera', kitchen: 'Cocina', customer: 'Cliente' };
        let viewLockAfter = null, viewPass = {};
        function viewLockOf(role) { return (storeConfig.viewLocks && storeConfig.viewLocks[role]) || null; }
        function viewLockOk(role) { try { return sessionStorage.getItem('juquila_view_ok_' + role) === '1'; } catch (e) { return false; } }
        function viewLockGateRole() {
            // El enlace de Cocina ya no pide contraseña; solo se pide en Admin para modificar al "ver como" Cocina/Cliente
            return '';
        }
        function showViewLockErr(m) { const e = document.getElementById('view-lock-error'); e.textContent = m; e.classList.toggle('hidden', !m); }
        function openViewLockSet(role) {
            if (!isAdminUnlocked) return;
            if (!cryptoAvailable()) { showToast('Abre el sistema desde https para usar contraseñas', 'error'); return; }
            viewLockRole = role; viewLockMode = 'set';
            const has = !!viewLockOf(role);
            document.getElementById('view-lock-title').textContent = 'Contraseña de ' + VIEW_LOCK_NAMES[role];
            document.getElementById('view-lock-help').textContent = role === 'waitress'
                ? 'Opcional. Es la contraseña para desbloquear y modificar desde la pantalla de Mesera cuando entras como admin. Si no pones una, se usa tu contraseña de administrador. Las meseras siguen entrando con su usuario.'
                : role === 'customer'
                ? 'Opcional. Si la pones, "Ver como Cliente" será solo para mirar desde Admin: para hacer cambios tendrás que escribir esta contraseña. Los clientes que escanean su QR no la necesitan.'
                : 'Opcional. Si la pones, "' + VIEW_LOCK_NAMES[role] + '" será solo para mirar desde Admin: para hacer cambios tendrás que escribir esta contraseña.';
            document.getElementById('view-lock-input').value = '';
            document.getElementById('view-lock-input').placeholder = has ? 'Nueva contraseña (4 a 32 caracteres)' : 'Contraseña (4 a 32 caracteres)';
            document.getElementById('view-lock-submit').textContent = 'Guardar';
            document.getElementById('view-lock-remove').classList.toggle('hidden', !has);
            document.getElementById('view-lock-cancel').classList.remove('hidden');
            showViewLockErr('');
            openModal('modal-view-lock');
            setTimeout(() => document.getElementById('view-lock-input').focus(), 50);
        }
        function openViewLockGate(role, after) {
            viewLockRole = role; viewLockMode = 'verify'; viewLockAfter = after || null;
            document.getElementById('view-lock-title').textContent = after ? 'Desbloquear ' + VIEW_LOCK_NAMES[role] : 'Acceso a ' + VIEW_LOCK_NAMES[role];
            document.getElementById('view-lock-help').textContent = after ? (role === 'waitress' && !viewLockOf('waitress') ? 'Ahora solo estás mirando. Escribe tu contraseña de administrador para poder hacer cambios.' : 'Ahora solo estás mirando. Escribe la contraseña para poder hacer cambios.') : 'Escribe la contraseña para continuar.';
            document.getElementById('view-lock-input').value = '';
            document.getElementById('view-lock-input').placeholder = 'Contraseña';
            document.getElementById('view-lock-submit').textContent = 'Entrar';
            document.getElementById('view-lock-remove').classList.add('hidden');
            document.getElementById('view-lock-cancel').classList.toggle('hidden', !after);
            showViewLockErr('');
            openModal('modal-view-lock');
            setTimeout(() => document.getElementById('view-lock-input').focus(), 50);
        }
        function closeViewLockModal() {
            if (viewLockMode === 'verify' && !viewLockAfter && viewLockGateRole()) return;
            viewLockAfter = null;
            closeModal('modal-view-lock');
        }
        async function removeViewLock() {
            if (!isAdminUnlocked || !viewLockRole) return;
            if (storeConfig.viewLocks) delete storeConfig.viewLocks[viewLockRole];
            saveData(true);
            closeModal('modal-view-lock');
            updateRoleNavVisibility();
            showToast('Contraseña de ' + VIEW_LOCK_NAMES[viewLockRole] + ' quitada', 'info');
        }
        async function submitViewLock(e) {
            e.preventDefault();
            const v = document.getElementById('view-lock-input').value;
            try {
                if (viewLockMode === 'set') {
                    if (!isAdminUnlocked) return;
                    if (v.length < 4 || v.length > 32) { showViewLockErr('Debe tener de 4 a 32 caracteres.'); return; }
                    const salt = randomSaltHex();
                    const hash = await hashPin(v, salt, PBKDF2_ITER);
                    storeConfig.viewLocks = storeConfig.viewLocks || {};
                    storeConfig.viewLocks[viewLockRole] = { salt, hash, iter: PBKDF2_ITER };
                    saveData(true);
                    closeModal('modal-view-lock');
                    updateRoleNavVisibility();
                    showToast('Contraseña de ' + VIEW_LOCK_NAMES[viewLockRole] + ' guardada 🔒', 'success');
                    return;
                }
                const scope = 'view-' + viewLockRole;
                const rem = lockRemainingSec(scope);
                if (rem > 0) { showViewLockErr('Demasiados intentos. Espera ' + fmtWait(rem) + '.'); return; }
                const l = viewLockOf(viewLockRole);
                const useAdminPw = !l && viewLockRole === 'waitress' && adminHasPin();
                if (!l && !useAdminPw) { closeModal('modal-view-lock'); if (viewLockAfter) { const cb0 = viewLockAfter; viewLockAfter = null; cb0(); } return; }
                const okPw = useAdminPw ? await verifyAdminSecret(v) : timingSafeEqual(await hashPin(v, l.salt, l.iter), l.hash);
                if (okPw) {
                    clearFailedAttempts(scope);
                    closeModal('modal-view-lock');
                    if (viewLockAfter) { const cb = viewLockAfter; viewLockAfter = null; cb(); }
                    else { try { sessionStorage.setItem('juquila_view_ok_' + viewLockRole, '1'); } catch (er) {} }
                } else {
                    const st = registerFailedAttempt(scope);
                    const w = lockRemainingSec(scope);
                    showViewLockErr(w > 0 ? 'Demasiados intentos. Espera ' + fmtWait(w) + '.' : 'Contraseña incorrecta. Te quedan ' + (3 - (st.n % 3)) + ' intentos.');
                    document.getElementById('view-lock-input').value = '';
                }
            } catch (er) { showViewLockErr('No se pudo verificar en este navegador.'); }
        }
        function updateViewLockButtons() {
            document.querySelectorAll('.team-copy').forEach(b => b.classList.toggle('hidden', !isAdminUnlocked));
            ['waitress', 'kitchen', 'customer'].forEach(r => {
                const b = document.getElementById('viewlock-btn-' + r);
                if (!b) return;
                b.classList.toggle('hidden', !isAdminUnlocked);
                const on = !!viewLockOf(r);
                b.innerHTML = '<i class="fa-solid ' + (on ? 'fa-lock text-amber-400' : 'fa-lock-open') + '"></i>';
            });
        }

        // --- MODO SOLO VISTA: el admin puede mirar Mesera/Cocina/Cliente, pero si esa vista tiene contraseña no puede mover nada sin escribirla ---
        function waitressSupervising() { return !!(isAdminUnlocked && currentRole === 'waitress' && !currentWaitressSession && !waiterLocked && !kitchenLocked && !customerLockedMesaCode); }
        function waitressViewOnly() { return waitressSupervising() && !viewPass.waitress; }
        function openWaitressEditGate() {
            openViewLockGate('waitress', () => { viewPass.waitress = true; updateWaitressAdminLockUI(); renderWaitressTablesList(); renderWaitressOrderPanel(); showToast('Cambios desbloqueados 🔓 en Mesera', 'success'); });
        }
        function relockWaitressView() { delete viewPass.waitress; updateWaitressAdminLockUI(); renderWaitressTablesList(); renderWaitressOrderPanel(); showToast('Mesera bloqueada 🔒 (solo vista)', 'info'); }
        function updateWaitressAdminLockUI() {
            const box = document.getElementById('waitress-admin-lock-box'); if (!box) return;
            const sup = waitressSupervising();
            box.classList.toggle('hidden', !sup);
            const lb = document.getElementById('waitress-login-box');
            if (lb) lb.classList.toggle('hidden', !!currentWaitressSession || (sup && !viewPass.waitress));
            const lw = document.getElementById('waitress-login-wrap');
            if (lw) lw.classList.toggle('hidden', sup && !viewPass.waitress && !currentWaitressSession);
            if (!sup) return;
            const locked = !viewPass.waitress;
            box.innerHTML = locked
                ? '<div class="flex items-center gap-2"><i class="fa-solid fa-lock text-amber-400"></i><div class="min-w-0"><p class="text-xs font-black text-amber-300">Solo vista · supervisión</p><p class="text-[10px] text-slate-400 leading-snug">Ves todas las mesas y qué mesera atiende cada una. Para modificar algo, desbloquea.</p></div></div><button type="button" onclick="openWaitressEditGate()" class="mt-2 w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl"><i class="fa-solid fa-lock-open mr-1"></i>Desbloquear para modificar</button>'
                : '<div class="flex items-center gap-2"><i class="fa-solid fa-lock-open text-emerald-400"></i><div class="min-w-0"><p class="text-xs font-black text-emerald-300">Cambios desbloqueados</p><p class="text-[10px] text-slate-400 leading-snug">Puedes modificar las mesas. Se vuelve a bloquear al salir de esta pantalla.</p></div></div><button type="button" onclick="relockWaitressView()" class="mt-2 w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700"><i class="fa-solid fa-lock mr-1"></i>Volver a bloquear</button>';
        }
        function viewOnlyActive() {
            if (waitressViewOnly()) return true;
            return !!(isAdminUnlocked && ['kitchen', 'customer'].includes(currentRole) && viewLockOf(currentRole)
                && !viewPass[currentRole] && !kitchenLocked && !waiterLocked && !customerLockedMesaCode);
        }
        const VIEW_ONLY_SAFE = ['selectWaitressTable', 'backToWaitressTables', 'openCustomerTicket', 'switchRole', 'cancelWaitressLogin', 'openWaitressEditGate', 'relockWaitressView'];
        function viewOnlyGuard(ev) {
            if (!viewOnlyActive()) return;
            const sec = document.getElementById('role-view-' + currentRole);
            const t = ev.target;
            if (!sec || !t || !t.closest || !sec.contains(t)) return;
            if (ev.type === 'keydown' && ev.key === 'Tab') return;
            const withClick = t.closest('[onclick]');
            const ctl = t.closest('button, input, select, textarea, form');
            if (!withClick && !ctl) return;
            if (ev.type === 'keydown' && !(ctl && /^(INPUT|SELECT|TEXTAREA)$/.test(ctl.tagName)) && ev.key !== 'Enter' && ev.key !== ' ') return;
            const src = (withClick && withClick.getAttribute('onclick')) || '';
            if (src && VIEW_ONLY_SAFE.some(fn => src.trim().startsWith(fn + '('))) return;
            ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
            if (waitressViewOnly()) {
                if (ev.type === 'click' || ev.type === 'submit') {
                    const m = document.getElementById('modal-view-lock');
                    if (m && m.classList.contains('hidden')) openWaitressEditGate();
                }
                return;
            }
            if (ev.type === 'click' || ev.type === 'submit') {
                const m = document.getElementById('modal-view-lock');
                if (m && m.classList.contains('hidden')) {
                    const r = currentRole;
                    openViewLockGate(r, () => { viewPass[r] = true; updateViewLockButtons(); showToast('Cambios desbloqueados 🔓 en ' + VIEW_LOCK_NAMES[r], 'success'); });
                }
            }
        }
        ['click', 'mousedown', 'keydown', 'submit', 'change'].forEach(evn => document.addEventListener(evn, viewOnlyGuard, true));

        // Cocina y Vista Cliente solo aparecen en el menú cuando el admin ya entró con su PIN ("ver como…").
        function updateRoleNavVisibility() {
            const adm = !!isAdminUnlocked;
            ['kitchen', 'customer'].forEach(r => { const b = document.getElementById('role-btn-' + r); if (b) b.classList.toggle('hidden', !adm && !(r === 'kitchen' && kitchenLocked) && !(r === 'customer' && customerLockedMesaCode)); });
            const old = document.getElementById('admin-viewas-banner'); if (old) old.remove();
            // Pantalla de entrada: sin sesión de admin (y sin enlace de mesero/cocina/cliente) solo se ve el login de Admin
            updateViewLockButtons(); updateTeamMenuBtn();
            const vg = viewLockGateRole();
            if (vg) { const vm = document.getElementById('modal-view-lock'); if (vm && vm.classList.contains('hidden')) openViewLockGate(vg); }
            const gate = adminGateNeeded();
            const nav = document.getElementById('role-nav'); if (nav) nav.classList.toggle('hidden', gate);
            if (gate) {
                const m = document.getElementById('modal-admin-auth');
                if (m && m.classList.contains('hidden')) openAdminAuthModal();
                else if (m && adminAuthMode === 'migrate' && adminHasPin()) setAdminAuthMode('login');
            }
        }
        function adminGateNeeded() { return !isAdminUnlocked && !kitchenLocked && !waiterLocked && !customerLockedMesaCode; }
        const ADMIN_PIN_BYPASS = false; // true = entrar a Admin sin PIN (solo para pruebas)
        function switchRole(role) {
            if (customerLockedMesaCode && role !== 'customer') return;
            if (kitchenLocked && role !== 'kitchen') return;
            if (waiterLocked && role !== 'waitress') return;
            Object.keys(viewPass).forEach(k => { if (k !== role) delete viewPass[k]; });
            // ⚠️ MODO PRUEBAS: entra a Admin sin PIN. Para volver a pedir PIN, cambia a false.
            if (ADMIN_PIN_BYPASS) isAdminUnlocked = (role === 'admin');
            if (role === 'admin' && !isAdminUnlocked) {
                openAdminAuthModal();
                return;
            }

            currentRole = role;
            try { if (role !== 'customer') sessionStorage.setItem('juquila_current_role', role); } catch (e) {}
            ['waitress', 'admin', 'customer', 'kitchen'].forEach(r => {
                const sec = document.getElementById(`role-view-${r}`);
                const btn = document.getElementById(`role-btn-${r}`);
                if (sec) sec.classList.add('hidden');
                if (btn) {
                    btn.classList.remove('bg-orange-600', 'text-white', 'shadow-md');
                    btn.classList.add('text-slate-400');
                }
            });

            document.getElementById(`role-view-${role}`).classList.remove('hidden');
            const activeBtn = document.getElementById(`role-btn-${role}`);
            activeBtn.classList.add('bg-orange-600', 'text-white', 'shadow-md');
            activeBtn.classList.remove('text-slate-400');

            updateRoleNavVisibility();
            if (viewOnlyActive()) showToast(waitressViewOnly() ? '👁️ Solo vista. Toca el candado 🔒 para modificar.' : '👁️ Modo solo vista. Para hacer cambios escribe la contraseña de esta vista.', 'info');
            if (role === 'admin') renderAdminLiveMonitor();
            if (role === 'kitchen') renderKitchenView();
            if (role === 'customer') {
                populateCustomerDropdown();
                renderCustomerView();
            }
            if (role === 'waitress') {
                renderWaitressTablesList();
                renderWaitressOrderPanel();
                renderPayingTablesBanner();
                maybeOpenWaitressLogin();
            }
            updateWaitressHeaderLogout();
            closeTeamMenu(); updateTeamMenuBtn();
        }

        // --- SEGURIDAD: PIN DE ADMIN Y PIN POR MESERA ---
        function bytesToHex(buf) { return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''); }
        function cryptoAvailable() { return !!(window.crypto && crypto.subtle && crypto.getRandomValues); }
        function randomSaltHex() { const a = new Uint8Array(16); crypto.getRandomValues(a); return bytesToHex(a); }
        async function sha256Hex(text) {
            return bytesToHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
        }
        async function hashPin(pin, saltHex, iter) {
            const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
            const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(saltHex), iterations: iter || PBKDF2_ITER, hash: 'SHA-256' }, key, 256);
            return bytesToHex(bits);
        }
        function timingSafeEqual(a, b) {
            a = String(a || ''); b = String(b || '');
            if (a.length !== b.length) return false;
            let r = 0;
            for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
            return r === 0;
        }
        function isWeakPin(pin) {
            if (/^(\d)\1+$/.test(pin)) return true;
            return '01234567890123456789'.includes(pin) || '98765432109876543210'.includes(pin);
        }
        function escAttr(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

        // Bloqueo por intentos fallidos (3 fallos = espera creciente)
        function getLockState(scope) { try { return JSON.parse(localStorage.getItem('juquila_lock_' + scope)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } }
        function setLockState(scope, st) { try { localStorage.setItem('juquila_lock_' + scope, JSON.stringify(st)); } catch (e) {} }
        function lockRemainingSec(scope) { return Math.max(0, Math.ceil((getLockState(scope).until - Date.now()) / 1000)); }
        function registerFailedAttempt(scope) {
            const st = getLockState(scope);
            st.n = (st.n || 0) + 1;
            if (st.n % 3 === 0) {
                const step = Math.floor(st.n / 3);
                st.until = Date.now() + Math.min(30 * Math.pow(2, step - 1), 900) * 1000;
            }
            setLockState(scope, st);
            return st;
        }
        function clearFailedAttempts(scope) { setLockState(scope, { n: 0, until: 0 }); }
        function fmtWait(sec) { return sec >= 60 ? `${Math.ceil(sec / 60)} min` : `${sec} s`; }

        // Cierre automático por inactividad
        let lastActivityAt = Date.now();
        ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { lastActivityAt = Date.now(); }, { passive: true }));
        setInterval(() => {
            const idle = Date.now() - lastActivityAt;
            if (ADMIN_IDLE_MS > 0 && isAdminUnlocked && idle > ADMIN_IDLE_MS) {
                lockAdminSession();
                showToast('Modo Admin bloqueado por inactividad', 'info');
            }
            if (WAITRESS_IDLE_MS > 0 && currentWaitressSession && idle > WAITRESS_IDLE_MS) {
                logoutWaitress();
                showToast('Sesión de mesera cerrada por inactividad', 'info');
            }
        }, 15000);

        // --- ADMIN ---
        let adminAuthMode = 'login';
        let adminMigrationVerified = false;

        function adminHasPin() { return !!(storeConfig.adminAuth && storeConfig.adminAuth.hash && storeConfig.adminAuth.salt); }

        function showAdminAuthError(msg) {
            const err = document.getElementById('admin-auth-error');
            err.textContent = msg;
            err.classList.remove('hidden');
        }

        function setAdminAuthMode(mode) {
            adminAuthMode = mode;
            const help = document.getElementById('admin-auth-help');
            const curWrap = document.getElementById('admin-auth-current-wrap');
            const curLabel = document.getElementById('admin-auth-current-label');
            const curInput = document.getElementById('admin-password-input');
            const newWrap = document.getElementById('admin-auth-new-wrap');
            const submit = document.getElementById('admin-auth-submit');
            document.getElementById('admin-auth-error').classList.add('hidden');
            curInput.value = '';
            document.getElementById('admin-new-pin').value = '';
            document.getElementById('admin-new-pin2').value = '';
            curInput.setAttribute('inputmode', 'text');
            curInput.maxLength = 64;
            curInput.type = 'password';
            const eye = document.getElementById('admin-pw-eye'); if (eye) eye.className = 'fa-solid fa-eye';
            const userWrap = document.getElementById('admin-user-wrap');
            const uIn = document.getElementById('admin-user-input'); if (uIn) uIn.value = '';
            const nuIn = document.getElementById('admin-new-user'); if (nuIn) nuIn.value = (storeConfig.adminAuth && storeConfig.adminAuth.user) || '';
            curWrap.classList.toggle('hidden', mode === 'setup');
            if (userWrap) userWrap.classList.toggle('hidden', mode !== 'login');
            newWrap.classList.toggle('hidden', mode === 'login' || mode === 'migrate');
            if (mode === 'login') {
                const hasUser = !!(storeConfig.adminAuth && storeConfig.adminAuth.user);
                help.textContent = hasUser ? 'Inicia sesión para administrar el restaurante.' : 'Primera vez con usuario: escribe el usuario que quieres usar y tu contraseña actual. Se guardará para la próxima.';
                curLabel.textContent = 'Contraseña';
                submit.textContent = 'Entrar';
            } else if (mode === 'migrate') {
                help.textContent = 'Por seguridad, el sistema ahora usa usuario y contraseña propios. Primero confirma la contraseña actual y después los crearás.';
                curLabel.textContent = 'Contraseña actual';
                submit.textContent = 'Continuar';
            } else if (mode === 'setup') {
                help.textContent = 'Crea tu usuario y contraseña de administrador.';
                submit.textContent = 'Guardar y entrar';
            } else {
                help.textContent = 'Para cambiar tus datos, escribe la contraseña actual y luego el usuario y la contraseña nuevos.';
                curLabel.textContent = 'Contraseña actual';
                submit.textContent = 'Guardar cambios';
            }
        }

        function openAdminAuthModal(mode) {
            if (!cryptoAvailable()) {
                showToast('El acceso seguro requiere abrir el sistema desde https (o localhost)', 'error');
                return;
            }
            adminMigrationVerified = false;
            if (mode === 'change' && !adminHasPin()) mode = 'migrate';
            setAdminAuthMode(mode || (adminHasPin() ? 'login' : 'migrate'));
            { const lg = document.getElementById('admin-login-logo'), br = document.getElementById('brand-logo'); if (lg && br) lg.src = br.src; }
            openModal('modal-admin-auth');
            setTimeout(() => {
                const el = document.getElementById(adminAuthMode === 'setup' ? 'admin-new-user' : (adminAuthMode === 'login' ? 'admin-user-input' : 'admin-password-input'));
                if (el) el.focus();
            }, 50);
        }

        function toggleAdminPwVisibility() {
            const i = document.getElementById('admin-password-input'), e = document.getElementById('admin-pw-eye');
            const show = i.type === 'password';
            i.type = show ? 'text' : 'password';
            if (e) e.className = show ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
        }
        function validAdminUser(u) { return /^[a-z0-9._-]{3,24}$/.test(u); }
        function cancelAdminAuthModal() {
            if (adminGateNeeded()) return; // en la pantalla de entrada no se puede cerrar el login
            adminMigrationVerified = false;
            closeModal('modal-admin-auth');
            document.getElementById('admin-password-input').value = '';
            document.getElementById('admin-new-pin').value = '';
            document.getElementById('admin-new-pin2').value = '';
            document.getElementById('admin-auth-error').classList.add('hidden');
        }

        async function verifyAdminSecret(secret) {
            const a = storeConfig.adminAuth;
            if (!a) return false;
            const h = await hashPin(secret, a.salt, a.iter);
            return timingSafeEqual(h, a.hash);
        }

        async function saveNewAdminPin() {
            const p1 = document.getElementById('admin-new-pin').value.trim();
            const p2 = document.getElementById('admin-new-pin2').value.trim();
            const user = (document.getElementById('admin-new-user').value || '').trim().toLowerCase();
            if (!validAdminUser(user)) { showAdminAuthError('El usuario debe tener de 3 a 24 caracteres: letras, números, punto, guion o guion bajo (sin espacios).'); return false; }
            if (p1.length < 6 || p1.length > 32) { showAdminAuthError('La contraseña debe tener de 6 a 32 caracteres.'); return false; }
            if (/^\d+$/.test(p1) && isWeakPin(p1)) { showAdminAuthError('Esa contraseña es muy fácil de adivinar. Evita secuencias y números repetidos.'); return false; }
            if (p1 !== p2) { showAdminAuthError('Las dos contraseñas no coinciden.'); return false; }
            const salt = randomSaltHex();
            const hash = await hashPin(p1, salt, PBKDF2_ITER);
            storeConfig.adminAuth = { user, salt, hash, iter: PBKDF2_ITER, updatedAt: new Date().toISOString() };
            saveData();
            try {
                if (timingSafeEqual(await sha256Hex(p1), LEGACY_ADMIN_HASH)) {
                    showToast('Guardado, pero esa clave ya era conocida: te conviene cambiarla pronto', 'warning');
                }
            } catch (e) {}
            return true;
        }

        function unlockAdmin(msg) {
            isAdminUnlocked = true;
            lastActivityAt = Date.now();
            try { sessionStorage.setItem('juquila_admin_unlocked', '1'); } catch (e) {}
            closeModal('modal-admin-auth');
            adminMigrationVerified = false;
            switchRole('admin');
            showToast(msg || 'Acceso a Modo Admin / Caja concedido', 'success');
        }

        async function verifyAdminPassword(e) {
            e.preventDefault();
            const input = document.getElementById('admin-password-input');
            const scope = 'admin';
            try {
                if (adminAuthMode === 'setup') {
                    if (!adminMigrationVerified) { setAdminAuthMode(adminHasPin() ? 'login' : 'migrate'); return; }
                    if (await saveNewAdminPin()) unlockAdmin('Usuario y contraseña guardados. ¡Acceso concedido!');
                    return;
                }
                const rem = lockRemainingSec(scope);
                if (rem > 0) { showAdminAuthError(`Demasiados intentos. Espera ${fmtWait(rem)} para volver a intentar.`); return; }
                const typed = input.value;
                const userTyped = ((document.getElementById('admin-user-input') || {}).value || '').trim().toLowerCase();
                // Con Firebase activo, este mismo panel inicia la sesión de la nube (un solo login)
                // Teléfono con sesión de admin ya verificada: sigue la clave de administración de siempre (usuario + clave corta)
                if (adminAuthMode === 'login' && AUTH_ON && cloudAuthUser && !window.__rolesDone) { showAdminAuthError('Verificando la cuenta, intenta en un momento.'); return; }
                if (adminAuthMode === 'login' && AUTH_ON && !(cloudAuthUser && cloudIsAdmin)) {
                    if (!window.__fbAuth) { showAdminAuthError('No se pudo conectar con el servidor. Revisa tu internet e intenta de nuevo.'); return; }
                    if (!userTyped || !typed) { showAdminAuthError('Escribe tu usuario y contraseña.'); return; }
                    let _em = userTyped;
                    if (_em.indexOf('@') === -1) _em += '@' + ((typeof AUTH_EMAIL_DOMAIN !== 'undefined' && AUTH_EMAIL_DOMAIN) || 'pargo.mx');
                    try {
                        await window.__fbAuth.signInWithEmailAndPassword(_em, typed);
                        window.__justSignedIn = true;
                        try { const _cu = window.__fbAuth.currentUser; if (_cu && window.__checkAdminRole) window.__checkAdminRole(_cu); } catch (e) {}
                        input.value = '';
                        const _ue = document.getElementById('admin-user-input'); if (_ue) _ue.value = '';
                    } catch (fe) {
                        const c = fe && fe.code || '';
                        showAdminAuthError(c === 'auth/network-request-failed' ? 'Sin conexión a internet.' : c === 'auth/too-many-requests' ? 'Demasiados intentos. Espera unos minutos.' : 'Usuario o contraseña incorrectos.');
                        input.value = ''; input.focus();
                    }
                    return; // al iniciar sesión se comprueba si es admin; si lo es, se pide la clave de administración
                }
                const savedUser = (storeConfig.adminAuth && storeConfig.adminAuth.user) || '';
                if (adminAuthMode === 'login') {
                    if (!userTyped) { showAdminAuthError('Escribe tu usuario.'); return; }
                    if (!savedUser && !validAdminUser(userTyped)) { showAdminAuthError('Elige un usuario de 3 a 24 caracteres: letras, números, punto, guion o guion bajo.'); return; }
                }
                if (!typed) { showAdminAuthError('Escribe tu contraseña.'); return; }

                let ok = false;
                if (adminAuthMode === 'migrate') {
                    ok = timingSafeEqual(await sha256Hex(typed), LEGACY_ADMIN_HASH);
                } else {
                    ok = await verifyAdminSecret(typed);
                    if (ok && adminAuthMode === 'login' && savedUser && savedUser !== userTyped) ok = false;
                }

                if (!ok) {
                    const st = registerFailedAttempt(scope);
                    const wait = lockRemainingSec(scope);
                    showAdminAuthError(wait > 0 ? `Demasiados intentos. Espera ${fmtWait(wait)}.` : `Usuario o contraseña incorrectos. Te quedan ${3 - (st.n % 3)} intentos antes del bloqueo temporal.`);
                    input.value = '';
                    input.focus();
                    return;
                }

                clearFailedAttempts(scope);
                if (adminAuthMode === 'login') {
                    if (!savedUser) { storeConfig.adminAuth.user = userTyped; saveData(); }
                    document.getElementById('admin-user-input').value = '';
                    unlockAdmin();
                } else if (adminAuthMode === 'migrate') {
                    adminMigrationVerified = true;
                    setAdminAuthMode('setup');
                    setTimeout(() => document.getElementById('admin-new-pin').focus(), 50);
                } else if (adminAuthMode === 'change') {
                    if (await saveNewAdminPin()) {
                        closeModal('modal-admin-auth');
                        showToast('Usuario y contraseña actualizados', 'success');
                    }
                }
            } catch (err) {
                showAdminAuthError('No se pudo verificar en este navegador.');
            }
        }

        function lockAdminSession() {
            isAdminUnlocked = false;
            try { sessionStorage.removeItem('juquila_admin_unlocked'); sessionStorage.removeItem('juquila_current_role'); } catch (e) {}
            switchRole('waitress');
            updateRoleNavVisibility();
            showToast('Modo Admin bloqueado', 'info');
        }

        // --- MESERA: ACCESO CON USUARIO Y CONTRASEÑA PROPIOS ---
        let waitressSessionRestored = false;
        function waitressHasPin(st) { return !!(st && st.pinHash && st.pinSalt); }
        function normStaffUser(v) { return String(v == null ? '' : v).trim().toLowerCase(); }

        // Mesera guardada antes de que existieran usuarios: se le genera uno (su primer nombre) para que no se quede sin entrar
        function ensureStaffUsernames() {
            let changed = false;
            const used = new Set(staff.map(x => normStaffUser(x.user)).filter(Boolean));
            staff.forEach(x => {
                if (normStaffUser(x.user)) return;
                let base = String(x.name || '').trim().split(/\s+/)[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);
                if (base.length < 3) base = (base + 'mesera').slice(0, 20);
                let u = base, i = 2;
                while (used.has(u)) u = base + (i++);
                x.user = u; used.add(u); changed = true;
            });
            return changed;
        }

        function canViewTable(t) {
            // El admin ve todo solo en su pantalla de Admin. En la pantalla de meseras
            // (aunque el admin esté desbloqueado) cada quien ve únicamente lo libre y lo suyo.
            if (isAdminUnlocked && currentRole === 'admin') return true;
            // Supervisión: el admin en la pantalla de Mesera (sin iniciar sesión como mesera) ve todas las mesas y quién las atiende
            if (isAdminUnlocked && currentRole === 'waitress' && !currentWaitressSession && !waiterLocked && !kitchenLocked && !customerLockedMesaCode) return true;
            if (t.status === 'free') return true;
            return !!currentWaitressSession && t.waiter === currentWaitressSession;
        }

        function showWaitressAuthError(msg) {
            const el = document.getElementById('waitress-auth-error');
            if (!el) return;
            el.textContent = msg || '';
            el.classList.toggle('hidden', !msg);
        }

        function toggleWaitressPwVisibility() {
            const inp = document.getElementById('waitress-password-input');
            const eye = document.getElementById('waitress-pw-eye');
            if (!inp) return;
            const show = inp.type === 'password';
            inp.type = show ? 'text' : 'password';
            if (eye) eye.className = 'fa-solid ' + (show ? 'fa-eye-slash' : 'fa-eye');
        }

        function updateWaitressSessionUI() {
            const loginBox = document.getElementById('waitress-login-box');
            const sessBox = document.getElementById('waitress-session-box');
            if (loginBox && sessBox) {
                if (currentWaitressSession) {
                    const st = staff.find(s => s.name === currentWaitressSession);
                    document.getElementById('waitress-session-name').textContent = currentWaitressSession;
                    document.getElementById('waitress-session-shift').textContent = st ? (st.role || 'Mesera') : '';
                    const _av = document.getElementById('waitress-session-avatar'); if (_av) _av.innerHTML = staffAvatarHtml(currentWaitressSession, 44);
                    loginBox.classList.add('hidden');
                    sessBox.classList.remove('hidden');
                } else {
                    loginBox.classList.remove('hidden');
                    sessBox.classList.add('hidden');
                }
            }
            updateWaitressHeaderLogout();
        }

        // Botón "Cerrar sesión" de la barra superior: visible solo con una mesera dentro y en la pantalla de Mesera
        function updateWaitressHeaderLogout() {
            updateWaitressAdminLockUI();
            const b = document.getElementById('waitress-header-logout');
            if (!b) return;
            const on = !!currentWaitressSession && currentRole === 'waitress';
            b.classList.toggle('hidden', !on);
            b.classList.toggle('flex', on);
            const n = document.getElementById('waitress-header-logout-name');
            if (n) n.textContent = on ? 'Salir · ' + currentWaitressSession.split(' ')[0] : 'Cerrar sesión';
        }

        function waitressLoginNeeded() { return !currentWaitressSession && waiterLocked; }

        function openWaitressLogin() {
            if (currentWaitressSession) return;
            if (waitressViewOnly()) { openWaitressEditGate(); return; }
            const lg = document.getElementById('waitress-login-logo'), br = document.getElementById('brand-logo');
            if (lg && br) lg.src = br.src;
            const u = document.getElementById('waitress-user-input'), p = document.getElementById('waitress-password-input');
            u.value = ''; p.value = ''; p.type = 'password';
            const eye = document.getElementById('waitress-pw-eye'); if (eye) eye.className = 'fa-solid fa-eye';
            showWaitressAuthError('');
            // En el enlace de meseras no se puede cerrar la pantalla de entrada; desde Admin sí
            ['waitress-auth-cancel', 'waitress-auth-close'].forEach(id => { const el = document.getElementById(id); if (el) el.classList.toggle('hidden', !!waiterLocked); });
            openModal('modal-waitress-auth');
            setTimeout(() => u.focus(), 50);
        }

        function cancelWaitressLogin() {
            if (waiterLocked) return;
            closeModal('modal-waitress-auth');
        }

        function maybeOpenWaitressLogin() {
            if (!waitressLoginNeeded() || adminGateNeeded()) return;
            const m = document.getElementById('modal-waitress-auth');
            if (m && m.classList.contains('hidden')) openWaitressLogin();
        }

        async function verifyWaitressLogin(e) {
            if (e) e.preventDefault();
            showWaitressAuthError('');
            if (!cryptoAvailable()) { showWaitressAuthError('Abre el sistema desde https para iniciar sesión.'); return; }
            const userTyped = normStaffUser(document.getElementById('waitress-user-input').value);
            const passInput = document.getElementById('waitress-password-input');
            const typed = passInput.value;
            if (!userTyped) { showWaitressAuthError('Escribe tu usuario.'); return; }
            if (!typed) { showWaitressAuthError('Escribe tu contraseña.'); return; }
            const scope = 'wu-' + userTyped;
            const rem = lockRemainingSec(scope);
            if (rem > 0) { showWaitressAuthError(`Demasiados intentos. Espera ${fmtWait(rem)}.`); return; }
            const st = staff.find(x => normStaffUser(x.user) === userTyped);
            if (st && st.status === 'active' && !waitressHasPin(st)) { showWaitressAuthError('Aún no tienes contraseña. Pídele al administrador que te la asigne.'); return; }
            try {
                let ok = false;
                if (st && st.status === 'active') {
                    const h = await hashPin(typed, st.pinSalt, st.pinIter);
                    ok = timingSafeEqual(h, st.pinHash);
                } else {
                    await hashPin(typed, randomSaltHex(), PBKDF2_ITER); // mismo tiempo de respuesta aunque el usuario no exista
                }
                if (ok) {
                    clearFailedAttempts(scope);
                    delete viewPass.waitress;
                    currentWaitressSession = st.name;
                    activeWaitressTableId = null;
                    lastActivityAt = Date.now();
                    try { sessionStorage.setItem('juquila_waitress_session', st.name); } catch (err) {}
                    passInput.value = '';
                    closeModal('modal-waitress-auth');
                    updateWaitressSessionUI();
                    refreshAllTableViews();
                    showToast(`¡Hola, ${st.name}!`, 'success');
                } else {
                    const state = registerFailedAttempt(scope);
                    const wait = lockRemainingSec(scope);
                    showWaitressAuthError(wait > 0 ? `Demasiados intentos. Espera ${fmtWait(wait)}.` : `Usuario o contraseña incorrectos. Te quedan ${3 - (state.n % 3)} intentos antes del bloqueo temporal.`);
                    passInput.value = '';
                    passInput.focus();
                }
            } catch (err) {
                showWaitressAuthError('No se pudo verificar en este navegador.');
            }
        }

        // Cerrar sesión: la mesera sale y la pantalla vuelve a pedir usuario y contraseña
        function logoutWaitress() {
            delete viewPass.waitress;
            currentWaitressSession = '';
            activeWaitressTableId = null;
            try { sessionStorage.removeItem('juquila_waitress_session'); } catch (e) {}
            updateWaitressSessionUI();
            refreshAllTableViews();
            maybeOpenWaitressLogin();
        }


        // --- NOMBRE DEL RESTAURANTE Y WI-FI OPCIONAL ---
        function updateRestaurantName(newName) {
            const cleanName = newName.trim() || ('' + NEG.nombre + '');
            storeConfig.businessName = cleanName;
            saveData();

            const headerEl = document.getElementById('header-restaurant-name');
            const printInput = document.getElementById('wifi-business-name');
            const customerPhoneTitle = document.getElementById('customer-phone-restaurant-name');

            if (headerEl) headerEl.textContent = cleanName;
            if (printInput && printInput.value !== newName) printInput.value = newName;
            if (customerPhoneTitle) customerPhoneTitle.textContent = cleanName;
            document.title = `${cleanName} - Punto de Venta`;

            if (typeof renderPrintableMenu === 'function') renderPrintableMenu(cleanName.toUpperCase());

            document.querySelectorAll('.print-table-brand-label').forEach(el => {
                el.textContent = cleanName.toUpperCase();
            });
        }

        function applyStoreLogo() {
            const b = document.getElementById('brand-logo');
            if (!b) return;
            if (!window._defaultLogoSrc) window._defaultLogoSrc = b.src;
            const src = storeConfig.logo || window._defaultLogoSrc;
            if (b.src !== src) b.src = src;
            const pv = document.getElementById('logo-upload-preview');
            if (pv) pv.src = src;
            const rm = document.getElementById('logo-remove-btn');
            if (rm) rm.classList.toggle('hidden', !storeConfig.logo);
            if (storeConfig.logo) { const fav = document.querySelector('link[rel="icon"]'); if (fav) fav.href = storeConfig.logo; }
        }
        function uploadStoreLogo(ev) {
            const f = ev.target.files && ev.target.files[0];
            if (!f) return;
            if (!/^image\//.test(f.type)) { showToast('Elige un archivo de imagen', 'warning'); return; }
            const url = URL.createObjectURL(f);
            const img = new Image();
            img.onload = () => {
                const r = Math.min(1, 420 / Math.max(img.width, img.height));
                const c = document.createElement('canvas');
                c.width = Math.max(1, Math.round(img.width * r)); c.height = Math.max(1, Math.round(img.height * r));
                const ctx = c.getContext('2d');
                const keepAlpha = /png|webp|gif|svg/.test(f.type);
                if (!keepAlpha) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
                ctx.drawImage(img, 0, 0, c.width, c.height);
                storeConfig.logo = c.toDataURL(keepAlpha ? 'image/png' : 'image/jpeg', 0.9);
                URL.revokeObjectURL(url);
                saveData();
                applyStoreLogo();
                updateRestaurantName(storeConfig.businessName || ('' + NEG.nombre + ''));
                showToast('Logo actualizado en encabezado, menú QR y ticket', 'success');
            };
            img.onerror = () => { URL.revokeObjectURL(url); showToast('No se pudo leer la imagen', 'error'); };
            img.src = url;
            ev.target.value = '';
        }
        function removeStoreLogo() {
            storeConfig.logo = '';
            saveData();
            applyStoreLogo();
            updateRestaurantName(storeConfig.businessName || ('' + NEG.nombre + ''));
            showToast('Se restauró el logo original', 'info');
        }
        function syncStoreConfigInputs() {
            const nameVal = storeConfig.businessName || ('' + NEG.nombre + '');
            const printInput = document.getElementById('wifi-business-name');
            const enabledSelect = document.getElementById('wifi-enabled-select');
            const ssidInput = document.getElementById('wifi-ssid-input');
            const passInput = document.getElementById('wifi-pass-input');

            if (printInput) printInput.value = nameVal;
            const bankNameEl = document.getElementById('bank-name-input');
            const bankHolderEl = document.getElementById('bank-holder-input');
            const bankClabeEl = document.getElementById('bank-clabe-input');
            if (bankNameEl && document.activeElement !== bankNameEl) bankNameEl.value = storeConfig.bankName || '';
            if (bankHolderEl && document.activeElement !== bankHolderEl) bankHolderEl.value = storeConfig.bankHolder || '';
            if (bankClabeEl && document.activeElement !== bankClabeEl) bankClabeEl.value = storeConfig.bankClabe || '';
            if (enabledSelect) enabledSelect.value = storeConfig.hasWifi ? 'yes' : 'no';
            if (ssidInput) ssidInput.value = storeConfig.wifiSsid || '';
            if (passInput) passInput.value = storeConfig.wifiPass || '';

            applyStoreLogo();
            updateRestaurantName(nameVal);
            toggleWifiInputsVisibility();
        }

        function toggleWifiInputsVisibility() {
            const ssidWrapper = document.getElementById('wifi-ssid-wrapper');
            const passWrapper = document.getElementById('wifi-pass-wrapper');
            if (!ssidWrapper || !passWrapper) return;

            if (storeConfig.hasWifi) {
                ssidWrapper.classList.remove('hidden');
                passWrapper.classList.remove('hidden');
            } else {
                ssidWrapper.classList.add('hidden');
                passWrapper.classList.add('hidden');
            }
        }

        function toggleWifiFieldsAndSave() {
            const enabledSelect = document.getElementById('wifi-enabled-select');
            storeConfig.hasWifi = enabledSelect.value === 'yes';
            toggleWifiInputsVisibility();
            saveData();
            renderPrintableSheet();
            showToast(storeConfig.hasWifi ? 'Wi-Fi activado en el reverso del QR' : 'Modo sin Wi-Fi activado: los clientes usarán sus datos móviles', 'info');
        }

        function updateWifiConfigFromInputs() {
            const ssidInput = document.getElementById('wifi-ssid-input');
            const passInput = document.getElementById('wifi-pass-input');

            storeConfig.wifiSsid = ssidInput.value.trim();
            storeConfig.wifiPass = passInput.value.trim();

            saveData();
            renderPrintableSheet();
        }

        function getWifiFooterHtml() {
            if (storeConfig.hasWifi && (storeConfig.wifiSsid || storeConfig.wifiPass)) {
                return `
                    <span><i class="fa-solid fa-wifi text-slate-400"></i> Wi-Fi: <strong>${storeConfig.wifiSsid || 'Disponible'}</strong></span>
                    <span>Clave: <strong>${storeConfig.wifiPass || 'Sin clave'}</strong></span>
                    <span>¡Gracias por su preferencia!</span>
                `;
            }
            return `
                <span><i class="fa-solid fa-signal text-slate-400"></i> Escanea el código QR usando los <strong>datos móviles</strong> de tu teléfono</span>
                <span>¡Gracias por su preferencia!</span>
            `;
        }

        // --- DESCARGAR PDF (UNA MESA O TODAS LAS MESAS) ---
        async function downloadSingleTablePDF() {
            printAllTablesMode = false;
            const tableId = parseInt(document.getElementById('print-selected-table-select').value) || tables[0]?.id;
            const table = tables.find(t => t.id === tableId) || tables[0];
            // El archivo lleva el nombre del restaurante tal cual (con acentos), sin símbolos no permitidos
            const cleanPart = t => String(t || '').replace(/[\\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
            const fileName = `Menu ${cleanPart(storeConfig.businessName) || ('' + NEG.nombre + '')} - ${cleanPart(table ? table.name : 'Mesa 1')}.pdf`;

            // Hojas a tamaño real (carta) fuera de pantalla, una tras otra con salto de página
            const data = buildPrintPages();
            const total = data.pages.length;
            const host = document.createElement('div');
            host.style.cssText = 'position:fixed;left:-20000px;top:0;width:816px;background:#fff';
            // El contenido va en un div interior SIN posición: html2pdf clona el elemento y, si el clon
            // conserva "left:-20000px", el PDF sale en blanco.
            const inner = document.createElement('div');
            inner.style.cssText = 'width:816px;background:#fff';
            inner.innerHTML = data.pages.map((c, i) => wrapPdfPage(c, i + 1, total) + (i < total - 1 ? '<div class="html2pdf__page-break"></div>' : '')).join('');
            host.appendChild(inner);
            document.body.appendChild(host);
            fillPdfQrs(inner);
            // El QR se dibuja en <canvas>, que se pierde al clonar: se cambia por imagen
            inner.querySelectorAll('[data-qr] canvas').forEach(cv => {
                try { const im = document.createElement('img'); im.src = cv.toDataURL('image/png'); im.style.cssText = 'width:170px;height:170px;display:block'; cv.parentNode.querySelectorAll('img').forEach(x => x.remove()); cv.replaceWith(im); } catch (e) {}
            });
            // esperar a que carguen las imágenes
            await Promise.all(Array.from(inner.querySelectorAll('img')).map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; setTimeout(r, 4000); })));
            await new Promise(r => setTimeout(r, 200));
            try {
                await generatePDFFile(inner, document.getElementById('btn-download-single-pdf'), fileName, { margin: [0, 0, 0, 0], pagebreak: { mode: ['css', 'legacy'] } });
            } finally {
                host.remove();
            }
        }

        async function generatePDFFile(element, btn, fileName, optOverride = null) {
            if (!element || typeof html2pdf === 'undefined') {
                showToast('No se pudo cargar el generador de PDF', 'error');
                return;
            }

            const originalText = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-sm"></i> GENERANDO...';

            const opt = {
                margin: [8, 8, 8, 8],
                filename: fileName,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: false },
                jsPDF: { unit: 'mm', format: 'letter', orientation: 'portrait' },
                pagebreak: { mode: ['css', 'legacy'] }
            };
            if (optOverride) Object.assign(opt, optOverride);

            try {
                await html2pdf().set(opt).from(element).save();
                showToast(`Archivo "${fileName}" descargado con éxito`, 'success');
            } catch (e) {
                showToast('Ocurrió un error al generar el PDF', 'error');
            } finally {
                btn.disabled = false;
                btn.innerHTML = originalText;
            }
        }

        // --- TICKET / RECIBO DESCARGABLE EN PDF ---
        function formatTicketMoney(n) {
            return '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }

        // Dibuja el ticket (cuenta o venta cobrada) con precio unitario, subtotal por producto y total
        function renderTicketSheet(d) {
            const money = formatTicketMoney;
            const isSale = d.kind === 'venta';
            const items = d.items || [];
            const total = Number(d.total || 0);
            const count = items.reduce((sum, i) => sum + (i.qty || 0), 0);

            const _brandImg = document.getElementById('brand-logo');
            const _logoWrap = document.getElementById('ticket-logo-wrap');
            const _logoFb = document.getElementById('ticket-logo-fallback');
            if (_brandImg && _brandImg.src && _logoWrap) {
                { const _tl = document.getElementById('ticket-logo'); _tl.src = _brandImg.src; const _nw = _brandImg.naturalWidth, _nh = _brandImg.naturalHeight; if (_nw && _nh) _tl.style.width = Math.round(64 * _nw / _nh) + 'px'; }
                _logoWrap.classList.remove('hidden');
                if (_logoFb) _logoFb.classList.add('hidden');
            } else if (_logoFb) {
                _logoFb.classList.remove('hidden');
            }
            document.getElementById('ticket-business-name').textContent = String(d.businessName).toUpperCase();
            document.getElementById('ticket-doc-type').textContent = isSale ? 'Ticket de venta' : 'Cuenta · Ticket de consumo';

            const _waiterStaff = (typeof staff !== 'undefined') ? staff.find(s => s.name === d.waiter) : null;
            const waiterLabel = (_waiterStaff && _waiterStaff.role) ? _waiterStaff.role : 'Atendió';
            const info = [
                ['Folio', isSale ? d.folio : 'Cuenta abierta'],
                ['Fecha', d.dateStr || '—'],
                ['Hora', d.timeStr || '—'],
                ['Mesa', d.tableName],
                ['Personas', d.guests ? d.guests : '—'],
                [waiterLabel, d.waiter || '—']
            ];
            document.getElementById('ticket-info-grid').innerHTML = info.map(([k, v]) => `
                <div class="flex justify-between items-baseline gap-3 py-0.5" style="border-bottom:1px dotted #e2e8f0;"><span class="text-slate-500 shrink-0 uppercase tracking-wide" style="font-size:9px;">${escapeHtmlText(String(k))}</span><strong class="text-slate-900 text-right min-w-0" style="word-break:break-word;">${escapeHtmlText(String(v))}</strong></div>
            `).join('');

            const body = document.getElementById('ticket-items-list');
            if (items.length === 0) {
                body.innerHTML = isSale
                    ? `<tr><td colspan="3" class="py-2 text-slate-600">Consumo cerrado (${escapeHtmlText(d.method || 'Efectivo')})</td><td class="py-2 text-right font-bold">${money(total)}</td></tr>`
                    : `<tr><td colspan="4" class="py-3 text-center text-slate-400">Sin productos en la cuenta</td></tr>`;
            } else {
                body.innerHTML = items.map((item, idx) => `
                    <tr style="background:${idx % 2 ? '#f8fafc' : '#ffffff'};border-bottom:1px solid #e2e8f0;">
                        <td class="py-2 px-2 align-top font-black text-slate-900">${item.qty}</td>
                        <td class="py-2 align-top">
                            ${dishBadgePrint(dishNumByItem(item))}<span class="font-bold text-slate-800">${escapeHtmlText(item.name)}</span>
                            ${item.notes ? `<br><span class="text-[10px] text-orange-700 italic">Nota: ${escapeHtmlText(item.notes)}</span>` : ''}
                        </td>
                        <td class="py-2 px-1 align-top text-right text-slate-600 whitespace-nowrap">${money(item.price)}</td>
                        <td class="py-2 px-2 align-top text-right font-black text-slate-900 whitespace-nowrap">${money(item.price * item.qty)}</td>
                    </tr>
                `).join('');
            }

            document.getElementById('ticket-items-count').textContent = count;
            document.getElementById('ticket-subtotal-amount').textContent = money(total);
            document.getElementById('ticket-total-label').textContent = isSale ? 'Total pagado' : 'Total a pagar';
            document.getElementById('ticket-total-amount').textContent = `${money(total)} MXN`;
            document.getElementById('ticket-pay-line').textContent = isSale ? `Forma de pago: ${d.method || 'Efectivo'}` : '';
            { const cl = document.getElementById('ticket-cash-lines');
              const hasCash = isSale && d.received != null && isFinite(Number(d.received)) && (d.method || 'Efectivo') === 'Efectivo';
              if (cl) { cl.classList.toggle('hidden', !hasCash);
                if (hasCash) { document.getElementById('ticket-received-amount').textContent = money(Number(d.received)); document.getElementById('ticket-change-amount').textContent = money(Number(d.change || 0)); } } }
            document.getElementById('ticket-wifi-line').textContent = (storeConfig.hasWifi && (storeConfig.wifiSsid || storeConfig.wifiPass))
                ? `Wi-Fi: ${storeConfig.wifiSsid || 'Disponible'}${storeConfig.wifiPass ? ' · Clave: ' + storeConfig.wifiPass : ''}`
                : '';
            document.getElementById('ticket-disclaimer').textContent = isSale
                ? ('Gracias por tu visita y tu preferencia. “' + NEG.lema + '”. Pedidos y reservaciones: ' + NEG.telefono + '.')
                : 'Cuenta preliminar: no es comprobante de pago.';
        }

        function openTicketModalForTable(tableId) {
            const table = tables.find(t => t.id === tableId);
            if (!table) return;

            const now = new Date();
            const total = table.items.reduce((s, i) => s + (i.price * i.qty), 0);
            currentTicketData = {
                kind: 'cuenta', tableId: table.id, saleFolio: null, businessName: storeConfig.businessName || ('' + NEG.nombre + ''),
                tableName: table.name, guests: table.guests, waiter: table.waiter, folio: 'CUENTA',
                dateStr: now.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
                timeStr: now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
                when: now.toLocaleString('es-MX'),
                items: table.items.map(i => ({ sku: i.sku, name: i.name, price: i.price, qty: i.qty, notes: i.notes || '' })),
                total: total
            };
            renderTicketSheet(currentTicketData);
            document.getElementById('ticket-phone-input').value = table.customerPhone ? formatPhoneDisplay(table.customerPhone) : '';
            { const pb = document.getElementById('btn-ticket-proof'); if (pb) { pb.classList.add('hidden'); pb.classList.remove('flex'); } }
            setTicketShareVisibility();
            openModal('modal-ticket-receipt');
            scheduleTicketPdfPrefetch();
        }

        // Al cerrar una venta (mesa o pedido para llevar): preguntar si quiere su ticket en PDF
        function askTicketPdf(folio) {
            if (currentRole === 'waitress') return;
            try {
                const old = document.getElementById('ask-ticket-pdf'); if (old) old.remove();
                const d = document.createElement('div');
                d.id = 'ask-ticket-pdf';
                d.style.cssText = 'position:fixed;inset:0;z-index:100002;background:rgba(2,8,20,.75);display:flex;align-items:center;justify-content:center;padding:16px';
                d.innerHTML = '<div style="width:100%;max-width:360px;background:#170908;border:1px solid #4a2318;border-radius:22px;padding:22px;text-align:center;color:#fff;box-shadow:0 24px 60px rgba(0,0,0,.6)"><div style="font-size:40px">🧾</div><h3 style="margin:6px 0 4px;font-size:20px;font-weight:900">Venta cobrada</h3><p style="margin:0 0 16px;font-size:13px;color:#94a3b8">¿El cliente quiere descargar su ticket en PDF?</p><button id="ask-ticket-yes" style="display:block;width:100%;padding:13px;border-radius:14px;background:#10b981;color:#052e1f;font-weight:900;font-size:15px;margin-bottom:8px">Sí, descargar PDF</button><button id="ask-ticket-no" style="display:block;width:100%;padding:12px;border-radius:14px;background:#26100c;color:#cbd5e1;font-weight:800;font-size:14px">No, gracias</button></div>';
                document.body.appendChild(d);
                document.getElementById('ask-ticket-yes').onclick = function () { d.remove(); openTicketModalForSale(folio); setTimeout(function () { try { downloadTicketPDF(); } catch (e) {} }, 450); };
                document.getElementById('ask-ticket-no').onclick = function () { d.remove(); };
            } catch (e) {}
        }
        function openTicketModalForSale(folio) {
            const sale = salesHistory.find(s => s.id === folio);
            if (!sale) return;

            const closed = sale.closedAt ? new Date(sale.closedAt) : null;
            currentTicketData = {
                kind: 'venta', tableId: null, saleFolio: sale.id, businessName: storeConfig.businessName || ('' + NEG.nombre + ''),
                tableName: sale.tableName, guests: sale.guests, waiter: sale.waiter, folio: (sale.folioNum ? kitchenNumLabel(sale.folioNum) + ' · ' + sale.id : sale.id), method: sale.method || 'Efectivo',
                dateStr: closed ? closed.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : '—',
                timeStr: closed ? closed.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : (sale.time || '—'),
                when: closed ? closed.toLocaleString('es-MX') : sale.time,
                items: sale.items || [], total: sale.total,
                received: (sale.received != null ? sale.received : null), change: sale.change || 0
            };
            renderTicketSheet(currentTicketData);
            document.getElementById('ticket-phone-input').value = sale.phone ? formatPhoneDisplay(sale.phone) : '';
            const pb = document.getElementById('btn-ticket-proof');
            if (pb) { pb.classList.toggle('hidden', !sale.proof); pb.classList.toggle('flex', !!sale.proof); }
            setTicketShareVisibility();
            openModal('modal-ticket-receipt');
            scheduleTicketPdfPrefetch();
        }

        // --- ENVIAR EL TICKET EN PDF POR WHATSAPP ---
        let ticketPdfPromise = null;

        // Genera el PDF a la altura exacta del ticket (una sola hoja, fondo blanco, logo ya cargado)
        async function makeTicketPdfBlob() {
            const d = currentTicketData;
            if (!d) throw new Error('Sin datos de ticket');
            const safeName = (storeConfig.businessName || 'Ticket').replace(/[^a-zA-Z0-9_-]/g, '_');
            const fileName = `Ticket_${safeName}_${Date.now()}.pdf`;

            // Se obtiene la clase jsPDF que ya viene dentro de html2pdf (sin capturar pantalla)
            let JsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF || null;
            if (!JsPDF && typeof html2pdf !== 'undefined') {
                const tiny = document.createElement('canvas'); tiny.width = 100; tiny.height = 100;
                const tc = tiny.getContext('2d'); tc.fillStyle = '#fff'; tc.fillRect(0, 0, 100, 100);
                const seed = await html2pdf().set({ jsPDF: { unit: 'mm', format: [80, 100] } }).from(tiny, 'canvas').toPdf().get('pdf');
                JsPDF = seed.constructor;
            }
            if (!JsPDF) throw new Error('No cargó la librería de PDF (revisa el internet)');

            // Logo en PNG (si existe)
            let logoData = null, logoRatio = 1;
            try {
                const logo = document.getElementById('ticket-logo');
                const wrap = document.getElementById('ticket-logo-wrap');
                if (logo && logo.src && wrap && !wrap.classList.contains('hidden')) {
                    try { await logo.decode(); } catch (e) {}
                    const c = document.createElement('canvas');
                    c.width = logo.naturalWidth; c.height = logo.naturalHeight;
                    const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(logo, 0, 0);
                    logoData = c.toDataURL('image/png'); logoRatio = c.width / c.height;
                }
            } catch (e) { logoData = null; }

            const W = 80, M = 5, CWN = W - M * 2, PT = 0.3528;
            const isSale = d.kind === 'venta';
            const items = d.items || [];
            const count = items.reduce((s, i) => s + (i.qty || 0), 0);
            const money = formatTicketMoney;
            const waiterStaff = (typeof staff !== 'undefined') ? staff.find(s => s.name === d.waiter) : null;
            const waiterLabel = (waiterStaff && waiterStaff.role) ? waiterStaff.role : 'Atendió';
            const wifi = (storeConfig.hasWifi && (storeConfig.wifiSsid || storeConfig.wifiPass)) ? `Wi-Fi: ${storeConfig.wifiSsid || 'Disponible'}${storeConfig.wifiPass ? ' · Clave: ' + storeConfig.wifiPass : ''}` : '';
            const NAVY = [15, 23, 42], AMB = [251, 191, 36], GRAY = [100, 116, 139], LINE = [226, 232, 240], SL = [71, 85, 105], WHITE = [255, 255, 255];

            function draw(doc) {
                let y = 0;
                const fill = c => doc.setFillColor(c[0], c[1], c[2]);
                const ink = c => doc.setTextColor(c[0], c[1], c[2]);
                const stroke = c => doc.setDrawColor(c[0], c[1], c[2]);
                const f = (size, bold) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); return size * PT; };
                const dashLine = (x1, x2, yy, c, on, off, w) => { stroke(c); doc.setLineWidth(w || 0.2); doc.setLineDashPattern([on, off], 0); doc.line(x1, yy, x2, yy); doc.setLineDashPattern([], 0); };

                // Barra superior naranja-ámbar
                fill([249, 115, 22]); doc.rect(0, 0, W, 1.6, 'F');
                fill(AMB); doc.rect(W * 0.3, 0, W * 0.4, 1.6, 'F');
                y = 1.6;

                // Encabezado oscuro con logo y nombre
                const logoH = 14, logoW = logoData ? logoH * logoRatio : 0;
                f(13, true);
                const nameLines = doc.splitTextToSize(String(d.businessName).toUpperCase(), W - 12);
                const nameLH = 13 * PT * 1.15;
                const headH = 5 + (logoData ? logoH + 3 + 3 : 0) + nameLines.length * nameLH + 5 + 4;
                fill(NAVY); doc.rect(0, y, W, headH, 'F');
                let hy = y + 5;
                if (logoData) {
                    fill(WHITE); doc.roundedRect((W - logoW) / 2 - 1.5, hy, logoW + 3, logoH + 3, 2.5, 2.5, 'F');
                    try { doc.addImage(logoData, 'PNG', (W - logoW) / 2, hy + 1.5, logoW, logoH); } catch (e) {}
                    hy += logoH + 3 + 3;
                }
                f(13, true); ink(WHITE);
                nameLines.forEach(l => { hy += nameLH; doc.text(l, W / 2, hy - nameLH * 0.2, { align: 'center' }); });
                f(6.5, true); ink(AMB);
                hy += 4.2;
                doc.text(isSale ? 'TICKET DE VENTA' : 'CUENTA · TICKET DE CONSUMO', W / 2, hy, { align: 'center', charSpace: 0.35 });
                y += headH + 3;

                // Datos del ticket
                const info = [['FOLIO', isSale ? d.folio : 'Cuenta abierta'], ['FECHA', d.dateStr || '-'], ['HORA', d.timeStr || '-'], ['MESA', d.tableName || '-'], ['PERSONAS', d.guests ? d.guests : '-'], [String(waiterLabel).toUpperCase(), d.waiter || '-']];
                info.forEach(([k, v]) => {
                    f(8, true);
                    const vl = doc.splitTextToSize(String(v), 44);
                    const rh = vl.length * 3.6 + 2;
                    f(6.2, false); ink(GRAY); doc.text(String(k), M, y + 3.5);
                    f(8, true); ink(NAVY);
                    vl.forEach((ln, i) => doc.text(ln, W - M, y + 3.5 + i * 3.6, { align: 'right' }));
                    y += rh;
                    dashLine(M, W - M, y, LINE, 0.3, 0.5, 0.2);
                    y += 0.8;
                });
                y += 1.5;
                dashLine(M, W - M, y, [147, 197, 253], 1, 0.8, 0.25);
                y += 3;

                // Tabla de productos
                const pRight = W - M - 20, iRight = W - M - 1.5, nameX = M + 13, nameW = pRight - 14 - nameX;
                fill(NAVY); doc.rect(M, y, CWN, 5.6, 'F');
                f(5.8, true); ink(AMB);
                doc.text('CANT.', M + 1.5, y + 3.7);
                doc.text('PRODUCTO', M + 9, y + 3.7);
                doc.text('P. UNIT.', pRight, y + 3.7, { align: 'right' });
                doc.text('IMPORTE', iRight, y + 3.7, { align: 'right' });
                y += 5.6;
                if (!items.length) {
                    f(7.5, false); ink(GRAY);
                    if (isSale) { doc.text(`Consumo cerrado (${d.method || 'Efectivo'})`, M + 1.5, y + 5); f(8, true); ink(NAVY); doc.text(money(d.total), iRight, y + 5, { align: 'right' }); }
                    else doc.text('Sin productos en la cuenta', W / 2, y + 5, { align: 'center' });
                    y += 8;
                } else {
                    items.forEach((it, idx) => {
                        f(7.5, true);
                        const nl = doc.splitTextToSize(String(it.name), nameW);
                        f(6.2, false);
                        const nt = it.notes ? doc.splitTextToSize('Nota: ' + it.notes, nameW) : [];
                        const rh = Math.max(nl.length * 3.4, 4) + nt.length * 2.8 + 3.2;
                        if (idx % 2) { fill([248, 250, 252]); doc.rect(M, y, CWN, rh, 'F'); }
                        f(8, true); ink(NAVY); doc.text(String(it.qty), M + 1.5, y + 4.1);
                        const dn = (typeof dishNumByItem === 'function') ? dishNumByItem(it) : '';
                        if (dn) {
                            fill(NAVY); doc.roundedRect(M + 6.2, y + 1.4, 4.6, 3.8, 1, 1, 'F');
                            f(6, true); ink(AMB); doc.text(String(dn), M + 8.5, y + 4.1, { align: 'center' });
                        }
                        f(7.5, true); ink([30, 41, 59]);
                        nl.forEach((ln, i) => doc.text(ln, nameX, y + 4.1 + i * 3.4));
                        if (nt.length) { f(6.2, false); ink([194, 65, 12]); nt.forEach((ln, i) => doc.text(ln, nameX, y + 4.1 + nl.length * 3.4 - 0.4 + i * 2.8)); }
                        f(7, false); ink(SL); doc.text(money(it.price), pRight, y + 4.1, { align: 'right' });
                        f(8, true); ink(NAVY); doc.text(money(it.price * it.qty), iRight, y + 4.1, { align: 'right' });
                        y += rh;
                        stroke(LINE); doc.setLineWidth(0.2); doc.line(M, y, W - M, y);
                    });
                }
                y += 3.5;

                // Totales
                f(7.5, false); ink(SL); doc.text('Artículos', M, y + 3); f(7.5, true); doc.text(String(count), W - M, y + 3, { align: 'right' });
                y += 4.6;
                f(7.5, false); doc.text('Subtotal', M, y + 3); f(7.5, true); doc.text(money(d.total), W - M, y + 3, { align: 'right' });
                y += 5.2;
                fill(NAVY); doc.roundedRect(M, y, CWN, 11.5, 2.8, 2.8, 'F');
                f(6.5, true); ink(WHITE); doc.text(isSale ? 'TOTAL PAGADO' : 'TOTAL A PAGAR', M + 4, y + 6.9, { charSpace: 0.3 });
                f(13, true); ink(AMB); doc.text(money(d.total) + ' MXN', W - M - 4, y + 7.6, { align: 'right' });
                y += 11.5 + 3;
                if (isSale && d.received != null && isFinite(Number(d.received)) && (d.method || 'Efectivo') === 'Efectivo') {
                    f(7.5, false); ink(SL); doc.text('Recibido', M + 1, y + 3); f(7.5, true); doc.text(money(Number(d.received)), W - M - 1, y + 3, { align: 'right' });
                    y += 4.8;
                    f(9, true); ink(NAVY); doc.text('Cambio', M + 1, y + 3); doc.text(money(Number(d.change || 0)), W - M - 1, y + 3, { align: 'right' });
                    y += 6.2;
                }
                if (isSale) { f(7, false); ink(GRAY); doc.text('Forma de pago: ' + (d.method || 'Efectivo'), W / 2, y + 1, { align: 'center' }); y += 4; }
                y += 2;
                dashLine(M, W - M, y, [147, 197, 253], 1, 0.8, 0.25);
                y += 4.5;

                // Pie
                f(9, true); ink([30, 41, 59]); doc.text('¡Gracias por su visita!', W / 2, y, { align: 'center' }); y += 3.8;
                f(7, false); ink(GRAY); doc.text('Esperamos verle pronto', W / 2, y, { align: 'center' }); y += 3.4;
                if (wifi) { doc.text(wifi, W / 2, y, { align: 'center' }); y += 3.4; }
                f(6.2, false); ink([148, 163, 184]);
                const disc = isSale ? ('Gracias por tu visita y tu preferencia. "' + NEG.lema + '". Pedidos y reservaciones: ' + NEG.telefono + '.') : 'Cuenta preliminar: no es comprobante de pago.';
                doc.splitTextToSize(disc, CWN).forEach(l => { y += 2.9; doc.text(l, W / 2, y, { align: 'center' }); });
                return y + 6;
            }

            // 1ª pasada: medir alto; 2ª pasada: hoja exacta de 80 mm de ancho
            const measure = new JsPDF({ unit: 'mm', format: [W, 2000] });
            const H = Math.max(60, Math.ceil(draw(measure)));
            const doc = new JsPDF({ unit: 'mm', format: [W, H] });
            draw(doc);
            doc.setProperties({ title: 'Ticket ' + d.businessName });
            return { blob: doc.output('blob'), fileName };
        }

        // Se prepara el PDF mientras la mesera revisa el ticket, para que al tocar "Enviar" salga al instante
        function scheduleTicketPdfPrefetch() {
            ticketPdfPromise = null;
            if (currentRole === 'waitress' || currentRole === 'customer') return;
            setTimeout(() => {
                const modal = document.getElementById('modal-ticket-receipt');
                if (!modal || modal.classList.contains('hidden')) return;
                ticketPdfPromise = makeTicketPdfBlob().catch(() => null);
            }, 500);
        }

        function persistTicketPhone(phone) {
            const d = currentTicketData;
            if (!d || !phone) return;
            if (d.saleFolio) {
                const sale = salesHistory.find(x => x.id === d.saleFolio);
                if (sale && sale.phone !== phone) {
                    sale.phone = phone;
                    saveData();
                    renderAdminReports();
                }
            } else if (d.tableId) {
                const t = tables.find(x => x.id === d.tableId);
                if (t && t.customerPhone !== phone) {
                    t.customerPhone = phone;
                    saveData();
                    refreshAllTableViews();
                }
            }
        }

        async function sendTicketPdfWhatsApp() {
            if (!currentTicketData) return;
            if (currentRole === 'customer' || currentRole === 'waitress') { showToast('Solo caja puede descargar o enviar el ticket', 'info'); return; }
            const btn = document.getElementById('btn-send-ticket-pdf');
            const d = currentTicketData;
            const phone = normalizePhone(document.getElementById('ticket-phone-input').value);
            if (phone) persistTicketPhone(phone);

            const original = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-sm"></i> PREPARANDO PDF...';
            try {
                let res = ticketPdfPromise ? await ticketPdfPromise : null;
                if (!res) res = await makeTicketPdfBlob();
                const file = new File([res.blob], res.fileName, { type: 'application/pdf' });
                const caption = `🧾 Ticket de ${d.businessName} · ${d.tableName}\nTotal: ${formatTicketMoney(d.total)} MXN\n¡Gracias por su visita! 🙏`;

                // Celular: menú de compartir con el PDF adjunto
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    try {
                        await navigator.share({ files: [file], title: `Ticket ${d.businessName}`, text: caption });
                        showToast('Ticket compartido', 'success');
                        return;
                    } catch (err) {
                        if (err && err.name === 'AbortError') return;
                    }
                }

                // Computadora: se descarga el PDF y se abre el chat del cliente para adjuntarlo
                const url = URL.createObjectURL(res.blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = res.fileName;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 10000);

                if (phone) {
                    const w = window.open(`https://wa.me/${phone}?text=${encodeURIComponent(caption + '\n\n📎 Te adjunto el ticket en PDF.')}`, '_blank');
                    showToast(w ? 'PDF descargado: adjúntalo en el chat de WhatsApp que se abrió' : 'PDF descargado. Permite las ventanas emergentes para abrir el chat y adjúntalo', 'info');
                } else {
                    showToast('PDF descargado. Escribe el WhatsApp del cliente para abrir su chat', 'info');
                }
            } catch (e) {
                console.error('ticket pdf', e);
                showToast('No se pudo preparar el PDF: ' + ((e && e.message) || e), 'error');
            } finally {
                btn.disabled = false;
                btn.innerHTML = original;
            }
        }

        async function downloadTicketPDF() {
            if (currentRole === 'waitress' || (currentRole === 'customer' && !(currentTicketData && currentTicketData.kind === 'venta'))) { showToast(currentRole === 'customer' ? 'Podrás descargar tu ticket cuando termines de pagar' : 'Solo caja puede descargar o enviar el ticket', 'info'); return; }
            const btn = document.getElementById('btn-download-ticket-pdf');
            const original = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-sm"></i> GENERANDO...';
            try {
                const res = await makeTicketPdfBlob();
                const url = URL.createObjectURL(res.blob);
                const a = document.createElement('a');
                a.href = url; a.download = res.fileName;
                document.body.appendChild(a); a.click(); a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 10000);
                showToast(`Archivo "${res.fileName}" descargado con éxito`, 'success');
            } catch (e) {
                console.error('ticket pdf', e);
                showToast('Error al generar el PDF: ' + ((e && e.message) || e), 'error');
            } finally {
                btn.disabled = false;
                btn.innerHTML = original;
            }
        }

        // --- CAMBIO DE MESA Y REASIGNAR MESERA ---
        function openMoveReassignModal(tableId) {
            const table = tables.find(t => t.id === tableId);
            if (!table) return;

            document.getElementById('move-current-table-label').textContent = `${table.name} • Mesera actual: ${table.waiter}`;

            const targetSelect = document.getElementById('move-target-table-select');
            const freeTables = tables.filter(t => t.id !== table.id && t.status === 'free');
            if (freeTables.length === 0) {
                targetSelect.innerHTML = `<option value="">No hay mesas libres disponibles</option>`;
            } else {
                targetSelect.innerHTML = freeTables.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
            }

            const waiterSelect = document.getElementById('reassign-waiter-select');
            const activeStaff = staff.filter(s => s.status === 'active');
            if (activeStaff.length === 0) {
                waiterSelect.innerHTML = `<option value="">No hay meseras activas</option>`;
            } else {
                waiterSelect.innerHTML = activeStaff.map(s => `<option value="${s.name}" ${s.name === table.waiter ? 'selected' : ''}>${s.name}</option>`).join('');
            }

            openModal('modal-move-reassign');
        }

        function confirmMoveTable() {
            const sourceTable = tables.find(t => t.id === activeWaitressTableId);
            const targetId = parseInt(document.getElementById('move-target-table-select').value);
            if (!sourceTable || !targetId) {
                showToast('Selecciona una mesa libre para mover la comanda', 'warning');
                return;
            }

            const targetTable = tables.find(t => t.id === targetId);
            if (!targetTable || targetTable.status !== 'free') {
                showToast('La mesa destino ya no está libre', 'error');
                return;
            }

            targetTable.status = sourceTable.status;
            targetTable.guests = sourceTable.guests || 1;
            targetTable.sid = sourceTable.sid || ''; targetTable.pin = sourceTable.pin || ''; targetTable.openedAt = sourceTable.openedAt || '';
            targetTable.waiter = sourceTable.waiter;
            targetTable.items = JSON.parse(JSON.stringify(sourceTable.items));
            targetTable.kitchen = JSON.parse(JSON.stringify(sourceTable.kitchen || []));
            targetTable.kitchen.forEach(k => { k.tableName = targetTable.name; });
            targetTable.orderRounds = sourceTable.orderRounds || 0; targetTable.folioN = sourceTable.folioN || 0; targetTable.folioDay = sourceTable.folioDay || '';
            sourceTable.kitchen = []; sourceTable.orderRounds = 0; sourceTable.folioN = 0; sourceTable.folioDay = '';

            targetTable.calling = !!sourceTable.calling;
            sourceTable.calling = false;
            targetTable.customerPhone = sourceTable.customerPhone || '';
            sourceTable.customerPhone = '';
            targetTable.payMethod = sourceTable.payMethod || '';
            targetTable.transferProof = sourceTable.transferProof || null;
            sourceTable.payMethod = '';
            sourceTable.transferProof = null;
            sourceTable.status = 'free';
            sourceTable.guests = 0;
            sourceTable.items = [];

            activeWaitressTableId = targetTable.id;
            saveData();
            closeModal('modal-move-reassign');
            refreshAllTableViews();
            showToast(`Comanda movida de ${sourceTable.name} a ${targetTable.name}`, 'success');
        }

        function confirmReassignWaiter() {
            const table = tables.find(t => t.id === activeWaitressTableId);
            const newWaiter = document.getElementById('reassign-waiter-select').value;
            if (!table || !newWaiter) {
                showToast('Selecciona una mesera activa', 'warning');
                return;
            }

            table.waiter = newWaiter;
            saveData();
            closeModal('modal-move-reassign');
            refreshAllTableViews();
            showToast(`${table.name} reasignada a ${newWaiter}`, 'success');
        }

        // --- SOLUCIÓN DE ERRORES EN MESAS (CANCELAR CUENTA PEDIDA Y LIBERAR MESA) ---
        function setTableStatusRemote(tableId, status) {
            return updateTableRemote(tableId, { status });
        }

        // Refuerza el envío de un cambio de UNA mesa a la nube (sobre la copia más reciente) y avisa si no llegó,
        // para que el cliente no se quede sin ver los datos de transferencia sin que nadie lo note.
        async function patchTableCloud(tableId, patch, okMsg) {
            if (!cloudDb) { showToast('Sin conexión con la nube: el cliente NO verá este cambio en su celular', 'error'); return false; }
            try {
                const ref = cloudDb.collection('gastropos_rooms').doc(FIRESTORE_ROOM_DOC);
                await cloudDb.runTransaction(async (tx) => {
                    const snap = await tx.get(ref);
                    if (!snap.exists) throw new Error('sin-datos');
                    const arr = (snap.data().tables || []).map(x => x.id === tableId ? { ...x, ...patch } : x);
                    tx.update(ref, { tables: arr, updatedAt: new Date().toISOString() });
                });
                if (okMsg) showToast(okMsg, 'success');
                return true;
            } catch (e) {
                showToast('No se pudo avisar al cliente (' + ((e && e.code) ? e.code : 'error') + '). Revisa que diga "Nube Activa" y vuelve a intentar.', 'error');
                return false;
            }
        }

        async function updateTableRemote(tableId, patch) {
            if (window.__net && !window.__net.online) {
                showToast('Sin internet: no se pudo enviar. Avisa a tu mesera o inténtalo cuando vuelva la conexión.', 'error');
                return false;
            }
            const t = tables.find(x => x.id === tableId);
            if (t) Object.assign(t, patch);
            saveData(true);
            refreshAllTableViews();
            if (!cloudDb) {
                showToast('Sin conexión con el restaurante', 'error');
                return false;
            }
            try {
                const ref = cloudDb.collection('gastropos_rooms').doc(FIRESTORE_ROOM_DOC);
                await cloudDb.runTransaction(async (tx) => {
                    const snap = await tx.get(ref);
                    if (!snap.exists) throw new Error('sin-datos');
                    const data = snap.data();
                    const arr = (data.tables || []).map(x => x.id === tableId ? { ...x, ...patch } : x);
                    tx.update(ref, { tables: arr, updatedAt: new Date().toISOString() });
                });
            } catch (e) {
                showToast('No se pudo avisar a la mesera. Intenta de nuevo o llámala.', 'error');
                return false;
            }
            return true;
        }

        function cancelBillRequest(tableId) {
            const table = tables.find(t => t.id === tableId);
            if (!table) return;

            if (customerLockedMesaCode && table.status === 'paying') {
                setTableStatusRemote(table.id, 'occupied');
                showToast('Solicitud de cuenta cancelada', 'info');
                return;
            }

            if (table.status === 'paying') {
                table.status = 'occupied';
                saveData();
                refreshAllTableViews();
                showToast(`Cuenta pedida cancelada en ${table.name}. La mesa vuelve a estar Ocupada.`, 'info');
            }
        }

        function promptReleaseTable(tableId) {
            const table = tables.find(t => t.id === tableId);
            if (!table) return;
            if (table.items.some(i => getConfirmedQty(i) > 0) && !canAdminCorrect()) {
                showToast('Esta mesa tiene pedido confirmado: solo el administrador puede liberarla (Admin / Caja)', 'warning');
                return;
            }

            pendingReleaseTableId = tableId;
            const itemCount = table.items.reduce((s, i) => s + i.qty, 0);
            const total = table.items.reduce((s, i) => s + (i.price * i.qty), 0);

            document.getElementById('release-modal-title').textContent = `Liberar ${table.name}`;
            if (itemCount > 0) {
                document.getElementById('release-modal-desc').innerHTML = `Esta mesa tiene <strong>${itemCount} producto(s)</strong> por <strong>$${total.toFixed(2)}</strong> sin cobrar. Si la liberas ahora, se cancelará la comanda y la mesa quedará <strong>Libre</strong>.`;
            } else {
                document.getElementById('release-modal-desc').innerHTML = `La mesa no tiene consumo registrado ($0.00). ¿Confirmas que los clientes se retiraron y deseas dejarla <strong>Libre</strong>?`;
            }

            openModal('modal-release-table');
        }

        function confirmReleaseTable() {
            if (!pendingReleaseTableId) return;
            const table = tables.find(t => t.id === pendingReleaseTableId);
            if (table && table.items.some(i => getConfirmedQty(i) > 0) && !canAdminCorrect()) {
                closeModal('modal-release-table');
                denyNeedsAdmin();
                return;
            }
            if (table) {
                table.status = 'free';
                table.items = [];
                table.kitchen = []; table.orderRounds = 0; table.folioN = 0; table.folioDay = '';
                table.guests = 0;
                table.calling = false;
                table.customerPhone = '';
                table.payMethod = '';
                table.transferProof = null;

                if (activeWaitressTableId === table.id) {
                    activeWaitressTableId = null;
                }

                saveData();
                closeModal('modal-release-table');
                pendingReleaseTableId = null;
                refreshAllTableViews();
                showToast(`${table.name} ha sido liberada y está lista para nuevos clientes.`, 'success');
            }
        }

        // --- MODO 1: MESERA (OPERACIÓN) ---
        function populateWaitressSessionSelect() {
            try {
                if (ensureStaffUsernames()) saveData(!isAdminUnlocked);
            } catch (e) {}

            if (!waitressSessionRestored) {
                waitressSessionRestored = true;
                try {
                    const saved = sessionStorage.getItem('juquila_waitress_session');
                    const st = saved ? staff.find(s => s.name === saved && s.status === 'active' && waitressHasPin(s)) : null;
                    currentWaitressSession = st ? st.name : '';
                    if (!st) sessionStorage.removeItem('juquila_waitress_session');
                } catch (e) {}
            }

            let kicked = false;
            if (currentWaitressSession && !staff.some(s => s.name === currentWaitressSession && s.status === 'active')) {
                currentWaitressSession = '';
                activeWaitressTableId = null;
                kicked = true;
                try { sessionStorage.removeItem('juquila_waitress_session'); } catch (e) {}
            }
            updateWaitressSessionUI();
            if (kicked) maybeOpenWaitressLogin();
        }

        // Panel "Para llevar ahora": lo que ya está listo (platillos palomeados por cocina y bebidas) por mesa
        function waiterDeliverBoardHtml() {
            if (!currentWaitressSession) return '';
            const mine = tables.filter(t => t.waiter === currentWaitressSession && t.status !== 'free');
            const rows = [];
            mine.forEach(t => {
                const ready = [];
                (t.kitchen || []).filter(k => k.status !== 'served' && k.kind !== 'cancel').forEach(k => {
                    (k.items || []).forEach(i => {
                        if (i.delivered) return;
                        const isD = isDrinkItem(i);
                        if (isD || k.receivedAt || k.status === 'ready') ready.push(`${i.qty}× ${escapeHtmlText(i.name)}${isD ? ' 🍺' : ''}`);
                    });
                });
                const cooking = (t.kitchen || []).some(k => k.status === 'cooking' || k.status === 'new');
                if (ready.length) rows.push(`<button type="button" onclick="selectWaitressTable(${t.id})" class="w-full text-left p-2.5 rounded-xl border border-emerald-500/50 bg-emerald-500/10"><p class="text-xs font-black text-emerald-300">🍽️ ${escapeHtmlText(t.name)} · llévalo ahora</p><p class="text-[11px] text-slate-200 mt-0.5 leading-snug">${ready.join(' · ')}</p>${cooking ? '<p class="text-[10px] text-orange-300 mt-0.5">🔥 Aún falta más por salir de cocina</p>' : ''}</button>`);
                else if (cooking) rows.push(`<div class="p-2.5 rounded-xl border border-orange-500/30 bg-orange-500/5"><p class="text-xs font-bold text-orange-300">🔥 ${escapeHtmlText(t.name)} · en cocina</p></div>`);
                if (t.calling) rows.push(`<button type="button" onclick="selectWaitressTable(${t.id})" class="w-full text-left p-2.5 rounded-xl border border-amber-500/50 bg-amber-500/10"><p class="text-xs font-black text-amber-300">🙋 ${escapeHtmlText(t.name)} te llama</p></button>`);
                if (t.status === 'paying') rows.push(`<button type="button" onclick="selectWaitressTable(${t.id})" class="w-full text-left p-2.5 rounded-xl border border-purple-500/50 bg-purple-500/10"><p class="text-xs font-black text-purple-300">💳 ${escapeHtmlText(t.name)} · pidió la cuenta</p></button>`);
            });
            if (!rows.length) return '';
            return `<div class="space-y-1.5 mb-2"><p class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Avisos ahora</p>${rows.join('')}</div>`;
        }
        function renderWaitressTablesList() {
            const container = document.getElementById('waitress-tables-list');
            const badge = document.getElementById('waitress-active-tables-badge');
            container.innerHTML = '';

            const visibleTables = tables.filter(canViewTable);
            const activeCount = visibleTables.filter(t => t.status !== 'free').length;
            badge.textContent = `${activeCount} activas`;

            { let brd = document.getElementById('waitress-deliver-board');
              if (!brd) { brd = document.createElement('div'); brd.id = 'waitress-deliver-board'; container.insertAdjacentElement('beforebegin', brd); }
              brd.innerHTML = waiterDeliverBoardHtml(); }
            { let sum = document.getElementById('waitress-live-summary');
              if (!sum) { sum = document.createElement('div'); sum.id = 'waitress-live-summary'; sum.className = 'grid grid-cols-3 gap-2'; container.insertAdjacentElement('beforebegin', sum); }
              if (false) { sum.innerHTML = ''; }
              else {
                const nFree = visibleTables.filter(t => t.status === 'free').length;
                const nMine = visibleTables.filter(t => t.status !== 'free').length;
                const nPay = visibleTables.filter(t => t.status === 'paying' || t.calling || tableKitchenState(t) === 'ready').length;
                const st = (label, val, col) => `<div class="mon-stat text-center" style="padding:.5rem .4rem"><p class="text-[9px] uppercase tracking-wider font-bold text-slate-500">${label}</p><p class="text-lg font-black ${col}">${val}</p></div>`;
                sum.innerHTML = st('Libres', nFree, 'text-emerald-400') + st('Atendiendo', nMine, 'text-amber-400') + st('Avisos', nPay, nPay ? 'text-purple-400 animate-pulse' : 'text-slate-500');
              } }

            { let tm = document.getElementById('waitress-team-summary');
              if (!tm) { tm = document.createElement('div'); tm.id = 'waitress-team-summary'; container.insertAdjacentElement('beforebegin', tm); }
              if (waitressSupervising()) {
                const cards = teamCardsHtml();
                tm.className = 'space-y-2 mb-2';
                tm.innerHTML = cards ? `<p class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Cómo va cada mesero</p><div class="grid grid-cols-1 gap-3">${cards}</div>` : '';
              } else { tm.className = ''; tm.innerHTML = ''; } }

            if (!currentWaitressSession && !visibleTables.length) {
                container.innerHTML = '<div class="col-span-2 lg:col-span-1 p-4 rounded-xl border border-dashed border-slate-700 text-center text-xs text-slate-400"><i class="fa-solid fa-lock text-orange-400 text-base mb-1.5 block"></i>No hay mesas disponibles. Inicia sesión con tu PIN para ver las tuyas.</div>';
                return;
            }

            visibleTables.forEach(table => {
                const subtotal = table.items.reduce((sum, item) => sum + (item.price * item.qty), 0);
                const isSelected = activeWaitressTableId === table.id;

                let statusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Libre</span>';
                if (table.status === 'occupied') {
                    statusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">Ocupada</span>';
                } else if (table.status === 'paying') {
                    statusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">Cuenta pedida</span>';
                }

                if (table.calling) {
                    statusBadge += ' <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-slate-950">🙋 Llama</span>';
                }
                { const _ks = tableKitchenState(table);
                  if (_ks === 'ready') statusBadge += ' <span class="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500 text-slate-950 animate-pulse">🍽️ Listo</span>';
                  else if (_ks) statusBadge += ' <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">👨‍🍳 Cocina</span>'; }
                const stCls = table.status === 'occupied' ? 'mon-occ' : (table.status === 'paying' ? 'mon-pay-st' : 'mon-free');
                const _ti = tableTimeInfo(table);
                const mins = _ti.mins;
                const elapsed = _ti.text;
                if (_ti.badge) statusBadge += ' ' + _ti.badge;
                const seats = Math.min(10, Math.max(4, table.guests || 0));
                const filled = Math.min(table.guests || 0, seats);
                const chairs = Array.from({ length: seats }, (_, ci) => `<span class="mesa-chair ${ci < filled ? 'on' : ''}" style="transform:translate(-50%,-50%) rotate(${(ci * 360 / seats).toFixed(1)}deg) translateY(-62px)"></span>`).join('');
                const alertCls = (table.calling || tableKitchenState(table) === 'ready') ? 'mesa-alert' : '';

                const item = document.createElement('div');
                item.className = `mon-card ${stCls} p-2.5 cursor-pointer ${_ti.cardCls}`;
                if (isSelected) item.style.cssText = 'outline:2px solid #f9695a;outline-offset:2px;';

                item.innerHTML = `
                    <div style="height:108px">
                        <div class="mesa-viz ${alertCls}" style="transform:scale(.72);transform-origin:top center;margin-top:0">
                            ${chairs}
                            <div class="mesa-top"><span class="mesa-name">${table.name}</span><span class="mesa-amt">${table.status === 'free' ? 'Libre' : '$' + subtotal.toFixed(0)}</span></div>
                        </div>
                    </div>
                    <div class="mt-1 flex flex-wrap justify-center gap-1">${statusBadge}</div>
                    <p class="text-center text-[11px] text-slate-400 mt-1.5 leading-tight">
                        ${table.status !== 'free'
                            ? `<i class="fa-solid fa-users mr-1 text-slate-500"></i>${table.guests} pers.${elapsed ? ` · ${_ti.chip}` : ''}`
                            : '<span class="text-slate-500">Toca para abrir mesa</span>'}
                    </p>
                    ${table.status !== 'free' ? `<p class="text-center text-[10px] text-orange-400 font-bold mt-0.5 truncate"><i class="fa-solid fa-user-tie mr-1"></i>${table.waiter || '—'}</p>` : ''}
                `;

                item.onclick = () => selectWaitressTable(table.id);
                container.appendChild(item);
            });
            container.classList.toggle('lg:hidden', waitressSupervising());
            if (waitressSupervising() && !activeWaitressTableId) { try { renderWaitressOrderPanel(); } catch (e) {} }
        }

        function scrollToOrderPanelOnMobile() {
            if (window.innerWidth >= 1024) return;
            setTimeout(() => {
                const el = document.getElementById('waitress-order-panel');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
        }

        function selectWaitressTable(tableId) {
            const table = tables.find(t => t.id === tableId);
            if (!table) return;

            if (!canViewTable(table)) {
                showToast(currentWaitressSession ? 'Esa mesa la atiende otra mesera' : 'Inicia sesión con tu PIN para atender mesas', 'warning');
                return;
            }

            if (table.status === 'free') {
                if (!currentWaitressSession) {
                    showToast('Inicia sesión con tu PIN para abrir mesas', 'warning');
                    return;
                }
                pendingScanTableId = table.id;
                document.getElementById('guests-modal-table-name').textContent = table.name;
                openModal('modal-open-guests');
            } else {
                activeWaitressTableId = table.id;
                renderWaitressTablesList();
                renderWaitressOrderPanel();
                scrollToOrderPanelOnMobile();
            }
        }

        function confirmQuickOpenTable(guestCount) {
            if (!pendingScanTableId || !currentWaitressSession) return;
            const table = tables.find(t => t.id === pendingScanTableId);
            if (table) {
                table.status = 'occupied';
                table.guests = guestCount;
                table.waiter = currentWaitressSession;
                
                activeWaitressTableId = table.id;
                saveData();
                closeModal('modal-open-guests');
                refreshAllTableViews();
                showToast(`¡${table.name} abierta para ${guestCount} personas por ${table.waiter}!`, 'success');
                scrollToOrderPanelOnMobile();
            }
        }

        // --- CATÁLOGO RÁPIDO POR CATEGORÍA (pantalla de mesera) ---
        let waitressCatFilter = 'all';
        function waitressActiveCat() {
            return (waitressCatFilter !== 'all' && catalog.some(p => p.category === waitressCatFilter)) ? waitressCatFilter : 'all';
        }
        function waitressCatMatches(p) {
            const c = waitressActiveCat();
            return c === 'all' || p.category === c;
        }
        function setWaitressCatFilter(key) {
            playUiSound('tick');
            waitressCatFilter = key;
            renderWaiterMenuModal();
            const el = document.getElementById('wm-scroll');
            if (el) el.scrollTop = 0;
        }
        function waitressCategoryChipsHtml() {
            const active = waitressActiveCat();
            const chip = (key, label, count) => `<button type="button" onclick="setWaitressCatFilter('${key}')" ${active === key ? 'data-cat-active="1"' : ''} class="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap transition-all ${active === key ? 'bg-orange-500 text-slate-950 border-orange-400' : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-orange-500'}">${label} <span class="opacity-70">${count}</span></button>`;
            const cats = MENU_CATEGORIES.filter(c => catalog.some(p => p.category === c.key));
            return `<div class="sticky top-0 z-10 py-1.5 bg-slate-900/95 flex gap-1.5 overflow-x-auto">`
                + chip('all', 'Todos', catalog.length)
                + cats.map(c => chip(c.key, c.emoji + ' ' + c.label, catalog.filter(p => p.category === c.key).length)).join('')
                + `</div>`;
        }

        // --- MENÚ COMPLETO (modal) PARA AGREGAR PLATILLOS ---
        function waiterMenuOpen() {
            const m = document.getElementById('modal-waiter-menu');
            return !!m && !m.classList.contains('hidden');
        }
        function openWaiterMenuModal() {
            if (!activeWaitressTableId) { showToast('Primero selecciona una mesa', 'warning'); return; }
            playUiSound('tick');
            document.getElementById('wm-numsearch').innerHTML = waitressNumSearchHtml();
            openModal('modal-waiter-menu');
            renderWaiterMenuModal();
            const sc = document.getElementById('wm-scroll'); if (sc) sc.scrollTop = 0;
        }
        function closeWaiterMenuModal() {
            closeModal('modal-waiter-menu');
            renderWaitressOrderPanel();
        }
        function wmChangeQty(sku, delta) {
            if (delta > 0) addProductSKUToActiveTable(sku); else changeWaitressItemQty(sku, -1);
        }
        function renderWaiterMenuModal() {
            if (!waiterMenuOpen()) return;
            const table = tables.find(t => t.id === activeWaitressTableId);
            if (!table) { closeModal('modal-waiter-menu'); return; }
            const grid = document.getElementById('wm-grid');
            const sc = document.getElementById('wm-scroll');
            const top = sc ? sc.scrollTop : 0;
            document.getElementById('wm-table-name').textContent = (table.name || ('Mesa ' + table.id)) + ' · toca un platillo para agregarlo';
            const inp = document.getElementById('waitress-num-input');
            if (inp && !waitressNumDraft && inp.value) { inp.value = ''; onWaitressNumInput(''); }
            document.getElementById('wm-chips').innerHTML = waitressCategoryChipsHtml();
            const chip = document.querySelector('#wm-chips [data-cat-active="1"]');
            if (chip && chip.parentElement) chip.parentElement.scrollLeft = Math.max(0, chip.offsetLeft - chip.parentElement.clientWidth / 2 + chip.clientWidth / 2);
            grid.innerHTML = catalogByNumber().filter(waitressCatMatches).map(prod => {
                const available = isItemAvailable(prod);
                const it = table.items.find(i => i.sku === prod.sku);
                const conf = it ? getConfirmedQty(it) : 0;
                const q = it ? getPendingQty(it) : 0; // solo lo nuevo, por confirmar (lo confirmado ya no cuenta aquí)
                const canMinus = q > 0;
                const img = `<div class="relative dish-frame" style="${dishBgStyle(prod.image)}"><img src="${prod.image}" onclick="event.stopPropagation();dishZoomSku('${prod.sku}')" class="dish-fit cursor-zoom-in ${available ? '' : 'grayscale opacity-60'}" onerror="this.onerror=null;this.src=menuIcon('${prod.category}')">
                        <div class="absolute top-1.5 left-1.5">${dishBadge(dishNum(prod))}</div>
                        ${q > 0 ? `<div class="absolute top-1.5 right-1.5 min-w-[1.75rem] h-7 px-1.5 rounded-full bg-orange-500 text-slate-950 text-sm font-black flex items-center justify-center shadow-lg">${q}</div>` : ''}
                        ${conf > 0 ? `<div class="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[10px] font-black shadow">🔒 ${conf} ya confirmado${conf > 1 ? 's' : ''}</div>` : ''}
                        ${available ? '' : '<div class="absolute inset-0 flex items-center justify-center"><span class="px-2 py-1 rounded-lg text-[10px] font-extrabold bg-rose-600 text-white">AGOTADO</span></div>'}</div>`;
                const body = `<div class="p-2.5 space-y-1.5">
                        <p class="text-xs font-bold text-white leading-tight line-clamp-2 min-h-[2rem]">${escapeHtmlText(prod.name)}</p>
                        ${prod.desc ? `<p class="text-[10px] text-slate-400 leading-snug">${escapeHtmlText(prod.desc)}</p>` : ''}
                        <p class="text-sm font-black text-emerald-400">$${prod.price.toFixed(2)}</p>
                        ${available ? (q > 0
                            ? `<div class="flex items-center justify-between bg-slate-900 border border-orange-500/40 rounded-xl overflow-hidden">
                                    <button onclick="event.stopPropagation();wmChangeQty('${prod.sku}',-1)" class="w-11 h-10 text-lg font-black ${canMinus ? 'text-white' : 'text-slate-600'}">−</button>
                                    <span class="text-sm font-black text-orange-300">${q}</span>
                                    <button onclick="event.stopPropagation();wmChangeQty('${prod.sku}',1)" class="w-11 h-10 text-lg font-black text-orange-400">+</button>
                               </div>
                               <button onclick="event.stopPropagation();openItemNoteModal('${prod.sku}')" class="w-full min-h-[2rem] px-2 rounded-lg border ${it && it.notes ? 'bg-amber-400 text-slate-950 border-amber-300 font-black' : 'bg-slate-900 text-amber-300 border-amber-500/40 font-bold'} text-[11px] leading-tight text-left">📝 ${it && it.notes ? escapeHtmlText(it.notes) : 'Nota: cómo lo quiere (sin cebolla, poco picante…)'}</button>`
                            : `<button onclick="event.stopPropagation();wmChangeQty('${prod.sku}',1)" class="w-full h-10 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-black text-xs"><i class="fa-solid fa-plus mr-1"></i>AGREGAR</button>`)
                          : ''}
                    </div>`;
                return `<div class="bg-slate-950 border ${q > 0 ? 'border-orange-500/60' : 'border-slate-800'} rounded-2xl overflow-hidden shadow-md ${available ? '' : 'opacity-70'}">${img}${body}</div>`;
            }).join('') || '<p class="col-span-full text-center text-slate-500 text-sm py-10">No hay platillos en esta categoría</p>';
            const count = table.items.reduce((s, i) => s + i.qty, 0);
            const total = table.items.reduce((s, i) => s + i.price * i.qty, 0);
            document.getElementById('wm-summary').textContent = count === 0 ? 'Aún no hay platillos' : `${count} platillo${count > 1 ? 's' : ''} en la comanda`;
            document.getElementById('wm-total').textContent = '$' + total.toFixed(2) + ' MXN';
            if (sc) sc.scrollTop = top;
        }

        function waiterTransferStatusHtml(table) {
            const st = transferStatusOf(table);
            if (st === 'confirmed') {
                return `<div class="bg-emerald-500/15 border border-emerald-500/40 rounded-xl p-3 text-xs font-extrabold text-emerald-200"><i class="fa-solid fa-circle-check mr-1.5"></i>Transferencia confirmada por el admin. Ya puedes COBRAR.</div>`;
            }
            const msg = st === 'pending'
                ? 'Comprobante recibido. Esperando que el admin lo confirme.'
                : st === 'rejected'
                    ? 'El admin rechazó el comprobante. El cliente debe subirlo otra vez.'
                    : 'Pago por transferencia: esperando el comprobante del cliente.';
            return `<div class="bg-sky-500/10 border border-sky-500/40 rounded-xl p-3 text-xs font-bold text-sky-200"><i class="fa-solid fa-building-columns mr-1.5"></i>${msg}</div>`;
        }

        function backToWaitressTables() {
            playUiSound('tick');
            if (waiterMenuOpen()) closeModal('modal-waiter-menu');
            activeWaitressTableId = null;
            renderWaitressTablesList();
            renderWaitressOrderPanel();
            window.scrollTo(0, 0);
        }

        function renderWaitressOrderPanel() {
            const container = document.getElementById('waitress-order-panel');
            if (activeWaitressTableId !== null) {
                const _t = tables.find(t => t.id === activeWaitressTableId);
                if (!_t || !canViewTable(_t)) activeWaitressTableId = null;
            }
            { const _sec = document.getElementById('role-view-waitress'); if (_sec) _sec.classList.toggle('wt-open', !!activeWaitressTableId); }
            const keepScroll = (id) => { const el = document.getElementById(id); return el ? el.scrollTop : 0; };
            const sameTable = container.dataset.tableId === String(activeWaitressTableId);
            const savedScroll = sameTable
                ? { outer: keepScroll('waitress-outer-scroll'), comanda: keepScroll('waitress-comanda-scroll') }
                : null;
            const prevItemCount = sameTable ? parseInt(container.dataset.itemCount || '0') : 0;

            if (!activeWaitressTableId && waitressSupervising()) {
                const lst = document.getElementById('waitress-tables-list');
                container.dataset.tableId = '';
                container.innerHTML = '<div class="h-full overflow-y-auto p-5"><div id="waitress-sup-grid" class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 content-start"></div></div>';
                const g = document.getElementById('waitress-sup-grid');
                if (lst) Array.from(lst.children).forEach(ch => {
                    const c = ch.cloneNode(true);
                    c.onclick = ch.onclick;
                    g.appendChild(c);
                });
                return;
            }

            if (!activeWaitressTableId) {
                container.innerHTML = `
                    <div class="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500">
                        <div class="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-600 text-3xl mb-3">
                            <i class="fa-solid fa-chair"></i>
                        </div>
                        <h4 class="font-bold text-slate-300 text-base">No hay mesa seleccionada</h4>
                        <p class="text-xs text-slate-500 mt-1 max-w-xs">Toca una mesa de la lista para abrirla o para tomar su comanda.</p>
                    </div>
                `;
                return;
            }

            const table = tables.find(t => t.id === activeWaitressTableId);
            if (!table) return;
            const subtotal = table.items.reduce((s, i) => s + (i.price * i.qty), 0);

            let itemsListHtml = '';
            if (table.items.length === 0) {
                itemsListHtml = `
                    <div class="py-8 text-center text-slate-500">
                        <i class="fa-solid fa-basket-shopping text-3xl mb-2 text-slate-700"></i>
                        <p class="text-xs font-medium">La comanda está vacía. Toca «VER MENÚ / AGREGAR» para elegir lo que pide el cliente.</p>
                        <p class="text-[11px] text-slate-600 mt-1">Si los clientes se retiraron sin pedir, puedes liberar la mesa abajo.</p>
                    </div>
                `;
            } else {
                table.items.forEach(item => { itemsListHtml += buildWaitressItemRow(item); });
            }

            const billActionButton = table.status === 'paying'
                ? `<button onclick="cancelBillRequest(${table.id})" class="py-2.5 px-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md" title="Regresar mesa a estado Ocupada">
                        <i class="fa-solid fa-rotate-left"></i> CANCELAR CUENTA PEDIDA
                   </button>`
                : '';

            const _hadNumFocus = waitressNumRefocus || (document.activeElement && document.activeElement.id === 'waitress-num-input');
            waitressNumRefocus = false;
            container.innerHTML = `
                <div class="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2" style="background:linear-gradient(135deg,rgba(249,115,22,.14),rgba(23,9,8,.95) 55%);border-bottom:2px solid rgba(249,115,22,.45)">
                    <button onclick="backToWaitressTables()" class="lg:hidden w-full flex items-center gap-2 text-xs font-black text-orange-300 bg-slate-950/60 border border-slate-700 rounded-xl px-3 py-2.5 active:scale-95"><i class="fa-solid fa-arrow-left"></i> Mis mesas</button>
                    <div>
                        <div class="flex items-center gap-2 flex-wrap">
                            <h3 class="font-extrabold text-white text-base">${table.name}</h3>
                            <span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs font-medium">${table.guests} personas</span>
                            ${table.status === 'paying' ? '<span class="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-bold">Cuenta pedida</span>' : ''}
                        </div>
                        <p class="text-xs text-orange-400 font-semibold">Mesera: ${table.waiter}</p>
                        ${table.customerPhone ? `<p class="text-xs text-emerald-300 font-semibold"><i class="fa-brands fa-whatsapp mr-1"></i>Ticket a: ${formatPhoneDisplay(table.customerPhone)}</p>` : ''}
                    </div>

                    <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
                        <button onclick="openMoveReassignModal(${table.id})" class="py-2 px-3 bg-sky-950/70 text-sky-300 hover:bg-sky-900/70 border border-sky-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all" title="Cambiar de mesa o reasignar mesera">
                            <i class="fa-solid fa-right-left text-xs"></i> MOVER / MESERA
                        </button>
                        <button onclick="openTicketModalForTable(${table.id})" class="py-2 px-3 bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all" title="Ver o descargar ticket en PDF">
                            <i class="fa-solid fa-file-invoice text-xs"></i> TICKET
                        </button>
                        <button onclick="promptReleaseTable(${table.id})" class="py-2 px-3 bg-rose-950/60 text-rose-400 hover:bg-rose-900/60 border border-rose-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all" title="Liberar mesa si se fueron o se abrió por error">
                            <i class="fa-solid fa-door-open text-sm"></i> LIBERAR MESA
                        </button>
                    </div>
                </div>

                <div id="waitress-outer-scroll" class="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-3">
                    
                    ${table.payMethod === 'Transferencia' ? waiterTransferStatusHtml(table) : ''}

                    ${table.calling ? `
                        <div class="flex items-center justify-between gap-3 bg-amber-500/15 border border-amber-500/40 rounded-xl p-3">
                            <p class="text-xs font-bold text-amber-200"><i class="fa-solid fa-bell-concierge mr-1.5"></i>El cliente llamó a la mesera</p>
                            <button onclick="clearTableCall(${table.id})" class="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg text-xs whitespace-nowrap">YA LO ATENDÍ</button>
                        </div>
                    ` : ''}

                    ${table.pin ? `<div class="flex items-center justify-between gap-3 rounded-xl p-3 border border-sky-500/40" style="background:linear-gradient(135deg,rgba(14,165,233,.16),rgba(23,9,8,.9))">
                        <div class="min-w-0"><p class="text-[10px] font-extrabold text-sky-300 uppercase tracking-wider"><i class="fa-solid fa-key mr-1"></i>Código de la mesa</p><p class="text-[10px] text-slate-400">Díselo al cliente para que vea y pida desde su celular</p></div>
                        <span class="font-mono font-black text-3xl text-white tracking-[0.25em] shrink-0">${table.pin}</span>
                    </div>` : ''}

                    ${waiterKitchenStripHtml(table)}

                    <div id="waitress-comanda-scroll" class="space-y-2 flex-1 min-h-[200px] overflow-y-auto pr-1">
                        <p class="text-xs font-bold text-slate-400 uppercase tracking-wider sticky top-0 bg-slate-900/95 py-1 z-10">Platillos en Comanda</p>
                        ${itemsListHtml}
                    </div>

                </div>

                <div id="waitress-total" style="position:sticky;bottom:${(() => { const n = document.getElementById('role-nav'); return n && n.offsetHeight && getComputedStyle(n).position === 'fixed' && n.getBoundingClientRect().bottom >= innerHeight - 2 ? n.offsetHeight : 0; })()}px;z-index:20;flex-shrink:0;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 16px;background:#10b981;color:#022c22;font-weight:900;box-shadow:0 -6px 16px rgba(0,0,0,.35)">
                    <span style="font-size:15px">TOTAL</span>
                    <span style="font-size:30px;line-height:1.1;white-space:nowrap">$${subtotal.toFixed(2)} <small style="font-size:13px">MXN</small></span>
                </div>
                <div class="p-4 bg-slate-950 border-t border-slate-800 space-y-3">
                    <button onclick="openWaiterMenuModal()" class="w-full py-3.5 rounded-xl font-black text-sm text-slate-950 flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all" style="background:linear-gradient(135deg,#f9695a,#f59e0b)">
                        <i class="fa-solid fa-book-open"></i> VER MENÚ / AGREGAR PLATILLOS
                    </button>

                    ${table.items.length === 0 ? '' : (tablePendingCount(table) > 0
                        ? `<button onclick="openConfirmOrderModal()" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg animate-pulse">
                                <i class="fa-solid fa-lock-open"></i> CONFIRMAR PEDIDO (${tablePendingCount(table)} por confirmar)
                           </button>`
                        : `<div class="w-full py-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2">
                                <i class="fa-solid fa-lock"></i> Pedido confirmado y guardado${table.orderRounds > 1 ? ' (' + table.orderRounds + ' rondas)' : ''}
                           </div>`)}

                    <div class="grid ${table.status === 'paying' ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
                        ${billActionButton}
                        <button onclick="openCheckoutSaleModal(${table.id})" class="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md">
                            <i class="fa-solid fa-money-bill-wave"></i> COBRAR
                        </button>
                    </div>
                </div>
            `;

            container.dataset.tableId = String(activeWaitressTableId);
            container.dataset.itemCount = String(table.items.length);
            if (_hadNumFocus) { const _ne = document.getElementById('waitress-num-input'); if (_ne) { _ne.focus(); try { _ne.setSelectionRange(_ne.value.length, _ne.value.length); } catch (e) {} } }
            if (savedScroll) {
                const setTop = (id, v) => { const el = document.getElementById(id); if (el) el.scrollTop = v; };
                setTop('waitress-outer-scroll', savedScroll.outer);
                // si se agregó un renglón nuevo, mostrar el final de la comanda; si no, quedarse donde estaba
                const cm = document.getElementById('waitress-comanda-scroll');
                if (cm) cm.scrollTop = table.items.length > prevItemCount ? cm.scrollHeight : savedScroll.comanda;
            }
        }

        // --- CANDADO DE PEDIDO: lo confirmado queda bloqueado; lo nuevo se confirma por rondas ---
        function getConfirmedQty(item) { return Math.min(item.qty, item.confirmedQty || 0); }
        function getPendingQty(item) { return item.qty - getConfirmedQty(item); }
        function tablePendingCount(table) { return table.items.reduce((sum, i) => sum + getPendingQty(i), 0); }

        function buildWaitressItemRow(item) {
            const confirmed = getConfirmedQty(item);
            const pending = getPendingQty(item);
            const badges = `
                ${confirmed > 0 ? `<span class="inline-block mt-0.5 mr-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"><i class="fa-solid fa-lock"></i> ${confirmed} confirmado${confirmed > 1 ? 's' : ''}</span>` : ''}
                ${pending > 0 ? `<span class="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">+${pending} por confirmar</span>` : ''}`;
            const qtyControls = pending > 0 ? `
                <div class="flex items-center bg-slate-900 border border-amber-500/40 rounded-lg">
                    <button onclick="changeWaitressItemQty('${item.sku}', -1)" class="w-9 h-9 text-base text-white font-bold">-</button>
                    <span class="px-2 text-sm font-bold text-amber-400">${pending}</span>
                    <button onclick="changeWaitressItemQty('${item.sku}', 1)" class="w-9 h-9 text-base text-white font-bold">+</button>
                </div>` : `
                <div class="px-3 h-9 flex items-center bg-slate-900 border border-slate-700 rounded-lg text-sm font-bold text-slate-300">${item.qty}</div>`;
            const noteBtn = `<button onclick="openItemNoteModal('${item.sku}')" class="text-orange-400 hover:text-orange-300 text-sm p-2" title="Nota para cocina"><i class="fa-solid fa-pen"></i></button>`;
            const lockBtn = (confirmed > 0 && pending > 0) ? noteBtn : confirmed > 0
                ? `<button onclick="denyNeedsAdmin()" class="text-emerald-400 hover:text-amber-300 text-sm p-2" title="Confirmado: solo el administrador puede corregirlo"><i class="fa-solid fa-lock"></i></button>`
                : `<button onclick="openItemNoteModal('${item.sku}')" class="text-orange-400 hover:text-orange-300 text-sm p-2" title="Nota"><i class="fa-solid fa-pen"></i></button>`;
            return `
                <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-950 p-2.5 rounded-xl border ${pending > 0 ? 'border-amber-500/40' : 'border-slate-800'}">
                    <div class="flex items-center gap-2.5 min-w-0 flex-1 basis-48">
                        ${dishImgHtml(item, 'w-14 rounded-lg shrink-0')}
                        <div class="min-w-0 break-words">
                            <h5 class="text-xs font-bold text-white">${dishBadge(dishNumByItem(item))}${escapeHtmlText(item.name)}</h5>
                            <p class="text-[10px] text-slate-400">$${item.price.toFixed(2)} c/u · total ${item.qty}</p>
                            ${dishDescHtml(item.sku, 'text-[10px] text-slate-500 leading-snug')}
                            ${itemNotesHtml(tables.find(t => t.id === activeWaitressTableId), item)}
                            <div>${badges}${itemKitchenBadgesHtml(tables.find(t => t.id === activeWaitressTableId), item)}</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        ${qtyControls}
                        <span class="text-xs font-black text-emerald-400 w-14 text-right">$${(item.price * item.qty).toFixed(2)}</span>
                        ${lockBtn}
                    </div>
                </div>`;
        }

        function openConfirmOrderModal() {
            const table = tables.find(t => t.id === activeWaitressTableId);
            if (!table) return;
            const pendingItems = table.items.filter(i => getPendingQty(i) > 0);
            if (pendingItems.length === 0) { showToast('No hay productos nuevos por confirmar', 'info'); return; }
            document.getElementById('confirm-order-list').innerHTML = pendingItems.map(i => `
                <div class="flex justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
                    <span class="text-white font-bold">${getPendingQty(i)} × ${escapeHtmlText(i.name)}${i.notes ? ` <em class="text-amber-300 font-normal">(${escapeHtmlText(i.notes)})</em>` : ''}</span>
                    <span class="text-emerald-400 font-black">$${(getPendingQty(i) * i.price).toFixed(2)}</span>
                </div>`).join('');
            document.getElementById('confirm-order-table').textContent = table.name;
            openModal('modal-confirm-order');
        }

        async function confirmOrderRound() {
            let table = tables.find(t => t.id === activeWaitressTableId);
            if (!table) return;
            if (tablePendingCount(table) === 0) { closeModal('modal-confirm-order'); return; }
            if (window._confirmingRound) return; // evita doble toque mientras se reserva el folio
            window._confirmingRound = true;
            try {
            let _folio = null;
            if (!(table.folioN > 0) || table.folioDay !== localDayKey()) { rolloverKitchenSeqIfNewDay(); _folio = await reserveFolio(); table = tables.find(t => t.id === activeWaitressTableId); if (!table) return; }
            const _toKitchen = table.items.filter(i => getPendingQty(i) > 0).map(i => ({ sku: i.sku, name: i.name, qty: getPendingQty(i), notes: i.notes || '' }));
            table.items.forEach(i => { i.confirmedQty = i.qty; i.notes = ''; }); // la nota ya viajó en el ticket de cocina; la siguiente ronda empieza limpia
            table.orderRounds = (table.orderRounds || 0) + 1;
            table.lastConfirmedAt = new Date().toISOString();
            queueKitchenTicket(table, _toKitchen, 'order', '', _folio);
            saveData();
            closeModal('modal-confirm-order');
            refreshAllTableViews();
            playUiSound('confirm');
            showToast('Pedido confirmado y enviado a cocina 🔒👨‍🍳', 'success');
            } finally { window._confirmingRound = false; }
        }

        // --- CORRECCIONES: SOLO EL ADMINISTRADOR (en modo Admin / Caja, con sesión desbloqueada) ---
        let adminCorrectTableId = null;

        function canAdminCorrect() {
            return isAdminUnlocked && currentRole === 'admin';
        }

        function denyNeedsAdmin() {
            showToast('Solo el administrador puede corregir lo ya confirmado (Admin / Caja → Corregir pedido)', 'warning');
        }

        function logTableCorrection(table, text) {
            table.corrections = table.corrections || [];
            table.corrections.push({ at: new Date().toISOString(), text });
            if (table.corrections.length > 30) table.corrections = table.corrections.slice(-30);
        }

        function openAdminCorrectModal(tableId) {
            if (!canAdminCorrect()) { denyNeedsAdmin(); return; }
            adminCorrectTableId = tableId;
            renderAdminCorrectModal();
            openModal('modal-admin-correct');
        }

        function renderAdminCorrectModal() {
            const table = tables.find(t => t.id === adminCorrectTableId);
            if (!table) return;
            document.getElementById('admin-correct-table').textContent = table.name;

            const listEl = document.getElementById('admin-correct-items');
            listEl.innerHTML = table.items.length === 0
                ? `<p class="text-center text-slate-500 py-4">La cuenta está vacía.</p>`
                : table.items.map(item => {
                    const confirmed = getConfirmedQty(item);
                    const pending = getPendingQty(item);
                    return `
                    <div class="bg-slate-950 border border-slate-800 rounded-xl p-2.5 space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <div class="min-w-0">
                                <p class="font-bold text-white truncate">${escapeHtmlText(item.name)}</p>
                                <p class="text-[10px] text-slate-400">$${item.price.toFixed(2)} c/u
                                    ${confirmed > 0 ? `· <span class="text-emerald-300">🔒 ${confirmed} confirmado${confirmed > 1 ? 's' : ''}</span>` : ''}
                                    ${pending > 0 ? `· <span class="text-amber-300">${pending} por confirmar</span>` : ''}
                                </p>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <div class="flex items-center bg-slate-900 border border-slate-700 rounded-lg">
                                    <button onclick="adminChangeQty('${item.sku}', -1)" class="w-9 h-9 text-base text-white font-bold">-</button>
                                    <span class="px-2 text-sm font-bold text-amber-400">${item.qty}</span>
                                    <button onclick="adminChangeQty('${item.sku}', 1)" class="w-9 h-9 text-base text-white font-bold">+</button>
                                </div>
                                <span class="w-14 text-right font-black text-emerald-400">$${(item.price * item.qty).toFixed(2)}</span>
                                <button onclick="adminRemoveItem('${item.sku}')" class="text-rose-400 hover:text-rose-300 p-2" title="Quitar producto"><i class="fa-solid fa-trash"></i></button>
                            </div>
                        </div>
                        <input type="text" value="${escapeHtmlText(item.notes || '')}" placeholder="Nota de cocina (opcional)" onchange="adminSaveNote('${item.sku}', this.value)" class="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-amber-500">
                    </div>`;
                }).join('');

            const sel = document.getElementById('admin-correct-add-select');
            const prev = sel.value;
            sel.innerHTML = catalog.filter(p => isItemAvailable(p)).map(p => `<option value="${p.sku}">${escapeHtmlText(p.name)} — $${p.price.toFixed(2)}</option>`).join('');
            if (prev) sel.value = prev;

            document.getElementById('admin-correct-total').textContent = '$' + table.items.reduce((sum, i) => sum + i.price * i.qty, 0).toFixed(2);

            const log = (table.corrections || []).slice(-6).reverse();
            document.getElementById('admin-correct-log').innerHTML = log.length === 0
                ? `<p class="text-slate-500">Sin correcciones.</p>`
                : log.map(l => `<p><span class="text-slate-500">${new Date(l.at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</span> · ${escapeHtmlText(l.text)}</p>`).join('');
        }

        function adminCorrectCommit() {
            saveData();
            refreshAllTableViews();
            renderAdminCorrectModal();
        }

        function adminChangeQty(sku, delta) {
            if (!canAdminCorrect()) { denyNeedsAdmin(); return; }
            const table = tables.find(t => t.id === adminCorrectTableId);
            const item = table && table.items.find(i => i.sku === sku);
            if (!item) return;
            const oldQty = item.qty;
            const newQty = oldQty + delta;
            if (newQty <= 0) { adminRemoveItem(sku); return; }
            const confirmed = getConfirmedQty(item);
            item.qty = newQty;
            playUiSound(delta > 0 ? 'add' : 'remove');
            // Lo que el admin agrega queda confirmado; si baja, primero se descuenta lo pendiente
            item.confirmedQty = delta > 0 ? confirmed + delta : Math.min(confirmed, newQty);
            if (delta > 0) queueKitchenTicket(table, [{ ...item, qty: delta }], 'order', 'Agregado por administrador');
            else { const _quitado = confirmed - item.confirmedQty; if (_quitado > 0) queueKitchenTicket(table, [{ ...item, qty: _quitado }], 'cancel', 'Cancelado por administrador'); }
            logTableCorrection(table, `Admin: ${item.name} ${oldQty} → ${newQty}`);
            adminCorrectCommit();
        }

        function adminRemoveItem(sku) {
            if (!canAdminCorrect()) { denyNeedsAdmin(); return; }
            const table = tables.find(t => t.id === adminCorrectTableId);
            const item = table && table.items.find(i => i.sku === sku);
            if (!item) return;
            if (!confirm(`¿Quitar "${item.name}" (${item.qty}) de la cuenta de ${table.name}?`)) return;
            { const _conf = getConfirmedQty(item); if (_conf > 0) queueKitchenTicket(table, [{ ...item, qty: _conf }], 'cancel', 'Cancelado por administrador'); }
            table.items = table.items.filter(i => i.sku !== sku);
            playUiSound('remove');
            logTableCorrection(table, `Admin: se quitó ${item.qty} × ${item.name}`);
            adminCorrectCommit();
        }

        function adminSaveNote(sku, text) {
            if (!canAdminCorrect()) { denyNeedsAdmin(); return; }
            const table = tables.find(t => t.id === adminCorrectTableId);
            const item = table && table.items.find(i => i.sku === sku);
            if (!item) return;
            const clean = String(text || '').trim();
            if (clean === (item.notes || '')) return;
            item.notes = clean;
            logTableCorrection(table, `Admin: nota de ${item.name} ${clean ? '→ "' + clean + '"' : 'borrada'}`);
            saveData();
            refreshAllTableViews();
            renderAdminCorrectModal();
        }

        function adminAddItem() {
            if (!canAdminCorrect()) { denyNeedsAdmin(); return; }
            const table = tables.find(t => t.id === adminCorrectTableId);
            const sku = document.getElementById('admin-correct-add-select').value;
            const prod = catalog.find(p => p.sku === sku);
            if (!table || !prod) return;
            const existing = table.items.find(i => i.sku === sku);
            if (existing) {
                existing.qty += 1;
                existing.confirmedQty = getConfirmedQty(existing) + 1;
            } else {
                table.items.push({ sku: prod.sku, name: prod.name, price: prod.price, notes: '', qty: 1, confirmedQty: 1 });
            }
            queueKitchenTicket(table, [{ sku: prod.sku, name: prod.name, qty: 1, notes: '' }], 'order', 'Agregado por administrador');
            playUiSound('add');
            logTableCorrection(table, `Admin: se agregó 1 × ${prod.name}`);
            adminCorrectCommit();
        }

        // Agregar productos rápido: se pinta al instante solo lo que ve la mesera; guardar (localStorage + nube)
        // y refrescar el resto de pantallas se junta en un solo paso 350 ms después del último toque.
        function quickRenderWaiter() {
            try { renderWaitressOrderPanel(); } catch (e) {}
            try { renderWaitressTablesList(); } catch (e) {}
            try { renderWaiterMenuModal(); } catch (e) {}
        }
        let _saveRefreshTimer = null;
        function flushSaveRefresh() {
            if (_saveRefreshTimer === null) return;
            clearTimeout(_saveRefreshTimer); _saveRefreshTimer = null;
            saveData(); refreshAllTableViews();
        }
        function scheduleSaveRefresh() {
            if (_saveRefreshTimer !== null) clearTimeout(_saveRefreshTimer);
            _saveRefreshTimer = setTimeout(flushSaveRefresh, 350);
        }
        document.addEventListener('visibilitychange', () => { if (document.hidden) flushSaveRefresh(); });
        window.addEventListener('pagehide', flushSaveRefresh);

        function addProductSKUToActiveTable(sku) {
            if (!activeWaitressTableId) return;
            const table = tables.find(t => t.id === activeWaitressTableId);
            const prod = catalog.find(p => p.sku === sku);

            if (!table || !prod) {
                showToast('Producto no encontrado con código: ' + sku, 'error');
                return;
            }

            if (!isItemAvailable(prod)) {
                playUiSound('deny');
                showToast(`"${prod.name}" está marcado como AGOTADO hoy`, 'warning');
                return;
            }

            const existing = table.items.find(i => i.sku === sku);
            if (existing) {
                existing.qty += 1;
            } else {
                table.items.push({
                    sku: prod.sku,
                    name: prod.name,
                    price: prod.price,
                    notes: '',
                    qty: 1
                });
            }

            quickRenderWaiter();
            scheduleSaveRefresh();
            playUiSound('add');
            showToast(`+1 ${prod.name} agregado`, 'success');
        }

        function changeWaitressItemQty(sku, delta) {
            if (!activeWaitressTableId) return;
            const table = tables.find(t => t.id === activeWaitressTableId);
            const item = table.items.find(i => i.sku === sku);
            if (item) {
                if (delta < 0 && item.qty + delta < getConfirmedQty(item)) {
                    playUiSound('deny');
                    showToast('Ese producto ya está confirmado 🔒. Para quitarlo usa el candado (pide contraseña de admin).', 'warning');
                    return;
                }
                item.qty += delta;
                playUiSound(delta > 0 ? 'add' : 'remove');
                if (item.qty <= 0) {
                    table.items = table.items.filter(i => i.sku !== sku);
                }
                quickRenderWaiter();
                scheduleSaveRefresh();
            }
        }

        function openItemNoteModal(sku) {
            document.getElementById('note-item-sku').value = sku;
            const table = tables.find(t => t.id === activeWaitressTableId);
            const item = table.items.find(i => i.sku === sku);
            if (item && getPendingQty(item) <= 0) {
                showToast('Producto ya confirmado 🔒: agrega uno nuevo para ponerle nota', 'warning');
                return;
            }
            document.getElementById('note-item-text').value = item ? (item.notes || '') : '';
            openModal('modal-item-note');
        }

        function saveItemNote() {
            const sku = document.getElementById('note-item-sku').value;
            const text = document.getElementById('note-item-text').value.trim();
            const table = tables.find(t => t.id === activeWaitressTableId);
            const item = table.items.find(i => i.sku === sku);
            if (item) {
                item.notes = text;
                saveData();
                renderWaitressOrderPanel();
                renderAdminLiveMonitor();
                try { renderWaiterMenuModal(); } catch (e) {}
                closeModal('modal-item-note');
                showToast('Nota de cocina guardada', 'success');
            }
        }

        function requestTableBill() {
            unlockAudioContextOnce();
            if (!activeWaitressTableId) return;
            const table = tables.find(t => t.id === activeWaitressTableId);
            if (!table) return;

            if (table.items.length === 0) {
                showToast('No puedes pedir la cuenta en una mesa sin consumo ($0.00). Si se fueron, usa "Liberar Mesa".', 'warning');
                return;
            }
            if (tablePendingCount(table) > 0) {
                showToast('Primero confirma el pedido (hay productos por confirmar)', 'warning');
                return;
            }

            table.status = 'paying';
            saveData();
            refreshAllTableViews();
            broadcastBillAlert(table.name, table.waiter);
        }

        function setCheckoutPaymentMethod(method, fromUser) {
            selectedPaymentMethod = method === 'Transferencia' ? 'Transferencia' : 'Efectivo';
            const on = 'py-3 rounded-xl border font-extrabold text-xs flex items-center justify-center gap-2 transition-all bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-600/20';
            const off = 'py-3 rounded-xl border font-extrabold text-xs flex items-center justify-center gap-2 transition-all bg-slate-950 border-slate-700 text-slate-400 hover:text-white';
            const cashBtn = document.getElementById('pay-method-cash');
            const transferBtn = document.getElementById('pay-method-transfer');
            if (cashBtn) cashBtn.className = selectedPaymentMethod === 'Efectivo' ? on : off;
            if (transferBtn) transferBtn.className = selectedPaymentMethod === 'Transferencia' ? on : off;

            // Si la mesera elige la forma de pago, se guarda en la mesa para que el cliente la vea en su celular
            if (fromUser && pendingCheckoutTableId) {
                const t = tables.find(x => x.id === pendingCheckoutTableId);
                if (t) {
                    const newMethod = selectedPaymentMethod === 'Transferencia' ? 'Transferencia' : '';
                    if ((t.payMethod || '') !== newMethod) {
                        t.payMethod = newMethod;
                        saveData();
                        refreshAllTableViews();
                        patchTableCloud(t.id, { payMethod: newMethod }, newMethod ? '✅ Enviado: el cliente ya ve los datos de transferencia y puede subir su comprobante' : '');
                    }
                }
            }
            renderTransferInfo();
            updateCashChange();
        }

        // --- COBRO EN EFECTIVO: con cuánto paga el cliente y cuánto cambio se le da ---
        function getCheckoutDue() {
            const table = tables.find(t => t.id === pendingCheckoutTableId);
            if (!table) return 0;
            return getCheckoutChargeItems(table).reduce((s, i) => s + (i.price * i.qty), 0);
        }
        function setCashReceived(v) {
            const inp = document.getElementById('checkout-cash-received');
            if (!inp) return;
            inp.value = (v === 'exact') ? getCheckoutDue().toFixed(2) : String(v);
            updateCashChange();
        }
        function renderCashQuick() {
            const box = document.getElementById('checkout-cash-quick');
            if (!box) return;
            const due = getCheckoutDue();
            const btn = 'px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-extrabold text-xs';
            const bills = [20, 50, 100, 200, 500, 1000].filter(b => b >= due || b === 1000);
            box.innerHTML = `<button type="button" onclick="setCashReceived('exact')" class="${btn} !bg-emerald-700 !border-emerald-500 !text-white">Exacto</button>`
                + bills.slice(0, 4).map(b => `<button type="button" onclick="setCashReceived(${b})" class="${btn}">$${b}</button>`).join('');
        }
        function updateCashChange() {
            const box = document.getElementById('checkout-cash-box');
            if (!box) return;
            const isCash = selectedPaymentMethod === 'Efectivo';
            box.classList.toggle('hidden', !isCash);
            if (!isCash) return;
            const due = getCheckoutDue();
            const raw = (document.getElementById('checkout-cash-received')?.value || '').trim();
            const rec = parseFloat(raw);
            const lbl = document.getElementById('checkout-change-label');
            const amt = document.getElementById('checkout-change-amount');
            const row = document.getElementById('checkout-change-row');
            const base = 'flex justify-between items-center rounded-xl px-3 py-2.5 border ';
            if (!raw || !isFinite(rec)) {
                lbl.textContent = 'Cambio'; amt.textContent = '$0.00'; amt.className = 'text-xl font-black text-slate-500';
                row.className = base + 'bg-slate-900 border-slate-700';
            } else if (rec + 0.001 < due) {
                lbl.textContent = 'Faltan'; amt.textContent = '$' + (due - rec).toFixed(2); amt.className = 'text-xl font-black text-red-400';
                row.className = base + 'bg-red-950/40 border-red-500/40';
            } else {
                lbl.textContent = 'Cambio a entregar'; amt.textContent = '$' + (rec - due).toFixed(2); amt.className = 'text-xl font-black text-emerald-300';
                row.className = base + 'bg-emerald-950/40 border-emerald-500/40';
            }
        }

        function transferStatusOf(table) {
            return (table && table.transferProof && table.transferProof.status) || '';
        }

        function escapeHtmlText(str) {
            return String(str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        }

        function renderTransferInfo() {
            const box = document.getElementById('checkout-transfer-info');
            if (!box) return;
            const gateTable = tables.find(x => x.id === pendingCheckoutTableId);
            const gateBtn = document.getElementById('btn-confirm-checkout');
            const gated = selectedPaymentMethod === 'Transferencia' && !isAdminUnlocked && transferStatusOf(gateTable) !== 'confirmed';
            if (gateBtn) {
                gateBtn.disabled = gated;
                gateBtn.classList.toggle('opacity-40', gated);
                gateBtn.classList.toggle('cursor-not-allowed', gated);
            }
            if (selectedPaymentMethod !== 'Transferencia') {
                box.classList.add('hidden');
                box.innerHTML = '';
                return;
            }
            box.classList.remove('hidden');
            const proofSt = transferStatusOf(gateTable);
            const proofLine = proofSt === 'confirmed'
                ? '<p class="text-xs font-extrabold text-emerald-300"><i class="fa-solid fa-circle-check mr-1"></i>Transferencia confirmada por el admin: ya puedes cobrar.</p>'
                : proofSt === 'pending'
                    ? '<p class="text-xs font-bold text-amber-300"><i class="fa-solid fa-hourglass-half mr-1"></i>Comprobante recibido. Esperando que el admin lo confirme para poder cobrar.</p>'
                    : proofSt === 'rejected'
                        ? '<p class="text-xs font-bold text-rose-300"><i class="fa-solid fa-circle-xmark mr-1"></i>El admin rechazó el comprobante. El cliente debe subirlo de nuevo.</p>'
                        : '<p class="text-xs font-bold text-sky-200"><i class="fa-solid fa-mobile-screen mr-1"></i>Esperando que el cliente suba su comprobante desde su QR.</p>';
            const bank = (storeConfig.bankName || '').trim();
            const holder = (storeConfig.bankHolder || '').trim();
            const clabe = (storeConfig.bankClabe || '').trim();
            if (!bank && !holder && !clabe) {
                box.innerHTML = '<p class="text-[11px] text-amber-300 font-semibold">Aún no hay datos bancarios. Captúralos en Admin → Caja.</p>' + proofLine;
                return;
            }
            box.innerHTML = `
                <p class="text-[10px] font-bold text-sky-300 uppercase tracking-wider">Datos para transferir</p>
                ${bank ? `<p class="text-xs text-slate-200"><span class="text-slate-400">Banco:</span> <strong>${escapeHtmlText(bank)}</strong></p>` : ''}
                ${holder ? `<p class="text-xs text-slate-200"><span class="text-slate-400">Titular:</span> <strong>${escapeHtmlText(holder)}</strong></p>` : ''}
                ${clabe ? `<div class="flex items-center justify-between gap-2">
                    <p class="text-sm font-mono font-black text-white break-all">${escapeHtmlText(clabe)}</p>
                    <button type="button" onclick="copyBankClabe()" class="shrink-0 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] rounded-lg"><i class="fa-regular fa-copy mr-1"></i>Copiar</button>
                </div>` : ''}
                ${proofLine}
            `;
        }

        function copyBankClabe() {
            const clabe = (storeConfig.bankClabe || '').trim();
            if (!clabe) return;
            const done = () => showToast('Cuenta copiada', 'success');
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(clabe).then(done).catch(() => showToast('No se pudo copiar, selecciónala manualmente', 'warning'));
            } else {
                showToast('No se pudo copiar, selecciónala manualmente', 'warning');
            }
        }

        function updateBankConfigFromInputs() {
            storeConfig.bankName = document.getElementById('bank-name-input').value.trim();
            storeConfig.bankHolder = document.getElementById('bank-holder-input').value.trim();
            storeConfig.bankClabe = document.getElementById('bank-clabe-input').value.trim();
            saveData();
        }

        function openCheckoutSaleModal(explicitTableId = null) {
            const targetId = explicitTableId || activeWaitressTableId;
            if (!targetId) return;
            const table = tables.find(t => t.id === targetId);
            if (!table || table.items.length === 0) {
                showToast('No hay consumo registrado para cobrar. Si se fueron sin pedir, usa "Liberar Mesa".', 'warning');
                return;
            }

            if (tablePendingCount(table) > 0) {
                showToast('Primero confirma el pedido: hay productos por confirmar', 'warning');
                return;
            }
            if (kitchenPendingForTable(table)) {
                showToast('No se puede cobrar: cocina aún no termina el pedido de esta mesa', 'warning');
                return;
            }

            pendingCheckoutTableId = table.id;
            setCheckoutPaymentMethod(table.payMethod === 'Transferencia' ? 'Transferencia' : 'Efectivo');
            document.getElementById('checkout-table-name').textContent = table.name;
            document.getElementById('checkout-waiter-name').textContent = table.waiter;
            checkoutSplitMode = false;
            checkoutSplitQty = {};
            checkoutSplitPeople = Math.max(2, table.guests || 2);
            refreshCheckoutSplitUI(table);
            { const ci = document.getElementById('checkout-cash-received'); if (ci) ci.value = ''; }
            renderCashQuick();
            updateCashChange();
            const phoneInput = document.getElementById('checkout-phone-input');
            const phoneHint = document.getElementById('checkout-phone-hint');
            phoneInput.value = table.customerPhone ? formatPhoneDisplay(table.customerPhone) : '';
            phoneHint.textContent = table.customerPhone
                ? 'El cliente lo capturó desde su QR. Puedes corregirlo.'
                : 'Si lo escribes, al cobrar podrás enviarle el ticket por WhatsApp.';

            openModal('modal-checkout-sale');
        }

        // Reduce el comprobante guardado en la venta para no llenar el documento de la nube (límite 1 MB)
        function shrinkSaleProof(folio) {
            const sale = salesHistory.find(x => x.id === folio);
            if (!sale || !sale.proof) return;
            const img = new Image();
            img.onload = () => {
                try {
                    const scale = Math.min(1, 560 / Math.max(img.width, img.height));
                    const c = document.createElement('canvas');
                    c.width = Math.max(1, Math.round(img.width * scale));
                    c.height = Math.max(1, Math.round(img.height * scale));
                    const ctx = c.getContext('2d');
                    ctx.fillStyle = '#fff';
                    ctx.fillRect(0, 0, c.width, c.height);
                    ctx.drawImage(img, 0, 0, c.width, c.height);
                    const small = c.toDataURL('image/jpeg', 0.5);
                    if (small.length < sale.proof.length) sale.proof = small;
                    saveData();
                    renderAdminReports();
                } catch (e) {}
            };
            img.src = sale.proof;
        }

        function openSaleProof(folio) {
            const sale = salesHistory.find(x => x.id === folio);
            if (!sale || !sale.proof) return;
            document.getElementById('proof-view-table').textContent = sale.tableName + ' · ' + sale.id;
            document.getElementById('proof-view-img').src = sale.proof;
            openModal('modal-proof-view');
        }

        function confirmFinalCheckout() {
            const targetId = pendingCheckoutTableId || activeWaitressTableId;
            if (!targetId) return;
            const table = tables.find(t => t.id === targetId);
            if (!table) return;
            if (kitchenPendingForTable(table)) {
                showToast('No se puede cobrar: cocina aún no termina el pedido de esta mesa', 'warning');
                return;
            }

            if (selectedPaymentMethod === 'Transferencia' && !isAdminUnlocked && transferStatusOf(table) !== 'confirmed') {
                showToast('Espera a que el administrador confirme el comprobante de transferencia para poder cobrar', 'warning');
                return;
            }

            // Qué se cobra ahora: toda la cuenta o solo lo seleccionado al dividir
            const chargeItems = getCheckoutChargeItems(table);
            if (chargeItems.length === 0) {
                showToast('Selecciona al menos un platillo para cobrar', 'warning');
                return;
            }
            const total = chargeItems.reduce((s, i) => s + (i.price * i.qty), 0);
            const tableTotalBefore = table.items.reduce((s, i) => s + (i.price * i.qty), 0);
            const isPartial = total < tableTotalBefore - 0.001;
            let folio; do { folio = 'V-' + Math.floor(100000 + Math.random() * 900000); } while (salesHistory.some(x => x && x.id === folio)); // nunca repetir código de venta

            let cashReceived = null, cashChange = 0;
            if (selectedPaymentMethod === 'Efectivo') {
                const rawIn = (document.getElementById('checkout-cash-received')?.value || '').trim();
                const rec = parseFloat(rawIn);
                if (!rawIn || !isFinite(rec)) {
                    showToast('Anota con cuánto pagó el cliente (o toca "Exacto")', 'warning');
                    document.getElementById('checkout-cash-received')?.focus();
                    return;
                }
                if (rec + 0.001 < total) {
                    showToast(`Falta dinero: el cliente dio $${rec.toFixed(2)} y la cuenta es $${total.toFixed(2)}`, 'warning');
                    return;
                }
                cashReceived = Math.round(rec * 100) / 100;
                cashChange = Math.round((cashReceived - total) * 100) / 100;
            }

            const phoneRaw = (document.getElementById('checkout-phone-input')?.value || '').trim();
            let salePhone = '';
            if (phoneRaw) {
                salePhone = normalizePhone(phoneRaw) || '';
                if (!salePhone) {
                    showToast('El número de WhatsApp no es válido. Revísalo o déjalo vacío.', 'warning');
                    return;
                }
            }

            salesHistory.unshift({
                id: folio,
                folioNum: table.folioN || 0,
                tableName: table.name,
                waiter: table.waiter,
                time: new Date().toLocaleTimeString('es-MX'),
                closedAt: new Date().toISOString(),
                method: selectedPaymentMethod,
                guests: table.guests || 0,
                phone: salePhone,
                proof: (selectedPaymentMethod === 'Transferencia' && table.transferProof && table.transferProof.image) ? table.transferProof.image : '',
                partial: isPartial,
                received: cashReceived,
                change: cashChange,
                sid: table.sid || '',
                openedAt: table.openedAt || '',
                durationMin: (!isPartial && table.openedAt && isFinite(new Date(table.openedAt).getTime())) ? Math.max(1, Math.round((Date.now() - new Date(table.openedAt).getTime()) / 60000)) : null,
                items: chargeItems.map(i => ({ sku: i.sku || '', name: i.name, price: i.price, qty: i.qty, notes: i.notes || '' })),
                total: total
            });

            markSalePending(folio);
            if (salesHistory[0] && salesHistory[0].proof) shrinkSaleProof(folio);

            const s = staff.find(st => st.name === table.waiter);
            if (s) {
                s.salesCount = (s.salesCount || 0) + 1;
                s.salesTotal = (s.salesTotal || 0) + total;
            }

            if (isPartial) {
                // Cobro parcial: se descuenta solo lo cobrado y la mesa sigue abierta
                chargeItems.forEach(ci => {
                    const it = table.items.find(i => i.sku === ci.sku);
                    if (it) it.qty -= ci.qty;
                });
                table.items = table.items.filter(i => i.qty > 0);
                if (table.status === 'paying') table.status = 'occupied';
                table.payMethod = '';
                table.transferProof = null;
            } else {
                // Para el ticket del cliente (QR): forma de pago, recibido y cambio de ESTA cuenta (se borra al abrir una mesa nueva)
                table.lastPay = { sid: table.sid || '', method: selectedPaymentMethod, received: (cashReceived != null ? cashReceived : null), change: cashChange || 0, total: total, at: new Date().toISOString() };
                table.status = 'free';
                table.items = [];
                table.kitchen = []; table.orderRounds = 0; table.folioN = 0; table.folioDay = '';
                table.guests = 0;
                table.calling = false;
                table.customerPhone = '';
                table.payMethod = '';
                table.transferProof = null;

                if (activeWaitressTableId === table.id) {
                    activeWaitressTableId = null;
                }
            }
            pendingCheckoutTableId = null;
            checkoutSplitMode = false;
            checkoutSplitQty = {};

            saveData();
            closeModal('modal-checkout-sale');
            refreshAllTableViews();
            renderAdminReports();
            if (isPartial) {
                const restante = table.items.reduce((s, i) => s + (i.price * i.qty), 0);
                showToast(`Cobro parcial ${folio} por $${total.toFixed(2)} (${selectedPaymentMethod.toLowerCase()}). Faltan $${restante.toFixed(2)} en ${table.name}.`, 'success');
            } else {
                showToast(`¡Venta ${folio} por $${total.toFixed(2)} cobrada por ${selectedPaymentMethod.toLowerCase()}!${cashReceived != null ? ' Cambio: $' + cashChange.toFixed(2) + '.' : ''} Mesa liberada.`, 'success');
            }
            askTicketPdf(folio);
        }

        // --- DIVIDIR CUENTA (cobro parcial por platillos) ---
        function getCheckoutChargeItems(table) {
            if (!checkoutSplitMode) {
                return table.items.map(i => ({ sku: i.sku, name: i.name, price: i.price, qty: i.qty, notes: i.notes || '' }));
            }
            return table.items
                .filter(i => (checkoutSplitQty[i.sku] || 0) > 0)
                .map(i => ({ sku: i.sku, name: i.name, price: i.price, qty: Math.min(checkoutSplitQty[i.sku], i.qty), notes: i.notes || '' }));
        }

        function toggleCheckoutSplit() {
            const table = tables.find(t => t.id === pendingCheckoutTableId);
            if (!table) return;
            checkoutSplitMode = !checkoutSplitMode;
            checkoutSplitQty = {};
            refreshCheckoutSplitUI(table);
        }

        function changeSplitQty(sku, delta) {
            const table = tables.find(t => t.id === pendingCheckoutTableId);
            if (!table) return;
            const item = table.items.find(i => i.sku === sku);
            if (!item) return;
            const next = Math.max(0, Math.min(item.qty, (checkoutSplitQty[sku] || 0) + delta));
            checkoutSplitQty[sku] = next;
            refreshCheckoutSplitUI(table);
        }

        function selectAllSplit() {
            const table = tables.find(t => t.id === pendingCheckoutTableId);
            if (!table) return;
            table.items.forEach(i => { checkoutSplitQty[i.sku] = i.qty; });
            refreshCheckoutSplitUI(table);
        }

        function changeSplitPeople(delta) {
            const table = tables.find(t => t.id === pendingCheckoutTableId);
            if (!table) return;
            checkoutSplitPeople = Math.max(2, Math.min(20, checkoutSplitPeople + delta));
            refreshCheckoutSplitUI(table);
        }

        function refreshCheckoutSplitUI(table) {
            const panel = document.getElementById('checkout-split-panel');
            const toggleText = document.getElementById('btn-toggle-split-text');
            const totalLabel = document.getElementById('checkout-total-label');
            const totalEl = document.getElementById('checkout-grand-total');
            const confirmBtn = document.getElementById('btn-confirm-checkout');
            if (!panel) return;
            try { renderCashQuick(); updateCashChange(); } catch (e) {}

            const tableTotal = table.items.reduce((s, i) => s + (i.price * i.qty), 0);

            if (!checkoutSplitMode) {
                panel.classList.add('hidden');
                panel.innerHTML = '';
                if (toggleText) toggleText.textContent = 'Dividir cuenta';
                if (totalLabel) totalLabel.textContent = 'TOTAL NETO A COBRAR:';
                if (totalEl) totalEl.textContent = `$${tableTotal.toFixed(2)} MXN`;
                if (confirmBtn) confirmBtn.textContent = 'CONFIRMAR COBRO';
                return;
            }

            const chosen = getCheckoutChargeItems(table);
            const chosenTotal = chosen.reduce((s, i) => s + (i.price * i.qty), 0);
            const perPerson = tableTotal / checkoutSplitPeople;

            panel.classList.remove('hidden');
            panel.innerHTML = `
                <div class="bg-slate-950 border border-slate-800 rounded-2xl p-3 space-y-2">
                    <div class="flex items-center justify-between">
                        <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">¿Qué paga esta persona?</p>
                        <button type="button" onclick="selectAllSplit()" class="text-[11px] font-bold text-sky-300 hover:underline">Seleccionar todo</button>
                    </div>
                    ${table.items.map(item => {
                        const q = checkoutSplitQty[item.sku] || 0;
                        return `
                            <div class="flex items-center justify-between gap-2 ${q > 0 ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-slate-900 border-slate-800'} border rounded-xl p-2">
                                <div class="min-w-0">
                                    <p class="text-xs font-bold text-white truncate">${escapeHtmlText(item.name)}</p>
                                    <p class="text-[10px] text-slate-400">$${item.price.toFixed(2)} c/u • quedan ${item.qty}</p>
                                </div>
                                <div class="flex items-center bg-slate-950 border border-slate-700 rounded-lg shrink-0">
                                    <button type="button" onclick="changeSplitQty('${item.sku}', -1)" class="w-9 h-9 text-base text-white font-bold">-</button>
                                    <span class="px-2 text-sm font-bold ${q > 0 ? 'text-emerald-400' : 'text-slate-500'}">${q}</span>
                                    <button type="button" onclick="changeSplitQty('${item.sku}', 1)" class="w-9 h-9 text-base text-white font-bold">+</button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                    <p class="text-[10px] text-slate-500">Cobra a cada persona por separado: elige lo suyo, cobra y repite con la siguiente. La mesa se libera al cobrar lo último.</p>
                </div>

                <div class="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-2">
                    <div>
                        <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Partes iguales (solo referencia)</p>
                        <p class="text-xs text-slate-300 mt-0.5">Entre <strong class="text-white">${checkoutSplitPeople}</strong> personas: <strong class="text-sky-300 text-sm">$${perPerson.toFixed(2)}</strong> c/u</p>
                    </div>
                    <div class="flex items-center bg-slate-900 border border-slate-700 rounded-lg shrink-0">
                        <button type="button" onclick="changeSplitPeople(-1)" class="w-9 h-9 text-base text-white font-bold">-</button>
                        <button type="button" onclick="changeSplitPeople(1)" class="w-9 h-9 text-base text-white font-bold">+</button>
                    </div>
                </div>
            `;

            if (toggleText) toggleText.textContent = 'Cobrar la cuenta completa';
            if (totalLabel) totalLabel.textContent = 'A COBRAR AHORA:';
            if (totalEl) totalEl.textContent = `$${chosenTotal.toFixed(2)} MXN`;
            if (confirmBtn) confirmBtn.textContent = chosen.length ? `COBRAR $${chosenTotal.toFixed(2)}` : 'ELIGE PLATILLOS';
        }

        // --- MODO 2: ADMIN SUB-PESTAÑAS ---
        function setAdminSubtab(sub) {
            const subtabs = ['live-monitor', 'manage-tables', 'manage-staff', 'manage-catalog', 'print-menu', 'reports', 'cloud-sync'];
            subtabs.forEach(s => {
                const view = document.getElementById(`admin-sub-${s}`);
                const btn = document.getElementById(`admin-nav-${s}`);
                if (view) view.classList.add('hidden');
                if (btn) {
                    btn.classList.remove('bg-orange-600', 'text-white', 'shadow-md');
                    btn.classList.add('text-slate-400');
                }
            });

            document.getElementById(`admin-sub-${sub}`).classList.remove('hidden');
            const activeNav = document.getElementById(`admin-nav-${sub}`);
            activeNav.classList.add('bg-orange-600', 'text-white', 'shadow-md');
            activeNav.classList.remove('text-slate-400');

            if (sub === 'live-monitor') renderAdminLiveMonitor();
            if (sub === 'manage-tables') renderAdminTables();
            if (sub === 'manage-staff') renderAdminStaff();
            if (sub === 'manage-catalog') renderAdminCatalog();
            if (sub === 'print-menu') {
                printAllTablesMode = false;
                syncStoreConfigInputs();
                renderPrintableSheet();
            }
            if (sub === 'reports') renderAdminReports();
            if (sub === 'cloud-sync') syncCloudConfigInputs();
            if (sub === 'reports' && window.Nomina) Nomina.pintarAsistencia();
        }

        function teamCardsHtml() {
            const now = new Date(), sameDay = iso => { const d = new Date(iso); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate(); };
            const names = (staff || []).filter(x => x.status === 'active').map(x => x.name);
            tables.forEach(t => { if (t.status !== 'free' && t.waiter && !names.includes(t.waiter)) names.push(t.waiter); });
            const cards = names.map(n => {
                const mine = tables.filter(t => t.status !== 'free' && t.waiter === n);
                const pend = mine.reduce((a, t) => a + t.items.reduce((q, i) => q + i.price * i.qty, 0), 0);
                const done = salesHistory.filter(x => x.waiter === n && x.closedAt && sameDay(x.closedAt));
                const cobrado = done.reduce((a, x) => a + (x.total || 0), 0);
                const alerts = mine.filter(t => t.status === 'paying' || t.calling || tableKitchenState(t) === 'ready').length;
                const rol = ((staff || []).find(x => x.name === n) || {}).role || 'Mesera';
                const orden = mine.slice().sort((x, y) => (parseInt(String(x.name).replace(/\D/g, '')) || x.id) - (parseInt(String(y.name).replace(/\D/g, '')) || y.id));
                const lista = orden.length ? orden.map(t => escapeHtmlText(t.name)).join(' · ') : 'Sin mesas ahora';
                return `<div class="mon-stat" style="padding:.65rem .8rem"><div class="flex items-center justify-between gap-2"><p class="min-w-0 flex items-center gap-2 truncate"><span class="text-[10px] uppercase tracking-wider font-bold text-slate-500 shrink-0">${escapeHtmlText(rol)}</span><i class="fa-solid fa-user-tie text-orange-400 shrink-0"></i><span class="text-sm font-black text-white truncate">${escapeHtmlText(n)}</span></p>${alerts ? `<span class="shrink-0 px-2 py-0.5 rounded text-[10px] font-black bg-purple-500 text-white animate-pulse">${alerts} aviso${alerts === 1 ? '' : 's'}</span>` : ''}</div><div class="grid grid-cols-3 gap-2 mt-2.5 text-center"><div><p class="text-xl font-black text-amber-400 leading-none">${mine.length}</p><p class="text-[9px] uppercase font-bold text-slate-500 mt-1">Mesas</p></div><div><p class="text-xl font-black text-sky-300 leading-none">$${pend.toFixed(0)}</p><p class="text-[9px] uppercase font-bold text-slate-500 mt-1">Por cobrar</p></div><div><p class="text-xl font-black text-emerald-400 leading-none">$${cobrado.toFixed(0)}</p><p class="text-[9px] uppercase font-bold text-slate-500 mt-1">Cobrado hoy</p></div></div><p class="text-[11px] text-sky-300/80 mt-2.5">${lista}</p></div>`;
            }).join('');
            return cards;
        }

        function focusMonCard(tableId) {
            const el = document.getElementById('mon-card-' + tableId);
            if (!el) return;
            document.querySelectorAll('.mon-card.mon-hl').forEach(c => c.classList.remove('mon-hl'));
            window._monFocus = { id: tableId, until: Date.now() + 2500 };
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('mon-hl');
            setTimeout(() => { const c = document.getElementById('mon-card-' + tableId); if (c) c.classList.remove('mon-hl'); }, 2500);
        }
        function renderFloorPlan() {
            const grid = document.getElementById('admin-live-grid'); if (!grid) return;
            let fp = document.getElementById('admin-floor');
            if (!fp) { fp = document.createElement('div'); fp.id = 'admin-floor'; grid.insertAdjacentElement('beforebegin', fp); }
            const money = n => '$' + (Number(n) || 0).toLocaleString('es-MX', { maximumFractionDigits: 0 });
            const tiles = tables.map(t => {
                const total = (t.items || []).reduce((s, i) => s + i.price * i.qty, 0);
                const ks = (typeof tableKitchenState === 'function') ? tableKitchenState(t) : '';
                const cls = t.status === 'paying' ? 'fp-pay' : t.status === 'occupied' ? 'fp-occ' : 'fp-free';
                const lbl = t.status === 'paying' ? 'Cuenta' : t.status === 'occupied' ? 'Ocupada' : 'Libre';
                let mins = '';
                if (t.status !== 'free' && t.openedAt) { const m = Math.max(0, Math.round((Date.now() - new Date(t.openedAt).getTime()) / 60000)); mins = m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; }
                const seats = Math.max(2, Math.min(4, Number(t.guests) || 4));
                const chairs = ['t', 'b', 'l', 'r'].slice(0, seats).map(c => `<span class="ch ${c}"></span>`).join('');
                const icon = t.calling ? '🙋' : (ks === 'ready' ? '🍽️' : (ks ? '👨‍🍳' : ''));
                const tip = `${t.name} · ${lbl}${t.waiter ? ' · ' + t.waiter : ''}${t.guests ? ' · ' + t.guests + ' pers.' : ''}${total ? ' · ' + money(total) : ''}`;
                return `<div class="fp-t ${cls}${ks === 'ready' ? ' fp-ready' : ''}" title="${escapeHtmlText(tip)}" role="button" tabindex="0" onclick="focusMonCard(${t.id})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();focusMonCard(${t.id})}">${chairs}${icon ? `<span class="ic">${icon}</span>` : ''}
                    <span class="n">${escapeHtmlText(t.name)}</span><span class="s">${lbl}</span>
                    <span class="m">${t.status === 'free' ? '&nbsp;' : (total ? money(total) : (t.guests ? t.guests + ' pers.' : '&nbsp;'))}</span>
                    ${mins ? `<span class="m" style="font-size:10px;color:#94a3b8">⏱ ${mins}</span>` : ''}</div>`;
            }).join('');
            fp.innerHTML = `<div class="fp-wrap"><div class="fp-head"><h3><i class="fa-solid fa-chair" style="color:#fbbf24"></i> Plano del salón</h3>
                <div class="fp-leg"><span class="fp-hint">Toca una mesa para ver su detalle</span><span>🍽️ Comida lista · 🙋 Llama</span></div></div>
                <div class="fp-grid">${tiles || '<p class="text-xs text-slate-500">No hay mesas registradas.</p>'}</div></div>`;
        }
        function renderAdminLiveMonitor() {
            setTimeout(() => { try { renderFloorPlan(); } catch (e) { console.warn('floor', e); } }, 0);
            const grid = document.getElementById('admin-live-grid');
            grid.innerHTML = '';
            { let sum = document.getElementById('admin-live-summary');
              if (!sum) { sum = document.createElement('div'); sum.id = 'admin-live-summary'; sum.className = 'grid grid-cols-2 lg:grid-cols-5 gap-3'; grid.insertAdjacentElement('beforebegin', sum); }
              sum.className = 'grid grid-cols-2 lg:grid-cols-5 gap-3';
              const nFree = tables.filter(t => t.status === 'free').length, nOcc = tables.filter(t => t.status === 'occupied').length, nPay = tables.filter(t => t.status === 'paying').length;
              const pend = tables.reduce((a, t) => a + t.items.reduce((x, i) => x + i.price * i.qty, 0), 0);
              const st = (label, val, col, hex) => `<div class="mon-stat" style="border-left:3px solid ${hex}"><p class="text-[10px] uppercase tracking-wider font-bold text-slate-500 flex items-center gap-1.5"><span style="width:8px;height:8px;border-radius:50%;background:${hex};display:inline-block"></span>${label}</p><p class="text-xl font-black ${col}">${val}</p></div>`;
              sum.innerHTML = st('Libres', nFree, 'text-emerald-400', '#10b981') + st('Ocupadas', nOcc, 'text-amber-400', '#f59e0b') + st('Cuenta pedida', nPay, 'text-purple-400', '#a855f7') + st('Sin atender', tables.filter(t => tableTimeInfo(t).level).length, 'text-rose-400', '#f43f5e') + st('Por cobrar', '$' + pend.toFixed(2), 'text-sky-300', '#38bdf8'); }

            tables.forEach(table => {
                const total = table.items.reduce((s, i) => s + (i.price * i.qty), 0);
                
                let bg = 'border-slate-800 bg-slate-900/60';
                let statusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Libre</span>';
                if (table.status === 'occupied') {
                    bg = 'border-amber-500/40 bg-amber-950/20';
                    statusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">Ocupada</span>';
                } else if (table.status === 'paying') {
                    bg = 'border-purple-500/40 bg-purple-950/20';
                    statusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">Cuenta pedida</span>';
                }

                if (table.calling) {
                    statusBadge += ' <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-slate-950">🙋 Llama</span>';
                }
                { const _ks = tableKitchenState(table);
                  if (_ks === 'ready') statusBadge += ' <span class="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500 text-slate-950 animate-pulse">🍽️ Listo</span>';
                  else if (_ks) statusBadge += ' <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">👨‍🍳 Cocina</span>'; }
                const itemsDetailHtml = table.items.length > 0
                    ? `
                        <div class="mt-2.5 pt-2 border-t border-slate-800/80 space-y-1.5 max-h-28 overflow-y-auto pr-1">
                            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lo que pidieron:</p>
                            ${table.items.map(item => `
                                <div class="bg-slate-950/80 border border-slate-800/80 rounded-lg px-2 py-1 text-[11px]">
                                    <div class="flex justify-between items-start gap-1.5">
                                        <span class="font-bold text-slate-200 leading-tight">${item.qty}x ${item.name}</span>
                                        <span class="font-mono font-bold text-emerald-400 shrink-0">$${(item.price * item.qty).toFixed(0)}</span>
                                    </div>
                                    ${item.notes ? `<p class="text-[10px] text-amber-300 italic mt-0.5">Nota: ${escapeHtmlText(item.notes)}</p>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    `
                    : `<p class="text-[11px] text-slate-500 mt-2">Sin platillos en la orden</p>`;

                const directChargeBtn = table.items.length > 0
                    ? `<button onclick="openCheckoutSaleModal(${table.id})" class="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-[11px] flex items-center justify-center gap-1.5 shadow-md mt-2.5">
                            <i class="fa-solid fa-money-bill-wave"></i> Cobrar $${total.toFixed(2)}
                       </button>`
                    : '';

                const adminCorrectBtn = table.items.length > 0
                    ? `<button onclick="openAdminCorrectModal(${table.id})" class="w-full py-1.5 px-2 bg-amber-600/15 hover:bg-amber-600/25 text-amber-300 border border-amber-500/30 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 mt-2">
                            <i class="fa-solid fa-screwdriver-wrench"></i> Corregir pedido
                       </button>`
                    : '';

                let quickCorrectionHtml = '';
                if (table.status === 'paying') {
                    quickCorrectionHtml = `
                        <div class="flex gap-1.5 mt-2">
                            <button onclick="cancelBillRequest(${table.id})" class="flex-1 py-1.5 px-2 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 rounded-lg text-[10px] font-bold" title="Volver a Ocupada">
                                <i class="fa-solid fa-rotate-left"></i> Quitar Cuenta
                            </button>
                            <button onclick="promptReleaseTable(${table.id})" class="py-1.5 px-2 bg-rose-950/60 hover:bg-rose-900/60 text-rose-400 border border-rose-500/30 rounded-lg text-[10px] font-bold" title="Liberar mesa">
                                <i class="fa-solid fa-door-open"></i> Liberar
                            </button>
                        </div>
                    `;
                } else if (table.status === 'occupied') {
                    quickCorrectionHtml = `
                        <div class="mt-2">
                            <button onclick="promptReleaseTable(${table.id})" class="w-full py-1.5 px-2 bg-rose-950/60 hover:bg-rose-900/60 text-rose-400 border border-rose-500/30 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1">
                                <i class="fa-solid fa-door-open"></i> Liberar Mesa (Se fueron)
                            </button>
                        </div>
                    `;
                }

                let transferAdminHtml = '';
                if (table.payMethod === 'Transferencia' && table.items.length > 0) {
                    const tp = table.transferProof;
                    const tst = transferStatusOf(table);
                    const hasImg = !!(tp && tp.image);
                    const tLabel = tst === 'confirmed' ? 'Confirmada: la mesera ya puede cobrar' : tst === 'pending' ? 'Comprobante recibido' : tst === 'rejected' ? 'Comprobante rechazado' : 'Esperando comprobante del cliente';
                    transferAdminHtml = `
                        <div class="mt-2 rounded-xl border p-2.5 space-y-1.5 ${tst === 'confirmed' ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-sky-500/40 bg-sky-950/30'}">
                            <p class="text-[10px] font-bold uppercase tracking-wider ${tst === 'confirmed' ? 'text-emerald-300' : 'text-sky-300'}"><i class="fa-solid fa-building-columns mr-1"></i>Transferencia · ${tLabel}</p>
                            ${hasImg ? `<img src="${tp.image}" onclick="openProofViewer(${table.id})" alt="Comprobante" class="w-full max-h-28 object-cover rounded-lg border border-slate-700 cursor-zoom-in">` : ''}
                            ${tst !== 'confirmed' ? `
                                <div class="flex gap-1.5">
                                    <button onclick="adminConfirmTransfer(${table.id})" class="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-lg text-[10px]"><i class="fa-solid fa-circle-check mr-1"></i>${hasImg ? 'Confirmar que llegó' : 'Confirmar sin comprobante'}</button>
                                    ${hasImg ? `<button onclick="adminRejectTransfer(${table.id})" class="py-1.5 px-2 bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 rounded-lg text-[10px] font-bold">Rechazar</button>` : ''}
                                </div>` : ''}
                        </div>`;
                }
                const callAttendHtml = table.calling
                    ? `<button onclick="clearTableCall(${table.id})" class="w-full py-1.5 px-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-lg text-[10px] mt-2"><i class="fa-solid fa-bell-concierge mr-1"></i>Cliente llama · Marcar atendido</button>`
                    : '';

                const stCls = table.status === 'occupied' ? 'mon-occ' : (table.status === 'paying' ? 'mon-pay-st' : 'mon-free');
                const _ti = tableTimeInfo(table);
                const mins = _ti.mins;
                const elapsed = _ti.text;
                if (_ti.badge) statusBadge += ' ' + _ti.badge;
                const btn = (cls, fn, icon, label) => `<button onclick="${fn}" class="mon-btn ${cls}"><i class="fa-solid ${icon}"></i>${label}</button>`;
                const secondary = [];
                if (table.items.length > 0) secondary.push(btn('ghost', `openTicketModalForTable(${table.id})`, 'fa-file-invoice', 'Ticket'));
                if (table.items.length > 0) secondary.push(btn('warn', `openAdminCorrectModal(${table.id})`, 'fa-screwdriver-wrench', 'Corregir'));
                if (table.status === 'paying') secondary.push(btn('warn', `cancelBillRequest(${table.id})`, 'fa-rotate-left', 'Quitar cuenta'));
                if (table.status !== 'free') secondary.push(btn('danger', `promptReleaseTable(${table.id})`, 'fa-door-open', 'Liberar'));
                const rows = table.items.length > 0
                    ? `<div class="space-y-1.5 max-h-32 overflow-y-auto pr-1">${table.items.map(item => `
                        <div class="flex items-start gap-2 bg-slate-950/70 border border-slate-800/80 rounded-xl px-2.5 py-1.5">
                            ${dishImgHtml(item, 'w-14 rounded-lg')}<span class="shrink-0 min-w-[1.6rem] text-center rounded-md bg-slate-800 text-amber-300 text-[11px] font-black py-0.5">${item.qty}×</span>
                            <div class="min-w-0 flex-1"><p class="text-[11px] font-bold text-slate-100 leading-tight">${item.name}</p>${itemNotesHtml(table, item)}<div>${itemKitchenBadgesHtml(table, item)}</div></div>
                            <span class="font-mono text-[11px] font-bold text-emerald-400 shrink-0">$${(item.price * item.qty).toFixed(0)}</span>
                        </div>`).join('')}</div>`
                    : `<div class="rounded-xl border border-dashed border-slate-700/70 py-4 text-center text-[11px] text-slate-500">Sin platillos en la orden</div>`;
                const card = document.createElement('div');
                card.className = `mon-card ${stCls} p-4 min-h-[260px] ${_ti.cardCls}`;
                card.id = 'mon-card-' + table.id;
                if (window._monFocus && window._monFocus.id === table.id && Date.now() < window._monFocus.until) card.classList.add('mon-hl');
                const seats = Math.min(10, Math.max(4, table.guests || 0));
                const filled = Math.min(table.guests || 0, seats);
                const chairs = Array.from({ length: seats }, (_, ci) => `<span class="mesa-chair ${ci < filled ? 'on' : ''}" style="transform:translate(-50%,-50%) rotate(${(ci * 360 / seats).toFixed(1)}deg) translateY(-62px)"></span>`).join('');
                const alertCls = (table.calling || tableKitchenState(table) === 'ready') ? 'mesa-alert' : '';
                card.innerHTML = `
                    <p class="flex items-center justify-center gap-1.5 text-sm font-black mb-1 ${table.waiter && table.status !== 'free' ? 'text-orange-400' : 'text-slate-600'}">${table.status !== 'free' && table.waiter ? staffAvatarHtml(table.waiter, 26) + '<span class="truncate">' + escapeHtmlText(table.waiter) + '</span>' : '<i class="fa-solid fa-user-tie mr-1"></i>Sin mesera'}</p>
                    <div class="mesa-viz ${alertCls}">
                        ${chairs}
                        <div class="mesa-top"><span class="mesa-name">${table.name}</span><span class="mesa-amt">${table.status === 'free' ? 'Libre' : '$' + total.toFixed(0)}</span></div>
                    </div>
                    <div class="mt-2 flex flex-wrap justify-center gap-1">${statusBadge}</div>
                    <p class="text-center text-[11px] text-slate-400 mt-1.5"><i class="fa-solid fa-users mr-1 text-slate-500"></i>${table.guests} personas${elapsed ? ` · ${_ti.chip}` : ''}${table.pin ? ` · <span class="font-mono font-black text-sky-300 tracking-widest">#${table.pin}</span>` : ''}</p>
                    <div class="mt-3 space-y-2 flex-1">
                        ${rows}
                        ${waiterKitchenStripHtml(table)}
                        ${callAttendHtml}
                        ${transferAdminHtml}
                    </div>
                    <div class="mt-3 space-y-2">
                        ${table.items.length > 0 ? btn('pay', `openCheckoutSaleModal(${table.id})`, 'fa-money-bill-wave', `Cobrar $${total.toFixed(2)}`) : ''}
                        ${secondary.length ? `<div class="grid gap-1.5" style="grid-template-columns:repeat(${Math.min(secondary.length, 2)},minmax(0,1fr));">${secondary.join('')}</div>` : ''}
                    </div>
                    <div class="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-end text-xs">
                        <button onclick="switchRole('waitress'); selectWaitressTable(${table.id})" class="text-slate-300 hover:text-white font-bold">Atender <i class="fa-solid fa-arrow-right"></i></button>
                    </div>
                `;
                grid.appendChild(card);
            });
        }

        // --- COMPROBANTES DE TRANSFERENCIA (admin) ---
        function openProofViewer(tableId) {
            const t = tables.find(x => x.id === tableId);
            if (!t || !t.transferProof || !t.transferProof.image) return;
            document.getElementById('proof-view-table').textContent = t.name;
            document.getElementById('proof-view-img').src = t.transferProof.image;
            openModal('modal-proof-view');
        }

        function adminConfirmTransfer(tableId) {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            const t = tables.find(x => x.id === tableId);
            if (!t) return;
            t.transferProof = { ...(t.transferProof || {}), status: 'confirmed', confirmedAt: new Date().toISOString() };
            saveData();
            refreshAllTableViews();
            broadcastBillAlert(t.name, t.waiter, 'confirmed');
            patchTableCloud(t.id, { transferProof: t.transferProof });
            showToast(`Transferencia de ${t.name} confirmada. ${t.waiter} ya puede cobrar.`, 'success');
        }

        function adminRejectTransfer(tableId) {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            const t = tables.find(x => x.id === tableId);
            if (!t || !confirm(`¿Rechazar el comprobante de ${t.name}? El cliente tendrá que subirlo de nuevo.`)) return;
            t.transferProof = { status: 'rejected', at: new Date().toISOString(), image: '' };
            saveData();
            refreshAllTableViews();
            patchTableCloud(t.id, { transferProof: t.transferProof });
            showToast(`Comprobante de ${t.name} rechazado`, 'info');
        }

        // --- GESTIÓN DE MESAS ---
        function addNewTableAdmin() {
            const num = tables.length + 1;
            tables.push({
                id: Date.now(),
                name: `Mesa ${num}`,
                code: `MESA-${num}`,
                status: 'free',
                guests: 0,
                waiter: staff.find(s => s.status === 'active')?.name || '',
                items: []
            });
            saveData();
            refreshAllTableViews();
            populatePrintDropdown();
            showToast(`¡Mesa ${num} agregada al salón!`, 'success');
        }

        function deleteTableAdmin(id) {
            const table = tables.find(t => t.id === id);
            if (!table) return;

            if (table.status !== 'free') {
                showToast(`Primero libera la ${table.name} antes de eliminarla`, 'error');
                return;
            }

            tables = tables.filter(t => t.id !== id);
            saveData();
            refreshAllTableViews();
            populatePrintDropdown();
            showToast(`${table.name} eliminada`, 'info');
        }

        function renderAdminTables() {
            const container = document.getElementById('admin-tables-crud-list');
            container.innerHTML = '';

            tables.forEach(t => {
                const statusText = getTableStatusLabel(t.status);
                const statusColor = t.status === 'free' ? 'text-emerald-400' : (t.status === 'occupied' ? 'text-amber-400' : 'text-purple-400');

                const actionButtons = t.status === 'free'
                    ? `<button onclick="deleteTableAdmin(${t.id})" class="p-2 bg-slate-900 hover:bg-rose-950 text-rose-400 rounded-lg text-xs" title="Eliminar Mesa">
                            <i class="fa-solid fa-trash-can"></i>
                       </button>`
                    : `<button onclick="promptReleaseTable(${t.id})" class="px-2.5 py-1.5 bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-500/30 rounded-lg text-[11px] font-bold flex items-center gap-1" title="Liberar mesa abierta">
                            <i class="fa-solid fa-door-open"></i> Liberar
                       </button>`;

                const stCls = t.status === 'occupied' ? 'mon-occ' : (t.status === 'paying' ? 'mon-pay-st' : 'mon-free');
                const seats = Math.min(10, Math.max(4, t.guests || 0));
                const filled = Math.min(t.guests || 0, seats);
                const chairs = Array.from({ length: seats }, (_, ci) => `<span class="mesa-chair ${ci < filled ? 'on' : ''}" style="transform:translate(-50%,-50%) rotate(${(ci * 360 / seats).toFixed(1)}deg) translateY(-62px)"></span>`).join('');
                const total = t.items.reduce((s, i) => s + (i.price * i.qty), 0);
                const card = document.createElement('div');
                card.className = `mon-card ${stCls} p-3`;
                card.innerHTML = `
                    <div style="height:108px">
                        <div class="mesa-viz" style="transform:scale(.72);transform-origin:top center;margin-top:0">
                            ${chairs}
                            <div class="mesa-top"><span class="mesa-name">${t.name}</span><span class="mesa-amt">${t.status === 'free' ? 'Libre' : '$' + total.toFixed(0)}</span></div>
                        </div>
                    </div>
                    <p class="text-center text-[10px] font-mono font-bold text-slate-500 mt-1">${t.code}</p>
                    <p class="text-center text-xs text-slate-400 mt-0.5">Estado: <span class="font-bold ${statusColor}">${statusText}</span>${t.status !== 'free' ? ` · ${t.guests} pers.` : ''}</p>
                    <div class="mt-3 flex justify-center">
                        ${actionButtons}
                    </div>
                `;
                container.appendChild(card);
            });
        }

        // --- GESTIÓN DE PERSONAL ---
        async function saveStaffAdmin(e) {
            e.preventDefault();
            const id = document.getElementById('staff-id').value;
            const name = document.getElementById('staff-name').value.trim();
            const shift = '';
            const status = 'active';
            const role = document.getElementById('staff-role').value === 'Mesero' ? 'Mesero' : 'Mesera';
            const pin = document.getElementById('staff-pin').value;
            const user = normStaffUser(document.getElementById('staff-user').value);
            const existing = id ? staff.find(s => s.id == id) : null;

            if (!/^[a-z0-9]{3,24}$/.test(user)) { showToast('El usuario debe tener de 3 a 24 letras o números, sin espacios ni acentos', 'error'); return; }
            if (staff.some(x => normStaffUser(x.user) === user && (!existing || x.id !== existing.id))) { showToast('Ese usuario ya lo usa otra persona. Elige otro.', 'error'); return; }
            if (pin) {
                if (pin.length < 4 || pin.length > 32) { showToast('La contraseña debe tener de 4 a 32 caracteres', 'error'); return; }
                if (/^\d+$/.test(pin) && isWeakPin(pin)) { showToast('Contraseña muy fácil de adivinar: evita 1234, 0000 o números repetidos', 'error'); return; }
            } else if (!existing || !waitressHasPin(existing)) {
                showToast('Asigna una contraseña a la mesera', 'warning');
                return;
            }
            if (pin && !cryptoAvailable()) { showToast('Para guardar contraseñas abre el sistema desde https (o localhost)', 'error'); return; }

            let pinFields = null;
            if (pin) {
                const salt = randomSaltHex();
                pinFields = { pinSalt: salt, pinHash: await hashPin(pin, salt, PBKDF2_ITER), pinIter: PBKDF2_ITER };
            }

            if (existing) {
                const oldName = existing.name;
                existing.name = name;
                existing.status = 'active';
                if (staffPhotoDraft) existing.photo = staffPhotoDraft; else delete existing.photo;
                existing.role = role;
                if (normStaffUser(existing.user) !== user) clearFailedAttempts('wu-' + normStaffUser(existing.user));
                existing.user = user;
                if (pinFields) { Object.assign(existing, pinFields); clearFailedAttempts('wu-' + user); setStaffPw(existing.id, pin); }
                if (oldName !== name) {
                    tables.forEach(t => { if (t.waiter === oldName) t.waiter = name; });
                    if (currentWaitressSession === oldName) {
                        currentWaitressSession = name;
                        try { sessionStorage.setItem('juquila_waitress_session', name); } catch (err) {}
                    }
                }
                showToast(`Mesera ${name} actualizada${pinFields ? ' (contraseña nueva guardada)' : ''}`, 'success');
            } else {
                const newId = Date.now();
                if (pin) setStaffPw(newId, pin);
                staff.push({
                    id: newId,
                    name,
                    status,
                    role,
                    user,
                    salesCount: 0,
                    salesTotal: 0,
                    ...(staffPhotoDraft ? { photo: staffPhotoDraft } : {}),
                    ...pinFields
                });
                showToast(`¡Mesera ${name} registrada! Usuario: ${user}`, 'success');
            }

            saveData();
            renderAdminStaff();
            populateWaitressSessionSelect();
            refreshAllTableViews();
            resetStaffForm();
        }


        function toggleStaffStatus(id) {
            const st = staff.find(s => s.id == id);
            if (st) {
                st.status = st.status === 'active' ? 'inactive' : 'active';
                saveData();
                renderAdminStaff();
                populateWaitressSessionSelect();
                showToast(`${st.name} ahora está ${st.status === 'active' ? '🟢 ACTIVA' : '🔴 INACTIVA'}`, 'info');
            }
        }

        function deleteStaffAdmin(id) {
            const st = staff.find(s => s.id == id);
            if (!st) return;

            const assignedActive = tables.some(t => t.waiter === st.name && t.status !== 'free');
            if (assignedActive) {
                showToast(`No puedes eliminar a ${st.name} porque tiene mesas abiertas`, 'error');
                return;
            }

            staff = staff.filter(s => s.id != id);
            delStaffPw(id);
            saveData();
            renderAdminStaff();
            populateWaitressSessionSelect();
            showToast(`Personal ${st.name} eliminado del sistema`, 'info');
        }

        function editStaffAdmin(id) {
            const st = staff.find(s => s.id == id);
            if (!st) return;
            document.getElementById('staff-id').value = st.id;
            document.getElementById('staff-name').value = st.name;
            document.getElementById('staff-role').value = st.role === 'Mesero' ? 'Mesero' : 'Mesera';
            document.getElementById('staff-pin').value = getStaffPw(st.id);
            document.getElementById('staff-user').value = st.user || '';
            staffPhotoDraft = st.photo || ''; updateStaffPhotoPreview();
            const ft = document.getElementById('staff-form-title'); if (ft) ft.textContent = 'Editar ' + (st.role === 'Mesero' ? 'Mesero' : 'Mesera');
            const fc = document.getElementById('staff-form-card'); if (fc) fc.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function resetStaffForm() {
            document.getElementById('staff-form').reset();
            document.getElementById('staff-id').value = '';
            staffPhotoDraft = ''; updateStaffPhotoPreview();
            const ft = document.getElementById('staff-form-title'); if (ft) ft.textContent = 'Registrar Mesera o Mesero';
            const pi = document.getElementById('staff-pin'); if (pi) pi.type = 'password';
            const ey = document.getElementById('staff-pin-eye'); if (ey) ey.className = 'fa-solid fa-eye';
        }

        // --- Foto de perfil del personal ---
        let staffPhotoDraft = '';
        function handleStaffPhotoUpload(e) {
            const file = e.target.files[0];
            if (!file) return;
            if (!/^image\//.test(file.type)) { showToast('Elige un archivo de imagen', 'warning'); return; }
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                const S = 160; // cuadrada y ligera para que la sincronización no pese
                const c = document.createElement('canvas'); c.width = c.height = S;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, S, S);
                const m = Math.min(img.width, img.height);
                const sx = (img.width - m) / 2, sy = (img.height - m) * 0.3; // recorte centrado, un poco hacia arriba (caras)
                ctx.drawImage(img, sx, sy, m, m, 0, 0, S, S);
                URL.revokeObjectURL(url);
                staffPhotoDraft = c.toDataURL('image/jpeg', 0.72);
                updateStaffPhotoPreview();
                showToast('Foto lista. Presiona Guardar para aplicarla', 'success');
            };
            img.onerror = () => { URL.revokeObjectURL(url); showToast('No se pudo leer la imagen. Prueba con otra (JPG o PNG)', 'error'); };
            img.src = url;
            try { e.target.value = ''; } catch (err) {}
        }
        function removeStaffPhoto() { staffPhotoDraft = ''; updateStaffPhotoPreview(); }
        function updateStaffPhotoPreview() {
            const box = document.getElementById('staff-photo-box');
            if (!box) return;
            const roleSel = document.getElementById('staff-role');
            const src = staffPhotoDraft || defaultStaffAvatarUri(roleSel && roleSel.value);
            box.innerHTML = `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover">`;
            const rm = document.getElementById('staff-photo-remove');
            if (rm) rm.classList.toggle('hidden', !staffPhotoDraft);
        }
        // Avatar por defecto cuando no hay foto: mujer para "Mesera", hombre para "Mesero"
        const _staffDefAv = {};
        function defaultStaffAvatarUri(role) {
            const male = role === 'Mesero';
            const key = male ? 'm' : 'f';
            if (_staffDefAv[key]) return _staffDefAv[key];
            const skin = '#f6d0a8', neck = '#e8b98a';
            const svg = male
                ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#7dd3fc"/><path d="M8 64Q8 47 32 47Q56 47 56 64Z" fill="#1e3a8a"/><path d="M27 47L32 55L37 47Z" fill="#fff"/><rect x="28" y="38" width="8" height="10" rx="3" fill="${neck}"/><ellipse cx="32" cy="29" rx="11" ry="13" fill="${skin}"/><ellipse cx="21.3" cy="30" rx="2" ry="3" fill="${skin}"/><ellipse cx="42.7" cy="30" rx="2" ry="3" fill="${skin}"/><path d="M20.5 28Q18.5 12 32 12Q45.5 12 43.5 28Q41 19.5 32 19.5Q23 19.5 20.5 28Z" fill="#2b1b12"/><circle cx="27.5" cy="30" r="1.3" fill="#2b1b12"/><circle cx="36.5" cy="30" r="1.3" fill="#2b1b12"/><path d="M28.5 36Q32 38.5 35.5 36" stroke="#9a5b3c" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`
                : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#fdba74"/><path d="M16 56Q14 12 32 11Q50 12 48 56Z" fill="#3b2314"/><path d="M8 64Q8 47 32 47Q56 47 56 64Z" fill="#be123c"/><rect x="28" y="38" width="8" height="10" rx="3" fill="${neck}"/><ellipse cx="32" cy="29" rx="11" ry="13" fill="${skin}"/><path d="M20.5 28Q21 14 32 14Q43 14 43.5 28Q40 20 32 20Q24 20 20.5 28Z" fill="#3b2314"/><circle cx="27.5" cy="30" r="1.3" fill="#3b2314"/><circle cx="36.5" cy="30" r="1.3" fill="#3b2314"/><path d="M28.5 36Q32 39 35.5 36" stroke="#a31f1b" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
            return (_staffDefAv[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
        }
        // Avatar redondo del mesero (foto o inicial). Se usa en admin, mesero, cocina y cliente.
        function staffAvatarHtml(name, size, inline) {
            if (!name || name === 'Para llevar') return '';
            const st = (typeof staff !== 'undefined' && staff) ? staff.find(x => x.name === name) : null;
            const sz = size || 28;
            const cls = inline ? ' sav-inline' : '';
            if (st && st.photo) return `<img src="${escAttr(st.photo)}" alt="" class="staff-av-img${cls}" style="width:${sz}px;height:${sz}px">`;
            if (st) return `<img src="${defaultStaffAvatarUri(st.role)}" alt="" class="staff-av-img${cls}" style="width:${sz}px;height:${sz}px">`;
            const ini = escapeHtmlText(((name || '?').trim().charAt(0) || '?').toUpperCase());
            return `<span class="staff-av-ini${cls}" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz * 0.45)}px">${ini}</span>`;
        }

        // Copia visible de la contraseña: solo vive en ESTE dispositivo (no se sube a la nube ni llega a meseras/clientes)
        const STAFF_PW_KEY = 'juquila_admin_staff_pw_v1';
        function _pwStore() { try { return JSON.parse(localStorage.getItem(STAFF_PW_KEY) || '{}') || {}; } catch (e) { return {}; } }
        function getStaffPw(id) { return _pwStore()[id] || ''; }
        function setStaffPw(id, pw) { try { const o = _pwStore(); o[id] = pw; localStorage.setItem(STAFF_PW_KEY, JSON.stringify(o)); } catch (e) {} }
        function delStaffPw(id) { try { const o = _pwStore(); delete o[id]; localStorage.setItem(STAFF_PW_KEY, JSON.stringify(o)); } catch (e) {} }
        function toggleStaffPinInput() {
            const i = document.getElementById('staff-pin'), e = document.getElementById('staff-pin-eye');
            const show = i.type === 'password';
            i.type = show ? 'text' : 'password';
            if (e) e.className = show ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
        }
        function toggleStaffPwView(id) {
            const el = document.getElementById('stf-pw-' + id), ic = document.getElementById('stf-eye-' + id);
            if (!el) return;
            const pw = getStaffPw(id);
            if (!pw) return;
            const shown = el.dataset.shown === '1';
            el.textContent = shown ? '••••••' : pw;
            el.dataset.shown = shown ? '0' : '1';
            if (ic) ic.className = shown ? 'fa-solid fa-eye' : 'fa-solid fa-eye-slash';
        }
        function copyStaffValue(id, what) {
            const st = staff.find(x => x.id == id); if (!st) return;
            const txt = what === 'pw' ? getStaffPw(id) : (st.user || '');
            if (!txt) return;
            const done = () => showToast((what === 'pw' ? 'Contraseña' : 'Usuario') + ' copiado', 'success');
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, () => showToast('No se pudo copiar', 'error'));
            else { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
        }

        // PIN olvidado: los PIN se guardan cifrados (no se pueden leer), así que se genera uno nuevo y se muestra una sola vez
        async function resetStaffPin(id) {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            const st = staff.find(x => x.id == id);
            if (!st) return;
            if (!cryptoAvailable()) { showToast('Abre el sistema desde https para generar contraseñas', 'error'); return; }
            if (!confirm(`¿Generar una contraseña nueva para ${st.name}? La anterior dejará de funcionar.`)) return;
            let pin;
            do { pin = String(Math.floor(1000 + Math.random() * 9000)); } while (isWeakPin(pin));
            const salt = randomSaltHex();
            st.pinSalt = salt; st.pinHash = await hashPin(pin, salt, PBKDF2_ITER); st.pinIter = PBKDF2_ITER;
            clearFailedAttempts('w' + st.id); clearFailedAttempts('wu-' + normStaffUser(st.user));
            setStaffPw(st.id, pin);
            saveData(true);
            renderAdminStaff();
            populateWaitressSessionSelect();
            const ov = document.createElement('div');
            ov.className = 'fixed inset-0 z-[80] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4';
            ov.innerHTML = `<div class="w-full max-w-xs bg-slate-900 border border-slate-700 rounded-3xl p-6 text-center space-y-3 shadow-2xl">
                <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">Contraseña nueva de</p>
                <p class="text-lg font-black text-white">${escapeHtmlText(st.name)}</p>
                <p class="text-5xl font-black tracking-[0.3em] text-amber-400 py-2">${pin}</p>
                <p class="text-[11px] text-slate-400 leading-snug">Usuario: <b class="text-white">${escapeHtmlText(st.user || '')}</b><br>Ya queda guardada: la puedes volver a ver en la tarjeta de la mesera (ojito).</p>
                <button type="button" class="w-full py-3 rounded-xl text-slate-950 font-black text-sm" style="background:linear-gradient(135deg,#f9695a,#fbbf24);">Listo, ya lo anoté</button>
            </div>`;
            ov.querySelector('button').onclick = () => ov.remove();
            document.body.appendChild(ov);
        }

        function renderAdminStaff() {
            const container = document.getElementById('staff-cards-list');
            container.innerHTML = '';
            const cnt = document.getElementById('staff-count');
            if (cnt) cnt.textContent = staff.length + (staff.length === 1 ? ' persona' : ' personas');
            if (!staff.length) { container.innerHTML = '<div class="stf-empty"><i class="fa-solid fa-user-plus text-2xl mb-2 block"></i>Aún no hay meseras registradas.<br>Agrega la primera con el formulario.</div>'; return; }

            staff.forEach(st => {
                const card = document.createElement('div');
                card.className = 'stf-card';
                const pw = getStaffPw(st.id);
                const hasPin = !!(st.pinHash && st.pinSalt);
                const initial = escapeHtmlText(((st.name || '?').trim().charAt(0) || '?').toUpperCase());
                const pwRow = pw
                    ? `<b class="stf-val stf-pw" id="stf-pw-${st.id}" data-shown="0">••••••</b>
                       <button type="button" onclick="toggleStaffPwView(${st.id})" class="stf-mini" title="Ver / ocultar"><i class="fa-solid fa-eye" id="stf-eye-${st.id}"></i></button>
                       <button type="button" onclick="copyStaffValue(${st.id},'pw')" class="stf-mini" title="Copiar contraseña"><i class="fa-regular fa-copy"></i></button>`
                    : `<span class="stf-val stf-pw off">${hasPin ? 'No visible aquí · pulsa “Nueva contraseña”' : '⚠️ Sin contraseña'}</span>`;

                card.innerHTML = `
                    <div class="stf-top">
                        <img src="${st.photo ? escAttr(st.photo) : defaultStaffAvatarUri(st.role)}" alt="" class="stf-av" style="object-fit:cover;padding:0;background:#0b1220;border:2px solid rgba(251,191,36,.6)">
                        <div class="min-w-0">
                            <div class="stf-name">${escapeHtmlText(st.name)}</div>
                            <span class="stf-role">${escapeHtmlText(st.role || 'Mesera')}</span>
                        </div>
                    </div>
                    <div class="stf-rows">
                        <div class="stf-row">
                            <span class="stf-lbl"><i class="fa-solid fa-user"></i> Usuario</span>
                            <b class="stf-val">${escapeHtmlText(st.user || '—')}</b>
                            ${st.user ? `<button type="button" onclick="copyStaffValue(${st.id},'user')" class="stf-mini" title="Copiar usuario"><i class="fa-regular fa-copy"></i></button>` : ''}
                        </div>
                        <div class="stf-row">
                            <span class="stf-lbl"><i class="fa-solid fa-lock"></i> Contraseña</span>
                            ${pwRow}
                        </div>
                    </div>
                    <div class="stf-actions">
                        <button type="button" onclick="editStaffAdmin(${st.id})" class="stf-btn amber"><i class="fa-solid fa-pen-to-square"></i> Editar</button>
                        <button type="button" onclick="resetStaffPin(${st.id})" class="stf-btn" title="Genera una contraseña nueva si la olvidó"><i class="fa-solid fa-key"></i> Nueva contraseña</button>
                        <button type="button" onclick="deleteStaffAdmin(${st.id})" class="stf-btn red" title="Eliminar"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                `;
                container.appendChild(card);
            });
        }

        // --- GESTIÓN DE MENÚ, FOTOS Y DISPONIBILIDAD ---
        function handleProductFileUpload(e) {
            const file = e.target.files[0];
            if (!file) return;
            if (!/^image\//.test(file.type)) { showToast('Elige un archivo de imagen', 'warning'); return; }
            // Se guarda la foto COMPLETA (sin recortar), solo se reduce de tamaño y se comprime
            // para que pese poco. Así se ve entera en la web de pedidos, mesera, cocina, admin y PDF.
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                const MAXS = 480;
                const k = Math.min(1, MAXS / Math.max(img.width, img.height));
                const w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
                const c = document.createElement('canvas');
                c.width = w; c.height = h;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, w, h);
                ctx.drawImage(img, 0, 0, w, h);
                URL.revokeObjectURL(url);
                uploadedBase64Photo = c.toDataURL('image/jpeg', 0.68);
                document.getElementById('catalog-image-url').value = '';
                updateCatalogImagePreview(uploadedBase64Photo);
                showToast('Foto cargada y ajustada', 'success');
            };
            img.onerror = () => { URL.revokeObjectURL(url); showToast('No se pudo leer la imagen. Prueba con otra foto (JPG o PNG)', 'error'); };
            img.src = url;
            try { e.target.value = ''; } catch (err) {}
        }

        function removeCatalogPhoto() {
            uploadedBase64Photo = '';
            const u = document.getElementById('catalog-image-url'); if (u) u.value = '';
            updateCatalogImagePreview('');
        }

        function updateCatalogImagePreview(url) {
            const img = document.getElementById('catalog-img-preview');
            const placeholder = document.getElementById('catalog-img-placeholder');

            const rm = document.getElementById('catalog-img-remove');
            if (url) {
                img.onerror = () => { img.classList.add('hidden'); placeholder.classList.remove('hidden'); };
                img.src = url;
                img.classList.remove('hidden');
                placeholder.classList.add('hidden');
                if (rm) rm.classList.remove('hidden');
            } else {
                img.removeAttribute('src');
                img.classList.add('hidden');
                placeholder.classList.remove('hidden');
                if (rm) rm.classList.add('hidden');
            }
        }

        // Código interno automático y único (el admin ya no lo captura)
        function generateProductSku() {
            let sku;
            do {
                sku = 'PROD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
            } while (catalog.some(p => p.sku === sku));
            return sku;
        }

        function saveCatalogAdmin(e) {
            e.preventDefault();
            const id = document.getElementById('catalog-id').value;
            const name = document.getElementById('catalog-name').value.trim();
            const price = parseFloat(document.getElementById('catalog-price').value) || 0;
            const category = document.getElementById('catalog-category').value;
            const available = document.getElementById('catalog-available').value === 'true';
            const urlInput = document.getElementById('catalog-image-url').value.trim();

            const desc = document.getElementById('catalog-desc').value.trim();
            const tag = (document.getElementById('catalog-tag') || {}).value || '';
            const image = uploadedBase64Photo || urlInput || menuIcon(category);

            if (id) {
                const prod = catalog.find(p => p.id == id);
                if (prod) {
                    prod.name = name;
                    if (!prod.sku) prod.sku = generateProductSku();
                    prod.price = price;
                    prod.category = category;
                    prod.available = available;
                    prod.desc = desc;
                    prod.tag = tag;
                    prod.image = image;
                }
                if (prod && window.Nomina) Nomina.guardarStock(prod.sku);
                showToast(`Platillo ${name} actualizado`, 'success');
            } else {
                catalog.unshift({
                    id: Date.now(),
                    sku: generateProductSku(),
                    name,
                    category,
                    price,
                    available,
                    desc,
                    tag,
                    image
                });
                if (window.Nomina) Nomina.guardarStock(catalog[0].sku);
                showToast(`¡Platillo ${name} registrado!`, 'success');
            }

            saveData();
            renderAdminCatalog();
            renderWaitressOrderPanel();
            if (currentRole === 'customer') renderCustomerView();
            resetCatalogForm();
        }

        function toggleCatalogAvailability(id) {
            const prod = catalog.find(p => p.id == id);
            if (!prod) return;

            prod.available = !isItemAvailable(prod);
            saveData();
            renderAdminCatalog();
            renderWaitressOrderPanel();
            if (currentRole === 'customer') renderCustomerView();
            showToast(
                prod.available
                    ? `"${prod.name}" marcado como DISPONIBLE`
                    : `"${prod.name}" marcado como AGOTADO`,
                prod.available ? 'success' : 'warning'
            );
        }

        function markAllCatalogAvailable() {
            catalog.forEach(p => { p.available = true; });
            saveData();
            renderAdminCatalog();
            renderWaitressOrderPanel();
            if (currentRole === 'customer') renderCustomerView();
            showToast('Todos los platillos marcados como Disponibles', 'success');
        }

        function editCatalogAdmin(id) {
            const prod = catalog.find(p => p.id == id);
            if (!prod) return;

            document.getElementById('catalog-id').value = prod.id;
            document.getElementById('catalog-name').value = prod.name;
            document.getElementById('catalog-price').value = prod.price;
            document.getElementById('catalog-category').value = prod.category;
            document.getElementById('catalog-desc').value = prod.desc || '';
            { const _t = document.getElementById('catalog-tag'); if (_t) _t.value = prod.tag || ''; }
            document.getElementById('catalog-available').value = isItemAvailable(prod) ? 'true' : 'false';
            document.getElementById('catalog-image-url').value = prod.image.startsWith('data:') ? '' : prod.image;

            uploadedBase64Photo = prod.image;
            updateCatalogImagePreview(prod.image);
            if (window.Nomina) Nomina.cargarStock(prod.sku);
            const form = document.getElementById('catalog-form');
            if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
            showToast(`Editando "${prod.name}": cambia lo que necesites y presiona Guardar`, 'info');
        }

        function deleteCatalogAdmin(id) {
            const prod = catalog.find(p => p.id == id);
            if (prod && confirm(`¿Eliminar ${prod.name} del menú?`)) {
                catalog = catalog.filter(p => p.id != id);
                saveData();
                renderAdminCatalog();
                renderWaitressOrderPanel();
                if (currentRole === 'customer') renderCustomerView();
                showToast('Platillo eliminado', 'info');
            }
        }

        function resetCatalogForm() {
            document.getElementById('catalog-form').reset();
            document.getElementById('catalog-id').value = '';
            document.getElementById('catalog-available').value = 'true';
            uploadedBase64Photo = '';
            updateCatalogImagePreview('');
            if (window.Nomina) Nomina.cargarStock('');
        }

        function resetDefaultMenuCatalog() {
            catalog = JSON.parse(JSON.stringify(INITIAL_CATALOG));
            saveData();
            renderAdminCatalog();
            renderWaitressOrderPanel();
            if (currentRole === 'customer') renderCustomerView();
            showToast('Menú base restablecido', 'info');
        }

        // Categoría elegida en los botones del catálogo ('' = todo)
        var adminCatFilter = '';
        function setAdminCatFilter(key) {
            adminCatFilter = key;
            const search = document.getElementById('catalog-search');
            if (search) search.value = '';
            renderAdminCatalog();
            const scroller = document.getElementById('catalog-table-body').closest('.overflow-x-auto');
            if (scroller) scroller.scrollTop = 0;
        }
        function adminCatKey(p) { return MENU_CATEGORIES.some(c => c.key === p.category) ? p.category : ''; }
        function renderAdminCatChips(searching) {
            const cards = document.getElementById('catalog-cards-mobile');
            if (!cards) return;
            let box = document.getElementById('catalog-cat-chips');
            if (!box) {
                box = document.createElement('div');
                box.id = 'catalog-cat-chips';
                box.className = 'flex flex-wrap gap-1.5 px-4 py-2.5 border-b border-slate-800';
                cards.parentNode.insertBefore(box, cards);
            }
            const used = MENU_CATEGORIES.filter(c => catalog.some(p => p.category === c.key));
            if (adminCatFilter && !used.some(c => c.key === adminCatFilter)) adminCatFilter = '';
            const active = searching ? '' : adminCatFilter;
            box.innerHTML = [{ key: '', label: 'Todo', emoji: '📋' }].concat(used).map(c =>
                `<button type="button" onclick="setAdminCatFilter('${c.key}')" class="px-2.5 py-1.5 rounded-full text-[11px] font-bold border ${active === c.key ? 'bg-orange-600 border-orange-600 text-white' : 'bg-slate-950 border-slate-700 text-slate-300'}">${c.emoji} ${c.label}</button>`).join('');
        }

        function renderAdminCatalog() {
            const tbody = document.getElementById('catalog-table-body');
            document.getElementById('catalog-count').textContent = catalog.length;
            tbody.innerHTML = '';
            const cards = document.getElementById('catalog-cards-mobile');
            if (cards) cards.innerHTML = '';

            const q = ((document.getElementById('catalog-search') || {}).value || '').trim().toLowerCase();
            const _sortedCat = catalogByNumber();
            renderAdminCatChips(!!q);
            // Al buscar se revisa todo el menú; sin búsqueda se respeta la categoría elegida
            const shown = q ? _sortedCat.filter(p => (p.name + ' ' + menuCategoryLabel(p.category) + ' ' + (p.desc || '')).toLowerCase().includes(q) || String(dishNum(p)) === q)
                : _sortedCat.filter(p => !adminCatFilter || p.category === adminCatFilter);
            let lastCat = null;
            if (q && shown.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="p-6 text-center text-slate-500">No se encontró ningún platillo con ese nombre.</td></tr>';
                if (cards) cards.innerHTML = '<p class="p-6 text-center text-slate-500 text-xs">No se encontró ningún platillo con ese nombre.</p>';
                return;
            }

            shown.forEach(prod => {
                const available = isItemAvailable(prod);
                const catKey = adminCatKey(prod);
                if (catKey !== lastCat) {
                    lastCat = catKey;
                    const cat = MENU_CATEGORIES.find(c => c.key === catKey) || { label: 'Otros', emoji: '🍽️' };
                    const title = `${cat.emoji} ${cat.label} (${shown.filter(p => adminCatKey(p) === catKey).length})`;
                    const head = document.createElement('tr');
                    head.innerHTML = `<td colspan="5" class="px-3 py-2.5 bg-slate-800 text-amber-400 text-[13px] font-black uppercase tracking-wide">${title}</td>`;
                    tbody.appendChild(head);
                    if (cards) {
                        const h = document.createElement('div');
                        h.className = 'px-3 py-2 rounded-xl bg-slate-800 text-amber-400 text-[13px] font-black uppercase tracking-wide';
                        h.textContent = title;
                        cards.appendChild(h);
                    }
                }
                const tr = document.createElement('tr');
                tr.className = "hover:bg-slate-800/40 transition-colors";
                tr.innerHTML = `
                    <td class="p-3 hidden sm:table-cell">
                        <img src="${prod.image}" class="w-14 rounded-lg dish-fit dish-thumb ${available ? '' : 'grayscale opacity-60'}" onerror="this.onerror=null;this.src=menuIcon('${prod.category}')">
                    </td>
                    <td class="p-3">
                        <div class="font-bold text-white">${dishBadge(dishNum(prod))}${prod.name}</div>
                        <div class="text-[10px] text-slate-400">${menuCategoryLabel(prod.category)}</div>
                        <div class="text-[10px] ${prod.desc ? 'text-slate-500' : 'text-amber-500/70 italic'} mt-0.5 max-w-[260px] line-clamp-2">${prod.desc ? escapeHtmlText(prod.desc) : 'Sin descripción · toca ✏️ para agregarla'}</div>
                    </td>
                    <td class="p-3 font-black text-emerald-400">$${prod.price.toFixed(2)}</td>
                    <td class="p-3 text-center">
                        <button onclick="toggleCatalogAvailability(${prod.id})" class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all border ${available
                            ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
                            : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border-rose-500/40'
                        }" title="Cambiar disponibilidad en un clic">
                            ${available ? '🟢 Disponible' : '🔴 Agotado'}
                        </button>
                    </td>
                    <td class="p-2 text-center whitespace-nowrap sticky right-0 bg-slate-900 shadow-[-6px_0_8px_-4px_rgba(0,0,0,0.5)]">
                        <button onclick="editCatalogAdmin(${prod.id})" class="w-9 h-9 rounded-lg bg-slate-800 text-amber-400 hover:text-amber-300 text-sm" title="Modificar">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button onclick="deleteCatalogAdmin(${prod.id})" class="w-9 h-9 rounded-lg bg-slate-800 text-rose-400 hover:text-rose-300 text-sm ml-1" title="Quitar del menú">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);

                if (cards) {
                    const cd = document.createElement('div');
                    cd.className = 'flex gap-3 bg-slate-950/60 border border-slate-800 rounded-2xl p-2.5';
                    cd.innerHTML = `
                        <img src="${escapeHtmlText(prod.image || menuIcon(prod.category))}" alt="" loading="lazy" class="rounded-xl shrink-0 ${available ? '' : 'grayscale opacity-60'}" style="width:104px;height:84px;object-fit:cover;background:#0b1220" onerror="this.onerror=null;this.src=menuIcon('${escapeHtmlText(prod.category)}')">
                        <div class="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                            <div class="min-w-0">
                                <div class="font-bold text-white text-[13px] leading-tight">${dishBadge(dishNum(prod))}${escapeHtmlText(prod.name)}</div>
                                <div class="text-[10px] text-slate-400 mt-0.5">${menuCategoryLabel(prod.category)}</div>
                                <div class="font-black text-emerald-400 text-sm mt-0.5">$${prod.price.toFixed(2)}</div>
                            </div>
                            <div class="flex items-center gap-1.5">
                                <button onclick="toggleCatalogAvailability(${prod.id})" class="flex-1 px-2 py-2 rounded-lg text-[10px] font-extrabold border ${available ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40'}">${available ? '🟢 Disponible' : '🔴 Agotado'}</button>
                                <button onclick="editCatalogAdmin(${prod.id})" class="w-9 h-9 rounded-lg bg-slate-800 text-amber-400 text-sm" title="Modificar"><i class="fa-solid fa-pen-to-square"></i></button>
                                <button onclick="deleteCatalogAdmin(${prod.id})" class="w-9 h-9 rounded-lg bg-slate-800 text-rose-400 text-sm" title="Quitar del menú"><i class="fa-solid fa-trash-can"></i></button>
                            </div>
                        </div>`;
                    cards.appendChild(cd);
                }
            });
        }

        // --- VISTA PREVIA Y PDF MENÚ QR (UNA MESA O TODAS) ---
        function populatePrintDropdown() {
            const select = document.getElementById('print-selected-table-select');
            if (!select) return;
            const prevVal = select.value;
            select.innerHTML = '';
            tables.forEach(t => {
                select.innerHTML += `<option value="${t.id}">${t.name} (${t.code})</option>`;
            });
            if (prevVal && tables.some(t => String(t.id) === String(prevVal))) {
                select.value = prevVal;
            }
        }

        function renderPrintableMenu() { renderPrintableSheet(); }

        // Arma las hojas (tamaño carta) del menú + las hojas de QR. Devuelve el HTML interno de cada hoja.
        function buildPrintPages() {
            const restName = escapeHtmlText((storeConfig.businessName || ('' + NEG.nombre + '')).toUpperCase());
            let m = document.getElementById('pdf-measure');
            if (!m) {
                m = document.createElement('div');
                m.id = 'pdf-measure';
                m.style.cssText = 'position:absolute;left:-99999px;top:0;width:736px;visibility:hidden;pointer-events:none';
                document.body.appendChild(m);
            }
            const meas = html => { m.innerHTML = html; return m.offsetHeight; };
            const CAP = 974; // alto útil de cada hoja (sin pie de página)
            const pages = [];
            let cur = [], curH = 0;
            const push = (h, hh) => { cur.push(h); curH += hh; };
            const newPage = () => { if (cur.length) pages.push(cur.join('')); cur = []; curH = 0; };

            const brand = document.getElementById('brand-logo');
            const headerHtml = `
                <div class="text-center border-b-2 border-orange-500 pb-4">
                    <img src="${brand ? brand.src : ''}" alt="" class="h-24 w-auto mx-auto mb-2">
                    <h2 class="text-2xl font-black text-slate-900 tracking-tight uppercase">${restName}</h2>
                    <p class="text-xs text-slate-600 font-semibold mt-1">Nuestro Menú · “${NEG.lema}”</p>
                    <p class="text-[11px] text-slate-500 mt-0.5">Pedidos y reservaciones: ${NEG.telefono} · ${NEG.horario}</p>
                    <p class="text-[11px] text-slate-500 mt-0.5">Aceptamos transferencia y efectivo</p>
                </div>`;
            push(headerHtml, meas(headerHtml));

            const headBlock = (label, cont) => `<div style="padding-top:18px"><h3 class="text-sm font-black text-orange-600 uppercase tracking-widest border-b border-slate-300 pb-1">${label}${cont ? ' <span style="font-size:10px;font-weight:700;color:#94a3b8;text-transform:none;letter-spacing:0">(continúa)</span>' : ''}</h3></div>`;
            const card = prod => `
                <div class="flex items-center gap-3 border border-slate-200 rounded-xl p-2 bg-white">
                    <img src="${escapeHtmlText(prod.image || menuIcon(prod.category))}" crossorigin="anonymous" class="rounded-lg shrink-0" style="width:108px;height:72px;object-fit:cover;background:#f1f5f9;" onerror="this.onerror=null;this.src=menuIcon('${prod.category}')">
                    <div class="min-w-0 flex-1">
                        <h4 class="font-extrabold text-slate-900 text-xs leading-tight">${dishBadgePrint(dishNum(prod))}${escapeHtmlText(prod.name)}</h4>
                        ${prod.desc ? `<p class="text-[10px] text-slate-500 leading-tight mt-0.5">${escapeHtmlText(prod.desc)}</p>` : ''}
                        <p class="text-sm font-black text-orange-600 mt-1">$${Number(prod.price).toFixed(2)}</p>
                    </div>
                </div>`;
            const rowBlock = row => `<div style="padding-top:10px"><div class="grid grid-cols-2 gap-3">${row.map(card).join('')}</div></div>`;

            let any = false;
            MENU_CATEGORIES.forEach(cat => {
                const items = catalog.filter(p => p.category === cat.key);
                if (!items.length) return;
                any = true;
                for (let i = 0; i < items.length; i += 2) {
                    const rowHtml = rowBlock(items.slice(i, i + 2));
                    const rh = meas(rowHtml);
                    if (i === 0) {
                        const head = headBlock(cat.label, false), hh = meas(head);
                        if (curH + hh + rh > CAP) newPage();
                        push(head, hh); push(rowHtml, rh);
                    } else {
                        if (curH + rh > CAP) {
                            newPage();
                            const head = headBlock(cat.label, true);
                            push(head, meas(head));
                        }
                        push(rowHtml, rh);
                    }
                }
            });
            if (!any) push('<p class="text-center text-slate-400 text-xs py-6">Aún no hay platillos en el menú</p>', 40);
            newPage();
            const menuPages = pages.length;

            // Hojas de QR de mesa (una por mesa)
            const selectedId = parseInt(document.getElementById('print-selected-table-select')?.value) || tables[0]?.id;
            const tablesToRender = printAllTablesMode
                ? tables
                : [tables.find(t => t.id === selectedId) || tables[0]].filter(Boolean);
            tablesToRender.forEach(table => {
                pages.push(`
                    <div style="height:${CAP}px;display:flex;align-items:center;justify-content:center">
                    <div class="border-4 border-slate-900 rounded-3xl p-8 bg-gradient-to-b from-amber-50/50 to-orange-50/30 text-center space-y-6 relative overflow-hidden" style="width:100%">
                        <div class="max-w-md mx-auto space-y-3">
                            <img src="${brand ? brand.src : ''}" alt="" class="h-24 w-auto mx-auto">
                            <p class="text-xs font-extrabold text-slate-500 uppercase tracking-widest print-table-brand-label">${restName}</p>
                            <h2 class="text-3xl font-black text-slate-900 tracking-tight">QR DE MESA Y CONSULTA DE CUENTA</h2>
                            <p class="text-sm font-semibold text-orange-600 uppercase tracking-wider">${escapeHtmlText(table.name.toUpperCase())} (${escapeHtmlText(table.code)})</p>
                            <p class="text-slate-600 text-xs leading-relaxed">Escanea para ver lo que pediste, el total en vivo, llamar a la mesera y pagar la cuenta.</p>
                        </div>
                        <div class="py-4 flex flex-col items-center justify-center">
                            <div class="p-5 bg-white rounded-3xl shadow-2xl border-2 border-orange-200 inline-block" data-qr="${escapeHtmlText(buildTableCustomerUrl(table.code))}"></div>
                            <p class="text-[11px] font-mono font-bold text-slate-500 mt-3 break-all max-w-md">${escapeHtmlText(table.code)}</p>
                        </div>
                        <div class="pt-4 border-t border-slate-200 flex flex-wrap justify-between items-center gap-2 text-xs text-slate-500 max-w-lg mx-auto">
                            ${getWifiFooterHtml()}
                        </div>
                    </div>
                    </div>`);
            });
            return { pages, menuPages, qrPages: pages.length - menuPages };
        }

        function wrapPdfPage(content, n, total) {
            return `<div class="pdf-page">${content}<div class="pdf-page-foot">Hoja ${n} de ${total}</div></div>`;
        }

        function fillPdfQrs(root) {
            if (typeof QRCode === 'undefined') return;
            root.querySelectorAll('[data-qr]').forEach(el => {
                el.innerHTML = '';
                new QRCode(el, { text: el.getAttribute('data-qr'), width: 170, height: 170, colorDark: '#c92a22', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.H });
            });
        }

        // Ajusta el tamaño de las hojas de la vista previa al ancho disponible
        function fitPdfPages() {
            const grid = document.getElementById('pdf-pages-grid');
            if (!grid) return;
            const slot = grid.querySelector('.pdf-slot');
            if (!slot || !slot.clientWidth) return;
            const sc = slot.clientWidth / 816;
            grid.querySelectorAll('.pdf-slot-inner').forEach(el => { el.style.transform = `scale(${sc})`; });
        }

        function renderPrintableSheet() {
            const grid = document.getElementById('pdf-pages-grid');
            if (!grid) return;
            const data = buildPrintPages();
            const total = data.pages.length;
            grid.innerHTML = data.pages.map((c, i) => `<div class="pdf-slot"><div class="pdf-slot-inner">${wrapPdfPage(c, i + 1, total)}</div></div>`).join('');
            fillPdfQrs(grid);
            const sum = document.getElementById('pdf-pages-summary');
            if (sum) sum.innerHTML = `<span class="font-black text-white text-sm"><i class="fa-solid fa-file-lines text-orange-400 mr-1.5"></i>${total} ${total === 1 ? 'hoja' : 'hojas'} tamaño carta</span><span class="text-slate-400">${data.menuPages} de menú · ${data.qrPages} de QR de mesa</span>`;
            fitPdfPages();
            if (!window.__pdfFitBound) {
                window.__pdfFitBound = true;
                if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => fitPdfPages()).observe(grid);
                window.addEventListener('resize', fitPdfPages);
                if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { try { renderPrintableSheet(); } catch (e) {} });
            }
        }

        // --- CORTE DE CAJA Y REPORTES ---
        var corteRange = 'today';
        function dayKeyOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
        function dayKeyAgo(n) { const d = new Date(); d.setDate(d.getDate() - n); return dayKeyOf(d); }
        function saleDayKey(s) { return s && s.closedAt ? dayKeyOf(new Date(s.closedAt)) : localDayKey(); }
        function corteDayPicked() { const i = document.getElementById('corte-date'); return (i && i.value) || localDayKey(); }
        function corteWeekStart() { const d = new Date(); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow); return dayKeyOf(d); } // lunes de esta semana
        function corteMonthStart() { const d = new Date(); d.setDate(1); return dayKeyOf(d); }
        function corteYearStart() { const d = new Date(); d.setMonth(0, 1); return dayKeyOf(d); }
        function corteBase() {
            if (corteRange === 'all') return salesHistory;
            if (corteRange === 'week') { const from = corteWeekStart(); return salesHistory.filter(s => saleDayKey(s) >= from); }
            if (corteRange === 'month') { const from = corteMonthStart(); return salesHistory.filter(s => saleDayKey(s) >= from); }
            if (corteRange === 'year') { const from = corteYearStart(); return salesHistory.filter(s => saleDayKey(s) >= from); }
            if (corteRange === 'lastweek') { const to = corteWeekStart(); const f = new Date(to + 'T12:00:00'); f.setDate(f.getDate() - 7); const from = dayKeyOf(f); return salesHistory.filter(s => { const k = saleDayKey(s); return k >= from && k < to; }); }
            if (corteRange === 'lastmonth') { const to = corteMonthStart(); const f = new Date(to + 'T12:00:00'); f.setMonth(f.getMonth() - 1); const from = dayKeyOf(f); return salesHistory.filter(s => { const k = saleDayKey(s); return k >= from && k < to; }); }
            if (corteRange === 'range') { const r = corteCustomRange(); return salesHistory.filter(s => { const k = saleDayKey(s); return k >= r.from && k <= r.to; }); }
            const day = corteRange === 'today' ? localDayKey() : corteRange === 'yesterday' ? dayKeyAgo(1) : corteDayPicked();
            return salesHistory.filter(s => saleDayKey(s) === day);
        }
        function corteCustomRange() {
            const f = document.getElementById('corte-from'), t = document.getElementById('corte-to');
            let from = (f && f.value) || '', to = (t && t.value) || '';
            if (!from && !to) { from = dayKeyAgo(6); to = localDayKey(); }
            if (!from) from = to; if (!to) to = from;
            if (from > to) { const x = from; from = to; to = x; }
            return { from, to };
        }
        function onCorteRangeInput() { corteRange = 'range'; renderAdminReports(); }
        function setCorteRange(r) {
            corteRange = r;
            if (r === 'range') { const f = document.getElementById('corte-from'), t = document.getElementById('corte-to'); if (f && !f.value) f.value = dayKeyAgo(6); if (t && !t.value) t.value = localDayKey(); }
            const i = document.getElementById('corte-date');
            if (i) { if (r === 'today') i.value = localDayKey(); else if (r === 'yesterday') i.value = dayKeyAgo(1); }
            renderAdminReports();
        }
        function onCorteDateInput() { corteRange = 'day'; renderAdminReports(); }
        function openCortePicker() { const i = document.getElementById('corte-date'); if (!i) return; try { if (i.showPicker) { i.showPicker(); return; } } catch (e) {} i.focus(); }
        // ---- Cuadre de efectivo (se guarda por día en storeConfig.cashCount) ----
        var _ccTimer = null, _ccCash = { mesa: 0, web: 0 };
        function cashDayKey() { return corteRange === 'today' ? localDayKey() : corteRange === 'yesterday' ? dayKeyAgo(1) : corteRange === 'day' ? corteDayPicked() : ''; }
        function ccNum(v) { const x = parseFloat(v); return isFinite(x) ? x : 0; }
        function ccGet(day) { return ((storeConfig.cashCount || {})[day]) || {}; }
        function onCashCountInput() {
            const day = cashDayKey(); if (!day) return;
            if (!storeConfig.cashCount) storeConfig.cashCount = {};
            const g = id => { const e = document.getElementById(id); return e ? e.value : ''; };
            storeConfig.cashCount[day] = Object.assign({}, ccGet(day), { float: g('cc-float'), counted: g('cc-counted'), floatAuto: false });
            if (String(g('cc-float')).trim() !== '') storeConfig.lastFloat = g('cc-float');
            const fh = document.getElementById('cc-float-hint'); if (fh) fh.classList.add('hidden');
            renderCuadreTotals();
            clearTimeout(_ccTimer); _ccTimer = setTimeout(() => { try { saveData(); } catch (e) {} }, 800);
        }
        // ---- Retiros y gastos de caja con concepto ----
        function ccExpensesOf(day) {
            const cc = ccGet(day);
            if (Array.isArray(cc.expenses)) return cc.expenses;
            const old = ccNum(cc.out);
            return old > 0 ? [{ c: 'Retiros anteriores (sin detalle)', a: old, at: '' }] : [];
        }
        function ccSaveExpenses(day, ex) {
            if (!storeConfig.cashCount) storeConfig.cashCount = {};
            const total = Math.round(ex.reduce((t, e) => t + ccNum(e.a), 0) * 100) / 100;
            storeConfig.cashCount[day] = Object.assign({}, ccGet(day), { expenses: ex, out: total ? String(total) : '' });
            renderCcExpenses(); renderCuadreTotals();
            clearTimeout(_ccTimer); _ccTimer = setTimeout(() => { try { saveData(); } catch (e) {} }, 400);
        }
        function addCcExpense() {
            const day = cashDayKey(); if (!day) return;
            const ce = document.getElementById('cc-exp-concept'), ae = document.getElementById('cc-exp-amount');
            const c = ((ce && ce.value) || '').trim(), a = Math.round(ccNum(ae && ae.value) * 100) / 100;
            if (!c) { showToast('Escribe en qué se gastó (ej. hielo)', 'warning'); if (ce) ce.focus(); return; }
            if (!(a > 0)) { showToast('Anota el monto del gasto', 'warning'); if (ae) ae.focus(); return; }
            const ex = ccExpensesOf(day).slice(); ex.push({ c: c.slice(0, 40), a: a, at: new Date().toISOString() });
            ccSaveExpenses(day, ex);
            if (ce) { ce.value = ''; ce.focus(); } if (ae) ae.value = '';
        }
        function delCcExpense(i) {
            const day = cashDayKey(); if (!day) return;
            const ex = ccExpensesOf(day).slice(); ex.splice(i, 1); ccSaveExpenses(day, ex);
        }
        function renderCcExpenses() {
            const box = document.getElementById('cc-exp-list'); if (!box) return;
            const day = cashDayKey(); if (!day) { box.innerHTML = ''; return; }
            const ex = ccExpensesOf(day);
            box.innerHTML = ex.length ? ex.map((e, i) => `<div class="flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 border border-slate-800 px-2.5 py-1.5"><span class="truncate text-slate-200">${escapeHtmlText(e.c || 'Gasto')}</span><span class="flex items-center gap-2 shrink-0"><b class="text-rose-300">$${ccNum(e.a).toFixed(2)}</b><button type="button" onclick="delCcExpense(${i})" class="text-slate-500 hover:text-rose-400 px-1" aria-label="Quitar"><i class="fa-solid fa-xmark"></i></button></span></div>`).join('') : '<p class="text-[11px] text-slate-500">Sin retiros ni gastos.</p>';
        }
        function renderCuadre(cashMesa, cashWeb) {
            _ccCash = { mesa: cashMesa, web: cashWeb };
            const day = cashDayKey();
            const dis = document.getElementById('cc-disabled'), body = document.getElementById('cc-body'), dl = document.getElementById('cc-day');
            if (!dis || !body) return;
            if (!day) { dis.classList.remove('hidden'); body.classList.add('hidden'); if (dl) dl.textContent = ''; return; }
            dis.classList.add('hidden'); body.classList.remove('hidden');
            if (dl) dl.textContent = new Date(day + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
            if (day === localDayKey() && ccGet(day).float === undefined && String(storeConfig.lastFloat || '').trim() !== '') {
                if (!storeConfig.cashCount) storeConfig.cashCount = {};
                storeConfig.cashCount[day] = Object.assign({}, ccGet(day), { float: storeConfig.lastFloat, floatAuto: true });
                clearTimeout(_ccTimer); _ccTimer = setTimeout(() => { try { saveData(); } catch (e) {} }, 800);
            }
            const cc = ccGet(day);
            { const fh = document.getElementById('cc-float-hint'); if (fh) fh.classList.toggle('hidden', !cc.floatAuto); }
            [['cc-float', 'float'], ['cc-counted', 'counted']].forEach(([id, k]) => { const e = document.getElementById(id); if (e && document.activeElement !== e) e.value = cc[k] !== undefined ? cc[k] : ''; });
            renderCcExpenses();
            renderCuadreTotals();
        }
        function renderCuadreTotals() {
            const day = cashDayKey(); if (!day) return;
            const cc = ccGet(day);
            const money = n => '$' + (Number(n) || 0).toFixed(2);
            const setT = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
            const fl = ccNum(cc.float), out = ccNum(cc.out);
            const expected = fl + _ccCash.mesa + _ccCash.web - out;
            setT('cc-r-float', money(fl)); setT('cc-r-mesa', money(_ccCash.mesa)); setT('cc-r-web', money(_ccCash.web)); setT('cc-r-out', money(out)); setT('cc-r-expected', money(expected));
            const has = String(cc.counted === undefined ? '' : cc.counted).trim() !== '';
            setT('cc-r-counted', has ? money(ccNum(cc.counted)) : '—');
            const res = document.getElementById('cc-result'); if (!res) return;
            if (!has) { res.innerHTML = '<p class="text-[11px] text-slate-500">Escribe el efectivo que contaste para ver si la caja cuadra.</p>'; return; }
            const diff = ccNum(cc.counted) - expected;
            if (Math.abs(diff) < 0.005) res.innerHTML = '<div class="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2.5 text-sm font-black text-emerald-300">✅ Caja cuadrada · no sobra ni falta nada</div>';
            else if (diff > 0) res.innerHTML = `<div class="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2.5 text-sm font-black text-amber-300">⚠️ Sobran ${money(diff)}</div>`;
            else res.innerHTML = `<div class="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2.5 text-sm font-black text-rose-300">❌ Faltan ${money(-diff)}</div>`;
        }
        var corteFilter = 'all';
        var corteSearch = '';
        // Una venta es "web" si viene de un pedido para llevar (folio LL-...); el resto son ventas de mesa atendidas por una mesera
        function saleIsWeb(s) { return String((s && s.id) || '').indexOf('LL-') === 0 || (s && s.waiter) === 'Para llevar'; }
        function saleWebName(s) { return String(s.tableName || '').replace(/^Para llevar\s*·\s*/, '').trim(); }
        function setCorteFilter(f) { corteFilter = f; renderAdminReports(); }
        // ---- Búsqueda en el historial (folio, mesa, mesera, cobro, teléfono) ----
        var _ssTimer = null;
        function onSalesSearch(v) { corteSearch = String(v || ''); clearTimeout(_ssTimer); _ssTimer = setTimeout(renderAdminReports, 150); }
        function salesSearchFilter(arr) {
            const q = String(corteSearch || '').trim().toLowerCase();
            if (!q) return arr;
            const shortNum = /^#?\d{1,3}$/.test(q) ? String(parseInt(q.replace('#', ''), 10)) : '';
            return arr.filter(s => {
                const fn = s.folioNum ? String(((Number(s.folioNum) || 1) - 1) % 999 + 1) : '';
                if (shortNum) return fn === shortNum || String(s.tableName || '').toLowerCase().indexOf(q.replace('#', '')) >= 0;
                const lbl = s.folioNum ? kitchenNumLabel(s.folioNum) : '';
                return [s.id, lbl, s.tableName, s.waiter, s.method, s.phone].join(' ').toLowerCase().indexOf(q) >= 0;
            });
        }
        function renderExecDash() {
            const box = document.getElementById('exec-dash'); if (!box) return;
            const money = n => '$' + (Number(n) || 0).toLocaleString('es-MX', { maximumFractionDigits: 0 });
            const SH = corteBase();
            const total = SH.reduce((a, s) => a + (Number(s.total) || 0), 0);
            const cnt = SH.length;
            const avg = cnt ? total / cnt : 0;
            const people = SH.reduce((a, s) => a + (Number(s.guests) || 0), 0);
            // Comparativo contra el mismo día de la semana pasada (solo cuando se mira un día)
            const multi = ['week', 'month', 'year', 'all', 'lastweek', 'lastmonth', 'range'].indexOf(corteRange) >= 0;
            let cmp = '<em>Periodo seleccionado</em>', cmpCls = '';
            if (!multi) {
                const ref = corteRange === 'today' ? localDayKey() : corteRange === 'yesterday' ? dayKeyAgo(1) : corteDayPicked();
                const p = ref.split('-').map(Number); const d = new Date(p[0], p[1] - 1, p[2]); d.setDate(d.getDate() - 7);
                const prevKey = dayKeyOf(d);
                const prev = salesHistory.filter(s => saleDayKey(s) === prevKey).reduce((a, s) => a + (Number(s.total) || 0), 0);
                if (prev > 0) { const pc = (total - prev) / prev * 100; cmpCls = pc >= 0 ? 'xd-up' : 'xd-down'; cmp = `<em class="${cmpCls}">${pc >= 0 ? '▲' : '▼'} ${Math.abs(pc).toFixed(0)}% vs mismo día sem. pasada (${money(prev)})</em>`; }
                else cmp = '<em>Sin venta el mismo día de la semana pasada</em>';
            }
            // Platillo estrella
            const dishes = {};
            SH.forEach(s => (s.items || []).forEach(i => { dishes[i.name] = (dishes[i.name] || 0) + (Number(i.qty) || 0); }));
            const star = Object.keys(dishes).sort((a, b) => dishes[b] - dishes[a])[0];
            // Horas pico
            const hrs = new Array(24).fill(0);
            SH.forEach(s => { if (s.closedAt) { const h = new Date(s.closedAt).getHours(); hrs[h] += Number(s.total) || 0; } });
            const used = hrs.map((v, h) => v > 0 ? h : -1).filter(h => h >= 0);
            let bars = '<p class="text-xs text-slate-500 py-6 text-center w-full">Aún no hay ventas para graficar.</p>', peakTxt = '—';
            if (used.length) {
                const lo = Math.min.apply(null, used), hi = Math.max.apply(null, used);
                const mx = Math.max.apply(null, hrs); const pk = hrs.indexOf(mx);
                peakTxt = String(pk).padStart(2, '0') + ':00 – ' + String((pk + 1) % 24).padStart(2, '0') + ':00';
                bars = '';
                for (let h = lo; h <= hi; h++) bars += `<div class="xd-bar${h === pk ? ' peak' : ''}" title="${String(h).padStart(2, '0')}:00 · ${money(hrs[h])}"><i style="height:${Math.max(3, Math.round(hrs[h] / mx * 100))}%"></i><span>${h}h</span></div>`;
            }
            box.innerHTML = `<div class="xd-wrap">
                <div class="xd-title"><i class="fa-solid fa-chart-line" style="color:#fbbf24"></i> Panel ejecutivo</div>
                <div class="xd-kpis">
                    <div class="xd-kpi"><small>Venta del periodo</small><strong>${money(total)}</strong>${cmp}</div>
                    <div class="xd-kpi"><small>Ticket promedio</small><strong>${money(avg)}</strong><em>${cnt} cuenta${cnt === 1 ? '' : 's'}${people ? ' · ' + people + ' personas' : ''}</em></div>
                    <div class="xd-kpi"><small>Platillo estrella</small><strong style="font-size:17px">${star ? escapeHtmlText(star) : '—'}</strong><em>${star ? dishes[star] + ' pzas vendidas' : 'Sin ventas'}</em></div>
                    <div class="xd-kpi"><small>Hora pico</small><strong style="font-size:19px">${peakTxt}</strong><em>Mayor venta del periodo</em></div>
                </div>
                <div class="mt-4"><small style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.07em;color:#94a3b8">Ventas por hora</small><div class="xd-bars">${bars}</div></div>
            </div>`;
        }
        // Lista de quién vendió más en el periodo elegido (cada mesera o mesero y los pedidos web)
        function sellerName(s) { return saleIsWeb(s) ? 'Pedidos web' : (s.waiter || 'Sin mesera'); }
        function sumSales(list) { return list.reduce((a, x) => a + (Number(x.total) || 0), 0); }
        function renderTopSellers() {
            const box = document.getElementById('top-sellers'); if (!box) return;
            const sales = corteBase(), by = {};
            sales.forEach(x => { (by[sellerName(x)] = by[sellerName(x)] || []).push(x); });
            const names = Object.keys(by).sort((a, b) => sumSales(by[b]) - sumSales(by[a]));
            box.innerHTML = names.map((n, i) => `<div class="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5"><span class="font-bold text-white truncate">${i === 0 ? '🥇' : (i + 1) + '.'} ${escapeHtmlText(n)}</span><span class="shrink-0 text-slate-400">${by[n].length} ${by[n].length === 1 ? 'cuenta' : 'cuentas'} · <b class="text-emerald-400 text-sm">$${sumSales(by[n]).toFixed(2)}</b></span></div>`).join('') || '<p class="text-slate-500">Aún no hay ventas en este periodo.</p>';
        }
        // ---- Excel por día con diseño (.xlsx armado aquí mismo, funciona sin librerías ni internet) ----
        function xlsxZip(files) {
            const enc = new TextEncoder(), parts = [], central = [];
            const crc = d => { let c = -1; for (let i = 0; i < d.length; i++) { c ^= d[i]; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return (c ^ -1) >>> 0; };
            const u = (n, size) => { const b = []; for (let i = 0; i < size; i++) b.push((n >>> (8 * i)) & 255); return b; };
            let offset = 0;
            files.forEach(([name, content]) => {
                const nm = enc.encode(name), data = typeof content === 'string' ? enc.encode(content) : content;
                const info = [].concat(u(20, 2), u(0x800, 2), u(0, 2), u(0, 2), u(33, 2), u(crc(data), 4), u(data.length, 4), u(data.length, 4), u(nm.length, 2), u(0, 2));
                parts.push(new Uint8Array([].concat(u(0x04034b50, 4), info)), nm, data);
                central.push(new Uint8Array([].concat(u(0x02014b50, 4), u(20, 2), info, u(0, 2), u(0, 2), u(0, 2), u(0, 4), u(offset, 4))), nm);
                offset += 30 + nm.length + data.length;
            });
            const size = central.reduce((a, x) => a + x.length, 0);
            const end = new Uint8Array([].concat(u(0x06054b50, 4), u(0, 4), u(files.length, 2), u(files.length, 2), u(size, 4), u(offset, 4), u(0, 2)));
            return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        }
        // Convierte el logo del encabezado en PNG; si no se puede, el Excel sale sin logo
        function xlsxLogo() {
            try {
                const img = document.getElementById('brand-logo');
                if (!img || !img.complete || !img.naturalWidth) return null;
                const h = 180, w = Math.round(img.naturalWidth * h / img.naturalHeight);
                const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
                cv.getContext('2d').drawImage(img, 0, 0, w, h);
                const bin = atob(cv.toDataURL('image/png').split(',')[1]);
                return { data: Uint8Array.from(bin, c => c.charCodeAt(0)), ratio: w / h };
            } catch (e) { return null; }
        }
        function exportDailyExcel() {
            if (!salesHistory.length) { showToast('No hay ventas registradas para exportar', 'warning'); return; }
            const byDay = {};
            salesHistory.forEach(x => { const d = saleDayKey(x); (byDay[d] = byDay[d] || []).push(x); });
            const days = Object.keys(byDay).sort();
            const waiters = Array.from(new Set(salesHistory.filter(x => !saleIsWeb(x)).map(sellerName))).sort();
            const bestOf = list => Array.from(new Set(list.map(sellerName)))
                .sort((a, b) => sumSales(list.filter(x => sellerName(x) === b)) - sumSales(list.filter(x => sellerName(x) === a)))[0] || '';
            const cents = n => Math.round(n * 100) / 100;
            const valuesOf = list => {
                const trf = sumSales(list.filter(x => x.method === 'Transferencia'));
                return [cents(sumSales(list)), list.length, cents(sumSales(list) - trf), cents(trf)]
                    .concat(waiters.map(w => cents(sumSales(list.filter(x => !saleIsWeb(x) && sellerName(x) === w)))), [cents(sumSales(list.filter(saleIsWeb)))]);
            };
            const head = ['Día', 'TOTAL DEL DÍA', 'Cuentas', 'Efectivo', 'Transferencia'].concat(waiters, ['Pedidos web', 'Quién vendió más']);
            const cols = head.length;
            const colName = i => (i >= 26 ? colName(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + i % 26);
            const last = colName(cols - 1);
            const xml = t => String(t == null ? '' : t).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
            const text = (ref, v, st) => `<c r="${ref}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
            const num = (ref, v, st, f) => `<c r="${ref}" s="${st}">${f ? `<f>${f}</f>` : ''}<v>${v}</v></c>`;
            const line = (n, height, cells) => `<row r="${n}" ht="${height}" customHeight="1">${cells}</row>`;
            const band = (n, height, value, st) => line(n, height, head.map((_, i) => text(colName(i) + n, i === 0 ? value : '', st)).join(''));
            const fecha = (d, opts) => new Date(d + 'T12:00:00').toLocaleDateString('es-MX', opts);
            const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
            const largo = { day: 'numeric', month: 'long', year: 'numeric' };
            const business = String(storeConfig.businessName || ('' + NEG.nombre + ''));

            const rows = [
                band(1, 34, business.toUpperCase(), 1),
                band(2, 22, 'Ventas por día', 2),
                band(3, 20, days.length === 1 ? fecha(days[0], largo) : 'Del ' + fecha(days[0], largo) + ' al ' + fecha(days[days.length - 1], largo), 3),
                line(5, 32, head.map((h, i) => text(colName(i) + 5, h, 4)).join(''))
            ];
            // Una fila por día; la columna "Cuentas" (índice 2) va sin signo de pesos
            days.forEach((d, k) => {
                const n = 6 + k, alt = k % 2 ? 4 : 0, vals = valuesOf(byDay[d]);
                rows.push(line(n, 24, text('A' + n, cap(fecha(d, { weekday: 'long', day: 'numeric', month: 'short' })), 5 + alt)
                    + vals.map((v, i) => num(colName(i + 1) + n, v, i === 0 ? 8 : i === 1 ? 7 + alt : 6 + alt)).join('')
                    + text(last + n, bestOf(byDay[d]), 5 + alt)));
            });
            const end = 5 + days.length, tot = end + 1, totals = valuesOf(salesHistory);
            rows.push(line(tot, 30, text('A' + tot, 'TOTAL GENERAL', 13)
                + totals.map((v, i) => num(colName(i + 1) + tot, v, i === 1 ? 15 : 14, `SUM(${colName(i + 1)}6:${colName(i + 1)}${end})`)).join('')
                + text(last + tot, bestOf(salesHistory), 13)));

            const logo = xlsxLogo();
            const widths = head.map((h, i) => i === 0 ? 28 : i === 1 ? 20 : i === 2 ? 11 : i === cols - 1 ? 24 : Math.max(16, Math.min(30, h.length + 4)));
            const NS = 'http://schemas.openxmlformats.org/';
            const doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
            const sheet = `${doc}<worksheet xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>`
                + '<sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="5" topLeftCell="A6" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
                + `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`
                + `<sheetData>${rows.join('')}</sheetData><mergeCells count="3"><mergeCell ref="A1:${last}1"/><mergeCell ref="A2:${last}2"/><mergeCell ref="A3:${last}3"/></mergeCells>`
                + '<printOptions horizontalCentered="1"/><pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="1" orientation="landscape" fitToWidth="1" fitToHeight="0"/>'
                + (logo ? '<drawing r:id="rId1"/>' : '') + '</worksheet>';

            const fill = c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
            const font = (size, color, bold) => `<font>${bold ? '<b/>' : ''}<sz val="${size}"/><color rgb="FF${color}"/><name val="Calibri"/><family val="2"/></font>`;
            const xf = (f, fl, border, fmt, align) => `<xf numFmtId="${fmt}" fontId="${f}" fillId="${fl}" borderId="${border}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${align}" vertical="center" wrapText="${border ? 1 : 0}"${border && align !== 'center' ? ' indent="1"' : ''}/></xf>`;
            const side = s => `<${s} style="thin"><color rgb="FFCBD5E1"/></${s}>`;
            const styles = `${doc}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00"/></numFmts>`
                + `<fonts count="8">${font(11, '0F172A')}${font(20, 'FFFFFF', 1)}${font(13, 'FDBA74', 1)}${font(10, 'CBD5E1')}${font(11, 'FFFFFF', 1)}${font(11, '0F172A')}${font(12, '166534', 1)}${font(13, 'FFFFFF', 1)}</fonts>`
                + `<fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill('0B2545')}${fill('EA580C')}${fill('FFFFFF')}${fill('EFF6FF')}${fill('DCFCE7')}</fills>`
                + `<borders count="2"><border/><border>${side('left')}${side('right')}${side('top')}${side('bottom')}</border></borders>`
                + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="16">'
                + xf(0, 0, 0, 0, 'left') + xf(1, 2, 0, 0, 'center') + xf(2, 2, 0, 0, 'center') + xf(3, 2, 0, 0, 'center') + xf(4, 3, 1, 0, 'center') // 0-4
                + xf(5, 4, 1, 0, 'left') + xf(5, 4, 1, 164, 'right') + xf(5, 4, 1, 0, 'center') + xf(6, 6, 1, 164, 'right')                             // 5-8
                + xf(5, 5, 1, 0, 'left') + xf(5, 5, 1, 164, 'right') + xf(5, 5, 1, 0, 'center') + xf(6, 6, 1, 164, 'right')                             // 9-12
                + xf(7, 3, 1, 0, 'left') + xf(7, 3, 1, 164, 'right') + xf(7, 3, 1, 0, 'center')                                                          // 13-15
                + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

            const rel = (id, type, target) => `<Relationship Id="${id}" Type="${NS}officeDocument/2006/relationships/${type}" Target="${target}"/>`;
            const rels = body => `${doc}<Relationships xmlns="${NS}package/2006/relationships">${body}</Relationships>`;
            const ct = (part, type) => `<Override PartName="/xl/${part}" ContentType="application/vnd.openxmlformats-officedocument.${type}+xml"/>`;
            const files = [
                ['[Content_Types].xml', `${doc}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>`
                    + ct('workbook.xml', 'spreadsheetml.sheet.main') + ct('worksheets/sheet1.xml', 'spreadsheetml.worksheet') + ct('styles.xml', 'spreadsheetml.styles') + (logo ? ct('drawings/drawing1.xml', 'drawing') : '') + '</Types>'],
                ['_rels/.rels', rels(rel('rId1', 'officeDocument', 'xl/workbook.xml'))],
                ['xl/workbook.xml', `${doc}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets><sheet name="Ventas por día" sheetId="1" r:id="rId1"/></sheets><calcPr fullCalcOnLoad="1"/></workbook>`],
                ['xl/_rels/workbook.xml.rels', rels(rel('rId1', 'worksheet', 'worksheets/sheet1.xml') + rel('rId2', 'styles', 'styles.xml'))],
                ['xl/worksheets/sheet1.xml', sheet],
                ['xl/styles.xml', styles]
            ];
            if (logo) {
                const height = 800000, width = Math.round(height * logo.ratio); // medidas en EMU
                files.push(
                    ['xl/worksheets/_rels/sheet1.xml.rels', rels(rel('rId1', 'drawing', '../drawings/drawing1.xml'))],
                    ['xl/drawings/drawing1.xml', `${doc}<xdr:wsDr xmlns:xdr="${NS}drawingml/2006/spreadsheetDrawing" xmlns:a="${NS}drawingml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>76200</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>63500</xdr:rowOff></xdr:from><xdr:ext cx="${width}" cy="${height}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="1" name="Logo"/><xdr:cNvPicPr/></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>`],
                    ['xl/drawings/_rels/drawing1.xml.rels', rels(rel('rId1', 'image', '../media/logo.png'))],
                    ['xl/media/logo.png', logo.data]);
            }
            const a = document.createElement('a');
            a.href = URL.createObjectURL(xlsxZip(files));
            a.download = 'Ventas por dia - ' + business.replace(/[\\/:*?"<>|]+/g, ' ').trim() + ' - ' + localDayKey() + '.xlsx';
            document.body.appendChild(a); a.click();
            setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        }

        function renderAdminReports() {
            setTimeout(() => { try { renderTopSellers(); } catch (e) { console.warn('top-sellers', e); } }, 0);
            setTimeout(() => { try { renderExecDash(); } catch (e) { console.warn('exec-dash', e); } }, 0);
            try { updateCloudSizeBadge(); } catch (e) {}
            { const _cd = document.getElementById('corte-date'); if (_cd && !_cd.value) _cd.value = localDayKey(); }
            { const _op = document.getElementById('owner-phone-input'); if (_op && document.activeElement !== _op) _op.value = (storeConfig.ownerPhone || '').replace(/^52/, ''); }
            const SH = corteBase();
            const money = n => '$' + (Number(n) || 0).toFixed(2);
            const sum = arr => arr.reduce((a, s) => a + (Number(s.total) || 0), 0);
            const setTxt = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
            const isTrf = s => s.method === 'Transferencia';

            const webSales = SH.filter(saleIsWeb);
            const mesaSales = SH.filter(s => !saleIsWeb(s));
            const totalSales = sum(SH);
            const closedTickets = SH.length;
            const avgTicket = closedTickets > 0 ? (totalSales / closedTickets) : 0;

            setTxt('report-daily-total', money(totalSales));
            setTxt('report-closed-count', closedTickets);
            setTxt('report-avg-ticket', money(avgTicket));

            // Formas de pago (meseros + web)
            const transferSales = SH.filter(isTrf);
            const cashSales = SH.filter(s => !isTrf(s));
            const cashT = sum(cashSales), trfT = sum(transferSales);
            setTxt('report-cash-total', money(cashT));
            setTxt('report-cash-count', `(${cashSales.length})`);
            setTxt('report-transfer-total', money(trfT));
            setTxt('report-transfer-count', `(${transferSales.length})`);
            { const pc = totalSales > 0 ? cashT / totalSales * 100 : 0, pt = totalSales > 0 ? trfT / totalSales * 100 : 0;
              const setBar = (id, pid, v) => { const b = document.getElementById(id), t = document.getElementById(pid); if (b) b.style.width = v.toFixed(1) + '%'; if (t) t.textContent = v.toFixed(0) + '% del total'; };
              setBar('report-cash-bar', 'report-cash-pct', pc); setBar('report-transfer-bar', 'report-transfer-pct', pt); }

            // Ventas por origen: meseros vs web
            const fillChan = (pre, arr) => {
                const t = sum(arr);
                const pct = totalSales > 0 ? t / totalSales * 100 : 0;
                setTxt(pre + '-total', money(t));
                setTxt(pre + '-count', arr.length);
                setTxt(pre + '-avg', money(arr.length ? t / arr.length : 0));
                setTxt(pre + '-cash', money(sum(arr.filter(s => !isTrf(s)))));
                setTxt(pre + '-trf', money(sum(arr.filter(isTrf))));
                setTxt(pre + '-pct', pct.toFixed(0) + '% del total');
                const bar = document.getElementById(pre + '-bar'); if (bar) bar.style.width = pct.toFixed(1) + '%';
            };
            fillChan('rep-mesa', mesaSales);
            fillChan('rep-web', webSales);

            // Periodo elegido
            { const rc = document.getElementById('corte-range-chips');
              if (rc) { const c = (k, l) => `<button type="button" onclick="setCorteRange('${k}')" class="caja-fchip ${corteRange === k ? 'on' : ''}">${l}</button>`;
                rc.innerHTML = c('today', 'Hoy') + c('yesterday', 'Ayer') + c('week', 'Esta semana') + c('lastweek', 'Semana pasada') + c('month', 'Este mes') + c('lastmonth', 'Mes pasado') + c('year', 'Este año') + c('range', 'Del … al …') + `<button type="button" onclick="openCortePicker()" class="caja-fchip ${corteRange === 'day' ? 'on' : ''}"><i class="fa-regular fa-calendar"></i>Otro día</button>`; }
              { const cu = document.getElementById('corte-range-custom'); if (cu) { cu.classList.toggle('hidden', corteRange !== 'range'); cu.classList.toggle('flex', corteRange === 'range'); } }
              const rl = document.getElementById('corte-range-label');
              if (rl) { const fd = k => new Date(k + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
                rl.textContent = corteRange === 'lastweek' ? (() => { const to = corteWeekStart(); const f = new Date(to + 'T12:00:00'); f.setDate(f.getDate() - 7); const e = new Date(to + 'T12:00:00'); e.setDate(e.getDate() - 1); return 'Semana pasada · del ' + fd(dayKeyOf(f)) + ' al ' + fd(dayKeyOf(e)); })() : corteRange === 'lastmonth' ? (() => { const f = new Date(corteMonthStart() + 'T12:00:00'); f.setMonth(f.getMonth() - 1); return 'Mes pasado · ' + f.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }); })() : corteRange === 'range' ? (() => { const r = corteCustomRange(); return 'Del ' + fd(r.from) + ' al ' + fd(r.to); })() : corteRange === 'today' ? 'Hoy · ' + fd(localDayKey()) : corteRange === 'yesterday' ? 'Ayer · ' + fd(dayKeyAgo(1)) : corteRange === 'week' ? 'Esta semana · del ' + fd(corteWeekStart()) + ' a hoy' : corteRange === 'month' ? 'Este mes · ' + new Date().toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }) : corteRange === 'year' ? 'Este año · ' + new Date().getFullYear() : corteRange === 'all' ? 'Todas las ventas registradas' : fd(corteDayPicked()); } }
            renderCuadre(sum(mesaSales.filter(s => !isTrf(s))), sum(webSales.filter(s => !isTrf(s))));

            // Desglose por mesera (solo ventas en mesa)
            let topName = 'Ninguna';
            let maxSales = -1;
            const mesaTotal = sum(mesaSales);
            const perfTbody = document.getElementById('staff-report-tbody');
            perfTbody.innerHTML = '';

            const ranked = staff.map(st => {
                const mine = mesaSales.filter(s => s.waiter === st.name);
                return { st, n: mine.length, t: sum(mine) };
            }).sort((x, y) => y.t - x.t || y.n - x.n);
            ranked.forEach((r, idx) => {
                const st = r.st, stSales = r.t, stCount = r.n;
                const sharePercent = mesaTotal > 0 ? ((stSales / mesaTotal) * 100) : 0;
                const medal = stSales > 0 ? (idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : String(idx + 1)) : '—';
                if (stSales > maxSales && stSales > 0) { maxSales = stSales; topName = st.name; }
                const tr = document.createElement('tr');
                tr.className = "hover:bg-slate-800/40 transition-colors";
                tr.innerHTML = `
                    <td class="p-3 font-black text-slate-300">${medal}</td>
                    <td class="p-3 font-bold text-white">
                        <i class="fa-solid fa-user-tie text-orange-400"></i> ${escapeHtmlText(st.name)}
                    </td>
                    <td class="p-3">
                        <span class="px-2 py-0.5 rounded text-[10px] font-bold ${st.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}">
                            ${st.status === 'active' ? (st.role === 'Mesero' ? 'Activo' : 'Activa') : (st.role === 'Mesero' ? 'Inactivo' : 'Inactiva')}
                        </span>
                    </td>
                    <td class="p-3 text-center font-bold text-white">${stCount}</td>
                    <td class="p-3 text-right font-black text-emerald-400">${money(stSales)}</td>
                    <td class="p-3 text-right font-bold text-sky-300">${stCount ? money(stSales / stCount) : '—'}</td>
                    <td class="p-3"><div class="flex items-center gap-2"><div class="caja-bar flex-1" style="--k:#f59e0b"><i style="width:${sharePercent.toFixed(1)}%"></i></div><span class="font-bold text-slate-300 w-12 text-right">${sharePercent.toFixed(1)}%</span></div></td>
                `;
                perfTbody.appendChild(tr);
            });
            if (!staff.length) perfTbody.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-slate-500">Aún no hay meseras registradas</td></tr>`;
            { const tf = document.getElementById('staff-report-tfoot');
              if (tf) tf.innerHTML = `<tr class="border-t border-slate-700 bg-slate-950/60"><td class="p-3 font-black text-white uppercase text-[11px] tracking-wider" colspan="3">Total meseros</td><td class="p-3 text-center font-black text-white">${mesaSales.length}</td><td class="p-3 text-right font-black text-orange-400">${money(mesaTotal)}</td><td class="p-3 text-right font-black text-sky-300">${mesaSales.length ? money(mesaTotal / mesaSales.length) : '—'}</td><td class="p-3"></td></tr>`; }

            // Platillos más vendidos
            { const box = document.getElementById('top-dishes-box');
              if (box) {
                const d = {}; SH.forEach(x => (x.items || []).forEach(i => { const o = (d[i.name] = d[i.name] || { q: 0, t: 0 }); o.q += i.qty; o.t += i.qty * i.price; }));
                const top = Object.keys(d).sort((a, b) => d[b].q - d[a].q).slice(0, 10);
                const mx = top.length ? d[top[0]].q : 1;
                box.innerHTML = top.length ? top.map((n, i) => `<div class="flex items-center gap-3 text-xs"><span class="w-5 text-slate-500 font-black">${i + 1}</span><span class="w-40 sm:w-56 truncate font-bold text-white">${escapeHtmlText(n)}</span><div class="caja-bar flex-1" style="--k:#e63a2e"><i style="width:${(d[n].q / mx * 100).toFixed(1)}%"></i></div><span class="w-16 text-right font-black text-orange-300">${d[n].q} pzas</span><span class="w-24 text-right text-emerald-400 font-bold">${money(d[n].t)}</span></div>`).join('') : '<p class="text-center text-slate-500 text-xs py-4">Sin ventas en este periodo</p>'; } }

            // Tiempo promedio de mesa
            { const box = document.getElementById('table-time-box');
              if (box) {
                const ds = mesaSales.map(x => x.durationMin).filter(v => typeof v === 'number' && v > 0);
                const fm = m => m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min';
                const tile = (l, v) => `<div class="rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-center"><div class="text-[10px] uppercase text-slate-400 font-bold">${l}</div><div class="text-lg font-black text-white mt-1">${v}</div></div>`;
                box.innerHTML = ds.length
                  ? tile('Promedio por mesa', fm(Math.round(ds.reduce((a, b) => a + b, 0) / ds.length))) + tile('Más corta', fm(Math.min(...ds))) + tile('Más larga', fm(Math.max(...ds))) + tile('Mesas medidas', ds.length)
                  : '<p class="col-span-full text-center text-slate-500 text-xs py-4">Sin datos todavía: se registrará con las próximas cuentas cobradas.</p>'; } }

            setTxt('report-top-waitress', topName);

            { const vc = document.getElementById('void-count'); if (vc) vc.textContent = (storeConfig.voidLog || []).length; }
            refreshCloseNotes();
            { const wn = document.getElementById('weekly-close-note'); if (wn) wn.textContent = storeConfig.weeklyCloseAt ? 'Último cierre semanal: ' + new Date(storeConfig.weeklyCloseAt).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }) + '.' : 'Aún no se hace un cierre semanal. Se ofrece cada lunes (o cuando haya ventas de semanas anteriores).'; }
            // Filtros del historial
            const chipsBox = document.getElementById('corte-filter-chips');
            if (chipsBox) {
                const chip = (key, icon, label, n) => `<button type="button" onclick="setCorteFilter('${key}')" class="caja-fchip ${corteFilter === key ? 'on' : ''}"><i class="fa-solid ${icon}"></i>${label}<b>${n}</b></button>`;
                chipsBox.innerHTML = chip('all', 'fa-list', 'Todas', SH.length) + chip('mesa', 'fa-user-tie', 'Meseros', mesaSales.length) + chip('web', 'fa-globe', 'Web', webSales.length);
            }

            const list = salesSearchFilter(corteFilter === 'web' ? webSales : corteFilter === 'mesa' ? mesaSales : SH);
            const histTbody = document.getElementById('sales-history-tbody');
            const foot = document.getElementById('sales-history-foot');
            histTbody.innerHTML = '';

            if (list.length === 0) {
                histTbody.innerHTML = `<tr><td colspan="8" class="p-10 text-center text-slate-500"><i class="fa-solid fa-receipt text-3xl text-slate-700 block mb-2"></i>${SH.length === 0 ? 'No hay ventas registradas en este periodo' : (String(corteSearch).trim() ? 'Ninguna venta coincide con «' + escapeHtmlText(String(corteSearch).trim()) + '»' : 'No hay ventas en este filtro')}</td></tr>`;
                if (foot) foot.innerHTML = '';
                return;
            }

            list.forEach(s => {
                const web = saleIsWeb(s);
                const mesaCell = web
                    ? `<span class="caja-tag-web"><i class="fa-solid fa-globe"></i>WEB</span>${saleWebName(s) ? `<div class="text-[10px] text-slate-400 mt-1 font-semibold">${escapeHtmlText(saleWebName(s))}</div>` : ''}`
                    : `${escapeHtmlText(s.tableName || '')}${s.partial ? ' <span class="ml-1 px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[9px] font-bold">parcial</span>' : ''}`;
                const wCell = web
                    ? `<span class="caja-tag-ped"><i class="fa-solid fa-bag-shopping"></i>PEDIDO</span>`
                    : `<span class="text-orange-400 font-semibold">${escapeHtmlText(s.waiter || '—')}</span>`;
                const tr = document.createElement('tr');
                tr.className = "hover:bg-slate-800/40 transition-colors";
                tr.innerHTML = `
                    <td class="p-4"><span class="caja-chip">${s.folioNum ? escapeHtmlText(kitchenNumLabel(s.folioNum)) + ' · ' : ''}${escapeHtmlText(String(s.id))}</span></td>
                    <td class="p-4 font-bold text-white">${mesaCell}</td>
                    <td class="p-4">${wCell}</td>
                    <td class="p-4 text-slate-400">${escapeHtmlText(s.time || '')}</td>
                    <td class="p-4 font-semibold ${s.method === 'Transferencia' ? 'text-sky-300' : 'text-emerald-300'}">${s.method || 'Efectivo'}</td>
                    <td class="p-4 text-slate-300 whitespace-nowrap">${s.phone ? `<a href="https://wa.me/${s.phone}" target="_blank" class="text-emerald-300 hover:underline"><i class="fa-brands fa-whatsapp mr-1"></i>${formatPhoneDisplay(s.phone)}</a>` : '<span class="text-slate-600">—</span>'}</td>
                    <td class="p-4 text-center">
                        <button onclick="openTicketModalForSale('${s.id}')" class="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg text-[11px] font-bold">
                            <i class="fa-solid fa-file-invoice"></i> Ticket
                        </button>
                        ${s.proof ? `<button onclick="openSaleProof('${s.id}')" class="ml-1 px-2.5 py-1 bg-sky-900/50 hover:bg-sky-800/60 text-sky-300 rounded-lg text-[11px] font-bold"><i class="fa-solid fa-receipt"></i> Comprobante</button>` : ''}
                        ${!web ? `<button onclick="openVoidSale('${s.id}')" class="ml-1 px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 rounded-lg text-[11px] font-bold"><i class="fa-solid fa-ban"></i> Anular</button>` : ''}
                    </td>
                    <td class="p-4 text-right font-black text-emerald-400">${money(s.total)}</td>
                `;
                histTbody.appendChild(tr);
            });
            if (foot) foot.innerHTML = `<span class="text-slate-400">Mostrando <b class="text-white">${list.length}</b> ${list.length === 1 ? 'venta' : 'ventas'}${corteFilter === 'web' ? ' web' : corteFilter === 'mesa' ? ' de meseros' : ''}</span><span class="text-slate-400">Total: <b class="text-emerald-400 text-sm">${money(sum(list))}</b></span>`;
        }

        function corteDiaHtml(day) {
            const money = n => '$' + (Number(n) || 0).toFixed(2);
            const dayOf = s => s.closedAt ? (() => { const d = new Date(s.closedAt); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })() : '';
            const sales = salesHistory.filter(x => dayOf(x) === day).slice().reverse();
            const total = sales.reduce((a, x) => a + x.total, 0);
            const cash = sales.filter(x => x.method !== 'Transferencia').reduce((a, x) => a + x.total, 0);
            const trf = sales.filter(x => x.method === 'Transferencia').reduce((a, x) => a + x.total, 0);
            const guests = sales.reduce((a, x) => a + (x.guests || 0), 0);
            const webS = sales.filter(saleIsWeb), mesaS = sales.filter(x => !saleIsWeb(x));
            const sumT = arr => arr.reduce((a, x) => a + x.total, 0);
            const chRow = (lbl, arr) => `<tr><td style="${'padding:4px 6px;border-bottom:1px solid #eee;font-size:11px;'}">${lbl}</td><td style="padding:4px 6px;border-bottom:1px solid #eee;font-size:11px;text-align:right;">${arr.length}</td><td style="padding:4px 6px;border-bottom:1px solid #eee;font-size:11px;text-align:right;">${money(sumT(arr.filter(x => x.method !== 'Transferencia')))}</td><td style="padding:4px 6px;border-bottom:1px solid #eee;font-size:11px;text-align:right;">${money(sumT(arr.filter(x => x.method === 'Transferencia')))}</td><td style="padding:4px 6px;border-bottom:1px solid #eee;font-size:11px;text-align:right;font-weight:700;">${money(sumT(arr))}</td></tr>`;
            const byW = {}; mesaS.forEach(x => { const w = x.waiter || '—'; (byW[w] = byW[w] || { n: 0, t: 0 }); byW[w].n++; byW[w].t += x.total; });
            const wRank = Object.keys(byW).sort((a, b) => byW[b].t - byW[a].t);
            const durs = mesaS.map(x => x.durationMin).filter(v => typeof v === 'number' && v > 0);
            const fmM = m => m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min';
            const byCat = {}, byDish = {};
            sales.forEach(x => (x.items || []).forEach(i => {
                const pr = catalog.find(c => c.sku === i.sku || c.name === i.name);
                const cat = (MENU_CATEGORIES.find(c => pr && c.key === pr.category) || {}).label || 'Otros';
                (byCat[cat] = byCat[cat] || { q: 0, t: 0 }); byCat[cat].q += i.qty; byCat[cat].t += i.qty * i.price;
                (byDish[i.name] = byDish[i.name] || { q: 0, t: 0 }); byDish[i.name].q += i.qty; byDish[i.name].t += i.qty * i.price;
            }));
            const ps = prepStatsFor(day);
            const th = 'text-align:left;padding:4px 6px;border-bottom:1px solid #ccc;font-size:11px;';
            const td = 'padding:4px 6px;border-bottom:1px solid #eee;font-size:11px;';
            const tr = 'padding:4px 6px;border-bottom:1px solid #eee;font-size:11px;text-align:right;';
            const h = t => `<h3 style="font-size:13px;font-weight:800;color:#a31f1b;text-transform:uppercase;letter-spacing:.05em;margin:14px 0 4px;border-bottom:2px solid #f9695a;padding-bottom:2px;">${t}</h3>`;
            const fecha = new Date(day + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
            const box = (l, v) => `<div style="flex:1;border:1px solid #ddd;border-radius:8px;padding:8px;text-align:center;"><div style="font-size:10px;color:#666;text-transform:uppercase;">${l}</div><div style="font-size:16px;font-weight:800;color:#111;">${v}</div></div>`;
            return `<div style="font-family:Arial,sans-serif;color:#111;background:#fff;padding:18px;width:720px;">
                <div style="text-align:center;border-bottom:3px solid #e63a2e;padding-bottom:8px;">
                    <div style="font-size:20px;font-weight:900;text-transform:uppercase;">${escapeHtmlText(storeConfig.businessName || ('' + NEG.nombre + ''))}</div>
                    <div style="font-size:13px;font-weight:700;margin-top:2px;">Corte del día · ${escapeHtmlText(fecha)}</div>
                    <div style="font-size:10px;color:#666;">Generado ${new Date().toLocaleString('es-MX')}</div>
                </div>
                ${h('Resumen')}
                <div style="display:flex;gap:8px;margin-bottom:6px;">${box('Ventas', money(total))}${box('Cuentas cobradas', sales.length)}${box('Ticket promedio', money(sales.length ? total / sales.length : 0))}${box('Comensales', guests)}</div>
                <div style="display:flex;gap:8px;">${box('Efectivo', money(cash))}${box('Transferencia', money(trf))}${box('Pedidos a cocina', ps.count)}</div>
                ${(() => { const c = (storeConfig.cashCount || {})[day]; if (!c) return ''; const n = v => { const x = parseFloat(v); return isFinite(x) ? x : 0; }; const cm = sumT(mesaS.filter(x => x.method !== 'Transferencia')), cw = sumT(webS.filter(x => x.method !== 'Transferencia')); const exp = n(c.float) + cm + cw - n(c.out); const has = String(c.counted === undefined ? '' : c.counted).trim() !== ''; const diff = n(c.counted) - exp; const row = (l, v, b) => `<tr><td style="${td}${b ? 'font-weight:800;' : ''}">${l}</td><td style="${tr}${b ? 'font-weight:800;' : ''}">${v}</td></tr>`; return h('Cuadre de efectivo') + `<table style="width:100%;border-collapse:collapse;">` + row('Fondo inicial', money(n(c.float))) + row('+ Efectivo cobrado por meseros', money(cm)) + row('+ Efectivo cobrado en ventas web', money(cw)) + row('− Retiros / gastos', money(n(c.out))) + ((c.expenses || []).map(e => row('&nbsp;&nbsp;· ' + escapeHtmlText(e.c || 'Gasto'), money(n(e.a)))).join('')) + row('Debe haber en caja', money(exp), true) + (has ? row('Efectivo contado', money(n(c.counted))) + row(Math.abs(diff) < 0.005 ? 'Resultado: caja cuadrada' : diff > 0 ? 'Resultado: SOBRAN' : 'Resultado: FALTAN', Math.abs(diff) < 0.005 ? '$0.00' : money(Math.abs(diff)), true) : '') + `</table>`; })()}
                ${(() => { const vs = (storeConfig.voidLog || []).filter(v => { const d = new Date(v.voidedAt); return isFinite(d.getTime()) && (d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')) === day; }); if (!vs.length) return ''; return h('Ventas anuladas') + `<table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Folio</th><th style="${th}">Mesa</th><th style="${th}">Motivo</th><th style="${th}text-align:right;">Total</th></tr>` + vs.map(v => `<tr><td style="${td}">${escapeHtmlText((v.folioNum ? kitchenNumLabel(v.folioNum) + ' · ' : '') + String(v.id))}</td><td style="${td}">${escapeHtmlText(v.tableName || '')}</td><td style="${td}">${escapeHtmlText(v.reason || '')}</td><td style="${tr}">${money(v.total)}</td></tr>`).join('') + `</table>`; })()}
                ${h('Tiempos de cocina')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Pedidos con comida</th><th style="${th}">Espera para empezar</th><th style="${th}">Preparación</th><th style="${th}">Total llegada → listo</th><th style="${th}">Más tardado</th></tr>
                <tr><td style="${td}">${ps.count}</td><td style="${td}">${ps.wait} min</td><td style="${td}">${ps.cook} min</td><td style="${td}">${ps.total} min</td><td style="${td}">${ps.slow ? `#${String(ps.slow.n).padStart(3, '0')} ${escapeHtmlText(ps.slow.table)} · ${ps.slow.total} min` : '—'}</td></tr></table>
                ${h('Ventas por origen')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Origen</th><th style="${th}text-align:right;">Cuentas</th><th style="${th}text-align:right;">Efectivo</th><th style="${th}text-align:right;">Transferencia</th><th style="${th}text-align:right;">Total</th></tr>
                ${chRow('Ventas de meseros (en mesa)', mesaS)}${chRow('Ventas web (pedidos para llevar)', webS)}
                <tr><td style="${td}font-weight:800;">TOTAL</td><td style="${tr}font-weight:800;">${sales.length}</td><td style="${tr}font-weight:800;">${money(cash)}</td><td style="${tr}font-weight:800;">${money(trf)}</td><td style="${tr}font-weight:800;">${money(total)}</td></tr></table>
                ${h('Ranking de meseras')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">#</th><th style="${th}">Mesera</th><th style="${th}text-align:right;">Cuentas</th><th style="${th}text-align:right;">Venta total</th><th style="${th}text-align:right;">Cuenta promedio</th></tr>
                ${wRank.map((w, i) => `<tr><td style="${td}">${i + 1}</td><td style="${td}">${escapeHtmlText(w)}</td><td style="${tr}">${byW[w].n}</td><td style="${tr}">${money(byW[w].t)}</td><td style="${tr}">${money(byW[w].t / byW[w].n)}</td></tr>`).join('') || `<tr><td style="${td}" colspan="5">Sin ventas</td></tr>`}</table>
                ${h('Tiempo de mesa')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Promedio por mesa</th><th style="${th}">Más corta</th><th style="${th}">Más larga</th><th style="${th}">Mesas medidas</th></tr>
                <tr><td style="${td}">${durs.length ? fmM(Math.round(durs.reduce((a, b) => a + b, 0) / durs.length)) : 'Sin datos'}</td><td style="${td}">${durs.length ? fmM(Math.min(...durs)) : '—'}</td><td style="${td}">${durs.length ? fmM(Math.max(...durs)) : '—'}</td><td style="${td}">${durs.length}</td></tr></table>
                ${h('Por categoría')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Categoría</th><th style="${th}text-align:right;">Piezas</th><th style="${th}text-align:right;">Importe</th></tr>
                ${Object.keys(byCat).map(c => `<tr><td style="${td}">${escapeHtmlText(c)}</td><td style="${tr}">${byCat[c].q}</td><td style="${tr}">${money(byCat[c].t)}</td></tr>`).join('')}</table>
                ${h('Lo más vendido')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Platillo</th><th style="${th}text-align:right;">Piezas</th><th style="${th}text-align:right;">Importe</th></tr>
                ${Object.keys(byDish).sort((a, b) => byDish[b].q - byDish[a].q).slice(0, 10).map(n => `<tr><td style="${td}">${escapeHtmlText(n)}</td><td style="${tr}">${byDish[n].q}</td><td style="${tr}">${money(byDish[n].t)}</td></tr>`).join('')}</table>
                ${h('Cuentas del día')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Folio</th><th style="${th}">Mesa / Origen</th><th style="${th}">Mesera</th><th style="${th}">Hora</th><th style="${th}">Cobro</th><th style="${th}text-align:right;">Total</th></tr>
                ${sales.map(x => `<tr style="page-break-inside:avoid;"><td style="${td}">${escapeHtmlText(String(x.id))}</td><td style="${td}">${saleIsWeb(x) ? '<b style="color:#0369a1;">WEB</b>' + (saleWebName(x) ? ' · ' + escapeHtmlText(saleWebName(x)) : '') : escapeHtmlText(x.tableName || '')}</td><td style="${td}">${saleIsWeb(x) ? '<b style="color:#7e22ce;">PEDIDO</b>' : escapeHtmlText(x.waiter || '')}</td><td style="${td}">${escapeHtmlText(x.time || '')}</td><td style="${td}">${escapeHtmlText(x.method || 'Efectivo')}</td><td style="${tr}">${money(x.total)}</td></tr>`).join('') || `<tr><td style="${td}" colspan="6">Sin ventas este día</td></tr>`}
                <tr><td style="${td}font-weight:800;" colspan="5">TOTAL</td><td style="${tr}font-weight:800;">${money(total)}</td></tr></table>
            </div>`;
        }
        async function downloadCorteDia(btn) {
            const inp = document.getElementById('corte-date');
            const day = (inp && inp.value) || localDayKey();
            const wrap = document.createElement('div');
            wrap.style.cssText = 'position:fixed;left:-10000px;top:0;';
            wrap.innerHTML = corteDiaHtml(day);
            document.body.appendChild(wrap);
            try { pargoDescargarPdf(pargoPdfDesdeHtml(wrap.firstElementChild), `Corte_del_dia_${day}.pdf`); }
            catch (e) { showToast('No se pudo generar el PDF', 'error'); }
            finally { wrap.remove(); }
        }
        function saveOwnerPhone(inp) {
            const raw = (inp.value || '').trim();
            if (!raw) { storeConfig.ownerPhone = ''; saveData(); return; }
            const ph = normalizePhone(raw);
            if (!ph) { showToast('El número del dueño no es válido (10 dígitos)', 'warning'); return; }
            storeConfig.ownerPhone = ph; inp.value = ph.replace(/^52/, '');
            saveData(); showToast('WhatsApp del dueño guardado', 'success');
        }
        async function sendCorteWhatsApp(btn) {
            const inp = document.getElementById('corte-date');
            const day = (inp && inp.value) || localDayKey();
            const pin = document.getElementById('owner-phone-input');
            if (pin && pin.value.trim() && normalizePhone(pin.value) !== storeConfig.ownerPhone) saveOwnerPhone(pin);
            const phone = storeConfig.ownerPhone || '';
            const money = n => '$' + (Number(n) || 0).toFixed(2);
            const dayOf = s => s.closedAt ? (() => { const d = new Date(s.closedAt); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })() : '';
            const sales = salesHistory.filter(x => dayOf(x) === day);
            const total = sales.reduce((a, x) => a + x.total, 0);
            const cash = sales.filter(x => x.method !== 'Transferencia').reduce((a, x) => a + x.total, 0);
            const fecha = new Date(day + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            const text = `📊 Corte del día · ${storeConfig.businessName || ('' + NEG.nombre + '')}\n${fecha}\n\nVentas: ${money(total)}\nCuentas: ${sales.length}\nEfectivo: ${money(cash)}\nTransferencia: ${money(total - cash)}`;
            const wrap = document.createElement('div');
            wrap.style.cssText = 'position:fixed;left:-10000px;top:0;';
            wrap.innerHTML = corteDiaHtml(day);
            document.body.appendChild(wrap);
            const orig = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> PREPARANDO...';
            try {
                const fileName = `Corte_del_dia_${day}.pdf`;
                const blob = pargoPdfDesdeHtml(wrap.firstElementChild);
                const file = new File([blob], fileName, { type: 'application/pdf' });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    try { await navigator.share({ files: [file], title: 'Corte del día', text }); showToast('Corte compartido', 'success'); return; }
                    catch (err) { if (err && err.name === 'AbortError') return; }
                }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a'); a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 10000);
                if (phone) {
                    const w = window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text + '\n\n📎 Te adjunto el corte en PDF.')}`, '_blank');
                    showToast(w ? 'PDF descargado: adjúntalo en el chat de WhatsApp' : 'PDF descargado. Permite ventanas emergentes para abrir WhatsApp', 'info');
                } else showToast('PDF descargado. Escribe el WhatsApp del dueño para abrir su chat', 'info');
            } catch (e) { showToast('No se pudo preparar el corte', 'error'); }
            finally { wrap.remove(); btn.disabled = false; btn.innerHTML = orig; }
        }

        // Folios (numeración de pedidos de meseras + web) aparte de las ventas
        function resetFolios() {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            let webPend = 0; try { webPend = webQueueRaw().length; } catch (e) {}
            if (kitchenHasOpenTickets() || webPend) { showToast('No se pueden reiniciar los folios: hay pedidos pendientes en cocina (mesas o web). Espera a que terminen.', 'warning'); return; }
            if (!confirm('¿Reiniciar los folios de pedidos (meseras y web) a #001? Las ventas NO se borran.')) return;
            storeConfig.kitchenSeq = 0; storeConfig.kitchenSeqDay = localDayKey(); storeConfig.webSeq = {}; storeConfig.webArrived = {};
            resetCloudFolio();
            saveData();
            refreshAllTableViews();
            showToast('Folios reiniciados: el siguiente pedido será #001 (ventas intactas)', 'success');
        }
        // ---- Cierre semanal: solo PDF de la semana (NO borra ventas) ----
        function weekStartDate() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; } // lunes 00:00
        function weekStartISO() { return weekStartDate().toISOString(); }
        function weeklyCloseCandidates() { const c = weekStartISO(); const prev = new Date(weekStartDate().getTime() - 7 * 86400000).toISOString(); const from = storeConfig.weeklyReportedUntil || prev; return salesHistory.filter(s => s && s.closedAt && s.closedAt >= from && s.closedAt < c); }
        function dayKeyOfIso(iso) { const d = new Date(iso); return isFinite(d.getTime()) ? d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') : ''; }
        function csvCell(v) { const t = String(v == null ? '' : v); return /[",;\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; }
        function downloadSalesCsv(list, fileName) {
            const head = ['Fecha', 'Folio', 'Origen', 'Mesa', 'Mesera', 'Hora', 'Cobro', 'WhatsApp', 'Total_MXN'];
            const rows = list.map(s => { const w = saleIsWeb(s); return [dayKeyOfIso(s.closedAt), (s.folioNum ? kitchenNumLabel(s.folioNum) + ' ' : '') + s.id, w ? 'Web' : 'Mesa', w ? saleWebName(s) : (s.tableName || ''), w ? 'Pedido' : (s.waiter || ''), s.time || '', s.method || 'Efectivo', s.phone || '', (Number(s.total) || 0).toFixed(2)]; });
            const csv = '\ufeff' + [head].concat(rows).map(r => r.map(csvCell).join(',')).join('\r\n');
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
            a.download = fileName;
            document.body.appendChild(a); a.click();
            setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        }
        function exportSalesCSV() {
            if (salesHistory.length === 0) { showToast('No hay ventas registradas para exportar', 'warning'); return; }
            downloadSalesCsv(salesHistory, 'Corte_Caja_' + localDayKey() + '.csv');
        }
        function openWeeklyClose(manual) {
            if (!isAdminUnlocked) { if (manual) denyNeedsAdmin(); return; }
            const list = weeklyCloseCandidates();
            if (!list.length) { if (manual) showToast('No hay ventas de semanas anteriores: todo es de esta semana', 'info'); return; }
            const days = list.map(s => dayKeyOfIso(s.closedAt)).filter(Boolean).sort();
            const t = list.reduce((a, x) => a + (Number(x.total) || 0), 0);
            const info = document.getElementById('weekly-close-info');
            if (info) info.innerHTML = '<p class="text-white text-base font-black">' + list.length + (list.length === 1 ? ' venta' : ' ventas') + ' · $' + t.toFixed(2) + '</p><p class="text-slate-400">del ' + escapeHtmlText(days[0] || '') + ' al ' + escapeHtmlText(days[days.length - 1] || '') + '</p>';
            const last = document.getElementById('weekly-close-last');
            if (last) last.textContent = storeConfig.weeklyCloseAt ? 'Último cierre: ' + new Date(storeConfig.weeklyCloseAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' }) + '.' : '';
            openModal('modal-weekly-close');
        }
        function snoozeWeeklyClose() { try { localStorage.setItem('juquila_wk_snooze', localDayKey()); } catch (e) {} closeModal('modal-weekly-close'); }
        // ---- Cierre del día: PDF del día + se marca como cerrado ----
        function dayCloseNoteText() {
            const dc = storeConfig.dayCloses || {}; const today = localDayKey();
            const keys = Object.keys(dc).sort(); const last = keys[keys.length - 1];
            if (!last) return 'Aún no se hace un cierre del día. Al terminar de vender toca "Cierre del día" para bajar su PDF.';
            const at = new Date(dc[last]);
            const fd = new Date(last + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
            let t = 'Último cierre del día: ' + fd + ' (' + at.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) + ').';
            const after = salesHistory.filter(x => saleDayKey(x) === last && x.closedAt && x.closedAt > dc[last]).length;
            if (after) t += ' Hay ' + after + (after === 1 ? ' venta' : ' ventas') + ' después de ese cierre.';
            if (last !== today && salesHistory.some(x => saleDayKey(x) === today)) t += ' Hoy aún no se cierra.';
            return t;
        }
        function refreshCloseNotes() { const n = document.getElementById('day-close-note'); if (n) n.textContent = dayCloseNoteText(); }
        async function closeDayPdf(btn) {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            const day = (corteRange === 'yesterday' || corteRange === 'day') ? corteDayPicked() : localDayKey();
            const sales = salesHistory.filter(x => saleDayKey(x) === day);
            if (!sales.length) { showToast('No hay ventas el ' + day + ' para cerrar', 'info'); return; }
            if (!window.jspdf) { showToast('No cargó el generador de PDF (revisa el internet).', 'error'); return; }
            const wrap = document.createElement('div');
            wrap.style.cssText = 'position:fixed;left:-10000px;top:0;';
            wrap.innerHTML = corteDiaHtml(day);
            document.body.appendChild(wrap);
            const orig = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generando PDF...'; }
            const fileName = 'Cierre_del_dia_' + day + '.pdf';
            try {
                const blob = pargoPdfDesdeHtml(wrap.firstElementChild);
                if (!blob || !blob.size) throw new Error('PDF vacío');
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob); a.download = fileName;
                document.body.appendChild(a); a.click();
                setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
            } catch (e) {
                showToast('No se pudo generar el PDF del cierre. Inténtalo de nuevo.', 'error');
                return;
            } finally {
                wrap.remove();
                if (btn) { btn.disabled = false; btn.innerHTML = orig; }
            }
            // Se guarda solo la hora del cierre (ligero); se conservan los últimos 90 días
            const dc = Object.assign({}, storeConfig.dayCloses || {}); dc[day] = new Date().toISOString();
            Object.keys(dc).sort().slice(0, Math.max(0, Object.keys(dc).length - 90)).forEach(k => delete dc[k]);
            storeConfig.dayCloses = dc;
            saveData();
            refreshCloseNotes();
            showToast('Cierre del ' + day + ' hecho: PDF descargado. Tus ventas siguen intactas', 'success');
        }
        function weeklyCloseHtml(list, title) {
            const money = n => '$' + (Number(n) || 0).toFixed(2);
            const sales = list.slice().sort((a, b) => String(a.closedAt).localeCompare(String(b.closedAt)));
            const total = sales.reduce((a, x) => a + (Number(x.total) || 0), 0);
            const cash = sales.filter(x => x.method !== 'Transferencia').reduce((a, x) => a + (Number(x.total) || 0), 0);
            const trf = total - cash;
            const webS = sales.filter(saleIsWeb), mesaS = sales.filter(x => !saleIsWeb(x));
            const sumT = arr => arr.reduce((a, x) => a + (Number(x.total) || 0), 0);
            const days = sales.map(s => dayKeyOfIso(s.closedAt)).filter(Boolean);
            const first = days[0] || '', last = days[days.length - 1] || '';
            const byDay = {}; sales.forEach(x => { const d = dayKeyOfIso(x.closedAt) || '—'; (byDay[d] = byDay[d] || { n: 0, t: 0, c: 0, tr: 0 }); byDay[d].n++; byDay[d].t += Number(x.total) || 0; if (x.method === 'Transferencia') byDay[d].tr += Number(x.total) || 0; else byDay[d].c += Number(x.total) || 0; });
            const byW = {}; mesaS.forEach(x => { const w = x.waiter || '—'; (byW[w] = byW[w] || { n: 0, t: 0 }); byW[w].n++; byW[w].t += Number(x.total) || 0; });
            const wRank = Object.keys(byW).sort((a, b) => byW[b].t - byW[a].t);
            const byDish = {}; sales.forEach(x => (x.items || []).forEach(i => { (byDish[i.name] = byDish[i.name] || { q: 0, t: 0 }); byDish[i.name].q += i.qty; byDish[i.name].t += i.qty * i.price; }));
            const th = 'text-align:left;padding:4px 6px;border-bottom:1px solid #ccc;font-size:11px;';
            const thr = th + 'text-align:right;';
            const td = 'padding:4px 6px;border-bottom:1px solid #eee;font-size:11px;';
            const tr = td + 'text-align:right;';
            const h = t => `<h3 style="font-size:13px;font-weight:800;color:#a31f1b;text-transform:uppercase;letter-spacing:.05em;margin:14px 0 4px;border-bottom:2px solid #f9695a;padding-bottom:2px;">${t}</h3>`;
            const box = (l, v) => `<div style="flex:1;border:1px solid #ddd;border-radius:8px;padding:8px;text-align:center;"><div style="font-size:10px;color:#666;text-transform:uppercase;">${l}</div><div style="font-size:16px;font-weight:800;color:#111;">${v}</div></div>`;
            const fmtD = k => k ? new Date(k + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—';
            return `<div style="font-family:Arial,sans-serif;color:#111;background:#fff;padding:18px;width:720px;">
                <div style="text-align:center;border-bottom:3px solid #e63a2e;padding-bottom:8px;">
                    <div style="font-size:20px;font-weight:900;text-transform:uppercase;">${escapeHtmlText(storeConfig.businessName || ('' + NEG.nombre + ''))}</div>
                    <div style="font-size:13px;font-weight:700;margin-top:2px;">${escapeHtmlText(title || 'Cierre semanal')} · del ${escapeHtmlText(first)} al ${escapeHtmlText(last)}</div>
                    <div style="font-size:10px;color:#666;">Generado ${new Date().toLocaleString('es-MX')}</div>
                </div>
                ${h('Resumen')}
                <div style="display:flex;gap:8px;margin-bottom:6px;">${box('Ventas', money(total))}${box('Cuentas cobradas', sales.length)}${box('Ticket promedio', money(sales.length ? total / sales.length : 0))}</div>
                <div style="display:flex;gap:8px;">${box('Efectivo', money(cash))}${box('Transferencia', money(trf))}${box('Mesa / Web', mesaS.length + ' / ' + webS.length)}</div>
                ${h('Ventas por día')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Día</th><th style="${thr}">Cuentas</th><th style="${thr}">Efectivo</th><th style="${thr}">Transferencia</th><th style="${thr}">Total</th></tr>
                ${Object.keys(byDay).sort().map(d => `<tr style="page-break-inside:avoid;"><td style="${td}">${escapeHtmlText(fmtD(d))}</td><td style="${tr}">${byDay[d].n}</td><td style="${tr}">${money(byDay[d].c)}</td><td style="${tr}">${money(byDay[d].tr)}</td><td style="${tr}">${money(byDay[d].t)}</td></tr>`).join('')}
                <tr><td style="${td}font-weight:800;">TOTAL</td><td style="${tr}font-weight:800;">${sales.length}</td><td style="${tr}font-weight:800;">${money(cash)}</td><td style="${tr}font-weight:800;">${money(trf)}</td><td style="${tr}font-weight:800;">${money(total)}</td></tr></table>
                ${h('Ranking de meseras')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">#</th><th style="${th}">Mesera</th><th style="${thr}">Cuentas</th><th style="${thr}">Venta total</th><th style="${thr}">Cuenta promedio</th></tr>
                ${wRank.map((w, i) => `<tr style="page-break-inside:avoid;"><td style="${td}">${i + 1}</td><td style="${td}">${escapeHtmlText(w)}</td><td style="${tr}">${byW[w].n}</td><td style="${tr}">${money(byW[w].t)}</td><td style="${tr}">${money(byW[w].t / byW[w].n)}</td></tr>`).join('') || `<tr><td style="${td}" colspan="5">Sin ventas en mesa</td></tr>`}</table>
                ${h('Lo más vendido')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Platillo</th><th style="${thr}">Piezas</th><th style="${thr}">Importe</th></tr>
                ${Object.keys(byDish).sort((a, b) => byDish[b].q - byDish[a].q).slice(0, 15).map(n => `<tr style="page-break-inside:avoid;"><td style="${td}">${escapeHtmlText(n)}</td><td style="${tr}">${byDish[n].q}</td><td style="${tr}">${money(byDish[n].t)}</td></tr>`).join('')}</table>
                ${h('Detalle de cuentas')}
                <table style="width:100%;border-collapse:collapse;"><tr><th style="${th}">Fecha</th><th style="${th}">Folio</th><th style="${th}">Mesa / Origen</th><th style="${th}">Mesera</th><th style="${th}">Cobro</th><th style="${thr}">Total</th></tr>
                ${sales.map(x => `<tr style="page-break-inside:avoid;"><td style="${td}">${escapeHtmlText(dayKeyOfIso(x.closedAt))} ${escapeHtmlText(x.time || '')}</td><td style="${td}">${escapeHtmlText((x.folioNum ? kitchenNumLabel(x.folioNum) + ' ' : '') + String(x.id))}</td><td style="${td}">${saleIsWeb(x) ? '<b style="color:#0369a1;">WEB</b>' + (saleWebName(x) ? ' · ' + escapeHtmlText(saleWebName(x)) : '') : escapeHtmlText(x.tableName || '')}</td><td style="${td}">${saleIsWeb(x) ? '<b style="color:#7e22ce;">PEDIDO</b>' : escapeHtmlText(x.waiter || '')}</td><td style="${td}">${escapeHtmlText(x.method || 'Efectivo')}</td><td style="${tr}">${money(x.total)}</td></tr>`).join('')}
                <tr><td style="${td}font-weight:800;" colspan="5">TOTAL</td><td style="${tr}font-weight:800;">${money(total)}</td></tr></table>
            </div>`;
        }
        async function confirmWeeklyClose(btn) {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            const list = weeklyCloseCandidates();
            if (!list.length) { closeModal('modal-weekly-close'); return; }
            if (!window.jspdf) { showToast('No cargó el generador de PDF (revisa el internet).', 'error'); return; }
            const cutoff = weekStartISO();
            const days = list.map(s => dayKeyOfIso(s.closedAt)).filter(Boolean).sort();
            // 1) Primero se genera y descarga el PDF; si falla, NO se borra ninguna venta
            const wrap = document.createElement('div');
            wrap.style.cssText = 'position:fixed;left:-10000px;top:0;';
            wrap.innerHTML = weeklyCloseHtml(list);
            document.body.appendChild(wrap);
            const orig = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generando PDF...'; }
            const fileName = 'Cierre_semanal_' + (days[0] || 'antes') + '_a_' + (days[days.length - 1] || 'hoy') + '.pdf';
            try {
                const blob = pargoPdfDesdeHtml(wrap.firstElementChild);
                if (!blob || !blob.size) throw new Error('PDF vacío');
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob); a.download = fileName;
                document.body.appendChild(a); a.click();
                setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
            } catch (e) {
                showToast('No se pudo generar el PDF. Inténtalo de nuevo.', 'error');
                return;
            } finally {
                wrap.remove();
                if (btn) { btn.disabled = false; btn.innerHTML = orig; }
            }
            // 2) PDF descargado: solo se marca el cierre. Las ventas NO se borran (Este mes / Este año siguen completos)
            storeConfig.weeklyReportedUntil = cutoff;
            storeConfig.weeklyCloseAt = new Date().toISOString();
            saveData();
            closeModal('modal-weekly-close');
            try { renderAdminReports(); } catch (e) {}
            showToast('Cierre semanal hecho: PDF descargado. Tus ventas siguen intactas', 'success');
        }
        function maybeOfferWeeklyClose() {
            try {
                if (!isAdminUnlocked || currentRole !== 'admin') return;
                if (localStorage.getItem('juquila_wk_snooze') === localDayKey()) return;
                if (document.querySelector('[id^="modal-"].flex')) return;
                if (!weeklyCloseCandidates().length) return;
                openWeeklyClose(false);
            } catch (e) {}
        }
        setTimeout(maybeOfferWeeklyClose, 6000);
        setInterval(maybeOfferWeeklyClose, 45000);

        // ---- Anular una venta cerrada (solo admin; queda registro) ----
        var _voidSaleId = null;
        function saleFolioLabel(s) { return (s.folioNum ? kitchenNumLabel(s.folioNum) + ' · ' : '') + String(s.id); }
        function openVoidSale(id) {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            const s = salesHistory.find(x => x && x.id === id); if (!s) { showToast('No se encontró la venta', 'warning'); return; }
            _voidSaleId = id;
            const box = document.getElementById('void-sale-info');
            if (box) box.innerHTML = `<div class="flex justify-between gap-2"><b class="text-white">${escapeHtmlText(saleFolioLabel(s))}</b><b class="text-emerald-400">$${(Number(s.total) || 0).toFixed(2)}</b></div><p class="text-slate-400">${escapeHtmlText(s.tableName || '')} · ${escapeHtmlText(s.waiter || '')} · ${escapeHtmlText(s.method || 'Efectivo')} · ${escapeHtmlText(s.time || '')}</p>`;
            const sel = document.getElementById('void-reason-select'), note = document.getElementById('void-reason-note');
            if (sel) sel.selectedIndex = 0; if (note) note.value = '';
            openModal('modal-void-sale');
        }
        function confirmVoidSale() {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            const idx = salesHistory.findIndex(x => x && x.id === _voidSaleId);
            if (idx < 0) { closeModal('modal-void-sale'); return; }
            const sel = (document.getElementById('void-reason-select') || {}).value || 'Otro';
            const note = ((document.getElementById('void-reason-note') || {}).value || '').trim();
            if (sel === 'Otro' && !note) { showToast('Escribe el detalle del motivo', 'warning'); const n = document.getElementById('void-reason-note'); if (n) n.focus(); return; }
            const s = salesHistory[idx];
            if (!Array.isArray(storeConfig.voidLog)) storeConfig.voidLog = [];
            storeConfig.voidLog.unshift({
                id: s.id, folioNum: s.folioNum || 0, tableName: s.tableName || '', waiter: s.waiter || '', method: s.method || 'Efectivo',
                total: Number(s.total) || 0, partial: !!s.partial, closedAt: s.closedAt || '', time: s.time || '',
                items: (s.items || []).map(i => ({ name: i.name, qty: i.qty, price: i.price })),
                voidedAt: new Date().toISOString(), reason: note ? sel + ' · ' + note : sel
            });
            if (storeConfig.voidLog.length > 200) storeConfig.voidLog.length = 200;
            salesHistory.splice(idx, 1);
            setPendingSales(getPendingSales().filter(x => x !== s.id));
            const w = staff.find(st => st.name === s.waiter);
            if (w) { w.salesCount = Math.max(0, (w.salesCount || 0) - 1); w.salesTotal = Math.max(0, (w.salesTotal || 0) - (Number(s.total) || 0)); }
            saveData();
            closeModal('modal-void-sale');
            renderAdminReports();
            try { refreshAllTableViews(); } catch (e) {}
            showToast('Venta ' + s.id + ' anulada y guardada en Ventas anuladas', 'success');
        }
        function openVoidLog() {
            const list = storeConfig.voidLog || [];
            const box = document.getElementById('void-log-list'); if (!box) return;
            const fmt = iso => { const d = new Date(iso); return isFinite(d.getTime()) ? d.toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; };
            box.innerHTML = list.length ? list.map(v => `<div class="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-1"><div class="flex justify-between gap-2"><b class="text-white">${escapeHtmlText(saleFolioLabel(v))} · ${escapeHtmlText(v.tableName || '')}</b><b class="text-rose-300 line-through">$${(Number(v.total) || 0).toFixed(2)}</b></div><p class="text-[11px] text-slate-400">${escapeHtmlText(v.waiter || '')} · ${escapeHtmlText(v.method || '')} · cobrada ${escapeHtmlText(v.time || '')} · anulada ${escapeHtmlText(fmt(v.voidedAt))}</p><p class="text-[11px] text-amber-300">Motivo: ${escapeHtmlText(v.reason || '')}</p></div>`).join('') : '<p class="text-slate-500 text-center py-6">No hay ventas anuladas.</p>';
            openModal('modal-void-log');
        }

        // ---- Borrar todas las ventas: PDF automático + confirmación escrita ----
        function clearSalesData() {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            const n = salesHistory.length, t = salesHistory.reduce((a, x) => a + (Number(x.total) || 0), 0);
            const info = document.getElementById('clear-sales-info');
            if (info) info.innerHTML = `<p class="text-slate-400">Vas a borrar</p><p class="text-white text-base font-black">${n} ${n === 1 ? 'venta' : 'ventas'} · $${t.toFixed(2)}</p>`;
            const inp = document.getElementById('clear-sales-input'); if (inp) inp.value = '';
            onClearSalesInput();
            openModal('modal-clear-sales');
        }
        function onClearSalesInput() {
            const ok = String((document.getElementById('clear-sales-input') || {}).value || '').trim().toUpperCase() === 'BORRAR';
            const b = document.getElementById('clear-sales-btn'); if (!b) return;
            b.disabled = !ok; b.classList.toggle('opacity-40', !ok); b.classList.toggle('cursor-not-allowed', !ok);
        }
        async function confirmClearSales() {
            if (!isAdminUnlocked) { denyNeedsAdmin(); return; }
            if (String((document.getElementById('clear-sales-input') || {}).value || '').trim().toUpperCase() !== 'BORRAR') return;
            // Primero el PDF de todas las ventas; si falla, NO se borra nada
            if (!salesHistory.length) {
                closeModal('modal-clear-sales');
                showToast('No hay ventas para borrar, por eso no se descarga ningún PDF', 'info');
                return;
            }
            {
                const btn = document.getElementById('clear-sales-btn');
                const ok = await downloadSalesPdf(salesHistory, 'Todas las ventas', 'Todas_las_ventas_' + localDayKey() + '.pdf', btn);
                if (!ok) return;
            }
            closeModal('modal-clear-sales');
            doClearSales();
        }
        // Genera y descarga un PDF de resumen de ventas. Devuelve true si se descargó.
        async function downloadSalesPdf(list, title, fileName, btn) {
            if (!window.jspdf) { showToast('No cargó el generador de PDF (revisa el internet). No se borró nada.', 'error'); return false; }
            const wrap = document.createElement('div');
            wrap.style.cssText = 'position:fixed;left:-10000px;top:0;';
            wrap.innerHTML = weeklyCloseHtml(list, title);
            document.body.appendChild(wrap);
            const orig = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generando PDF...'; }
            try {
                const blob = pargoPdfDesdeHtml(wrap.firstElementChild);
                if (!blob || !blob.size) throw new Error('PDF vacío');
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob); a.download = fileName;
                document.body.appendChild(a); a.click();
                setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
                return true;
            } catch (e) {
                showToast('No se pudo generar el PDF. No se borró nada.', 'error');
                return false;
            } finally {
                wrap.remove();
                if (btn) { btn.disabled = false; btn.innerHTML = orig; onClearSalesInput(); }
            }
        }
        function doClearSales() {
            salesHistory = [];
            storeConfig.salesResetAt = new Date().toISOString();
            setPendingSales([]);
            staff.forEach(s => { s.salesCount = 0; s.salesTotal = 0; });
            saveData();
            try { if (window.llvClearHistory) window.llvClearHistory(); } catch (e) {}
            renderAdminReports();
            refreshAllTableViews();
            showToast('Ventas reiniciadas (PDF descargado; los folios siguen igual)', 'info');
        }

        // --- SINCRONIZACIÓN EN LA NUBE (FIREBASE FIRESTORE) ---
        function syncCloudConfigInputs() {
            const cb = document.getElementById('cloud-enabled-checkbox');
            const roomInput = document.getElementById('cloud-room-id');
            const jsonInput = document.getElementById('cloud-firebase-json');
            if (cb) cb.checked = !!cloudConfig.enabled;
            if (roomInput) roomInput.value = cloudConfig.roomId || FIRESTORE_ROOM_DOC;
            if (jsonInput) jsonInput.value = cloudConfig.firebaseJson || '';
        }

        function updateCloudPill(text, active) {
            const badge = document.getElementById('cloud-status-badge');
            if (badge) {
                badge.textContent = active ? '🟢 Conectado' : '🔴 Sin conexión';
                badge.className = active
                    ? 'shrink-0 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'shrink-0 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/30';
            }
            const pill = document.getElementById('cloud-status-pill');
            if (!pill) return;
            pill.textContent = text;
            pill.className = active
                ? "ml-1.5 px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[9px] font-bold"
                : "ml-1.5 px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[9px] font-bold";
        }

        function saveCloudConfigAndConnect() {
            const _cb = document.getElementById('cloud-enabled-checkbox'), _rm = document.getElementById('cloud-room-id'), _js = document.getElementById('cloud-firebase-json');
            if (!_cb || !_rm || !_js) return; // esta pantalla ya no existe: la nube se conecta sola
            const enabled = _cb.checked;
            const roomId = (_rm.value || FIRESTORE_ROOM_DOC).trim();
            const firebaseJson = _js.value.trim();

            cloudConfig = { enabled, roomId, firebaseJson };
            localStorage.setItem('juquila_pro_v3_cloud', JSON.stringify(cloudConfig));

            if (cloudUnsubscribe) {
                try { cloudUnsubscribe(); } catch (e) {}
                cloudUnsubscribe = null;
            }
            cloudDb = null;

            if (!enabled) {
                updateCloudPill('Local', false);
                showToast('Sincronización en la nube desactivada (modo local)', 'info');
                return;
            }

            connectFirebaseCloud(true);
        }

        function connectFirebaseCloud(showFeedback = true) {
            if (typeof firebase === 'undefined' || !cloudConfig.firebaseJson) {
                if (showFeedback) showToast('Ingresa la configuración JSON de Firebase', 'warning');
                return;
            }

            try {
                const parsed = JSON.parse(cloudConfig.firebaseJson);
                const appName = `juquila_${cloudConfig.roomId}`;
                const existingApp = firebase.apps.find(a => a.name === appName);
                const app = existingApp || firebase.initializeApp(parsed, appName);
                cloudDb = app.firestore();

                const docRef = cloudDb.collection('gastropos_rooms').doc(cloudConfig.roomId);
                updateCloudPill('Nube Activa', true);

                cloudUnsubscribe = docRef.onSnapshot((snap) => {
                    if (!snap.exists) return;
                    const data = snap.data();
                    if (!data) return;

                    flushLocalBeforeCloud();
                    isApplyingCloudUpdate = true;
                    const previousTables = tables;
                    if (Array.isArray(data.tables)) tables = mergeIncomingTables(data.tables);
                    if (Array.isArray(data.staff)) staff = data.staff;
                    if (Array.isArray(data.catalog)) {
                        catalog = data.catalog.map(p => ({ ...p, available: p.available !== false }));
                    }
                    if (Array.isArray(data.salesHistory) && salesColBroken) {
                        salesHistory = mergeCloudSales(data.salesHistory, data.storeConfig).list;
                    } else if (Array.isArray(data.salesHistory)) absorbLegacySales(data.salesHistory, data.storeConfig);
                    if (!SPLIT_ON) salesDocSeen = true;
                    if (data.storeConfig) {
                        storeConfig = { ...INITIAL_STORE_CONFIG, ...data.storeConfig };
                        syncStoreConfigInputs();
                    }

                    detectTableAlerts(previousTables);

                    saveData(true);
                    populateWaitressSessionSelect();
                    refreshAllTableViews();
                    renderAdminStaff();
                    renderAdminCatalog();
                    renderAdminReports();
                    populatePrintDropdown();
                    isApplyingCloudUpdate = false;
                });

                if (showFeedback) showToast(`Conectado a la nube en "${cloudConfig.roomId}"`, 'success');
            } catch (e) {
                try { console.error('[Nube] no se pudo guardar:', e); } catch (_) {}
                updateCloudPill('Error Nube', false);
                if (showFeedback) showToast('JSON de Firebase inválido o sin conexión', 'error');
            }
        }

        async function pushLocalStateToCloud(silent = false) {
            if (!cloudDb || !cloudConfig.enabled) {
                if (!silent) showToast('Primero activa y conecta Firebase en la pestaña Nube', 'warning');
                return;
            }

            try {
                await cloudDb.collection('gastropos_rooms').doc(cloudConfig.roomId).set({
                    tables,
                    staff,
                    catalog,
                    salesHistory,
                    storeConfig,
                    updatedAt: new Date().toISOString()
                }, { merge: true });

                if (!silent) showToast('Datos locales respaldados en la nube', 'success');
            } catch (e) {
                if (!silent) showToast('No se pudo subir el respaldo a la nube', 'error');
            }
        }

        // --- SINCRONIZACIÓN EN TIEMPO REAL CON FIRESTORE ---

        function initFirebaseSync() {
            if (new URLSearchParams(location.search).get('vista') === 'llevar') return;
            if (String(FIREBASE_CONFIG.apiKey).startsWith('PEGA_')) {
                updateCloudPill('Local', false);
                return;
            }
            if (typeof firebase === 'undefined') {
                updateCloudPill('Local', false);
                return;
            }
            try {
                const appName = 'juquila_pos_cloud';
                const existingApp = firebase.apps.find(a => a.name === appName);
                const app = existingApp || firebase.initializeApp(FIREBASE_CONFIG, appName);
                const _db = app.firestore();
                const _gated = AUTH_ON && !customerLockedMesaCode;
                if (!_gated) cloudDb = _db;
                if (!existingApp) {
                    try { _db.enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch (e) {}
                }

                const startSync = () => {
                cloudDb = _db;
                const docRef = cloudDb.collection('gastropos_rooms').doc(FIRESTORE_ROOM_DOC);
                updateCloudPill(navigator.onLine ? 'Nube Activa' : 'Sin internet', navigator.onLine);

                if (cloudUnsubscribe) {
                    try { cloudUnsubscribe(); } catch (e) {}
                }

                cloudUnsubscribe = docRef.onSnapshot({ includeMetadataChanges: true }, (snap) => {
                    // Ignorar el "eco" de nuestros propios cambios aún no confirmados: traía datos viejos y hacía desaparecer lo recién agregado
                    if (snap.metadata && snap.metadata.hasPendingWrites) return;
                    // Si este teléfono hizo cambios sin internet, no dejar que la nube los pise antes de subirlos
                    if (!customerLockedMesaCode && localStorage.getItem('juquila_offline_dirty') === '1') return;
                    if (!snap.exists) {
                        if (customerLockedMesaCode) {
                            cloudSyncStatus = { state: 'error', msg: 'El restaurante aún no ha publicado datos' };
                            renderCustomerView();
                            return;
                        }
                        pushStateToFirestore(true);
                        return;
                    }
                    const data = snap.data();
                    if (!data) return;
                    // Mismo dato que ya aplicamos (solo cambió el estado de confirmación): no se vuelve a pintar todo
                    if (data.updatedAt && data.updatedAt === lastCloudAppliedAt) return;
                    lastCloudAppliedAt = data.updatedAt || '';
                    cloudSyncStatus = { state: 'ok', msg: 'En vivo' };

                    flushLocalBeforeCloud();
                    isApplyingCloudUpdate = true;
                    try {
                    const previousTables = tables;
                    if (Array.isArray(data.tables)) tables = mergeIncomingTables(data.tables);
                    if (Array.isArray(data.staff)) staff = data.staff;
                    if (Array.isArray(data.catalog)) {
                        catalog = data.catalog.map(p => ({ ...p, available: p.available !== false }));
                    }
                    if (!SPLIT_ON) salesDocSeen = true;
                    if (!customerLockedMesaCode) scheduleSalesSync();
                    if (Array.isArray(data.salesHistory) && !salesColBroken) absorbLegacySales(data.salesHistory, data.storeConfig);
                    else if (Array.isArray(data.salesHistory)) {
                        const _ms = mergeCloudSales(data.salesHistory, data.storeConfig);
                        salesHistory = _ms.list;
                        // Si este dispositivo tiene ventas que la nube no trae, se vuelven a subir
                        if (_ms.pushBack && !customerLockedMesaCode) setTimeout(() => { try { pushStateToFirestore(true); } catch (e) {} }, 500);
                    }
                    if (data.storeConfig) {
                        storeConfig = { ...INITIAL_STORE_CONFIG, ...data.storeConfig };
                        syncStoreConfigInputs();
                        updateSoundToggleUI();
                    }

                    detectTableAlerts(previousTables);

                    saveData(true);
                    populateWaitressSessionSelect();
                    refreshAllTableViews();
                    renderAdminStaff();
                    renderAdminCatalog();
                    renderAdminReports();
                    populatePrintDropdown();
                    } catch (e) { console.error('Error aplicando datos de la nube', e); }
                    finally { isApplyingCloudUpdate = false; }
                }, (err) => {
                    updateCloudPill('Local', false);
                    const code = (err && err.code) ? err.code : 'error';
                    cloudSyncStatus = { state: 'error', msg: 'Sin conexión con el restaurante (' + code + ')' };
                    if (customerLockedMesaCode) renderCustomerView();
                    else showToast('No se pudo leer la nube (' + code + '). Revisa las reglas de Firestore.', 'error');
                });
                // Datos privados (meseras, ventas, clave admin): solo el personal con sesión los lee
                if (SPLIT_ON && !customerLockedMesaCode) {
                    if (window.__privUnsub) { try { window.__privUnsub(); } catch (e) {} }
                    window.__privUnsub = privRef().onSnapshot({ includeMetadataChanges: true }, (psnap) => {
                        if (psnap.metadata && psnap.metadata.hasPendingWrites) return;
                        if (localStorage.getItem('juquila_offline_dirty') === '1') return;
                        if (!psnap.exists) return; // aún no migrado: el primer guardado lo crea
                        applyPrivateCloudData(psnap.data());
                    }, (err) => { showToast('No se pudieron leer los datos privados (' + ((err && err.code) || 'error') + '). Revisa las reglas de Firestore.', 'error'); });
                }
                };

                if (_gated) {
                    const auth = app.auth();
                    window.__fbAuth = auth;
                    let _started = false;
                    updateCloudPill('Inicia sesión', false);
                    auth.onAuthStateChanged((user) => {
                        cloudAuthUser = user || null;
                        const ov = document.getElementById('staff-login-overlay');
                        if (user) {
                            if (ov) ov.style.display = 'none';
                            if (!_started) { _started = true; startSync(); }
                            // ¿Es la cuenta de administrador? Entonces también abre el panel de Admin (un solo inicio de sesión)
                            window.__checkAdminRole = (user) => {
                            window.__rolesErr = ''; window.__rolesDone = false;
                            const _ck = 'juquila_is_admin_' + user.uid;
                            const _applyAdmin = () => {
                                if (cloudIsAdmin && !isAdminUnlocked && adminGateNeeded()) {
                                    if (window.__justSignedIn) { window.__justSignedIn = false; showToast('Cuenta verificada ✔ Ahora escribe tu usuario y clave de administración', 'success'); }
                                    const _a = document.getElementById('admin-user-input'); if (_a) _a.focus();
                                    const _er = document.getElementById('admin-auth-error'); if (_er) _er.classList.add('hidden');
                                }
                                else if (!cloudIsAdmin && adminGateNeeded()) showAdminAuthError(window.__rolesErr ? ('No se pudo comprobar que eres administrador (' + window.__rolesErr + '). Revisa que las reglas de Firestore estén publicadas.') : 'Esta cuenta no es de administrador. Entra con la cuenta de admin.');
                            };
                            _db.collection('gastropos_roles').doc('staff').get().then((rs) => {
                                const d = rs.exists ? rs.data() : null;
                                cloudIsAdmin = !!(d && Array.isArray(d.admins) && user.email && d.admins.map(x => String(x).toLowerCase()).indexOf(String(user.email).toLowerCase()) !== -1);
                                try { localStorage.setItem(_ck, cloudIsAdmin ? '1' : '0'); } catch (e) {}
                                window.__rolesDone = true;
                                _applyAdmin();
                            }).catch((re) => {
                                window.__rolesErr = (re && (re.code || re.message)) || 'error';
                                // Sin internet: se usa lo último que se comprobó en este teléfono (las reglas siguen protegiendo los datos)
                                try { cloudIsAdmin = localStorage.getItem(_ck) === '1'; } catch (e) { cloudIsAdmin = false; }
                                window.__rolesDone = true;
                                _applyAdmin();
                            });
                            };
                            window.__checkAdminRole(user);
                        } else {
                            if (adminGateNeeded()) {
                                // Pantalla principal (admin): el login es el panel con el logo
                                const mm = document.getElementById('modal-admin-auth');
                                if (!mm || mm.classList.contains('hidden')) { try { openAdminAuthModal('login'); } catch (e) { showStaffLogin(auth); } }
                            } else {
                                showStaffLogin(auth);
                            }
                        }
                    });
                } else {
                    startSync();
                }
            } catch (e) {
                updateCloudPill('Local', false);
            }
        }

        async function forcePushToCloud() {
            if (!cloudDb) {
                showToast('Todavía no hay conexión con la nube', 'warning');
                return;
            }
            if (!confirm('Esto reemplaza los datos de la nube con los de este dispositivo. ¿Continuar?')) return;
            try {
                await pubRef().set(cloudPublicPayload(tables), { merge: true });
                if (SPLIT_ON) await privRef().set(cloudPrivatePayload(), { merge: true });
                showToast('Datos enviados a la nube', 'success');
            } catch (e) {
                showToast('No se pudo enviar (' + ((e && e.code) ? e.code : 'error') + ')', 'error');
            }
        }

        // Peso aproximado del documento de la nube (Firestore: máximo 1 MB por documento)
        function cloudDocBytes() { try { return JSON.stringify({ tables, staff, catalog, salesHistory: salesColBroken ? salesHistory : [], storeConfig }).length; } catch (e) { return 0; } }
        function updateCloudSizeBadge() {
            const el = document.getElementById('cloud-size-badge');
            if (!el) return;
            const kb = Math.round(cloudDocBytes() / 1024), pct = Math.round(kb / 1024 * 100);
            el.textContent = 'Nube: ' + kb + ' KB de 1024 (' + pct + '%)' + (salesColBroken ? '' : ' · ventas aparte');
            el.className = 'px-2.5 py-1 rounded-full text-[11px] font-black border ' + (pct >= 90 ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' : pct >= 70 ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-800 text-slate-300 border-slate-600');
        }
        // Si el documento se acerca al límite, se quitan primero los comprobantes (fotos) de las ventas más antiguas
        function compactForCloud() {
            const LIMIT = 800 * 1024;
            let bytes = cloudDocBytes();
            if (bytes <= LIMIT) return bytes;
            let n = 0;
            for (let i = salesHistory.length - 1; i >= 0 && bytes > LIMIT; i--) {
                const sl = salesHistory[i];
                if (sl && sl.proof) { bytes -= sl.proof.length; sl.proof = ''; sl.proofRemoved = true; n++; }
            }
            if (n) {
                try { localStorage.setItem('juquila_pro_v3_sales', JSON.stringify(salesHistory)); } catch (e) {}
                showToast('La nube se estaba llenando: se quitaron ' + n + ' fotos de comprobantes antiguos (las ventas siguen). Descarga tus PDF de cierre en Caja.', 'warning');
            }
            return bytes;
        }
        let __pushRunning = false, __pushAgain = false;
        async function pushStateToFirestore(silent = false) {
            if (!cloudDb) return;
            if (AUTH_ON && !customerLockedMesaCode && !cloudAuthUser) return;
            if (__pushRunning) { __pushAgain = true; return; }
            __pushRunning = true;
            try {
                const bytes = compactForCloud();
                updateCloudSizeBadge();
                if (bytes > 980 * 1024) {
                    updateCloudPill('Nube llena', false);
                    const now = Date.now();
                    if (now - lastCloudErrorToastAt > 15000) {
                        lastCloudErrorToastAt = now;
                        showToast(salesColBroken
                            ? 'La nube está llena (' + Math.round(bytes / 1024) + ' KB de 1024). Revisa en Firebase la regla de "ventas" para que las ventas se guarden aparte; mientras, los cambios no se guardan.'
                            : 'La nube está llena (' + Math.round(bytes / 1024) + ' KB de 1024) por fotos del menú, meseras o logo. Quita o cambia algunas fotos; mientras, los cambios no se guardan.', 'error');
                    }
                    return;
                }
                const ref = cloudDb.collection('gastropos_rooms').doc(FIRESTORE_ROOM_DOC);
                const isCust = !!customerLockedMesaCode;
                // El cliente (QR) solo escribe mesas; nunca menú, ventas ni configuración
                const build = (tbls) => (SPLIT_ON && isCust) ? { tables: tbls, updatedAt: new Date().toISOString() } : cloudPublicPayload(tbls);
                let done = false;
                if (navigator.onLine !== false && typeof cloudDb.runTransaction === 'function' && (!isCust || SPLIT_ON)) {
                    try {
                        await cloudDb.runTransaction(async (tx) => {
                            const snap = await tx.get(ref);
                            const cloudTables = snap.exists && snap.data() ? snap.data().tables : null;
                            const merged = Array.isArray(cloudTables) ? mergeTablesByStamp(tables, cloudTables) : tables;
                            stripTableItemImages(merged);
                            tx.set(ref, build(merged), { merge: true });
                        });
                        done = true;
                    } catch (te) { done = false; }
                }
                if (!done) await ref.set(build(tables), { merge: true });
                if (SPLIT_ON && !isCust) await privRef().set(cloudPrivatePayload(), { merge: true });
                updateCloudPill('Nube Activa', true);
                if (!isCust) scheduleSalesSync();
            } catch (e) {
                updateCloudPill('Error Nube', false);
                const now = Date.now();
                if (now - lastCloudErrorToastAt > 15000) {
                    lastCloudErrorToastAt = now;
                    showToast('No se pudo guardar en la nube (' + ((e && e.code) ? e.code : ((e && e.message) ? String(e.message).slice(0, 90) : 'error')) + '). Los clientes no verán los cambios.', 'error');
                }
            } finally {
                __pushRunning = false;
                if (__pushAgain) { __pushAgain = false; setTimeout(() => { try { pushStateToFirestore(true); } catch (e) {} }, 50); }
            }
        }

        // --- RESPALDO MANUAL (descargar / restaurar) ---
        function exportBackup() {
            try {
                const cfg = Object.assign({}, storeConfig); delete cfg.adminAuth;
                const data = { app: 'pargo-pos', version: 1, exportedAt: new Date().toISOString(), tables, staff, catalog, salesHistory, storeConfig: cfg };
                const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'respaldo-pos-' + localDayKey() + '.json';
                document.body.appendChild(a); a.click();
                setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
                showToast('Respaldo descargado. Guárdalo en un lugar seguro: incluye claves de las meseras.', 'success');
            } catch (e) { showToast('No se pudo crear el respaldo', 'error'); }
        }
        // Respaldo ligero: SOLO ventas (sin meseras, claves, mesas ni menú)
        function exportSalesOnlyBackup() {
            try {
                if (!salesHistory || salesHistory.length === 0) { showToast('No hay ventas registradas para guardar', 'warning'); return; }
                const data = { app: 'pargo-pos-ventas', version: 1, exportedAt: new Date().toISOString(), salesHistory };
                const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'ventas-pos-' + localDayKey() + '.json';
                document.body.appendChild(a); a.click();
                setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
                showToast('Ventas descargadas (' + salesHistory.length + '). Este archivo no sirve para restaurar el sistema.', 'success');
            } catch (e) { showToast('No se pudieron descargar las ventas', 'error'); }
        }
        function importBackup(input) {
            const f = input && input.files && input.files[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () => {
                try {
                    const d = JSON.parse(r.result);
                    if (d && d.app === 'pargo-pos-ventas') { showToast('Este archivo solo trae ventas. Para restaurar usa un respaldo completo (respaldo-pos-...json)', 'warning'); return; }
                    if (!d || d.app !== 'pargo-pos' || !Array.isArray(d.tables) || !Array.isArray(d.salesHistory)) throw new Error('formato');
                    if (!confirm('Esto REEMPLAZA mesas, meseras, menú y ventas de este equipo y de la nube con el respaldo del ' + String(d.exportedAt || '').slice(0, 10) + '. ¿Continuar?')) return;
                    const keepAuth = storeConfig.adminAuth;
                    tables = d.tables;
                    if (Array.isArray(d.staff)) staff = d.staff;
                    if (Array.isArray(d.catalog)) catalog = d.catalog;
                    salesHistory = d.salesHistory;
                    storeConfig = Object.assign({}, INITIAL_STORE_CONFIG, d.storeConfig || {});
                    if (keepAuth) storeConfig.adminAuth = keepAuth;
                    saveData();
                    showToast('Respaldo restaurado', 'success');
                    setTimeout(() => location.reload(), 800);
                } catch (e) { showToast('El archivo no es un respaldo válido de este sistema', 'error'); }
            };
            r.readAsText(f);
            input.value = '';
        }

        // --- MODO 3: VISTA CLIENTE ---
        function populateCustomerDropdown() {
            const select = document.getElementById('customer-table-select');
            if (!select) return;
            const prevVal = select.value;
            select.innerHTML = '';
            tables.forEach(t => {
                select.innerHTML += `<option value="${t.id}">${t.name} (${getTableStatusLabel(t.status)})</option>`;
            });
            if (prevVal && tables.some(t => String(t.id) === String(prevVal))) {
                select.value = prevVal;
            }
        }

        function customerMenuCardHtml(prod) {
            const available = isItemAvailable(prod);
            return `
                    <div class="cv-dish bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden ${available ? '' : 'opacity-70'}">
                        <div class="relative cursor-zoom-in dish-frame" style="${dishBgStyle(prod.image)}" onclick="dishZoomSku('${prod.sku}')">
                            <img src="${escapeHtmlText(prod.image || '')}" loading="lazy" class="dish-fit ${available ? '' : 'grayscale'}" onerror="this.onerror=null;this.src=menuIcon('${prod.category}')">
                            <div class="absolute top-1.5 left-1.5">${dishBadge(dishNum(prod))}</div>
                            <span class="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-md text-[9px] font-extrabold ${available ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'}">${available ? 'Disponible' : 'Agotado'}</span>
                        </div>
                        <div class="p-2.5 space-y-0.5">
                            <p class="text-xs font-bold text-white leading-tight">${escapeHtmlText(prod.name)}</p>
                            ${prod.desc ? `<p class="text-[10px] text-slate-400 leading-snug line-clamp-2">${escapeHtmlText(prod.desc)}</p>` : ''}
                            <p class="text-sm font-black text-emerald-400">$${prod.price.toFixed(2)}</p>
                        </div>
                    </div>`;
        }
        function customerMenuBodyHtml() {
            const cats = MENU_CATEGORIES.filter(c => catalog.some(p => p.category === c.key));
            const active = (customerCatFilter !== 'all' && cats.some(c => c.key === customerCatFilter)) ? customerCatFilter : 'all';
            const chip = (key, label, count) => `<button type="button" onclick="setCustomerCat('${key}')" class="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${active === key ? 'bg-orange-500 text-slate-950 border-orange-400' : 'bg-slate-950 text-slate-300 border-slate-700'}">${label} <span class="opacity-70">${count}</span></button>`;
            const chips = chip('all', 'Todos', catalog.length) + cats.map(c => chip(c.key, c.emoji + ' ' + c.label, catalog.filter(p => p.category === c.key).length)).join('');
            const q = String(customerNumQ || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            let list = catalogByNumber();
            if (q) list = /^\d+$/.test(q) ? list.filter(p => String(dishNum(p)) === q) : list.filter(p => (p.name + ' ' + (p.desc || '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(q) !== -1);
            else if (active !== 'all') list = list.filter(p => p.category === active);
            return `<div class="sticky top-0 z-10 py-1.5 bg-slate-950/95 flex gap-1.5 overflow-x-auto">${chips}</div>
                    <div class="grid grid-cols-2 gap-2.5 pt-1">${list.map(customerMenuCardHtml).join('') || '<p class="col-span-2 text-center text-slate-500 text-xs py-8">No encontramos ese platillo</p>'}</div>`;
        }
        function refreshCustomerMenuBody() { const b = document.getElementById('customer-menu-body'); if (b) b.innerHTML = customerMenuBodyHtml(); }
        function setCustomerCat(key) { customerCatFilter = key; customerNumQ = ''; const i = document.getElementById('customer-num-input'); if (i) i.value = ''; refreshCustomerMenuBody(); }
        function setCustomerNumQ(v) { customerNumQ = v; refreshCustomerMenuBody(); }
        // --- VISTA CLIENTE: varios teléfonos a la vez (4 por fila; el 5.º y los demás van abajo) ---
        function setCustomerGridMode(on) {
            customerGridMode = !!on;
            renderCustomerView();
        }
        function openCustomerTableFromGrid(id) {
            const sel = document.getElementById('customer-table-select');
            if (sel) sel.value = String(id);
            setCustomerGridMode(false);
        }
        function customerMiniPhoneHtml(t) {
            const total = t.items.reduce((s, i) => s + (i.price * i.qty), 0);
            const stMap = { free: ['Disponible', 'text-slate-400', 'bg-slate-800'], paying: ['Pidió la cuenta', 'text-amber-300', 'bg-amber-500/20'] };
            const st = stMap[t.status] || ['En consumo', 'text-emerald-300', 'bg-emerald-500/15'];
            const rows = t.items.length === 0
                ? `<div class="cm-empty"><i class="fa-solid fa-bowl-food"></i><p>Sin platillos aún</p></div>`
                : t.items.map(i => `
                    <div class="cm-item flex items-center gap-2 p-1.5">
                        ${dishImgHtml(i, 'w-11 h-11 rounded-lg')}
                        <div class="min-w-0 flex-1">
                            <p class="text-[10px] font-bold text-white leading-tight">${dishBadge(dishNumByItem(i))}${escapeHtmlText(i.name)}</p>
                            ${i.notes ? `<p class="text-[9px] text-orange-300 italic leading-tight">Nota: ${escapeHtmlText(i.notes)}</p>` : ''}
                            <p class="text-[10px] text-slate-400">$${i.price.toFixed(2)} c/u · total ${i.qty}</p>
                        </div>
                        <span class="text-[11px] font-black text-emerald-400 whitespace-nowrap">$${(i.price * i.qty).toFixed(0)}</span>
                    </div>`).join('');
            const kitchen = customerKitchenHtml(t);
            const lg = escapeHtmlText(storeConfig.logo || window._defaultLogoSrc || 'logo.jpg');
            return `
                <div class="cust-mini-phone cm-phone flex flex-col w-full max-w-[250px] mx-auto overflow-hidden" style="height:400px">
                    <div class="cm-bar shrink-0">
                        <img src="${lg}" alt="">
                        <div class="min-w-0 flex-1">
                            <b class="truncate">${escapeHtmlText(storeConfig.businessName || ('' + NEG.nombre + ''))}</b>
                            <span class="cm-st ${t.status}">${st[0]}</span>
                        </div>
                        <span class="cm-mesa">${escapeHtmlText(t.name)}</span>
                    </div>
                    <div class="cust-mini-scroll cm-body flex-1 min-h-0 overflow-y-auto overscroll-contain p-2.5 space-y-1.5" data-tid="${t.id}" data-pane="cuenta">
                        <div class="text-center pb-1">
                            <h3 class="cm-title">Tu cuenta en vivo</h3>
                            ${t.status === 'free' ? '<p class="cm-sub">Mesa disponible</p>' : '<div class="cm-waiter">' + staffAvatarHtml(t.waiter, 26) + '<span>Te atiende<b>' + escapeHtmlText(t.waiter || '—') + '</b></span></div>'}
                        </div>
                        <p class="cm-h">Lo que has pedido</p>
                        ${rows}
                    </div>
                    ${kitchen ? `<div class="px-2 pt-1.5 pb-1 cm-body border-t shrink-0 cust-mini-kitchen" style="border-color:#5a2418">${kitchen}</div>` : ''}
                    <div class="cm-total shrink-0">
                        <span>Total a pagar</span>
                        <b>$${total.toFixed(2)}</b>
                    </div>
                </div>`;
        }
        function sizeCustomerGrid() {
            const grid = document.getElementById('customer-grid');
            const sec = document.getElementById('role-view-customer');
            if (!grid || !sec || grid.classList.contains('hidden') || !grid.offsetParent) return;
            // Cada teléfono mide lo que cabe en la pantalla (de donde empieza hasta el borde de abajo):
            // se ve completo con su total, y la 2.ª fila queda abajo y solo aparece al bajar
            const top = grid.getBoundingClientRect().top + sec.scrollTop;
            const h = Math.max(300, Math.floor(window.innerHeight - top - 12));
            grid.querySelectorAll('.cust-mini-phone').forEach(el => { el.style.height = h + 'px'; });
        }
        (function () {
            let ro = null;
            function hook() {
                const sec = document.getElementById('role-view-customer');
                if (!sec || ro || typeof ResizeObserver === 'undefined') return;
                ro = new ResizeObserver(function () { try { sizeCustomerGrid(); } catch (e) {} });
                ro.observe(sec);
            }
            if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
        })();
        function renderCustomerGrid() {
            const grid = document.getElementById('customer-grid');
            const frame = document.getElementById('customer-phone-frame');
            const sel = document.getElementById('customer-table-select');
            const sim = document.getElementById('customer-sim-selector');
            const sec = document.getElementById('role-view-customer');
            const on = !customerLockedMesaCode && customerGridMode;
            if (grid) grid.classList.toggle('hidden', !on);
            if (frame) frame.style.display = on ? 'none' : '';
            if (sel) sel.style.display = on ? 'none' : '';
            if (sim) sim.style.display = on ? 'none' : '';
            if (sec) { sec.style.justifyContent = on ? 'flex-start' : ''; sec.style.paddingTop = on ? '0.5rem' : ''; }
            const btn = document.getElementById('customer-grid-toggle');
            if (btn) btn.innerHTML = on ? '<i class="fa-solid fa-expand mr-1"></i>Ver una sola mesa' : '<i class="fa-solid fa-table-cells-large mr-1"></i>Ver todas las mesas';
            if (on && grid) {
                const sig = JSON.stringify([tables, catalog.map(p => [p.sku, p.available, p.price, p.name, p.category]), storeConfig.businessName]);
                if (sig !== _custGridSig || !grid.children.length) {
                    _custGridSig = sig;
                    const keep = {};
                    grid.querySelectorAll('.cust-mini-scroll').forEach(el => { keep[el.getAttribute('data-tid') + el.getAttribute('data-pane')] = el.scrollTop; });
                    grid.innerHTML = tables.map(t => customerMiniPhoneHtml(t)).join('');
                    grid.querySelectorAll('.cust-mini-scroll').forEach(el => { const v = keep[el.getAttribute('data-tid') + el.getAttribute('data-pane')]; if (v) el.scrollTop = v; });
                }
                sizeCustomerGrid();
                setTimeout(sizeCustomerGrid, 60);
            }
            return on;
        }
        window.addEventListener('resize', function () { try { sizeCustomerGrid(); } catch (e) {} });
        function renderCustomerView() {
            if (renderCustomerGrid()) return;
            const table = getCustomerTable();
            const container = document.getElementById('customer-mobile-content');
            const footer = document.getElementById('customer-mobile-footer');

            { const _hm = document.getElementById('header-table-name'); if (_hm) _hm.textContent = table ? table.name : ''; }
            { const _pm = document.getElementById('customer-phone-mesa'); if (_pm) _pm.textContent = table ? table.name : ''; }
            if (!table) {
                container.innerHTML = `<div class="py-10 text-center text-slate-400 text-xs">Cargando tu mesa… si tarda, avisa a tu mesera.</div>`;
                footer.innerHTML = '';
                return;
            }
            { const _g = customerSessionGate(table);
              if (_g === 'needpin') { const _hasPin = document.getElementById('customer-join-pin'); if (!_hasPin) container.innerHTML = customerPinGateHtml(table); footer.innerHTML = ''; return; }
              if (_g === 'ended' || _g === 'ended-free') { const _fw = document.getElementById('customer-farewell'); const _ls = customerLastSale(table); if (!_fw || _fw.getAttribute('data-join') !== (table.status !== 'free' ? '1' : '0') || _fw.getAttribute('data-tk') !== (_ls ? _ls.id : '')) container.innerHTML = customerFarewellHtml(table); if (_ls) setTimeout(function () { askCustomerTicket(_ls); }, 700); footer.innerHTML = ''; return; } }

            const total = table.items.reduce((s, i) => s + (i.price * i.qty), 0);
            // Copia local de SU cuenta: con las ventas en el documento privado el celular del cliente ya no las puede leer,
            // así que su ticket se arma con esto cuando la mesa se cobra.
            try {
                if (table.status !== 'free' && table.items.length && table.sid) {
                    localStorage.setItem('juquila_csnap_' + String(table.code || table.id), JSON.stringify({
                        sid: table.sid, at: new Date().toISOString(), tableName: table.name, guests: table.guests || 0, waiter: table.waiter || '',
                        folioN: table.folioN || 0, method: table.payMethod || '',
                        items: table.items.map(i => ({ sku: i.sku, name: i.name, price: i.price, qty: i.qty, notes: '' })), total: total
                    }));
                }
            } catch (e) {}

            let itemsHtml = '';
            if (table.items.length === 0) {
                itemsHtml = `
                    <div class="py-8 text-center text-slate-500 bg-slate-900/50 rounded-2xl border border-slate-800/70">
                        <i class="fa-solid fa-bowl-food text-3xl mb-2 text-slate-700"></i>
                        <p class="text-xs font-semibold">No hay platillos ordenados en esta mesa aún.</p>
                        <p class="text-[10px] text-slate-600 mt-1">${table.status === 'free' ? 'Esta mesa aún no ha sido abierta por una mesera.' : `Tu mesera asignada (${table.waiter}) registrará tu orden pronto.`}</p>
                    </div>
                `;
            } else {
                table.items.forEach(item => {
                    itemsHtml += `
                        <div class="cv-item flex items-center justify-between bg-slate-900 p-3 rounded-2xl border border-slate-800">
                            <div class="flex items-center gap-3">
                                ${dishImgHtml(item, 'w-14 rounded-xl')}
                                <div>
                                    <h5 class="text-xs font-bold text-white">${dishBadge(dishNumByItem(item))}${escapeHtmlText(item.name)}</h5>
                                    <p class="text-[10px] text-slate-400">$${item.price.toFixed(2)} c/u · total ${item.qty}</p>
                                    ${itemNotesHtml(table, item)}
                                    <div>${getConfirmedQty(item) > 0 ? `<span class="inline-block mt-0.5 mr-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"><i class="fa-solid fa-lock"></i> ${getConfirmedQty(item)} confirmado${getConfirmedQty(item) > 1 ? 's' : ''}</span>` : ''}${getPendingQty(item) > 0 ? `<span class="inline-block mt-0.5 mr-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">+${getPendingQty(item)} por confirmar</span>` : ''}${itemKitchenBadgesHtml(table, item)}</div>
                                </div>
                            </div>
                            <span class="text-xs font-black text-emerald-400">$${(item.price * item.qty).toFixed(2)}</span>
                        </div>
                    `;
                });
            }

            const menuStatusHtml = catalogByNumber().map(prod => {
                const available = isItemAvailable(prod);
                return `
                    <div class="cv-dish bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden ${available ? '' : 'opacity-70'}">
                        <div class="relative cursor-zoom-in dish-frame" style="${dishBgStyle(prod.image)}" onclick="dishZoomSku('${prod.sku}')">
                            <img src="${escapeHtmlText(prod.image || '')}" loading="lazy" class="dish-fit ${available ? '' : 'grayscale'}" onerror="this.onerror=null;this.onerror=null;this.src=menuIcon('${prod.category}')">
                            <div class="absolute top-1.5 left-1.5">${dishBadge(dishNum(prod))}</div>
                            <span class="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-md text-[9px] font-extrabold ${available ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'}">${available ? 'Disponible' : 'Agotado'}</span>
                        </div>
                        <div class="p-2.5 space-y-0.5">
                            <p class="text-xs font-bold text-white leading-tight">${escapeHtmlText(prod.name)}</p>
                            ${prod.desc ? `<p class="text-[10px] text-slate-400 leading-snug line-clamp-2">${escapeHtmlText(prod.desc)}</p>` : ''}
                            <p class="text-sm font-black text-emerald-400">$${prod.price.toFixed(2)}</p>
                        </div>
                    </div>
                `;
            }).join('');

            let transferCustomerHtml = '';
            if (table.payMethod === 'Transferencia' && table.items.length > 0) {
                const bank = (storeConfig.bankName || '').trim();
                const holder = (storeConfig.bankHolder || '').trim();
                const clabe = (storeConfig.bankClabe || '').trim();
                const tst = transferStatusOf(table);
                const tp = table.transferProof;
                const uploadBtn = (label) => `
                    <label class="block w-full text-center cursor-pointer py-3 bg-sky-600 hover:bg-sky-500 text-white font-extrabold rounded-2xl text-xs">
                        <i class="fa-solid fa-camera mr-1.5"></i>${label}
                        <input type="file" accept="image/*" onchange="uploadTransferProof(event)" class="hidden">
                    </label>`;
                let proofBlock;
                if (tst === 'confirmed') {
                    proofBlock = `<div class="bg-emerald-500/15 border border-emerald-500/40 rounded-2xl p-3 text-xs font-bold text-emerald-200"><i class="fa-solid fa-circle-check mr-1.5"></i>¡Pago confirmado! Tu mesera ya puede cerrar tu cuenta.</div>`;
                } else if (tst === 'pending') {
                    proofBlock = `
                        <div class="bg-amber-500/15 border border-amber-500/40 rounded-2xl p-3 space-y-2">
                            <p class="text-xs font-bold text-amber-200"><i class="fa-solid fa-hourglass-half mr-1.5"></i>Comprobante enviado. Esperando confirmación del restaurante…</p>
                            ${tp && tp.image ? `<img src="${tp.image}" onclick="openCustomerProof()" alt="Tu comprobante" class="w-full max-h-40 object-contain rounded-xl bg-white cursor-zoom-in">` : ''}
                        </div>
                        ${uploadBtn('Cambiar comprobante')}`;
                } else {
                    proofBlock = `
                        ${tst === 'rejected' ? `<div class="bg-rose-500/15 border border-rose-500/40 rounded-2xl p-3 text-xs font-bold text-rose-200"><i class="fa-solid fa-circle-xmark mr-1.5"></i>No pudimos validar tu comprobante. Súbelo de nuevo, por favor.</div>` : ''}
                        ${uploadBtn('SUBIR MI COMPROBANTE')}
                        <p class="text-[10px] text-slate-500 text-center">Toma o elige una captura del comprobante de tu banco.</p>`;
                }
                transferCustomerHtml = `
                    <div class="bg-sky-950/40 border border-sky-500/30 p-4 rounded-2xl space-y-2.5">
                        <p class="text-xs font-extrabold text-sky-200"><i class="fa-solid fa-building-columns mr-1.5"></i>Pagarás por transferencia</p>
                        ${(bank || holder || clabe) ? `
                            ${bank ? `<p class="text-xs text-slate-200"><span class="text-slate-400">Banco:</span> <strong>${escapeHtmlText(bank)}</strong></p>` : ''}
                            ${holder ? `<p class="text-xs text-slate-200"><span class="text-slate-400">Titular:</span> <strong>${escapeHtmlText(holder)}</strong></p>` : ''}
                            ${clabe ? `<div class="flex items-center justify-between gap-2">
                                <p class="text-sm font-mono font-black text-white break-all">${escapeHtmlText(clabe)}</p>
                                <button onclick="copyBankClabe()" style="min-height:0;padding:0.4rem 0.8rem;font-size:12px" class="shrink-0 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg"><i class="fa-regular fa-copy mr-1"></i>Copiar</button>
                            </div>` : ''}
                            <p class="text-xs text-slate-200"><span class="text-slate-400">Monto:</span> <strong class="text-emerald-400">$${total.toFixed(2)} MXN</strong></p>
                        ` : `<p class="text-xs text-amber-300">Pide a tu mesera los datos para transferir.</p>`}
                        ${proofBlock}
                    </div>`;
            }

            syncCustomerPopups(table, transferCustomerHtml);

            const menuOpen = customerMenuOpen === null ? (table.items.length === 0 ? 'open' : '') : (customerMenuOpen ? 'open' : '');
            const numHadFocus = document.activeElement && document.activeElement.id === 'customer-num-input';
            const phoneEl = document.getElementById('customer-phone-input');
            const phoneHadFocus = !!phoneEl && document.activeElement === phoneEl;
            container.innerHTML = `
                <div class="cv-hero text-center py-1 space-y-1">
                    <h3 class="cv-title text-lg font-black text-white">Tu cuenta en vivo</h3>
                    ${table.status === 'free' ? '<p class="text-[10px] text-orange-400 font-semibold">Mesa disponible</p>' : `<div class="flex items-center justify-center gap-3 mx-auto mt-1 px-3.5 py-2 rounded-2xl bg-slate-900 border border-slate-800" style="max-width:280px">${staffAvatarHtml(table.waiter, 52)}<div class="text-left min-w-0"><p class="text-[10px] font-bold text-slate-400">Te atiende</p><p class="text-base font-black text-white truncate">${escapeHtmlText(table.waiter || '—')}</p></div></div>`}
                    <p class="text-[10px] font-bold ${cloudSyncStatus.state === 'ok' ? 'text-emerald-400' : (cloudSyncStatus.state === 'error' ? 'text-rose-400' : 'text-amber-300')}">${cloudSyncStatus.state === 'ok' ? '🟢 En vivo' : (cloudSyncStatus.state === 'error' ? '🔴 ' : '🟡 ') + cloudSyncStatus.msg}</p>
                </div>

                <div class="space-y-2">
                    <p class="cv-h text-[11px] font-bold text-slate-400">Lo que has pedido</p>
                    ${itemsHtml}
                </div>


                ${customerKitchenHtml(table)}

                ${customerTicketBtnHtml(table)}

                ${transferCustomerHtml}

                <div class="cv-card bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-2">
                    <p class="text-xs font-bold text-white"><i class="fa-brands fa-whatsapp text-emerald-400 text-base mr-1.5"></i>¿Quieres tu ticket por WhatsApp?</p>
                    ${table.customerPhone ? `
                        <p class="text-xs text-emerald-300 font-semibold">Te lo enviaremos al ${formatPhoneDisplay(table.customerPhone)}</p>
                        <button onclick="clearCustomerPhone()" style="min-height:0;padding:0.4rem 0.8rem;font-size:12px" class="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl">Cambiar número</button>
                    ` : `
                        <div class="flex gap-2">
                            <input id="customer-phone-input" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="${customerPhoneDraft.replace(/[^0-9+() -]/g, '')}" oninput="customerPhoneDraft = this.value" placeholder="Tu número (10 dígitos)" class="flex-1 min-w-0 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500">
                            <button onclick="saveCustomerPhone()" class="shrink-0 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs">Guardar</button>
                        </div>
                        <p class="text-[10px] text-slate-500">Es opcional. Solo se usa para enviarte tu ticket.</p>
                    `}
                </div>

                <details id="customer-menu-details" class="pt-1" ${menuOpen} ontoggle="customerMenuOpen = this.open">
                    <summary class="cv-h cv-sum cursor-pointer text-[11px] font-bold text-slate-400 py-2">Menú del día <small>Elige por categoría o escribe el número</small></summary>
                    <div class="flex gap-2 items-center bg-slate-900 border border-amber-500/40 rounded-2xl p-2">
                        <span class="px-2 py-1 rounded-lg bg-amber-500 text-slate-950 text-sm font-black">Nº</span>
                        <input id="customer-num-input" type="search" inputmode="search" autocomplete="off" value="${escapeHtmlText(customerNumQ)}" oninput="setCustomerNumQ(this.value)" placeholder="Número o nombre (ej. 10, cerveza)" class="flex-1 min-w-0 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-500">
                    </div>
                    <div id="customer-menu-body">${customerMenuBodyHtml()}</div>
                </details>
            `;

            if (numHadFocus) { const ne = document.getElementById('customer-num-input'); if (ne) { ne.focus(); try { ne.setSelectionRange(ne.value.length, ne.value.length); } catch (e) {} } }
            if (phoneHadFocus) {
                const pe = document.getElementById('customer-phone-input');
                if (pe) {
                    pe.focus();
                    try { pe.setSelectionRange(pe.value.length, pe.value.length); } catch (e) {}
                }
            }

            if (table.status === 'paying') {
                footer.innerHTML = `
                    <div class="space-y-2">
                        <p class="text-[11px] text-center text-purple-300 font-semibold">🔔 Ya avisamos a ${table.waiter}: viene a cobrarte</p>
                        <button onclick="cancelBillRequest(${table.id})" class="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all">
                            <i class="fa-solid fa-rotate-left"></i> TODAVÍA NO QUIERO PAGAR
                        </button>
                    </div>
                `;
            } else if (table.status === 'free' || table.items.length === 0) {
                footer.innerHTML = `
                    <button disabled class="w-full py-3 bg-slate-800 text-slate-500 font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 cursor-not-allowed">
                        <i class="fa-solid fa-bell-slash text-sm"></i> AÚN NO TIENES PEDIDOS
                    </button>
                `;
            } else {
                footer.innerHTML = `
                    <div class="space-y-2"><button onclick="requestPaymentFromCustomer('Efectivo')" class="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2"><i class="fa-solid fa-money-bill-wave text-sm"></i> PAGAR EN EFECTIVO</button><button onclick="requestPaymentFromCustomer('Transferencia')" class="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2"><i class="fa-solid fa-building-columns text-sm"></i> PAGAR POR TRANSFERENCIA</button></div>
                `;
            }

            const callBtnHtml = table.calling
                ? `<div class="mb-2 flex items-center justify-between gap-2 bg-amber-500/15 border border-amber-500/40 rounded-2xl px-3 py-2">
                        <p class="text-xs font-bold text-amber-200">🙋 Ya avisamos a ${table.waiter}. Enseguida te atiende.</p>
                        <button onclick="cancelWaiterCall()" style="min-height:0;padding:0.4rem 0.7rem;font-size:12px" class="shrink-0 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-[11px]">Cancelar</button>
                   </div>`
                : `<button onclick="callWaiterFromCustomer()" class="mb-2 w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all">
                        <i class="fa-solid fa-bell-concierge text-sm"></i> LLAMAR A LA MESERA
                   </button>`;
            footer.insertAdjacentHTML('afterbegin', callBtnHtml);
        }

        let customerPrevItems = null;
        let customerPrevTableId = null;
        let customerTransferPopupFor = null;
        let customerAddedTimer = null;

        function openCustomerProof() {
            const t = getCustomerTable();
            if (!t || !t.transferProof || !t.transferProof.image) return;
            document.getElementById('proof-view-table').textContent = 'tu comprobante';
            document.getElementById('proof-view-img').src = t.transferProof.image;
            openModal('modal-proof-view');
        }

        // Ventanitas del cliente: datos de transferencia y platillos recién agregados
        function syncCustomerPopups(table, transferHtml) {
            const tm = document.getElementById('modal-customer-transfer');
            const body = document.getElementById('customer-transfer-popup-body');
            if (tm && body) {
                if (transferHtml) {
                    body.innerHTML = transferHtml;
                    if (customerTransferPopupFor !== table.id) {
                        customerTransferPopupFor = table.id;
                        openModal('modal-customer-transfer');
                    }
                } else {
                    customerTransferPopupFor = null;
                    closeModal('modal-customer-transfer');
                    body.innerHTML = '';
                }
            }

            // Platillos que se agregaron desde la última vez que se vio la mesa
            const snap = {};
            table.items.forEach(i => { const k = i.sku || i.name; snap[k] = { name: i.name, qty: Math.min(i.qty, i.confirmedQty || 0) }; });
            if (customerPrevTableId === table.id && customerPrevItems) {
                const added = [];
                Object.keys(snap).forEach(k => {
                    const before = customerPrevItems[k] ? customerPrevItems[k].qty : 0;
                    if (snap[k].qty > before) {
                        const _it = table.items.find(x => (x.sku || x.name) === k);
                        const _np = _it ? itemNoteParts(table, _it).filter(x => !x.pending).slice(-1) : [];
                        added.push(`${snap[k].qty - before} × ${snap[k].name}${_np.length ? ' (' + _np[0].text + ')' : ''}`);
                    }
                });
                if (added.length) {
                    const ab = document.getElementById('customer-added-body');
                    if (ab) {
                        ab.innerHTML = added.map(a => `<div class="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-white">${escapeHtmlText(a)}</div>`).join('');
                        openModal('modal-customer-added');
                        clearTimeout(customerAddedTimer);
                        customerAddedTimer = setTimeout(() => closeModal('modal-customer-added'), 8000);
                    }
                }
            }
            customerPrevTableId = table.id;
            customerPrevItems = snap;
        }

        function compressImageFile(file, maxDim, quality) {
            return new Promise((resolve, reject) => {
                const url = URL.createObjectURL(file);
                const img = new Image();
                img.onload = () => {
                    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                    const c = document.createElement('canvas');
                    c.width = Math.max(1, Math.round(img.width * scale));
                    c.height = Math.max(1, Math.round(img.height * scale));
                    const ctx = c.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, c.width, c.height);
                    ctx.drawImage(img, 0, 0, c.width, c.height);
                    URL.revokeObjectURL(url);
                    resolve(c.toDataURL('image/jpeg', quality));
                };
                img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('imagen')); };
                img.src = url;
            });
        }

        async function uploadTransferProof(ev) {
            const input = ev.target;
            const file = input.files && input.files[0];
            input.value = '';
            if (!file) return;
            if (!/^image\//.test(file.type)) {
                showToast('Sube una imagen (captura o foto del comprobante)', 'warning');
                return;
            }
            const table = getCustomerTable();
            if (!table) return;
            showToast('Enviando tu comprobante…', 'info');
            try {
                let data = await compressImageFile(file, 1000, 0.6);
                if (data.length > 160000) data = await compressImageFile(file, 800, 0.5);
                if (data.length > 160000) data = await compressImageFile(file, 640, 0.45);
                const proof = { image: data, at: new Date().toISOString(), status: 'pending' };
                if (customerLockedMesaCode) {
                    const okProof = await updateTableRemote(table.id, { transferProof: proof });
                    if (okProof === false) return;
                    showToast('¡Listo! Enviamos tu comprobante al restaurante', 'success');
                    return;
                }
                table.transferProof = proof;
                saveData();
                refreshAllTableViews();
                broadcastBillAlert(table.name, table.waiter, 'proof');
                showToast('Comprobante enviado', 'success');
            } catch (e) {
                showToast('No se pudo leer la imagen. Intenta con otra captura.', 'error');
            }
        }

        function saveCustomerPhone() {
            const raw = document.getElementById('customer-phone-input')?.value || '';
            const phone = normalizePhone(raw);
            if (!phone) {
                showToast('Escribe tu número de WhatsApp a 10 dígitos', 'warning');
                return;
            }
            const table = getCustomerTable();
            if (!table) return;
            customerPhoneDraft = '';
            if (customerLockedMesaCode) {
                updateTableRemote(table.id, { customerPhone: phone });
                showToast('¡Listo! Te enviaremos tu ticket por WhatsApp', 'success');
                return;
            }
            table.customerPhone = phone;
            saveData();
            refreshAllTableViews();
        }

        function clearCustomerPhone() {
            const table = getCustomerTable();
            if (!table) return;
            if (customerLockedMesaCode) {
                updateTableRemote(table.id, { customerPhone: '' });
                return;
            }
            table.customerPhone = '';
            saveData();
            refreshAllTableViews();
        }

        function callWaiterFromCustomer() {
            unlockAudioContextOnce();
            const table = getCustomerTable();
            if (!table) return;
            if (customerLockedMesaCode) {
                updateTableRemote(table.id, { calling: true });
                showToast('¡Listo! Ya avisamos a tu mesera', 'success');
                return;
            }
            table.calling = true;
            saveData();
            refreshAllTableViews();
            broadcastBillAlert(table.name, table.waiter, 'call');
        }

        function cancelWaiterCall() {
            const table = getCustomerTable();
            if (!table) return;
            if (customerLockedMesaCode) {
                updateTableRemote(table.id, { calling: false });
                return;
            }
            table.calling = false;
            saveData();
            refreshAllTableViews();
        }

        function clearTableCall(tableId) {
            const table = tables.find(t => t.id === tableId);
            if (!table) return;
            table.calling = false;
            saveData();
            refreshAllTableViews();
            showToast(`Llamado de ${table.name} atendido`, 'success');
        }

        function requestPaymentFromCustomer(method) {
            unlockAudioContextOnce();
            const table = getCustomerTable();
            if (!table) return;

            if (table.status === 'free' || table.items.length === 0) {
                showToast('Esta mesa aún no tiene consumo registrado para pagar la cuenta', 'warning');
                return;
            }

            if (customerLockedMesaCode) {
                updateTableRemote(table.id, method ? { status: 'paying', payMethod: method } : { status: 'paying' });
                showToast('¡Listo! Avisamos a tu mesera que quieres pagar', 'success');
                return;
            }

            table.status = 'paying';
            if (method) table.payMethod = method;
            saveData();
            refreshAllTableViews();
            broadcastBillAlert(table.name, table.waiter);
        }

        // --- MODALES Y NOTIFICACIONES ---
        function openModal(id) {
            const el = document.getElementById(id);
            if (el) {
                el.classList.remove('hidden');
                el.classList.add('flex');
            }
        }

        function closeModal(id) {
            const el = document.getElementById(id);
            if (el) {
                el.classList.add('hidden');
                el.classList.remove('flex');
            }
        }

        function showToast(message, type = 'info') {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');

            let bg = 'bg-slate-900 border-slate-700 text-white';
            let icon = 'fa-circle-info text-blue-400';

            if (type === 'success') {
                bg = 'bg-slate-900 border-emerald-500/50 text-white';
                icon = 'fa-circle-check text-emerald-400';
            } else if (type === 'warning') {
                bg = 'bg-slate-900 border-amber-500/50 text-white';
                icon = 'fa-triangle-exclamation text-amber-400';
            } else if (type === 'error') {
                bg = 'bg-slate-900 border-rose-500/50 text-white';
                icon = 'fa-circle-xmark text-rose-400';
            }

            toast.className = `glass-panel ${bg} border p-3.5 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold pointer-events-auto transform transition-all duration-300 translate-y-2 opacity-0`;
            toast.innerHTML = `<i class="fa-solid ${icon} text-base shrink-0"></i> <span>${message}</span>`;

            container.appendChild(toast);

            setTimeout(() => {
                toast.classList.remove('translate-y-2', 'opacity-0');
            }, 10);

            setTimeout(() => {
                toast.classList.add('opacity-0', 'translate-y-2');
                setTimeout(() => toast.remove(), 300);
            }, 3500);
        }

// ===== Calificación con estrellas al pagar =====
(function () {
    const MAX_POR_MESA = 15;
    const TEXTO = ['', 'Muy mal', 'Mal', 'Regular', 'Bien', '¡Excelente!'];
    const CARA = ['', '😠', '🙁', '😐', '🙂', '🤩'];
    const clave = sid => 'juquila_calif_' + sid;
    const leer = sid => { try { return JSON.parse(localStorage.getItem(clave(sid)) || 'null'); } catch (e) { return null; } };
    const guardar = (sid, v) => { try { localStorage.setItem(clave(sid), JSON.stringify(v)); } catch (e) {} };
    let elegida = 0;

    // Une las calificaciones de dos copias de la misma mesa para que un dispositivo no borre las de otro
    const unir = (a, b) => {
        const m = new Map();
        [].concat(a || [], b || []).forEach(r => { if (r && r.id) m.set(r.id, r); });
        return Array.from(m.values()).sort((x, y) => String(x.at).localeCompare(String(y.at))).slice(-MAX_POR_MESA);
    };
    const graftBase = graftItemFlags;
    graftItemFlags = function (win, lose) {
        if (win && lose && (win.ratings || lose.ratings)) win.ratings = unir(win.ratings, lose.ratings);
        return graftBase.apply(this, arguments);
    };

    // ---- Cliente: estrellas en la pantalla de "Gracias por tu visita" ----
    function cajaCliente(sid) {
        const hecha = leer(sid);
        if (hecha) return `<p class="text-3xl">${CARA[hecha] || '🙏'}</p><p class="text-sm font-black text-white">¡Gracias por tu opinión!</p>`;
        const estrellas = [1, 2, 3, 4, 5].map(n => `<button type="button" onclick="pargoElegirEstrella(${n})" data-n="${n}" aria-label="${n} de 5 estrellas" style="font-size:36px;line-height:1;padding:4px;color:#6b3a2c">★</button>`).join('');
        return `<p class="text-sm font-black text-white">¿Cómo estuvo todo?</p>
            <div class="flex justify-center gap-1">${estrellas}</div>
            <p id="calif-texto" class="text-xs text-amber-300 font-bold" style="min-height:1rem"></p>
            <textarea id="calif-comentario" rows="2" maxlength="200" placeholder="¿Algo que quieras contarnos? (opcional)" class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white text-xs"></textarea>
            <button type="button" id="calif-enviar" onclick="pargoEnviarCalificacion('${escAttr(sid)}')" class="w-full py-3 bg-amber-500 text-slate-950 font-black text-xs rounded-xl">Enviar opinión</button>`;
    }
    const farewellBase = customerFarewellHtml;
    customerFarewellHtml = function (table) {
        const html = farewellBase.apply(this, arguments);
        const venta = customerLastSale(table);
        if (!venta || !venta.sid) return html;
        elegida = 0;
        return html + `<div id="calif-box" class="bg-slate-900 border border-slate-800 rounded-2xl p-4 mt-3 space-y-2 text-center">${cajaCliente(venta.sid)}</div>`;
    };
    window.pargoElegirEstrella = function (n) {
        elegida = n;
        document.querySelectorAll('#calif-box [data-n]').forEach(b => { b.style.color = Number(b.dataset.n) <= n ? '#fbbf24' : '#6b3a2c'; });
        const t = document.getElementById('calif-texto'); if (t) t.textContent = TEXTO[n];
    };
    window.pargoEnviarCalificacion = async function (sid) {
        if (!elegida) { showToast('Toca las estrellas para calificar', 'warning'); return; }
        const table = getCustomerTable(); if (!table) return;
        const venta = customerLastSale(table) || {};
        const boton = document.getElementById('calif-enviar'); if (boton) boton.disabled = true;
        const nueva = {
            id: sid + '-' + Math.random().toString(36).slice(2, 7), sid, stars: elegida,
            note: ((document.getElementById('calif-comentario') || {}).value || '').trim().slice(0, 200),
            waiter: venta.waiter || '', table: venta.tableName || table.name, at: new Date().toISOString()
        };
        const ratings = unir(table.ratings, [nueva]);
        let ok = true;
        if (customerLockedMesaCode) ok = await updateTableRemote(table.id, { ratings });
        else { table.ratings = ratings; saveData(); }
        if (!ok) { if (boton) boton.disabled = false; return; }
        guardar(sid, nueva.stars);
        const caja = document.getElementById('calif-box'); if (caja) caja.innerHTML = cajaCliente(sid);
    };

    // ---- Admin: resumen en Corte de Caja ----
    const todas = () => {
        const qr = (Array.isArray(tables) ? tables : []).flatMap(t => t.ratings || []);
        const yaQr = new Set(qr.map(r => r.sid));
        const caja = (Array.isArray(salesHistory) ? salesHistory : []).filter(v => v && v.rating && !(v.sid && yaQr.has(v.sid))).map(v => v.rating);
        return qr.concat(caja).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    };
    const estrellasTxt = n => { const k = Math.max(1, Math.min(5, Math.round(Number(n)) || 1)); return '★'.repeat(k) + '☆'.repeat(5 - k); };
    function pintarResumen() {
        const ancla = document.getElementById('top-sellers');
        if (!ancla || customerLockedMesaCode) return;
        let box = document.getElementById('ratings-box');
        if (!box) {
            box = document.createElement('div'); box.id = 'ratings-box'; box.className = 'caja-card p-4';
            ancla.closest('.caja-card').insertAdjacentElement('afterend', box);
        }
        const l = todas();
        const prom = l.length ? l.reduce((a, r) => a + (Number(r.stars) || 0), 0) / l.length : 0;
        box.innerHTML = '<h4 class="font-extrabold text-white text-sm mb-3">⭐ Opiniones de clientes</h4>' + (!l.length
            ? '<p class="text-xs text-slate-400">Todavía no hay opiniones. Aparecerán cuando un cliente califique al pagar.</p>'
            : `<p class="text-2xl font-black text-amber-400">${prom.toFixed(1)} <span class="text-xs text-slate-400">de 5 · ${l.length} ${l.length === 1 ? 'opinión' : 'opiniones'}</span></p>
               <div class="mt-3 space-y-2" style="max-height:260px;overflow-y:auto">${l.slice(0, 30).map(r => `<div class="bg-slate-950 border ${r.stars <= 2 ? 'border-rose-500/50' : 'border-slate-800'} rounded-xl p-2.5 text-xs">
                   <p><span class="text-amber-400">${estrellasTxt(r.stars)}</span> <span class="text-slate-400">${escapeHtmlText(r.table || '')} · ${escapeHtmlText(r.waiter || '')} · ${new Date(r.at).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></p>
                   ${r.note ? `<p class="text-slate-200 mt-1">${escapeHtmlText(r.note)}</p>` : ''}</div>`).join('')}</div>`);
    }

    // ---- Todas las ventas: al cobrar (mesa o para llevar) se le pasa el equipo al cliente ----
    const preguntadas = new Set();
    function pedirOpinion(id) {
        const venta = salesHistory.find(v => v && v.id === id);
        if (!venta || venta.rating || venta.partial || document.getElementById('calif-caja')) return;
        const capa = document.createElement('div');
        capa.id = 'calif-caja';
        capa.style.cssText = 'position:fixed;inset:0;z-index:100010;background:rgba(2,8,20,.9);display:flex;align-items:center;justify-content:center;padding:16px';
        capa.innerHTML = `<div style="width:100%;max-width:360px;background:#170908;border:1px solid #4a2318;border-radius:22px;padding:24px;text-align:center;color:#fff">
            <p style="font-size:20px;font-weight:900;margin:0 0 4px">¿Cómo estuvo todo?</p>
            <p style="font-size:13px;color:#94a3b8;margin:0 0 14px">Toca la carita que mejor describa tu visita.</p>
            <div style="display:flex;justify-content:space-between">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-label="${TEXTO[n]}" style="font-size:38px;padding:4px">${CARA[n]}</button>`).join('')}</div>
            <button type="button" data-omitir style="margin-top:18px;font-size:13px;color:#94a3b8;padding:8px 16px">Omitir</button></div>`;
        capa.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.n) {
                const v = salesHistory.find(x => x && x.id === id);
                if (v) {
                    v.rating = { id: 'v-' + id, sid: v.sid || String(id), stars: Number(b.dataset.n), note: '', waiter: v.waiter || '', table: v.tableName || '', at: new Date().toISOString() };
                    saveData(); scheduleSalesSync(); pintarResumen(); avisarMalas();
                    showToast('¡Gracias por tu opinión!', 'success');
                }
            }
            capa.remove();
        });
        document.body.appendChild(capa);
    }
    // markSalePending se llama cada vez que este equipo registra una venta
    const pendienteBase = markSalePending;
    markSalePending = function (id) {
        const x = pendienteBase.apply(this, arguments);
        const venta = salesHistory.find(v => v && v.id === id);
        if (venta && !customerLockedMesaCode && !preguntadas.has(id) && Date.now() - new Date(venta.closedAt).getTime() < 15000) {
            preguntadas.add(id);
            setTimeout(() => pedirOpinion(id), 900);
        }
        return x;
    };

    // Aviso inmediato en los equipos del personal cuando llega una mala calificación
    const avisadas = new Set();
    function avisarMalas() {
        if (customerLockedMesaCode || window.__LLEVAR) return;
        todas().forEach(r => {
            if (r.stars > 2 || avisadas.has(r.id) || Date.now() - new Date(r.at).getTime() > 5 * 60 * 1000) return;
            avisadas.add(r.id);
            showToast(`⚠️ ${escapeHtmlText(r.table || 'Una mesa')} calificó con ${Number(r.stars) || 1} de 5`, 'warning');
        });
    }

    const reportsBase = renderAdminReports;
    renderAdminReports = function () { const x = reportsBase.apply(this, arguments); pintarResumen(); return x; };
    const refreshBase = refreshAllTableViews;
    refreshAllTableViews = function () { const x = refreshBase.apply(this, arguments); pintarResumen(); avisarMalas(); return x; };
})();

// ===== Reportes PDF dibujados como texto (la "foto" de la pantalla salía en blanco) =====
function pargoDescargarPdf(blob, nombre) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nombre;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
function pargoPdfDesdeHtml(raiz) {
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'letter' });
    const M = 12, W = 215.9 - M * 2, FIN = 279.4 - 14;
    let y = 16;
    const limpio = t => String(t || '').replace(/\u2212|\u2014|\u2013/g, '-').replace(/\u2192/g, 'a').replace(/[^\x20-\x7E\xA0-\xFF]/g, '').replace(/\s+/g, ' ').trim();
    const letra = (tam, negrita) => { doc.setFont('helvetica', negrita ? 'bold' : 'normal'); doc.setFontSize(tam); doc.setTextColor(17, 17, 17); };
    const salto = alto => { if (y + alto > FIN) { doc.addPage(); y = 16; } };
    const parrafo = (texto, tam, negrita, centro) => {
        letra(tam, negrita);
        doc.splitTextToSize(limpio(texto), W).forEach(l => {
            salto(tam * 0.5);
            if (centro) doc.text(l, M + W / 2, y, { align: 'center' }); else doc.text(l, M, y);
            y += tam * 0.5;
        });
    };
    const tabla = filas => {
        if (!filas.length) return;
        const cols = Math.max(...filas.map(f => f.reduce((n, c) => n + c.span, 0)));
        const peso = new Array(cols).fill(6);
        filas.forEach(f => { let i = 0; f.forEach(c => { if (c.span === 1) peso[i] = Math.max(peso[i], Math.min(c.t.length, 34)); i += c.span; }); });
        const suma = peso.reduce((a, b) => a + b, 0), anchos = peso.map(p => W * p / suma);
        filas.forEach(f => {
            let x = M, i = 0, alto = 1;
            const celdas = f.map(c => {
                const ancho = anchos.slice(i, i + c.span).reduce((a, b) => a + b, 0);
                letra(8.5, c.negrita);
                const lineas = doc.splitTextToSize(c.t, ancho - 2);
                alto = Math.max(alto, lineas.length);
                const celda = { lineas, x, ancho, c };
                x += ancho; i += c.span;
                return celda;
            });
            const h = alto * 3.8 + 1.8;
            salto(h);
            celdas.forEach(k => {
                letra(8.5, k.c.negrita);
                k.lineas.forEach((l, n) => {
                    if (k.c.derecha) doc.text(l, k.x + k.ancho - 1, y + n * 3.8, { align: 'right' }); else doc.text(l, k.x + 1, y + n * 3.8);
                });
            });
            doc.setDrawColor(225); doc.line(M, y + h - 4, M + W, y + h - 4);
            y += h;
        });
    };
    const hijos = el => Array.from(el.children);
    hijos(raiz).forEach((el, n) => {
        if (n === 0) {
            hijos(el).forEach((d, i) => parrafo(d.textContent, [15, 11, 8.5][i] || 8.5, i < 2, true));
        } else if (el.tagName === 'H3') {
            salto(20); y += 4; letra(11, true); doc.setTextColor(194, 65, 12);
            doc.text(limpio(el.textContent).toUpperCase(), M, y); y += 6;
        } else if (el.tagName === 'TABLE') {
            tabla(Array.from(el.querySelectorAll('tr')).map(tr => hijos(tr).map(td => ({
                t: limpio(td.textContent), span: td.colSpan || 1,
                negrita: td.tagName === 'TH' || /font-weight:\s*(700|800|900)/.test(td.getAttribute('style') || ''),
                derecha: /text-align:\s*right/.test(td.getAttribute('style') || '')
            }))));
        } else if (el.children.length) {
            // Recuadros de resumen: cada uno es "concepto: valor"
            tabla(hijos(el).map(c => hijos(c).length >= 2
                ? [{ t: limpio(c.children[0].textContent), span: 1 }, { t: limpio(c.children[1].textContent), span: 1, negrita: true, derecha: true }]
                : [{ t: limpio(c.textContent), span: 2 }]));
        } else parrafo(el.textContent, 8.5);
    });
    return doc.output('blob');
}