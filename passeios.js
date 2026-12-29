'use strict';
// Mais lugares para os gatos visitarem. Mesmas regras do viagens.js; aqui a
// camada da frente só desenha o que está passando pela janela, para pesar menos.

(() => {
  const { mix, css } = Cor;
  const { tom, tomRgb, onda, terreno, repetir, serra, brilhoRadial, ciclo, rng, copa, petalas, reflexo, aves } = Cenas.aux;
  const PRETO = [0, 0, 0], BRANCO = [255, 255, 255], TAU = Math.PI * 2;

  // O pedaço da faixa da frente que está na janela agora.
  const vista = (cam, L) => ciclo((L.t || 0) * cam.vel, cam.periodo);
  function perto(cam, L, x0, margem, fn) {
    const off = vista(cam, L);
    for (let k = -1; k <= 2; k++) { const x = x0 + k * cam.periodo; if (x > off - margem && x < off + L.W + margem) fn(x); }
  }
  function chao(c, cam, L, f, cor) {
    const x0 = Math.floor(vista(cam, L) / 12) * 12 - 24;
    c.fillStyle = cor; c.beginPath(); c.moveTo(x0, L.A + 10);
    for (let x = x0; x <= x0 + L.W + 60; x += 12) c.lineTo(x, f(x));
    c.lineTo(x0 + L.W + 60, L.A + 10); c.closePath(); c.fill();
  }
  // Areia e gelo claros: à noite ficam azulados de luar, em vez de cinza.
  const luar = (P, base, nevoa) => css(mix(tomRgb(P, base, nevoa, .58, .1), [58, 78, 138], .5 * P.noite));
  // Um montinho no chão da frente, para os bichos aparecerem por cima dos gatos.
  const monte = (x, per, x0, larg, h) => { const d = ciclo(x - x0 + per / 2, per) - per / 2; return h * Math.exp(-d * d / (larg * larg)); };
  const elipse = (c, x, y, a, b, g = 0) => { c.beginPath(); c.ellipse(x, y, a, b, g, 0, TAU); c.fill(); };
  function poli(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
  // Água até o parapeito, do claro no horizonte ao fundo mais escuro.
  function agua(c, P, L, hy, claro, fundo) {
    const g = c.createLinearGradient(0, hy, 0, L.A);
    g.addColorStop(0, luar(P, claro, .45)); g.addColorStop(.35, luar(P, claro, .15)); g.addColorStop(1, luar(P, fundo, .05));
    c.fillStyle = g; c.fillRect(-10, hy, L.larg + 20, L.A - hy);
  }
  function faixaNevoa(c, P, L, y, h, a) {
    const g = c.createLinearGradient(0, y - h, 0, y + h), cor = mix(P.horiz, BRANCO, .25 * (1 - P.noite));
    g.addColorStop(0, css(cor, 0)); g.addColorStop(.5, css(cor, a)); g.addColorStop(1, css(cor, 0));
    c.fillStyle = g; c.fillRect(-10, y - h, (L.larg || L.W) + 20, h * 2);
  }
  // Janela de casa: escura de dia, acesa à noite.
  const acesa = P => P.noite > .3 ? css([255, 206, 128], .5 + .5 * P.noite) : tom(P, '#4a5668', .1);

  // ======================= LENÇÓIS MARANHENSES =======================
  function duna(c, P, x, y, w, h, nevoa) {                     // lado do sol claro, lado do vento na sombra, base sumindo na areia
    const pinta = cor => { const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, luar(P, cor, nevoa)); g.addColorStop(.45, luar(P, cor, nevoa)); g.addColorStop(1, luar(P, '#efe0c4', nevoa)); c.fillStyle = g; };
    pinta('#fff6e4');
    c.beginPath(); c.moveTo(x - w * .5, y); c.bezierCurveTo(x - w * .25, y - h * .15, x - w * .14, y - h, x + w * .04, y - h);
    c.bezierCurveTo(x + w * .16, y - h * .85, x + w * .28, y - h * .08, x + w * .5, y); c.fill();
    pinta('#c4aa8c');
    c.beginPath(); c.moveTo(x + w * .04, y - h); c.bezierCurveTo(x + w * .16, y - h * .85, x + w * .28, y - h * .08, x + w * .5, y);
    c.lineTo(x + w * .1, y); c.bezierCurveTo(x + w * .2, y - h * .35, x - w * .04, y - h * .6, x + w * .04, y - h); c.fill();
  }
  function lagoa(c, P, x, y, w, h, nevoa) {
    c.fillStyle = luar(P, '#e2d0b0', nevoa); elipse(c, x, y, w * 1.06, h * 1.22);
    const g = c.createLinearGradient(0, y - h, 0, y + h);
    g.addColorStop(0, luar(P, '#8fe0d8', nevoa)); g.addColorStop(1, luar(P, '#1f94b4', nevoa * .6));
    c.fillStyle = g; elipse(c, x, y, w, h);
    c.fillStyle = css(mix(P.luz, BRANCO, .4), .28); elipse(c, x - w * .2, y - h * .45, w * .5, h * .1);
  }
  const lencois = {
    id: 'lencois', nome: 'Lençóis', horizonte: .56, semente: 211,
    camadas: [
      { vel: 4, periodo: 2800, topo: .4,
        desenhar(c, P, L) {
          const hy = L.A * .56;
          terreno(c, L.larg, L.A, hy, onda(212, this.periodo, [[3, 8], [7, 4]]), luar(P, '#f0e2c8', .5));
          const r = rng(213);
          for (let i = 0; i < 9; i++) { const x0 = i * this.periodo / 9 + r() * 120, w = 420 + r() * 300, h = 34 + r() * 44; repetir(this.periodo, L.larg, x0, x => duna(c, P, x, hy + 14, w, h, .5)); }
        } },
      { vel: 24, periodo: 2600, topo: .5,
        desenhar(c, P, L) {
          const A = L.A, hy = A * .56 + 34;
          terreno(c, L.larg, A, hy, onda(214, this.periodo, [[2, 10], [5, 5]]), luar(P, '#efe0c4', .2));
          const linhas = [[34, .55, .2], [150, .95, .2], [330, 1.4, .2]];
          linhas.forEach(([dy, s, nv], j) => {
            for (let i = 0; i < 4; i++) {
              const x0 = i * this.periodo / 4 + j * 230;
              repetir(this.periodo, L.larg, x0, x => { duna(c, P, x, hy + dy, 700 * s, 128 * s, nv); lagoa(c, P, x + 290 * s, hy + dy + 6 * s, 210 * s, 25 * s, nv * .5); });
            }
          });
        } },
      { vel: 125, periodo: 2400, vivo: true,
        desenhar(c, P, L) {
          const A = L.A, per = this.periodo;
          const f = x => A - 150 - 70 * Math.sin(TAU * 2 * x / per) - 22 * Math.sin(TAU * 5 * x / per + 1);
          chao(c, this, L, f, luar(P, '#f6e8cc', 0));
          c.strokeStyle = luar(P, '#dcc8a6', 0); c.lineWidth = 3;      // marcas do vento na areia
          const x0 = Math.floor(vista(this, L) / 20) * 20 - 20;
          for (let j = 1; j < 6; j++) { c.beginPath(); for (let x = x0; x < x0 + L.W + 60; x += 20) c.lineTo(x, f(x) + j * 30 + 5 * Math.sin(TAU * 24 * x / per + j)); c.stroke(); }
          c.lineCap = 'round';
          for (const [px, n] of [[260, 9], [980, 6], [1700, 11], [2140, 5]]) perto(this, L, px, 120, x => {  // capim da restinga
            c.strokeStyle = tom(P, '#7c8a4a', 0, .66); c.lineWidth = 4; c.beginPath();
            for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.7, v = 6 * Math.sin((L.t || 0) * 1.4 + i), y = f(x) + 6; c.moveTo(x + i * 3, y); c.quadraticCurveTo(x + i * 3 + a * 20, y - 40, x + a * 80 + v, y - 66 + Math.abs(a) * 24); }
            c.stroke();
          });
        } },
    ],
    vivos(c, P, L, t) { aves(c, P, L, t, 70, 34, .3, 5, tom(P, '#c0504a', .1), 11); },   // guarás
  };

  // ======================= PANTANAL =======================
  function carnauba(c, x, y, h, tronco, folha, s = 1) {        // palmeira de copa redonda
    c.strokeStyle = tronco; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6 * s, y - h * .5, x, y - h); c.stroke();
    c.strokeStyle = folha; c.lineWidth = 5 * s; c.beginPath();
    for (let i = 0; i < 15; i++) { const a = -Math.PI * .5 + (i - 7) * .3, R = 44 * s; c.moveTo(x, y - h); c.lineTo(x + Math.cos(a) * R, y - h + Math.sin(a) * R); }
    c.stroke();
  }
  function tuiuiu(c, P, x, y, s, t) {                          // de pé na beira d'água, às vezes abaixa o bico
    const p = ciclo(t, 23), b = p < 4 ? Math.sin(Math.PI * p / 4) : 0;
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = tom(P, '#2a2420'); c.lineWidth = 4; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-2, -62); c.moveTo(10, 0); c.lineTo(6, -62); c.stroke();
    c.fillStyle = tom(P, '#f6f2ea', 0, .6); elipse(c, 4, -80, 34, 19, -.35);
    c.translate(28, -92); c.rotate(b * 1.5);
    c.strokeStyle = tom(P, '#2c2628', 0, .6); c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18, -14, 14, -46); c.stroke();
    c.strokeStyle = tom(P, '#c8322a', 0, .6); c.lineWidth = 13; c.beginPath(); c.moveTo(2, -4); c.lineTo(10, -12); c.stroke();
    c.fillStyle = tom(P, '#221e20', 0, .6); elipse(c, 16, -50, 10, 8); poli(c, [[20, -56], [62, -40], [20, -44]]);
    c.restore();
  }
  function capivara(c, P, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = tom(P, '#6e4a2e', 0, .62);
    for (const dx of [-34, -20, 22, 34]) c.fillRect(dx - 5, -16, 10, 17);
    elipse(c, 0, -34, 50, 25); c.beginPath(); c.roundRect(34, -66, 42, 28, 11); c.fill(); elipse(c, 40, -66, 6, 7);
    c.fillStyle = tom(P, '#8c6340', 0, .62); elipse(c, -4, -46, 36, 9);
    c.strokeStyle = tom(P, '#1c1410'); c.lineWidth = 2.5; c.beginPath(); c.moveTo(50, -56); c.lineTo(57, -56); c.stroke();
    c.restore();
  }
  const pantanal = {
    id: 'pantanal', nome: 'Pantanal', horizonte: .54, semente: 221, sons: [[70, 0]],
    camadas: [
      { vel: 4, periodo: 2800, topo: .4,
        desenhar(c, P, L) {
          const hy = L.A * .54, f = onda(222, this.periodo, [[3, 10], [11, 8], [23, 4]]);
          terreno(c, L.larg, L.A, hy - 26, f, tom(P, '#6f8f7c', .5));
          agua(c, P, L, hy + 8, '#a8cfd8', '#4d8c98');
        } },
      { vel: 20, periodo: 2600, topo: .4,
        desenhar(c, P, L) {                                    // ilhas de mato na água, com carnaúbas e o reflexo delas
          const hy = L.A * .54, r = rng(224), ilhas = [];
          for (let i = 0; i < 13; i++) ilhas.push({ x0: (i + r() * .6) * this.periodo / 13, d: r(), n: 1 + (r() * 4 | 0), sd: r() * 1e6 | 0 });
          ilhas.sort((a, b) => a.d - b.d);
          for (const il of ilhas) repetir(this.periodo, L.larg, il.x0, x => {
            const y = hy + 24 + il.d * il.d * 250, s = .5 + il.d * .75, nv = .32 - il.d * .24, rr = rng(il.sd);
            const mato = tom(P, '#58803e', nv), sombra = tom(P, '#33583a', nv), tr = tom(P, '#4c4032', nv);
            c.globalAlpha = .3; c.fillStyle = sombra; elipse(c, x, y + 14 * s, 150 * s, 18 * s); c.globalAlpha = 1;
            c.fillStyle = sombra; elipse(c, x, y, 150 * s, 13 * s);
            c.fillStyle = mato; elipse(c, x, y - 7 * s, 140 * s, 13 * s);
            for (let k = 0; k < il.n; k++) {
              const px = x + (rr() - .5) * 190 * s, h = (90 + rr() * 90) * s;
              c.save(); c.globalAlpha = .16; c.translate(0, 2 * y); c.scale(1, -1); carnauba(c, px, y - 8, h * .8, tr, sombra, s); c.restore();
              carnauba(c, px, y - 6 * s, h, tr, k % 2 ? sombra : mato, s);
            }
            if (rr() < .6) copa(c, x + 40 * s, y - 30 * s, 40 * s, sombra, il.sd);
          });
        } },
      { vel: 120, periodo: 2600, vivo: true,
        desenhar(c, P, L) {
          const A = L.A, per = this.periodo, t = L.t || 0;
          const f = x => A - 104 - 14 * Math.sin(TAU * 3 * x / per) - 6 * Math.sin(TAU * 17 * x / per) - monte(x, per, 1720, 230, 190);
          for (const [x0, w] of [[180, 74], [330, 50], [1180, 80], [1330, 56], [1990, 70]]) perto(this, L, x0, 120, x => {  // vitórias-régias
            const y = A - 176 + (x0 % 40);
            c.fillStyle = tom(P, '#2f6a3c', 0, .64); elipse(c, x, y + 5, w, w * .25); c.fillStyle = tom(P, '#6cab52', 0, .64); elipse(c, x, y, w * .93, w * .2);
            if (w > 72) { c.fillStyle = tom(P, '#f6c8dc', 0, .55); for (let i = -2; i <= 2; i++) elipse(c, x + i * 9, y - 14, 6, 15, i * .4); }
          });
          perto(this, L, 760, 260, x => tuiuiu(c, P, x, f(x) + 8, 2.7, t));
          for (const [x0, s] of [[1600, 1.5], [1740, 1.25], [1840, .8]]) perto(this, L, x0, 160, x => capivara(c, P, x, f(x) + 10, s));
          chao(c, this, L, f, tom(P, '#4c7434', 0, .66));
          c.strokeStyle = tom(P, '#7ea24c', 0, .66); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
          for (let i = 0; i < 65; i++) perto(this, L, i * 40, 30, x => { const y = f(x) + 12; c.moveTo(x, y); c.quadraticCurveTo(x + 4, y - 20, x + 10 + 4 * Math.sin(t * 1.3 + i), y - 28 - (i * 37 % 30)); });
          c.stroke();
        } },
    ],
    vivos(c, P, L, t) { reflexo(c, P, L, t, L.A * .55, L.A * .84); aves(c, P, L, t, 80, 36, .26, 7, tom(P, '#f4f0ec', .1, .5), 10); },
  };

  // ======================= ARAUCÁRIAS NA NEBLINA =======================
  function araucaria(c, x, y, h, cor, s = 1) {                 // a taça: galhos que sobem nas pontas
    c.strokeStyle = cor; c.fillStyle = cor; c.lineCap = 'round';
    c.lineWidth = 11 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
    for (let j = 0; j < 4; j++) {
      const by = y - h * (.7 + j * .1), R = (112 - j * 15) * s;
      c.lineWidth = 5 * s; c.beginPath();
      for (const k of [-1, -.55, .55, 1]) { c.moveTo(x, by); c.quadraticCurveTo(x + k * R * .6, by + 8 * s, x + k * R, by - 26 * s); }
      c.stroke();
      for (const k of [-1, -.55, .55, 1]) elipse(c, x + k * R, by - 32 * s, 25 * s, 12 * s);
    }
    elipse(c, x, y - h - 4 * s, 36 * s, 13 * s);
  }
  const araucarias = {
    id: 'araucarias', nome: 'Araucárias', horizonte: .6, semente: 231, sons: [[85, 0]],
    tinta: P => { const Q = Luz.tingir(P, { horiz: [206, 220, 224], meio: [168, 192, 204] }, .32 * (1 - P.noite * .85)); return Q; },
    camadas: [
      { vel: 3, periodo: 2800, topo: .3,
        desenhar(c, P, L) {
          const A = L.A;
          terreno(c, L.larg, A, A * .5, onda(232, this.periodo, [[2, 38], [5, 16]]), tom(P, '#8aa6b0', .66));
          faixaNevoa(c, P, L, A * .56, 60, .6);
          terreno(c, L.larg, A, A * .58, onda(233, this.periodo, [[3, 30], [7, 12]]), tom(P, '#6d8f92', .5));
          faixaNevoa(c, P, L, A * .65, 70, .7);
        } },
      { vel: 20, periodo: 2600, topo: .3,
        desenhar(c, P, L) {
          const A = L.A, per = this.periodo, r = rng(234);
          for (const [y0, n, h, s, nv, cor] of [[.64, 13, 150, .62, .5, '#466c62'], [.75, 9, 230, .95, .3, '#335a4a'], [.88, 6, 320, 1.3, .14, '#264a3a']]) {
            const f = onda(235 + n, per, [[2, 16], [5, 8]]), tinta = tom(P, cor, nv);
            for (let i = 0; i < n; i++) { const x0 = (i + r() * .7) * per / n, k = .75 + r() * .4; repetir(per, L.larg, x0, x => araucaria(c, x, A * y0 + f(x) + 8, h * k, tinta, s * k)); }
            terreno(c, L.larg, A, A * y0, f, tinta);
            faixaNevoa(c, P, L, A * (y0 + .06), 56, .55);
          }
        } },
      { vel: 130, periodo: 2600, vivo: true, sombras: [{ x: 1300, w: 60 }],
        desenhar(c, P, L) {
          const A = L.A, per = this.periodo, cor = tom(P, '#1d3428', 0, .55);
          const f = x => A - 110 - 12 * Math.sin(TAU * 4 * x / per) - 5 * Math.sin(TAU * 19 * x / per);
          perto(this, L, 1300, 520, x => araucaria(c, x, A, A * .86, cor, 3.1));
          chao(c, this, L, f, cor);
          for (const x0 of [240, 620, 1800, 2200]) perto(this, L, x0, 140, x => {   // hortênsias na beira
            const y = f(x);
            copa(c, x, y - 6, 78, tom(P, '#2c5238', 0, .6), x0);
            const r = rng(x0 + 3);
            for (let i = 0; i < 7; i++) { c.fillStyle = tom(P, i % 3 ? '#7c94dc' : '#b49ae0', 0, .6); c.beginPath(); c.arc(x + (r() - .5) * 150, y - 12 - r() * 48, 15 + r() * 8, 0, TAU); c.fill(); }
          });
        } },
    ],
    vivos(c, P, L, t) {                                        // a névoa anda, e um casal de gralhas-azuis passa
      const cor = mix(P.horiz, BRANCO, .3 * (1 - P.noite));
      for (let i = 0; i < 3; i++) {
        const w = 620, x = ciclo(i * 700 - t * (9 + i * 3), L.W + w * 2) - w, y = L.A * (.6 + i * .11);
        c.save(); c.translate(x, y); c.scale(1, .13); brilhoRadial(c, 0, 0, w, cor, .5); c.restore();
      }
      aves(c, P, L, t, 85, 26, .34, 2, tom(P, '#2a58b8', .05), 15);
    },
  };

  // ======================= CEREJEIRAS =======================
  function pagode(c, P, x, y, s, nv) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const telha = tom(P, '#3c4256', nv), parede = tom(P, '#c4503c', nv), luz = acesa(P);
    for (let i = 0; i < 4; i++) {
      const by = -i * 58, w = 62 - i * 9;
      c.fillStyle = parede; c.fillRect(-w * .62, by - 40, w * 1.24, 41);
      c.fillStyle = luz; for (const k of [-.32, 0, .32]) c.fillRect(w * k - 5, by - 32, 10, 18);
      c.fillStyle = telha; c.beginPath(); c.moveTo(-w * 1.25, by - 44); c.quadraticCurveTo(-w * .6, by - 44, -w * .45, by - 62); c.lineTo(w * .45, by - 62); c.quadraticCurveTo(w * .6, by - 44, w * 1.25, by - 44); c.quadraticCurveTo(0, by - 34, -w * 1.25, by - 44); c.fill();
    }
    c.fillRect(-2.5, -290, 5, 60); c.restore();
  }
  const cerejeiras = {
    id: 'cerejeiras', nome: 'Cerejeiras', horizonte: .6, semente: 241,
    ceu(c, P, L) {                                             // a montanha fica parada no céu, de tão longe
      const x = L.W * .5, y = L.A * .63, w = 520, h = L.A * .27;
      const lado = k => { c.bezierCurveTo(x + k * w * .55, y - h * .28, x + k * w * .26, y - h * .7, x + k * 62, y - h); };
      c.fillStyle = tom(P, '#7288b4', .42); c.beginPath(); c.moveTo(x - w, y); lado(-1); c.lineTo(x + 62, y - h);
      c.bezierCurveTo(x + w * .26, y - h * .7, x + w * .55, y - h * .28, x + w, y); c.fill();
      c.save(); c.clip();
      c.fillStyle = tom(P, '#ffffff', .16, .5); c.beginPath(); c.moveTo(x - 260, y - h * 1.1); c.lineTo(x + 260, y - h * 1.1);
      [[190, .56], [130, .68], [84, .52], [30, .66], [-20, .5], [-76, .66], [-120, .54], [-190, .62]].forEach(([dx, k]) => c.lineTo(x + dx, y - h * k)); c.fill(); c.restore();
    },
    camadas: [
      { vel: 4, periodo: 2600, topo: .45,
        desenhar(c, P, L) {
          const A = L.A;
          terreno(c, L.larg, A, A * .585, onda(242, this.periodo, [[3, 14], [8, 7]]), tom(P, '#7f9aa0', .45));
          agua(c, P, L, A * .62, '#a9cbe0', '#5b8fb4');
        } },
      { vel: 20, periodo: 2600, topo: .4,
        desenhar(c, P, L) {                                    // a outra margem: cerejeiras, casinhas e o pagode
          const A = L.A, per = this.periodo, hy = A * .74, f = onda(243, per, [[2, 14], [5, 7]]), r = rng(244);
          const rosas = ['#f4b6cc', '#f8d0de', '#e898b8'];
          terreno(c, L.larg, A, hy, f, tom(P, '#7fa460', .18));
          repetir(per, L.larg, 1500, x => pagode(c, P, x, hy + f(x) + 6, 1.05, .14));
          for (const x0 of [420, 2150]) repetir(per, L.larg, x0, x => {
            const y = hy + f(x) + 8;
            c.fillStyle = tom(P, '#e8dcc4', .12); c.fillRect(x - 60, y - 54, 120, 54); c.fillStyle = acesa(P); c.fillRect(x - 38, y - 38, 26, 24); c.fillRect(x + 12, y - 38, 26, 24);
            c.fillStyle = tom(P, '#4a4c5c', .12); poli(c, [[x - 86, y - 48], [x - 40, y - 90], [x + 40, y - 90], [x + 86, y - 48]]);
          });
          for (let i = 0; i < 17; i++) {
            const x0 = (i + r() * .7) * per / 17, dy = 20 + r() * 150, s = 44 + dy * .16, sd = r() * 1e6 | 0;
            if (Math.abs(x0 - 1500) < 130 && dy < 90) continue;
            repetir(per, L.larg, x0, x => {
              const y = hy + f(x) + dy; c.strokeStyle = tom(P, '#5a4038', .12); c.lineWidth = s * .16; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y - s * 1.3); c.stroke();
              copa(c, x, y - s * 1.5, s * 1.15, tom(P, rosas[2], .12, .66), sd); copa(c, x - 4, y - s * 1.72, s, tom(P, rosas[i % 2], .1, .62), sd + 1);
            });
          }
        } },
      { vel: 125, periodo: 2600, vivo: true, sombras: [{ x: 500, w: 170 }, { x: 1900, w: 170 }],
        desenhar(c, P, L) {
          const A = L.A, per = this.periodo, tr = tom(P, '#3a2826', 0, .55);
          const f = x => A - 104 - 9 * Math.sin(TAU * 5 * x / per);
          chao(c, this, L, f, tom(P, '#5c8444', 0, .64));
          for (const x0 of this.sombras.map(s => s.x)) perto(this, L, x0, 560, x => {
            c.strokeStyle = tr; c.lineCap = 'round'; c.lineWidth = 46; c.beginPath(); c.moveTo(x, A - 60); c.quadraticCurveTo(x + 44, A * .6, x - 6, A * .3); c.stroke(); c.lineWidth = 42; c.beginPath(); c.moveTo(x - 6, A * .3); c.lineTo(x, A * .1); c.stroke();
            c.lineWidth = 20; c.beginPath(); c.moveTo(x + 16, A * .52); c.quadraticCurveTo(x + 110, A * .34, x + 230, A * .2); c.moveTo(x, A * .4); c.quadraticCurveTo(x - 120, A * .24, x - 230, A * .17); c.stroke();
            copa(c, x - 150, A * .13, 200, tom(P, '#dc8cae', 0, .62), x0); copa(c, x + 170, A * .12, 200, tom(P, '#e8a0be', 0, .62), x0 + 1); copa(c, x, A * .07, 210, tom(P, '#f8cadb', 0, .6), x0 + 2);
          });
          perto(this, L, 1200, 260, x0 => {                      // lanterna de pedra
            c.save(); c.translate(x0, f(x0) + 6); c.scale(1.7, 1.7); const x = 0, y = 0, pedra = tom(P, '#8c8c90', 0, .62);
            c.fillStyle = pedra; c.fillRect(x - 30, y - 14, 60, 16); c.fillRect(x - 11, y - 92, 22, 80); c.fillRect(x - 32, y - 104, 64, 14); c.fillRect(x - 24, y - 150, 48, 48);
            poli(c, [[x - 52, y - 146], [x - 14, y - 182], [x + 14, y - 182], [x + 52, y - 146]]);
            c.fillStyle = acesa(P); c.fillRect(x - 13, y - 140, 26, 28);
            if (P.noite > .3) brilhoRadial(c, x, y - 126, 130, [255, 196, 120], .4 * P.noite);
            c.restore();
          });
        } },
    ],
    vivos(c, P, L, t) { reflexo(c, P, L, t, L.A * .625, L.A * .72); petalas(c, P, L, t, ['#f8cadb', '#fbe2ea', '#eea6c2'], 34, 249, 80, 34); },
  };

  // ======================= BALÕES =======================
  function balao(c, P, x, y, s, a, b, nv, fogo) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (P.noite > .3) brilhoRadial(c, 0, 0, 130, [255, 180, 100], (.32 + .25 * fogo) * P.noite);
    const corpo = () => { c.beginPath(); c.moveTo(-14, 76); c.bezierCurveTo(-30, 40, -62, 26, -62, -14); c.bezierCurveTo(-62, -84, 62, -84, 62, -14); c.bezierCurveTo(62, 26, 30, 40, 14, 76); c.closePath(); };
    const k = .72 - .5 * (P.noite > .3 ? .6 + .4 * fogo : 0);   // aceso por dentro à noite
    c.fillStyle = tom(P, a, nv, k); corpo(); c.fill();
    c.fillStyle = tom(P, b, nv, k);
    c.beginPath(); c.moveTo(-6, 76); c.bezierCurveTo(-34, 20, -34, -50, 0, -66); c.bezierCurveTo(34, -50, 34, 20, 6, 76); c.closePath(); c.fill();
    c.fillStyle = tom(P, a, nv, k); c.beginPath(); c.moveTo(-2, 76); c.bezierCurveTo(-14, 20, -14, -50, 0, -66); c.bezierCurveTo(14, -50, 14, 20, 2, 76); c.closePath(); c.fill();
    c.strokeStyle = tom(P, '#4a3a30', nv); c.lineWidth = 2; c.beginPath(); c.moveTo(-12, 76); c.lineTo(-9, 98); c.moveTo(12, 76); c.lineTo(9, 98); c.stroke();
    c.fillStyle = tom(P, '#7c5434', nv); c.fillRect(-11, 97, 22, 16);
    if (fogo > .1) { c.fillStyle = css([255, 190, 90], fogo); elipse(c, 0, 82, 4, 10); }
    c.restore();
  }
  function chamine(c, P, x, y, w, h, nv, luz) {                // cones de pedra gastos pelo vento, com um chapeuzinho escuro
    const g = c.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(.1, tom(P, '#f4d8b0', nv, .72, .12)); g.addColorStop(.9, tom(P, '#bd8a66', nv, .72, .1));
    const lado = () => { c.beginPath(); c.moveTo(x - w * 1.25, y); c.bezierCurveTo(x - w * .7, y - h * .22, x - w * .62, y - h * .5, x - w * .34, y - h * .74); c.bezierCurveTo(x - w * .2, y - h * .86, x - w * .2, y - h * .9, x - w * .17, y - h);
      c.lineTo(x + w * .17, y - h); c.bezierCurveTo(x + w * .16, y - h * .88, x + w * .3, y - h * .84, x + w * .4, y - h * .7); c.bezierCurveTo(x + w * .66, y - h * .46, x + w * .74, y - h * .2, x + w * 1.25, y); c.closePath(); };
    c.fillStyle = g; lado(); c.fill();
    c.save(); lado(); c.clip(); c.fillStyle = tom(P, '#c89470', nv, .72, .1); c.globalAlpha = .35;   // camadas da rocha
    for (const [k, e] of [[.2, .05], [.4, .03], [.6, .04]]) { c.beginPath(); c.moveTo(x - w * 1.3, y - h * k); c.quadraticCurveTo(x, y - h * (k + .06), x + w * 1.3, y - h * (k - .02)); c.lineTo(x + w * 1.3, y - h * (k - .02 - e)); c.quadraticCurveTo(x, y - h * (k + .06 - e), x - w * 1.3, y - h * (k - e)); c.fill(); }
    c.restore();
    c.fillStyle = tom(P, '#86604c', nv); c.beginPath(); c.moveTo(x - w * .36, y - h * .98); c.bezierCurveTo(x - w * .4, y - h * 1.06, x - w * .1, y - h * 1.17, x + w * .05, y - h * 1.17); c.bezierCurveTo(x + w * .24, y - h * 1.13, x + w * .42, y - h * 1.03, x + w * .34, y - h * .97); c.closePath(); c.fill();
    if (luz) { c.fillStyle = acesa(P); for (const [a, b] of [[-.1, .5], [.16, .34]]) { c.beginPath(); c.roundRect(x + w * a, y - h * b, w * .15, h * .075, w * .07); c.fill(); } }
  }
  const baloes = {
    id: 'baloes', nome: 'Balões', horizonte: .62, semente: 251,
    camadas: [
      { vel: 3, periodo: 2800, topo: .4,
        desenhar(c, P, L) {
          const A = L.A;
          terreno(c, L.larg, A, A * .58, onda(252, this.periodo, [[2, 26], [3, 14], [9, 6]]), tom(P, '#c0a0a4', .55));
          terreno(c, L.larg, A, A * .63, onda(253, this.periodo, [[3, 16], [8, 8]]), tom(P, '#d6ab8c', .4));
        } },
      { vel: 18, periodo: 2600, topo: .4,
        desenhar(c, P, L) {
          const A = L.A, per = this.periodo, r = rng(254), itens = [];
          const f = onda(255, per, [[2, 18], [5, 8]]);
          terreno(c, L.larg, A, A * .68, f, tom(P, '#deb48c', .28, .72, .1));
          for (let i = 0; i < 26; i++) itens.push({ x0: r() * per, d: r(), w: 26 + r() * 22, h: 80 + r() * 110 });
          itens.sort((a, b) => a.d - b.d);
          for (const it of itens) repetir(per, L.larg, it.x0, x => { const s = .6 + it.d * .8, y = A * .69 + f(x) + it.d * 190; chamine(c, P, x, y, it.w * s, it.h * s, .26 - it.d * .18, it.w > 32); });
          terreno(c, L.larg, A, A * .84, x => f(x) * .6, tom(P, '#cc9a6c', .08, .72, .1));
          const verde = tom(P, '#7c8a50', .08);
          for (let i = 0; i < 24; i++) { const x0 = r() * per, dy = 20 + r() * 110, s = 14 + r() * 16; repetir(per, L.larg, x0, x => { c.fillStyle = verde; elipse(c, x, A * .84 + f(x) * .6 + dy, s * 1.5, s); }); }
        } },
      { vel: 125, periodo: 2400, vivo: true, sombras: [{ x: 700, w: 130 }],
        desenhar(c, P, L) {
          const A = L.A, per = this.periodo;
          perto(this, L, 700, 260, x => chamine(c, P, x, A - 60, 190, A * .36, 0, true));
          perto(this, L, 960, 190, x => chamine(c, P, x, A - 60, 130, A * .25, 0, true));
          perto(this, L, 1900, 210, x => chamine(c, P, x, A - 60, 150, A * .29, 0, true));
          const f = x => A - 100 - 16 * Math.sin(TAU * 3 * x / per) - 6 * Math.sin(TAU * 11 * x / per);
          chao(c, this, L, f, tom(P, '#a8714a', 0, .66, .1));
          c.fillStyle = tom(P, '#6f7c44', 0, .64);
          for (const x0 of [180, 420, 1240, 1520, 2180]) perto(this, L, x0, 90, x => { elipse(c, x, f(x) - 4, 56, 30); elipse(c, x + 38, f(x) + 2, 40, 22); });
        } },
    ],
    vivos(c, P, L, t) {
      const cores = [['#d8483c', '#f6d890'], ['#3c78c0', '#f4f0e4'], ['#e89a2c', '#a8386c'], ['#4c9c7c', '#f4e2a4'], ['#8a5cb4', '#f2b8c4'], ['#e06a4a', '#fbeedc'], ['#2c8ca4', '#f2c04c']];
      const r = rng(257);
      for (let i = 0; i < 7; i++) {
        const s = .42 + i * .13 + r() * .08, W = L.W + 300, x = ciclo(r() * W * .4 + i * W * .39 - t * (3 + s * 6), W) - 150;
        const y = L.A * (.13 + ((i * 3) % 7) * .058) + 14 * Math.sin(t * .16 + i * 2), p = ciclo(t + i * 5.3, 17);
        balao(c, P, x, y, s, cores[i][0], cores[i][1], .34 - s * .24, p < 2.4 ? Math.sin(Math.PI * p / 2.4) : 0);
      }
    },
  };

  // ======================= CIDADE HISTÓRICA (Minas) =======================
  function casarao(c, P, x, y, w, h, cor, nv, sd) {            // paredes brancas, molduras coloridas, telha de barro
    const r = rng(sd), n = Math.max(1, Math.round(w / 46)), andares = h > 90 ? 2 : 1, moldura = tom(P, cor, nv), luz = acesa(P), escura = tom(P, '#39424e', nv);
    c.fillStyle = tom(P, '#f4ece0', nv, .7, .1); c.fillRect(x, y - h, w, h + 4);
    c.fillStyle = moldura; c.fillRect(x, y - 9, w, 13); c.fillRect(x, y - h, 5, h); c.fillRect(x + w - 5, y - h, 5, h);
    for (let a = 0; a < andares; a++) for (let i = 0; i < n; i++) {
      const jw = 17, jh = h / andares * .5, jx = x + (i + .5) * w / n - jw / 2, porta = a === 0 && i === (sd % n), jy = y - (a + 1) * h / andares + h / andares * .26, hh = porta ? y - jy : jh;
      c.fillStyle = moldura; c.beginPath(); c.moveTo(jx - 4, jy + hh); c.lineTo(jx - 4, jy); c.quadraticCurveTo(jx + jw / 2, jy - 11, jx + jw + 4, jy); c.lineTo(jx + jw + 4, jy + hh); c.fill();
      c.fillStyle = !porta && r() < .6 ? luz : escura; c.fillRect(jx, jy + 2, jw, hh - 4);
    }
    c.fillStyle = tom(P, '#b8623c', nv, .7, .1); poli(c, [[x - 9, y - h + 2], [x + 14, y - h - 27], [x + w - 14, y - h - 27], [x + w + 9, y - h + 2]]);
    c.fillStyle = tom(P, '#8c4630', nv); c.fillRect(x - 9, y - h, w + 18, 4);
  }
  function igreja(c, P, x, y, s, nv) {                         // duas torres, frontão curvo
    c.save(); c.translate(x, y); c.scale(s, s);
    const br = tom(P, '#f8f2e6', nv, .66, .1), pedra = tom(P, '#c09a5c', nv), telha = tom(P, '#7c4a3a', nv);
    if (P.noite > .3) brilhoRadial(c, 0, -70, 190, [255, 214, 150], .24 * P.noite);
    for (const k of [-1, 1]) {
      c.fillStyle = br; c.fillRect(k * 62 - 21, -168, 42, 170); c.fillStyle = pedra; c.fillRect(k * 62 - 24, -172, 48, 7); c.fillRect(k * 62 - 21, -108, 42, 5);
      c.fillStyle = telha; c.beginPath(); c.moveTo(k * 62 - 22, -172); c.quadraticCurveTo(k * 62 - 18, -204, k * 62, -218); c.quadraticCurveTo(k * 62 + 18, -204, k * 62 + 22, -172); c.fill();
      c.fillStyle = acesa(P); c.beginPath(); c.arc(k * 62, -140, 9, Math.PI, 0); c.lineTo(k * 62 + 9, -118); c.lineTo(k * 62 - 9, -118); c.fill();
    }
    c.fillStyle = br; c.beginPath(); c.moveTo(-42, 2); c.lineTo(-42, -112); c.bezierCurveTo(-24, -114, -20, -146, 0, -150); c.bezierCurveTo(20, -146, 24, -114, 42, -112); c.lineTo(42, 2); c.fill();
    c.fillStyle = pedra; c.fillRect(-42, -108, 84, 5); c.fillRect(-2, -172, 4, 24); c.fillRect(-8, -166, 16, 4);
    c.fillStyle = tom(P, '#2f6a4c', nv); c.beginPath(); c.arc(0, -44, 14, Math.PI, 0); c.lineTo(14, 2); c.lineTo(-14, 2); c.fill();
    c.fillStyle = acesa(P); c.beginPath(); c.arc(0, -88, 9, 0, TAU); c.fill(); c.fillRect(-32, -72, 11, 20); c.fillRect(21, -72, 11, 20);
    c.restore();
  }
  const ladeiras = {
    id: 'ladeiras', nome: 'Ladeiras de Minas', horizonte: .56, semente: 261, sons: [[90, 0]],
    camadas: [
      { vel: 3, periodo: 2800, topo: .3,
        desenhar(c, P, L) {
          const A = L.A;
          terreno(c, L.larg, A, A * .47, onda(262, this.periodo, [[2, 40], [5, 18], [9, 6]]), tom(P, '#7c94ac', .55));
          repetir(this.periodo, L.larg, 1700, x => poli(c, [[x - 80, A * .5], [x - 26, A * .4], [x - 4, A * .41], [x + 14, A * .36], [x + 34, A * .41], [x + 110, A * .5]]));
          terreno(c, L.larg, A, A * .55, onda(263, this.periodo, [[3, 26], [7, 10]]), tom(P, '#64886c', .36));
        } },
      { vel: 18, periodo: 2720, topo: .35,
        desenhar(c, P, L) {                                    // morros de casario, com as igrejas no alto
          const A = L.A, per = this.periodo, r = rng(264), cores = ['#3c6ca8', '#b8483c', '#3c7c5c', '#c89438', '#7c5490'];
          [[.66, 46, .3, .62], [.77, 34, .16, .84], [.9, 20, .07, 1.05]].forEach(([y0, amp, nv, s], j) => {
            const f = onda(265 + j, per, [[2, amp], [3, amp * .5]]);
            terreno(c, L.larg, A, A * y0, f, tom(P, ['#6f9460', '#5c8450', '#4c7444'][j], nv));
            const ig = [800, 2050][j];
            for (let x0 = 0; x0 < per - 150 * s;) {
              const w = (80 + r() * 90) * s, h = (62 + r() * 62) * s, sd = r() * 1e6 | 0, cor = cores[r() * 5 | 0], xx = x0;
              if (ig === undefined || Math.abs(xx + w / 2 - ig) > 150 * s + w / 2) {
                if (r() < .78) repetir(per, L.larg, xx, x => casarao(c, P, x, A * y0 + f(x + w / 2) + 26 * s, w, h, cor, nv, sd));
                else repetir(per, L.larg, xx, x => copa(c, x + w / 2, A * y0 + f(x + w / 2) - 10 * s, 50 * s, tom(P, '#3f6a3c', nv), sd));
              }
              x0 += w + 12 * s;
            }
            if (ig !== undefined) repetir(per, L.larg, ig, x => igreja(c, P, x, A * y0 + f(x) + 14, s * 1.25, nv));
          });
        } },
      { vel: 120, periodo: 2400, vivo: true, sombras: [{ x: 600, w: 26 }, { x: 1800, w: 26 }],
        desenhar(c, P, L) {                                    // muro de pedra, primaveras e lampiões
          const A = L.A, pedra = tom(P, '#8c7e70', 0, .64, .08), junta = tom(P, '#5c5148', 0, .64), ferro = tom(P, '#22242a', 0, .5);
          const f = () => A - 128;
          chao(c, this, L, f, pedra);
          c.strokeStyle = junta; c.lineWidth = 4; c.beginPath();
          const v = vista(this, L); for (const y of [A - 92, A - 54]) { c.moveTo(v - 20, y); c.lineTo(v + L.W + 20, y); }
          for (let i = 0; i < 24; i++) perto(this, L, i * 100, 40, x => { c.moveTo(x, A - 126); c.lineTo(x + 3, A - 92); c.moveTo(x + 52, A - 92); c.lineTo(x + 49, A - 54); c.moveTo(x + 14, A - 54); c.lineTo(x + 14, A); });
          c.stroke();
          c.fillStyle = tom(P, '#a89a8a', 0, .64, .08); c.fillRect(v - 20, A - 140, L.W + 40, 16);
          for (const s of this.sombras) perto(this, L, s.x, 190, x => {
            const y = A - 138; c.fillStyle = ferro; c.fillRect(x - 6, y - 290, 12, 290); c.fillRect(x - 15, y - 16, 30, 16);
            if (P.noite > .25) brilhoRadial(c, x, y - 326, 180, [255, 200, 120], .5 * P.noite);
            c.fillStyle = P.noite > .25 ? css([255, 222, 160]) : tom(P, '#c8d0cc'); poli(c, [[x - 16, y - 294], [x - 25, y - 348], [x + 25, y - 348], [x + 16, y - 294]]);
            c.fillStyle = ferro; poli(c, [[x - 32, y - 346], [x, y - 378], [x + 32, y - 346]]); c.fillRect(x - 18, y - 296, 36, 7);
          });
          for (const x0 of [1080, 2230]) perto(this, L, x0, 260, x => {   // primavera caindo do muro
            copa(c, x, A - 150, 130, tom(P, '#3c6434', 0, .62), x0); copa(c, x + 8, A - 160, 116, tom(P, '#c43c80', 0, .62), x0 + 1); copa(c, x - 20, A - 172, 72, tom(P, '#e868a4', 0, .6), x0 + 2);
          });
        } },
    ],
    vivos(c, P, L, t) { aves(c, P, L, t, 90, 30, .22, 6, tom(P, '#4a5060', .2), 9); },
  };

  // ======================= GELO =======================
  function iceberg(c, P, x, y, s, sd, nv) {                    // blocos largos de topo quase plano, rachados
    const r = rng(sd), w = (240 + r() * 200) * s, h = (56 + r() * 60) * s, m = .3 + r() * .4, dg = (.55 + r() * .3) * h;
    const X = k => x - w / 2 + w * k;
    const topo = [[X(0), y], [X(.03), y - h * .8], [X(.1), y - h], [X(m), y - h * (.9 + r() * .2)], [X(m + .03), y - dg], [X(.88), y - dg * .92], [X(.96), y - dg * .7], [X(1), y]];
    c.globalAlpha = .22; c.fillStyle = tom(P, '#d4f2fa', nv); poli(c, topo.map(([a, b]) => [a, y + (y - b) * .5])); c.globalAlpha = 1;
    c.fillStyle = luar(P, '#b4dcec', nv); poli(c, topo);
    c.fillStyle = luar(P, '#f6fcff', nv);                      // neve em cima, com a borda irregular
    poli(c, [topo[1], topo[2], topo[3], [X(m - .02), y - h * .66], [X(m * .7), y - h * .74], [X(m * .4), y - h * .58], [X(.05), y - h * .66]]);
    poli(c, [topo[4], topo[5], topo[6], [X(.9), y - dg * .62], [X((m + .9) / 2), y - dg * .7], [X(m + .05), y - dg * .6]]);
    c.fillStyle = luar(P, '#86c0dc', nv); for (const k of [m * .35, m * .75, (m + 1) / 2]) poli(c, [[X(k), y - h * .45], [X(k + .02), y - h * .42], [X(k + .012), y], [X(k - .01), y]]);
    c.fillStyle = tom(P, '#4cb4d0', nv, .6); c.fillRect(X(0), y - 4 * s, w, 6 * s);
  }
  function pinguim(c, P, x, y, s, t, i) {
    const p = ciclo(t + i * 7.7, 21), bal = p < 5 ? Math.sin(p * TAU * .8) * .09 * Math.sin(Math.PI * p / 5) : 0;
    c.save(); c.translate(x, y); c.rotate(bal); c.scale(s, s);
    c.fillStyle = tom(P, '#e89a30', 0, .6); elipse(c, -9, 0, 10, 4); elipse(c, 9, 0, 10, 4);
    c.fillStyle = tom(P, '#23283a', 0, .5); elipse(c, 0, -38, 25, 39); c.beginPath(); c.arc(0, -78, 17, 0, TAU); c.fill();
    elipse(c, -24, -38, 6, 24, .25); elipse(c, 24, -38, 6, 24, -.25);
    c.fillStyle = tom(P, '#fafafa', 0, .55); elipse(c, 2, -33, 18, 31); elipse(c, 5, -76, 10, 9);
    c.fillStyle = tom(P, '#f0b040', 0, .55); elipse(c, 3, -58, 11, 5); poli(c, [[11, -81], [27, -75], [11, -71]]);
    c.fillStyle = '#12141c'; c.beginPath(); c.arc(7, -80, 2.4, 0, TAU); c.fill();
    c.restore();
  }
  const gelo = {
    id: 'gelo', nome: 'Gelo', horizonte: .56, semente: 271, sons: [[64, 0]],
    camadas: [
      { vel: 3, periodo: 2800, topo: .3,
        desenhar(c, P, L) {
          const A = L.A, hy = A * .56, r = rng(272), pts = [], neve = [];
          for (let x = 0; x < this.periodo; x += 140) { const h = 50 + r() * 150; pts.push([x, hy - h * .45], [x + 70, hy - h]); neve.push([x + 70, hy - h, h]); }
          serra(c, pts, this.periodo, L.larg, A, luar(P, '#e6f2f8', .36));
          c.fillStyle = luar(P, '#98b8d0', .36);
          for (const [x0, y, h] of neve) repetir(this.periodo, L.larg, x0, x => poli(c, [[x, y], [x + 62, hy - h * .3], [x + 34, hy], [x + 6, y + h * .55]]));
          agua(c, P, L, hy, '#7cc0d8', '#1f6488');
        } },
      { vel: 17, periodo: 2720, topo: .35,
        desenhar(c, P, L) {
          const A = L.A, hy = A * .56, r = rng(273), l = [];
          for (let i = 0; i < 9; i++) l.push([(i + r() * .5) * this.periodo / 9, r(), r() * 1e6 | 0]);
          l.sort((a, b) => a[1] - b[1]);
          for (const [x0, d, sd] of l) repetir(this.periodo, L.larg, x0, x => iceberg(c, P, x, hy + 24 + d * d * 210, .5 + d * .8, sd, .28 - d * .2));
          c.fillStyle = luar(P, '#e8f6fa', .1);
          for (let i = 0; i < 34; i++) { const x0 = r() * this.periodo, d = r(), w = 14 + d * 46; repetir(this.periodo, L.larg, x0, x => elipse(c, x, hy + 30 + d * 280, w, w * .17)); }
        } },
      { vel: 115, periodo: 2600, vivo: true,
        desenhar(c, P, L) {
          const A = L.A, per = this.periodo, t = L.t || 0;
          const f = x => A - 112 - 22 * Math.sin(TAU * 2 * x / per) - 8 * Math.sin(TAU * 7 * x / per) - monte(x, per, 520, 210, 130) - monte(x, per, 2090, 260, 150);
          chao(c, this, L, x => f(x) - 8, luar(P, '#a0cfe6', 0)); chao(c, this, L, x => f(x) + 10, luar(P, '#f2f9fc', 0));
          [[420, 1.7], [540, 1.55], [630, 1], [1500, 1.65], [1960, 1.6], [2070, 1.7], [2190, 1.5], [2270, .95]].forEach(([x0, s], i) => perto(this, L, x0, 80, x => pinguim(c, P, x, f(x) + 26, s, t, i)));
        } },
    ],
    vivos(c, P, L, t) {
      reflexo(c, P, L, t, L.A * .565, L.A * .8);
      const p = ciclo(t, 64) / 9;                               // a baleia mostra as costas, sopra e mergulha a cauda
      if (p < 1) {
        const x = L.W * (.72 - .22 * p), y = L.A * .72, cor = tom(P, '#2c4458', .08);
        c.save(); c.beginPath(); c.rect(0, 0, L.W, y); c.clip(); c.fillStyle = cor;
        if (p < .65) { const s = Math.sin(Math.PI * p / .65); elipse(c, x, y + 34 - 30 * s, 120, 34); poli(c, [[x + 50, y + 8 - 30 * s], [x + 84, y - 14 - 30 * s], [x + 88, y + 20 - 30 * s]]); }
        else { const s = Math.sin(Math.PI * (p - .65) / .35), y1 = y + 80 - 80 * s; c.beginPath(); c.moveTo(x + 70, y1 + 60); c.quadraticCurveTo(x + 76, y1, x + 76, y1 - 24); c.quadraticCurveTo(x + 40, y1 - 62, x + 14, y1 - 48); c.quadraticCurveTo(x + 44, y1 - 34, x + 62, y1 - 4); c.lineTo(x + 94, y1 - 4); c.quadraticCurveTo(x + 112, y1 - 34, x + 142, y1 - 48); c.quadraticCurveTo(x + 116, y1 - 62, x + 80, y1 - 24); c.lineTo(x + 92, y1 + 60); c.fill(); }
        c.restore();
        if (p > .15 && p < .5) { const a = Math.sin(Math.PI * (p - .15) / .35); for (let i = 0; i < 9; i++) { c.fillStyle = css(mix(P.luz, BRANCO, .6), .35 * a); c.beginPath(); c.arc(x - 70 + (i % 3 - 1) * (4 + i * 3), y - 30 - i * 11 * a, 7 + i * 1.5, 0, TAU); c.fill(); } }
      }
    },
  };

  // ======================= OUTONO NO LAGO =======================
  const outono = {
    id: 'outono', nome: 'Outono', horizonte: .54, semente: 281, sons: [[58, 0]],
    camadas: [
      { vel: 3, periodo: 2800, topo: .25,
        desenhar(c, P, L) {
          const A = L.A, hy = A * .56, per = this.periodo, r = rng(282);
          terreno(c, L.larg, A, A * .43, onda(283, per, [[2, 46], [5, 18]]), tom(P, '#8c98b8', .55));
          const f = onda(284, per, [[3, 26], [7, 9]]); terreno(c, L.larg, A, A * .5, f, tom(P, '#b0785c', .42));
          agua(c, P, L, hy, '#a8bccc', '#4c6c84');
        } },
      { vel: 18, periodo: 2720, topo: .35,
        desenhar(c, P, L) {                                    // o bosque da outra margem e o reflexo dele
          const A = L.A, hy = A * .62, per = this.periodo, r = rng(285), cores = ['#d8622c', '#e8a030', '#b83c2c', '#e0c048', '#8c8c3c', '#c84c30'];
          const arv = Array.from({ length: 44 }, (_, i) => [(i + r()) * per / 44, 34 + r() * 30, cores[r() * 6 | 0], r() * 1e6 | 0, r() < .2]);
          const bosque = nv => {
            for (const [x0, s, cor, sd, pinho] of arv) repetir(per, L.larg, x0, x => {
              if (pinho) { c.fillStyle = tom(P, '#3c5c48', nv); for (let k = 0; k < 4; k++) poli(c, [[x - 32 + k * 6, hy - 14 - k * 34], [x, hy - 84 - k * 34], [x + 32 - k * 6, hy - 14 - k * 34]]); }
              else { c.fillStyle = tom(P, '#4c382c', nv); c.fillRect(x - 3, hy - s * 1.4, 6, s * 1.4); copa(c, x, hy - s * 1.3, s, tom(P, cor, nv, .72, .1), sd); }
            });
          };
          c.save(); c.beginPath(); c.rect(-10, hy, L.larg + 20, 260); c.clip(); c.translate(0, hy * 2); c.scale(1, -1); c.globalAlpha = .42; bosque(.3); c.restore();
          c.fillStyle = tom(P, '#8c6c44', .18); c.fillRect(-10, hy - 7, L.larg + 20, 11);
          bosque(.16);
          repetir(per, L.larg, 1250, x => {                     // cabana com fumaça e píer
            c.fillStyle = tom(P, '#7c4c34', .08); c.fillRect(x - 62, hy - 62, 124, 66); c.fillStyle = tom(P, '#3c3438', .08); poli(c, [[x - 82, hy - 56], [x, hy - 122], [x + 82, hy - 56]]); c.fillRect(x + 32, hy - 122, 16, 40);
            c.fillStyle = acesa(P); c.fillRect(x - 42, hy - 42, 26, 24); c.fillRect(x + 16, hy - 42, 26, 24);
            if (P.noite > .3) { brilhoRadial(c, x, hy - 30, 130, [255, 190, 110], .36 * P.noite); c.fillStyle = css([255, 200, 120], .2 * P.noite); c.fillRect(x - 42, hy + 8, 26, 90); c.fillRect(x + 16, hy + 8, 26, 90); }
            c.fillStyle = tom(P, '#5c4434', .06); c.fillRect(x - 160, hy + 10, 130, 7); for (let k = 0; k < 4; k++) c.fillRect(x - 156 + k * 38, hy + 10, 5, 22);
            for (let k = 0; k < 6; k++) { c.fillStyle = css(mix(P.horiz, BRANCO, .4 * (1 - P.noite)), .3 - k * .04); c.beginPath(); c.arc(x + 42 + k * 9 + 5 * Math.sin(k * 2), hy - 136 - k * 22, 9 + k * 4, 0, TAU); c.fill(); }
          });
        } },
      { vel: 125, periodo: 2600, vivo: true, sombras: [{ x: 480, w: 150 }, { x: 1720, w: 150 }],
        desenhar(c, P, L) {
          const A = L.A, per = this.periodo, tr = tom(P, '#2e211c', 0, .55);
          const f = x => A - 100 - 12 * Math.sin(TAU * 3 * x / per) - 5 * Math.sin(TAU * 13 * x / per);
          chao(c, this, L, f, tom(P, '#94562c', 0, .64, .08));
          for (let i = 0; i < 52; i++) perto(this, L, i * 50, 20, x => { c.fillStyle = tom(P, ['#d87830', '#e8b040', '#b8402c'][i % 3], 0, .64); elipse(c, x, f(x) + 14 + (i * 41 % 62), 13, 5, (i % 5 - 2) * .3); });
          [['#a83824', '#d85c2c', '#f08c3c'], ['#b87c1c', '#e0a02c', '#f4cc54']].forEach((k, i) => { const x0 = this.sombras[i].x; perto(this, L, x0, 540, x => {
            c.strokeStyle = tr; c.lineCap = 'round'; c.lineWidth = 48; c.beginPath(); c.moveTo(x, A - 60); c.quadraticCurveTo(x - 24, A * .6, x + 8, A * .28); c.stroke(); c.lineWidth = 45; c.beginPath(); c.moveTo(x + 8, A * .28); c.lineTo(x + 4, A * .1); c.stroke();
            c.lineWidth = 18; c.beginPath(); c.moveTo(x - 8, A * .5); c.quadraticCurveTo(x - 90, A * .32, x - 200, A * .22); c.moveTo(x + 4, A * .4); c.quadraticCurveTo(x + 90, A * .26, x + 200, A * .16); c.stroke();
            copa(c, x - 130, A * .15, 190, tom(P, k[0], 0, .62), x0); copa(c, x + 150, A * .11, 190, tom(P, k[1], 0, .62), x0 + 1); copa(c, x, A * .06, 200, tom(P, k[2], 0, .62), x0 + 2);
          }); });
        } },
    ],
    vivos(c, P, L, t, offs) {
      reflexo(c, P, L, t, L.A * .64, L.A * .84);
      petalas(c, P, L, t, ['#e07830', '#f0b440', '#c04430'], 20, 289, 70, 46);
      const p = ciclo(t, 58) / 44;                              // patos atravessando o lago
      if (p < 1) for (let i = 0; i < 4; i++) {
        const x = L.W * (1.1 - 1.4 * p) + i * 62, y = L.A * .79 + (i % 2) * 9 + 2 * Math.sin(t * 2 + i), s = i ? .8 : 1;
        c.fillStyle = css(mix(P.luz, BRANCO, .3), .2); c.fillRect(x, y + 8, 62, 2.5);
        c.fillStyle = tom(P, '#6c5444', 0, .6); elipse(c, x, y, 22 * s, 10 * s); poli(c, [[x + 14 * s, y - 4], [x + 32 * s, y - 12 * s], [x + 18 * s, y + 5]]);
        c.fillStyle = tom(P, i ? '#7c6450' : '#2c6c50', 0, .6); c.beginPath(); c.arc(x - 19 * s, y - 14 * s, 8 * s, 0, TAU); c.fill();
        c.fillStyle = tom(P, '#e0a030', 0, .6); c.fillRect(x - 34 * s, y - 14 * s, 9 * s, 4 * s);
      }
    },
  };

  Cenas.TODAS.push(lencois, pantanal, araucarias, cerejeiras, baloes, ladeiras, gelo, outono);
})();
