/* ============================================================
   MARIANGELA FOOD — NÚCLEO DO APP
   Roteador por hash (#/rota), transições entre telas, barra de
   abas, barra da sacola, splash e ações compartilhadas.
   ============================================================ */
(function () {
    const st = MF.store;
    const { icon, esc } = MF.ui;

    /* ---------- Rotas ---------- */
    const ROUTES = [
        ['/login', 'login', { open: true, theme: 'dark' }],
        ['/cadastro', 'cadastro', { open: true }],
        ['/recuperar', 'recuperar', { open: true }],
        ['/inicio', 'home', { tab: 'inicio', cart: true, theme: 'dark' }],
        ['/unidades', 'unidades', {}],
        ['/categoria/:id', 'categoria', { tab: 'inicio', cart: true }],
        ['/busca', 'busca', { cart: true }],
        ['/produto/:id', 'produto', {}],
        ['/sacola', 'sacola', {}],
        ['/finalizar', 'finalizar', { auth: true }],
        ['/pedido/:id', 'pedido', { auth: true }],
        ['/cupons', 'cupons', { tab: 'cupons', cart: true }],
        ['/meu-food', 'meufood', { tab: 'meufood', cart: true, theme: 'dark' }],
        ['/meu-food/extrato', 'extrato', { auth: true }],
        ['/meu-food/recompensa/:id', 'recompensa', {}],
        ['/conta', 'conta', { tab: 'conta' }],
        ['/conta/perfil', 'perfil', { auth: true }],
        ['/conta/seguranca', 'seguranca', { auth: true }],
        ['/conta/seguranca/senha', 'senha', { auth: true }],
        ['/conta/seguranca/dispositivos', 'dispositivos', { auth: true }],
        ['/conta/cupons', 'meuscupons', { auth: true }],
        ['/conta/pedidos', 'pedidos', { auth: true }],
        ['/conta/pedidos/:id', 'pedido', { auth: true }],
        ['/conta/configuracoes', 'configuracoes', {}],
        ['/conta/configuracoes/pais', 'pais', {}],
        ['/conta/configuracoes/notificacoes', 'notificacoes', {}],
        ['/conta/ajuda', 'ajuda', {}]
    ].map(([path, screen, meta]) => {
        const keys = [];
        const rx = new RegExp('^' + path.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '$');
        return { path, screen, meta, rx, keys };
    });
    const TABS = { inicio: '#/inicio', cupons: '#/cupons', meufood: '#/meu-food', conta: '#/conta' };

    function parse(hash) {
        const raw = (hash || '').replace(/^#/, '') || '/inicio';
        const [path, qs] = raw.split('?');
        const query = Object.fromEntries(new URLSearchParams(qs || ''));
        for (const r of ROUTES) {
            const m = path.match(r.rx);
            if (m) {
                const params = {};
                r.keys.forEach((k, i) => params[k] = decodeURIComponent(m[i + 1]));
                return { route: r, params, query, path };
            }
        }
        return null;
    }

    /* ---------- Pilha de navegação (para saber se é avançar ou voltar) ---------- */
    let stack = [];
    let pending = null;          // { replace, dir }
    const scrollMem = {};
    let current = null;          // { hash, screen, el, def }

    /* opts: replace (não cria entrada no histórico), root (a tela vira a base da pilha), dir (push|pop|fade) */
    MF.go = function (hash, opts) {
        opts = opts || {};
        if (opts.root) opts.replace = true;
        if (hash === location.hash) {
            if (opts.root) stack = [hash];
            pending = null; render(hash, opts.dir || 'fade'); return;
        }
        pending = { replace: !!opts.replace, root: !!opts.root, dir: opts.dir };
        if (opts.replace) location.replace(hash); else location.hash = hash;
    };
    MF.back = function (fallback) {
        if (stack.length > 1) { history.back(); return; }
        const parent = fallback || (current && current.hash.replace(/\/[^/]+(\?.*)?$/, '')) || '#/inicio';
        MF.go(parent.length > 2 ? parent : '#/inicio', { replace: true, dir: 'pop' });
    };
    MF.refresh = function () { if (current) render(current.hash, 'none'); };

    function onHash() {
        while (MF.ui.closeTopSheet()) { /* fecha sheets abertos ao navegar */ }
        const h = location.hash || '#/inicio';
        let dir;
        if (pending && pending.root) {
            stack = [h];
            dir = pending.dir || 'fade';
        } else if (pending && pending.replace) {
            stack[stack.length ? stack.length - 1 : 0] = h;
            dir = pending.dir || 'fade';
        } else if (stack.length > 1 && stack[stack.length - 2] === h) {
            stack.pop(); dir = 'pop';
        } else {
            stack.push(h); dir = (pending && pending.dir) || 'push';
        }
        pending = null;
        render(h, dir);
    }

    /* ---------- Render ---------- */
    const view = document.getElementById('view');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function render(hash, dir) {
        const m = parse(hash);
        if (!m) { MF.go('#/inicio', { replace: true }); return; }
        const S = st.get();

        // Sem sessão -> login. Visitante em área de conta -> login com retorno.
        if (!m.route.meta.open && !S.session) { MF.go('#/login', { replace: true, dir: 'fade' }); return; }
        if (m.route.meta.auth && S.session !== 'user') {
            MF.go('#/login?next=' + encodeURIComponent(hash), { replace: true, dir: 'fade' }); return;
        }

        const factory = MF.screens[m.route.screen];
        const def = factory(m.params, m.query);
        if (!def) { MF.go('#/inicio', { replace: true }); return; }

        const old = current;
        if (old) {
            const sc = old.el.querySelector('.scroll');
            if (sc) scrollMem[old.hash] = sc.scrollTop;
            if (old.def.unmount) old.def.unmount();
        }

        const el = document.createElement('section');
        el.className = 'screen ' + (def.cls || '') + (m.route.meta.tab ? ' has-tabbar' : '');
        el.setAttribute('tabindex', '-1');
        el.innerHTML = def.html;
        view.appendChild(el);
        current = { hash, def, el, meta: m.route.meta };

        const sc = el.querySelector('.scroll');
        if (sc && (dir === 'pop' || dir === 'none') && scrollMem[hash] != null) sc.scrollTop = scrollMem[hash];
        if (def.mount) def.mount(el);
        collapseTitle(el);

        document.title = (def.title ? def.title + ' · ' : '') + 'Mariangela Food';
        const theme = def.theme || m.route.meta.theme || 'light';
        document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#151515' : '#FFFFFF';
        document.documentElement.dataset.theme = theme;

        if (old) {
            if (dir === 'none' || reduceMotion) { old.el.remove(); }
            else {
                el.classList.add('enter-' + dir);
                old.el.classList.add('leave-' + dir);
                old.el.setAttribute('aria-hidden', 'true');
                const done = () => { old.el.remove(); el.classList.remove('enter-' + dir); };
                setTimeout(done, dir === 'fade' ? 200 : 340);
            }
        }
        if (dir !== 'none') el.focus({ preventScroll: true });
        chrome();
    }

    /* Título grande que "encolhe" para a barra superior ao rolar */
    function collapseTitle(el) {
        const big = el.querySelector('.page-title');
        const sc = el.querySelector('.scroll');
        if (!big || !sc || !('IntersectionObserver' in window)) return;
        const io = new IntersectionObserver(([e]) => el.classList.toggle('is-scrolled', !e.isIntersecting), { root: sc, rootMargin: '-8px 0px 0px 0px' });
        io.observe(big);
    }

    /* ---------- Barra de abas e barra da sacola ---------- */
    const tabbar = document.getElementById('tabbar');
    const cartbar = document.getElementById('cartbar');
    function chrome() {
        const meta = current ? current.meta : {};
        tabbar.hidden = !meta.tab;
        tabbar.querySelectorAll('[data-tab]').forEach(b => {
            const on = b.dataset.tab === meta.tab;
            b.classList.toggle('is-on', on);
            if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
        });
        const t = st.totals();
        const show = !!meta.cart && t.count > 0;
        cartbar.hidden = !show;
        cartbar.classList.toggle('no-tabbar', !meta.tab);
        if (current) current.el.classList.toggle('has-cartbar', show);
        if (show) {
            cartbar.querySelector('.cartbar-count').textContent = t.count;
            cartbar.querySelector('.cartbar-total').textContent = MF.fmt.money(t.total) + (t.pts ? ' + ' + MF.fmt.pts(t.pts) : '');
        }
    }
    st.on(() => chrome());

    /* ---------- Ações compartilhadas ---------- */
    MF.actions = {
        'quick-add'(el) {
            const p = st.product(el.dataset.id);
            if (p.options.some(g => g.required && g.items.length > 1) || p.party) { MF.go('#/produto/' + p.id); return; }
            st.addToCart(p.id, 1, {}, '');
            MF.ui.haptic();
            MF.ui.toast(p.name + ' na sacola', { icon: 'bag', action: 'Ver', onAction: () => MF.go('#/sacola') });
            el.classList.add('is-added');
            setTimeout(() => el.classList.remove('is-added'), 700);
        }
    };

    MF.requireLogin = function (msg) {
        MF.ui.sheet({
            title: 'Entre na sua conta',
            html: '<div class="login-prompt"><span class="login-prompt-ic">' + icon('user') + '</span>' +
                '<p>' + esc(msg || 'Entre para fazer pedidos, juntar pontos e usar cupons.') + '</p>' +
                '<button type="button" class="btn btn-primary btn-block" data-go="#/login?next=' + encodeURIComponent(location.hash) + '">Entrar</button>' +
                '<button type="button" class="btn btn-ghost btn-block" data-go="#/cadastro">Criar conta · ganhe 500 pts</button></div>'
        });
    };

    /* ---------- Cliques (delegação) ---------- */
    const app = document.getElementById('app');
    app.addEventListener('click', e => {
        const inOverlay = e.target.closest('.sheet-wrap, .dialog-wrap');
        const go = e.target.closest('[data-go]');
        if (go) {
            e.preventDefault();
            if (inOverlay) MF.ui.closeTopSheet();
            const o = {};
            if (go.hasAttribute('data-replace')) { o.replace = true; o.dir = 'fade'; }
            MF.go(go.dataset.go, o);
            return;
        }
        if (inOverlay) return;
        const tab = e.target.closest('[data-tab]');
        if (tab) {
            const h = TABS[tab.dataset.tab];
            if (current && current.meta.tab === tab.dataset.tab && current.hash === h) {
                const sc = current.el.querySelector('.scroll');
                if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
            MF.go(h, { root: true, dir: 'fade' });
            return;
        }
        const back = e.target.closest('[data-back]');
        if (back) { MF.back(back.dataset.back || undefined); return; }
        const act = e.target.closest('[data-act]');
        if (act && current) {
            const fn = (current.def.actions && current.def.actions[act.dataset.act]) || MF.actions[act.dataset.act];
            if (fn) fn.call(current.def, act, e);
        }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') MF.ui.closeTopSheet(); });

    /* ---------- Início ---------- */
    window.addEventListener('hashchange', onHash);
    const startHash = location.hash && parse(location.hash) ? location.hash : '#/inicio';
    stack = [startHash];
    if (location.hash !== startHash) history.replaceState(null, '', startHash);
    render(startHash, 'none');

    const splash = document.getElementById('splash');
    const minSplash = new Promise(r => setTimeout(r, 1700));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([minSplash, fonts]).then(() => {
        splash.classList.add('is-out');
        setTimeout(() => splash.remove(), 600);
    });

    /* PWA: funciona offline e pode ser instalado na tela inicial */
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
})();
