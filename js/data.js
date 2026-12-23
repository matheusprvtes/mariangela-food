/* ============================================================
   MARIANGELA FOOD — DADOS DO APP (protótipo)
   Tudo o que o app mostra vem daqui. Quando houver back-end,
   este arquivo é trocado por chamadas à API — as telas não mudam.

   ATENÇÃO: unidades, endereços, preços, cupons e pedidos abaixo
   são DADOS DE EXEMPLO. Substituir pelos reais antes de publicar.
   ============================================================ */
window.MF_DATA = (function () {

    /* ---------- Marca ---------- */
    const BRAND = {
        name: 'Mariangela Food',
        tagline: 'O sabor Mariangela no seu dia a dia',
        whatsapp: '5531988284511',
        whatsappLabel: '(31) 98828-4511',
        phone: '+553132752833',
        phoneLabel: '(31) 3275-2833',
        email: 'buffet@mariangelabuffet.com.br',
        instagram: 'https://www.instagram.com/mariangelafood/',
        site: 'https://www.mariangelabuffet.com.br/mariangela-food.html',
        privacy: 'https://www.mariangelabuffet.com.br/politica-de-privacidade.html',
        version: '0.1.0',
        pointsPerReal: 1,            // 1 ponto a cada R$ 1,00
        prepMinutes: 15,             // tempo médio de preparo (retirada "agora")
        partyLeadHours: 24           // antecedência mínima para encomendas de festa
    };

    /* ---------- Unidades (EXEMPLO) ----------
       hours: [domingo, segunda, ..., sábado] -> [abre, fecha] em horas, null = fechado */
    const WEEK = [[8, 14], [7, 20], [7, 20], [7, 20], [7, 20], [7, 20], [7, 18]];
    const STORES = [
        { id: 'savassi',  name: 'Savassi',  address: 'Rua Antônio de Albuquerque, 271', district: 'Savassi · Belo Horizonte', km: 1.3, hours: WEEK, map: { x: 58, y: 38 } },
        { id: 'lourdes',  name: 'Lourdes',  address: 'Rua Curitiba, 2010',              district: 'Lourdes · Belo Horizonte', km: 2.4, hours: WEEK, map: { x: 36, y: 46 } },
        { id: 'buritis',  name: 'Buritis',  address: 'Av. Prof. Mário Werneck, 1100',   district: 'Buritis · Belo Horizonte', km: 5.8, hours: WEEK, map: { x: 22, y: 72 } },
        { id: 'pampulha', name: 'Pampulha', address: 'Av. Otacílio Negrão de Lima, 5000', district: 'Pampulha · Belo Horizonte', km: 9.6, hours: [[8, 14], [8, 19], [8, 19], [8, 19], [8, 19], [8, 19], [8, 16]], map: { x: 70, y: 16 } }
    ];

    /* ---------- Categorias (doc: 3.2 a 3.8 + cafés) ---------- */
    const CATEGORIES = [
        { id: 'lancamentos', name: 'Lançamentos',        short: 'Lançamentos', icon: 'cat-sparkle', tone: 'mustard', desc: 'As novidades da nossa cozinha.' },
        { id: 'ofertas',     name: 'Ofertas',            short: 'Ofertas',     icon: 'cat-tag',     tone: 'black',   desc: 'Preços especiais por tempo limitado.' },
        { id: 'doces',       name: 'Doces',              short: 'Doces',       icon: 'cat-cupcake', tone: 'dots',    desc: 'Bolos, trufas e docinhos com as receitas do buffet.' },
        { id: 'salgados',    name: 'Salgados',           short: 'Salgados',    icon: 'cat-coxinha', tone: 'teal',    desc: 'Fresquinhos na vitrine, o dia todo.' },
        { id: 'tortas',      name: 'Tortas',             short: 'Tortas',      icon: 'cat-pie',     tone: 'mustard', desc: 'Tortinhas, quiches e tortas inteiras.' },
        { id: 'festa',       name: 'Salgados de festa',  short: 'Festa',       icon: 'cat-party',   tone: 'stripes', desc: 'Encomendas por cento, com retirada agendada.' },
        { id: 'combos',      name: 'Combos',             short: 'Combos',      icon: 'cat-tray',    tone: 'teal',    desc: 'Combinações que valem a pena.' },
        { id: 'cafes',       name: 'Cafés e bebidas',    short: 'Cafés',       icon: 'cat-coffee',  tone: 'black',   desc: 'Para acompanhar a pausa.' }
    ];

    /* ---------- Grupos de opções reutilizáveis ---------- */
    const OPT = {
        cento: { id: 'qtd', title: 'Quantidade', required: true, type: 'single', items: [
            { id: 'cento', label: 'Cento (100 un.)', price: 0 },
            { id: 'meio',  label: 'Meio cento (50 un.)', price: -55 }
        ] },
        tamanhoCafe: { id: 'tam', title: 'Tamanho', required: true, type: 'single', items: [
            { id: 'p', label: 'Pequeno · 180 ml', price: 0 },
            { id: 'g', label: 'Grande · 300 ml', price: 3 }
        ] },
        leite: { id: 'leite', title: 'Leite', required: false, type: 'single', items: [
            { id: 'integral', label: 'Integral', price: 0 },
            { id: 'zero',     label: 'Sem lactose', price: 1.5 },
            { id: 'veg',      label: 'Vegetal (aveia)', price: 2.5 }
        ] },
        suco: { id: 'sabor', title: 'Sabor', required: true, type: 'single', items: [
            { id: 'laranja',  label: 'Laranja', price: 0 },
            { id: 'abacaxi',  label: 'Abacaxi com hortelã', price: 0 },
            { id: 'limao',    label: 'Limonada suíça', price: 1 },
            { id: 'morango',  label: 'Morango', price: 2 }
        ] },
        refri: { id: 'refri', title: 'Bebida', required: true, type: 'single', items: [
            { id: 'cola',   label: 'Refrigerante cola', price: 0 },
            { id: 'guarana', label: 'Guaraná', price: 0 },
            { id: 'cola0',  label: 'Cola zero', price: 0 },
            { id: 'agua',   label: 'Água com gás', price: 0 }
        ] },
        bebidaCombo: { id: 'bebida', title: 'Bebida do combo', required: true, type: 'single', items: [
            { id: 'suco',   label: 'Suco natural de laranja', price: 0 },
            { id: 'refri',  label: 'Refrigerante lata', price: 0 },
            { id: 'cappu',  label: 'Cappuccino pequeno', price: 2 }
        ] },
        salgadoCombo: { id: 'salgado', title: 'Escolha o salgado', required: true, type: 'single', items: [
            { id: 'coxinha', label: 'Coxinha de frango com catupiry', price: 0 },
            { id: 'empada',  label: 'Empada de palmito', price: 0 },
            { id: 'quibe',   label: 'Quibe recheado', price: 0 },
            { id: 'folhado', label: 'Folhado de presunto e queijo', price: 1 }
        ] },
        extrasPrato: { id: 'extras', title: 'Adicionais', required: false, type: 'multi', items: [
            { id: 'batata', label: 'Porção extra de batata', price: 8 },
            { id: 'ovo',    label: 'Ovo frito', price: 3.5 },
            { id: 'farofa', label: 'Farofa da casa', price: 4 }
        ] },
        tortaInteira: { id: 'tam', title: 'Tamanho', required: true, type: 'single', items: [
            { id: 'media',  label: 'Média · serve 8 a 10', price: 0 },
            { id: 'grande', label: 'Grande · serve 14 a 16', price: 50 }
        ] }
    };

    /* ---------- Produtos (EXEMPLO de preços) ----------
       img: arquivo em img/p/ (sem extensão) ou null (usa ilustração da categoria)
       party: true -> encomenda com retirada agendada (mín. BRAND.partyLeadHours) */
    const PRODUCTS = [
        // Salgados
        { id: 'coxinha',        cats: ['salgados'],               name: 'Coxinha de frango com catupiry', price: 9.9,  img: null, desc: 'Massa leve, recheio cremoso de frango desfiado com catupiry. A queridinha da vitrine.', tags: ['Mais pedido'] },
        { id: 'pao-queijo',     cats: ['salgados', 'ofertas'],    name: 'Pão de queijo · 6 unidades', price: 10.9, old: 12.9, img: null, desc: 'Receita mineira, com queijo canastra. Sai quentinho do forno a cada hora.', tags: ['Vegetariano'] },
        { id: 'empada',         cats: ['salgados'],               name: 'Empada de palmito', price: 10.9, img: null, desc: 'Massa amanteigada que desmancha, recheio de palmito com azeitona.', tags: ['Vegetariano'] },
        { id: 'quibe',          cats: ['salgados'],               name: 'Quibe recheado com coalhada', price: 9.9,  img: null, desc: 'Quibe frito na hora, recheado com coalhada seca e hortelã.' },
        { id: 'folhado',        cats: ['salgados'],               name: 'Folhado de presunto e queijo', price: 11.9, img: null, desc: 'Massa folhada crocante com presunto e queijo prato derretido.' },
        { id: 'croissant',      cats: ['salgados', 'lancamentos'], name: 'Croissant de peito de peru', price: 15.9, img: null, desc: 'Croissant de manteiga recheado com peito de peru, queijo branco e rúcula.', tags: ['Novo'] },

        // Tortas
        { id: 'tortinha-batata', cats: ['tortas', 'lancamentos'], name: 'Tortinha de frango com batata palha', price: 13.9, img: 'tortinha-batata', desc: 'Tortinha individual de frango cremoso coberta com batata palha fininha.', tags: ['Novo'] },
        { id: 'tortinha-palmito', cats: ['tortas'],               name: 'Tortinha de palmito', price: 13.9, img: 'tortinha-palmito', desc: 'Massa amanteigada em treliça, recheio generoso de palmito.', tags: ['Vegetariano'] },
        { id: 'caixa-tortinhas', cats: ['tortas', 'ofertas'],     name: 'Caixa com 6 tortinhas sortidas', price: 69.9, old: 83.4, img: 'tortinhas', desc: 'Frango com batata palha, palmito e alho-poró — duas de cada. Ótima para levar para o escritório.' },
        { id: 'quiche-lorraine', cats: ['tortas'],                name: 'Quiche lorraine', price: 15.9, img: null, desc: 'Creme de ovos, bacon e queijo gruyère em massa crocante.' },
        { id: 'quiche-alho',    cats: ['tortas'],                 name: 'Quiche de alho-poró', price: 15.9, img: null, desc: 'Alho-poró refogado na manteiga com creme de queijos.', tags: ['Vegetariano'] },
        { id: 'torta-frango',   cats: ['tortas', 'festa'],        name: 'Torta de frango cremosa · inteira', price: 119, img: null, desc: 'A torta de frango do buffet, inteira, para servir em casa ou no escritório.', options: ['tortaInteira'], party: true },
        { id: 'torta-holandesa', cats: ['tortas', 'doces'],       name: 'Fatia de torta holandesa', price: 17.9, img: null, desc: 'Creme leve de baunilha, base de biscoito e cobertura de chocolate meio amargo.' },

        // Doces
        { id: 'bolo-morango',   cats: ['doces', 'lancamentos'],   name: 'Fatia de bolo de morango', price: 16.9, img: 'bolo-morango', desc: 'Pão de ló fofinho, chantilly e morangos frescos. Receita das mesas de doces do buffet.', tags: ['Novo'] },
        { id: 'trufa',          cats: ['doces'],                  name: 'Trufa de chocolate belga', price: 7.9,  img: 'trufas', desc: 'Ganache cremosa de chocolate belga, banhada e decorada à mão.', tags: ['Mais pedido'] },
        { id: 'merengue',       cats: ['doces'],                  name: 'Taça de merengue com creme', price: 18.9, img: 'merengue', desc: 'Creme de baunilha, frutas e merengue maçaricado na hora.' },
        { id: 'brownie',        cats: ['doces', 'ofertas'],       name: 'Brownie com nozes', price: 9.9, old: 11.9, img: null, desc: 'Casquinha crocante e meio molhadinho por dentro, com nozes.' },
        { id: 'brigadeiro',     cats: ['doces'],                  name: 'Brigadeiro gourmet · caixa 4 un.', price: 15.9, img: null, desc: 'Chocolate belga, ninho com nutella, pistache e churros.' },
        { id: 'docinhos-cento', cats: ['doces', 'festa'],         name: 'Docinhos de festa · cento', price: 139, img: 'docinhos', desc: 'Brigadeiro, beijinho, bicho de pé e casadinho. O sortido clássico do Mariangela Buffet.', options: ['cento'], party: true },

        // Salgados de festa
        { id: 'cento-coxinha',  cats: ['festa'],                  name: 'Coxinha de festa · cento', price: 119, img: null, desc: 'Mini coxinhas de frango com catupiry, fritas e prontas para servir.', options: ['cento'], party: true, tags: ['Mais pedido'] },
        { id: 'camarao',        cats: ['festa', 'lancamentos'],   name: 'Camarão empanado · 50 un.', price: 189, img: 'camarao', desc: 'Camarões inteiros empanados na massa de coxinha. Sucesso garantido na festa.', party: true, tags: ['Novo'] },
        { id: 'mini-quiche',    cats: ['festa'],                  name: 'Mini quiches sortidas · cento', price: 149, img: null, desc: 'Lorraine, alho-poró e queijos. Assadas no dia da retirada.', options: ['cento'], party: true },
        { id: 'kit-festa',      cats: ['festa', 'ofertas'],       name: 'Kit festa · 200 salgados sortidos', price: 219, old: 249, img: null, desc: 'Coxinha, quibe, risole, bolinha de queijo e enroladinho — 40 de cada.', party: true },
        { id: 'tabua-frios',    cats: ['festa'],                  name: 'Tábua de frios e queijos · serve 10', price: 249, img: 'petiscos', desc: 'Queijos selecionados, frutas, mel, castanhas e torradas. Montada pela equipe do buffet.', party: true },
        { id: 'frango-natal',   cats: ['festa', 'lancamentos'],   name: 'Frango assado da ceia', price: 159, img: 'frango', desc: 'Frango inteiro assado com ervas, guarnecido com frutas. Encomenda para as festas de fim de ano.', party: true, tags: ['Fim de ano'] },

        // Combos e pratos
        { id: 'combo-cafe',     cats: ['combos', 'ofertas'],      name: 'Combo café da manhã', price: 19.9, old: 24.8, img: null, desc: 'Pão de queijo (6 un.) + cappuccino pequeno.', options: ['leite'] },
        { id: 'combo-lanche',   cats: ['combos'],                 name: 'Combo lanche', price: 18.9, img: null, desc: 'Um salgado da vitrine + bebida.', options: ['salgadoCombo', 'bebidaCombo'] },
        { id: 'combo-tortinhas', cats: ['combos'],                name: '2 tortinhas + bebida', price: 29.9, old: 34.7, img: 'tortinhas', desc: 'Duas tortinhas individuais à sua escolha + bebida.', options: ['refri'] },
        { id: 'medalhao',       cats: ['combos', 'ofertas'],      name: 'Medalhão de filé + suco', price: 54.9, old: 62.8, img: 'medalhao', desc: 'Medalhão de filé ao molho madeira, arroz com salsinha e batata palito. Acompanha suco natural.', options: ['extrasPrato'] },
        { id: 'ravioli',        cats: ['combos'],                 name: 'Ravioli ao sugo + suco', price: 44.9, img: 'ravioli', desc: 'Ravioli de queijo ao molho de tomate fresco e manjericão, finalizado com parmesão.', tags: ['Vegetariano'] },
        { id: 'salmao',         cats: ['combos', 'lancamentos'],  name: 'Salmão com purê de abóbora', price: 62.9, img: 'salmao', desc: 'Salmão grelhado em cubos sobre purê cremoso de abóbora cabotiá e azeite de ervas.', tags: ['Novo'] },

        // Cafés e bebidas
        { id: 'expresso',       cats: ['cafes'],                  name: 'Café expresso', price: 6.5,  img: null, desc: 'Blend de grãos especiais do sul de Minas.' },
        { id: 'cappuccino',     cats: ['cafes'],                  name: 'Cappuccino', price: 11.9, img: null, desc: 'Expresso, leite vaporizado e um toque de canela.', options: ['tamanhoCafe', 'leite'], tags: ['Mais pedido'] },
        { id: 'suco',           cats: ['cafes'],                  name: 'Suco natural · 400 ml', price: 10.9, img: null, desc: 'Feito na hora com frutas frescas.', options: ['suco'] },
        { id: 'refrigerante',   cats: ['cafes'],                  name: 'Refrigerante lata', price: 6.9,  img: null, desc: '350 ml, bem gelado.', options: ['refri'] },
        { id: 'agua',           cats: ['cafes'],                  name: 'Água mineral · 500 ml', price: 4.5,  img: null, desc: 'Com ou sem gás.' }
    ].map(p => Object.assign({ tags: [], options: [], party: false }, p, {
        options: (p.options || []).map(k => OPT[k])
    }));

    /* ---------- Banners da home ---------- */
    const BANNERS = [
        { id: 'natal',   img: 'natal',  tone: 'black',   kicker: 'Encomendas de fim de ano', title: 'A ceia com o sabor do buffet', cta: 'Encomendar', go: '#/categoria/festa' },
        { id: 'combo',   img: 'pratos', tone: 'mustard', kicker: 'Almoço · até 15h',        title: 'Medalhão + suco por R$ 54,90', cta: 'Pedir agora', go: '#/produto/medalhao' },
        { id: 'tortas',  img: 'tortas', tone: 'teal',    kicker: 'Saiu do forno',           title: 'Tortinhas novas na vitrine', cta: 'Ver tortas', go: '#/categoria/tortas' },
        { id: 'doces',   img: 'doces',  tone: 'paper',   kicker: 'Meu Food',                title: 'Ganhe pontos e troque por doces', cta: 'Ver recompensas', go: '#/meu-food' }
    ];

    /* ---------- Cupons (EXEMPLO) ----------
       kind: 'price'   -> produto por preço fixo (value = preço)
             'percent' -> % de desconto no pedido (value = %)
             'fixed'   -> R$ de desconto no pedido (value = R$) */
    const COUPONS = [
        { id: 'c-cafe',     section: 'Pra começar o dia',   kind: 'price',   productId: 'combo-cafe',   value: 16.9, title: 'Combo café da manhã', sub: 'Pão de queijo + cappuccino', tone: 'mustard', img: null, icon: 'cat-coffee', min: 0, until: 31 },
        { id: 'c-expresso', section: 'Pra começar o dia',   kind: 'price',   productId: 'expresso',     value: 3.9,  title: 'Expresso', sub: 'Na compra de qualquer salgado', tone: 'black', img: null, icon: 'cat-coffee', min: 0, until: 31 },
        { id: 'c-paoq',     section: 'Pra começar o dia',   kind: 'price',   productId: 'pao-queijo',   value: 8.9,  title: 'Pão de queijo · 6 un.', sub: 'Quentinho a cada hora', tone: 'teal', img: null, icon: 'cat-coxinha', min: 0, until: 15 },
        { id: 'c-10',       section: 'Desconto no pedido',  kind: 'percent', value: 10,  title: '10% OFF', sub: 'Em pedidos acima de R$ 60', tone: 'black', img: null, icon: 'cat-tag', min: 60, until: 31 },
        { id: 'c-15reais',  section: 'Desconto no pedido',  kind: 'fixed',   value: 15,  title: 'R$ 15 OFF', sub: 'Na primeira encomenda de festa', tone: 'mustard', img: null, icon: 'cat-party', min: 120, until: 45 },
        { id: 'c-5reais',   section: 'Desconto no pedido',  kind: 'fixed',   value: 5,   title: 'R$ 5 OFF', sub: 'Em pedidos acima de R$ 40', tone: 'teal', img: null, icon: 'cat-tag', min: 40, until: 20 },
        { id: 'c-bolo',     section: 'Doce hora',           kind: 'price',   productId: 'bolo-morango', value: 12.9, title: 'Bolo de morango', sub: 'A fatia', tone: 'paper', img: 'bolo-morango', min: 0, until: 31 },
        { id: 'c-trufa',    section: 'Doce hora',           kind: 'price',   productId: 'trufa',        value: 5.9,  title: 'Trufa belga', sub: 'Qualquer sabor', tone: 'mustard', img: 'trufas', min: 0, until: 31 },
        { id: 'c-merengue', section: 'Doce hora',           kind: 'price',   productId: 'merengue',     value: 14.9, title: 'Taça de merengue', sub: 'Merengue maçaricado na hora', tone: 'teal', img: 'merengue', min: 0, until: 10 },
        { id: 'c-medalhao', section: 'Almoço que vale',     kind: 'price',   productId: 'medalhao',     value: 49.9, title: 'Medalhão + suco', sub: 'De segunda a sexta', tone: 'black', img: 'medalhao', min: 0, until: 31 },
        { id: 'c-ravioli',  section: 'Almoço que vale',     kind: 'price',   productId: 'ravioli',      value: 39.9, title: 'Ravioli + suco', sub: 'Vegetariano', tone: 'mustard', img: 'ravioli', min: 0, until: 31 },
        { id: 'c-tortinhas', section: 'Almoço que vale',    kind: 'price',   productId: 'combo-tortinhas', value: 26.9, title: '2 tortinhas + bebida', sub: 'Escolha os sabores', tone: 'teal', img: 'tortinhas', min: 0, until: 31 }
    ];

    /* Cupons que o usuário de exemplo já usou ou que expiraram (tela "Encerrados") */
    const CLOSED_COUPONS = [
        { id: 'x-natal',  title: 'Panetone trufado', sub: 'Por R$ 39,90', status: 'Usado',    code: 'MF7K2QX9', date: '-18' },
        { id: 'x-combo',  title: 'Combo lanche',     sub: 'Por R$ 15,90', status: 'Expirado', code: 'MF3H8LP2', date: '-34' },
        { id: 'x-boasv',  title: 'Boas-vindas',      sub: 'R$ 10 OFF no primeiro pedido', status: 'Usado', code: 'MFWELC10', date: '-62' }
    ];

    /* ---------- Meu Food: recompensas por pontos ---------- */
    const REWARD_TIERS = [500, 1000, 2000, 3500];
    const REWARDS = [
        { id: 'r-expresso',  productId: 'expresso',      pts: 450 },
        { id: 'r-trufa',     productId: 'trufa',         pts: 500 },
        { id: 'r-agua',      productId: 'agua',          pts: 350 },
        { id: 'r-paoq',      productId: 'pao-queijo',    pts: 900 },
        { id: 'r-coxinha',   productId: 'coxinha',       pts: 800 },
        { id: 'r-cappu',     productId: 'cappuccino',    pts: 1000 },
        { id: 'r-bolo',      productId: 'bolo-morango',  pts: 1500 },
        { id: 'r-tortinha',  productId: 'tortinha-batata', pts: 1400 },
        { id: 'r-merengue',  productId: 'merengue',      pts: 1800 },
        { id: 'r-combo',     productId: 'combo-cafe',    pts: 2000 },
        { id: 'r-ravioli',   productId: 'ravioli',       pts: 3500 },
        { id: 'r-caixa',     productId: 'caixa-tortinhas', pts: 3400 }
    ];

    /* ---------- Ajuda ---------- */
    const FAQ = [
        { group: 'Pedidos e retirada', items: [
            ['O app faz entrega?', 'Não. O app do Mariangela Food é só para retirada: você faz o pedido, paga pelo app (ou na retirada) e busca na unidade escolhida, sem fila.'],
            ['Quanto tempo leva para ficar pronto?', 'Pedidos para "assim que possível" ficam prontos em cerca de 15 minutos. Avisamos pelo app quando o pedido estiver pronto para retirada.'],
            ['Como retiro meu pedido?', 'No balcão da unidade, informe o código de retirada ou mostre o QR code da tela do pedido.'],
            ['Posso agendar a retirada?', 'Sim. Na finalização, escolha "Agendar" e selecione o dia e o horário. Encomendas de festa precisam de pelo menos 24 horas de antecedência.'],
            ['Posso cancelar um pedido?', 'Enquanto o pedido ainda não entrou em preparo, você pode cancelar pela tela de acompanhamento. Depois disso, fale com a unidade.']
        ] },
        { group: 'Pagamentos', items: [
            ['Quais formas de pagamento são aceitas?', 'Pix e cartão de crédito pelo app, ou cartão, dinheiro e Pix na hora da retirada.'],
            ['Como peço CPF na nota?', 'Na tela de finalização, ative "CPF na nota" e confirme o número.'],
            ['Como funciona o reembolso?', 'Pedidos pagos pelo app e cancelados são reembolsados na mesma forma de pagamento em até 7 dias úteis.']
        ] },
        { group: 'Cupons', items: [
            ['Como uso um cupom?', 'Ative o cupom na aba Cupons. Na sacola, toque em "Cupons e descontos" e escolha o cupom ativo.'],
            ['Posso usar mais de um cupom no mesmo pedido?', 'Não. É possível usar um cupom por pedido.']
        ] },
        { group: 'Meu Food (pontos)', items: [
            ['Como ganho pontos?', 'A cada R$ 1,00 em pedidos retirados, você ganha 1 ponto. Na loja, mostre o QR code da sua conta no caixa para pontuar também.'],
            ['Os pontos expiram?', 'Os pontos valem por 12 meses a partir da data em que foram ganhos.'],
            ['Como troco meus pontos?', 'Na aba Meu Food, escolha a recompensa e adicione à sacola. Os pontos são descontados quando o pedido é feito.']
        ] },
        { group: 'Conta', items: [
            ['Como altero meus dados?', 'Em Minha conta → Meu perfil.'],
            ['Como excluo minha conta?', 'Em Minha conta → Login e segurança → Excluir conta.']
        ] }
    ];

    /* ---------- Usuário de exemplo ---------- */
    const DEMO_USER = {
        name: 'Ana Clara Ribeiro',
        email: 'anaclara@email.com',
        phone: '(31) 99999-0000',
        birth: '1994-04-26',
        cpf: '000.000.000-00',
        memberId: 'MF-204817'
    };
    const DEMO_POINTS = 2450;

    return { BRAND, STORES, CATEGORIES, PRODUCTS, BANNERS, COUPONS, CLOSED_COUPONS, REWARD_TIERS, REWARDS, FAQ, DEMO_USER, DEMO_POINTS };
})();
