'use strict';
// Cores e luz do dia. Tudo o que é iluminado (céu, contorno do gato, almofada,
// parede) sai daqui, de uma cor de luz só por momento.

const Cor = (() => {
  const rgb = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const R = a => Array.isArray(a) ? a : rgb(a);
  const mix = (a, b, t) => { a = R(a); b = R(b); return a.map((v, i) => v + (b[i] - v) * t); };
  const css = (c, a = 1) => { c = R(c); return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
  return { rgb, R, mix, css };
})();

const Luz = (() => {
  // hora, céu no alto, no meio, no horizonte, cor da luz, brilho, estrelas, noite
  const K = [
    [0, '#03060f', '#0a1430', '#1c2c58', '#8fa8ff', .55, 1, 1],
    [4.6, '#040814', '#0c1736', '#22305e', '#93aaff', .55, 1, 1],
    [6, '#2a3769', '#b9748a', '#ffbe8a', '#ffc4a0', .8, .2, .55],
    [7.5, '#5a9ee0', '#a6cff0', '#f2e6d0', '#fff0dc', .95, 0, .08],
    [12, '#3d8ade', '#82bff0', '#d6ecff', '#ffffff', 1, 0, 0],
    [16, '#4a88d4', '#9cc4e8', '#fbe4b8', '#ffe8c0', 1, 0, 0],
    [18, '#3a3f7c', '#d9785c', '#ffb466', '#ffae70', .9, .05, .35],
    [19.5, '#121838', '#3a3470', '#9a5c7a', '#c0a4e8', .75, .6, .8],
    [21, '#050a1c', '#13244c', '#34497c', '#a9bfff', .7, 1, 1],
    [24, '#03060f', '#0a1430', '#1c2c58', '#8fa8ff', .55, 1, 1],
  ];
  const liso = x => x * x * (3 - 2 * x);

  function em(h) {
    h = ((h % 24) + 24) % 24;
    let i = 0;
    while (K[i + 1][0] <= h) i++;
    const a = K[i], b = K[i + 1], s = liso((h - a[0]) / (b[0] - a[0]));
    const num = j => a[j] + (b[j] - a[j]) * s;
    const P = {
      hora: h,
      topo: Cor.mix(a[1], b[1], s), meio: Cor.mix(a[2], b[2], s), horiz: Cor.mix(a[3], b[3], s), luz: Cor.mix(a[4], b[4], s),
      brilho: num(5), estrelas: num(6), noite: num(7), sol: null, lua: null, sombra: 0,
    };
    const fd = (h - 5.8) / (19 - 5.8);                // sol: nasce à esquerda e se põe à direita
    if (fd > 0 && fd < 1) P.sol = { x: .14 + .72 * fd, y: .66 - .52 * Math.sin(Math.PI * fd) };
    const fn = ((h + 24 - 18.6) % 24) / 12;           // lua: da noite até o começo da manhã
    if (fn > 0 && fn < 1) P.lua = { x: .16 + .68 * fn, y: .6 - .44 * Math.sin(Math.PI * fn) };
    P.sombra = P.sol ? .5 * P.brilho * Math.min(1, Math.sin(Math.PI * fd) * 3) : P.lua ? .28 : .12;
    return P;
  }

  // Uma cena pode puxar o céu e a luz para as suas cores (fundo do mar, planeta).
  function tingir(P, alvo, forca) {
    const Q = Object.assign({}, P);
    for (const k of ['topo', 'meio', 'horiz', 'luz']) if (alvo[k]) Q[k] = Cor.mix(P[k], alvo[k], forca);
    return Q;
  }

  return { em, tingir };
})();
