/* ============================================================
   MARIANGELA FOOD — COMPONENTES DE INTERFACE
   Ícones, formatação, toasts, bottom sheets, diálogos e QR.
   ============================================================ */
window.MF = window.MF || {};

/* ---------- Formatação ---------- */
MF.fmt = (function () {
    const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const num = new Intl.NumberFormat('pt-BR');
    const money = v => brl.format(v).replace(/\u00a0/g, ' ');
    const parts = v => {
        const [int, dec] = v.toFixed(2).split('.');
        return { int: num.format(+int), dec };
    };
    const pts = v => num.format(v) + ' pts';
    const date = d => new Date(d).toLocaleDateString('pt-BR');
    const time = d => new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const dayShort = d => {
        const x = new Date(d);
        const s = x.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.', '');
        return s.charAt(0).toUpperCase() + s.slice(1);
    };
    const relDay = d => {
        const x = new Date(d); x.setHours(0, 0, 0, 0);
        const t = new Date(); t.setHours(0, 0, 0, 0);
        const diff = Math.round((x - t) / 864e5);
        if (diff === 0) return 'Hoje';
        if (diff === 1) return 'Amanhã';
        return dayShort(d);
    };
    const weekday = d => {
        const x = new Date(d); x.setHours(0, 0, 0, 0);
        const t = new Date(); t.setHours(0, 0, 0, 0);
        const diff = Math.round((x - t) / 864e5);
        if (diff === 0) return 'Hoje';
        if (diff === 1) return 'Amanhã';
        const s = x.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
        return s.charAt(0).toUpperCase() + s.slice(1);
    };
    const monthGroup = d => {
        const x = new Date(d), n = new Date();
        if (x.getMonth() === n.getMonth() && x.getFullYear() === n.getFullYear()) return 'Este mês';
        const s = x.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(' de ', ' ');
        return s.charAt(0).toUpperCase() + s.slice(1);
    };
    const greeting = () => {
        const h = new Date().getHours();
        return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    };
    const firstName = n => (n || '').split(' ')[0];
    return { money, parts, pts, date, time, dayShort, relDay, weekday, monthGroup, greeting, firstName, num: v => num.format(v) };
})();

MF.ui = (function () {
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    /* ---------- Ícones (traço 24px) ---------- */
    const P = {
        home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
        ticket: '<path d="M4 6h16a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4V7a1 1 0 0 1 1-1z"/><path d="M15 6v2.5M15 10.8v2.4M15 15.5V18"/>',
        award: '<circle cx="12" cy="9" r="6"/><path d="m12 6.2 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/><path d="M8.5 14 7 21l5-2.5 5 2.5-1.5-7"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
        'chev-r': '<path d="m9 5 7 7-7 7"/>',
        'chev-l': '<path d="m15 5-7 7 7 7"/>',
        'chev-d': '<path d="m5 9 7 7 7-7"/>',
        'chev-u': '<path d="m5 15 7-7 7 7"/>',
        'arrow-r': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
        x: '<path d="M6 6l12 12M18 6 6 18"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        minus: '<path d="M5 12h14"/>',
        trash: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>',
        bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
        'check-c': '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
        lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/>',
        mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
        phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
        call: '<path d="M21 16.5v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.5 5.2 2 2 0 0 1 4.5 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.4 10.8a16 16 0 0 0 4.8 4.8l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
        cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
        id: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16a3 3 0 0 1 6 0M14 10h4.5M14 13.5h3"/>',
        bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
        globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
        help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7v.5"/><path d="M12 17h.01"/>',
        logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="m10 8-4 4 4 4M6 12h10"/>',
        sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
        gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5"/><path d="M12 8C10 4 6.5 4.5 7 7c.3 1 2 1 5 1zM12 8c2-4 5.5-3.5 5-1-.3 1-2 1-5 1z"/>',
        receipt: '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
        qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 18.5v2M18 14h2.5"/>',
        eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
        'eye-off': '<path d="M10.6 5.6c.5-.1.9-.1 1.4-.1 6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.6 3.4M6.6 6.6C3.9 8.3 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/>',
        star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
        walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="m10 21 2-6 2.5 2.5V21M9 10.5l3-2.5 3 3 2.5 1M9 10.5 8 14"/>',
        store: '<path d="M3.5 9 5 4h14l1.5 5"/><path d="M3.5 9a2.8 2.8 0 0 0 5.7 0 2.8 2.8 0 0 0 5.6 0 2.8 2.8 0 0 0 5.7 0"/><path d="M5 11.5V20h14v-8.5M10 20v-5h4v5"/>',
        card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
        pix: '<path d="m12 3 9 9-9 9-9-9z"/><path d="M8.5 9.5 12 13l3.5-3.5M8.5 14.5 12 11l3.5 3.5"/>',
        cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',
        info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>',
        alert: '<path d="M12 3.5 22 20.5H2z"/><path d="M12 10v4.5M12 17.5h.01"/>',
        locate: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
        shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
        finger: '<path d="M8.5 20.5c-1.3-2-2-4.4-2-7a5.5 5.5 0 0 1 11 0"/><path d="M12 13.5c0 3 .7 5.3 2 7.5M9.5 13.5a2.5 2.5 0 0 1 5 0c0 1.3.2 2.5.5 3.5M17.5 16.5c.3 1.3.8 2.6 1.4 3.6M5 9.5A8 8 0 0 1 19 8"/>',
        edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
        copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5V5A1.5 1.5 0 0 0 14 3.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h3.5"/>',
        refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.6L4 8.5"/><path d="M4 4v4.5h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.6l1.7-2.1"/><path d="M20 20v-4.5h-4.5"/>',
        heart: '<path d="M12 20s-7.5-4.6-9-9.3C2 7.4 4.3 4.5 7.4 4.5c2 0 3.6 1.2 4.6 2.8 1-1.6 2.6-2.8 4.6-2.8 3.1 0 5.4 2.9 4.4 6.2-1.5 4.7-9 9.3-9 9.3z"/>',
        doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
        map: '<path d="m3 6 6-2.5 6 2.5 6-2.5v14.5L15 20.5 9 18l-6 2.5z"/><path d="M9 3.5V18M15 6v14.5"/>',
        fire: '<path d="M12 21a6.5 6.5 0 0 1-6.5-6.5c0-3.5 2.5-5.5 3.5-8.5 1.5 1.5 2 3 2 4.5 1-1 2-3.5 1.5-7 3.5 2.5 6 6.5 6 11A6.5 6.5 0 0 1 12 21z"/>',
        insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
        ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
        /* categorias */
        'cat-sparkle': '<path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z"/><path d="M19 15.5c.2 1.4.8 2 2.2 2.2-1.4.2-2 .8-2.2 2.2-.2-1.4-.8-2-2.2-2.2 1.4-.2 2-.8 2.2-2.2z"/>',
        'cat-tag': '<path d="M3.5 12.5v-8a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="m10 16 5-5"/>',
        'cat-cupcake': '<path d="M6 13h12l-1.6 7.5H7.6z"/><path d="m9.5 13 .5 7.5M14.5 13l-.5 7.5"/><path d="M5 13a3 3 0 0 1 1.5-5.5 5.5 5.5 0 0 1 11 0A3 3 0 0 1 19 13"/><path d="M12 3.5V2"/>',
        'cat-coxinha': '<path d="M12 3c2.5 3.5 7 7.5 7 11.5a7 7 0 0 1-14 0C5 10.5 9.5 6.5 12 3z"/><path d="M8.5 15.5c.8 1.3 2 2 3.5 2"/>',
        'cat-pie': '<path d="M3 13h18l-1.5 6a1.5 1.5 0 0 1-1.5 1H6a1.5 1.5 0 0 1-1.5-1z"/><path d="M3.5 13a8.5 8.5 0 0 1 17 0"/><path d="m8 9.5 1.5 1.5M12 8v2M16 9.5 14.5 11"/>',
        'cat-party': '<ellipse cx="9" cy="8" rx="4" ry="4.8"/><ellipse cx="16" cy="9.5" rx="3.3" ry="4"/><path d="M9 12.8 8 21M16 13.5l1 7.5M8.3 12.8h1.4M15.3 13.5h1.4"/>',
        'cat-tray': '<path d="M3 16.5h18"/><path d="M4.5 16.5a7.5 7.5 0 0 1 15 0"/><path d="M12 6.5V9M10.5 6.5h3"/><path d="M2.5 19.5h19"/>',
        'cat-coffee': '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v3M10 2v3M14 2v3"/>'
    };
    const FILLED = {
        whatsapp: '<path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41z"/>',
        google: '<path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.4 3-4.1 5.6-4.1z"/>',
        apple: '<path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.9-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.7zM14.2 5.6c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z"/>',
        'star-f': '<path fill="currentColor" d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'
    };
    function icon(name, cls) {
        const c = cls ? ' class="' + cls + '"' : '';
        if (FILLED[name]) return '<svg' + c + ' viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + FILLED[name] + '</svg>';
        return '<svg' + c + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[name] || '') + '</svg>';
    }

    /* ---------- Imagem do produto (foto ou ilustração da marca) ---------- */
    function media(p, cls) {
        const c = 'media' + (cls ? ' ' + cls : '');
        if (p.img) return '<span class="' + c + '"><img src="img/p/' + p.img + '.webp" alt="" width="640" height="640" loading="lazy" decoding="async"></span>';
        const cat = MF_DATA.CATEGORIES.find(x => x.id === p.cats[0]) || MF_DATA.CATEGORIES[0];
        return '<span class="' + c + ' media-ph tone-' + cat.tone + '">' + icon(cat.icon) + '</span>';
    }

    /* ---------- Preço grande (R$ 19,90) ---------- */
    function bigPrice(v) {
        const x = MF.fmt.parts(v);
        return '<span class="bigprice"><small>R$</small>' + x.int + '<sup>,' + x.dec + '</sup></span>';
    }

    /* ---------- Toast ---------- */
    let toastTimer;
    function toast(msg, opts) {
        opts = opts || {};
        let el = document.getElementById('toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'toast';
            el.className = 'toast';
            el.setAttribute('role', 'status');
            el.setAttribute('aria-live', 'polite');
            document.getElementById('app').appendChild(el);
        }
        el.innerHTML = icon(opts.icon || 'check-c') + '<span>' + esc(msg) + '</span>' +
            (opts.action ? '<button type="button" class="toast-action">' + esc(opts.action) + '</button>' : '');
        if (opts.action) el.querySelector('.toast-action').onclick = () => { hide(); opts.onAction(); };
        el.classList.remove('is-error');
        if (opts.error) el.classList.add('is-error');
        requestAnimationFrame(() => el.classList.add('is-on'));
        clearTimeout(toastTimer);
        toastTimer = setTimeout(hide, opts.ms || 2600);
        function hide() { el.classList.remove('is-on'); }
    }

    /* ---------- Bottom sheet ---------- */
    const sheets = [];
    function sheet(opts) {
        const root = document.getElementById('app');
        const wrap = document.createElement('div');
        wrap.className = 'sheet-wrap';
        wrap.innerHTML =
            '<div class="sheet-scrim" data-close></div>' +
            '<div class="sheet' + (opts.cls ? ' ' + opts.cls : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || '') + '">' +
                '<div class="sheet-grip" aria-hidden="true"></div>' +
                (opts.title ? '<div class="sheet-head"><h2>' + esc(opts.title) + '</h2><button type="button" class="icon-btn" data-close aria-label="Fechar">' + icon('x') + '</button></div>' : '') +
                '<div class="sheet-body">' + opts.html + '</div>' +
            '</div>';
        root.appendChild(wrap);
        const panel = wrap.querySelector('.sheet');
        const last = document.activeElement;
        requestAnimationFrame(() => {
            wrap.classList.add('is-on');
            const f = panel.querySelector('[autofocus]') || panel.querySelector('.sheet-head .icon-btn');
            if (f) f.focus({ preventScroll: true });
        });

        let closed = false;
        function close(result) {
            if (closed) return;
            closed = true;
            wrap.classList.remove('is-on');
            panel.style.transform = '';
            sheets.splice(sheets.indexOf(api), 1);
            setTimeout(() => wrap.remove(), 320);
            if (last && last.focus) last.focus({ preventScroll: true });
            if (opts.onClose) opts.onClose(result);
        }
        wrap.addEventListener('click', e => {
            if (e.target.closest('[data-close]')) { close(); return; }
            const a = e.target.closest('[data-act]');
            if (a && opts.actions && opts.actions[a.dataset.act]) opts.actions[a.dataset.act](a, e, close);
        });

        /* arrastar para baixo para fechar */
        let y0 = null, dy = 0;
        const body = panel.querySelector('.sheet-body');
        panel.addEventListener('touchstart', e => {
            if (body.scrollTop > 0 && body.contains(e.target)) return;
            y0 = e.touches[0].clientY; dy = 0;
            panel.style.transition = 'none';
        }, { passive: true });
        panel.addEventListener('touchmove', e => {
            if (y0 === null) return;
            dy = Math.max(0, e.touches[0].clientY - y0);
            panel.style.transform = 'translateY(' + dy + 'px)';
        }, { passive: true });
        panel.addEventListener('touchend', () => {
            if (y0 === null) return;
            panel.style.transition = '';
            if (dy > 110) close(); else panel.style.transform = '';
            y0 = null;
        });

        const api = { el: panel, close };
        sheets.push(api);
        if (opts.onMount) opts.onMount(panel, close);
        return api;
    }
    function closeTopSheet() {
        const s = sheets[sheets.length - 1];
        if (s) { s.close(); return true; }
        return false;
    }

    /* ---------- Diálogo de confirmação ---------- */
    function confirm(opts) {
        return new Promise(resolve => {
            const root = document.getElementById('app');
            const wrap = document.createElement('div');
            wrap.className = 'dialog-wrap';
            wrap.innerHTML =
                '<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlgT">' +
                    (opts.icon ? '<span class="dialog-icon">' + icon(opts.icon) + '</span>' : '') +
                    '<h2 id="dlgT">' + esc(opts.title) + '</h2>' +
                    (opts.text ? '<p>' + esc(opts.text) + '</p>' : '') +
                    '<div class="dialog-actions">' +
                        (opts.cancel === false ? '' : '<button type="button" class="btn btn-ghost" data-r="0">' + esc(opts.cancel || 'Cancelar') + '</button>') +
                        '<button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-r="1">' + esc(opts.ok || 'Confirmar') + '</button>' +
                    '</div>' +
                '</div>';
            root.appendChild(wrap);
            requestAnimationFrame(() => { wrap.classList.add('is-on'); wrap.querySelector('[data-r="1"]').focus(); });
            wrap.addEventListener('click', e => {
                const b = e.target.closest('[data-r]');
                if (!b && e.target !== wrap) return;
                const r = b ? b.dataset.r === '1' : false;
                wrap.classList.remove('is-on');
                setTimeout(() => wrap.remove(), 220);
                resolve(r);
            });
        });
    }

    /* ---------- QR code ilustrativo ----------
       Desenho determinístico a partir de um texto. No app real,
       substituir por um gerador de QR de verdade (ex.: qrcode-generator). */
    function qr(seed, size) {
        const n = 25;
        let h = 2166136261;
        for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
        const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
        const finder = (x, y) => {
            const f = (cx, cy) => { const dx = x - cx, dy = y - cy; if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null; return (dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx > 1 && dx < 5 && dy > 1 && dy < 5)); };
            const a = f(0, 0); if (a !== null) return a;
            const b = f(n - 7, 0); if (b !== null) return b;
            const c = f(0, n - 7); if (c !== null) return c;
            if ((x === 7 || y === 7) && (x < 8 && y < 8)) return false;
            if ((x === n - 8 || y === 7) && x > n - 9 && y < 8) return false;
            if ((x === 7 || y === n - 8) && x < 8 && y > n - 9) return false;
            return undefined;
        };
        let rects = '';
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const f = finder(x, y);
            const on = f === undefined ? (x === 6 || y === 6 ? (x + y) % 2 === 0 : rnd() > 0.52) : f;
            if (on) rects += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02"/>';
        }
        return '<svg class="qr" viewBox="-1 -1 ' + (n + 2) + ' ' + (n + 2) + '" width="' + (size || 200) + '" height="' + (size || 200) + '" role="img" aria-label="QR code"><rect x="-1" y="-1" width="' + (n + 2) + '" height="' + (n + 2) + '" fill="#fff"/><g fill="#151515">' + rects + '</g></svg>';
    }

    /* ---------- Vibração curta (Android) ---------- */
    const haptic = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* sem suporte */ } };

    /* ---------- Mapa ilustrativo ---------- */
    function map(stores, activeId) {
        let pins = '';
        stores.forEach(s => {
            const on = s.id === activeId;
            pins += '<g class="map-pin' + (on ? ' is-on' : '') + '" transform="translate(' + s.map.x + ' ' + s.map.y + ')"><path d="M0 0c-3.2-3.6-5-6-5-8.6a5 5 0 0 1 10 0C5-6 3.2-3.6 0 0z"/><circle cy="-8.6" r="1.8"/></g>';
        });
        return '<svg class="map" viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            '<rect width="100" height="60" class="map-bg"/>' +
            '<path class="map-park" d="M66 4h18v14H66z"/><path class="map-park" d="M8 40h12v12H8z"/>' +
            '<path class="map-water" d="M60 0c4 6 14 8 22 6s14 2 18 6V0z"/>' +
            '<g class="map-road"><path d="M0 22 100 30"/><path d="M30 0 44 60"/><path d="M0 50 100 40"/><path d="M70 0 62 60"/><path d="M12 0 20 60"/><path d="M0 10 100 14"/><path d="M86 0 90 60"/></g>' +
            '<g class="map-road map-road-main"><path d="M0 34C30 30 50 38 100 22"/><path d="M48 0C52 20 46 40 54 60"/></g>' +
            pins + '</svg>';
    }

    return { esc, icon, media, bigPrice, toast, sheet, closeTopSheet, confirm, qr, haptic, map };
})();
