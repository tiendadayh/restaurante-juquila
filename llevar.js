(function () {
        var Q = new URLSearchParams(location.search), CUST = Q.get('vista') === 'llevar', COL = 'juquila_llevar';
        window.__LLEVAR = CUST;
        if (CUST) ['pushStateToFirestore', 'pushLocalStateToCloud', 'forcePushToCloud'].forEach(function (n) { window[n] = async function () {}; });
        function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
        function $m(n) { return '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
        function dayKey() { var d = new Date(); return String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); }
        function priceOf(it) { try { var p = (MENU || catalog).find(function (x) { return x.sku === it.sku; }); return p ? Number(p.price) : Number(it.price); } catch (e) { return Number(it.price); } }
        function totalOf(o) { return (o.items || []).reduce(function (s, i) { return s + priceOf(i) * Number(i.qty || 0); }, 0); }
        var _ac = null;
        function ac() { try { if (!_ac) _ac = new (window.AudioContext || window.webkitAudioContext)(); if (_ac.state === 'suspended') _ac.resume(); } catch (e) {} return _ac; }
        ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { ac(); }, { passive: true }); });
        function chime(kind) {
            try {
                var c = ac(); if (!c) return;
                (kind === 'soft' ? [660, 880] : [880, 1175, 1568, 1175, 1568]).forEach(function (f, i) {
                    var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(c.destination);
                    var t = c.currentTime + i * 0.2; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.start(t); o.stop(t + 0.2);
                });
                if (navigator.vibrate) navigator.vibrate(kind === 'soft' ? [150] : [300, 150, 300]);
            } catch (e) {}
        }
        window.llvPop = function (title, msg, color) {
            try {
                var d = document.createElement('div');
                d.style.cssText = 'position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);max-width:460px;margin:0 auto;z-index:100001;padding:16px 18px;border-radius:18px;background:' + (color || '#0284c7') + ';color:#fff;box-shadow:0 12px 40px rgba(0,0,0,.5);cursor:pointer';
                d.innerHTML = '<div style="font-size:20px;font-weight:900">' + title + '</div><div style="font-size:14px;margin-top:4px;opacity:.95">' + msg + '</div>';
                d.onclick = function () { d.remove(); }; (document.documentElement.classList.contains('llevar') && document.getElementById('llevar-root') || document.body).appendChild(d); setTimeout(function () { d.remove(); }, 8000);
            } catch (e) {}
        };
        var MENU = null, MENUCFG = {};
        var ST = { nuevo: 'Enviado', cocina: 'Recibido', cocinado: 'Preparando', preparando: 'Preparando', listo: '¡Listo para recoger!', entregado: 'Entregado', archivado: 'Entregado', cancelado: 'Cancelado' };

        /* ---------- CLIENTE ---------- */
        if (CUST) {
            document.documentElement.classList.add('llevar');
            var css = document.createElement('style');
            css.textContent = `
#llevar-root{position:fixed;inset:0;overflow-y:auto;-webkit-overflow-scrolling:touch;background:radial-gradient(circle at 15% -10%,rgba(249,115,22,.18),transparent 45%),linear-gradient(160deg,#170908,#26100c 60%,#3d1812);color:#fff;font-family:Inter,sans-serif;z-index:5}
html.llevar,html.llevar body{overflow:auto!important;height:auto!important}
.lv-top{position:sticky;top:0;z-index:5;background:rgba(23,9,8,.97);backdrop-filter:blur(8px);padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 8px;border-bottom:1px solid #4a2318}
.lv-top-in,.lv-body{max-width:1240px;margin:0 auto}
.lv-brand{display:flex;gap:12px;align-items:center}
.lv-brand img{width:54px;height:48px;object-fit:cover;border-radius:12px;border:2px solid #f59e0b}
.lv-brand b{display:block;font-size:17px;font-weight:800}
.lv-brand small{color:#94a3b8;font-size:11px}
.lv-info-top{display:none;margin-left:auto;text-align:right;color:#94a3b8;font-size:12px;line-height:1.5}
.lv-chips{display:flex;gap:8px;overflow-x:auto;padding:10px 0 4px;scrollbar-width:none}
.lv-chip{flex:none;padding:7px 13px;border-radius:999px;background:#3d1812;border:1px solid #5a2418;font-size:12px;font-weight:700;white-space:nowrap;cursor:pointer;color:#fff}
.lv-chipn{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:18px;padding:0 6px;margin-left:5px;border-radius:999px;background:#f59e0b;color:#170908;font-weight:900;font-size:11px}
.lv-chip:hover{background:#e63a2e;color:#111;border-color:#e63a2e}
.lv-body{padding:6px 14px 40px}
.lv-sec{scroll-margin-top:140px;margin:0 0 26px}
#llevar-root.lite{color:#fff}
.lv-cat{background:linear-gradient(180deg,#2a100c,#26100c);border:2px solid #5a2418;border-radius:26px;box-shadow:8px 8px 0 #0f0504;overflow:hidden;color:#fbeee3}
.lv-cat-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;background:#170908;border-bottom:4px solid #e63a2e;padding:16px 20px 14px}
.lv-cat-head h2{margin:0;font-family:Archivo,Inter,sans-serif;font-weight:900;font-size:30px;line-height:1;letter-spacing:-.02em;color:#fff}
.lv-count{font-family:Archivo,Inter,sans-serif;font-weight:800;font-size:12px;color:#ffc21a;white-space:nowrap}
.lv-grid{display:grid;grid-template-columns:1fr;column-gap:30px;padding:6px 20px 8px}
.lv-card{display:flex;gap:14px;align-items:flex-start;padding:16px 0;border-bottom:2px dashed #55281d;background:none;border-top:0;border-left:0;border-right:0;border-radius:0}
.lv-card:last-child{border-bottom:0}
.lv-text{flex:1;min-width:0;display:flex;flex-direction:column}
.lv-line1{display:flex;align-items:baseline;gap:8px}
.lv-name{font-family:Archivo,Inter,sans-serif;font-weight:800;font-size:17px;line-height:1.2;color:#fff}
.lv-dots{flex:1;min-width:12px;border-bottom:3px dotted #7a4635;transform:translateY(-3px)}
.lv-price{font-family:Fraunces,Georgia,serif;font-weight:700;font-size:20px;color:#ff8a4c;white-space:nowrap}
.lv-desc{font-family:Fraunces,Georgia,serif;font-weight:400;font-size:15px;line-height:1.4;color:#dcb9a6;margin:5px 0 10px}
.lv-act{margin-top:auto}
.lv-imgbox{--s:96px;flex:none;width:var(--s);height:var(--s);border-radius:14px;border:2px solid #5a2418;overflow:hidden;background:#3a1912}
.lv-img{display:block;width:100%;height:100%;object-fit:contain!important;object-position:center;background:#26100c}
.lv-img[src^="data:image/svg"]{object-fit:cover!important}
.lv-add{width:40px;height:40px;border-radius:12px;background:#e63a2e;color:#fff;border:2px solid #ffb38f;box-shadow:3px 3px 0 #0f0504;font-family:Archivo,Inter,sans-serif;font-weight:900;font-size:22px;line-height:1;display:inline-flex;align-items:center;justify-content:center;transition:transform .08s,box-shadow .08s}
.lv-add:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #0f0504}
.lv-add[disabled]{background:#55281d;color:#dcb9a6;box-shadow:none;width:auto;padding:0 14px;font-size:13px}
.lv-card.off .lv-imgbox img{filter:grayscale(1);opacity:.5}
.lv-card.off .lv-name,.lv-card.off .lv-price{opacity:.55}
.lv-num{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:22px;padding:0 7px;margin-right:8px;border-radius:7px;background:#f59e0b;color:#170908;font-family:Archivo,Inter,sans-serif;font-weight:900;font-size:13px;line-height:1;vertical-align:middle;flex:none}
.lv-card .lv-step button{width:40px;height:40px;border-radius:12px;background:#e63a2e;color:#fff;border:2px solid #ffb38f;box-shadow:3px 3px 0 #0f0504;font-size:20px}
.lv-card .lv-step b{color:#fff;font-family:Archivo,Inter,sans-serif;font-weight:900;font-size:18px;min-width:22px}
.lv-card .lv-note{background:#170908;border:1.5px solid #55281d;color:#fbeee3;margin-top:10px}
.lv-card .lv-note:focus{border-color:#e63a2e}
.lv-step{display:flex;align-items:center;gap:10px}
.lv-step button{width:34px;height:34px;border-radius:11px;background:#e63a2e;color:#111;font-weight:800;font-size:16px}
.lv-step.sm button{width:28px;height:28px;border-radius:50%;font-size:14px}
.lv-step b{min-width:18px;text-align:center}
.lv-bar{position:fixed;left:0;right:0;bottom:0;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 14px);z-index:6;display:flex;justify-content:center;pointer-events:none}
.lv-bar>*{pointer-events:auto}
.lv-fab{display:flex;align-items:center;gap:12px;width:100%;max-width:460px;padding:8px 8px 8px 10px;border-radius:999px;border:0;background:linear-gradient(135deg,#ff7a2c,#e63a2e);color:#fff;font-family:Archivo,Inter,sans-serif;cursor:pointer;box-shadow:0 14px 34px -8px rgba(255,90,44,.65),0 6px 16px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.35);animation:lvfab .4s cubic-bezier(.3,1.5,.5,1);transition:transform .15s}
.lv-fab:active{transform:scale(.97)}
.lv-fab .ic{position:relative;display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:50%;background:#fff;color:#e63a2e;flex:none}
.lv-fab .ic svg{width:24px;height:24px}
.lv-fab .ic b{position:absolute;top:-5px;right:-5px;min-width:22px;height:22px;padding:0 5px;border-radius:999px;background:#170908;color:#fbbf24;border:2px solid #fff;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center}
.lv-fab .t{flex:1;text-align:left;line-height:1.15}
.lv-fab .t b{display:block;font-weight:900;font-size:16px}
.lv-fab .t small{display:block;font-weight:700;font-size:12px;opacity:.9}
.lv-fab .p{background:#170908;color:#fbbf24;border-radius:999px;padding:12px 18px;font-weight:900;font-size:17px;white-space:nowrap}
@keyframes lvfab{0%{transform:scale(.9) translateY(8px)}100%{transform:scale(1) translateY(0)}}

.lv-imgbox{cursor:zoom-in}
.lv-search{position:relative;margin:0 0 14px}
.lv-search input{width:100%;box-sizing:border-box;padding:13px 44px 13px 44px;border-radius:999px;border:2px solid #5a2418;background:#170908;color:#fff;font-size:15px;font-weight:600;outline:none}
.lv-search input:focus{border-color:#f59e0b}
.lv-search .si{position:absolute;left:16px;top:50%;transform:translateY(-50%);font-size:16px;pointer-events:none}
.lv-search .sx{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:50%;border:0;background:#3d1812;color:#fff;font-size:14px;cursor:pointer;display:none}
.lv-nores{display:none;text-align:center;padding:26px 10px;color:#a9c6df;font-weight:700}
.lv{padding-bottom:96px}
.lv-zoom{position:fixed;inset:0;z-index:100000;background:rgba(2,11,20,.9);display:flex;align-items:center;justify-content:center;padding:16px}
.lv-zoom-in{width:100%;max-width:520px;background:#26100c;border:2px solid #5a2418;border-radius:22px;overflow:hidden;color:#fbeee3;box-shadow:8px 8px 0 #0f0504}
.lv-zoom-in img{display:block;width:100%;max-height:55vh;object-fit:contain!important;background:#3a1912}
.lv-zoom-in img[src^="data:image/svg"]{object-fit:cover!important}
.lv-zoom-b{padding:16px 18px 18px}
.lv-zoom-b h3{margin:0 0 6px;font-family:Archivo,Inter,sans-serif;font-weight:900;font-size:22px;color:#fff}
.lv-zoom-b p{margin:0 0 12px;font-size:14px;color:#a9c6df}
.lv-zoom-r{display:flex;align-items:center;justify-content:space-between;gap:12px}
.lv-zoom-r .pr{font-family:Archivo,Inter,sans-serif;font-weight:900;font-size:22px;color:#fbbf24}
.lv-zoom-close{display:block;width:100%;margin-top:12px;padding:12px;border-radius:12px;border:0;background:#4a2318;color:#fff;font-weight:800;font-size:15px;cursor:pointer}
.lv-zoom-in img{max-height:60vh!important}
.lv-zoom-x{position:absolute;top:14px;right:14px;width:42px;height:42px;border-radius:50%;border:2px solid #5a2418;background:#170908;color:#fff;font-size:20px;cursor:pointer}
.lv-send{display:block;width:100%;max-width:592px;margin:0 auto;padding:14px;border-radius:14px;background:#f59e0b;color:#111!important;font-weight:800;font-size:15px}
.lv-send.off,.lv-send[disabled]{background:#4a2318;color:#94a3b8!important}
.lv-lineW{border-bottom:1px solid #4a2318;padding-bottom:10px}
.lv-note{width:100%;margin-top:6px;padding:8px 10px;border-radius:10px;background:#170908;border:1px solid #4a2318;color:#e2e8f0;font-size:12px;outline:none}
.lv-note:focus{border-color:#e63a2e}
.lv-line{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #4a2318}
.lv-line>div:first-child{flex:1;min-width:0}
.lv-line small{display:block;color:#94a3b8;font-size:11px}
.lv-sub{min-width:56px;text-align:right;font-weight:800}
.lv-in{width:100%;padding:11px;border-radius:12px;background:#170908;border:1px solid #4a2318;color:#fff;margin-bottom:8px}
.lv-h{font-size:18px;font-weight:800;color:#fbbf24;margin:4px 0}
.lv-link{color:#38bdf8;font-weight:700;font-size:13px;padding:10px 0;display:block;cursor:pointer}
.lv-sidebox{background:rgba(11,31,54,.95);border:1px solid #4a2318;border-radius:18px;padding:16px}
.lv-empty{color:#94a3b8;font-size:13px;line-height:1.5;padding:8px 0}
.lv-track{max-width:520px;margin:0 auto;text-align:center;padding:28px 0}
.lv-msg{padding:40px 0;text-align:center;color:#94a3b8}
@media(min-width:640px){
 .lv-grid{grid-template-columns:repeat(auto-fit,minmax(330px,1fr));padding:8px 26px 10px}
 .lv-cat-head{padding:18px 26px 16px}
 .lv-cat-head h2{font-size:36px}
 .lv-imgbox{--s:112px}
 .lv-card:nth-child(odd):nth-last-child(2){border-bottom:0}
}
@media(min-width:1400px){
 .lv-imgbox{--s:130px}
}
@media(min-width:1024px){
 .lv-top{padding-left:24px;padding-right:24px}
 .lv-body{padding:6px 24px 50px}
 .lv-brand img{width:64px;height:57px}
 .lv-brand b{font-size:22px}
 .lv-brand small{font-size:13px}
 .lv-info-top{display:block}
 .lv-layout{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:18px;align-items:start}
 .lv-side{position:sticky;top:150px;max-height:calc(100vh - 170px);overflow-y:auto;font-size:13px}
 .lv-side .lv-sidebox{padding:12px;border-radius:14px}
 .lv-side .lv-h{font-size:15px;margin:0 0 4px}
 .lv-side .lv-empty{font-size:12px;padding:4px 0}
 .lv-side .lv-line{padding:6px 0;gap:8px}
 .lv-side .lv-line small{font-size:10px}
 .lv-side .lv-in{padding:8px 10px;font-size:13px;margin-bottom:6px;border-radius:10px}
 .lv-side .lv-send{padding:10px;font-size:14px}
 .lv-side .lv-step button{width:26px;height:26px;border-radius:50%;font-size:13px;box-shadow:none}
 .lv-imgbox{--s:118px}
}
.lv-grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(165px,1fr))!important;gap:12px!important;padding:14px!important}
.lv-card,.lv-card:last-child,.lv-card:nth-child(odd):nth-last-child(2){flex-direction:column!important;gap:0!important;padding:0!important;border:1px solid #5a2418!important;border-radius:16px!important;background:#170908!important;overflow:hidden;position:relative}
.lv-card .lv-imgbox{order:-1;width:100%!important;height:auto!important;aspect-ratio:3/2;--s:100%;border:0;border-radius:0;position:relative;background:#26100c}
.lv-card .lv-imgbox::before{content:'';position:absolute;inset:-14px;background:var(--bg) center/cover no-repeat;filter:blur(14px) brightness(.65)}
.lv-card .lv-img{position:relative;height:100%!important;max-height:none;object-fit:contain!important}
.lv-card .lv-img[src^="data:image/svg"]{object-fit:cover!important}
.lv-card .lv-text{padding:10px}
.lv-line1{flex-direction:column;align-items:flex-start;gap:2px}
.lv-dots{display:none}
.lv-name{font-size:14px}
.lv-price{font-size:17px;color:#34d399}
.lv-desc{font-size:12px;margin:4px 0 8px}
.lv-card .lv-act .lv-add{width:100%;height:40px;border-radius:12px;background:#e63a2e;border:0;box-shadow:none;font-size:13px;color:#111}
.lv-card .lv-act .lv-add[disabled]{background:#55281d;color:#dcb9a6}
.lv-card .lv-step{justify-content:space-between;background:#26100c;border:1px solid rgba(249,115,22,.5);border-radius:12px;overflow:hidden}
.lv-card .lv-step button{border-radius:0;border:0;box-shadow:none;background:transparent;color:#f9695a;width:44px}
.lv-num-abs{position:absolute;top:6px;left:6px;z-index:2;margin:0}
.lv-chip.on{background:#e63a2e;color:#111;border-color:#e63a2e}
.lv-thanks{margin:0 0 20px;padding:22px 16px;border-radius:22px;background:linear-gradient(135deg,#047857,#059669 55%,#10b981);color:#fff;box-shadow:0 14px 34px -10px rgba(16,185,129,.55);animation:lvpop .5s cubic-bezier(.3,1.5,.5,1)}
.lv-thanks-ic{width:64px;height:64px;margin:0 auto 10px;border-radius:50%;background:#fff;color:#059669;font-size:36px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 8px rgba(255,255,255,.2)}
.lv-thanks-t{font-family:Archivo,Inter,sans-serif;font-weight:900;font-size:24px;line-height:1.1}
.lv-thanks-s{margin-top:6px;font-size:13px;opacity:.92}
.lv-again{display:block;width:100%;max-width:340px;margin:22px auto 0;padding:15px 20px;border-radius:999px;border:0;background:linear-gradient(135deg,#ff7a2c,#e63a2e);color:#fff;font-family:Archivo,Inter,sans-serif;font-weight:900;font-size:16px;cursor:pointer;box-shadow:0 12px 28px -8px rgba(255,90,44,.65),inset 0 1px 0 rgba(255,255,255,.35);white-space:nowrap}
.lv-again:active{transform:scale(.97)}
@keyframes lvpop{0%{transform:scale(.9);opacity:0}100%{transform:scale(1);opacity:1}}
.lv-numrow{display:flex;gap:8px;align-items:center;margin:0 0 6px;padding:8px;border-radius:16px;border:1px solid rgba(245,158,11,.5);background:#170908}
.lv-numrow .nb{padding:6px 10px;border-radius:10px;background:#f59e0b;color:#170908;font-weight:900}
.lv-numrow input{flex:1;min-width:0;padding:11px;border-radius:12px;border:1px solid #5a2418;background:#26100c;color:#fff;font-size:14px;font-weight:600;outline:none}
.lv-numrow button{padding:11px 14px;border-radius:12px;background:#f59e0b;color:#111;font-weight:900;font-size:12px}`;
            document.head.appendChild(css);

            var BASE = 'https://firestore.googleapis.com/v1/projects/' + FIREBASE_CONFIG.projectId + '/databases/(default)/documents';
            var KEY = FIREBASE_CONFIG.apiKey;
            var cart = {}, form = {}, menuScroll = 0, view = 'loading', poll = null, llvCatSel = 'all';
            var root = document.getElementById('llevar-root');
            var mq = window.matchMedia('(min-width:1024px)');
            function desk() { return mq.matches; }

            function fv(v) {
                if (v == null) return null;
                if ('stringValue' in v) return v.stringValue;
                if ('integerValue' in v) return Number(v.integerValue);
                if ('doubleValue' in v) return v.doubleValue;
                if ('booleanValue' in v) return v.booleanValue;
                if ('timestampValue' in v) return v.timestampValue;
                if ('arrayValue' in v) return (v.arrayValue.values || []).map(fv);
                if ('mapValue' in v) { var o = {}, f = v.mapValue.fields || {}; for (var k in f) o[k] = fv(f[k]); return o; }
                return null;
            }
            function tv(x) {
                if (x === null || x === undefined) return { nullValue: null };
                if (typeof x === 'string') return { stringValue: x };
                if (typeof x === 'boolean') return { booleanValue: x };
                if (typeof x === 'number') return Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x };
                if (Array.isArray(x)) return { arrayValue: { values: x.map(tv) } };
                var f = {}; for (var k in x) f[k] = tv(x[k]); return { mapValue: { fields: f } };
            }
            function fetchT(u, o, ms) {
                var c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms || 20000);
                o = o || {}; o.signal = c.signal;
                return fetch(u, o).finally(function () { clearTimeout(t); });
            }

            // Logo del negocio: siempre logo.jpg (antes tomaba la primera foto grande de la página, que podía ser un platillo)
            var LOGO_DATA = '';
            try {
                fetch('logo.jpg').then(function (r) { return r.ok ? r.blob() : null; }).then(function (bl) {
                    if (!bl) return; var fr = new FileReader(); fr.onload = function () { LOGO_DATA = fr.result; }; fr.readAsDataURL(bl);
                }).catch(function () {});
            } catch (e) {}
            function logo() { return LOGO_DATA || 'logo.jpg'; }
            function shell(b, chips, light) {
                root.classList.toggle('lite', !!light);
                var l = logo();
                return `<div class="lv"><div class="lv-top"><div class="lv-top-in"><div class="lv-brand">${l ? `<img src="${l}">` : ''}<div><b>${NEG.nombre}</b><small>Pedidos para llevar · pagas al recoger</small></div><div class="lv-info-top">Pedidos y reservaciones: ${NEG.telefono}<br>${NEG.horario}</div></div>${chips ? `<div class="lv-chips">${chips}</div>` : ''}</div></div><div class="lv-body">${b}</div></div>`;
            }
            function numMap() {
                var order = MENU_CATEGORIES.map(function (c) { return c.key; }), m = {};
                var rank = function (c) { var i = order.indexOf(c); return i === -1 ? 999 : i; };
                MENU.map(function (p, idx) { return { p: p, idx: idx }; })
                    .sort(function (a, b) { return rank(a.p.category) - rank(b.p.category) || a.idx - b.idx; })
                    .forEach(function (o, i) { m[o.p.sku] = i + 1; });
                return m;
            }
            function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
            window.llvSearch = function (v) {
                var q = norm(v), isNum = /^\d+$/.test(q), shown = 0;
                var x = document.getElementById('llv-sx'); if (x) x.style.display = q ? 'block' : 'none';
                document.querySelectorAll('.lv-sec').forEach(function (sec) {
                    var any = 0;
                    sec.querySelectorAll('.lv-card').forEach(function (c) {
                        var ok = !q || (isNum ? c.getAttribute('data-n') === q : (c.getAttribute('data-q') || '').indexOf(q) !== -1);
                        c.style.display = ok ? '' : 'none'; if (ok) any++;
                    });
                    var catOk = (llvCatSel === 'all' || sec.id === 'cat-' + llvCatSel); sec.style.display = (any && catOk) ? '' : 'none'; if (catOk) shown += any;
                });
                var n = document.getElementById('llv-nores'); if (n) n.style.display = (q && !shown) ? 'block' : 'none';
            };
            window.llvSearchClear = function () { var i = document.getElementById('llv-q'); if (i) { i.value = ''; i.focus(); } window.llvSearch(''); };
            function numBadge(sku) { var n = numMap()[sku]; return n ? '<span class="lv-num">' + n + '</span>' : ''; }
            function items() {
                return Object.keys(cart).filter(function (k) { return cart[k] > 0; }).map(function (k) {
                    var p = MENU.find(function (x) { return x.sku === k; });
                    return p ? { sku: k, name: p.name, price: Number(p.price), qty: cart[k], note: (notes[k] || '').trim() } : null;
                }).filter(Boolean);
            }
            var notes = {};
            function noteBox(sku) {
                if (!(cart[sku] > 0)) return '';
                return '<input class="lv-note" maxlength="80" placeholder="📝 Nota para este platillo (sin cebolla, picoso…)" value="' + esc(notes[sku] || '') + '" oninput="llvNote(\'' + sku + '\',this.value)">';
            }
            window.llvNote = function (sku, v) { notes[sku] = v; };
            function cartTotal() { return items().reduce(function (s, i) { return s + i.price * i.qty; }, 0); }
            function cartCount() { return items().reduce(function (s, i) { return s + i.qty; }, 0); }
            function stepper(sku, q, sm) { return `<div class="lv-step${sm ? ' sm' : ''}"><button onclick="llvQty('${sku}',-1)">−</button><b>${q}</b><button onclick="llvQty('${sku}',1)">+</button></div>`; }
            function ctl(sku) {
                var q = cart[sku] || 0, p = MENU.find(function (x) { return x.sku === sku; });
                if (p && p.available === false) return '<button class="lv-add" disabled>Agotado</button>';
                return q ? stepper(sku, q) : `<button class="lv-add" aria-label="Agregar" onclick="llvQty('${sku}',1)">＋ AGREGAR</button>`;
            }
            function barInner() {
                var n = cartCount();
                return n ? `<button class="lv-fab" onclick="llvCheckout()"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><b>${n}</b></span><span class="t"><b>Ver mi pedido</b><small>${n} ${n === 1 ? 'platillo' : 'platillos'} · pagas al recoger</small></span><span class="p">${$m(cartTotal())}</span></button>` : '';
            }
            function saveForm() { ['name', 'phone'].forEach(function (k) { var e = document.getElementById('llv-' + k); if (e) form[k] = e.value; }); }

            function cartForm(it) {
                var lines = it.map(function (i) {
                    return `<div class="lv-lineW"><div class="lv-line" style="border:0;padding-bottom:6px"><div><b>${numBadge(i.sku)}${esc(i.name)}</b><small>${$m(i.price)} c/u</small></div>${stepper(i.sku, i.qty, true)}<span class="lv-sub">${$m(i.price * i.qty)}</span></div>${noteBox(i.sku)}</div>`;
                }).join('');
                return `<h2 class="lv-h">Tu pedido</h2>${lines}
<div style="display:flex;justify-content:space-between;padding:12px 0;font-weight:800;font-size:16px"><span>Total a pagar al recoger</span><span>${$m(cartTotal())}</span></div>
<h2 class="lv-h" style="margin:8px 0">Tus datos</h2>
<input id="llv-name" class="lv-in" maxlength="40" placeholder="Tu nombre" value="${esc(form.name || '')}">
<input id="llv-phone" class="lv-in" inputmode="tel" maxlength="15" placeholder="Tu WhatsApp (10 dígitos)" value="${esc(form.phone || '')}">
<p id="llv-err" style="color:#fb7185;font-size:12px;min-height:16px;margin-bottom:6px"></p>
<button id="llv-send" class="lv-send" onclick="llvSend()">Enviar pedido · ${$m(cartTotal())}</button>`;
            }
            function sideHtml() {
                var it = items();
                if (!it.length) return '<div class="lv-sidebox"><h2 class="lv-h">Tu pedido</h2><p class="lv-empty">Aún no agregas platillos.<br>Elige del menú para empezar.</p></div>';
                return '<div class="lv-sidebox">' + cartForm(it) + '</div>';
            }
            function renderSide() { var s = document.getElementById('lv-side'); if (!s) return; saveForm(); s.innerHTML = sideHtml(); }

            window.llvQty = function (sku, d) {
                cart[sku] = Math.max(0, (cart[sku] || 0) + d);
                if (view === 'checkout') { saveForm(); renderCheckout(); return; }
                if (!cart[sku]) delete notes[sku];
                var e = document.getElementById('ctl-' + sku); if (e) e.innerHTML = ctl(sku);
                var nb = document.getElementById('note-' + sku); if (nb) nb.innerHTML = noteBox(sku);
                var b = document.getElementById('llv-bar'); if (b) b.innerHTML = barInner();
                var z = document.getElementById('lv-zoom'); if (z) z.remove();
            };
            window.llvZoom = function (sku) {
                var p = MENU.find(function (x) { return x.sku === sku; }); if (!p) return;
                var z = document.getElementById('lv-zoom'); if (z) z.remove();
                z = document.createElement('div'); z.id = 'lv-zoom'; z.className = 'lv-zoom';
                z.onclick = function (e) { if (e.target === z) z.remove(); };
                var add = p.available === false ? '<button class="lv-add" disabled>Agotado</button>' : '<button class="lv-send" style="width:auto;padding:12px 22px" onclick="llvQty(\'' + sku + '\',1)">Agregar +</button>';
                z.innerHTML = '<button class="lv-zoom-x" onclick="document.getElementById(\'lv-zoom\').remove()" aria-label="Cerrar">✕</button><div class="lv-zoom-in"><img alt="' + esc(p.name) + '" src="' + esc(p.image || menuIcon(p.category)) + '" onerror="this.onerror=null;this.src=menuIcon(\'' + p.category + '\')"><div class="lv-zoom-b"><h3>' + numBadge(sku) + esc(p.name) + '</h3>' + (p.desc ? '<p>' + esc(p.desc) + '</p>' : '') + '<div class="lv-zoom-r"><span class="pr">' + $m(p.price) + '</span>' + add + '</div><button class=\"lv-zoom-close\" onclick=\"document.getElementById(\'lv-zoom\').remove()\">Cerrar</button></div></div>';
                (document.getElementById('llevar-root') || document.body).appendChild(z);
                if (!window._llvZoomEsc) { window._llvZoomEsc = true; document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var q = document.getElementById('lv-zoom'); if (q) q.remove(); } }); }
            };
            window.llvCat = function (k) {
                llvCatSel = k;
                document.querySelectorAll('.lv-chip').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-k') === k); });
                var qi = document.getElementById('llv-q'); window.llvSearch(qi ? qi.value : '');
                root.scrollTo({ top: 0, behavior: 'smooth' });
            };
            window.llvAddNum = function () {
                var i = document.getElementById('llv-numadd'), msg = document.getElementById('llv-numadd-msg'); if (!i) return;
                var m = String(i.value || '').trim().match(/^(?:(\d+)\s*[*xX×]\s*)?(\d+)$/);
                var say = function (t, ok) { if (msg) { msg.textContent = t; msg.style.color = ok ? '#34d399' : '#fb7185'; } };
                if (!m) { say('Escribe el número del platillo (ej. 10). Para varios: 2*10', false); return; }
                var qty = m[1] ? Math.min(30, Number(m[1])) : 1, num = Number(m[2]), map = numMap();
                var sku = Object.keys(map).find(function (k) { return map[k] === num; });
                if (!sku) { say('No existe el platillo ' + num, false); return; }
                var pr = MENU.find(function (x) { return x.sku === sku; });
                if (pr && pr.available === false) { say(pr.name + ' está agotado', false); return; }
                window.llvQty(sku, qty); i.value = ''; say('✓ ' + qty + ' × ' + (pr ? pr.name : '') + ' agregado', true);
            };
            window.llvGo = function (k) { var e = document.getElementById('cat-' + k); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
            window.llvCheckout = function () { menuScroll = root.scrollTop; view = 'checkout'; renderCheckout(); root.scrollTop = 0; };
            window.llvBack = function () { saveForm(); view = 'menu'; renderMenu(); root.scrollTop = menuScroll; };
            window.llvRetry = function () { loadMenu(); };
            window.llvFind = function () {
                var e = document.getElementById('llv-code'), er = document.getElementById('llv-find-err'), c = ((e && e.value) || '').trim().toUpperCase();
                if (c.length !== 4) { if (er) er.textContent = 'Escribe los 4 caracteres de tu código.'; return; }
                var id = dayKey() + '-' + c;
                if (er) er.textContent = 'Buscando…';
                fetchT(BASE + '/juquila_llevar/' + encodeURIComponent(id) + '?key=' + KEY, {}, 15000).then(function (r) {
                    if (r.ok) { try { localStorage.setItem('juquila_llevar_last', id); } catch (x) {} track(id); }
                    else if (er) er.textContent = r.status === 404 ? 'No encontramos ese código de hoy. Revísalo.' : 'No se pudo consultar. Intenta de nuevo.';
                }).catch(function () { if (er) er.textContent = 'Sin conexión. Intenta de nuevo.'; });
            };
            window.llvNew = function () {
                if (poll) { clearInterval(poll); poll = null; }
                try { localStorage.removeItem('juquila_llevar_last'); } catch (e) {}
                cart = {}; view = 'menu'; renderMenu(); root.scrollTop = 0;
            };

            function renderMenu() {
                view = 'menu';
                if (MENUCFG.takeoutOpen === false) { root.innerHTML = shell('<p class="lv-msg">Por ahora no estamos recibiendo pedidos para llevar. ¡Intenta más tarde!</p>'); return; }
                var avail = MENU.slice(), cats = MENU_CATEGORIES.slice();
                avail.forEach(function (p) { if (!cats.some(function (c) { return c.key === p.category; })) cats.push({ key: p.category, label: p.category, emoji: '🍽️' }); });
                cats = cats.filter(function (c) { return avail.some(function (p) { return p.category === c.key; }); });
                var chips = `<a class="lv-chip${llvCatSel === 'all' ? ' on' : ''}" data-k="all" onclick="llvCat('all')">Todos <span class="lv-chipn">${avail.length}</span></a>` + cats.map(function (c) { return `<a class="lv-chip${llvCatSel === c.key ? ' on' : ''}" data-k="${c.key}" onclick="llvCat('${c.key}')">${c.emoji} ${esc(c.label)} <span class="lv-chipn">${avail.filter(function (p) { return p.category === c.key; }).length}</span></a>`; }).join('');
                var body = cats.map(function (c) {
                    var list = avail.filter(function (p) { return p.category === c.key; });
                    return `<section id="cat-${c.key}" class="lv-sec"><div class="lv-cat"><div class="lv-cat-head"><h2>${esc(c.label)}</h2><span class="lv-count">${list.length} ${list.length === 1 ? 'opción' : 'opciones'}</span></div><div class="lv-grid">` + list.map(function (p) {
                        return `<div class="lv-card${p.available === false ? ' off' : ''}" data-n="${numMap()[p.sku] || ''}" data-q="${esc(norm(p.name + ' ' + (p.desc || '')))}"><div class="lv-text"><div class="lv-line1"><span class="lv-name">${esc(p.name)}</span><span class="lv-dots"></span><span class="lv-price">${$m(p.price)}</span></div>${window.pargoTagBadge ? window.pargoTagBadge(p) : ''}${p.desc ? `<div class="lv-desc">${esc(p.desc)}</div>` : '<div style="height:8px"></div>'}<div class="lv-act"><span id="ctl-${p.sku}">${ctl(p.sku)}</span></div><div id="note-${p.sku}">${noteBox(p.sku)}</div></div><div class="lv-imgbox" style="${dishBgStyle(p.image)}" onclick="llvZoom('${p.sku}')">${numBadge(p.sku).replace('class="lv-num"', 'class="lv-num lv-num-abs"')}<img class="lv-img" loading="lazy" decoding="async" alt="${esc(p.name)}" src="${esc(p.image || menuIcon(p.category))}" onerror="this.onerror=null;this.src=menuIcon('${c.key}')"></div></div>`;
                    }).join('') + '</div></div></section>';
                }).join('');
                var consulta = '<div style="margin:0 0 14px;padding:12px;border-radius:14px;background:#170908;border:1px solid #26100c"><div style="font-size:13px;font-weight:800;color:#e2e8f0;margin-bottom:6px">🔎 ¿Ya hiciste un pedido hoy? Consulta cómo va</div><div style="display:flex;gap:8px"><input id="llv-code" class="lv-in" maxlength="4" autocapitalize="characters" placeholder="Tu código (4 letras)" style="margin:0;flex:1;text-transform:uppercase"><button onclick="llvFind()" style="padding:0 16px;border-radius:12px;background:#0284c7;color:#fff;font-weight:800">Ver</button></div><p id="llv-find-err" style="color:#fb7185;font-size:12px;min-height:14px;margin:6px 0 0"></p></div>';
                var search = '<div class="lv-search"><span class="si">🔍</span><input id="llv-q" type="search" inputmode="search" autocomplete="off" placeholder="Buscar platillo o número (ej. 12, camarón)" oninput="llvSearch(this.value)"><button id="llv-sx" class="sx" onclick="llvSearchClear()" aria-label="Borrar">✕</button></div>';
                var numadd = '<div class="lv-numrow"><span class="nb">Nº</span><input id="llv-numadd" inputmode="numeric" autocomplete="off" placeholder="Número del platillo (ej. 10)" onkeydown="if(event.key===\'Enter\')llvAddNum()"><button onclick="llvAddNum()">AGREGAR</button></div><p id="llv-numadd-msg" style="font-size:12px;color:#94a3b8;margin:0 0 12px">Escribe el número y pulsa Enter. Para varios: 2*10 (dos del número 10).</p>';
                var main = '<div class="lv-main">' + numadd + search + '<div id="llv-nores" class="lv-nores">No encontramos ese platillo 🦐<br><small>Prueba con otra palabra o número</small></div>' + consulta + body + '</div>';
                var layout = main;
                root.innerHTML = shell(layout, chips, true) + `<div id="llv-bar" class="lv-bar">${barInner()}</div>`;
                if (llvCatSel !== 'all') window.llvSearch('');
            }
            function renderCheckout() {
                var it = items();
                if (!it.length) { renderMenu(); return; }
                root.innerHTML = shell('<a class="lv-link" onclick="llvBack()">← Seguir pidiendo</a>' + cartForm(it));
            }
            function onMq() {
                if (!MENU || (view !== 'menu' && view !== 'checkout')) return;
                saveForm(); var sc = root.scrollTop; renderMenu(); root.scrollTop = sc;
            }
            if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);

            window.llvSend = async function () {
                var err = document.getElementById('llv-err'), name = document.getElementById('llv-name').value.trim(), ph = document.getElementById('llv-phone').value.replace(/\D/g, ''), it = items();
                if (!it.length) { err.textContent = 'Agrega al menos un platillo.'; return; }
                if (it.length > 40) { err.textContent = 'Son demasiados platillos distintos (máximo 40). Llama al restaurante para pedidos grandes.'; return; }
                if (cartTotal() >= 20000) { err.textContent = 'El pedido es muy grande para hacerlo en línea. Llama al restaurante.'; return; }
                if (name.length < 2) { err.textContent = 'Escribe tu nombre.'; return; }
                if (ph.length < 10) { err.textContent = 'Escribe tu WhatsApp a 10 dígitos.'; return; }
                if (!navigator.onLine || (window.__net && !window.__net.online)) { err.textContent = 'Sin internet: no se pudo enviar. Revisa tu conexión.'; return; }
                if (Date.now() - Number(localStorage.getItem('juquila_llevar_t') || 0) < 60000) { err.textContent = 'Espera un minuto antes de enviar otro pedido.'; return; }
                saveForm();
                try {
                    var cr = await fetchT(BASE + '/gastropos_rooms/' + FIRESTORE_ROOM_DOC + '?mask.fieldPaths=storeConfig&key=' + KEY, {}, 10000);
                    if (cr.ok) { var cd = await cr.json(), sc = fv((cd.fields || {}).storeConfig) || {}; MENUCFG = sc; if (sc.takeoutOpen === false) { if (poll) { clearInterval(poll); poll = null; } view = 'closed'; root.innerHTML = shell('<p class="lv-msg">Por ahora no estamos recibiendo pedidos para llevar. ¡Intenta más tarde!</p>'); return; } }
                } catch (e) {}
                var btn = document.getElementById('llv-send'); btn.disabled = true; btn.textContent = 'Enviando…';
                var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', lastErr = '';
                var total = cartTotal();
                for (var n = 0; n < 4; n++) {
                    var code = ''; for (var k = 0; k < 4; k++) code += A[Math.floor(Math.random() * A.length)];
                    var id = dayKey() + '-' + code;
                    var o = { code: code, name: name, phone: ph, items: it, total: total, status: 'nuevo', createdAt: new Date().toISOString() };
                    try {
                        var r = await fetchT(BASE + '/juquila_llevar?documentId=' + encodeURIComponent(id) + '&key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: tv(o).mapValue.fields }) }, 20000);
                        if (r.ok) {
                            try { localStorage.setItem('juquila_llevar_last', id); localStorage.setItem('juquila_llevar_t', String(Date.now())); } catch (e) {}
                            cart = {}; notes = {};
                            track(id);
                            return;
                        }
                        if (r.status === 409) continue;
                        lastErr = 'HTTP ' + r.status; break;
                    } catch (e) { lastErr = (e && e.name === 'AbortError') ? 'tardó demasiado' : 'sin conexión'; break; }
                }
                err.textContent = 'No se pudo enviar (' + (lastErr || 'código repetido') + '). Intenta de nuevo.';
                btn.disabled = false; btn.textContent = 'Enviar pedido · ' + $m(total);
            };

            var lastSt = null, titleOrig = document.title;
            // --- TICKET PDF PARA EL CLIENTE (pedido para llevar ya pagado) ---
            window.llvAskTicket = function (o) {
                try {
                    if (!o || !o.code || document.getElementById('llv-ask-tk')) return;
                    var k = 'juquila_tk_ask_' + o.code;
                    try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) {}
                    var d = document.createElement('div');
                    d.id = 'llv-ask-tk';
                    d.style.cssText = 'position:fixed;inset:0;z-index:100003;background:rgba(2,8,20,.78);display:flex;align-items:center;justify-content:center;padding:16px';
                    d.innerHTML = '<div style="width:100%;max-width:360px;background:#170908;border:1px solid #4a2318;border-radius:22px;padding:22px;text-align:center;color:#fff;box-shadow:0 24px 60px rgba(0,0,0,.6)"><div style="font-size:40px">🧾</div><h3 style="margin:6px 0 4px;font-size:20px;font-weight:900">¡Pago recibido!</h3><p style="margin:0 0 16px;font-size:14px;color:#94a3b8">¿Quieres descargar tu ticket en PDF?</p><button id="llv-tk-yes" style="display:block;width:100%;padding:13px;border-radius:14px;background:#10b981;color:#052e1f;font-weight:900;font-size:15px;margin-bottom:8px;border:0">Sí, descargar PDF</button><button id="llv-tk-no" style="display:block;width:100%;padding:12px;border-radius:14px;background:#26100c;color:#cbd5e1;font-weight:800;font-size:14px;border:0">No, gracias</button></div>';
                    (document.documentElement.classList.contains('llevar') && document.getElementById('llevar-root') || document.body).appendChild(d);
                    document.getElementById('llv-tk-yes').onclick = function () { d.remove(); window.llvTicketPdf(); };
                    document.getElementById('llv-tk-no').onclick = function () { d.remove(); };
                } catch (e) {}
            };
            var llvTkBusy = false;
            // Ticket PDF del pedido para llevar: se DIBUJA directo con jsPDF (texto), sin tomar "foto" de la pantalla.
            // La versión anterior capturaba la pantalla con html2canvas y el PDF salía en blanco.
            window.llvTicketPdf = async function () {
                var o = window._lvLastO;
                if (!o || llvTkBusy) return;
                llvTkBusy = true;
                try {
                    var JsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF || null;
                    if (!JsPDF && typeof html2pdf !== 'undefined') {
                        var tiny = document.createElement('canvas'); tiny.width = 10; tiny.height = 10;
                        var seed = await html2pdf().set({ jsPDF: { unit: 'mm', format: [80, 100] } }).from(tiny, 'canvas').toPdf().get('pdf');
                        JsPDF = seed.constructor;
                    }
                    if (!JsPDF) { window.llvPop('No se pudo generar el PDF', 'Revisa tu conexión e intenta de nuevo.', '#7f1d1d'); return; }
                    var biz = (MENUCFG && MENUCFG.businessName) || ('' + NEG.nombre + '');
                    var lg = null; try { lg = logo(); } catch (e) {}
                    var when = o.paidAt ? new Date(o.paidAt) : new Date();
                    var items = o.items || [];
                    var W = 80, M = 5, CW = W - 2 * M;
                    // solo caracteres que el PDF puede dibujar (sin emojis)
                    var T = function (x) { return String(x == null ? '' : x).replace(/[^\u0020-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022]/g, '').trim(); };
                    var draw = function (d) {
                        var y = M, dash = function () { try { d.setLineDashPattern([1, 1], 0); } catch (e) {} }, solid = function () { try { d.setLineDashPattern([], 0); } catch (e) {} };
                        d.setTextColor(15, 23, 42);
                        if (lg && lg.indexOf('data:') === 0) { try { d.addImage(lg, 'JPEG', W / 2 - 9, y, 18, 18); y += 21; } catch (e) {} }
                        d.setFont('helvetica', 'bold'); d.setFontSize(12);
                        d.splitTextToSize(T(biz).toUpperCase(), CW).forEach(function (ln) { d.text(ln, W / 2, y + 3, { align: 'center' }); y += 5; });
                        d.setFont('helvetica', 'normal'); d.setFontSize(7); d.setTextColor(100, 116, 139);
                        d.text('TICKET DE COMPRA', W / 2, y + 2, { align: 'center' }); y += 5;
                        d.setDrawColor(15, 23, 42); d.setLineWidth(0.5); d.line(M, y, W - M, y); y += 5;
                        d.setTextColor(15, 23, 42); d.setFontSize(8);
                        var info = [['Código: ', o.code], ['Cliente: ', o.name], ['Fecha: ', when.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + when.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })]];
                        info.forEach(function (r) {
                            d.setFont('helvetica', 'bold'); d.text(r[0], M, y);
                            var lw = d.getTextWidth(r[0]); d.setFont('helvetica', 'normal');
                            var ls = d.splitTextToSize(T(r[1]), CW - lw);
                            d.text(ls, M + lw, y); y += 4 * Math.max(1, ls.length);
                        });
                        y += 1; d.setDrawColor(148, 163, 184); d.setLineWidth(0.25); dash(); d.line(M, y, W - M, y); solid(); y += 4;
                        items.forEach(function (i) {
                            var q = Number(i.qty || 0), pr = priceOf(i);
                            d.setFont('helvetica', 'bold'); d.setFontSize(8);
                            var ls = d.splitTextToSize(q + 'x ' + T(i.name), CW - 18);
                            d.text(ls, M, y);
                            d.setFont('helvetica', 'normal'); d.text(T($m(pr * q)), W - M, y, { align: 'right' });
                            y += 4 * Math.max(1, ls.length);
                            if (i.note) { d.setFont('helvetica', 'italic'); d.setFontSize(7); d.setTextColor(180, 83, 9); var nl = d.splitTextToSize(T(i.note), CW - 4); d.text(nl, M + 2, y - 0.5); y += 3.4 * nl.length; d.setTextColor(15, 23, 42); }
                            d.setDrawColor(226, 232, 240); dash(); d.line(M, y - 1.5, W - M, y - 1.5); solid(); y += 1.5;
                        });
                        y += 2;
                        d.setFillColor(15, 23, 42); d.roundedRect(M, y, CW, 10, 1.8, 1.8, 'F');
                        d.setTextColor(255, 255, 255); d.setFont('helvetica', 'bold'); d.setFontSize(7); d.text('TOTAL PAGADO', M + 3, y + 6.2);
                        d.setTextColor(252, 211, 77); d.setFontSize(11); d.text(T($m(totalOf(o))) + ' MXN', W - M - 3, y + 6.6, { align: 'right' });
                        y += 14;
                        d.setTextColor(15, 23, 42); d.setFontSize(8);
                        var pay = [];
                        if (o.method) pay.push(['Forma de pago', T(o.method)]);
                        if (o.received != null && isFinite(Number(o.received))) { pay.push(['Recibido', T($m(Number(o.received)))]); pay.push(['Cambio', T($m(Number(o.change || 0)))]); }
                        pay.forEach(function (r, ix) { var last = r[0] === 'Cambio'; d.setFont('helvetica', last ? 'bold' : 'normal'); d.setFontSize(last ? 9 : 8); d.text(r[0], M, y); d.text(r[1], W - M, y, { align: 'right' }); y += last ? 5.5 : 4.5; });
                        y += 2;
                        d.setTextColor(71, 85, 105); d.setFontSize(8); d.setFont('helvetica', 'bold'); d.text('¡Gracias por tu compra!', W / 2, y, { align: 'center' });
                        d.setFont('helvetica', 'normal'); d.setFontSize(7); d.text('Te esperamos pronto', W / 2, y + 4, { align: 'center' });
                        return y + 4 + M;
                    };
                    var H = draw(new JsPDF({ unit: 'mm', format: [W, 400] }));            // 1.ª pasada: medir el alto
                    var doc = new JsPDF({ unit: 'mm', format: [W, Math.max(60, Math.ceil(H))] });
                    draw(doc);                                                             // 2.ª pasada: dibujar
                    var fileName = 'Ticket_' + String(biz).replace(/[^a-zA-Z0-9_-]/g, '_') + '_' + o.code + '.pdf';
                    var blob = doc.output('blob');
                    var url = URL.createObjectURL(blob), a = document.createElement('a');
                    a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
                    setTimeout(function () { URL.revokeObjectURL(url); }, 15000);
                    window.llvPop('🧾 Ticket descargado', 'Busca el PDF en tus descargas.', '#059669');
                } catch (e) {
                    try { console.error('Ticket PDF:', e); } catch (_e) {} window.llvPop('No se pudo generar el PDF', 'Intenta de nuevo con el botón "Descargar ticket PDF".' + (e && e.message ? ' (' + String(e.message).slice(0, 90) + ')' : ''), '#7f1d1d');
                } finally {
                    llvTkBusy = false;
                }
            };
            window.llvNotif = function () {
                try { Notification.requestPermission().then(function () { if (window._lvLastO) drawTrack(window._lvLastO); }); } catch (e) {}
            };
            function notifyReady(o) {
                try {
                    if (!('Notification' in window) || Notification.permission !== 'granted') return;
                    var t = '¡Tu pedido #' + o.code + ' está listo!', op = { body: ('Ya puedes pasar a recogerlo en ' + NEG.nombre + '.'), tag: 'juquila-listo', requireInteraction: true, vibrate: [300, 150, 300] };
                    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
                        navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.showNotification) r.showNotification(t, op); else new Notification(t, op); }).catch(function () { try { new Notification(t, op); } catch (e) {} });
                    } else new Notification(t, op);
                } catch (e) {}
            }
            function alertReady() {
                try { if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 500]); } catch (e) {}
                try {
                    var AC = window.AudioContext || window.webkitAudioContext, c = new AC();
                    [880, 1175, 1568].forEach(function (f, i) {
                        var os = c.createOscillator(), g = c.createGain(); os.frequency.value = f; os.connect(g); g.connect(c.destination);
                        var t = c.currentTime + i * 0.22; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
                        os.start(t); os.stop(t + 0.22);
                    });
                } catch (e) {}
                var n = 0, iv = setInterval(function () { document.title = (n++ % 2 ? titleOrig : '✅ ¡Pedido listo!'); if (n > 30 || document.title === titleOrig && !document.hidden && n > 6) { clearInterval(iv); document.title = titleOrig; } }, 1000);
            }
            function drawTrack(o) {
                var st = o.status, fin = st === 'entregado' || st === 'cancelado' || st === 'archivado', idx = { nuevo: 0, cocina: 1, preparando: 2, cocinado: 2, listo: 3, entregado: 3, archivado: 3 }[st];
                window._lvLastO = o;
                if (lastSt && lastSt !== st) {
                    if (st === 'cocina' && lastSt === 'nuevo') { chime('soft'); llvPop('🧾 ¡Recibimos tu pedido!', 'El restaurante ya lo aceptó. Te avisamos cuando empiecen a prepararlo.', '#0284c7'); }
                    else if (st === 'preparando') { chime('soft'); llvPop('👨‍🍳 ¡Estamos preparando tu pedido!', 'Ya lo están cocinando. Te avisamos cuando esté listo.', '#d97706'); }
                    else if (st === 'cocinado') { chime('soft'); llvPop('🍽️ ¡Tu comida ya está lista!', 'En un momento te avisamos para que pases por ella.', '#db2777'); }
                    else if (st === 'cancelado') { llvPop('Pedido cancelado', ('Si tienes dudas llámanos al ' + NEG.telefono + '.'), '#7f1d1d'); }
                }
                if (st === 'listo' && lastSt && lastSt !== 'listo') { alertReady(); notifyReady(o); }
                lastSt = st;
                var steps = [['📨', 'Enviado'], ['🧾', 'Recibido'], ['👨‍🍳', 'Preparando'], ['🛍️', 'Listo']];
                var bar = steps.map(function (x, i) {
                    var on = idx !== undefined && i <= idx, cur = i === idx;
                    return '<div style="flex:1;text-align:center"><div style="width:46px;height:46px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;background:' + (on ? (st === 'listo' || st === 'entregado' ? '#059669' : '#0284c7') : '#26100c') + ';' + (cur && !fin ? 'box-shadow:0 0 0 5px rgba(56,189,248,.25)' : '') + '">' + x[0] + '</div><div style="font-size:12px;margin-top:6px;font-weight:' + (cur ? 800 : 500) + ';color:' + (on ? '#e2e8f0' : '#64748b') + '">' + x[1] + '</div></div>';
                }).join('<div style="flex:0 0 18px;height:3px;margin-top:22px;background:#4a2318"></div>');
                var msg = st === 'nuevo' ? 'Enviamos tu pedido. En cuanto el restaurante lo acepte aparecerá como Recibido.'
                    : st === 'cocina' ? '¡Tu pedido fue recibido! Está en la fila de cocina; aquí te avisamos cuando empiecen a prepararlo.'
                    : st === 'preparando' ? 'Tu pedido se está preparando en cocina. Te avisamos aquí en cuanto esté listo.'
                    : st === 'cocinado' ? '¡Tu comida ya está lista en cocina! En un momento te avisamos para que pases por ella.'
                    : st === 'listo' ? '¡Tu pedido ya está listo! Puedes pasar a recogerlo. Muestra tu código <b>' + esc(o.code) + '</b>.'
                    : (st === 'entregado' || st === 'archivado') ? 'Tu pedido <b>' + esc(o.code) + '</b> fue entregado. ¡Buen provecho!'
                    : ('Este pedido fue cancelado. Si tienes dudas llámanos al ' + NEG.telefono + '.');
                var done = (st === 'entregado' || st === 'archivado'); var paid = done && !!o.paidAt;
                var banner = done ? ('<div class="lv-thanks"><div class="lv-thanks-ic">✔</div><div class="lv-thanks-t">¡Gracias por tu compra!</div><div class="lv-thanks-s">Que disfrutes tu pedido 🦐 · Te esperamos pronto en ' + NEG.nombre + '</div></div>') : st === 'listo' ? '<div style="margin:0 0 18px;padding:16px;border-radius:16px;background:#059669;color:#fff;font-size:22px;font-weight:800">✅ ¡Ya puedes pasar por tu pedido!</div>' : '';
                var items = (o.items || []).map(function (i) { return '<li>' + i.qty + ' × ' + esc(i.name) + (i.note ? ' <i style="color:#fbbf24">(' + esc(i.note) + ')</i>' : '') + '</li>'; }).join('');
                root.innerHTML = shell('<div class="lv-track">' + banner + '<div style="font-size:13px;color:#94a3b8">Tu código</div><div style="font-size:44px;font-weight:800;letter-spacing:4px;color:#fbbf24">' + esc(o.code) + '</div>' +
                    (st === 'cancelado' ? '' : '<div style="display:flex;align-items:flex-start;margin:20px 0">' + bar + '</div>') +
                    '<div style="color:#cbd5e1;font-size:15px;margin-bottom:14px">' + msg + '</div>' +
                    '<div style="text-align:left;background:#170908;border:1px solid #26100c;border-radius:14px;padding:12px 14px;color:#94a3b8;font-size:13px"><div style="color:#e2e8f0;font-weight:700;margin-bottom:4px">' + esc(o.name) + '</div><ul style="margin:6px 0 8px 18px;list-style:disc">' + items + '</ul>Total a pagar al recoger: <b style="color:#fff">' + $m(totalOf(o)) + '</b></div>' +
                    (fin ? '<button onclick="llvNew()" class="lv-again" style="margin-top:12px">🥡 Hacer otro pedido</button>' : (('Notification' in window && Notification.permission === 'default' && st !== 'listo') ? '<button onclick="llvNotif()" class="lv-add" style="margin-top:16px;padding:10px 18px">🔔 Avisarme cuando esté listo</button>' : '') + '<div style="margin-top:14px;font-size:12px;color:#64748b">Esta pantalla se actualiza sola. Puedes cerrarla y volver a abrir este mismo enlace en cualquier momento.</div>') + '</div>');
                if (paid) { try { window.llvAskTicket(o); } catch (e) {} }
            }
            function track(id) {
                view = 'track';
                if (poll) { clearInterval(poll); poll = null; }
                root.innerHTML = shell('<p class="lv-msg">Cargando tu pedido…</p>');
                function tick() {
                    fetchT(BASE + '/juquila_llevar/' + encodeURIComponent(id) + '?key=' + KEY, {}, 15000).then(function (r) {
                        if (r.status === 404) { if (poll) { clearInterval(poll); poll = null; } try { localStorage.removeItem('juquila_llevar_last'); } catch (e) {} if (MENU) renderMenu(); return null; }
                        return r.ok ? r.json() : null;
                    }).then(function (d) {
                        if (!d || !d.fields) return;
                        var o = {}; for (var k in d.fields) o[k] = fv(d.fields[k]);
                        drawTrack(o);
                        if ((o.status === 'entregado' || o.status === 'cancelado' || o.status === 'archivado') && poll) { clearInterval(poll); poll = null; }
                    }).catch(function () {});
                }
                tick(); poll = setInterval(tick, 4000);
            }

            function loadFail(msg) {
                view = 'error';
                root.innerHTML = shell(`<div class="lv-msg"><p style="color:#fb7185;font-weight:700">No se pudo cargar el menú</p><p style="font-size:12px;margin:6px 0 14px">${esc(msg)}</p><button class="lv-add" style="padding:10px 20px" onclick="llvRetry()">Reintentar</button></div>`);
            }
            function loadMenu() {
                view = 'loading';
                root.innerHTML = shell('<p class="lv-msg">Cargando menú…</p>');
                fetchT(BASE + '/gastropos_rooms/' + FIRESTORE_ROOM_DOC + '?mask.fieldPaths=catalog&mask.fieldPaths=storeConfig&key=' + KEY, {}, 25000).then(function (r) {
                    if (!r.ok) throw new Error('Respuesta ' + r.status);
                    return r.json();
                }).then(function (d) {
                    var f = (d && d.fields) || {};
                    var cat = fv(f.catalog) || [];
                    if (!cat.length) { root.innerHTML = shell('<p class="lv-msg">El restaurante aún no ha publicado su menú. Intenta más tarde.</p>'); return; }
                    MENU = cat.map(function (p) { return Object.assign({}, p, { available: p.available !== false }); });
                    MENUCFG = fv(f.storeConfig) || {};
                    var prev = null; try { prev = localStorage.getItem('juquila_llevar_last'); } catch (e) {}
                    if (prev && prev.indexOf(dayKey()) === 0) track(prev); else renderMenu();
                }).catch(function (e) {
                    loadFail((e && e.name === 'AbortError') ? 'Tardó demasiado en responder. Revisa tu internet.' : (e && e.message) || 'Error de conexión');
                });
            }
            root.style.display = 'block';
            loadMenu();
            return;
        }

        /* ---------- PERSONAL (admin / cocina) ---------- */
        if (Q.get('mesa')) return;
        var orders = [], started = false, fab = document.getElementById('llevar-fab'), panel = document.getElementById('llevar-panel'), open = false, seen = {}, alerts = {}, alertIv = null, alertBox = null;
        try { seen = JSON.parse(sessionStorage.getItem('llv_seen') || '{}'); } catch (e) {}
        function role() {
            var c = document.body.classList;
            if (c.contains('kitchen-locked') || (typeof currentRole !== 'undefined' && currentRole === 'kitchen')) return 'cocina';
            if (c.contains('waiter-locked') || (typeof currentRole !== 'undefined' && currentRole === 'waitress' && typeof currentWaitressSession !== 'undefined' && currentWaitressSession)) return 'mesero';
            return 'admin';
        }
        function isAdmin() { return role() === 'admin'; }
        function mins(o, k) { return Math.max(0, Math.floor((Date.now() - new Date(o[k] || o.createdAt).getTime()) / 60000)); }
        function hora(iso) { try { return new Date(iso).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
        function inSt(o, list) { return list.indexOf(o.status) >= 0; }
        var S_NUEVO = ['nuevo'], S_COCINA = ['cocina', 'preparando'], S_ENTREGA = ['cocinado', 'listo'], S_HIST = ['entregado', 'cancelado'];
        function mine() { // estados que requieren atención de este rol
            var r = role(); return r === 'cocina' ? ['cocina', 'preparando'] : r === 'mesero' ? [] : ['nuevo', 'cocinado'];
        }
        function badge() {
            var n = orders.filter(function (o) { return inSt(o, mine()); }).length, b = document.getElementById('llevar-badge');
            b.textContent = n; b.style.display = n ? 'inline-block' : 'none';
            if (started) fab.style.display = role() === 'mesero' ? 'none' : 'flex';
            fab.style.background = n ? '#e11d48' : '';
        }
        function upd(id, f) { f.updatedAt = new Date().toISOString(); return cloudDb.collection(COL).doc(id).update(f).catch(function (e) { console.error('juquila_llevar update', e); showToast('No se pudo actualizar el pedido' + (e && e.code ? ' (' + e.code + ')' : ''), 'error'); }); }
        window.llvSet = function (id, st) {
            if (st === 'cancelado' && !confirm('¿Cancelar este pedido?')) return;
            var f = { status: st }, now = new Date().toISOString();
            if (st === 'cocina') { f.acceptedAt = now; try { assignWebSeq(id); } catch (e) {} } if (st === 'cocinado') f.cookedAt = now; if (st === 'listo') f.readyAt = now;
            upd(id, f);
        };
        // Recupera ventas de pedidos para llevar ya cobrados que no quedaron en Caja (solo el admin, solo si el pedido sigue en la lista)
        var recovering = false;
        function recoverSales() {
            try {
                if (recovering || !isAdmin() || typeof isAdminUnlocked === 'undefined' || !isAdminUnlocked) return;
                if (typeof cloudSyncStatus === 'undefined' || cloudSyncStatus.state !== 'ok') return;
                var resetAt = (storeConfig && storeConfig.salesResetAt) || '', n = 0;
                orders.forEach(function (o) {
                    if (o.status !== 'entregado' || !o.paidAt || !o.code) return;
                    if (resetAt && o.paidAt < resetAt) return;
                    var sid = 'LL-' + o.code;
                    if (salesHistory.some(function (x) { return x.id === sid; })) return;
                    var its = (o.items || []).map(function (i) { return { sku: i.sku || '', name: i.name, price: priceOf(i), qty: i.qty, notes: i.note || '' }; });
                    salesHistory.push({ id: sid, folioNum: webFolioNum(o) || 0, tableName: 'Para llevar · ' + o.name, waiter: 'Para llevar', time: new Date(o.paidAt).toLocaleTimeString('es-MX'), closedAt: o.paidAt, method: o.method || 'Efectivo', guests: 0, phone: o.phone || '', proof: '', partial: false, items: its, total: totalOf(o) });
                    markSalePending(sid); n++;
                });
                if (!n) return;
                recovering = true;
                salesHistory.sort(function (a, b) { return String(b.closedAt || '').localeCompare(String(a.closedAt || '')); });
                saveData(); try { renderAdminReports(); } catch (e) {}
                showToast('Se recuperaron ' + n + ' venta(s) de pedidos para llevar que no estaban en Caja', 'success');
                setTimeout(function () { recovering = false; }, 3000);
            } catch (e) { console.error('recoverSales', e); }
        }
        // Cobro de pedidos para llevar. En efectivo se pide con cuánto paga el cliente y se muestra el cambio.
        function llvPayDo(id, method, received, change) {
            var o = orders.find(function (x) { return x._id === id; }); if (!o || o.status === 'entregado') return;
            var its = o.items.map(function (i) { return { sku: i.sku || '', name: i.name, price: priceOf(i), qty: i.qty, notes: i.note || '' }; });
            var sale = { id: 'LL-' + o.code, folioNum: webFolioNum(o) || 0, tableName: 'Para llevar · ' + o.name, waiter: 'Para llevar', time: new Date().toLocaleTimeString('es-MX'), closedAt: new Date().toISOString(), method: method, guests: 0, phone: o.phone, proof: '', partial: false, items: its, total: totalOf(o) };
            if (received != null) { sale.received = received; sale.change = change || 0; }
            salesHistory.unshift(sale);
            markSalePending('LL-' + o.code); saveData(); var _uf = { status: 'entregado', method: method, paidAt: new Date().toISOString() }; if (received != null) { _uf.received = Number(received); _uf.change = Number(change || 0); } upd(id, _uf);
            showToast('Cobrado ' + $m(totalOf(o)) + ' (' + method + ')' + (received != null ? ' · Cambio: ' + $m(change || 0) : ''), 'success');
        }
        window.llvPay = function (id, method) {
            var o = orders.find(function (x) { return x._id === id; }); if (!o || o.status === 'entregado') return;
            if (o.status !== 'cocinado' && o.status !== 'listo') { showToast('No se puede cobrar: cocina aún no termina este pedido', 'warning'); return; }
            if (!webArrivedGet(id)) { showToast('No se puede cobrar: marca primero que el cliente llegó', 'warning'); return; }
            if (method !== 'Efectivo') { llvPayDo(id, method, null, 0); return; }
            var total = totalOf(o);
            var old = document.getElementById('llv-cash-ask'); if (old) old.remove();
            var d = document.createElement('div'); d.id = 'llv-cash-ask';
            d.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(15,5,4,.85);display:flex;align-items:center;justify-content:center;padding:16px';
            var bs = 'padding:9px 12px;border-radius:10px;background:#26100c;border:1px solid #4a2318;color:#e2e8f0;font-weight:800;font-size:13px';
            var bills = [20, 50, 100, 200, 500, 1000].filter(function (b) { return b >= total || b === 1000; }).slice(0, 4);
            d.innerHTML = '<div style="width:100%;max-width:360px;background:#170908;border:1px solid #4a2318;border-radius:22px;padding:20px;color:#fff;box-shadow:0 24px 60px rgba(0,0,0,.6)">'
                + '<div style="font-size:12px;color:#94a3b8;font-weight:700">Para llevar · #' + esc(o.code) + ' · ' + esc(o.name) + '</div>'
                + '<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 12px"><span style="font-weight:900;font-size:14px">TOTAL A COBRAR</span><span style="font-weight:900;font-size:22px;color:#34d399">' + $m(total) + '</span></div>'
                + '<label style="display:block;font-size:12px;font-weight:700;color:#cbd5e1;margin-bottom:6px">¿Con cuánto paga el cliente?</label>'
                + '<input id="llv-cash-in" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Ej. 200" style="width:100%;box-sizing:border-box;background:#020617;border:1px solid #4a2318;border-radius:12px;padding:12px;color:#fff;font-size:20px;font-weight:900">'
                + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0"><button type="button" data-v="exact" style="' + bs + ';background:#047857;border-color:#10b981;color:#fff">Exacto</button>' + bills.map(function (b) { return '<button type="button" data-v="' + b + '" style="' + bs + '">$' + b + '</button>'; }).join('') + '</div>'
                + '<div id="llv-cash-row" style="display:flex;justify-content:space-between;align-items:center;border-radius:12px;padding:10px 12px;background:#0b1220;border:1px solid #4a2318"><span id="llv-cash-lbl" style="font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#94a3b8">Cambio</span><b id="llv-cash-amt" style="font-size:22px;color:#64748b">$0</b></div>'
                + '<div style="display:flex;gap:10px;margin-top:14px"><button id="llv-cash-cancel" type="button" style="flex:1;padding:12px;border-radius:12px;background:#26100c;color:#cbd5e1;font-weight:800;border:0">Cancelar</button><button id="llv-cash-ok" type="button" style="flex:1;padding:12px;border-radius:12px;background:#10b981;color:#052e1f;font-weight:900;border:0">CONFIRMAR COBRO</button></div></div>';
            document.body.appendChild(d);
            var inp = d.querySelector('#llv-cash-in'), lbl = d.querySelector('#llv-cash-lbl'), amt = d.querySelector('#llv-cash-amt'), row = d.querySelector('#llv-cash-row');
            function upd2() {
                var v = parseFloat(inp.value);
                if (!inp.value || !isFinite(v)) { lbl.textContent = 'Cambio'; amt.textContent = '$0'; amt.style.color = '#64748b'; row.style.background = '#0b1220'; row.style.borderColor = '#4a2318'; }
                else if (v + 0.001 < total) { lbl.textContent = 'Faltan'; amt.textContent = $m(total - v); amt.style.color = '#f87171'; row.style.background = 'rgba(127,29,29,.35)'; row.style.borderColor = 'rgba(239,68,68,.5)'; }
                else { lbl.textContent = 'Cambio a entregar'; amt.textContent = $m(v - total); amt.style.color = '#6ee7b7'; row.style.background = 'rgba(6,78,59,.35)'; row.style.borderColor = 'rgba(16,185,129,.5)'; }
            }
            inp.addEventListener('input', upd2);
            d.querySelectorAll('button[data-v]').forEach(function (b) { b.onclick = function () { inp.value = b.getAttribute('data-v') === 'exact' ? String(Math.round(total * 100) / 100) : b.getAttribute('data-v'); upd2(); }; });
            d.querySelector('#llv-cash-cancel').onclick = function () { d.remove(); };
            d.querySelector('#llv-cash-ok').onclick = function () {
                var v = parseFloat(inp.value);
                if (!inp.value || !isFinite(v)) { showToast('Anota con cuánto pagó el cliente (o toca "Exacto")', 'warning'); inp.focus(); return; }
                if (v + 0.001 < total) { showToast('Falta dinero: el cliente dio ' + $m(v) + ' y el pedido es ' + $m(total), 'warning'); return; }
                var rec = Math.round(v * 100) / 100, ch = Math.round((rec - total) * 100) / 100;
                d.remove(); llvPayDo(id, 'Efectivo', rec, ch);
            };
            setTimeout(function () { inp.focus(); }, 50);
        };
        // Reiniciar ventas: borra también el "Historial de hoy" de pedidos para llevar (entregados y cancelados). Los pendientes NO se tocan.
        window.llvClearHistory = async function () {
            if (!cloudDb) return;
            try {
                // Las reglas de Firestore no permiten borrar pedidos ni agregar campos nuevos, pero sí cambiar 'status':
                // se pasan a 'archivado' y el panel ya no los muestra.
                var ids = {};
                orders.forEach(function (o) { if (inSt(o, S_HIST)) ids[o._id] = 1; });
                try { var snap = await cloudDb.collection(COL).where('status', 'in', S_HIST).get(); snap.docs.forEach(function (d) { ids[d.id] = 1; }); } catch (e) { console.warn('juquila_llevar historial', e); }
                var list = Object.keys(ids), now = new Date().toISOString();
                for (var i = 0; i < list.length; i += 400) {
                    var b = cloudDb.batch();
                    list.slice(i, i + 400).forEach(function (id) { b.update(cloudDb.collection(COL).doc(id), { status: 'archivado', updatedAt: now }); });
                    await b.commit();
                }
                orders = orders.filter(function (o) { return !inSt(o, S_HIST); });
                badge(); render();
            } catch (e) { console.error('juquila_llevar limpiar historial', e); showToast('No se pudo limpiar el historial de pedidos para llevar' + (e && e.code ? ' (' + e.code + ')' : ''), 'error'); }
        };
        window.llvToggle = function () { storeConfig.takeoutOpen = storeConfig.takeoutOpen === false; saveData(); render(); };
        window.llvClose = function () { open = false; panel.style.display = 'none'; try { localStorage.setItem('llv_open', '0'); } catch (e) {} };
        function link() { var b = location.origin + location.pathname; if (b.slice(-1) === '/') b += 'index.html'; return b + '?vista=llevar'; }
        // Descargar el QR de pedidos para llevar como imagen PNG lista para mandar por WhatsApp
        window.llvQrDownload = async function () {
            try {
                if (typeof QRCode === 'undefined') { showToast('No se pudo generar el QR. Revisa tu conexión', 'error'); return; }
                var tmp = document.createElement('div');
                tmp.style.cssText = 'position:fixed;left:-9999px;top:0';
                document.body.appendChild(tmp);
                new QRCode(tmp, { text: link(), width: 840, height: 840, correctLevel: QRCode.CorrectLevel.H });
                var qc = tmp.querySelector('canvas');
                var W = 1080, H = 1400, c = document.createElement('canvas'); c.width = W; c.height = H;
                var g = c.getContext('2d');
                g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
                g.fillStyle = '#170908'; g.fillRect(0, 0, W, 14);
                var y = 70;
                var bl = document.getElementById('brand-logo');
                if (bl && bl.src) {
                    try {
                        var im = new Image(); im.src = bl.src; await im.decode();
                        var lh = 150, lw = im.width / im.height * lh;
                        g.drawImage(im, (W - lw) / 2, y, lw, lh); y += lh + 30;
                    } catch (e) {}
                }
                g.textAlign = 'center'; g.fillStyle = '#170908';
                g.font = '900 64px "Segoe UI", Roboto, Arial, sans-serif';
                g.fillText(String((storeConfig && storeConfig.businessName) || ('' + NEG.nombre + '')).toUpperCase(), W / 2, y + 60);
                g.fillStyle = '#c92a22'; g.font = '800 44px "Segoe UI", Roboto, Arial, sans-serif';
                g.fillText('Pedidos para llevar', W / 2, y + 125);
                var qy = y + 170;
                g.fillStyle = '#f1f5f9'; g.fillRect((W - 900) / 2, qy, 900, 900);
                if (qc) g.drawImage(qc, (W - 840) / 2, qy + 30, 840, 840);
                g.fillStyle = '#170908'; g.font = '800 42px "Segoe UI", Roboto, Arial, sans-serif';
                g.fillText('Escanea el código y haz tu pedido', W / 2, qy + 900 + 70);
                g.fillStyle = '#64748b'; g.font = '600 32px "Segoe UI", Roboto, Arial, sans-serif';
                g.fillText(('Pagas al recoger · Pedidos y reservaciones: ' + NEG.telefono + ''), W / 2, qy + 900 + 120);
                tmp.remove();
                var blob = await new Promise(function (res) { c.toBlob(res, 'image/png'); });
                var url = URL.createObjectURL(blob), a = document.createElement('a');
                a.href = url; a.download = 'QR_Pedidos_Para_Llevar.png';
                document.body.appendChild(a); a.click(); a.remove();
                setTimeout(function () { URL.revokeObjectURL(url); }, 15000);
                showToast('QR descargado como imagen', 'success');
            } catch (e) { showToast('No se pudo descargar el QR', 'error'); }
        };
        window.llvCopy = function () { try { navigator.clipboard.writeText(link()); showToast('Enlace copiado', 'success'); } catch (e) { prompt('Copia el enlace:', link()); } };

        /* ---------- Avisos grandes en pantalla ---------- */
        function sysNotify(t, b, tag) {
            try {
                if (!('Notification' in window) || Notification.permission !== 'granted') return;
                var op = { body: b, tag: tag, requireInteraction: true, vibrate: [300, 150, 300] };
                if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.showNotification) r.showNotification(t, op); else new Notification(t, op); }).catch(function () { try { new Notification(t, op); } catch (e) {} });
                else new Notification(t, op);
            } catch (e) {}
        }
        function alertInfo(o) {
            var r = role(), who = '#' + esc(o.code) + ' · ' + esc(o.name);
            if (r === 'mesero') return null;
            if (o.status === 'nuevo' && r !== 'cocina') return { c: '#0284c7', t: '🆕 ¡Nuevo pedido para llevar!', m: who + ' · ' + (o.items || []).length + ' producto(s)' + (r === 'admin' ? ' · ' + $m(totalOf(o)) : '') };
            if (false && (o.status === 'cocina' || o.status === 'preparando') && r === 'cocina') return { c: '#d97706', t: '🔥 ¡Pedido nuevo para cocinar!', m: who };
            if (o.status === 'cocinado' && r === 'admin') return { c: '#db2777', t: '🍽️ ¡Cocina terminó un pedido!', m: who + (r === 'admin' ? ' · avisa al cliente que ya puede pasar' : ' · llévalo al mostrador') };
            return null;
        }
        function drawAlerts() {
            var ids = Object.keys(alerts);
            if (!ids.length) { if (alertBox) { alertBox.remove(); alertBox = null; } if (alertIv) { clearInterval(alertIv); alertIv = null; } return; }
            if (!alertBox) { alertBox = document.createElement('div'); alertBox.id = 'llv-alerts'; alertBox.style.cssText = 'position:fixed;inset:0;z-index:100001;background:rgba(2,8,20,.7);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;overflow:auto'; document.body.appendChild(alertBox); }
            alertBox.innerHTML = ids.map(function (k) {
                var a = alerts[k];
                return '<div style="width:100%;max-width:460px;border-radius:22px;padding:20px;background:' + a.c + ';color:#fff;box-shadow:0 20px 60px rgba(0,0,0,.6);text-align:center"><div style="font-size:24px;font-weight:900">' + a.t + '</div><div style="font-size:17px;margin:8px 0 14px;font-weight:700">' + a.m + '</div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button onclick="llvAck(\'' + k + '\',true)" style="padding:12px 18px;border-radius:12px;background:#fff;color:#170908;font-weight:900;font-size:15px">Ver pedido</button><button onclick="llvAck(\'' + k + '\')" style="padding:12px 18px;border-radius:12px;background:rgba(0,0,0,.35);color:#fff;font-weight:800;font-size:15px">Entendido</button></div></div>';
            }).join('') + (ids.length > 1 ? '<button onclick="llvAckAll()" style="padding:10px 16px;border-radius:12px;background:#4a2318;color:#fff;font-weight:800">Entendido todos (' + ids.length + ')</button>' : '');
            if (!alertIv) alertIv = setInterval(function () { if (Object.keys(alerts).length) chime(); }, 6000);
        }
        // Recordatorio cada 20 s con voz hasta que el pedido de la web se atienda (cambia de estado)
        setInterval(function () {
            try {
                if (CUST || !orders.length) return;
                if (typeof storeConfig !== 'undefined' && storeConfig.soundAlerts === false) return;
                var r = role(), nuevos = 0, cocinar = 0, listos = 0;
                orders.forEach(function (o) {
                    if (o.status === 'nuevo' && r === 'admin') nuevos++;
                    else if (o.status === 'cocinado' && r === 'admin') listos++;
                });
                var msg = nuevos ? 'Pedido de la web sin aceptar' : cocinar ? 'Pedido de la web por cocinar' : listos ? 'Pedido de la web listo, avisa al cliente' : '';
                if (!msg) return;
                chime();
                if (typeof alertSpeak === 'function') setTimeout(function () { alertSpeak(msg); }, 1300);
            } catch (e) {}
        }, 20000);
        window.llvKitchenOrders = function () {
            var q = (typeof storeConfig !== 'undefined' && storeConfig.webSeq) || {};
            return orders.filter(function (o) { return (o.status === 'cocina' || o.status === 'preparando') && q[o._id]; }).map(function (o) { return { id: o._id, name: o.name, n: q[o._id], at: o.acceptedAt || o.createdAt, status: o.status }; });
        };
        function webFolioNum(o) { return ((typeof storeConfig !== 'undefined' && storeConfig.webSeq) || {})[o._id] || 0; }
        function seqTag(o) { var q = (typeof storeConfig !== 'undefined' && storeConfig.webSeq || {})[o._id]; return q ? '<span style="color:#fbbf24">' + kitchenNumLabel(q) + ' · WEB</span> ' : ''; }
        window.llvArrived = function (id) { webArrivedSet(id); render(); showToast('Cliente marcado como llegado', 'success'); };
        window.llvAck = function (k, view) { delete alerts[k]; drawAlerts(); if (view) { open = true; panel.style.display = 'block'; try { localStorage.setItem('llv_open', '1'); } catch (e) {} render(); } };
        window.llvAckAll = function () { alerts = {}; drawAlerts(); };
        function considerAlerts(initial) {
            var fresh = 0;
            orders.forEach(function (o) {
                var info = alertInfo(o), k = o._id + ':' + o.status;
                if (!info || seen[k]) return;
                seen[k] = 1; alerts[k] = info; fresh++;
                sysNotify(info.t.replace(/^\S+\s/, ''), info.m.replace(/&#39;|&amp;/g, ''), 'llv-' + o._id);
            });
            Object.keys(alerts).forEach(function (k) { var id = k.split(':')[0], st = k.split(':')[1], o = orders.find(function (x) { return x._id === id; }); if (!o || o.status !== st) delete alerts[k]; });
            try { sessionStorage.setItem('llv_seen', JSON.stringify(seen)); } catch (e) {}
            if (fresh) chime();
            drawAlerts();
        }

        /* ---------- Apartado de pedidos ---------- */
        function card(o, adm, bt) {
            var col = o.status === 'listo' ? '#34d399' : o.status === 'cocinado' ? '#f472b6' : (o.status === 'preparando' || o.status === 'cocina') ? '#fbbf24' : '#38bdf8';
            var base = o.status === 'cocina' || o.status === 'preparando' ? 'acceptedAt' : o.status === 'cocinado' ? 'cookedAt' : o.status === 'listo' ? 'readyAt' : 'createdAt';
            var m = mins(o, base), late = m >= 20 && o.status !== 'listo';
            var warn = m >= 10 && !late && o.status !== 'listo', tcol = late ? '#f87171' : warn ? '#fbbf24' : '#34d399', edge = late ? '#ef4444' : col;
            var stl = { nuevo: '🆕 NUEVO', cocina: '📥 ACEPTADO · EN FILA', preparando: '🔥 PREPARANDO', cocinado: '🍽️ COCINA TERMINÓ', listo: '✅ LISTO PARA RECOGER' }[o.status] || esc(o.status);
            return '<div style="border:1px solid ' + edge + ';border-left:6px solid ' + edge + ';border-radius:14px;padding:14px;background:#170908;' + (late ? 'box-shadow:0 8px 24px -12px #ef4444;' : '') + '">' +
                (late ? '<div style="margin:-4px -4px 10px;padding:6px 10px;border-radius:8px;background:#7f1d1d;color:#fecaca;font-size:12px;font-weight:800">⚠️ Lleva ' + m + ' min en este paso</div>' : '') +
                '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><span style="padding:4px 10px;border-radius:9999px;background:' + col + '22;color:' + col + ';border:1px solid ' + col + '66;font-size:11px;font-weight:900;letter-spacing:.04em">' + stl + '</span><span style="padding:4px 10px;border-radius:9999px;background:' + tcol + '22;color:' + tcol + ';font-size:13px;font-weight:900">⏱ ' + m + ' min</span></div>' +
                '<div style="margin-top:10px;font-size:20px;font-weight:900;color:#fff">' + (webFolioNum(o) ? '<span style="display:inline-block;margin-right:8px;padding:2px 10px;border-radius:10px;background:#fbbf24;color:#170908;font-size:24px;letter-spacing:.02em">Folio ' + kitchenNumLabel(webFolioNum(o)) + '</span><span style="font-size:11px;color:#fbbf24;margin-right:6px">WEB</span>' : '#' + esc(o.code) + ' · ') + esc(o.name) + '</div>' +
                '<div style="font-size:11px;color:#64748b;margin-top:2px">Código del pedido: ' + esc(o.code) + '</div>' +
                '<div style="font-size:12px;color:#94a3b8;margin-top:2px">📞 <a href="tel:' + esc(o.phone) + '" style="color:#7dd3fc">' + esc(o.phone) + '</a> · Pedido a las ' + hora(o.createdAt) + '</div>' +
                ((o.status === 'preparando' || o.status === 'cocina') ? (function () { var tk = ticksGet(o._id), tot = (o.items || []).length, dn = (o.items || []).filter(function (_, k) { return tk.indexOf(k) >= 0; }).length; return '<div style="margin-top:8px;font-size:12px;font-weight:800;color:' + (dn === tot && tot ? '#34d399' : '#fbbf24') + '">👨‍🍳 Cocina: ' + dn + ' de ' + tot + ' platillos listos</div>'; })() : '') +
                '<div style="margin:10px 0;border-top:1px solid #26100c">' + (o.items || []).map(function (i, ix) { var on = ticksGet(o._id).indexOf(ix) >= 0 && (o.status === 'preparando' || o.status === 'cocina' || o.status === 'cocinado'); return '<div style="display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-bottom:1px solid #26100c' + (on ? ';opacity:.75' : '') + '"><span style="min-width:34px;text-align:center;padding:2px 0;border-radius:8px;background:' + (on ? '#10b981' : '#26100c') + ';color:' + (on ? '#fff' : '#fbbf24') + ';font-weight:900;font-size:14px">' + (on ? '✓ ' : '') + i.qty + '×</span><div style="flex:1;font-size:15px;font-weight:700;color:' + (on ? '#64748b' : '#f1f5f9') + ';' + (on ? 'text-decoration:line-through' : '') + '">' + esc(i.name) + (i.note ? '<div style="font-size:12px;color:#fbbf24;font-weight:700">📝 ' + esc(i.note) + '</div>' : '') + '</div></div>'; }).join('') + '</div>' +
                (o.notes ? '<div style="font-size:12px;color:#fde68a;background:#422006;border-radius:8px;padding:6px 10px;margin-bottom:8px">📝 Nota del cliente: ' + esc(o.notes) + '</div>' : '') +
                (adm ? '<div style="display:flex;justify-content:space-between;font-weight:900;margin-bottom:10px;font-size:15px"><span style="color:#94a3b8">Total</span><span style="color:#34d399">' + $m(totalOf(o)) + '</span></div>' : '') +
                '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
                (adm && o.status === 'nuevo' ? '<button onclick="llvSet(\'' + o._id + '\',\'cocina\')" style="' + bt + 'background:#d97706">✅ Aceptar y mandar a cocina</button>' : '') +
                (role() === 'cocina' && inSt(o, S_COCINA) ? '<button onclick="llvKitchenDone(\'' + o._id + '\')" style="' + bt + 'background:#059669">✅ ¡LISTO!</button>' : '') +
                (role() !== 'cocina' && inSt(o, S_COCINA) ? '<span style="' + bt + 'background:#422006;color:#fbbf24">🔥 En cocina…</span>' : '') +
                (o.status === 'cocinado' ? '<span style="' + bt + 'background:#500724;color:#f9a8d4">🍽️ Cocina ya terminó</span>' : '') +
                (adm && o.status === 'cocinado' ? '<button onclick="llvSet(\'' + o._id + '\',\'listo\')" style="' + bt + 'background:#059669">📣 Ya pueden pasar por él</button>' : '') +
                (role() !== 'cocina' && o.status === 'listo' ? '<a href="https://wa.me/' + (typeof normalizePhone === 'function' && normalizePhone(o.phone) || '52' + o.phone) + '?text=' + encodeURIComponent('Hola ' + o.name + ', tu pedido #' + o.code + (' de ' + NEG.nombre + ' ya está listo para recoger.')) + '" target="_blank" style="' + bt + 'background:#16a34a;color:#fff">Avisar por WhatsApp</a>' : '') +
                (adm && inSt(o, S_ENTREGA.concat(S_COCINA, S_NUEVO)) ? (webArrivedGet(o._id) ? '<span style="' + bt + 'background:#064e3b;color:#6ee7b7">✔ Cliente llegó</span>' : '<button onclick="llvArrived(\'' + o._id + '\')" style="' + bt + 'background:#7c3aed">🙋 Cliente llegó</button>') + ((o.status === 'cocinado' || o.status === 'listo') && webArrivedGet(o._id) ? '<button onclick="llvPay(\'' + o._id + '\',\'Efectivo\')" style="' + bt + 'background:#0ea5e9">Cobrar efectivo</button><button onclick="llvPay(\'' + o._id + '\',\'Transferencia\')" style="' + bt + 'background:#6366f1">Cobrar transf.</button>' : '<span style="' + bt + 'background:#26100c;color:#fca5a5">🔒 Para cobrar falta: ' + [(o.status === 'cocinado' || o.status === 'listo') ? '' : 'que cocina termine', webArrivedGet(o._id) ? '' : 'que el cliente llegue'].filter(Boolean).join(' y ') + '</span>') : '') +
                (adm ? '<button onclick="llvSet(\'' + o._id + '\',\'cancelado\')" style="' + bt + 'background:#7f1d1d">Cancelar</button>' : '') + '</div></div>';
        }
        function section(title, color, list, adm, bt) {
            if (!list.length) return '';
            return '<div style="margin-bottom:18px"><h3 style="font-size:14px;font-weight:900;text-transform:uppercase;letter-spacing:.05em;color:' + color + ';margin:0 0 8px">' + title + ' (' + list.length + ')</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px">' + list.map(function (o) { return card(o, adm, bt); }).join('') + '</div></div>';
        }
        function render() {
            if (!open) return;
            var adm = isAdmin(), r = role(), bt = 'padding:8px 12px;border-radius:10px;font-weight:800;font-size:12px;';
            var fifo = function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); };
            var nuevos = orders.filter(function (o) { return inSt(o, S_NUEVO); }).sort(fifo), coc = orders.filter(function (o) { return inSt(o, S_COCINA); }).sort(fifo), ent = orders.filter(function (o) { return inSt(o, S_ENTREGA); }).sort(fifo), hist = orders.filter(function (o) { return inSt(o, S_HIST); }).sort(function (a, b) { return fifo(b, a); });
            var chip = function (n, l, c, ic) { return '<div style="padding:14px 14px 12px;border-radius:16px;background:linear-gradient(160deg,' + c + '24,#170908 72%);border:1px solid ' + c + '66"><div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:32px;font-weight:900;line-height:1;color:' + c + '">' + n + '</span><span style="font-size:22px">' + ic + '</span></div><div style="margin-top:8px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#cbd5e1;font-weight:800">' + l + '</div></div>'; };
            var openNow = storeConfig.takeoutOpen !== false, bt2 = bt + 'padding:10px 14px;border:1px solid rgba(255,255,255,.12);';
            var h = '<div style="max-width:1000px;margin:0 auto"><div style="position:sticky;top:0;z-index:5;background:#020814;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 0;margin-bottom:14px;border-bottom:1px solid #26100c"><div><h2 style="font-size:20px;font-weight:900;margin:0">🥡 Pedidos para llevar</h2><div style="margin-top:4px;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;color:' + (openNow ? '#34d399' : '#fb7185') + '"><span style="width:8px;height:8px;border-radius:50%;background:currentColor"></span>' + (openNow ? 'Recibiendo pedidos' : 'Pedidos en pausa') + '</div></div><button onclick="llvClose()" style="' + bt + 'background:#4a2318">✕ Cerrar</button></div>';
            h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:16px">' + chip(nuevos.length, 'Nuevos', '#38bdf8', '🆕') + chip(coc.length, 'En cocina', '#fbbf24', '🔥') + chip(ent.length, 'Por entregar', '#f472b6', '🍽️') + chip(hist.filter(function (o) { return o.status === 'entregado'; }).length, 'Entregados', '#34d399', '✅') + '</div>';
            var soundBtn = '<button onclick="llvSound()" style="' + bt2 + 'background:#6b3a2c">🔔 Probar sonido</button>';
            if (adm) {
                h += '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;padding:14px;border-radius:16px;background:#120605;border:1px solid #26100c;margin-bottom:18px">' +
                    '<div style="flex:1;min-width:230px"><div style="font-size:14px;font-weight:900;color:#fff">Enlace de pedidos para tus clientes</div><div style="font-size:11px;color:#94a3b8;margin:3px 0 12px;line-height:1.35">Compártelo o descarga el QR para que pidan desde su celular.</div><div style="display:flex;gap:8px;flex-wrap:wrap">' +
                    '<button onclick="llvToggle()" style="' + bt2 + 'background:' + (openNow ? '#059669' : '#be123c') + '">' + (openNow ? '🟢 Abierto · tocar para pausar' : '⏸ Pausado · tocar para abrir') + '</button>' +
                    '<button onclick="llvCopy()" style="' + bt2 + 'background:#0ea5e9">🔗 Copiar enlace</button>' +
                    '<button onclick="llvQrDownload()" style="' + bt2 + 'background:#7c3aed">⬇️ Descargar QR</button>' + soundBtn + '</div></div></div>';
            } else {
                h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">' + soundBtn + '</div>';
            }
            if (!nuevos.length && !coc.length && !ent.length) h += '<div style="text-align:center;padding:36px 12px;border:1px dashed #26100c;border-radius:16px;margin-bottom:18px"><div style="font-size:34px">🧾</div><div style="font-weight:800;color:#e2e8f0;margin-top:6px">No hay pedidos pendientes</div><div style="font-size:12px;color:#94a3b8;margin-top:3px">Cuando un cliente pida desde el enlace aparecerá aquí y sonará el aviso.</div></div>';
            h += section('🆕 Nuevos · por aceptar', '#38bdf8', nuevos, adm, bt) + section('🔥 En cocina', '#fbbf24', coc, adm, bt) + section('🍽️ Listos · por entregar', '#f472b6', ent, adm, bt);
            if (r !== 'cocina' && hist.length) h += '<div style="margin-bottom:18px"><h3 style="font-size:14px;font-weight:900;text-transform:uppercase;letter-spacing:.05em;color:#34d399;margin:0 0 8px">✅ Historial de hoy (' + hist.length + ')</h3><div style="background:#170908;border-radius:12px;overflow:hidden">' + hist.map(function (o) { return '<div style="display:flex;justify-content:space-between;gap:8px;padding:8px 12px;border-bottom:1px solid #26100c;font-size:13px"><span>' + (webFolioNum(o) ? '<b style="color:#fbbf24">' + kitchenNumLabel(webFolioNum(o)) + '</b> · ' : '') + '<b>#' + esc(o.code) + '</b> · ' + esc(o.name) + '</span><span style="color:' + (o.status === 'cancelado' ? '#f87171' : '#34d399') + '">' + (o.status === 'cancelado' ? 'Cancelado' : (adm ? $m(totalOf(o)) + ' · ' : '') + esc(o.method || '') + ' ' + hora(o.paidAt || o.updatedAt)) + '</span></div>'; }).join('') + '</div></div>';
            panel.innerHTML = h + '</div>';
        }
        window.llvSound = function () { chime(); try { Notification.requestPermission(); } catch (e) {} showToast('Sonido y avisos activados', 'success'); };
        // Palomitas de cocina: se guardan en la configuración sincronizada para que el admin y la cocina vean lo mismo
        function ticksGet(id) { try { return ((storeConfig.webTicks || {})[id]) || []; } catch (e) { return []; } }
        window.llvTick = function (id, idx) {
            try {
                if (!storeConfig.webTicks) storeConfig.webTicks = {};
                var a = (storeConfig.webTicks[id] || []).slice(), p = a.indexOf(idx);
                if (p >= 0) a.splice(p, 1); else a.push(idx);
                storeConfig.webTicks[id] = a;
                var keep = {}; orders.forEach(function (o) { if (storeConfig.webTicks[o._id]) keep[o._id] = storeConfig.webTicks[o._id]; });
                storeConfig.webTicks = keep;
                saveData();
            } catch (e) {}
            try { playUiSound('confirm'); } catch (e) {}
            try { renderKitchenView(); } catch (e) {}
            render();
        };
        window.llvRender = function () { render(); };
        window.llvStart = function (id) {
            var o = orders.find(function (x) { return x._id === id; }); if (!o || o.status !== 'cocina') return;
            var bl = (typeof window.kitchenWebBlocker === 'function') ? window.kitchenWebBlocker(id) : null;
            if (bl) { showToast('Primero termina ' + kitchenNumLabel(bl.k.n) + ' · ' + bl.t.name, 'warning'); return; }
            upd(id, { status: 'preparando' }); try { playUiSound('tick'); } catch (e) {}
        };
        window.llvKitchenDone = function (id) { var o = orders.find(function (x) { return x._id === id; }); if (!o || o.status !== 'preparando') return; window.llvSet(id, 'cocinado'); try { playUiSound('confirm'); } catch (e) {} };
        // Cocina: los pedidos de la web (ya aceptados por el admin) salen en las MISMAS columnas que los de mesa
        window.llvPendientes = function () {
            return orders.filter(function (o) { return o.status === 'cocina' || o.status === 'preparando'; }).reduce(function (l, o) {
                var tk = ticksGet(o._id);
                return l.concat((o.items || []).filter(function (i, ix) { return tk.indexOf(ix) < 0; }));
            }, []);
        };
        window.llvKitchenCards = function (colKey) {
            var map = { cocina: 'new', preparando: 'cooking', cocinado: 'ready', listo: 'ready' };
            var seq = (typeof storeConfig !== 'undefined' && storeConfig.webSeq) || {};
            return orders.filter(function (o) { return map[o.status] === colKey; }).map(function (o) {
                var at = o.status === 'cocina' ? (o.acceptedAt || o.createdAt) : (o.acceptedAt || o.createdAt);
                return { n: seq[o._id] || 0, at: at, html: webKitchenCardHtml(o, colKey) };
            });
        };
        function webKitchenCardHtml(o, col) {
            var n = webFolioNum(o);
            var mn = mins(o, 'acceptedAt');
            var timeCls = col === 'ready' ? 'bg-emerald-500/20 text-emerald-300' : (mn >= 20 ? 'bg-rose-500/30 text-rose-200 animate-pulse' : (mn >= 10 ? 'bg-amber-500/25 text-amber-200' : 'bg-slate-800 text-slate-300'));
            var border = col === 'ready' ? 'border-emerald-500/50 bg-emerald-950/20' : (col === 'cooking' ? 'border-orange-500/60 bg-orange-950/20' : 'border-amber-500/60 bg-slate-900');
            var hora = new Date(o.acceptedAt || o.createdAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
            var tk = ticksGet(o._id);
            var bl = (col === 'new' && typeof window.kitchenWebBlocker === 'function') ? window.kitchenWebBlocker(o._id) : null;
            var items = (o.items || []).map(function (i, ix) { return { i: i, ix: ix }; });
            var food = items.filter(function (x) { return !isDrinkItem(x.i); });
            var drinks = items.filter(function (x) { return isDrinkItem(x.i); });
            var falta = food.filter(function (x) { return tk.indexOf(x.ix) < 0; }).length;
            var canTick = col === 'cooking';
            var foodRows = food.map(function (x) {
                var i = x.i, on = tk.indexOf(x.ix) >= 0;
                var num = (typeof dishNumByItem === 'function') ? dishNumByItem(i) : '';
                return '<div class="flex items-start gap-3 py-2 border-b border-slate-800/80 last:border-0 ' + (on ? 'opacity-60' : '') + '">'
                    + '<span class="text-2xl font-black text-white w-12 shrink-0 text-right">' + i.qty + '×</span>'
                    + dishImgHtml({ sku: i.sku, name: i.name, image: i.image }, 'w-24 rounded-xl border border-slate-700')
                    + '<div class="min-w-0 flex-1"><p class="text-base font-extrabold text-white leading-tight ' + (on ? 'line-through' : '') + '">' + (num ? dishBadge(num, true) + ' ' : '') + esc(i.name) + '</p>'
                    + (typeof dishDescHtml === 'function' ? dishDescHtml(i.sku, 'mt-0.5 text-[11px] text-slate-400 leading-snug') : '')
                    + (i.note ? '<p class="mt-1 inline-block px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-black">📝 ' + esc(i.note) + '</p>' : '') + '</div>'
                    + (col === 'new' ? '' : '<button type="button" ' + (canTick ? 'onclick="llvTick(\'' + o._id + '\',' + x.ix + ')"' : 'disabled') + ' class="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center text-lg font-black border ' + ((on || col === 'ready') ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-900 text-slate-500 border-slate-600') + '" title="Platillo preparado">✓</button>')
                    + '</div>';
            }).join('');
            var drinkRows = drinks.length ? '<div class="mt-1 rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-2"><p class="text-[10px] font-extrabold text-cyan-300 uppercase tracking-wider mb-1">🍺 Bebidas · las entrega el admin, no se cocinan</p>'
                + drinks.map(function (x) { return '<p class="text-xs font-bold text-slate-300">' + x.i.qty + '× ' + esc(x.i.name) + '</p>'; }).join('') + '</div>' : '';
            var actions;
            if (col === 'new') {
                actions = bl ? '<p class="flex-1 text-center text-xs font-bold text-amber-300 py-2">⏳ En espera · primero termina ' + kitchenNumLabel(bl.k.n) + ' (' + esc(bl.t.name) + ')</p>'
                    : '<button onclick="llvStart(\'' + o._id + '\')" class="flex-1 py-3 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-xl text-sm shadow-md">🔥 EMPEZAR</button>';
            } else if (col === 'cooking') {
                actions = falta ? '<button disabled class="flex-1 py-3 bg-slate-800 text-slate-500 font-black rounded-xl text-sm cursor-not-allowed">✅ LISTO · palomea todo (' + (food.length - falta) + '/' + food.length + ')</button>'
                    : '<button onclick="llvKitchenDone(\'' + o._id + '\')" class="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl text-sm shadow-md">✅ ¡LISTO!</button>';
            } else actions = '<p class="flex-1 text-center text-xs font-bold text-emerald-300 py-2">✅ Listo · esperando a que lo entreguen al cliente</p>';
            return '<div class="rounded-2xl border-2 ' + border + ' p-3 shadow-xl">'
                + '<div class="flex items-start justify-between gap-2 pb-2 border-b border-slate-800"><div class="min-w-0"><div class="flex flex-wrap items-baseline gap-x-2">'
                + '<span class="text-3xl font-black text-amber-400">' + (n ? kitchenNumLabel(n) : '#' + esc(o.code)) + '</span>'
                + '<span class="text-xl font-black text-white">🥡 ' + esc(o.name) + '</span>'
                + '<span class="px-2 py-0.5 rounded-lg bg-sky-600/30 text-sky-200 border border-sky-500/40 text-[10px] font-black">WEB · PARA LLEVAR</span></div>'
                + '<p class="text-[11px] text-slate-400 font-semibold">Pedido web #' + esc(o.code) + ' · ' + hora + '</p></div>'
                + '<span class="px-2 py-1 rounded-lg text-xs font-black whitespace-nowrap ' + timeCls + '"><i class="fa-regular fa-clock mr-1"></i>' + mn + ' min</span></div>'
                + (o.notes ? '<p class="mt-2 px-3 py-1 rounded-lg bg-sky-700/60 text-sky-100 text-[11px] font-bold">Nota: ' + esc(o.notes) + '</p>' : '')
                + '<div class="py-1">' + foodRows + drinkRows + '</div><div class="flex gap-2 pt-2">' + actions + '</div></div>';
        }
        window.llvKitchenDone = function (id) { var o = orders.find(function (x) { return x._id === id; }); if (!o || o.status !== 'preparando') return; var tk = ticksGet(id); var pend = (o.items || []).filter(function (i, ix) { return !isDrinkItem(i) && tk.indexOf(ix) < 0; }).length; if (pend) { showToast('Faltan ' + pend + ' platillos por marcar', 'warning'); return; } window.llvSet(id, 'cocinado'); try { playUiSound('confirm'); } catch (e) {} };
        fab.onclick = function () { open = true; panel.style.display = 'block'; try { localStorage.setItem('llv_open', '1'); } catch (e) {} try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} render(); };
        setInterval(function () { if (open) render(); badge(); recoverSales(); }, 30000);
        var wait = setInterval(function () {
            if (started || typeof cloudDb === 'undefined' || !cloudDb) return;
            started = true; clearInterval(wait); fab.style.display = 'flex'; document.documentElement.classList.add('llv-ready');
            try { localStorage.setItem('llv_open', '0'); } catch (e) {}
            cloudDb.collection(COL).orderBy('createdAt', 'desc').limit(60).onSnapshot(function (s) {
                var cut = Date.now() - 36 * 3600 * 1000;
                orders = s.docs.map(function (d) { return Object.assign({ _id: d.id }, d.data()); }).filter(function (o) { return !o.cleared && new Date(o.createdAt).getTime() > cut; });
                // El número de orden se asigna al LLEGAR el pedido web (no cuando se acepta), para que la cocina respete el orden de llegada
                try {
                    if (isAdmin() && typeof isAdminUnlocked !== 'undefined' && isAdminUnlocked) {
                        var today = new Date().toDateString();
                        orders.slice().sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); }).forEach(function (o) {
                            if (o.status === 'nuevo' && new Date(o.createdAt).toDateString() === today && !((storeConfig.webSeq || {})[o._id])) assignWebSeq(o._id);
                        });
                    }
                } catch (e) {}
                badge(); considerAlerts(); render(); try { renderKitchenView(); } catch (e) {} recoverSales();
            }, function (e) { console.error('juquila_llevar listen', e); });
        }, 1000);
    })();