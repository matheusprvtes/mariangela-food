/* ============================================================
   MARIANGELA FOOD — ESTADO DO APP
   Guarda sessão, sacola, pedidos, pontos e cupons no aparelho
   (localStorage). No app real, cada função aqui vira uma chamada
   à API; as telas continuam chamando as mesmas funções.
   ============================================================ */
window.MF = window.MF || {};
MF.store = (function () {
    const D = window.MF_DATA;
    const KEY = 'mf-app-v1';
    const DAY = 864e5;

    const byId = (list, id) => list.find(x => x.id === id);
    const product = id => byId(D.PRODUCTS, id);
    const storeById = id => byId(D.STORES, id);
    const coupon = id => byId(D.COUPONS, id);
    const reward = id => byId(D.REWARDS, id);
    const round = n => Math.round(n * 100) / 100;

    /* ---------- Pedidos de exemplo (histórico) ---------- */
    function seedOrders() {
        const now = Date.now();
        const mk = (daysAgo, storeId, items, status, rating) => {
            const createdAt = new Date(now - daysAgo * DAY);
            createdAt.setHours(daysAgo % 2 ? 12 : 16, daysAgo * 7 % 60, 0, 0);
            const lines = items.map(([pid, qty]) => {
                const p = product(pid);
                return { productId: pid, name: p.name, qty, unit: p.price, opts: '', img: p.img, reward: false, pts: 0 };
            });
            const subtotal = round(lines.reduce((s, l) => s + l.unit * l.qty, 0));
            return {
                id: 'P' + (createdAt.getTime() / 1000 | 0).toString(36).toUpperCase(),
                code: String(1000 + (daysAgo * 379) % 9000),
                createdAt: createdAt.toISOString(),
                storeId, items: lines, subtotal, discount: 0, pointsUsed: 0, total: subtotal,
                payment: daysAgo % 3 ? 'pix' : 'card',
                pickup: { type: 'asap', at: new Date(createdAt.getTime() + 15 * 6e4).toISOString() },
                status, rating: rating || null,
                earned: status === 'retirado' ? Math.floor(subtotal * D.BRAND.pointsPerReal) : 0,
                cpf: false, note: ''
            };
        };
        return [
            mk(2, 'savassi', [['tortinha-batata', 2], ['cappuccino', 1]], 'retirado'),
            mk(5, 'savassi', [['medalhao', 1], ['trufa', 2]], 'retirado', { stars: 5, tags: ['Saboroso', 'Pronto no horário'], comment: '' }),
            mk(9, 'lourdes', [['coxinha', 3], ['suco', 1]], 'retirado'),
            mk(26, 'buritis', [['caixa-tortinhas', 1]], 'retirado', { stars: 4, tags: ['Bem embalado'], comment: '' }),
            mk(41, 'savassi', [['bolo-morango', 2]], 'cancelado'),
            mk(58, 'pampulha', [['ravioli', 1], ['refrigerante', 1]], 'reembolsado')
        ];
    }

    function seedPointsLog() {
        const now = Date.now();
        return [
            { at: new Date(now - 2 * DAY).toISOString(), desc: 'Pedido retirado · Savassi', amount: 39 },
            { at: new Date(now - 5 * DAY).toISOString(), desc: 'Pedido retirado · Savassi', amount: 70 },
            { at: new Date(now - 7 * DAY).toISOString(), desc: 'Compra no balcão · Lourdes', amount: 46 },
            { at: new Date(now - 12 * DAY).toISOString(), desc: 'Troca: Trufa de chocolate belga', amount: -500 },
            { at: new Date(now - 26 * DAY).toISOString(), desc: 'Pedido retirado · Buritis', amount: 69 },
            { at: new Date(now - 40 * DAY).toISOString(), desc: 'Bônus de boas-vindas', amount: 500 },
            { at: new Date(now - 60 * DAY).toISOString(), desc: 'Saldo de compras anteriores', amount: 2226 }
        ];
    }

    function fresh() {
        return {
            v: 1,
            session: null,                 // null | 'user' | 'guest'
            user: null,
            storeId: 'savassi',
            cart: [],
            cartCoupon: null,
            coupons: { active: ['c-10'] },
            points: 0,
            pointsLog: [],
            orders: [],
            settings: {
                country: 'BR',
                biometrics: false,
                notif: { pedidos: true, ofertas: true, novidades: false, pontos: true, push: true, email: true, whatsapp: false }
            },
            sessionStarted: null
        };
    }

    let S = load();
    function load() {
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) return Object.assign(fresh(), JSON.parse(raw));
        } catch (e) { /* storage indisponível */ }
        return fresh();
    }
    function save() {
        try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* cheio ou privado */ }
        Array.from(listeners).forEach(fn => fn(S));
    }
    const listeners = new Set();

    /* ---------- Sessão ---------- */
    function login(email) {
        const keepCart = S.cart;
        S.session = 'user';
        S.user = Object.assign({}, D.DEMO_USER, email ? { email } : {});
        S.points = D.DEMO_POINTS;
        S.pointsLog = seedPointsLog();
        S.orders = seedOrders();
        S.cart = keepCart;
        S.sessionStarted = new Date().toISOString();
        save();
    }
    function register(data) {
        login(data.email);
        S.user.name = data.name || S.user.name;
        S.user.phone = data.phone || S.user.phone;
        S.points = 500;
        S.pointsLog = [{ at: new Date().toISOString(), desc: 'Bônus de boas-vindas', amount: 500 }];
        S.orders = [];
        save();
    }
    function guest() { S.session = 'guest'; save(); }
    function logout() {
        const settings = S.settings;
        S = fresh();
        S.settings = settings;
        save();
    }
    function reset() { S = fresh(); save(); }

    /* ---------- Unidade ---------- */
    function storeStatus(store, at) {
        const d = at || new Date();
        const h = store.hours[d.getDay()];
        const now = d.getHours() + d.getMinutes() / 60;
        if (h && now >= h[0] && now < h[1] - 0.25) return { open: true, label: 'Aberto até ' + h[1] + 'h', closes: h[1] };
        // próxima abertura
        for (let i = 0; i < 8; i++) {
            const nd = new Date(d.getTime() + i * DAY);
            const nh = store.hours[nd.getDay()];
            if (!nh) continue;
            if (i === 0 && now >= nh[0]) continue;
            const when = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : nd.toLocaleDateString('pt-BR', { weekday: 'long' });
            return { open: false, label: 'Fechado · abre ' + when + ' às ' + nh[0] + 'h' };
        }
        return { open: false, label: 'Fechado' };
    }

    /* ---------- Sacola ---------- */
    function lineUnitPrice(p, opts) {
        let price = p.price;
        p.options.forEach(g => {
            const sel = opts && opts[g.id];
            const ids = Array.isArray(sel) ? sel : sel ? [sel] : [];
            ids.forEach(id => { const it = g.items.find(i => i.id === id); if (it) price += it.price; });
        });
        return round(price);
    }
    function optsLabel(p, opts) {
        const parts = [];
        p.options.forEach(g => {
            const sel = opts && opts[g.id];
            const ids = Array.isArray(sel) ? sel : sel ? [sel] : [];
            ids.forEach(id => { const it = g.items.find(i => i.id === id); if (it) parts.push(it.label); });
        });
        return parts.join(' · ');
    }
    function addToCart(productId, qty, opts, note, rewardId) {
        const key = productId + '|' + JSON.stringify(opts || {}) + '|' + (note || '') + '|' + (rewardId || '');
        const existing = S.cart.find(l => l.key === key);
        if (existing) existing.qty += qty;
        else S.cart.push({ key, productId, qty, opts: opts || {}, note: note || '', rewardId: rewardId || null });
        save();
    }
    function updateLine(key, patch) {
        const l = S.cart.find(x => x.key === key);
        if (!l) return;
        Object.assign(l, patch);
        if (l.qty <= 0) S.cart = S.cart.filter(x => x !== l);
        if (!S.cart.length) S.cartCoupon = null;
        save();
    }
    function replaceLine(key, productId, qty, opts, note) {
        S.cart = S.cart.filter(x => x.key !== key);
        addToCart(productId, qty, opts, note);
    }
    function clearCart() { S.cart = []; S.cartCoupon = null; save(); }

    function cartLines() {
        return S.cart.map(l => {
            const p = product(l.productId);
            if (!p) return null;
            const r = l.rewardId ? reward(l.rewardId) : null;
            const unit = r ? 0 : lineUnitPrice(p, l.opts);
            return { line: l, p, reward: r, unit, total: round(unit * l.qty), pts: r ? r.pts * l.qty : 0, label: optsLabel(p, l.opts) };
        }).filter(Boolean);
    }
    function couponCheck(c, subtotal, lines) {
        if (!c) return { ok: false, reason: '' };
        if (c.kind === 'price') {
            const has = lines.some(x => x.p.id === c.productId && !x.reward);
            if (!has) return { ok: false, reason: 'Adicione ' + product(c.productId).name + ' à sacola' };
        }
        if (c.min && subtotal < c.min) return { ok: false, reason: 'Pedido mínimo de ' + MF.fmt.money(c.min) };
        return { ok: true };
    }
    function couponDiscount(c, subtotal, lines) {
        if (!couponCheck(c, subtotal, lines).ok) return 0;
        if (c.kind === 'percent') return round(subtotal * c.value / 100);
        if (c.kind === 'fixed') return Math.min(c.value, subtotal);
        if (c.kind === 'price') {
            const l = lines.find(x => x.p.id === c.productId && !x.reward);
            return Math.max(0, round(l.unit - c.value)); // vale para 1 unidade
        }
        return 0;
    }
    function totals() {
        const lines = cartLines();
        const subtotal = round(lines.reduce((s, l) => s + l.total, 0));
        const pts = lines.reduce((s, l) => s + l.pts, 0);
        const c = S.cartCoupon ? coupon(S.cartCoupon) : null;
        const discount = couponDiscount(c, subtotal, lines);
        const total = round(Math.max(0, subtotal - discount));
        const count = lines.reduce((s, l) => s + l.line.qty, 0);
        const party = lines.some(l => l.p.party);
        return { lines, subtotal, discount, total, pts, count, coupon: c, couponState: couponCheck(c, subtotal, lines), party, earn: Math.floor(total * D.BRAND.pointsPerReal) };
    }

    /* ---------- Cupons ---------- */
    function activateCoupon(id) {
        if (!S.coupons.active.includes(id)) S.coupons.active.push(id);
        save();
    }
    function applyCoupon(id) { S.cartCoupon = id; save(); }

    /* ---------- Pedidos ---------- */
    function placeOrder(opts) {
        const t = totals();
        const now = new Date();
        const order = {
            id: 'P' + (now.getTime() / 1000 | 0).toString(36).toUpperCase(),
            code: String(1000 + Math.floor(Math.random() * 9000)),
            createdAt: now.toISOString(),
            storeId: S.storeId,
            items: t.lines.map(l => ({ productId: l.p.id, name: l.p.name, qty: l.line.qty, unit: l.unit, opts: l.label, note: l.line.note, img: l.p.img, reward: !!l.reward, pts: l.pts })),
            subtotal: t.subtotal, discount: t.discount, pointsUsed: t.pts, total: t.total,
            couponId: t.discount > 0 && t.coupon ? t.coupon.id : null,
            payment: opts.payment,
            pickup: opts.pickup,
            status: 'recebido',
            rating: null,
            earned: t.earn,
            cpf: opts.cpf || false,
            note: opts.note || ''
        };
        S.orders.unshift(order);
        if (t.pts) {
            S.points -= t.pts;
            S.pointsLog.unshift({ at: now.toISOString(), desc: 'Troca de pontos · pedido #' + order.code, amount: -t.pts });
        }
        if (order.couponId) S.coupons.active = S.coupons.active.filter(id => id !== order.couponId);
        S.cart = [];
        S.cartCoupon = null;
        save();
        return order;
    }
    function order(id) { return S.orders.find(o => o.id === id); }
    function setOrder(id, patch) {
        const o = order(id);
        if (!o) return;
        const wasDone = o.status === 'retirado';
        Object.assign(o, patch);
        if (!wasDone && o.status === 'retirado' && o.earned) {
            S.points += o.earned;
            S.pointsLog.unshift({ at: new Date().toISOString(), desc: 'Pedido retirado · ' + storeById(o.storeId).name, amount: o.earned });
        }
        if (o.status === 'cancelado' && o.pointsUsed) {
            S.points += o.pointsUsed;
            S.pointsLog.unshift({ at: new Date().toISOString(), desc: 'Estorno de pontos · pedido #' + o.code, amount: o.pointsUsed });
            o.pointsUsed = 0;
        }
        save();
    }
    /* Simulação do andamento: recebido -> preparo -> pronto (só pedidos "agora") */
    function liveStatus(o) {
        if (['retirado', 'cancelado', 'reembolsado'].includes(o.status)) return o.status;
        if (o.pickup.type === 'scheduled') {
            const start = new Date(o.pickup.at).getTime() - D.BRAND.prepMinutes * 6e4;
            if (Date.now() < start) return 'agendado';
        }
        const base = o.pickup.type === 'scheduled' ? new Date(o.pickup.at).getTime() - D.BRAND.prepMinutes * 6e4 : new Date(o.createdAt).getTime();
        const s = (Date.now() - base) / 1000;
        const st = s < 10 ? 'recebido' : s < 25 ? 'preparo' : 'pronto';
        if (st !== o.status) { o.status = st; save(); }
        return st;
    }

    return {
        get: () => S,
        save, on: fn => (listeners.add(fn), () => listeners.delete(fn)),
        login, register, guest, logout, reset,
        product, storeById, coupon, reward,
        store: () => storeById(S.storeId),
        setStore: id => { S.storeId = id; save(); },
        storeStatus,
        addToCart, updateLine, replaceLine, clearCart, cartLines, totals, lineUnitPrice, optsLabel,
        activateCoupon, applyCoupon, couponCheck,
        placeOrder, order, setOrder, liveStatus,
        DAY
    };
})();
