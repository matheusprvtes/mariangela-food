/* ============================================================
   MARIANGELA FOOD — TELAS DE COMPRA
   Login · Home · Unidades · Cardápio · Busca · Produto · Sacola
   Finalizar · Pedido (acompanhamento) · Cupons
   ============================================================ */
window.MF = window.MF || {};
MF.screens = MF.screens || {};

/* ---------- Peças compartilhadas entre as telas ---------- */
MF.h = (function () {
    const { esc, icon, media } = MF.ui;
    const f = MF.fmt;

    function appbar(title, o) {
        o = o || {};
        const left = o.close
            ? '<button type="button" class="icon-btn" ' + (o.closeAct ? 'data-act="' + o.closeAct + '"' : 'data-back') + ' aria-label="Fechar">' + icon('x') + '</button>'
            : o.back === false ? '<span class="icon-btn-space"></span>'
            : '<button type="button" class="icon-btn" data-back aria-label="Voltar">' + icon('chev-l') + '</button>';
        return '<header class="appbar' + (o.collapse ? ' appbar-collapse' : '') + (o.dark ? ' appbar-dark' : '') + '">' + left +
            '<h1 class="appbar-title">' + esc(title) + '</h1>' +
            '<div class="appbar-r">' + (o.right || '<span class="icon-btn-space"></span>') + '</div></header>';
    }
    function price(p) {
        return '<span class="price">' + f.money(p.price) + (p.old ? ' <s class="price-old">' + f.money(p.old) + '</s>' : '') + '</span>';
    }
    function tag(p) {
        if (p.old) return '<span class="ptag ptag-offer">-' + Math.round((1 - p.price / p.old) * 100) + '%</span>';
        if (p.tags[0]) return '<span class="ptag' + (p.tags[0] === 'Novo' ? ' ptag-new' : '') + '">' + esc(p.tags[0]) + '</span>';
        return '';
    }
    function pcard(p) {
        return '<article class="pcard">' +
            '<button type="button" class="pcard-hit" data-go="#/produto/' + p.id + '" aria-label="' + esc(p.name) + ', ' + f.money(p.price) + '"></button>' +
            media(p, 'pcard-media') + tag(p) +
            '<div class="pcard-body"><h3 class="pcard-name">' + esc(p.name) + '</h3>' + price(p) + '</div>' +
            '<button type="button" class="pcard-add" data-act="quick-add" data-id="' + p.id + '" aria-label="Adicionar ' + esc(p.name) + '">' + icon('plus') + '</button>' +
            '</article>';
    }
    function prow(p) {
        return '<div class="prow">' +
            '<button type="button" class="prow-hit" data-go="#/produto/' + p.id + '" aria-label="' + esc(p.name) + '"></button>' +
            media(p, 'prow-media') +
            '<div class="prow-body"><h3>' + esc(p.name) + '</h3><p>' + esc(p.desc) + '</p>' + price(p) + '</div>' +
            '<button type="button" class="pcard-add" data-act="quick-add" data-id="' + p.id + '" aria-label="Adicionar ' + esc(p.name) + '">' + icon('plus') + '</button>' +
            '</div>';
    }
    function secHead(title, go, label) {
        return '<div class="sec-head"><h2>' + title + '</h2>' + (go ? '<button type="button" class="link" data-go="' + go + '">' + (label || 'Ver tudo') + icon('chev-r') + '</button>' : '') + '</div>';
    }
    function empty(ic, title, text, btn) {
        return '<div class="empty"><span class="empty-ic">' + icon(ic) + '</span><h2>' + esc(title) + '</h2>' + (text ? '<p>' + esc(text) + '</p>' : '') + (btn || '') + '</div>';
    }
    function row(o) {
        const tagName = o.go || o.act || o.href ? (o.href ? 'a' : 'button') : 'div';
        const attrs = o.go ? ' type="button" data-go="' + o.go + '"' : o.act ? ' type="button" data-act="' + o.act + '"' + (o.id ? ' data-id="' + o.id + '"' : '') : o.href ? ' href="' + o.href + '" target="_blank" rel="noopener"' : '';
        return '<' + tagName + ' class="row' + (o.cls ? ' ' + o.cls : '') + '"' + attrs + '>' +
            (o.icon ? '<span class="row-ic">' + icon(o.icon) + '</span>' : '') +
            '<span class="row-txt"><span class="row-label">' + esc(o.label) + '</span>' + (o.sub ? '<span class="row-sub">' + esc(o.sub) + '</span>' : '') + '</span>' +
            (o.badge ? '<span class="badge">' + esc(o.badge) + '</span>' : '') +
            (o.right != null ? o.right : (tagName === 'div' ? '' : '<span class="row-chev">' + icon(o.href ? 'ext' : 'chev-r') + '</span>')) +
            '</' + tagName + '>';
    }
    function sw(id, on, label) {
        return '<label class="switch"><input type="checkbox" data-sw="' + id + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(label || '') + '"><span class="switch-ui" aria-hidden="true"></span></label>';
    }
    function statusChip(store) {
        const s = MF.store.storeStatus(store);
        return '<span class="status ' + (s.open ? 'is-open' : 'is-closed') + '">' + esc(s.label) + '</span>';
    }
    function couponValue(c) {
        if (c.kind === 'price') return MF.ui.bigPrice(c.value);
        if (c.kind === 'percent') return '<span class="bigprice">' + c.value + '<sup>%</sup><em>OFF</em></span>';
        return '<span class="bigprice"><small>R$</small>' + c.value + '<em>OFF</em></span>';
    }
    function couponCode(id) {
        let h = 7;
        for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
        return 'MF' + h.toString(36).toUpperCase().slice(0, 6).padEnd(6, 'X');
    }
    function couponUntil(c) { return new Date(Date.now() + c.until * MF.store.DAY); }
    function maskPhone(v) {
        const d = v.replace(/\D/g, '').slice(0, 11);
        if (d.length <= 2) return d.length ? '(' + d : '';
        if (d.length <= 7) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
        return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    }
    function maskCpf(v) {
        const d = v.replace(/\D/g, '').slice(0, 11);
        return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    function pwField(id, label, auto) {
        return '<label class="field"><span class="field-label">' + esc(label) + '</span><span class="field-pw">' +
            '<input type="password" id="' + id + '" autocomplete="' + (auto || 'current-password') + '" required>' +
            '<button type="button" class="pw-eye" data-eye="' + id + '" aria-label="Mostrar senha">' + icon('eye') + '</button></span></label>';
    }
    function bindEyes(root) {
        root.querySelectorAll('[data-eye]').forEach(b => b.addEventListener('click', () => {
            const i = root.querySelector('#' + b.dataset.eye);
            const show = i.type === 'password';
            i.type = show ? 'text' : 'password';
            b.innerHTML = icon(show ? 'eye-off' : 'eye');
            b.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
        }));
    }
    const statusLabel = {
        agendado: 'Agendado', recebido: 'Pedido recebido', preparo: 'Em preparo', pronto: 'Pronto para retirada',
        retirado: 'Pedido retirado', cancelado: 'Pedido cancelado', reembolsado: 'Reembolsado'
    };
    return { appbar, price, pcard, prow, secHead, empty, row, sw, statusChip, couponValue, couponCode, couponUntil, maskPhone, maskCpf, pwField, bindEyes, statusLabel, tag };
})();

/* ---------- Ações usadas em várias telas ---------- */
MF.reorder = function (orderId) {
    const o = MF.store.order(orderId);
    let n = 0;
    o.items.forEach(it => { if (!it.reward && MF.store.product(it.productId)) { MF.store.addToCart(it.productId, it.qty, {}, ''); n += it.qty; } });
    MF.ui.haptic();
    MF.ui.toast(n + (n === 1 ? ' item adicionado' : ' itens adicionados') + ' à sacola', { icon: 'bag' });
    MF.go('#/sacola');
};
MF.rateSheet = function (orderId, done) {
    const { icon, esc } = MF.ui;
    const TAGS = ['Saboroso', 'Pronto no horário', 'Bem embalado', 'Temperatura certa', 'Atendimento'];
    let stars = 0;
    const picked = new Set();
    const s = MF.ui.sheet({
        title: 'Como foi seu pedido?',
        html: '<div class="rate"><div class="rate-stars" role="radiogroup" aria-label="Nota">' +
            [1, 2, 3, 4, 5].map(i => '<button type="button" class="rate-star" data-act="star" data-v="' + i + '" role="radio" aria-checked="false" aria-label="' + i + ' estrela' + (i > 1 ? 's' : '') + '">' + icon('star-f') + '</button>').join('') +
            '</div><p class="rate-hint">Toque nas estrelas para avaliar</p>' +
            '<div class="chip-wrap">' + TAGS.map(t => '<button type="button" class="chip" data-act="tag" data-t="' + esc(t) + '" aria-pressed="false">' + esc(t) + '</button>').join('') + '</div>' +
            '<label class="field"><span class="field-label">Quer contar mais? (opcional)</span><textarea id="rateTxt" rows="3" maxlength="280" placeholder="Sua opinião ajuda a unidade a melhorar"></textarea></label>' +
            '<button type="button" class="btn btn-primary btn-block" data-act="send" disabled>Enviar avaliação</button></div>',
        actions: {
            star(el) {
                stars = +el.dataset.v;
                s.el.querySelectorAll('.rate-star').forEach(b => { const on = +b.dataset.v <= stars; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(+b.dataset.v === stars)); });
                s.el.querySelector('.rate-hint').textContent = ['', 'Poxa, o que aconteceu?', 'Pode melhorar', 'Foi bom', 'Muito bom!', 'Perfeito!'][stars];
                s.el.querySelector('[data-act="send"]').disabled = false;
                MF.ui.haptic();
            },
            tag(el) {
                const t = el.dataset.t;
                if (picked.has(t)) picked.delete(t); else picked.add(t);
                el.classList.toggle('is-on', picked.has(t));
                el.setAttribute('aria-pressed', String(picked.has(t)));
            },
            send(el, e, close) {
                MF.store.setOrder(orderId, { rating: { stars, tags: Array.from(picked), comment: s.el.querySelector('#rateTxt').value.trim() } });
                close();
                MF.ui.toast('Obrigado pela avaliação!', { icon: 'heart' });
                if (done) done();
            }
        }
    });
};

(function (S_) {
    const st = MF.store, D = MF_DATA, f = MF.fmt;
    const { esc, icon, media, bigPrice } = MF.ui;
    const H = MF.h;

    /* =========================================================
       1 · LOGIN
       ========================================================= */
    S_.login = function (params, q) {
        const next = q.next && q.next.indexOf('#/login') !== 0 ? q.next : '#/inicio';
        return {
            cls: 'scr-login', title: 'Entrar', theme: 'dark',
            html:
                '<div class="scroll">' +
                '<div class="login-hero">' +
                    '<div class="login-art" aria-hidden="true"></div>' +
                    '<img class="login-logo" src="img/food-m.png" alt="Mariangela Food" width="231" height="61">' +
                    '<p class="login-tag">O sabor Mariangela no seu dia a dia.<br><span>Peça pelo app e retire sem fila.</span></p>' +
                '</div>' +
                '<form class="login-form" novalidate>' +
                    '<h1>Entre na sua conta</h1>' +
                    '<label class="field"><span class="field-label">E-mail</span><input type="email" id="lgEmail" autocomplete="email" inputmode="email" placeholder="voce@email.com" required></label>' +
                    H.pwField('lgPass', 'Senha') +
                    '<button type="button" class="link link-sm" data-go="#/recuperar">Esqueci minha senha</button>' +
                    '<p class="form-error" id="lgErr" role="alert" hidden></p>' +
                    '<button type="submit" class="btn btn-primary btn-block">Entrar</button>' +
                    '<div class="divider"><span>ou continue com</span></div>' +
                    '<div class="social">' +
                        '<button type="button" class="btn btn-ghost" data-act="social">' + icon('google') + 'Google</button>' +
                        '<button type="button" class="btn btn-ghost" data-act="social">' + icon('apple') + 'Apple</button>' +
                    '</div>' +
                    '<p class="login-alt">Ainda não tem conta? <button type="button" class="link" data-go="#/cadastro">Criar conta</button></p>' +
                    '<button type="button" class="btn btn-text btn-block" data-act="guest">Explorar o cardápio sem entrar</button>' +
                '</form></div>',
            mount(el) {
                H.bindEyes(el);
                el.querySelector('form').addEventListener('submit', e => {
                    e.preventDefault();
                    const email = el.querySelector('#lgEmail').value.trim();
                    const pass = el.querySelector('#lgPass').value;
                    const err = el.querySelector('#lgErr');
                    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'Digite um e-mail válido.'; err.hidden = false; return; }
                    if (pass.length < 4) { err.textContent = 'Digite sua senha.'; err.hidden = false; return; }
                    st.login(email);
                    MF.ui.toast('Que bom te ver, ' + f.firstName(st.get().user.name) + '!', { icon: 'heart' });
                    MF.go(next, { root: true, dir: 'fade' });
                });
            },
            actions: {
                social() {
                    st.login();
                    MF.ui.toast('Login simulado no protótipo', { icon: 'info' });
                    MF.go(next, { root: true, dir: 'fade' });
                },
                guest() { st.guest(); MF.go('#/inicio', { root: true, dir: 'fade' }); }
            }
        };
    };

    /* =========================================================
       3 · HOME
       ========================================================= */
    S_.home = function () {
        const S = st.get();
        const store = st.store();
        const user = S.user;
        const byCat = id => D.PRODUCTS.filter(p => p.cats.includes(id));
        const nextTier = D.REWARD_TIERS.find(t => t > S.points) || D.REWARD_TIERS[D.REWARD_TIERS.length - 1];
        const prog = Math.min(100, Math.round(S.points / nextTier * 100));
        const lastOrders = S.orders.filter(o => o.status === 'retirado').slice(0, 4);

        const banners = D.BANNERS.map(b =>
            '<button type="button" class="banner tone-' + b.tone + '" data-go="' + b.go + '">' +
                '<img src="img/b/' + b.img + '.webp" alt="" width="960" height="600" decoding="async">' +
                '<span class="banner-txt"><small>' + esc(b.kicker) + '</small><strong>' + esc(b.title) + '</strong><span class="banner-cta">' + esc(b.cta) + icon('arrow-r') + '</span></span>' +
            '</button>').join('');

        const points = S.session === 'user'
            ? '<button type="button" class="points-card" data-go="#/meu-food">' +
                '<span class="points-top"><span><small>Você tem disponível</small><strong>' + f.pts(S.points) + '</strong></span><span class="points-go">Trocar' + icon('chev-r') + '</span></span>' +
                '<span class="points-bar" aria-hidden="true"><span style="width:' + prog + '%"></span></span>' +
                '<span class="points-hint">' + (S.points >= nextTier ? 'Você já pode trocar recompensas de até ' + f.num(nextTier) + ' pts' : 'Faltam ' + f.pts(nextTier - S.points) + ' para as recompensas de ' + f.num(nextTier) + ' pts') + '</span>' +
              '</button>'
            : '<button type="button" class="points-card points-guest" data-go="#/cadastro">' +
                '<span class="points-top"><span><small>Meu Food</small><strong>Ganhe 500 pts</strong></span><span class="points-go">Criar conta' + icon('chev-r') + '</span></span>' +
                '<span class="points-hint">Crie sua conta, junte pontos a cada pedido e troque por produtos.</span>' +
              '</button>';

        const reorder = lastOrders.length ? H.secHead('Pedir de novo', '#/conta/pedidos', 'Histórico') +
            '<div class="hscroll reorders">' + lastOrders.map(o => {
                const first = st.product(o.items[0].productId);
                return '<div class="reorder">' +
                    '<div class="reorder-top">' + (first ? media(first, 'reorder-media') : '') +
                    '<span><strong>' + esc(f.dayShort(o.createdAt)) + '</strong><small>' + o.items.reduce((s, i) => s + i.qty, 0) + ' itens · ' + f.money(o.total) + '</small></span></div>' +
                    '<p>' + esc(o.items.map(i => i.qty + 'x ' + i.name).join(', ')) + '</p>' +
                    '<button type="button" class="btn btn-sm btn-ghost" data-act="reorder" data-id="' + o.id + '">' + icon('refresh') + 'Pedir de novo</button>' +
                '</div>';
            }).join('') + '</div>' : '';

        const shelf = (title, catId, list) => H.secHead(title, '#/categoria/' + catId) +
            '<div class="hscroll shelf">' + (list || byCat(catId)).slice(0, 8).map(H.pcard).join('') + '</div>';

        return {
            cls: 'scr-home', title: 'Início', theme: 'dark',
            html:
                '<div class="home-sticky" aria-hidden="true"><button type="button" class="pill" data-go="#/unidades" tabindex="-1">' + icon('pin') + '<span>Retirar em <b>' + esc(store.name) + '</b></span>' + icon('chev-d') + '</button></div>' +
                '<div class="scroll">' +
                '<div class="home-top">' +
                    '<div class="home-bar"><img class="home-logo" src="img/food-m.png" alt="Mariangela Food" width="231" height="61">' +
                    '<button type="button" class="icon-btn icon-btn-dark" data-act="notifs" aria-label="Notificações">' + icon('bell') + '<span class="dot-badge"></span></button></div>' +
                    '<p class="home-hello">' + f.greeting() + (user ? ', ' + esc(f.firstName(user.name)) : '') + '</p>' +
                    '<h1 class="home-title">O que vai ser <span class="hl">hoje</span>?</h1>' +
                    '<button type="button" class="pickup" data-go="#/unidades">' +
                        '<span class="pickup-ic">' + icon('store') + '</span>' +
                        '<span class="pickup-txt"><small>Retirar em</small><strong>Mariangela Food · ' + esc(store.name) + '</strong>' +
                        '<span>' + esc(store.address) + ' · ' + String(store.km).replace('.', ',') + ' km</span>' + H.statusChip(store) + '</span>' +
                        '<span class="pickup-chev">' + icon('chev-r') + '</span>' +
                    '</button>' +
                    '<p class="home-note">' + icon('bag') + 'Pedidos só para retirada · sem fila no balcão</p>' +
                '</div>' +
                '<div class="band" aria-hidden="true"></div>' +
                '<nav class="hscroll cats" aria-label="Categorias">' + D.CATEGORIES.map(c =>
                    '<button type="button" class="cat" data-go="#/categoria/' + c.id + '"><span class="cat-ic tone-' + c.tone + '">' + icon(c.icon) + '</span><span class="cat-name">' + esc(c.short) + '</span></button>').join('') +
                '</nav>' +
                '<section class="banners" aria-label="Destaques"><div class="hscroll banner-track">' + banners + '</div>' +
                    '<div class="dots" aria-hidden="true">' + D.BANNERS.map((b, i) => '<span' + (i ? '' : ' class="is-on"') + '></span>').join('') + '</div></section>' +
                '<div class="pad">' + points + '</div>' +
                reorder +
                shelf('Lançamentos', 'lancamentos') +
                shelf('Ofertas da semana', 'ofertas') +
                '<div class="pad"><button type="button" class="festa-card" data-go="#/categoria/festa">' +
                    '<span class="festa-art" aria-hidden="true"></span>' +
                    '<span class="festa-txt"><small>Encomendas</small><strong>Salgados de festa, tortas inteiras e tábuas</strong><span>Escolha o dia e o horário e retire na unidade.</span><span class="btn btn-sm btn-primary">Ver encomendas' + icon('arrow-r') + '</span></span>' +
                '</button></div>' +
                shelf('Doces da casa', 'doces') +
                shelf('Pausa para o café', 'cafes') +
                '<p class="home-foot">Mariangela Food · Grupo Mariangela<br>Tradição desde 1991</p>' +
                '</div>',
            mount(el) {
                const sc = el.querySelector('.scroll');
                // barra compacta "Retirar em" ao rolar
                const sticky = el.querySelector('.home-sticky');
                const pick = el.querySelector('.pickup');
                if ('IntersectionObserver' in window) {
                    this._io = new IntersectionObserver(([e]) => {
                        const on = !e.isIntersecting && e.boundingClientRect.top < 0;
                        sticky.classList.toggle('is-on', on);
                        sticky.setAttribute('aria-hidden', String(!on));
                        sticky.querySelector('button').tabIndex = on ? 0 : -1;
                    }, { root: sc });
                    this._io.observe(pick);
                }
                // carrossel de banners
                const track = el.querySelector('.banner-track');
                const dots = el.querySelectorAll('.dots span');
                const slides = track.children;
                let idx = 0, paused = 0;
                const setDot = i => dots.forEach((d, j) => d.classList.toggle('is-on', i === j));
                let raf;
                track.addEventListener('scroll', () => {
                    cancelAnimationFrame(raf);
                    raf = requestAnimationFrame(() => {
                        const w = slides[0].offsetWidth + 12;
                        idx = Math.round(track.scrollLeft / w);
                        setDot(idx);
                    });
                }, { passive: true });
                track.addEventListener('touchstart', () => { paused = Date.now(); }, { passive: true });
                this._t = setInterval(() => {
                    if (Date.now() - paused < 7000 || document.hidden) return;
                    idx = (idx + 1) % slides.length;
                    track.scrollTo({ left: slides[idx].offsetLeft - track.offsetLeft - 16, behavior: 'smooth' });
                }, 5000);
            },
            unmount() { clearInterval(this._t); if (this._io) this._io.disconnect(); },
            actions: {
                reorder(el) { MF.reorder(el.dataset.id); },
                notifs() {
                    const S2 = st.get();
                    const last = S2.orders[0];
                    const items = [
                        last && last.status === 'retirado' && !last.rating ? ['star', 'Como foi seu pedido?', 'Avalie o pedido #' + last.code + ' e ajude a unidade a melhorar.', 'agora'] : null,
                        ['ticket', 'Cupom novo para você', '10% OFF em pedidos acima de R$ 60. Ative na aba Cupons.', 'hoje'],
                        ['cat-pie', 'Saiu do forno', 'Tortinha de frango com batata palha chegou à vitrine.', 'ontem'],
                        ['cat-party', 'Encomendas de fim de ano', 'Garanta a ceia com o sabor do buffet. Retirada agendada.', '2 dias']
                    ].filter(Boolean);
                    MF.ui.sheet({
                        title: 'Notificações',
                        html: '<ul class="notifs">' + items.map(n => '<li><span class="notif-ic">' + icon(n[0]) + '</span><span><strong>' + esc(n[1]) + '</strong><span>' + esc(n[2]) + '</span></span><time>' + n[3] + '</time></li>').join('') + '</ul>'
                    });
                    el_dotOff();
                    function el_dotOff() { const d = document.querySelector('.scr-home .dot-badge'); if (d) d.remove(); }
                }
            }
        };
    };

    /* =========================================================
       3.1 · ENDEREÇO DE RETIRADA (unidades)
       ========================================================= */
    let storeQuery = '';
    S_.unidades = function () {
        const S = st.get();
        const list = () => {
            const q = storeQuery.trim().toLowerCase();
            const items = D.STORES.filter(s => !q || (s.name + ' ' + s.address + ' ' + s.district).toLowerCase().includes(q)).sort((a, b) => a.km - b.km);
            if (!items.length) return H.empty('search', 'Nenhuma unidade encontrada', 'Tente buscar pelo bairro ou pelo nome da rua.');
            return items.map(s => {
                const on = s.id === S.storeId;
                const h = s.hours[new Date().getDay()];
                return '<button type="button" class="store-card' + (on ? ' is-on' : '') + '" data-act="pick" data-id="' + s.id + '" aria-pressed="' + on + '">' +
                    '<span class="radio" aria-hidden="true"></span>' +
                    '<span class="store-txt"><strong>Mariangela Food · ' + esc(s.name) + '</strong>' +
                    '<span>' + esc(s.address) + '</span><span>' + esc(s.district) + '</span>' +
                    '<span class="store-meta">' + icon('walk') + String(s.km).replace('.', ',') + ' km · ' + (h ? 'Hoje: ' + h[0] + 'h às ' + h[1] + 'h' : 'Fechado hoje') + '</span>' +
                    H.statusChip(s) + '</span></button>';
            }).join('');
        };
        return {
            cls: 'scr-stores', title: 'Retirar em',
            html: H.appbar('Onde você vai retirar?') +
                '<div class="scroll">' +
                '<div class="map-wrap">' + MF.ui.map(D.STORES, S.storeId) + '</div>' +
                '<div class="pad stores-search">' +
                    '<label class="search"><span class="sr-only">Buscar unidade</span>' + icon('search') + '<input type="search" id="stQ" placeholder="Buscar por bairro ou endereço" value="' + esc(storeQuery) + '" autocomplete="off"></label>' +
                    '<button type="button" class="btn btn-ghost btn-block btn-sm" data-act="locate">' + icon('locate') + 'Usar minha localização atual</button>' +
                '</div>' +
                '<div class="pad store-list" id="stList">' + list() + '</div>' +
                '<p class="pad fine">O Mariangela Food atende só retirada. Escolha a unidade mais perto de você.</p>' +
                '</div>',
            mount(el) {
                el.querySelector('#stQ').addEventListener('input', e => { storeQuery = e.target.value; el.querySelector('#stList').innerHTML = list(); });
            },
            actions: {
                pick(b) {
                    const s = st.storeById(b.dataset.id);
                    st.setStore(s.id);
                    MF.ui.haptic();
                    const status = st.storeStatus(s);
                    MF.ui.toast('Retirada em ' + s.name + (status.open ? '' : ' · fechada agora, agende o horário'), { icon: 'store' });
                    MF.back('#/inicio');
                },
                locate(b) {
                    b.disabled = true;
                    b.innerHTML = '<span class="spinner"></span>Localizando…';
                    setTimeout(() => {
                        storeQuery = '';
                        MF.ui.toast('Unidades ordenadas pela distância (simulado)', { icon: 'locate' });
                        MF.refresh();
                    }, 900);
                }
            }
        };
    };

    /* =========================================================
       3.2 – 3.8 · CATEGORIAS
       ========================================================= */
    S_.categoria = function (p) {
        const cat = D.CATEGORIES.find(c => c.id === p.id);
        if (!cat) return null;
        const items = D.PRODUCTS.filter(x => x.cats.includes(cat.id));
        return {
            cls: 'scr-cat', title: cat.name,
            html: H.appbar('Cardápio', { right: '<button type="button" class="icon-btn" data-go="#/busca" aria-label="Buscar no cardápio">' + icon('search') + '</button>' }) +
                '<nav class="chips-bar" aria-label="Categorias"><div class="hscroll chips">' + D.CATEGORIES.map(c =>
                    '<button type="button" class="chip' + (c.id === cat.id ? ' is-on' : '') + '" data-go="#/categoria/' + c.id + '" data-replace' + (c.id === cat.id ? ' aria-current="page"' : '') + '>' + esc(c.name) + '</button>').join('') +
                '</div></nav>' +
                '<div class="scroll">' +
                '<header class="cat-head pad"><span class="cat-ic tone-' + cat.tone + '">' + icon(cat.icon) + '</span><div><h1>' + esc(cat.name) + '</h1><p>' + esc(cat.desc) + '</p></div></header>' +
                (cat.id === 'festa' ? '<div class="pad"><p class="notice">' + icon('cal') + '<span><b>Encomenda com retirada agendada.</b> Peça com pelo menos ' + D.BRAND.partyLeadHours + ' horas de antecedência e escolha o dia e o horário na finalização.</span></p></div>' : '') +
                '<div class="pad pgrid">' + items.map(H.pcard).join('') + '</div>' +
                '</div>',
            mount(el) {
                const on = el.querySelector('.chip.is-on');
                if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
            }
        };
    };

    /* ---------- Busca no cardápio ---------- */
    let searchQ = '';
    S_.busca = function () {
        const results = () => {
            const q = searchQ.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            if (!q) {
                return '<div class="pad"><h2 class="mini-title">Buscas populares</h2><div class="chip-wrap">' +
                    ['coxinha', 'tortinha', 'bolo', 'cappuccino', 'pão de queijo', 'quiche', 'cento'].map(t => '<button type="button" class="chip" data-act="term" data-t="' + t + '">' + icon('search') + t + '</button>').join('') +
                    '</div><h2 class="mini-title">Categorias</h2></div><div class="list">' +
                    D.CATEGORIES.map(c => H.row({ label: c.name, sub: c.desc, go: '#/categoria/' + c.id, icon: c.icon })).join('') + '</div>';
            }
            const found = D.PRODUCTS.filter(p => (p.name + ' ' + p.desc).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q));
            if (!found.length) return H.empty('search', 'Nada encontrado para "' + searchQ + '"', 'Confira a grafia ou navegue pelas categorias.');
            return '<p class="pad fine">' + found.length + ' resultado' + (found.length > 1 ? 's' : '') + '</p><div class="pad plist">' + found.map(H.prow).join('') + '</div>';
        };
        return {
            cls: 'scr-search', title: 'Buscar',
            html: '<header class="appbar appbar-search"><button type="button" class="icon-btn" data-back aria-label="Voltar">' + icon('chev-l') + '</button>' +
                '<label class="search"><span class="sr-only">Buscar no cardápio</span>' + icon('search') + '<input type="search" id="sQ" placeholder="Buscar no cardápio" value="' + esc(searchQ) + '" autocomplete="off" enterkeyhint="search"></label></header>' +
                '<div class="scroll" id="sRes">' + results() + '</div>',
            mount(el) {
                const i = el.querySelector('#sQ');
                i.addEventListener('input', () => { searchQ = i.value; el.querySelector('#sRes').innerHTML = results(); });
                if (!searchQ) setTimeout(() => i.focus(), 360);
            },
            actions: {
                term(b) {
                    searchQ = b.dataset.t;
                    const el = b.closest('.screen');
                    el.querySelector('#sQ').value = searchQ;
                    el.querySelector('#sRes').innerHTML = results();
                }
            }
        };
    };

    /* =========================================================
       PRODUTO
       ========================================================= */
    S_.produto = function (p, q) {
        const prod = st.product(p.id);
        if (!prod) return null;
        const editLine = q.item ? st.get().cart.find(l => l.key === q.item) : null;
        let qty = editLine ? editLine.qty : 1;
        const opts = editLine ? JSON.parse(JSON.stringify(editLine.opts)) : {};
        if (!editLine) prod.options.forEach(g => { if (g.required && g.type === 'single') opts[g.id] = g.items[0].id; });
        let note = editLine ? editLine.note : '';

        const groups = prod.options.map(g =>
            '<fieldset class="opt-group"><legend><span>' + esc(g.title) + '</span><span class="opt-req' + (g.required ? ' is-req' : '') + '">' + (g.required ? 'Obrigatório' : 'Opcional') + '</span></legend>' +
            g.items.map(it => {
                const sel = opts[g.id];
                const checked = Array.isArray(sel) ? sel.includes(it.id) : sel === it.id;
                return '<label class="opt"><input type="' + (g.type === 'multi' ? 'checkbox' : 'radio') + '" name="' + g.id + '" value="' + it.id + '"' + (checked ? ' checked' : '') + '>' +
                    '<span class="opt-box" aria-hidden="true"></span><span class="opt-label">' + esc(it.label) + '</span>' +
                    (it.price ? '<span class="opt-price">' + (it.price > 0 ? '+ ' : '− ') + f.money(Math.abs(it.price)) + '</span>' : '') + '</label>';
            }).join('') + '</fieldset>').join('');

        const unit = () => st.lineUnitPrice(prod, opts);
        const btnLabel = () => (editLine ? 'Atualizar · ' : 'Adicionar · ') + f.money(unit() * qty);

        return {
            cls: 'scr-product', title: prod.name,
            html:
                '<div class="pd-top"><button type="button" class="icon-btn icon-btn-float" data-back aria-label="Voltar">' + icon('chev-l') + '</button></div>' +
                '<div class="scroll">' +
                '<div class="pd-hero">' + media(prod, 'pd-media') + '</div>' +
                '<div class="pd-body">' +
                    '<div class="pd-tags">' + H.tag(prod) + prod.tags.slice(prod.old ? 0 : 1).map(t => '<span class="ptag">' + esc(t) + '</span>').join('') + '</div>' +
                    '<h1 class="pd-name">' + esc(prod.name) + '</h1>' +
                    '<p class="pd-price">' + H.price(prod) + '</p>' +
                    '<p class="pd-desc">' + esc(prod.desc) + '</p>' +
                    (prod.party ? '<p class="notice">' + icon('cal') + '<span><b>Encomenda.</b> Retirada agendada com pelo menos ' + D.BRAND.partyLeadHours + ' h de antecedência.</span></p>' : '') +
                    groups +
                    '<label class="field"><span class="field-label">Alguma observação?</span><textarea id="pdNote" rows="2" maxlength="140" placeholder="Ex.: sem cebola, embalar para presente…">' + esc(note) + '</textarea></label>' +
                    '<p class="fine">Imagens ilustrativas. Retirada na unidade ' + esc(st.store().name) + '.</p>' +
                '</div></div>' +
                '<div class="bottom-bar pd-bar">' +
                    '<div class="stepper" role="group" aria-label="Quantidade"><button type="button" data-act="dec" aria-label="Diminuir">' + icon('minus') + '</button><output id="pdQty" aria-live="polite">' + qty + '</output><button type="button" data-act="inc" aria-label="Aumentar">' + icon('plus') + '</button></div>' +
                    '<button type="button" class="btn btn-primary btn-grow" data-act="add" id="pdAdd">' + btnLabel() + '</button>' +
                '</div>',
            mount(el) {
                const sync = () => {
                    el.querySelector('#pdQty').textContent = qty;
                    el.querySelector('#pdAdd').textContent = btnLabel();
                    el.querySelector('[data-act="dec"]').disabled = qty <= 1;
                };
                this._sync = sync;
                sync();
                el.querySelectorAll('.opt input').forEach(i => i.addEventListener('change', () => {
                    const g = prod.options.find(x => x.id === i.name);
                    if (g.type === 'multi') opts[g.id] = Array.from(el.querySelectorAll('input[name="' + g.id + '"]:checked')).map(x => x.value);
                    else opts[g.id] = i.value;
                    sync();
                }));
                el.querySelector('#pdNote').addEventListener('input', e => { note = e.target.value; });
                // cabeçalho ganha fundo quando a foto sai da tela
                const sc = el.querySelector('.scroll');
                sc.addEventListener('scroll', () => el.classList.toggle('is-scrolled', sc.scrollTop > 200), { passive: true });
            },
            actions: {
                inc() { qty = Math.min(99, qty + 1); this._sync(); },
                dec() { qty = Math.max(1, qty - 1); this._sync(); },
                add() {
                    const missing = prod.options.find(g => g.required && !opts[g.id]);
                    if (missing) { MF.ui.toast('Escolha: ' + missing.title, { icon: 'alert', error: true }); return; }
                    if (editLine) {
                        st.replaceLine(editLine.key, prod.id, qty, opts, note.trim());
                        MF.ui.toast('Item atualizado', { icon: 'check-c' });
                    } else {
                        st.addToCart(prod.id, qty, opts, note.trim());
                        MF.ui.haptic();
                        MF.ui.toast('Produto adicionado à sacola', { icon: 'bag', action: 'Ver sacola', onAction: () => MF.go('#/sacola') });
                    }
                    MF.back('#/inicio');
                }
            }
        };
    };

    /* =========================================================
       SACOLA (meu pedido)
       ========================================================= */
    S_.sacola = function () {
        const S = st.get();
        const t = st.totals();
        const store = st.store();
        if (!t.count) {
            return {
                cls: 'scr-cart', title: 'Sacola',
                html: H.appbar('Minha sacola') + '<div class="scroll">' +
                    H.empty('bag', 'Sua sacola está vazia', 'Que tal uma tortinha saindo do forno ou um cappuccino?', '<button type="button" class="btn btn-primary" data-go="#/categoria/lancamentos">Ver cardápio</button>') + '</div>'
            };
        }
        const inCart = new Set(t.lines.map(l => l.p.id));
        const sugg = D.PRODUCTS.filter(p => (p.cats.includes('cafes') || p.cats.includes('doces')) && !inCart.has(p.id) && !p.party).slice(0, 6);
        const activeCount = S.coupons.active.length;

        const lines = t.lines.map(l => {
            const key = esc(l.line.key);
            return '<div class="cart-line">' + media(l.p, 'cart-media') +
                '<div class="cart-info"><h3>' + esc(l.p.name) + '</h3>' +
                    (l.label ? '<p>' + esc(l.label) + '</p>' : '') +
                    (l.line.note ? '<p class="cart-note">“' + esc(l.line.note) + '”</p>' : '') +
                    (l.reward ? '<span class="ptag ptag-pts">' + icon('award') + f.pts(l.pts) + '</span>' : '<button type="button" class="link link-sm" data-go="#/produto/' + l.p.id + '?item=' + encodeURIComponent(l.line.key) + '">Editar' + icon('chev-r') + '</button>') +
                '</div>' +
                '<div class="cart-side"><strong>' + (l.reward ? 'Grátis' : f.money(l.total)) + '</strong>' +
                    '<div class="stepper stepper-sm" role="group" aria-label="Quantidade de ' + esc(l.p.name) + '">' +
                        '<button type="button" data-act="dec" data-key="' + key + '" aria-label="' + (l.line.qty === 1 ? 'Remover' : 'Diminuir') + '">' + icon(l.line.qty === 1 ? 'trash' : 'minus') + '</button>' +
                        '<output>' + l.line.qty + '</output>' +
                        '<button type="button" data-act="inc" data-key="' + key + '" aria-label="Aumentar">' + icon('plus') + '</button>' +
                    '</div></div></div>';
        }).join('');

        const couponSub = t.coupon
            ? (t.couponState.ok ? esc(t.coupon.title) + ' · −' + f.money(t.discount) : esc(t.coupon.title) + ' · ' + esc(t.couponState.reason))
            : activeCount ? activeCount + (activeCount > 1 ? ' cupons ativos' : ' cupom ativo') : 'Ative cupons na aba Cupons';

        return {
            cls: 'scr-cart', title: 'Sacola',
            html: H.appbar('Minha sacola', { right: '<button type="button" class="link link-sm" data-act="clear">Limpar</button>' }) +
                '<div class="scroll">' +
                '<button type="button" class="cart-store" data-go="#/unidades">' + icon('store') + '<span><small>Retirar em</small><strong>Mariangela Food · ' + esc(store.name) + '</strong></span><span class="link link-sm">Trocar</span></button>' +
                '<div class="pad cart-lines">' + lines + '</div>' +
                '<div class="pad"><button type="button" class="promo-row' + (t.coupon && t.couponState.ok ? ' is-on' : '') + (t.coupon && !t.couponState.ok ? ' is-warn' : '') + '" data-act="coupons">' + icon('ticket') +
                    '<span><strong>Cupons e descontos</strong><small>' + couponSub + '</small></span>' + icon('chev-r') + '</button></div>' +
                (sugg.length ? H.secHead('Quer adicionar algo mais?') + '<div class="hscroll shelf shelf-sm">' + sugg.map(H.pcard).join('') + '</div>' : '') +
                '<div class="pad"><div class="summary">' +
                    '<div><span>Subtotal</span><span>' + f.money(t.subtotal) + '</span></div>' +
                    (t.discount ? '<div class="is-discount"><span>Desconto do cupom</span><span>− ' + f.money(t.discount) + '</span></div>' : '') +
                    (t.pts ? '<div><span>Trocado por pontos</span><span>' + f.pts(t.pts) + '</span></div>' : '') +
                    '<div class="summary-total"><span>Total</span><span>' + f.money(t.total) + '</span></div>' +
                '</div>' +
                (S.session === 'user' && t.earn ? '<p class="fine center">' + icon('award') + ' Você ganha <b>' + f.pts(t.earn) + '</b> ao retirar este pedido</p>' : '') +
                '</div></div>' +
                '<div class="bottom-bar cart-bar">' +
                    '<button type="button" class="btn btn-ghost" data-go="#/categoria/lancamentos">Adicionar itens</button>' +
                    '<button type="button" class="btn btn-primary btn-grow" data-act="next">Continuar · ' + f.money(t.total) + '</button>' +
                '</div>',
            actions: {
                inc(b) { const l = S.cart.find(x => x.key === b.dataset.key); st.updateLine(l.key, { qty: l.qty + 1 }); MF.refresh(); },
                dec(b) {
                    const l = S.cart.find(x => x.key === b.dataset.key);
                    if (l.qty === 1) {
                        const backup = Object.assign({}, l);
                        st.updateLine(l.key, { qty: 0 });
                        MF.ui.toast('Item removido', { icon: 'trash', action: 'Desfazer', onAction: () => { st.addToCart(backup.productId, backup.qty, backup.opts, backup.note, backup.rewardId); MF.refresh(); } });
                    } else st.updateLine(l.key, { qty: l.qty - 1 });
                    MF.refresh();
                },
                'quick-add'(b) { MF.actions['quick-add'](b); MF.refresh(); },
                async clear() {
                    if (await MF.ui.confirm({ title: 'Esvaziar a sacola?', text: 'Todos os itens serão removidos.', ok: 'Esvaziar', danger: true, icon: 'trash' })) { st.clearCart(); MF.refresh(); }
                },
                coupons() { MF.couponPicker(); },
                next() {
                    if (st.get().session !== 'user') { MF.requireLogin('Entre na sua conta para finalizar o pedido e ganhar pontos.'); return; }
                    if (t.pts > st.get().points) { MF.ui.toast('Pontos insuficientes para as recompensas da sacola', { icon: 'alert', error: true }); return; }
                    MF.go('#/finalizar');
                }
            }
        };
    };

    /* Escolher cupom na sacola */
    MF.couponPicker = function () {
        const S = st.get();
        const t = st.totals();
        const act = S.coupons.active.map(id => st.coupon(id)).filter(Boolean);
        const html = (act.length ? '<div class="pick-list">' + act.map(c => {
            const chk = st.couponCheck(c, t.subtotal, t.lines);
            const on = S.cartCoupon === c.id;
            return '<button type="button" class="pick-coupon' + (on ? ' is-on' : '') + (chk.ok ? '' : ' is-off') + '" data-act="use" data-id="' + c.id + '">' +
                '<span class="radio" aria-hidden="true"></span><span><strong>' + esc(c.title) + '</strong><small>' + esc(chk.ok ? c.sub : chk.reason) + '</small></span>' +
                '<span class="pick-val">' + (c.kind === 'percent' ? c.value + '%' : c.kind === 'fixed' ? '−' + f.money(c.value) : f.money(c.value)) + '</span></button>';
        }).join('') + '</div>' : H.empty('ticket', 'Nenhum cupom ativo', 'Ative cupons na aba Cupons para usar aqui.')) +
            (S.cartCoupon ? '<button type="button" class="btn btn-text btn-block" data-act="none">Não usar cupom</button>' : '') +
            '<button type="button" class="btn btn-ghost btn-block" data-go="#/cupons">Ver todos os cupons</button>';
        MF.ui.sheet({
            title: 'Cupons e descontos', html,
            actions: {
                use(b, e, close) {
                    const c = st.coupon(b.dataset.id);
                    const chk = st.couponCheck(c, t.subtotal, t.lines);
                    st.applyCoupon(c.id);
                    close();
                    MF.ui.toast(chk.ok ? 'Cupom aplicado' : 'Cupom selecionado · ' + chk.reason, { icon: chk.ok ? 'ticket' : 'info' });
                    MF.refresh();
                },
                none(b, e, close) { st.applyCoupon(null); close(); MF.refresh(); }
            }
        });
    };

    /* =========================================================
       FINALIZAR (retirada + pagamento)
       ========================================================= */
    S_.finalizar = function () {
        const S = st.get();
        let t = st.totals();
        if (!t.count) return S_.sacola();
        const store = st.store();
        const status = st.storeStatus(store);
        const D_ = st.DAY;

        const minTime = () => Date.now() + (t.party ? D.BRAND.partyLeadHours * 36e5 : (D.BRAND.prepMinutes + 15) * 6e4);
        function days() {
            const out = [];
            for (let i = 0; i < 10 && out.length < 6; i++) {
                const d = new Date(Date.now() + i * D_); d.setHours(0, 0, 0, 0);
                if (slots(d).length) out.push(d);
            }
            return out;
        }
        function slots(day) {
            const h = store.hours[day.getDay()];
            if (!h) return [];
            const res = [], min = minTime();
            for (let x = h[0] + 0.5; x <= h[1] - 0.5; x += 0.5) {
                const s = new Date(day); s.setHours(Math.floor(x), x % 1 ? 30 : 0, 0, 0);
                if (s.getTime() >= min) res.push(s);
            }
            return res;
        }
        const asapOk = status.open && !t.party;
        let type = asapOk ? 'asap' : 'scheduled';
        let dayIdx = 0, slot = null;
        let pay = 'pix', cpfOn = false, cpf = S.user.cpf || '', note = '';
        const eta = () => f.time(Date.now() + D.BRAND.prepMinutes * 6e4);

        const PAY = [
            ['pix', 'pix', 'Pix', 'Aprovação na hora'],
            ['card', 'card', 'Cartão de crédito', 'Final 4242 · salvo no app'],
            ['cash', 'cash', 'Pagar na retirada', 'Cartão, dinheiro ou Pix no balcão']
        ];

        function body() {
            const ds = days();
            if (dayIdx >= ds.length) dayIdx = 0;
            const sl = ds[dayIdx] ? slots(ds[dayIdx]) : [];
            return '<div class="map-wrap map-wrap-sm">' + MF.ui.map([store], store.id) + '</div>' +
                '<div class="pad">' +
                '<section class="block"><h2 class="block-title">' + icon('store') + 'Retirar em</h2>' +
                    '<div class="store-mini"><span><strong>Mariangela Food · ' + esc(store.name) + '</strong><span>' + esc(store.address) + ' · ' + esc(store.district) + '</span>' + H.statusChip(store) + '</span>' +
                    '<button type="button" class="link link-sm" data-go="#/unidades">Trocar</button></div></section>' +

                '<section class="block"><h2 class="block-title">' + icon('clock') + 'Quando você vai retirar?</h2>' +
                    '<div class="seg" role="radiogroup">' +
                        '<button type="button" role="radio" class="seg-btn' + (type === 'asap' ? ' is-on' : '') + '" data-act="type" data-v="asap" aria-checked="' + (type === 'asap') + '"' + (asapOk ? '' : ' disabled') + '><strong>Assim que possível</strong><small>' + (asapOk ? 'Pronto às ~' + eta() : t.party ? 'Encomenda: só agendado' : 'Unidade fechada') + '</small></button>' +
                        '<button type="button" role="radio" class="seg-btn' + (type === 'scheduled' ? ' is-on' : '') + '" data-act="type" data-v="scheduled" aria-checked="' + (type === 'scheduled') + '"><strong>Agendar</strong><small>Escolha dia e horário</small></button>' +
                    '</div>' +
                    (type === 'scheduled' ? (
                        (t.party ? '<p class="notice notice-sm">' + icon('info') + '<span>Sua sacola tem encomenda de festa: horários a partir de ' + D.BRAND.partyLeadHours + ' h.</span></p>' : '') +
                        '<div class="hscroll day-chips">' + ds.map((d, i) => '<button type="button" class="day-chip' + (i === dayIdx ? ' is-on' : '') + '" data-act="day" data-i="' + i + '"><small>' + esc(f.weekday(d)) + '</small><strong>' + d.getDate() + '</strong></button>').join('') + '</div>' +
                        '<div class="slots">' + sl.map(s => '<button type="button" class="slot' + (slot && slot.getTime() === s.getTime() ? ' is-on' : '') + '" data-act="slot" data-t="' + s.getTime() + '">' + f.time(s) + '</button>').join('') + '</div>'
                    ) : '') +
                '</section>' +

                '<section class="block"><h2 class="block-title">' + icon('card') + 'Pagamento</h2><div class="pay-list" role="radiogroup">' +
                    PAY.map(p => '<button type="button" role="radio" aria-checked="' + (pay === p[0]) + '" class="pay' + (pay === p[0] ? ' is-on' : '') + '" data-act="pay" data-v="' + p[0] + '"><span class="pay-ic">' + icon(p[1]) + '</span><span><strong>' + p[2] + '</strong><small>' + p[3] + '</small></span><span class="radio" aria-hidden="true"></span></button>').join('') +
                '</div></section>' +

                '<section class="block"><div class="row row-flat"><span class="row-ic">' + icon('doc') + '</span><span class="row-txt"><span class="row-label">CPF na nota</span><span class="row-sub">Nota fiscal enviada por e-mail</span></span>' + H.sw('cpf', cpfOn, 'CPF na nota') + '</div>' +
                    (cpfOn ? '<label class="field"><span class="field-label">CPF</span><input id="coCpf" inputmode="numeric" autocomplete="off" value="' + esc(cpf) + '" placeholder="000.000.000-00"></label>' : '') +
                    '<label class="field"><span class="field-label">Observação para a unidade (opcional)</span><input id="coNote" maxlength="120" value="' + esc(note) + '" placeholder="Ex.: vou chegar de moto, por favor embalar bem"></label>' +
                '</section>' +

                '<section class="block"><h2 class="block-title">' + icon('receipt') + 'Resumo do pedido</h2><ul class="co-items">' +
                    t.lines.map(l => '<li><span>' + l.line.qty + 'x</span><span>' + esc(l.p.name) + (l.label ? '<small>' + esc(l.label) + '</small>' : '') + '</span><span>' + (l.reward ? f.pts(l.pts) : f.money(l.total)) + '</span></li>').join('') +
                    '</ul><div class="summary">' +
                    '<div><span>Subtotal</span><span>' + f.money(t.subtotal) + '</span></div>' +
                    (t.discount ? '<div class="is-discount"><span>Cupom · ' + esc(t.coupon.title) + '</span><span>− ' + f.money(t.discount) + '</span></div>' : '') +
                    (t.pts ? '<div><span>Pontos usados</span><span>' + f.pts(t.pts) + '</span></div>' : '') +
                    '<div class="summary-total"><span>Total</span><span>' + f.money(t.total) + '</span></div></div>' +
                    '<p class="fine center">' + icon('award') + ' Você ganha <b>' + f.pts(t.earn) + '</b> ao retirar</p>' +
                '</section>' +
                '<p class="fine center">Ao fazer o pedido você concorda com os Termos de uso. Protótipo: nenhum pagamento é cobrado.</p>' +
                '</div>';
        }

        function update(el) {
            const sc = el.querySelector('.scroll');
            const top = sc.scrollTop;
            sc.innerHTML = body();
            sc.scrollTop = top;
            bindInputs(el);
        }
        function bindInputs(el) {
            const c = el.querySelector('#coCpf');
            if (c) c.addEventListener('input', () => { c.value = H.maskCpf(c.value); cpf = c.value; });
            el.querySelector('#coNote').addEventListener('input', e => { note = e.target.value; });
            const s = el.querySelector('[data-sw="cpf"]');
            s.addEventListener('change', () => { cpfOn = s.checked; update(el); });
        }

        function finish(el) {
            const pickup = type === 'asap'
                ? { type: 'asap', at: new Date(Date.now() + D.BRAND.prepMinutes * 6e4).toISOString() }
                : { type: 'scheduled', at: slot.toISOString() };
            const o = st.placeOrder({ payment: pay, pickup, cpf: cpfOn ? cpf : false, note: note.trim() });
            MF.ui.haptic();
            MF.go('#/pedido/' + o.id, { root: true, dir: 'push' });
        }

        return {
            cls: 'scr-checkout', title: 'Finalizar pedido',
            html: H.appbar('Finalizar pedido') + '<div class="scroll">' + body() + '</div>' +
                '<div class="bottom-bar co-bar"><span class="co-total"><small>Total</small><strong>' + f.money(t.total) + '</strong></span>' +
                '<button type="button" class="btn btn-primary btn-grow" data-act="place">Fazer pedido</button></div>',
            mount(el) { this._el = el; bindInputs(el); },
            actions: {
                type(b) { type = b.dataset.v; slot = null; update(this._el); },
                day(b) { dayIdx = +b.dataset.i; slot = null; update(this._el); },
                slot(b) { slot = new Date(+b.dataset.t); MF.ui.haptic(); update(this._el); },
                pay(b) { pay = b.dataset.v; update(this._el); },
                place(b) {
                    const el = this._el;
                    if (type === 'scheduled' && !slot) {
                        MF.ui.toast('Escolha o horário de retirada', { icon: 'clock', error: true });
                        const s = el.querySelector('.slots'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        return;
                    }
                    if (cpfOn && cpf.replace(/\D/g, '').length !== 11) { MF.ui.toast('Confira o CPF', { icon: 'alert', error: true }); return; }
                    if (pay === 'pix') {
                        const code = '00020126580014br.gov.bcb.pix0136mariangela-food-prototipo520400005303986540' + t.total.toFixed(2) + '5802BR5915MARIANGELA FOOD6014BELO HORIZONTE';
                        MF.ui.sheet({
                            title: 'Pague com Pix',
                            html: '<div class="pix">' + MF.ui.qr('pix' + t.total + Date.now(), 200) +
                                '<p class="pix-val">' + f.money(t.total) + '</p><p class="fine center">Escaneie o QR code no app do seu banco ou copie o código.</p>' +
                                '<div class="pix-code"><code>' + esc(code.slice(0, 46)) + '…</code><button type="button" class="btn btn-sm btn-ghost" data-act="copy">' + icon('copy') + 'Copiar</button></div>' +
                                '<p class="pix-timer">' + icon('clock') + 'O código expira em 10 minutos</p>' +
                                '<button type="button" class="btn btn-primary btn-block" data-act="paid">Já paguei</button></div>',
                            actions: {
                                copy(bt) {
                                    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
                                    bt.innerHTML = icon('check') + 'Copiado';
                                },
                                paid(bt, e, close) {
                                    bt.disabled = true;
                                    bt.innerHTML = '<span class="spinner"></span>Confirmando pagamento…';
                                    setTimeout(() => { close(); finish(el); }, 1300);
                                }
                            }
                        });
                        return;
                    }
                    b.disabled = true;
                    b.innerHTML = '<span class="spinner"></span>' + (pay === 'card' ? 'Processando pagamento…' : 'Enviando pedido…');
                    setTimeout(() => finish(el), pay === 'card' ? 1400 : 700);
                }
            }
        };
    };

    /* =========================================================
       PEDIDO · acompanhamento e detalhe
       ========================================================= */
    S_.pedido = function (p) {
        const o = st.order(p.id);
        const fromHistory = location.hash.indexOf('#/conta/') === 0;
        if (!o) {
            return { title: 'Pedido', html: H.appbar('Pedido') + '<div class="scroll">' + H.empty('receipt', 'Pedido não encontrado', '', '<button type="button" class="btn btn-primary" data-go="#/conta/pedidos">Meus pedidos</button>') + '</div>' };
        }
        const status = st.liveStatus(o);
        const store = st.storeById(o.storeId);
        const active = ['agendado', 'recebido', 'preparo', 'pronto'].includes(status);
        const pickAt = new Date(o.pickup.at);
        const META = {
            agendado:    ['cal', 'tone-teal', 'Pedido agendado', 'Retirada ' + f.relDay(pickAt).toLowerCase() + ' às ' + f.time(pickAt) + '. Começamos a preparar perto do horário.'],
            recebido:    ['receipt', 'tone-mustard', 'Pedido recebido', 'A unidade já recebeu seu pedido.'],
            preparo:     ['fire', 'tone-mustard', 'Em preparo', 'Previsão de retirada às ' + f.time(pickAt) + '.'],
            pronto:      ['bag', 'tone-green', 'Pronto para retirada!', 'Vá ao balcão e informe o código abaixo.'],
            retirado:    ['check-c', 'tone-paper', 'Pedido retirado', (o.pickedAt ? 'Retirado em ' + f.date(o.pickedAt) + ' às ' + f.time(o.pickedAt) : 'Retirado em ' + f.date(o.pickup.at)) + '. Bom apetite!'],
            cancelado:   ['x', 'tone-red', 'Pedido cancelado', o.payment === 'cash' ? 'Nenhum valor foi cobrado.' : 'O reembolso é feito na mesma forma de pagamento em até 7 dias úteis.'],
            reembolsado: ['refresh', 'tone-paper', 'Pedido reembolsado', 'O valor foi devolvido na forma de pagamento original.']
        };
        const m = META[status];
        const stepIdx = { agendado: 0, recebido: 0, preparo: 1, pronto: 2, retirado: 4 }[status];
        const steps = ['Recebido', 'Em preparo', 'Pronto', 'Retirado'];
        const payLabel = { pix: 'Pix', card: 'Cartão de crédito final 4242', cash: 'Pagar na retirada' }[o.payment];
        const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Mariangela Food ' + store.address + ' ' + store.district);
        const help = 'https://api.whatsapp.com/send/?phone=' + D.BRAND.whatsapp + '&text=' + encodeURIComponent('Olá! Preciso de ajuda com o pedido #' + o.code + ' (app Mariangela Food).');

        return {
            cls: 'scr-order', title: 'Pedido #' + o.code,
            html: H.appbar('Pedido #' + o.code, fromHistory ? {} : { close: true, closeAct: 'close' }) +
                '<div class="scroll">' +
                '<div class="pad">' +
                '<section class="order-status ' + m[1] + (status === 'pronto' ? ' is-ready' : '') + '" aria-live="polite">' +
                    '<span class="order-status-ic">' + icon(m[0]) + '</span><h1>' + m[2] + '</h1><p>' + esc(m[3]) + '</p>' +
                    (stepIdx != null ? '<ol class="steps">' + steps.map((s, i) => '<li class="' + (i < stepIdx ? 'is-done' : i === stepIdx ? 'is-on' : '') + '"><span></span>' + s + '</li>').join('') + '</ol>' : '') +
                '</section>' +

                (active ? '<section class="pickup-code"><div><small>Código de retirada</small><strong>' + o.code.split('').join(' ') + '</strong><span>Informe no balcão ou mostre o QR</span></div>' +
                    '<button type="button" class="pickup-qr" data-act="qr" aria-label="Ampliar QR code">' + MF.ui.qr(o.id, 84) + '</button></section>' : '') +

                '<section class="block"><h2 class="block-title">' + icon('store') + 'Retirada</h2>' +
                    '<div class="store-mini"><span><strong>Mariangela Food · ' + esc(store.name) + '</strong><span>' + esc(store.address) + ' · ' + esc(store.district) + '</span>' +
                    '<span class="store-meta">' + icon('clock') + (o.pickup.type === 'scheduled' ? 'Agendado: ' + f.relDay(pickAt) + ' às ' + f.time(pickAt) : 'Assim que possível · ~' + f.time(pickAt)) + '</span></span></div>' +
                    '<div class="btn-row"><a class="btn btn-sm btn-ghost" href="' + mapsUrl + '" target="_blank" rel="noopener">' + icon('map') + 'Como chegar</a>' +
                    '<a class="btn btn-sm btn-ghost" href="tel:' + D.BRAND.phone + '">' + icon('call') + 'Ligar</a></div></section>' +

                '<section class="block"><h2 class="block-title">' + icon('receipt') + 'Itens</h2><ul class="co-items">' +
                    o.items.map(i => '<li><span>' + i.qty + 'x</span><span>' + esc(i.name) + (i.opts ? '<small>' + esc(i.opts) + '</small>' : '') + (i.note ? '<small>“' + esc(i.note) + '”</small>' : '') + '</span><span>' + (i.reward ? f.pts(i.pts) : f.money(i.unit * i.qty)) + '</span></li>').join('') +
                    '</ul><div class="summary">' +
                    '<div><span>Subtotal</span><span>' + f.money(o.subtotal) + '</span></div>' +
                    (o.discount ? '<div class="is-discount"><span>Desconto</span><span>− ' + f.money(o.discount) + '</span></div>' : '') +
                    (o.pointsUsed ? '<div><span>Pontos usados</span><span>' + f.pts(o.pointsUsed) + '</span></div>' : '') +
                    '<div class="summary-total"><span>Total</span><span>' + f.money(o.total) + '</span></div></div>' +
                    '<dl class="facts"><div><dt>Pagamento</dt><dd>' + payLabel + '</dd></div><div><dt>Feito em</dt><dd>' + f.date(o.createdAt) + ' às ' + f.time(o.createdAt) + '</dd></div>' +
                    (o.cpf ? '<div><dt>CPF na nota</dt><dd>' + esc(o.cpf) + '</dd></div>' : '') +
                    (status === 'retirado' && o.earned ? '<div><dt>Pontos ganhos</dt><dd>+ ' + f.pts(o.earned) + '</dd></div>' : '') + '</dl>' +
                '</section>' +

                (o.rating ? '<section class="block"><h2 class="block-title">' + icon('star') + 'Sua avaliação</h2><p class="stars-ro" aria-label="' + o.rating.stars + ' de 5 estrelas">' + [1, 2, 3, 4, 5].map(i => '<span class="' + (i <= o.rating.stars ? 'is-on' : '') + '">' + icon('star-f') + '</span>').join('') + '</p>' + (o.rating.tags.length ? '<p class="fine">' + esc(o.rating.tags.join(' · ')) + '</p>' : '') + '</section>' : '') +

                '<div class="order-actions">' +
                    (status === 'pronto' ? '<button type="button" class="btn btn-primary btn-block" data-act="picked">' + icon('check') + 'Já retirei meu pedido</button>' : '') +
                    (status === 'retirado' && !o.rating ? '<button type="button" class="btn btn-primary btn-block" data-act="rate">' + icon('star') + 'Avaliar pedido</button>' : '') +
                    (!active ? '<button type="button" class="btn btn-ghost btn-block" data-act="reorder">' + icon('refresh') + 'Pedir de novo</button>' : '') +
                    (status === 'recebido' || status === 'agendado' ? '<button type="button" class="btn btn-text btn-block is-danger" data-act="cancel">Cancelar pedido</button>' : '') +
                    '<a class="btn btn-text btn-block" href="' + help + '" target="_blank" rel="noopener">' + icon('whatsapp') + 'Ajuda com este pedido</a>' +
                '</div>' +
                '<p class="fine center">Pedido ' + o.id + '</p>' +
                '</div></div>',
            mount() {
                if (!active) return;
                let shown = status;
                this._t = setInterval(() => {
                    const ns = st.liveStatus(st.order(o.id));
                    if (ns !== shown) {
                        shown = ns;
                        if (ns === 'pronto') { MF.ui.haptic(); MF.ui.toast('Seu pedido está pronto para retirada!', { icon: 'bag', ms: 4000 }); }
                        MF.refresh();
                    }
                }, 1000);
            },
            unmount() { clearInterval(this._t); },
            actions: {
                close() { MF.go('#/inicio', { root: true, dir: 'pop' }); },
                qr() {
                    MF.ui.sheet({ title: 'Código de retirada', html: '<div class="qr-big">' + MF.ui.qr(o.id, 240) + '<strong class="qr-code">' + o.code.split('').join(' ') + '</strong><p class="fine center">Mostre este código no balcão da unidade ' + esc(store.name) + '.</p></div>' });
                },
                picked() {
                    st.setOrder(o.id, { status: 'retirado', pickedAt: new Date().toISOString() });
                    MF.ui.toast('+ ' + f.pts(o.earned) + ' no Meu Food', { icon: 'award' });
                    MF.refresh();
                    setTimeout(() => MF.rateSheet(o.id, () => MF.refresh()), 700);
                },
                rate() { MF.rateSheet(o.id, () => MF.refresh()); },
                reorder() { MF.reorder(o.id); },
                async cancel() {
                    if (await MF.ui.confirm({ title: 'Cancelar o pedido #' + o.code + '?', text: 'A unidade será avisada. Se você pagou pelo app, o valor é devolvido.', ok: 'Cancelar pedido', cancel: 'Voltar', danger: true, icon: 'alert' })) {
                        st.setOrder(o.id, { status: 'cancelado' });
                        MF.ui.toast('Pedido cancelado', { icon: 'x' });
                        MF.refresh();
                    }
                }
            }
        };
    };

    /* =========================================================
       4 · CUPONS
       ========================================================= */
    let couponQ = '';
    S_.cupons = function () {
        const S = st.get();
        const sections = [];
        D.COUPONS.forEach(c => { let s = sections.find(x => x.name === c.section); if (!s) sections.push(s = { name: c.section, items: [] }); s.items.push(c); });
        const card = c => {
            const on = S.coupons.active.includes(c.id);
            return '<button type="button" class="ccard tone-' + c.tone + '" data-act="coupon" data-id="' + c.id + '" data-s="' + esc((c.title + ' ' + c.sub + ' ' + c.section).toLowerCase()) + '">' +
                '<span class="ccard-top">' + (c.img ? '<img src="img/p/' + c.img + '.webp" alt="" width="640" height="640" loading="lazy" decoding="async">' : '<span class="ccard-ic">' + icon(c.icon) + '</span>') + '</span>' +
                '<span class="ccard-body"><span class="ccard-title">' + esc(c.title) + '</span><span class="ccard-sub">' + esc(c.sub) + '</span>' + H.couponValue(c) + '</span>' +
                '<span class="ccard-foot' + (on ? ' is-on' : '') + '">' + (on ? icon('check') + 'Ativado' : 'Ativar cupom') + '</span></button>';
        };
        return {
            cls: 'scr-coupons', title: 'Cupons',
            html:
                '<div class="scroll">' +
                '<header class="tab-head"><h1 class="page-title">Cupons</h1>' +
                    '<button type="button" class="btn btn-sm btn-ghost" data-act="mine">' + icon('ticket') + 'Meus cupons' + (S.session === 'user' && S.coupons.active.length ? ' <span class="badge">' + S.coupons.active.length + '</span>' : '') + '</button></header>' +
                '<div class="pad"><label class="search"><span class="sr-only">Buscar cupons</span>' + icon('search') + '<input type="search" id="cQ" placeholder="Encontre cupons" value="' + esc(couponQ) + '" autocomplete="off"></label></div>' +
                sections.map(s => '<section class="c-sec"><div class="sec-head"><h2>' + esc(s.name) + '</h2></div><div class="hscroll ccards">' + s.items.map(card).join('') + '</div></section>').join('') +
                '<div id="cEmpty" hidden>' + H.empty('search', 'Nenhum cupom encontrado', 'Tente outra palavra.') + '</div>' +
                '<p class="pad fine">Um cupom por pedido. Válidos para retirada nas unidades Mariangela Food. Imagens ilustrativas.</p>' +
                '</div>',
            mount(el) {
                const i = el.querySelector('#cQ');
                const filter = () => {
                    const q = couponQ.trim().toLowerCase();
                    let any = false;
                    el.querySelectorAll('.c-sec').forEach(sec => {
                        let n = 0;
                        sec.querySelectorAll('.ccard').forEach(c => { const v = !q || c.dataset.s.includes(q); c.hidden = !v; if (v) n++; });
                        sec.hidden = !n; if (n) any = true;
                    });
                    el.querySelector('#cEmpty').hidden = any;
                };
                i.addEventListener('input', () => { couponQ = i.value; filter(); });
                filter();
            },
            actions: {
                mine() { if (st.get().session !== 'user') { MF.requireLogin('Entre para ver e usar seus cupons.'); return; } MF.go('#/conta/cupons'); },
                coupon(b) { MF.couponSheet(b.dataset.id); }
            }
        };
    };

    MF.couponSheet = function (id) {
        const c = st.coupon(id);
        const p = c.productId ? st.product(c.productId) : null;
        const render = () => {
            const S = st.get();
            const on = S.coupons.active.includes(c.id);
            return '<div class="cdetail tone-' + c.tone + '">' +
                '<div class="cdetail-top">' + (c.img ? '<img src="img/p/' + c.img + '.webp" alt="" width="640" height="640">' : '<span class="ccard-ic">' + icon(c.icon) + '</span>') + '</div>' +
                '<div class="cdetail-body"><h3>' + esc(c.title) + '</h3><p>' + esc(c.sub) + '</p>' + H.couponValue(c) + '</div></div>' +
                '<ul class="rules">' +
                    (p && c.kind === 'price' ? '<li>' + icon('info') + '<span>' + esc(p.name) + ' por ' + f.money(c.value) + ' <s>' + f.money(p.price) + '</s> · vale para 1 unidade</span></li>' : '') +
                    (c.min ? '<li>' + icon('bag') + '<span>Pedido mínimo de ' + f.money(c.min) + '</span></li>' : '') +
                    '<li>' + icon('cal') + '<span>Válido até ' + f.date(H.couponUntil(c)) + '</span></li>' +
                    '<li>' + icon('store') + '<span>Retirada em todas as unidades Mariangela Food</span></li>' +
                    '<li>' + icon('ticket') + '<span>Um cupom por pedido. Não cumulativo com outras promoções.</span></li>' +
                '</ul>' +
                (on ? '<button type="button" class="btn btn-primary btn-block" data-act="use">Usar agora</button><p class="fine center">' + icon('check') + ' Cupom ativado · código ' + H.couponCode(c.id) + '</p>'
                    : '<button type="button" class="btn btn-primary btn-block" data-act="activate">Ativar cupom</button>');
        };
        const sh = MF.ui.sheet({
            title: 'Cupom', html: render(),
            actions: {
                activate() {
                    if (st.get().session !== 'user') { sh.close(); MF.requireLogin('Entre para ativar cupons.'); return; }
                    st.activateCoupon(c.id);
                    MF.ui.haptic();
                    MF.ui.toast('Cupom ativado', { icon: 'ticket' });
                    sh.el.querySelector('.sheet-body').innerHTML = render();
                    MF.refresh();
                },
                use(b, e, close) {
                    st.applyCoupon(c.id);
                    close();
                    if (p && c.kind === 'price') {
                        const needsChoice = p.options.some(g => g.required && g.items.length > 1);
                        if (needsChoice) { MF.ui.toast('Escolha as opções para usar o cupom', { icon: 'info' }); MF.go('#/produto/' + p.id); return; }
                        if (!st.get().cart.some(l => l.productId === p.id && !l.rewardId)) st.addToCart(p.id, 1, {}, '');
                    }
                    MF.ui.toast('Cupom aplicado na sacola', { icon: 'ticket' });
                    MF.go(st.get().cart.length ? '#/sacola' : '#/inicio');
                }
            }
        });
    };
})(MF.screens);
