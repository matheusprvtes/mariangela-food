/* ============================================================
   MARIANGELA FOOD — TELAS DE CONTA E FIDELIDADE
   Meu Food · Extrato · Recompensa · Minha conta · Perfil
   Login e segurança · Senha · Dispositivos · Meus cupons
   Meus pedidos · Configurações · País · Notificações · Ajuda
   Cadastro · Recuperar senha
   ============================================================ */
(function (S_) {
    const st = MF.store, D = MF_DATA, f = MF.fmt;
    const { esc, icon, media } = MF.ui;
    const H = MF.h;

    /* =========================================================
       5 · MEU FOOD (pontos)
       ========================================================= */
    S_.meufood = function () {
        const S = st.get();
        const logged = S.session === 'user';
        const inCartPts = st.totals().pts;
        const avail = logged ? S.points - inCartPts : 0;
        const nextTier = D.REWARD_TIERS.find(t => t > S.points);
        const tierLabel = t => 'Até ' + f.num(t) + ' pts';
        const byTier = D.REWARD_TIERS.map((t, i) => ({ t, items: D.REWARDS.filter(r => r.pts <= t && r.pts > (D.REWARD_TIERS[i - 1] || 0)).sort((a, b) => a.pts - b.pts) }));

        const rcard = r => {
            const p = st.product(r.productId);
            const lack = logged ? r.pts - avail : 0;
            return '<article class="rcard' + (logged && lack > 0 ? ' is-locked' : '') + '">' +
                '<button type="button" class="pcard-hit" data-go="#/meu-food/recompensa/' + r.id + '" aria-label="' + esc(p.name) + ', ' + f.pts(r.pts) + '"></button>' +
                media(p, 'rcard-media') +
                '<div class="rcard-body"><h3>' + esc(p.name) + '</h3><span class="pts-badge">' + icon('award') + f.pts(r.pts) + '</span>' +
                (logged && lack > 0 ? '<small>Faltam ' + f.pts(lack) + '</small>' : '') + '</div></article>';
        };

        const hero = logged
            ? '<section class="mf-hero"><div class="mf-art" aria-hidden="true"></div>' +
                '<small class="mf-kicker">Meu Food</small>' +
                '<p class="mf-pts"><strong>' + f.num(S.points) + '</strong> pts</p>' +
                (nextTier ? '<div class="mf-bar" aria-hidden="true"><span style="width:' + Math.round(S.points / nextTier * 100) + '%"></span></div><p class="mf-hint">Faltam ' + f.pts(nextTier - S.points) + ' para liberar as recompensas de ' + f.num(nextTier) + ' pts</p>'
                    : '<p class="mf-hint">Você já pode trocar qualquer recompensa!</p>') +
                '<div class="mf-actions"><button type="button" class="btn btn-sm btn-primary" data-act="qr">' + icon('qr') + 'Meu QR code</button>' +
                '<button type="button" class="btn btn-sm btn-outline-light" data-go="#/meu-food/extrato">Extrato' + icon('chev-r') + '</button></div>' +
              '</section>'
            : '<section class="mf-hero"><div class="mf-art" aria-hidden="true"></div><small class="mf-kicker">Meu Food</small>' +
                '<p class="mf-pts mf-pts-guest">Junte pontos e troque por <span class="hl">delícias</span>.</p>' +
                '<p class="mf-hint">A cada R$ 1 em pedidos você ganha 1 ponto. Crie sua conta e comece com 500 pts.</p>' +
                '<div class="mf-actions"><button type="button" class="btn btn-sm btn-primary" data-go="#/cadastro">Criar conta</button><button type="button" class="btn btn-sm btn-outline-light" data-go="#/login?next=%23%2Fmeu-food">Já tenho conta</button></div></section>';

        return {
            cls: 'scr-mf', title: 'Meu Food', theme: 'dark',
            html:
                '<div class="scroll">' + hero +
                '<div class="band" aria-hidden="true"></div>' +
                '<nav class="chips-bar chips-bar-sticky" aria-label="Faixas de pontos"><div class="hscroll chips">' +
                    byTier.map((x, i) => '<button type="button" class="chip' + (i === 0 ? ' is-on' : '') + '" data-act="tier" data-i="' + i + '">' + tierLabel(x.t) + '</button>').join('') +
                '</div></nav>' +
                byTier.map((x, i) => '<section class="tier" id="tier' + i + '"><div class="sec-head"><h2>' + tierLabel(x.t) + '</h2></div><div class="pad rgrid">' + x.items.map(rcard).join('') + '</div></section>').join('') +
                '<section class="pad how"><h2 class="mini-title">Como funciona</h2><ol class="how-steps">' +
                    '<li><span>1</span><div><strong>Peça pelo app</strong><p>Ou mostre seu QR code no caixa da loja.</p></div></li>' +
                    '<li><span>2</span><div><strong>Ganhe pontos</strong><p>1 ponto a cada R$ 1,00, creditado quando o pedido é retirado.</p></div></li>' +
                    '<li><span>3</span><div><strong>Troque por produtos</strong><p>Escolha a recompensa, adicione à sacola e retire junto com o pedido.</p></div></li>' +
                '</ol><p class="fine">Pontos válidos por 12 meses.</p></section>' +
                '</div>',
            mount(el) {
                const sc = el.querySelector('.scroll');
                const chips = el.querySelectorAll('.chips .chip');
                if ('IntersectionObserver' in window) {
                    this._io = new IntersectionObserver(es => {
                        es.forEach(e => {
                            if (!e.isIntersecting) return;
                            const i = +e.target.id.replace('tier', '');
                            chips.forEach((c, j) => c.classList.toggle('is-on', i === j));
                        });
                    }, { root: sc, rootMargin: '-45% 0px -50% 0px' });
                    el.querySelectorAll('.tier').forEach(t => this._io.observe(t));
                }
            },
            unmount() { if (this._io) this._io.disconnect(); },
            actions: {
                tier(b) {
                    const el = b.closest('.screen');
                    const sc = el.querySelector('.scroll');
                    const t = el.querySelector('#tier' + b.dataset.i);
                    const bar = el.querySelector('.chips-bar');
                    sc.scrollTo({ top: t.offsetTop - bar.offsetHeight - 4, behavior: 'smooth' });
                },
                qr() { MF.memberQr(); }
            }
        };
    };

    MF.memberQr = function () {
        const u = st.get().user;
        MF.ui.sheet({
            title: 'Meu QR code',
            html: '<div class="qr-big">' + MF.ui.qr(u.memberId, 240) + '<strong class="qr-code">' + esc(u.memberId) + '</strong>' +
                '<p class="fine center">Mostre no caixa das lojas Mariangela Food para ganhar pontos nas compras feitas no balcão.</p></div>'
        });
    };

    /* ---------- Extrato de pontos ---------- */
    S_.extrato = function () {
        const S = st.get();
        let last = '';
        const items = S.pointsLog.map(x => {
            const g = f.monthGroup(x.at);
            const head = g !== last ? '<h2 class="list-group">' + g + '</h2>' : '';
            last = g;
            return head + '<div class="ledger"><span class="ledger-ic ' + (x.amount > 0 ? 'is-in' : 'is-out') + '">' + icon(x.amount > 0 ? 'plus' : 'gift') + '</span>' +
                '<span class="ledger-txt"><strong>' + esc(x.desc) + '</strong><small>' + f.date(x.at) + '</small></span>' +
                '<span class="ledger-val ' + (x.amount > 0 ? 'is-in' : 'is-out') + '">' + (x.amount > 0 ? '+ ' : '− ') + f.num(Math.abs(x.amount)) + '</span></div>';
        }).join('');
        return {
            cls: 'scr-ledger', title: 'Extrato',
            html: H.appbar('Extrato de pontos', { collapse: true }) + '<div class="scroll"><div class="pad">' +
                '<h1 class="page-title">Extrato</h1>' +
                '<div class="balance"><small>Saldo disponível</small><strong>' + f.pts(S.points) + '</strong></div>' +
                (items || H.empty('award', 'Sem movimentações ainda', 'Seus pontos aparecem aqui quando você retirar o primeiro pedido.')) +
                '<p class="fine">Pontos válidos por 12 meses a partir da data em que foram ganhos.</p></div></div>'
        };
    };

    /* ---------- Recompensa (detalhe) ---------- */
    S_.recompensa = function (p) {
        const r = st.reward(p.id);
        if (!r) return null;
        const prod = st.product(r.productId);
        let qty = 1;
        const S = st.get();
        const logged = S.session === 'user';
        const avail = () => st.get().points - st.totals().pts;
        return {
            cls: 'scr-product scr-reward', title: prod.name,
            html:
                '<div class="pd-top"><button type="button" class="icon-btn icon-btn-float" data-back aria-label="Voltar">' + icon('chev-l') + '</button></div>' +
                '<div class="scroll"><div class="pd-hero">' + media(prod, 'pd-media') + '</div>' +
                '<div class="pd-body"><span class="pts-badge pts-badge-lg">' + icon('award') + f.pts(r.pts) + '</span>' +
                '<h1 class="pd-name">' + esc(prod.name) + '</h1><p class="pd-desc">' + esc(prod.desc) + '</p>' +
                (logged ? '<p class="notice notice-sm" id="rwAvail">' + icon('info') + '<span>Você tem <b>' + f.pts(avail()) + '</b> disponíveis para troca.</span></p>'
                    : '<p class="notice notice-sm">' + icon('user') + '<span>Entre na sua conta para trocar seus pontos.</span></p>') +
                '<p class="fine">A recompensa é retirada junto com o pedido, na unidade escolhida. Uma troca por item.</p></div></div>' +
                '<div class="bottom-bar pd-bar">' +
                    '<div class="stepper" role="group" aria-label="Quantidade"><button type="button" data-act="dec" aria-label="Diminuir" disabled>' + icon('minus') + '</button><output id="pdQty">1</output><button type="button" data-act="inc" aria-label="Aumentar">' + icon('plus') + '</button></div>' +
                    '<button type="button" class="btn btn-primary btn-grow" data-act="add" id="pdAdd">Trocar · ' + f.pts(r.pts) + '</button></div>',
            mount(el) {
                this._sync = () => {
                    el.querySelector('#pdQty').textContent = qty;
                    el.querySelector('#pdAdd').textContent = 'Trocar · ' + f.pts(r.pts * qty);
                    el.querySelector('[data-act="dec"]').disabled = qty <= 1;
                };
            },
            actions: {
                inc() { qty = Math.min(5, qty + 1); this._sync(); },
                dec() { qty = Math.max(1, qty - 1); this._sync(); },
                add() {
                    if (!logged) { MF.requireLogin('Entre para trocar seus pontos por recompensas.'); return; }
                    if (r.pts * qty > avail()) { MF.ui.toast('Pontos insuficientes · faltam ' + f.pts(r.pts * qty - avail()), { icon: 'alert', error: true }); return; }
                    st.addToCart(prod.id, qty, {}, '', r.id);
                    MF.ui.haptic();
                    MF.ui.toast('Recompensa adicionada à sacola', { icon: 'gift', action: 'Ver sacola', onAction: () => MF.go('#/sacola') });
                    MF.back('#/meu-food');
                }
            }
        };
    };

    /* =========================================================
       6 · MINHA CONTA
       ========================================================= */
    S_.conta = function () {
        const S = st.get();
        const logged = S.session === 'user';
        const u = S.user;
        const activeOrders = logged ? S.orders.filter(o => ['agendado', 'recebido', 'preparo', 'pronto'].includes(st.liveStatus(o))) : [];
        const about = '<h2 class="list-group pad">Mariangela Food</h2><div class="list">' +
            H.row({ icon: 'store', label: 'Conheça o Mariangela Food', href: D.BRAND.site }) +
            H.row({ icon: 'insta', label: 'Instagram', sub: '@mariangelafood', href: D.BRAND.instagram }) +
            H.row({ icon: 'shield', label: 'Política de privacidade', href: D.BRAND.privacy }) +
            H.row({ icon: 'doc', label: 'Termos de uso', act: 'terms' }) +
            '</div>';

        if (!logged) {
            return {
                cls: 'scr-account', title: 'Minha conta',
                html: '<div class="scroll"><header class="tab-head"><h1 class="page-title">Minha conta</h1></header>' +
                    '<div class="pad"><div class="guest-card"><span class="guest-art" aria-hidden="true"></span><h2>Entre ou crie sua conta</h2><p>Acompanhe seus pedidos, junte pontos no Meu Food e use cupons exclusivos.</p>' +
                    '<button type="button" class="btn btn-primary btn-block" data-go="#/login?next=%23%2Fconta">Entrar</button><button type="button" class="btn btn-ghost btn-block" data-go="#/cadastro">Criar conta · ganhe 500 pts</button></div></div>' +
                    '<div class="list">' + H.row({ icon: 'sliders', label: 'Configurações', go: '#/conta/configuracoes' }) + H.row({ icon: 'help', label: 'Ajuda', go: '#/conta/ajuda' }) + '</div>' +
                    about + '<p class="fine center">Versão ' + D.BRAND.version + ' · protótipo</p></div>',
                actions: { terms: MF.termsSheet }
            };
        }
        return {
            cls: 'scr-account', title: 'Minha conta',
            html: '<div class="scroll">' +
                '<header class="acc-head pad"><h1 class="page-title">Olá, ' + esc(f.firstName(u.name)) + '</h1>' +
                    '<button type="button" class="acc-id" data-act="copyId">' + esc(u.memberId) + icon('copy') + '</button></header>' +
                '<section class="acc-qr"><p class="acc-qr-title">Escaneie o QR code e acumule pontos no Meu Food</p><p class="acc-qr-sub">Compre na loja, mostre no caixa e troque por mais Mariangela.</p>' +
                    '<button type="button" class="acc-qr-card" data-act="qr" aria-label="Ampliar QR code">' + MF.ui.qr(u.memberId, 150) + '<span>Toque no código para ampliar</span></button></section>' +
                (activeOrders.length ? '<div class="pad"><button type="button" class="live-order" data-go="#/pedido/' + activeOrders[0].id + '"><span class="live-dot" aria-hidden="true"></span><span><strong>Pedido #' + activeOrders[0].code + ' · ' + H.statusLabel[st.liveStatus(activeOrders[0])] + '</strong><small>Toque para acompanhar</small></span>' + icon('chev-r') + '</button></div>' : '') +
                '<div class="list">' +
                    H.row({ icon: 'user', label: 'Meu perfil', go: '#/conta/perfil' }) +
                    H.row({ icon: 'lock', label: 'Login e segurança', go: '#/conta/seguranca' }) +
                    H.row({ icon: 'ticket', label: 'Meus cupons', go: '#/conta/cupons', badge: S.coupons.active.length ? String(S.coupons.active.length) : '' }) +
                    H.row({ icon: 'receipt', label: 'Meus pedidos', go: '#/conta/pedidos' }) +
                    H.row({ icon: 'sliders', label: 'Configurações', go: '#/conta/configuracoes' }) +
                    H.row({ icon: 'help', label: 'Ajuda', go: '#/conta/ajuda' }) +
                '</div>' + about +
                '<div class="pad"><button type="button" class="btn btn-ghost btn-block" data-act="logout">' + icon('logout') + 'Sair da conta</button></div>' +
                '<p class="fine center">Versão ' + D.BRAND.version + ' · protótipo</p></div>',
            actions: {
                qr() { MF.memberQr(); },
                copyId() { if (navigator.clipboard) navigator.clipboard.writeText(u.memberId).catch(() => {}); MF.ui.toast('ID copiado', { icon: 'copy' }); },
                terms: MF.termsSheet,
                async logout() {
                    if (await MF.ui.confirm({ title: 'Sair da conta?', text: 'Você pode entrar de novo quando quiser.', ok: 'Sair', icon: 'logout' })) { st.logout(); MF.go('#/login', { root: true, dir: 'fade' }); }
                }
            }
        };
    };

    MF.termsSheet = function () {
        MF.ui.sheet({
            title: 'Termos de uso',
            html: '<div class="prose"><p><b>Texto provisório do protótipo.</b> Os termos definitivos serão redigidos com o jurídico do Grupo Mariangela antes da publicação do app.</p>' +
                '<p>O app do Mariangela Food permite fazer pedidos para <b>retirada</b> nas unidades participantes. Não há serviço de entrega.</p>' +
                '<p>Preços, cupons e recompensas podem mudar sem aviso e valem enquanto durarem os estoques da unidade escolhida.</p>' +
                '<p>Os dados pessoais são tratados conforme a Política de Privacidade do Grupo Mariangela e a LGPD.</p></div>'
        });
    };

    /* ---------- 6.1 Perfil ---------- */
    S_.perfil = function () {
        const u = st.get().user;
        const birth = u.birth ? new Date(u.birth + 'T12:00:00').toLocaleDateString('pt-BR') : 'Não informado';
        return {
            cls: 'scr-profile', title: 'Meu perfil',
            html: H.appbar('Informações pessoais') + '<div class="scroll"><div class="list list-top">' +
                H.row({ icon: 'user', label: 'Nome e sobrenome', sub: u.name, act: 'edit', id: 'name' }) +
                H.row({ icon: 'phone', label: 'Celular', sub: u.phone, act: 'edit', id: 'phone' }) +
                H.row({ icon: 'cal', label: 'Data de nascimento', sub: birth, act: 'edit', id: 'birth' }) +
                H.row({ icon: 'id', label: 'CPF', sub: u.cpf, right: '<span class="row-chev">' + icon('lock') + '</span>', act: 'locked' }) +
                H.row({ icon: 'mail', label: 'E-mail', sub: u.email, go: '#/conta/seguranca' }) +
                '</div><p class="pad fine">Usamos seu aniversário para um mimo especial no mês. Seus dados são tratados conforme a LGPD.</p></div>',
            actions: {
                locked() { MF.ui.toast('Para alterar o CPF, fale com a gente na Ajuda', { icon: 'lock' }); },
                edit(b) {
                    const k = b.dataset.id;
                    const cfg = {
                        name: ['Nome e sobrenome', '<input id="pfV" autocomplete="name" value="' + esc(u.name) + '" autofocus>'],
                        phone: ['Celular', '<input id="pfV" type="tel" inputmode="tel" autocomplete="tel" value="' + esc(u.phone) + '" autofocus>'],
                        birth: ['Data de nascimento', '<input id="pfV" type="date" value="' + esc(u.birth || '') + '" max="' + new Date().toISOString().slice(0, 10) + '" autofocus>']
                    }[k];
                    MF.ui.sheet({
                        title: cfg[0],
                        html: '<form class="sheet-form" novalidate><label class="field"><span class="field-label">' + cfg[0] + '</span>' + cfg[1] + '</label><p class="form-error" hidden role="alert"></p><button type="submit" class="btn btn-primary btn-block">Salvar</button></form>',
                        onMount(panel, close) {
                            const i = panel.querySelector('#pfV');
                            if (k === 'phone') i.addEventListener('input', () => { i.value = H.maskPhone(i.value); });
                            panel.querySelector('form').addEventListener('submit', e => {
                                e.preventDefault();
                                const v = i.value.trim();
                                const err = panel.querySelector('.form-error');
                                if ((k === 'name' && v.split(' ').length < 2) || (k === 'phone' && v.replace(/\D/g, '').length < 10) || (k === 'birth' && !v)) {
                                    err.textContent = k === 'name' ? 'Digite nome e sobrenome.' : k === 'phone' ? 'Digite um celular válido com DDD.' : 'Escolha uma data.';
                                    err.hidden = false; return;
                                }
                                st.get().user[k] = v; st.save();
                                close(); MF.ui.toast('Dados atualizados'); MF.refresh();
                            });
                        }
                    });
                }
            }
        };
    };

    /* ---------- 6.2 Login e segurança ---------- */
    S_.seguranca = function () {
        const S = st.get();
        return {
            cls: 'scr-security', title: 'Login e segurança',
            html: H.appbar('Login e segurança', { collapse: true }) + '<div class="scroll"><div class="pad"><h1 class="page-title">Login e segurança</h1></div><div class="list">' +
                H.row({ icon: 'mail', label: 'E-mail', sub: S.user.email, act: 'email' }) +
                H.row({ icon: 'lock', label: 'Senha', sub: '••••••••', go: '#/conta/seguranca/senha' }) +
                H.row({ icon: 'phone', label: 'Gerenciar dispositivos', go: '#/conta/seguranca/dispositivos' }) +
                H.row({ icon: 'finger', label: 'Entrar com biometria', sub: 'Face ID ou impressão digital', right: H.sw('bio', S.settings.biometrics, 'Entrar com biometria') }) +
                '</div><div class="list list-gap">' +
                H.row({ icon: 'logout', label: 'Sair', sub: 'Sessão aberta em ' + f.date(S.sessionStarted || Date.now()), act: 'logout' }) +
                '</div><div class="pad"><button type="button" class="btn btn-text is-danger" data-act="delete">Excluir conta</button></div></div>',
            mount(el) {
                el.querySelector('[data-sw="bio"]').addEventListener('change', e => {
                    st.get().settings.biometrics = e.target.checked; st.save();
                    MF.ui.toast(e.target.checked ? 'Biometria ativada' : 'Biometria desativada', { icon: 'finger' });
                });
            },
            actions: {
                email() {
                    MF.ui.sheet({
                        title: 'Alterar e-mail',
                        html: '<form class="sheet-form" novalidate><p class="fine">Enviaremos um link de confirmação para o novo endereço.</p><label class="field"><span class="field-label">Novo e-mail</span><input id="emV" type="email" inputmode="email" autocomplete="email" autofocus></label><p class="form-error" hidden role="alert"></p><button type="submit" class="btn btn-primary btn-block">Enviar confirmação</button></form>',
                        onMount(panel, close) {
                            panel.querySelector('form').addEventListener('submit', e => {
                                e.preventDefault();
                                const v = panel.querySelector('#emV').value.trim();
                                if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { const er = panel.querySelector('.form-error'); er.textContent = 'Digite um e-mail válido.'; er.hidden = false; return; }
                                st.get().user.email = v; st.save();
                                close(); MF.ui.toast('E-mail atualizado (simulado)', { icon: 'mail' }); MF.refresh();
                            });
                        }
                    });
                },
                async logout() {
                    if (await MF.ui.confirm({ title: 'Sair da conta?', ok: 'Sair', icon: 'logout' })) { st.logout(); MF.go('#/login', { root: true, dir: 'fade' }); }
                },
                async delete() {
                    if (await MF.ui.confirm({ title: 'Excluir sua conta?', text: 'Seus pontos, cupons e histórico de pedidos serão apagados. Esta ação não pode ser desfeita.', ok: 'Excluir conta', danger: true, icon: 'alert' })) {
                        st.logout(); MF.ui.toast('Conta excluída (simulado)', { icon: 'info' }); MF.go('#/login', { root: true, dir: 'fade' });
                    }
                }
            }
        };
    };

    /* ---------- Alterar senha ---------- */
    S_.senha = function () {
        const rules = [
            ['len', 'Entre 8 e 12 caracteres', v => v.length >= 8 && v.length <= 12],
            ['case', 'Letras maiúsculas e minúsculas', v => /[a-z]/.test(v) && /[A-Z]/.test(v)],
            ['num', 'Pelo menos um número e um caractere especial', v => /\d/.test(v) && /[^A-Za-z0-9]/.test(v)]
        ];
        return {
            cls: 'scr-password', title: 'Alterar senha',
            html: H.appbar('Alterar senha', { collapse: true }) + '<div class="scroll"><form class="pad" novalidate>' +
                '<h1 class="page-title">Alterar senha</h1><p class="page-sub">Escolha uma senha fácil de lembrar e difícil de adivinhar.</p>' +
                H.pwField('pw0', 'Senha atual') + H.pwField('pw1', 'Nova senha', 'new-password') +
                '<ul class="pw-rules">' + rules.map(r => '<li data-rule="' + r[0] + '">' + icon('check-c') + r[1] + '</li>').join('') + '</ul>' +
                H.pwField('pw2', 'Confirmar nova senha', 'new-password') +
                '<p class="form-error" id="pwErr" role="alert" hidden></p>' +
                '<button type="submit" class="btn btn-primary btn-block" disabled>Salvar</button></form></div>',
            mount(el) {
                H.bindEyes(el);
                const [a, b, c] = ['#pw0', '#pw1', '#pw2'].map(s => el.querySelector(s));
                const btn = el.querySelector('[type="submit"]');
                const check = () => {
                    let ok = true;
                    rules.forEach(r => { const pass = r[2](b.value); ok = ok && pass; el.querySelector('[data-rule="' + r[0] + '"]').classList.toggle('is-ok', pass); });
                    btn.disabled = !(ok && a.value.length >= 4 && c.value === b.value);
                    const err = el.querySelector('#pwErr');
                    err.hidden = !(c.value && c.value !== b.value);
                    err.textContent = 'As senhas não conferem.';
                };
                [a, b, c].forEach(i => i.addEventListener('input', check));
                el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); MF.ui.toast('Senha alterada', { icon: 'lock' }); MF.back('#/conta/seguranca'); });
            }
        };
    };

    /* ---------- Dispositivos ---------- */
    const devices = [{ id: 'd2', name: 'Samsung Galaxy S23', where: 'Belo Horizonte · MG', last: -9 }, { id: 'd3', name: 'Chrome no Windows', where: 'Belo Horizonte · MG', last: -21 }];
    S_.dispositivos = function () {
        const ua = navigator.userAgent;
        const me = /iPhone|iPad/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : 'Computador';
        return {
            cls: 'scr-devices', title: 'Dispositivos',
            html: H.appbar('Gerenciar dispositivos', { collapse: true }) + '<div class="scroll"><div class="pad"><h1 class="page-title">Dispositivos</h1><p class="page-sub">Aparelhos com sessão aberta na sua conta.</p></div>' +
                '<div class="list">' + H.row({ icon: 'phone', label: 'Este aparelho · ' + me, sub: 'Ativo agora', right: '<span class="status is-open">Atual</span>' }) +
                devices.map(d => H.row({ icon: 'phone', label: d.name, sub: d.where + ' · último acesso ' + f.date(Date.now() + d.last * st.DAY), right: '<button type="button" class="btn btn-sm btn-ghost" data-act="end" data-id="' + d.id + '">Encerrar</button>' })).join('') +
                '</div>' + (devices.length ? '<div class="pad"><button type="button" class="btn btn-ghost btn-block" data-act="endAll">Encerrar todas as outras sessões</button></div>' : '') + '</div>',
            actions: {
                async end(b) {
                    const d = devices.find(x => x.id === b.dataset.id);
                    if (await MF.ui.confirm({ title: 'Encerrar sessão?', text: d.name + ' precisará entrar de novo.', ok: 'Encerrar' })) {
                        devices.splice(devices.indexOf(d), 1); MF.ui.toast('Sessão encerrada'); MF.refresh();
                    }
                },
                async endAll() {
                    if (await MF.ui.confirm({ title: 'Encerrar as outras sessões?', ok: 'Encerrar todas' })) { devices.length = 0; MF.ui.toast('Sessões encerradas'); MF.refresh(); }
                }
            }
        };
    };

    /* ---------- 6.3 Meus cupons (ativos / encerrados) ---------- */
    S_.meuscupons = function (p, q) {
        const S = st.get();
        const tab = q.tab === 'encerrados' ? 'encerrados' : 'ativos';
        const active = S.coupons.active.map(id => st.coupon(id)).filter(Boolean);
        const usedInOrders = S.orders.filter(o => o.couponId).map(o => ({ id: 'u-' + o.id, title: st.coupon(o.couponId).title, sub: 'Usado no pedido #' + o.code, status: 'Usado', code: H.couponCode(o.couponId), at: o.createdAt }));
        const closed = usedInOrders.concat(D.CLOSED_COUPONS.map(c => Object.assign({}, c, { at: new Date(Date.now() + (+c.date) * st.DAY).toISOString() })));

        const ticket = c => '<article class="ticket tone-' + c.tone + '">' +
            '<div class="ticket-top">' + (c.img ? '<img src="img/p/' + c.img + '.webp" alt="" width="640" height="640" loading="lazy">' : '<span class="ccard-ic">' + icon(c.icon) + '</span>') +
                '<div><h3>' + esc(c.title) + '</h3><p>' + esc(c.sub) + '</p>' + H.couponValue(c) + '</div></div>' +
            '<div class="ticket-bottom"><span><small>Código</small><b>' + H.couponCode(c.id) + '</b></span><span><small>Válido até</small><b>' + f.date(H.couponUntil(c)) + '</b></span>' +
                '<button type="button" class="btn btn-sm btn-dark" data-act="use" data-id="' + c.id + '">Usar</button></div></article>';
        const closedTicket = c => '<article class="ticket is-closed"><div class="ticket-top"><span class="ccard-ic">' + icon('ticket') + '</span><div><h3>' + esc(c.title) + '</h3><p>' + esc(c.sub) + '</p></div>' +
            '<span class="stamp">' + esc(c.status) + '</span></div><div class="ticket-bottom"><span><small>Código</small><b>' + esc(c.code) + '</b></span><span><small>' + (c.status === 'Usado' ? 'Usado em' : 'Expirou em') + '</small><b>' + f.date(c.at) + '</b></span></div></article>';

        return {
            cls: 'scr-mycoupons', title: 'Meus cupons',
            html: H.appbar('Meus cupons') +
                '<div class="seg-bar"><div class="seg seg-pill" role="tablist">' +
                    '<button type="button" role="tab" class="seg-btn' + (tab === 'ativos' ? ' is-on' : '') + '" aria-selected="' + (tab === 'ativos') + '" data-go="#/conta/cupons" data-replace>Ativos (' + active.length + ')</button>' +
                    '<button type="button" role="tab" class="seg-btn' + (tab === 'encerrados' ? ' is-on' : '') + '" aria-selected="' + (tab === 'encerrados') + '" data-go="#/conta/cupons?tab=encerrados" data-replace>Encerrados</button>' +
                '</div></div>' +
                '<div class="scroll"><div class="pad tickets">' +
                (tab === 'ativos'
                    ? (active.length ? active.map(ticket).join('') : H.empty('ticket', 'Nenhum cupom ativo', 'Ative cupons na aba Cupons e eles aparecem aqui.', '<button type="button" class="btn btn-primary" data-go="#/cupons">Ver cupons</button>'))
                    : (closed.length ? closed.map(closedTicket).join('') : H.empty('ticket', 'Nenhum cupom encerrado'))) +
                '</div></div>',
            actions: { use(b) { MF.couponSheet(b.dataset.id); } }
        };
    };

    /* ---------- 6.4 Meus pedidos ---------- */
    S_.pedidos = function (p, q) {
        const S = st.get();
        const FILTERS = [['retirados', 'Retirados'], ['cancelados', 'Cancelados'], ['reembolsos', 'Reembolsos'], ['avaliar', 'Não avaliados']];
        const fl = FILTERS.some(x => x[0] === q.f) ? q.f : 'retirados';
        const live = S.orders.filter(o => ['agendado', 'recebido', 'preparo', 'pronto'].includes(st.liveStatus(o)));
        const list = S.orders.filter(o => ({
            retirados: o.status === 'retirado', cancelados: o.status === 'cancelado', reembolsos: o.status === 'reembolsado', avaliar: o.status === 'retirado' && !o.rating
        })[fl]);
        let last = '';
        const items = list.map(o => {
            const s = st.storeById(o.storeId);
            const g = f.monthGroup(o.createdAt);
            const head = g !== last ? '<h2 class="list-group">' + g + '</h2>' : '';
            last = g;
            return head + '<div class="hist">' +
                '<button type="button" class="hist-hit" data-go="#/conta/pedidos/' + o.id + '" aria-label="Pedido #' + o.code + '"></button>' +
                '<span class="hist-ic">' + icon('pin') + '</span>' +
                '<div class="hist-txt"><strong>' + esc(s.address) + '</strong><span><b class="st-' + o.status + '">' + H.statusLabel[o.status] + '</b> · ' + f.date(o.createdAt) + ' · ' + f.money(o.total) + '</span>' +
                '<small>' + esc(o.items.map(i => i.qty + 'x ' + i.name).join(', ')) + '</small>' +
                (o.status === 'retirado' ? '<span class="hist-actions">' + (!o.rating ? '<button type="button" class="btn btn-xs btn-ghost" data-act="rate" data-id="' + o.id + '">' + icon('star') + 'Avaliar</button>' : '<span class="stars-mini">' + icon('star-f') + o.rating.stars + ',0</span>') +
                    '<button type="button" class="btn btn-xs btn-primary" data-act="again" data-id="' + o.id + '">Pedir de novo</button></span>' : '') +
                '</div>' + icon('chev-r', 'hist-chev') + '</div>';
        }).join('');
        return {
            cls: 'scr-orders', title: 'Meus pedidos',
            html: H.appbar('Histórico de pedidos', { collapse: true }) +
                '<div class="scroll"><div class="pad"><h1 class="page-title">Histórico de pedidos</h1></div>' +
                (live.length ? '<div class="pad">' + live.map(o => '<button type="button" class="live-order" data-go="#/pedido/' + o.id + '"><span class="live-dot" aria-hidden="true"></span><span><strong>Pedido #' + o.code + ' · ' + H.statusLabel[st.liveStatus(o)] + '</strong><small>' + esc(st.storeById(o.storeId).name) + ' · toque para acompanhar</small></span>' + icon('chev-r') + '</button>').join('') + '</div>' : '') +
                '<nav class="chips-bar" aria-label="Filtros"><div class="hscroll chips">' + FILTERS.map(x => '<button type="button" class="chip' + (x[0] === fl ? ' is-on' : '') + '" data-go="#/conta/pedidos?f=' + x[0] + '" data-replace' + (x[0] === fl ? ' aria-current="true"' : '') + '>' + x[1] + '</button>').join('') + '</div></nav>' +
                '<div class="pad">' + (items || H.empty('receipt', 'Não encontramos nenhum pedido aqui', fl === 'avaliar' ? 'Você já avaliou todos os seus pedidos. Obrigado!' : '')) + '</div>' +
                (fl === 'cancelados' || fl === 'reembolsos' ? '<p class="pad fine center">Buscando pedidos mais antigos? <a class="link" href="https://api.whatsapp.com/send/?phone=' + D.BRAND.whatsapp + '" target="_blank" rel="noopener">Fale com a gente</a></p>' : '') +
                '</div>',
            mount(el) { const on = el.querySelector('.chip.is-on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); },
            actions: {
                rate(b) { MF.rateSheet(b.dataset.id, () => MF.refresh()); },
                again(b) { MF.reorder(b.dataset.id); }
            }
        };
    };

    /* ---------- 6.5 Configurações ---------- */
    const COUNTRIES = [['BR', 'Brasil', 'Português'], ['PT', 'Portugal', 'Em breve'], ['US', 'Estados Unidos', 'Em breve']];
    S_.configuracoes = function () {
        const S = st.get();
        const c = COUNTRIES.find(x => x[0] === S.settings.country);
        return {
            cls: 'scr-settings', title: 'Configurações',
            html: H.appbar('Configurações', { collapse: true }) + '<div class="scroll"><div class="pad"><h1 class="page-title">Configurações</h1></div><div class="list">' +
                H.row({ icon: 'globe', label: 'País', sub: c[1], go: '#/conta/configuracoes/pais' }) +
                H.row({ icon: 'bell', label: 'Notificações', sub: 'Status do pedido, ofertas e novidades', go: '#/conta/configuracoes/notificacoes' }) +
                '</div><h2 class="list-group pad">Protótipo</h2><div class="list">' +
                H.row({ icon: 'refresh', label: 'Redefinir dados de demonstração', sub: 'Apaga sacola, pedidos e sessão deste aparelho', act: 'reset' }) +
                H.row({ icon: 'info', label: 'Versão do app', sub: D.BRAND.version + ' · protótipo navegável', right: '' }) +
                '</div></div>',
            actions: {
                async reset() {
                    if (await MF.ui.confirm({ title: 'Redefinir o protótipo?', text: 'Volta tudo ao estado inicial, como na primeira abertura.', ok: 'Redefinir', danger: true, icon: 'refresh' })) {
                        st.reset(); MF.go('#/login', { root: true, dir: 'fade' });
                    }
                }
            }
        };
    };
    S_.pais = function () {
        const S = st.get();
        return {
            cls: 'scr-country', title: 'País',
            html: H.appbar('País', { collapse: true }) + '<div class="scroll"><div class="pad"><h1 class="page-title">País</h1><p class="page-sub">O cardápio, os preços e as unidades mudam de acordo com o país.</p></div>' +
                '<div class="list" role="radiogroup">' + COUNTRIES.map(c => {
                    const on = S.settings.country === c[0], off = c[2] === 'Em breve';
                    return '<button type="button" role="radio" aria-checked="' + on + '" class="row row-radio' + (on ? ' is-on' : '') + '" data-act="set" data-id="' + c[0] + '"' + (off ? ' disabled' : '') + '>' +
                        '<span class="flag" aria-hidden="true">' + c[0] + '</span><span class="row-txt"><span class="row-label">' + c[1] + '</span><span class="row-sub">' + c[2] + '</span></span><span class="radio" aria-hidden="true"></span></button>';
                }).join('') + '</div></div>',
            actions: { set(b) { st.get().settings.country = b.dataset.id; st.save(); MF.refresh(); } }
        };
    };
    S_.notificacoes = function () {
        const n = st.get().settings.notif;
        const item = (k, label, sub, ic) => H.row({ icon: ic, label, sub, right: H.sw(k, n[k], label) });
        return {
            cls: 'scr-notif', title: 'Notificações',
            html: H.appbar('Notificações', { collapse: true }) + '<div class="scroll"><div class="pad"><h1 class="page-title">Notificações</h1></div>' +
                '<h2 class="list-group pad">O que você quer receber</h2><div class="list">' +
                item('pedidos', 'Status do pedido', 'Quando o pedido estiver pronto para retirada', 'bag') +
                item('ofertas', 'Ofertas e cupons', 'Promoções e cupons exclusivos', 'ticket') +
                item('novidades', 'Novidades do cardápio', 'Lançamentos e produtos sazonais', 'cat-sparkle') +
                item('pontos', 'Meu Food', 'Pontos ganhos e pontos perto de expirar', 'award') +
                '</div><h2 class="list-group pad">Por onde</h2><div class="list">' +
                item('push', 'Notificações no celular', '', 'phone') +
                item('email', 'E-mail', '', 'mail') +
                item('whatsapp', 'WhatsApp', '', 'whatsapp') +
                '</div><p class="pad fine">Avisos sobre o status do pedido são enviados mesmo com as ofertas desligadas.</p></div>',
            mount(el) {
                el.querySelectorAll('[data-sw]').forEach(i => i.addEventListener('change', () => { n[i.dataset.sw] = i.checked; st.save(); }));
            }
        };
    };

    /* ---------- 6.6 Ajuda + FAQ ---------- */
    S_.ajuda = function () {
        const wa = 'https://api.whatsapp.com/send/?phone=' + D.BRAND.whatsapp + '&text=' + encodeURIComponent('Olá! Preciso de ajuda com o app do Mariangela Food.');
        return {
            cls: 'scr-help', title: 'Ajuda',
            html: H.appbar('Ajuda', { collapse: true }) + '<div class="scroll"><div class="pad"><h1 class="page-title">Como podemos ajudar?</h1>' +
                '<div class="contact-grid">' +
                    '<a class="contact" href="' + wa + '" target="_blank" rel="noopener">' + icon('whatsapp') + '<strong>WhatsApp</strong><small>' + D.BRAND.whatsappLabel + '</small></a>' +
                    '<a class="contact" href="tel:' + D.BRAND.phone + '">' + icon('call') + '<strong>Telefone</strong><small>' + D.BRAND.phoneLabel + '</small></a>' +
                '</div>' +
                '<h2 class="mini-title">Perguntas frequentes</h2>' +
                '<label class="search"><span class="sr-only">Buscar nas perguntas</span>' + icon('search') + '<input type="search" id="fq" placeholder="Buscar uma dúvida" autocomplete="off"></label>' +
                D.FAQ.map(g => '<section class="faq-group"><h3>' + esc(g.group) + '</h3>' + g.items.map(([qq, a]) =>
                    '<details class="faq" data-s="' + esc((qq + ' ' + a).toLowerCase()) + '"><summary>' + esc(qq) + icon('chev-d') + '</summary><p>' + esc(a) + '</p></details>').join('') + '</section>').join('') +
                '<div id="fqEmpty" hidden>' + H.empty('help', 'Não achamos essa dúvida', 'Fale com a gente pelo WhatsApp.') + '</div>' +
                '</div></div>',
            mount(el) {
                el.querySelector('#fq').addEventListener('input', e => {
                    const q = e.target.value.trim().toLowerCase();
                    let any = false;
                    el.querySelectorAll('.faq-group').forEach(g => {
                        let n = 0;
                        g.querySelectorAll('.faq').forEach(d => { const v = !q || d.dataset.s.includes(q); d.hidden = !v; if (v) n++; if (q && v) d.open = true; });
                        g.hidden = !n; if (n) any = true;
                    });
                    el.querySelector('#fqEmpty').hidden = any;
                });
            }
        };
    };

    /* =========================================================
       2 · CADASTRO e RECUPERAR SENHA
       ========================================================= */
    S_.cadastro = function () {
        return {
            cls: 'scr-signup', title: 'Criar conta',
            html: H.appbar('Criar conta', { collapse: true }) + '<div class="scroll"><form class="pad" novalidate>' +
                '<h1 class="page-title">Criar conta</h1><p class="page-sub">Ganhe <b>500 pts</b> de boas-vindas no Meu Food.</p>' +
                '<label class="field"><span class="field-label">Nome e sobrenome</span><input id="cdName" autocomplete="name" required></label>' +
                '<label class="field"><span class="field-label">E-mail</span><input id="cdEmail" type="email" inputmode="email" autocomplete="email" required></label>' +
                '<label class="field"><span class="field-label">Celular</span><input id="cdPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(31) 90000-0000" required></label>' +
                H.pwField('cdPass', 'Senha', 'new-password') +
                '<p class="fine">Mínimo de 8 caracteres, com letras e números.</p>' +
                '<label class="check"><input type="checkbox" id="cdTerms"><span class="check-box" aria-hidden="true">' + icon('check') + '</span><span>Li e aceito os <button type="button" class="link" data-act="terms">Termos de uso</button> e a Política de privacidade.</span></label>' +
                '<label class="check"><input type="checkbox" id="cdNews" checked><span class="check-box" aria-hidden="true">' + icon('check') + '</span><span>Quero receber ofertas e novidades.</span></label>' +
                '<p class="form-error" id="cdErr" role="alert" hidden></p>' +
                '<button type="submit" class="btn btn-primary btn-block">Criar conta</button>' +
                '<p class="login-alt">Já tem conta? <button type="button" class="link" data-go="#/login" data-replace>Entrar</button></p>' +
                '</form></div>',
            mount(el) {
                H.bindEyes(el);
                const ph = el.querySelector('#cdPhone');
                ph.addEventListener('input', () => { ph.value = H.maskPhone(ph.value); });
                el.querySelector('form').addEventListener('submit', e => {
                    e.preventDefault();
                    const v = id => el.querySelector(id).value.trim();
                    const err = el.querySelector('#cdErr');
                    const fail = m => { err.textContent = m; err.hidden = false; };
                    if (v('#cdName').split(' ').length < 2) return fail('Digite nome e sobrenome.');
                    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('#cdEmail'))) return fail('Digite um e-mail válido.');
                    if (v('#cdPhone').replace(/\D/g, '').length < 10) return fail('Digite um celular válido com DDD.');
                    const pw = el.querySelector('#cdPass').value;
                    if (pw.length < 8 || !/\d/.test(pw) || !/[A-Za-z]/.test(pw)) return fail('A senha precisa de 8 caracteres, com letras e números.');
                    if (!el.querySelector('#cdTerms').checked) return fail('Aceite os Termos de uso para continuar.');
                    st.register({ name: v('#cdName'), email: v('#cdEmail'), phone: v('#cdPhone') });
                    MF.ui.toast('Bem-vindo(a)! Você ganhou 500 pts', { icon: 'gift', ms: 3500 });
                    MF.go('#/inicio', { root: true, dir: 'fade' });
                });
            },
            actions: { terms: MF.termsSheet }
        };
    };

    S_.recuperar = function () {
        return {
            cls: 'scr-recover', title: 'Recuperar senha',
            html: H.appbar('Recuperar senha', { collapse: true }) + '<div class="scroll"><form class="pad" novalidate id="rcForm">' +
                '<h1 class="page-title">Esqueceu a senha?</h1><p class="page-sub">Digite o e-mail da sua conta. Enviaremos um link para criar uma nova senha.</p>' +
                '<label class="field"><span class="field-label">E-mail</span><input id="rcEmail" type="email" inputmode="email" autocomplete="email" required></label>' +
                '<p class="form-error" id="rcErr" role="alert" hidden></p>' +
                '<button type="submit" class="btn btn-primary btn-block">Enviar link</button></form></div>',
            mount(el) {
                el.querySelector('form').addEventListener('submit', e => {
                    e.preventDefault();
                    const v = el.querySelector('#rcEmail').value.trim();
                    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { const er = el.querySelector('#rcErr'); er.textContent = 'Digite um e-mail válido.'; er.hidden = false; return; }
                    el.querySelector('#rcForm').innerHTML = H.empty('mail', 'Confira seu e-mail', 'Se existir uma conta com ' + v + ', você vai receber o link em alguns minutos.', '<button type="button" class="btn btn-primary" data-back>Voltar para o login</button>');
                });
            }
        };
    };
})(MF.screens);
