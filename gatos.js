'use strict';
// O gato: desenhado em partes (corpo, cabeça, orelhas, patas, rabo) para que
// cada uma se mexa sozinha. Origem no chão, no meio do corpo; ele olha para a
// esquerda, com a cabeça apoiada nas patas.

const Gatos = (() => {
  const { mix, css } = Cor;
  const P2 = d => new Path2D(d);
  const F = {
    corpo: P2('M-250 0 C-292 -62 -268 -172 -150 -216 C-40 -256 120 -250 212 -190 C286 -140 300 -60 280 0 Z'),
    cabeca: P2('M-336 -80 C-342 -150 -292 -196 -226 -196 C-160 -196 -120 -150 -122 -95 C-124 -52 -150 -22 -190 -14 C-205 -9 -222 -8 -236 -9 C-292 -10 -332 -35 -336 -80 Z'),
    orelhaT: P2('M-322 -132 Q-340 -200 -331 -252 Q-292 -216 -262 -186 Z'),
    orelhaF: P2('M-206 -192 Q-182 -242 -140 -264 Q-127 -214 -132 -158 Z'),
    dentroF: P2('M-193 -196 Q-173 -229 -150 -244 Q-143 -214 -146 -180 Z'),
    patas: P2('M-374 -12 C-374 -31 -330 -35 -300 -35 C-262 -35 -228 -29 -228 -12 C-228 4 -262 8 -300 8 C-336 8 -374 6 -374 -12 Z'),
    rabo: P2('M286 -15 C322 26 120 36 -60 23 L-104 20 L-104 1 L50 2 C170 2 250 -2 268 -30 Z'),
    ponta: P2('M-88 21 C-142 17 -192 9 -207 -6 C-170 -3 -130 0 -88 1 Z'),
    almofada: P2('M-362 74 Q-392 0 -322 -26 Q0 -50 322 -26 Q392 0 362 74 Q0 104 -362 74 Z'),
  };
  const ORDEM = ['corpo', 'orelhaT', 'cabeca', 'orelhaF', 'patas', 'rabo', 'ponta'];

  const PELAGENS = [
    { id: 'laranja', nome: 'Laranja', pelo: '#d4843a', marca: '#9a4f1c', tipo: 'listras', almofada: '#6b2a3e', dentro: '#e7a49a', nariz: '#d98a7a' },
    { id: 'preto', nome: 'Preto', pelo: '#262229', tipo: 'lisa', almofada: '#1d5a58', dentro: '#5a3a40', nariz: '#3a2a2e' },
    { id: 'cinza', nome: 'Cinza', pelo: '#7d8896', tipo: 'lisa', almofada: '#7a5a1e', dentro: '#c9a0a8', nariz: '#8a6a72' },
    { id: 'branco', nome: 'Branco', pelo: '#eeeae3', tipo: 'lisa', almofada: '#2a3a6e', dentro: '#f2b2b8', nariz: '#e8a0a8' },
    { id: 'siames', nome: 'Siamês', pelo: '#ece0cc', marca: '#4a3326', tipo: 'pontas', almofada: '#4a2a5a', dentro: '#7a5a50', nariz: '#3a2820' },
    { id: 'tricolor', nome: 'Tricolor', pelo: '#f1ebe1', marca: '#d4843a', marca2: '#29252a', tipo: 'manchas', almofada: '#2a5a3a', dentro: '#efb0b0', nariz: '#e0a0a0' },
    { id: 'frajola', nome: 'Frajola', pelo: '#262229', marca: '#eeeae3', tipo: 'frajola', almofada: '#7a2a2a', dentro: '#c08a90', nariz: '#e0a0a8' },
    { id: 'malhado', nome: 'Malhado', pelo: '#958d80', marca: '#4f4a42', tipo: 'listras', almofada: '#3a3a7a', dentro: '#d4a8a0', nariz: '#b08070' },
    // Os gatos da casa, desenhados a partir das fotos: Jon Snow (tigrado com branco),
    // Elizabeth (preta) e Oliver (branco e preto, bem gordinho).
    { id: 'jon', nome: 'Jon Snow', casa: true, pelo: '#9a8c76', marca: '#2c2723', branco: '#efebe4', tipo: 'tigrado', orelha: 1.14,
      almofada: '#7a3a2e', dentro: '#e6b2a6', nariz: '#d98e78', olhos: '#b2b848' },
    { id: 'elizabeth', nome: 'Elizabeth', casa: true, pelo: '#221d1e', tipo: 'lisa', orelha: 1.2, brilhoPelo: '#6a4a3a',
      almofada: '#6a2a5e', dentro: '#4e3028', nariz: '#454042', olhos: '#e0b62c' },
    { id: 'oliver', nome: 'Oliver', casa: true, porte: [1.07, 1.13], pelo: '#f1ede7', marca: '#211c1e', tipo: 'bicolor', orelha: 1.1, fofo: true,
      almofada: '#6a6278', dentro: '#e8b0b4', nariz: '#ec9aa6', olhos: '#b4d640' },
  ];

  // Quem dorme em cada turno, sozinho ou junto. Nos turnos juntos, o primeiro fica
  // atrás: o corpo dele é desenhado antes do outro e a cabeça depois, apoiada no
  // outro. x, y e s contam a partir do meio da almofada.
  const TURMAS = [
    { gatos: [{ id: 'jon' }] },
    { gatos: [{ id: 'elizabeth' }] },
    { gatos: [{ id: 'oliver' }] },
    // Oliver com a cabeça nas costas da Elizabeth
    { almofada: 'oliver', larg: 1.16, gatos: [{ id: 'oliver', x: 130, y: -12, s: .84 }, { id: 'elizabeth', x: -120, y: 8, s: .76 }] },
    // o Jon Snow gostava de dormir bem na barriga do Oliver
    { almofada: 'jon', larg: 1.1, gatos: [{ id: 'oliver', x: -30, y: -22, s: .9 }, { id: 'jon', x: 92, y: 14, s: .64 }] },
  ];
  const ATRAS = ['corpo', 'rabo', 'ponta'], POR_CIMA = ['orelhaT', 'cabeca', 'orelhaF', 'patas'];

  // ---------- Movimento ----------
  const liso = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const morro = (p, a = .2, b = .75) => p < a ? liso(p / a) : p > b ? liso((1 - p) / (1 - b)) : 1;
  // a piscada lenta de gato contente, no fim do carinho
  const piscadaLenta = p => .3 * Math.sin(Math.PI * liso((p - .5) / .3)) ** 2;
  const ACOES = {
    orelha: { dur: 1.2, f: (p, S) => { const o = Math.sin(p * Math.PI * 4) * (1 - p); S.orelhaF -= .24 * o; S.orelhaT -= .1 * o; } },
    balancar: { dur: 4.5, f: (p, S) => { S.raboRot += .28 * Math.sin(p * Math.PI * 5) * Math.sin(p * Math.PI); } },
    curvar: { dur: 7, f: (p, S) => { S.raboRot += .38 * morro(p); S.raboBase += .01 * morro(p); } },
    esticar: { dur: 6, f: (p, S) => { const h = morro(p, .25, .7); S.pataDX -= 46 * h; S.pataSX += .16 * h; S.cabDX -= 10 * h; S.cabRot -= .03 * h; S.sx += .01 * h; } },
    aconchegar: { dur: 6, f: (p, S) => { const h = morro(p); S.cabRot -= .05 * h; S.cabDY += 7 * h; S.cabDX += 4 * h; } },
    ajeitar: { dur: 3.5, f: (p, S) => { const h = Math.sin(p * Math.PI); S.corpoRot += .012 * Math.sin(p * Math.PI * 2); S.sy += .03 * h; S.cabDY -= 6 * h; } },
    // abre os olhos devagar, pisca uma ou duas vezes e volta a dormir
    olhar: { dur: 8, f: (p, S) => {
      const aberto = liso((p - .06) / .18) * liso((.94 - p) / .14) * .78;
      const pisca = c => Math.max(0, 1 - Math.abs(p - c) / .035);
      S.olho = aberto * (1 - Math.max(pisca(.44), pisca(.64)));
      S.orelhaF += .08 * aberto; S.orelhaT += .05 * aberto; S.cabDY -= 4 * aberto;
    } },
    // sonho: as patinhas correm, os bigodes vibram e a ponta do rabo dá um toque
    sonhar: { dur: 2.6, f: (p, S) => {
      const h = morro(p, .1, .85), v = Math.sin(p * Math.PI * 14);
      S.pataDX += 5 * v * h; S.pataDY -= 2 * Math.abs(v) * h; S.bigode = .05 * Math.sin(p * Math.PI * 22) * h;
      S.raboRot += .1 * Math.sin(p * Math.PI * 9) * h; S.orelhaF -= .06 * Math.sin(p * Math.PI * 6) * h;
    } },
    // um suspiro fundo; no fim as orelhas relaxam
    suspiro: { dur: 5, f: (p, S) => {
      const h = Math.sin(Math.PI * liso(p)) ** 2, rel = p > .5 ? Math.sin(Math.PI * (p - .5) * 2) : 0;
      S.sy += .05 * h; S.sx += .012 * h; S.cabDY -= 5 * h; S.orelhaF += .1 * rel; S.orelhaT += .06 * rel;
    } },
    // bocejo: a boca rosada abre, a cabeça sobe e as orelhas vão para trás
    bocejo: { dur: 3.6, f: (p, S) => { const h = morro(p, .3, .7); S.boca = h; S.cabRot += .1 * h; S.cabDY -= 8 * h; S.orelhaF += .3 * h; S.orelhaT += .2 * h; } },
    // a orelha vira para um barulho lá fora, sem acordar
    escutar: { dur: 2.4, f: (p, S) => { const h = morro(p, .15, .7); S.orelhaF -= .32 * h; S.orelhaT -= .14 * h; } },
    // carinho
    cabeca: { dur: 4.5, carinho: true, f: (p, S) => { const h = morro(p, .15, .75); S.orelhaF += .45 * h; S.orelhaT += .35 * h; S.cabDY += 5 * h; S.ronrom = h; S.olho = piscadaLenta(p); } },
    queixo: { dur: 5, carinho: true, f: (p, S) => { const h = morro(p, .2, .75); S.cabRot += .16 * h; S.cabDX -= 12 * h; S.cabDY -= 14 * h; S.ronrom = h; S.olho = piscadaLenta(p); } },
    costas: { dur: 5, carinho: true, f: (p, S) => { const h = morro(p, .2, .75); S.raboRot += .45 * h; S.raboBase += .012 * h; S.sy += .035 * h; S.ronrom = h; } },
    pata: { dur: 4, carinho: true, f: (p, S) => { const h = morro(p, .2, .7); const amassa = Math.sin(p * Math.PI * 6) * h; S.pataSX -= .1 * h; S.pataSY -= .12 * h + .06 * Math.abs(amassa); S.pataDY -= 4 * h; S.pataDX += 7 * amassa; S.ronrom = h; } },   // amassa pãozinho
  };
  const SONO = [['orelha', 3], ['balancar', 3], ['curvar', 2], ['olhar', 2], ['sonhar', 1.5], ['suspiro', 1.5], ['esticar', 1.5], ['aconchegar', 1.5], ['ajeitar', 1], ['bocejo', .5]];
  function sortear() {
    let r = Math.random() * SONO.reduce((s, x) => s + x[1], 0);
    for (const [n, p] of SONO) if ((r -= p) < 0) return n;
    return 'orelha';
  }

  function estado(t, acao, fase = 0) {
    const b = (1 - Math.cos((t + fase) * 2 * Math.PI / 4.8)) / 2;     // respiração (cada um no seu ritmo)
    const S = { sx: 1 + .006 * b, sy: 1 + .028 * b, corpoRot: 0, cabRot: 0, cabDX: 0, cabDY: -5 * b, orelhaT: 0, orelhaF: 0,
      raboBase: .005 * Math.sin(t * .4), raboRot: .04 * Math.sin(t * .5), pataDX: 0, pataDY: 0, pataSX: 1, pataSY: 1, ronrom: 0, tremor: 0, olho: 0, bigode: 0, boca: 0 };
    if (acao) {
      const a = ACOES[acao.nome], p = (t - acao.t0) / a.dur;
      if (p >= 0 && p < 1) a.f(p, S);
    }
    S.tremor = S.ronrom * .9 * Math.sin(t * 57);
    return S;
  }

  // ---------- Desenho ----------
  let orelha = 1, porte = [1, 1], olho = 0, bigode = 0, boca = 0;                           // orelhas maiores e corpo mais cheio em alguns gatos
  function parte(ctx, S, nome, fn) {
    ctx.save();
    ctx.translate(0, S.tremor);
    if (nome === 'corpo') { ctx.rotate(S.corpoRot); ctx.scale(S.sx * porte[0], S.sy * porte[1]); }
    else if (nome === 'rabo' || nome === 'ponta') {
      ctx.translate(276, -15); ctx.rotate(S.raboBase); ctx.translate(-276, 15);
      if (nome === 'ponta') { ctx.translate(-96, 10); ctx.rotate(S.raboRot); ctx.translate(96, -10); }
    }
    else if (nome === 'patas') { ctx.translate(-228 + S.pataDX, -12 + S.pataDY); ctx.scale(S.pataSX, S.pataSY); ctx.translate(228, 12); }
    else {
      ctx.translate(S.cabDX, S.cabDY); ctx.translate(-140, -80); ctx.rotate(S.cabRot); ctx.translate(140, 80);
      if (nome === 'orelhaT') { ctx.translate(-290, -165); ctx.rotate(S.orelhaT); ctx.scale(orelha, orelha); ctx.translate(290, 165); }
      if (nome === 'orelhaF') { ctx.translate(-168, -176); ctx.rotate(S.orelhaF); ctx.scale(orelha, orelha); ctx.translate(168, 176); }
    }
    fn(F[nome]);
    ctx.restore();
  }

  // Quanto o pelo fica no escuro: de dia dá para ver a cor, de noite é quase só o contorno.
  const sombraDo = P => .8 - .48 * P.brilho * (1 - P.noite * .8);
  function tons(P, pel) {
    const f = sombraDo(P), luz = P.luz;
    const tom = (c, k = 0) => css(mix(mix(c, [0, 0, 0], Math.min(.96, f + k)), luz, .08));
    return {
      f, aro: css(mix(luz, [255, 255, 255], .18)), aroRgb: mix(luz, [255, 255, 255], .18),
      alto: css(mix(mix(pel.pelo, [0, 0, 0], f), luz, .16)), baixo: tom(pel.pelo, .3), pelo: tom(pel.pelo),
      marca: pel.marca && tom(pel.marca), marca2: pel.marca2 && tom(pel.marca2), linha: tom(pel.pelo, .45),
      branco: pel.branco && tom(pel.branco), brancoAlto: pel.branco && css(mix(mix(pel.branco, [0, 0, 0], f), luz, .16)),
      brilhoPelo: pel.brilhoPelo && css(mix(mix(pel.brilhoPelo, [0, 0, 0], f * .7), luz, .3)),
      dentro: tom(pel.dentro, -.05), nariz: tom(pel.nariz), bocaCor: tom('#6a2434'), lingua: tom('#f0909c', -.15), dente: tom('#ffffff', -.2),
      olhos: css(mix(mix(pel.olhos || '#c8a040', [0, 0, 0], f * .55), luz, .1)), pupila: css(mix([12, 10, 10], luz, .04)), pupilaR: 2.4 + 6 * P.noite,
    };
  }

  function recortado(ctx, p, fn) { ctx.save(); ctx.clip(p); fn(); ctx.restore(); }
  function traco(ctx, d, cor, w, alfa = 1) { ctx.globalAlpha = alfa; ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(new Path2D(d)); ctx.globalAlpha = 1; }
  function elipse(ctx, x, y, rx, ry, r, cor) { ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); ctx.fill(); }

  // Volta a dar volume às manchas: a luz vem de cima, a barriga fica na sombra.
  function volume(ctx, p, T) {
    const g = ctx.createLinearGradient(0, -262, 0, 12);
    g.addColorStop(0, Cor.css(T.aroRgb, .14)); g.addColorStop(.45, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
    ctx.fillStyle = g; ctx.fill(p);
  }

  function marcas(ctx, pel, nome, p, T) {
    const tipo = pel.tipo;
    if (tipo === 'listras') recortado(ctx, p, () => {
      if (nome === 'corpo') traco(ctx, 'M-130 -228 Q-140 -180 -126 -138 M-60 -252 Q-72 -190 -55 -130 M10 -256 Q0 -190 15 -135 M80 -246 Q68 -185 85 -130 M150 -226 Q136 -170 150 -120 M215 -192 Q200 -145 212 -100 M262 -120 Q246 -90 254 -60', T.marca, 18);
      if (nome === 'cabeca') traco(ctx, 'M-246 -194 q3 22 0 38 M-219 -196 q3 20 0 34 M-193 -190 q2 16 0 28 M-160 -92 q-22 6 -40 0 M-166 -66 q-20 4 -34 -2', T.marca, 9);
      if (nome === 'rabo' || nome === 'ponta') traco(ctx, 'M230 -24 q-14 20 -6 44 M150 -6 q-12 16 -4 32 M70 -2 q-10 14 -4 30 M-10 2 q-10 12 -4 26 M-90 4 q-8 10 -2 20 M-160 0 q-6 8 0 16', T.marca, 13, .85);
      if (nome === 'patas') traco(ctx, 'M-262 -30 v30 M-246 -32 v30', T.marca, 7, .7);
    });
    else if (tipo === 'manchas') recortado(ctx, p, () => {
      if (nome === 'corpo') { elipse(ctx, -40, -178, 96, 56, -.2, T.marca); elipse(ctx, 50, -66, 72, 44, .1, T.marca); elipse(ctx, 176, -132, 72, 66, .3, T.marca2); }
      if (nome === 'cabeca') { elipse(ctx, -246, -162, 62, 40, -.3, T.marca); elipse(ctx, -168, -122, 44, 56, 0, T.marca2); }
      if (nome === 'orelhaT') { ctx.fillStyle = T.marca; ctx.fill(p); }
      if (nome === 'orelhaF') { ctx.fillStyle = T.marca2; ctx.fill(p); }
      if (nome === 'rabo') { elipse(ctx, 170, 6, 130, 34, .1, T.marca); elipse(ctx, -40, 14, 46, 20, 0, T.marca2); }
      if (nome === 'ponta') elipse(ctx, -180, 0, 40, 18, 0, T.marca);
    });
    else if (tipo === 'pontas') recortado(ctx, p, () => {
      if (nome === 'cabeca') {
        const g = ctx.createRadialGradient(-305, -80, 18, -305, -80, 150);
        g.addColorStop(0, T.marca); g.addColorStop(.55, T.marca); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fill(p);
      }
      if (nome === 'orelhaT' || nome === 'orelhaF') { ctx.fillStyle = T.marca; ctx.fill(p); }
      if (nome === 'patas') { ctx.globalAlpha = .85; ctx.fillStyle = T.marca; ctx.fill(p); ctx.globalAlpha = 1; }
      if (nome === 'rabo' || nome === 'ponta') {
        const g = ctx.createLinearGradient(-200, 0, 160, 0);
        g.addColorStop(0, T.marca); g.addColorStop(.5, T.marca); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fill(p);
      }
      if (nome === 'corpo') {
        const g = ctx.createLinearGradient(0, -250, 0, -120);
        g.addColorStop(0, T.marca); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = .35; ctx.fillStyle = g; ctx.fill(p); ctx.globalAlpha = 1;
      }
    });
    else if (tipo === 'tigrado') recortado(ctx, p, () => {
      // tigrado marrom-acinzentado com peito, queixo e patas brancos
      if (nome === 'corpo') {
        // costas mais escuras, listras finas e quebradas, pelo mesclado
        traco(ctx, 'M-170 -226 C-70 -266 110 -262 230 -188', T.marca, 44, .42);
        traco(ctx, 'M-104 -236 q-6 22 2 40 M-98 -186 q-4 16 2 30 M-56 -248 q-8 26 0 46 M-54 -190 q-6 20 0 36 M-50 -140 q-4 12 0 24 M-6 -252 q-6 28 2 50 M-2 -190 q-6 22 0 40 M2 -136 q-4 12 0 22 M44 -250 q-8 26 0 48 M46 -192 q-6 22 0 40 M52 -138 q-4 14 0 26 M92 -240 q-10 26 -2 46 M96 -182 q-6 20 0 38 M100 -128 q-4 12 0 22 M138 -222 q-10 24 -2 44 M142 -166 q-6 20 0 36 M182 -198 q-10 22 -4 42 M186 -146 q-6 16 -2 30 M222 -166 q-10 20 -4 38 M252 -124 q-8 16 -4 32',
          T.marca, 8, .78);
        ctx.globalAlpha = .3;
        traco(ctx, 'M-120 -170 l5 -10 M-80 -210 l4 -10 M-30 -170 l3 -10 M20 -220 l2 -10 M24 -160 l3 -10 M70 -200 l4 -10 M74 -150 l3 -9 M120 -190 l5 -9 M120 -130 l4 -9 M164 -180 l6 -8 M164 -120 l5 -8 M206 -150 l6 -8 M-20 -110 l3 -9 M70 -104 l3 -9',
          T.brancoAlto, 3.5);
        ctx.globalAlpha = 1;
        elipse(ctx, -175, -44, 96, 74, -.2, T.branco);
        elipse(ctx, -40, 6, 230, 24, 0, T.branco);
        elipse(ctx, 176, -6, 64, 18, -.1, T.branco);
      }
      if (nome === 'cabeca') {
        traco(ctx, 'M-262 -194 q2 26 -10 48 M-240 -196 q4 30 -4 56 M-216 -196 q4 26 -2 50 M-192 -190 q2 20 -4 40 M-170 -178 q0 16 -6 30', T.marca, 7, .9);
        traco(ctx, 'M-256 -106 Q-230 -100 -204 -108 M-250 -80 Q-222 -80 -196 -90 M-238 -56 Q-212 -58 -190 -68', T.marca, 6, .85);
        traco(ctx, 'M-146 -160 q-6 20 -4 40 M-140 -120 q-8 14 -6 30', T.marca, 9, .7);
        elipse(ctx, -318, -48, 34, 20, .35, T.branco);
        elipse(ctx, -262, -10, 84, 20, -.05, T.branco);
      }
      if (nome === 'patas') { ctx.fillStyle = T.branco; ctx.fill(p); }
      if (nome === 'rabo') traco(ctx, 'M240 -22 q-14 20 -6 44 M170 -6 q-12 16 -4 32 M104 -2 q-10 14 -4 30 M38 0 q-10 14 -4 28 M-26 2 q-10 12 -4 26 M-86 4 q-8 10 -2 20', T.marca, 14, .85);
      if (nome === 'ponta') { traco(ctx, 'M-130 0 q-6 10 0 22', T.marca, 14, .85); elipse(ctx, -200, 0, 30, 20, 0, T.marca); }
      volume(ctx, p, T);
    });
    else if (tipo === 'bicolor') recortado(ctx, p, () => {
      // branco com boné preto, máscara em V, cavanhaque e manchas grandes nas costas
      if (nome === 'corpo') {
        ctx.fillStyle = T.marca;
        ctx.fill(new Path2D('M-170 -212 C-130 -252 -30 -266 46 -252 C78 -232 70 -190 28 -174 C-22 -158 -54 -186 -96 -172 C-130 -162 -150 -170 -160 -150 C-176 -170 -180 -196 -170 -212 Z'));
        ctx.fill(new Path2D('M92 -240 C162 -232 244 -194 268 -132 C262 -98 222 -104 196 -126 C164 -156 124 -146 100 -178 C84 -198 80 -226 92 -240 Z'));
      }
      if (nome === 'cabeca') {
        ctx.fillStyle = T.marca;
        ctx.fill(new Path2D('M-334 -154 C-322 -140 -314 -126 -311 -114 C-302 -98 -284 -92 -258 -90 C-230 -88 -206 -78 -188 -58 C-172 -40 -160 -24 -150 -8 L-90 -8 L-90 -260 L-360 -260 Z'));
        elipse(ctx, -310, -42, 15, 8, .45, T.marca);
      }
      if (nome === 'orelhaT' || nome === 'orelhaF' || nome === 'rabo' || nome === 'ponta') { ctx.fillStyle = T.marca; ctx.fill(p); }
      volume(ctx, p, T);
    });
    else if (tipo === 'lisa' && pel.brilhoPelo) recortado(ctx, p, () => {
      // pelo preto que ganha um reflexo castanho na luz
      if (nome === 'corpo') traco(ctx, 'M-170 -214 C-70 -262 110 -258 232 -180', T.brilhoPelo, 30, .4);
      if (nome === 'cabeca') traco(ctx, 'M-300 -168 C-270 -196 -200 -204 -150 -170', T.brilhoPelo, 18, .35);
      if (nome === 'rabo') traco(ctx, 'M270 -26 C240 0 150 6 40 6', T.brilhoPelo, 8, .3);
    });
    else if (tipo === 'frajola') recortado(ctx, p, () => {
      if (nome === 'cabeca') { elipse(ctx, -300, -50, 54, 42, .2, T.marca); elipse(ctx, -246, -22, 64, 24, 0, T.marca); traco(ctx, 'M-262 -190 Q-270 -150 -300 -100', T.marca, 16); }
      if (nome === 'patas') { ctx.fillStyle = T.marca; ctx.fill(p); }
      if (nome === 'ponta') { ctx.fillStyle = T.marca; ctx.fillRect(-260, -60, 90, 120); }
    });
  }

  function detalhes(ctx, pel, nome, T) {
    if (nome === 'corpo')
      traco(ctx, 'M-120 -237 l-7 -12 M-70 -247 l-3 -12 M-20 -253 l-2 -13 M40 -254 l3 -12 M100 -245 l5 -11 M170 -216 l8 -9 M240 -161 l10 -6 M276 -92 l12 -2', T.aro, 3, .55);
    if (nome === 'orelhaF') {
      ctx.globalAlpha = .9; ctx.fillStyle = T.dentro; ctx.fill(F.dentroF); ctx.globalAlpha = 1;
      traco(ctx, 'M-186 -200 l10 -14 M-176 -192 l12 -10', T.aro, 2, .45);
    }
    if (pel.fofo) {                                        // pelo mais comprido: tufos no contorno e nas orelhas
      if (nome === 'corpo') traco(ctx, 'M-150 -222 q-4 -6 -10 -9 M-100 -242 q-2 -6 -6 -11 M-40 -254 q0 -7 -3 -12 M20 -257 q2 -7 1 -12 M80 -250 q4 -6 5 -11 M140 -230 q6 -5 9 -9 M204 -196 q7 -3 12 -6 M258 -136 q8 -2 12 -3 M286 -40 q6 2 10 6', T.aro, 3, .5);
      if (nome === 'cabeca') traco(ctx, 'M-142 -58 q8 2 12 6 M-138 -36 q6 4 10 10 M-160 -16 q6 4 8 10', T.aro, 2.5, .4);
      if (nome === 'orelhaF') traco(ctx, 'M-180 -198 q14 -18 30 -24 M-172 -188 q18 -12 34 -14 M-182 -208 q8 -14 20 -26', '#ffffff', 2.4, .35);
    }
    if (nome === 'patas') traco(ctx, 'M-352 -4 q2 -12 0 -22 M-328 0 q2 -14 0 -26 M-304 1 q2 -14 0 -26', T.linha, 3, .8);
    if (nome === 'cabeca') {
      traco(ctx, 'M-124 -110 C-126 -60 -150 -24 -196 -13 C-214 -9 -230 -9 -244 -10', T.linha, 4, .5);
      if (olho < .05) {
        traco(ctx, 'M-302 -112 Q-279 -96 -256 -110', T.linha, 5);
        traco(ctx, 'M-262 -106 l6 8 M-272 -102 l3 9 M-283 -102 l-1 9', T.linha, 2.5, .8);
      } else {
        // olho de perfil, entreaberto: a pálpebra de cima desce conforme o sono
        const a = 24 * olho, fenda = new Path2D(`M-304 -109 Q-281 ${-109 - a} -256 -112 Q-279 -97 -304 -109 Z`);
        ctx.save(); ctx.clip(fenda);
        elipse(ctx, -283, -107, 13, 13, 0, T.olhos);
        elipse(ctx, -287, -107, T.pupilaR, 11, 0, T.pupila);          // de noite a pupila abre
        elipse(ctx, -279, -112, 2.6, 2.6, 0, 'rgba(255,255,255,.85)');
        ctx.restore();
        traco(ctx, `M-306 -109 Q-281 ${-109 - a} -255 -112`, T.linha, 4.5);
        traco(ctx, 'M-304 -109 Q-279 -97 -256 -112', T.linha, 2, .7);
      }
      ctx.fillStyle = T.nariz; ctx.fill(new Path2D('M-343 -90 L-331 -88 L-338 -79 Z'));
      if (boca > .03) {                                     // bocejo
        const jx = -340 + 12 * boca, jy = -80 + 50 * boca, m = new Path2D(`M-342 -82 Q-316 -76 -286 -70 Q-300 ${-74 + 30 * boca} ${jx} ${jy} Z`);
        ctx.fillStyle = T.bocaCor; ctx.fill(m);
        ctx.save(); ctx.clip(m); elipse(ctx, -318 + 6 * boca, -74 + 36 * boca, 24, 10, .5, T.lingua); ctx.restore();
        ctx.fillStyle = T.dente; ctx.fill(new Path2D(`M-338 -81 l5 1 l-3 ${8 * boca} Z M${jx + 3} ${jy - 2} l5 -1 l-3 ${-7 * boca} Z`));
        traco(ctx, `M-342 -82 Q-316 -76 -286 -70 Q-300 ${-74 + 30 * boca} ${jx} ${jy} Z`, T.linha, 2.2, .85);
      } else traco(ctx, 'M-338 -79 q2 8 -7 11', T.linha, 2.5, .8);
      ctx.save(); ctx.translate(-326, -70); ctx.rotate(bigode); ctx.translate(326, 70);
      traco(ctx, 'M-326 -76 Q-386 -100 -450 -96 M-326 -69 Q-392 -80 -456 -66 M-324 -62 Q-382 -56 -440 -36', T.aro, 2.4, .75);
      ctx.restore();
      traco(ctx, 'M-274 -150 Q-302 -190 -334 -202 M-262 -152 Q-280 -186 -300 -206', T.aro, 1.8, .4);
      traco(ctx, 'M-324 -50 l-15 8 M-308 -30 l-11 11 M-284 -18 l-6 13', T.aro, 3, .45);
    }
  }

  function desenhar(ctx, P, pel, S, so) {                 // so: só estas partes
    const T = tons(P, pel);
    orelha = pel.orelha || 1; porte = pel.porte || [1, 1]; olho = S.olho; bigode = S.bigode; boca = S.boca;
    ctx.lineJoin = 'round';
    // 1. contorno aceso pela janela, um pouco acima de cada parte
    ctx.fillStyle = ctx.strokeStyle = T.aro;
    const ordem = so ? ORDEM.filter(n => so.includes(n)) : ORDEM;
    for (const n of ordem) parte(ctx, S, n, p => {
      const baixo = n === 'patas' || n === 'rabo' || n === 'ponta';          // o que está embaixo recebe menos luz
      ctx.globalAlpha = baixo ? .45 : 1; ctx.lineWidth = baixo ? 2 : 4.5;
      ctx.translate(0, baixo ? -2 : -5); ctx.fill(p); ctx.stroke(p);
    });
    ctx.globalAlpha = 1;
    // 2. o pelo, com a luz vindo de cima e de trás
    const g = ctx.createLinearGradient(0, -262, 0, 12);
    g.addColorStop(0, T.alto); g.addColorStop(.45, T.pelo); g.addColorStop(1, T.baixo);
    for (const n of ordem) parte(ctx, S, n, p => {
      ctx.fillStyle = g; ctx.fill(p);
      marcas(ctx, pel, n, p, T);
      detalhes(ctx, pel, n, T);
    });
  }

  function almofada(ctx, P, pel, larg = 1) {
    const f = sombraDo(P) * .85, luz = P.luz;
    ctx.save(); ctx.scale(larg, 1);
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.beginPath(); ctx.ellipse(0, 94, 386, 16, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createLinearGradient(0, -50, 0, 100);
    g.addColorStop(0, css(mix(mix(pel.almofada, [0, 0, 0], f), luz, .22)));
    g.addColorStop(.35, css(mix(pel.almofada, [0, 0, 0], f)));
    g.addColorStop(1, css(mix(pel.almofada, [0, 0, 0], Math.min(.95, f + .35))));
    ctx.fillStyle = g; ctx.fill(F.almofada);
    traco(ctx, 'M-322 -26 Q0 -50 322 -26', css(luz), 4, .55);
    traco(ctx, 'M-376 16 Q-394 40 -362 74 M376 16 Q394 40 362 74', css(luz), 3, .25);
    traco(ctx, 'M-350 50 Q0 78 350 50', 'rgba(0,0,0,.35)', 3);
    ctx.fillStyle = 'rgba(0,0,0,.4)';
    for (const x of [-250, 250]) { ctx.beginPath(); ctx.arc(x, 34, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  function coracao(ctx, x, y, r, cor, alfa) {
    ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = cor; ctx.lineWidth = 3; ctx.translate(x, y); ctx.scale(r / 20, r / 20);
    ctx.stroke(new Path2D('M0 14 C-18 2 -20 -10 -10 -14 C-4 -16 0 -12 0 -8 C0 -12 4 -16 10 -14 C20 -10 18 2 0 14 Z'));
    ctx.restore();
  }

  return { PELAGENS, TURMAS, ATRAS, POR_CIMA, ACOES, sortear, estado, desenhar, almofada, coracao, tons };
})();
