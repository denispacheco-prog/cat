'use strict';
// Paisagens de viagem: lugares para os gatos visitarem. Seguem as mesmas regras
// do cenas.js (camadas de trás pintadas de vez em quando, a da frente a cada
// quadro, tudo repetido no período da camada) e entram na mesma lista.

(() => {
  const { mix, css } = Cor;
  const { tom, tomRgb, onda, terreno, repetir, serra, brilhoRadial, ciclo, rng } = Cenas.aux;
  const PRETO = [0, 0, 0], BRANCO = [255, 255, 255], TAU = Math.PI * 2;

  // Copa de árvore: um monte de círculos, sempre o mesmo para a mesma semente.
  function copa(c, x, y, s, cor, seed) {
    const r = rng(seed);
    c.fillStyle = cor;
    for (let i = 0; i < 11; i++) {
      c.beginPath(); c.arc(x + (r() - .5) * 1.7 * s, y + (r() - .5) * .8 * s, s * (.32 + r() * .3), 0, TAU); c.fill();
    }
  }
  // Pétalas (ou flocos) que o vento do trem leva.
  function petalas(c, P, L, t, cores, n, seed, vx = 90, vy = 40) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const v = .6 + r() * .8, x = ciclo(r() * 4000 - t * vx * v, L.W + 60) - 30, y = ciclo(r() * L.A + t * vy * v, L.A + 40) - 20;
      const giro = t * (1.5 + r() * 2) + i;
      c.fillStyle = css(tomRgb(P, cores[i % cores.length], 0, .65, .1), .9);
      c.beginPath(); c.ellipse(x + 10 * Math.sin(t * 1.3 + i), y, 7, 1 + 3.2 * Math.abs(Math.cos(giro)), giro * .5, 0, TAU); c.fill();
    }
  }
  // Brilho do sol ou da lua na água.
  function reflexo(c, P, L, t, hy, ate) {
    const astro = P.sol || P.lua;
    if (!astro) return;
    const x0 = astro.x * L.W;
    for (let i = 0; i < 30; i++) {
      const y = hy + 8 + i * i * .42, w = 10 + i * 2.2, a = (.22 + .3 * Math.sin(t * 2.2 + i * 1.7)) * (P.sol ? .8 : .55);
      if (y > ate) break;
      c.fillStyle = css(mix(P.luz, BRANCO, .4), Math.max(0, a)); c.fillRect(x0 - w / 2 + 14 * Math.sin(i * 2.3 + t * .4), y, w, 2.5);
    }
  }
  function aves(c, P, L, t, per, dur, y0, n, cor, tam = 10) {   // bando passando devagar
    const p = ciclo(t, per) / dur;
    if (p >= 1) return;
    c.strokeStyle = cor; c.lineWidth = 2.5; c.beginPath();
    for (let i = 0; i < n; i++) {
      const x = L.W * (1.15 - 1.3 * p) + i * 3.4 * tam + (i % 2) * tam, y = L.A * y0 + i * 1.2 * tam + 8 * Math.sin(t + i), a = .7 * tam * Math.sin(t * 7 + i);
      c.moveTo(x - tam, y - a); c.quadraticCurveTo(x - tam * .4, y - 2, x, y); c.quadraticCurveTo(x + tam * .4, y - 2, x + tam, y - a);
    }
    c.stroke();
  }

  // ======================= IPÊS NO CERRADO =======================
  const ipes = {
    id: 'ipes', nome: 'Ipês', horizonte: .64, semente: 113,
    camadas: [
      { vel: 4, periodo: 3000, topo: .35,
        desenhar(c, P, L) {                                    // chapadas ao longe
          const hy = L.A * .64, cor = tom(P, '#8c98b4', .6);
          c.fillStyle = cor; c.fillRect(-10, hy, L.larg + 20, L.A - hy);
          for (const [x0, w, h] of [[100, 520, 110], [900, 300, 70], [1500, 640, 140], [2450, 380, 90]]) repetir(this.periodo, L.larg, x0, x => {
            c.beginPath(); c.moveTo(x, hy + 2); c.bezierCurveTo(x + w * .08, hy - h * .7, x + w * .12, hy - h, x + w * .25, hy - h);
            c.lineTo(x + w * .75, hy - h); c.bezierCurveTo(x + w * .88, hy - h, x + w * .92, hy - h * .7, x + w, hy + 2); c.fill();
          });
        } },
      { vel: 22, periodo: 2400, topo: .5,
        desenhar(c, P, L) {                                    // cerrado dourado com árvores tortas e ipês floridos
          const hy = L.A * .64 + 40, f = onda(115, this.periodo, [[2, 24], [5, 10]]);
          terreno(c, L.larg, L.A, hy, f, tom(P, '#b8a660', .25, .72, .2));
          terreno(c, L.larg, L.A, hy + 120, x => f(x) * .5 + 6 * Math.sin(TAU * 7 * x / this.periodo), tom(P, '#9a9a52', .12, .72, .18));
          const r = rng(117), arb = tom(P, '#5e6a36', .15), galho = tom(P, '#4a3a2a', .15);
          const flores = ['#f2c230', '#d77ab8', '#f2c230', '#b880d8'];
          const arvores = Array.from({ length: 22 }, (_, i) => ({ x0: r() * this.periodo, s: .7 + r() * .8, dy: r() * 260, flor: r() < .6 ? flores[i % 4] : null, seed: (r() * 1e6) | 0 }))
            .sort((a, b) => a.dy - b.dy);
          for (const a of arvores) repetir(this.periodo, L.larg, a.x0, x => {
            const y = hy + f(x) + a.dy, s = a.s;
            c.strokeStyle = galho; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath();
            c.moveTo(x, y); c.quadraticCurveTo(x - 14 * s, y - 40 * s, x + 6 * s, y - 74 * s); c.moveTo(x - 4 * s, y - 40 * s); c.lineTo(x - 30 * s, y - 64 * s); c.stroke();
            copa(c, x - 6 * s, y - 84 * s, 46 * s, a.flor ? tom(P, a.flor, .12, .72, .15) : arb, a.seed);
          });
        } },
      { vel: 130, periodo: 2600, vivo: true, sombras: [{ x: 650, w: 150 }, { x: 1950, w: 150 }],
        desenhar(c, P, L) {                                    // estrada de terra e ipês-amarelos grandes
          const A = L.A, terra = tom(P, '#9a5a30', 0, .62, .12), capim = tom(P, '#5a5a26', 0, .6), tronco = tom(P, '#2a2018', 0, .55);
          const flor = tom(P, '#e8b42a', 0, .7, .14), florSombra = tom(P, '#b07a18', 0, .7);
          c.fillStyle = terra; c.fillRect(-10, A - 120, L.larg + 20, 130);
          c.fillStyle = capim; c.beginPath(); c.moveTo(-10, A - 110);
          for (let x = -10; x <= L.larg + 10; x += 10) c.lineTo(x, A - 150 + 14 * Math.sin(TAU * 13 * x / this.periodo) + 10 * Math.sin(TAU * 29 * x / this.periodo));
          c.lineTo(L.larg + 10, A - 110); c.fill();
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => {
            c.strokeStyle = tronco; c.lineCap = 'round';
            c.lineWidth = 40; c.beginPath(); c.moveTo(x, A - 100); c.quadraticCurveTo(x + 30, A * .55, x - 10, A * .3); c.stroke();
            c.lineWidth = 18; c.beginPath(); c.moveTo(x + 10, A * .5); c.quadraticCurveTo(x + 90, A * .36, x + 150, A * .2);
            c.moveTo(x - 6, A * .36); c.quadraticCurveTo(x - 80, A * .25, x - 150, A * .18); c.stroke();
            copa(c, x + 10, A * .18, 200, florSombra, s.x + 1);
            copa(c, x, A * .14, 190, flor, s.x);
          });
        } },
    ],
    vivos(c, P, L, t) { petalas(c, P, L, t, ['#f2c230', '#f7d65a', '#d77ab8'], 36, 119); },
  };

  // ======================= RIO DA FLORESTA =======================
  const rio = {
    id: 'rio', nome: 'Rio da floresta', horizonte: .5, semente: 127, sons: [[37, 0], [70, 0]],
    ceu(c, P, L) {                                             // a água larga do rio
      const hy = L.A * .5, g = c.createLinearGradient(0, hy, 0, L.A);
      g.addColorStop(0, css(mix(P.horiz, [110, 96, 60], .3))); g.addColorStop(1, css(mix(P.meio, [40, 46, 30], .6)));
      c.fillStyle = g; c.fillRect(0, hy, L.W, L.A - hy);
    },
    camadas: [
      { vel: 4, periodo: 3000, topo: .3,
        desenhar(c, P, L) {                                    // a floresta da outra margem
          const hy = L.A * .5 + 4, r = rng(129), cor = tom(P, '#2f5a44', .55);
          c.fillStyle = cor; c.fillRect(-10, hy - 30, L.larg + 20, 34);
          for (let x0 = 0; x0 < this.periodo; x0 += 30) {
            const h = 20 + r() * 40;
            repetir(this.periodo, L.larg, x0, x => { c.beginPath(); c.arc(x, hy - 30, h, Math.PI, TAU); c.fill(); });
          }
          for (const x0 of [300, 1100, 1700, 2500]) repetir(this.periodo, L.larg, x0, x => {   // árvores altas, de copa aberta
            c.fillRect(x - 4, hy - 150, 8, 120);
            c.beginPath(); c.ellipse(x, hy - 150, 70, 26, 0, Math.PI, TAU); c.fill();
            c.beginPath(); c.ellipse(x - 30, hy - 160, 40, 20, 0, 0, TAU); c.ellipse(x + 34, hy - 158, 40, 18, 0, 0, TAU); c.fill();
          });
          c.globalAlpha = .35; c.fillRect(-10, hy, L.larg + 20, 46); c.globalAlpha = 1;     // reflexo na água
        } },
      { vel: 16, periodo: 2600, topo: .42,
        desenhar(c, P, L) {                                    // névoa da manhã, banco de areia e uma palafita
          const hy = L.A * .5, nevoa = (.16 + .3 * (1 - P.brilho)) * (1 - P.noite * .5);
          c.fillStyle = css(mix(P.horiz, BRANCO, .5), nevoa);
          for (const [x0, y, w] of [[200, -30, 420], [900, -50, 300], [1500, -20, 520], [2200, -44, 360]]) repetir(this.periodo, L.larg, x0, x => {
            c.beginPath(); c.ellipse(x, hy + y, w, 18, 0, 0, TAU); c.fill();
          });
          c.fillStyle = tom(P, '#c8b080', .3, .72, .15);
          repetir(this.periodo, L.larg, 400, x => { c.beginPath(); c.ellipse(x, hy + 70, 260, 14, 0, 0, TAU); c.fill(); });
          repetir(this.periodo, L.larg, 1700, x => {
            const y = hy + 110, madeira = tom(P, '#6a4a30', .2), teto = tom(P, '#5a4a3a', .2);
            c.fillStyle = madeira;
            for (const dx of [6, 40, 80, 114]) c.fillRect(x + dx, y - 10, 5, 50);
            c.fillRect(x, y - 70, 124, 62);
            c.fillStyle = teto; c.beginPath(); c.moveTo(x - 14, y - 66); c.lineTo(x + 62, y - 112); c.lineTo(x + 138, y - 66); c.fill();
            const luz = P.noite > .3;
            c.fillStyle = luz ? css([255, 200, 120], .5 + .5 * P.noite) : tom(P, '#2a3030', .2);
            c.fillRect(x + 22, y - 52, 20, 18); c.fillRect(x + 82, y - 52, 20, 18);
            if (luz) {
              brilhoRadial(c, x + 62, y - 44, 90, [255, 190, 110], .3 * P.noite);
              c.fillStyle = css([255, 200, 120], .25 * P.noite); c.fillRect(x + 22, y + 46, 20, 40); c.fillRect(x + 82, y + 46, 20, 40);
            }
          });
        } },
      { vel: 150, periodo: 1800, vivo: true, sombras: [{ x: 300, w: 22 }, { x: 900, w: 22 }, { x: 1500, w: 22 }],
        desenhar(c, P, L) {                                    // a ponte de ferro por onde o trem passa
          const A = L.A, aco = tom(P, '#1c2228', 0, .5);
          c.fillStyle = aco; c.strokeStyle = aco;
          c.fillRect(-10, A - 60, L.larg + 20, 70);
          c.fillRect(-10, A * .05, L.larg + 20, 20);
          c.lineWidth = 7;
          for (let k = -1; 300 + k * 600 < L.larg + 600; k++) {
            const x = 300 + k * 600;
            c.fillRect(x - 11, A * .05, 22, A);
            c.beginPath(); c.moveTo(x, A * .05 + 18); c.lineTo(x + 300, A - 60); c.moveTo(x, A * .05 + 18); c.lineTo(x - 300, A - 60); c.stroke();
          }
          c.fillRect(-10, A - 150, L.larg + 20, 7);
          for (let x = 0; x < L.larg; x += 60) c.fillRect(x, A - 150, 5, 90);
        } },
    ],
    vivos(c, P, L, t) {
      reflexo(c, P, L, t, L.A * .5, L.A - 150);
      const p = ciclo(t, 37) / 2.2;                            // um boto pulando de vez em quando
      if (p < 1) {
        const x = L.W * .62 - p * 60, y = L.A * .5 + 160 - Math.sin(p * Math.PI) * 60, ang = -Math.cos(p * Math.PI) * .8;
        c.save(); c.translate(x, y); c.rotate(ang);
        c.fillStyle = css(tomRgb(P, [214, 160, 170], .1, .6));
        c.beginPath(); c.ellipse(0, 0, 36, 10, 0, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(-6, -8); c.lineTo(4, -20); c.lineTo(10, -8); c.fill();
        c.beginPath(); c.moveTo(32, 0); c.lineTo(48, -10); c.lineTo(48, 10); c.fill();
        c.restore();
      }
      if (p > 1 && p < 1.6) {                                  // os anéis na água depois
        const q = (p - 1) / .6;
        c.strokeStyle = css(mix(P.luz, BRANCO, .4), .4 * (1 - q)); c.lineWidth = 2;
        c.beginPath(); c.ellipse(L.W * .62 - 70, L.A * .5 + 168, 20 + 50 * q, 4 + 8 * q, 0, 0, TAU); c.stroke();
      }
      if (P.noite < .4) aves(c, P, L, t, 70, 34, .24, 3, css(mix(BRANCO, P.horiz, .2), .9), 16);   // garças
    },
  };

  // ======================= AURORA =======================
  // Inverno polar: sempre entre o crepúsculo e a noite, com a aurora no céu.
  const FAIXAS = [[.33, 40, 1, 0, [90, 255, 170], [170, 110, 255], .2], [.24, 30, 2, 2, [120, 255, 200], [90, 160, 255], .14]];
  const aurora = {
    id: 'aurora', nome: 'Aurora', horizonte: .66, semente: 139,
    tinta: P => {
      const Q = Luz.tingir(P, { topo: [6, 14, 36], meio: [14, 36, 66], horiz: [40, 84, 104], luz: [150, 240, 210] }, .65);
      Q.estrelas = Math.max(P.estrelas, .65); Q.noite = Math.max(P.noite, .6); Q.brilho = Math.min(P.brilho, .55);
      Q.sol = null; Q.sombra = Math.min(P.sombra, .25);
      return Q;
    },
    camadas: [
      { vel: 3, periodo: 3200, topo: .45,
        desenhar(c, P, L) {
          const hy = L.A * .66;
          terreno(c, L.larg, L.A, hy - 70, onda(141, this.periodo, [[2, 40], [5, 18]]), tom(P, '#b8c8dc', .5, .45));
          terreno(c, L.larg, L.A, hy - 10, onda(143, this.periodo, [[3, 26], [7, 10]]), tom(P, '#a4b8d0', .35, .45));
        } },
      { vel: 20, periodo: 2400, topo: .55,
        desenhar(c, P, L) {                                    // lago congelado, pinheiros e uma cabana acesa
          const hy = L.A * .66 + 40;
          const g = c.createLinearGradient(0, hy, 0, hy + 90);
          g.addColorStop(0, css(mix(tomRgb(P, [200, 220, 236], .2, .45), [90, 255, 170], .18))); g.addColorStop(1, css(tomRgb(P, [150, 176, 200], .2, .45)));
          c.fillStyle = g; c.fillRect(-10, hy, L.larg + 20, 90);
          c.fillStyle = tom(P, '#d4e0ee', .15, .45); c.fillRect(-10, hy + 90, L.larg + 20, L.A);
          const r = rng(145), pinho = tom(P, '#16302c', .2, .5);
          c.fillStyle = pinho;
          for (let i = 0; i < 60; i++) {
            const x0 = r() * this.periodo, s = .5 + r() * .6, dy = r() < .5 ? r() * 10 : 90 + r() * 140;
            repetir(this.periodo, L.larg, x0, x => {
              const y = hy + dy;
              c.beginPath(); c.moveTo(x, y - 110 * s); c.lineTo(x - 16 * s, y); c.lineTo(x + 16 * s, y); c.fill();
            });
          }
          repetir(this.periodo, L.larg, 1500, x => {
            const y = hy + 150;
            c.fillStyle = tom(P, '#4a3226', .1, .5); c.fillRect(x, y - 56, 100, 56);
            c.fillStyle = tom(P, '#e8f0fa', .1, .35); c.beginPath(); c.moveTo(x - 14, y - 52); c.lineTo(x + 50, y - 98); c.lineTo(x + 114, y - 52); c.fill();
            c.fillStyle = css([255, 200, 120], .9); c.fillRect(x + 22, y - 38, 18, 18); c.fillRect(x + 62, y - 38, 18, 18);
            brilhoRadial(c, x + 50, y - 30, 110, [255, 190, 110], .35);
          });
        } },
      { vel: 125, periodo: 2200, vivo: true, sombras: [{ x: 500, w: 90 }, { x: 1650, w: 90 }],
        desenhar(c, P, L) {
          const A = L.A, pinho = tom(P, '#0c1a18', 0, .45), neve = tom(P, '#d0dcea', 0, .4, .1);
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => {
            c.fillStyle = pinho; c.fillRect(x - 12, A * .5, 24, A * .5);
            for (let k = 0; k < 9; k++) {
              const y = A * (.06 + k * .075), w = 34 + k * 17;
              c.fillStyle = pinho; c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x - w, y + 90); c.lineTo(x + w, y + 90); c.fill();
              c.fillStyle = neve; c.beginPath(); c.moveTo(x - w * .9, y + 84); c.quadraticCurveTo(x - w * .3, y + 70, x + w * .2, y + 82); c.lineTo(x - w * .9, y + 90); c.fill();
            }
          });
          c.fillStyle = neve; c.beginPath(); c.moveTo(-10, A + 10);
          for (let x = -10; x <= L.larg + 10; x += 10) c.lineTo(x, A - 140 + 16 * Math.sin(TAU * 4 * x / this.periodo) + 8 * Math.sin(TAU * 13 * x / this.periodo));
          c.lineTo(L.larg + 10, A + 10); c.fill();
        } },
    ],
    vivos(c, P, L, t) {
      const forca = .45 + .55 * P.noite;
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const [yf, amp, k, fase, cor1, cor2, af] of FAIXAS) {
        const y0 = L.A * yf, alt = L.A * af, g = c.createLinearGradient(0, y0 - alt, 0, y0 + 40);
        g.addColorStop(0, css(cor2, 0)); g.addColorStop(.5, css(cor2, .16 * forca)); g.addColorStop(.88, css(cor1, .4 * forca)); g.addColorStop(1, css(cor1, 0));
        c.fillStyle = g;
        for (let x = -10; x < L.W + 10; x += 14) {
          const yy = amp * Math.sin(x / L.W * k * TAU + t * .12 + fase) + 20 * Math.sin(x * .013 - t * .3 + fase);
          c.globalAlpha = .5 + .5 * Math.sin(x * .035 + t * .45 + fase * 3);
          c.translate(0, yy); c.fillRect(x, y0 - alt, 15, alt + 40); c.translate(0, -yy);
        }
      }
      c.restore();
      const r = rng(147);                                       // poucos flocos
      c.fillStyle = 'rgba(230,240,255,.7)';
      for (let i = 0; i < 30; i++) {
        const v = .5 + r(), x = ciclo(r() * 3000 - t * 90 * v, L.W + 40) - 20, y = ciclo(r() * L.A + t * 30 * v, L.A + 20) - 10;
        c.beginPath(); c.arc(x, y, 1.5 + r() * 2.5, 0, TAU); c.fill();
      }
    },
  };

  // ======================= CAMPO DE LAVANDAS =======================
  const lavanda = {
    id: 'lavanda', nome: 'Lavandas', horizonte: .6, semente: 151,
    camadas: [
      { vel: 5, periodo: 2800, topo: .35,
        desenhar(c, P, L) {
          const hy = L.A * .6, f = onda(153, this.periodo, [[2, 40], [5, 16]]);
          terreno(c, L.larg, L.A, hy - 50, f, tom(P, '#9aa0c8', .6));
          const r = rng(155); c.fillStyle = tom(P, '#4a5a4a', .5);
          for (let i = 0; i < 14; i++) {                         // ciprestes pequenos na crista
            const x0 = r() * this.periodo, h = 30 + r() * 30;
            repetir(this.periodo, L.larg, x0, x => { c.beginPath(); c.ellipse(x, hy - 50 + f(x) - h / 2 + 4, 6, h / 2, 0, 0, TAU); c.fill(); });
          }
          terreno(c, L.larg, L.A, hy + 10, onda(157, this.periodo, [[3, 20], [7, 8]]), tom(P, '#8a9a7a', .4, .72, .1));
        } },
      { vel: 22, periodo: 2400, topo: .5, moinho: [1500, 0],
        desenhar(c, P, L) {                                    // as fileiras roxas, uma casa de pedra e o moinho
          const hy = L.A * .6 + 60, per = this.periodo, f = onda(159, per, [[2, 18], [5, 7]]);
          terreno(c, L.larg, L.A, hy, f, tom(P, '#6a7a44', .2, .72, .15));
          for (let k = 0; k < 11; k++) {
            const dy = 18 + k * (12 + k * 5), w = 6 + k * 2.4;
            c.strokeStyle = tom(P, k % 2 ? '#8a6cc8' : '#7a5cb8', Math.max(0, .18 - k * .02), .72, .12); c.lineWidth = w; c.lineCap = 'round';
            c.beginPath();
            for (let x = -10; x <= L.larg + 10; x += 12) c[x < 0 ? 'moveTo' : 'lineTo'](x, hy + dy + f(x) * (1 - k * .07) + 3 * Math.sin(TAU * 40 * x / per));
            c.stroke();
          }
          const yMo = hy + f(1500) - 4;
          this.moinho = [1500, yMo - 150];
          repetir(per, L.larg, 1500, x => {
            c.fillStyle = tom(P, '#d8ccb4', .15, .75, .2); c.beginPath(); c.moveTo(x - 26, yMo); c.lineTo(x - 16, yMo - 150); c.lineTo(x + 16, yMo - 150); c.lineTo(x + 26, yMo); c.fill();
            c.fillStyle = tom(P, '#6a4a3a', .15); c.beginPath(); c.moveTo(x - 20, yMo - 148); c.lineTo(x, yMo - 176); c.lineTo(x + 20, yMo - 148); c.fill();
          });
          repetir(per, L.larg, 500, x => {
            const y = hy + f(x) + 10;
            c.fillStyle = tom(P, '#d8c8a8', .15, .75, .2); c.fillRect(x, y - 64, 130, 64);
            c.fillStyle = tom(P, '#b0603a', .15); c.beginPath(); c.moveTo(x - 10, y - 62); c.lineTo(x + 65, y - 96); c.lineTo(x + 140, y - 62); c.fill();
            c.fillStyle = P.noite > .3 ? css([255, 207, 122], .4 + .6 * P.noite) : tom(P, '#4a5a6a', .1);
            c.fillRect(x + 20, y - 46, 18, 22); c.fillRect(x + 90, y - 46, 18, 22);
            if (P.noite > .3) brilhoRadial(c, x + 65, y - 36, 90, [255, 200, 120], .25 * P.noite);
          });
          const r = rng(161);
          for (let i = 0; i < 6; i++) {                          // oliveiras
            const x0 = r() * per, s = .6 + r() * .4, seed = (r() * 1e6) | 0;
            repetir(per, L.larg, x0, x => {
              const y = hy + f(x) + 4;
              c.fillStyle = tom(P, '#4a3a2a', .15); c.fillRect(x - 3 * s, y - 30 * s, 6 * s, 30 * s);
              copa(c, x, y - 44 * s, 30 * s, tom(P, '#7a8a6a', .15, .72, .1), seed);
            });
          }
        } },
      { vel: 130, periodo: 2600, vivo: true, sombras: [{ x: 700, w: 60 }, { x: 1950, w: 60 }],
        desenhar(c, P, L) {                                    // moitas de lavanda bem perto e ciprestes altos
          const A = L.A, folha = tom(P, '#2e3a26', 0, .6), flor = tom(P, '#6a4aa8', 0, .62, .1), cip = tom(P, '#14201a', 0, .5);
          c.fillStyle = folha; c.fillRect(-10, A - 90, L.larg + 20, 100);
          for (let x = 0; x < L.larg + 130; x += 130) {
            c.fillStyle = folha; c.beginPath(); c.ellipse(x, A - 90, 70, 50, 0, Math.PI, TAU); c.fill();
            c.strokeStyle = flor; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath();
            for (let k = -4; k <= 4; k++) { c.moveTo(x + k * 12, A - 120 + Math.abs(k) * 6); c.lineTo(x + k * 17, A - 166 + Math.abs(k) * 9); }
            c.stroke();
          }
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => {
            c.fillStyle = cip; c.beginPath(); c.moveTo(x, A * .08);
            c.bezierCurveTo(x + 70, A * .3, x + 80, A * .75, x + 40, A); c.lineTo(x - 40, A); c.bezierCurveTo(x - 80, A * .75, x - 70, A * .3, x, A * .08); c.fill();
          });
        } },
    ],
    vivos(c, P, L, t, offs) {
      const meio = this.camadas[1], [mx, my] = meio.moinho;          // pás do moinho girando
      repetir(meio.periodo, L.W + 200, mx, x => {
        const sx = x - offs[1];
        if (sx < -120 || sx > L.W + 120) return;
        c.save(); c.translate(sx, my); c.rotate(t * .5);
        c.fillStyle = css(tomRgb(P, [216, 204, 180], .15, .75, .2));
        for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.fillRect(-4, 0, 8, 80); c.fillRect(2, 22, 18, 56); }
        c.restore();
        c.fillStyle = css(tomRgb(P, [60, 50, 40], .15)); c.beginPath(); c.arc(sx, my, 6, 0, TAU); c.fill();
      });
      if (P.noite < .4) {                                      // borboletas
        const r = rng(163);
        for (let i = 0; i < 4; i++) {
          const x = ciclo(r() * 3000 - t * (30 + r() * 20), L.W + 100) - 50, y = L.A * (.66 + r() * .16) + 24 * Math.sin(t * 1.1 + i * 2);
          const asa = Math.abs(Math.sin(t * 11 + i)), cor = i % 2 ? [250, 246, 230] : [250, 220, 110];
          c.fillStyle = css(tomRgb(P, cor, 0, .6, .1), .95);
          c.beginPath(); c.ellipse(x - 6 * asa, y, 7 * asa + 1, 6, -.4, 0, TAU); c.ellipse(x + 6 * asa, y, 7 * asa + 1, 6, .4, 0, TAU); c.fill();
        }
      }
    },
  };

  // ======================= VILAREJO DAS LANTERNAS =======================
  const vilarejo = {
    id: 'vilarejo', nome: 'Vilarejo', horizonte: .62, semente: 165,
    camadas: [
      { vel: 4, periodo: 3000, topo: .3,
        desenhar(c, P, L) {                                    // montanhas na névoa e um templo de telhados empilhados
          const hy = L.A * .62;
          terreno(c, L.larg, L.A, hy - 140, onda(167, this.periodo, [[2, 70], [3, 40], [7, 14]]), tom(P, '#8a9cb8', .65));
          terreno(c, L.larg, L.A, hy - 40, onda(169, this.periodo, [[2, 40], [5, 20]]), tom(P, '#6a8090', .5));
          repetir(this.periodo, L.larg, 2100, x => {
            const y = hy - 40 + onda(169, this.periodo, [[2, 40], [5, 20]])(x);
            c.fillStyle = tom(P, '#4a5866', .45);
            for (let k = 0; k < 4; k++) {
              const yy = y - 26 - k * 34, w = 56 - k * 10;
              c.fillRect(x - w * .55, yy, w * 1.1, 26);
              c.beginPath(); c.moveTo(x - w - 10, yy + 4); c.quadraticCurveTo(x, yy - 22, x + w + 10, yy + 4); c.lineTo(x + w, yy + 8); c.lineTo(x - w, yy + 8); c.fill();
            }
            c.fillRect(x - 2, y - 26 - 4 * 34 - 30, 4, 34);
          });
        } },
      { vel: 26, periodo: 2400, topo: .5,
        desenhar(c, P, L) {                                    // casinhas, varais de lanternas e cerejeiras
          const hy = L.A * .62 + 120, per = this.periodo;
          c.fillStyle = tom(P, '#5a6a50', .2, .72, .1); c.fillRect(-10, hy, L.larg + 20, L.A - hy);
          const r = rng(171), casas = [];
          for (let x = 0; x < per - 200;) { const w = 120 + r() * 90, h = 70 + r() * 50; casas.push([x, w, h, r()]); x += w + 60 + r() * 120; }
          const parede = tom(P, '#e4d8c0', .15, .75, .2), telha = tom(P, '#36404e', .15), madeira = tom(P, '#5a3a2a', .15);
          for (const [x0, w, h, q] of casas) repetir(per, L.larg, x0, x => {
            if (q > .7) { copa(c, x + w + 40, hy - 70, 60, tom(P, '#f0a8c0', .15, .72, .15), x0 | 0); c.fillStyle = madeira; c.fillRect(x + w + 36, hy - 50, 8, 50); }
            c.fillStyle = parede; c.fillRect(x, hy - h, w, h);
            c.fillStyle = madeira; c.fillRect(x, hy - h, 6, h); c.fillRect(x + w - 6, hy - h, 6, h); c.fillRect(x, hy - h * .5, w, 5);
            c.fillStyle = telha; c.beginPath(); c.moveTo(x - 26, hy - h - 6); c.quadraticCurveTo(x + w / 2, hy - h - 10, x + w + 26, hy - h - 6);
            c.quadraticCurveTo(x + w + 8, hy - h - 20, x + w - 10, hy - h - 52); c.lineTo(x + 10, hy - h - 52); c.quadraticCurveTo(x - 8, hy - h - 20, x - 26, hy - h - 6); c.fill();
            const acesa = P.noite > .25;
            c.fillStyle = acesa ? css([255, 196, 120], .45 + .55 * P.noite) : tom(P, '#7a6a5a', .1);
            c.fillRect(x + w * .25, hy - h * .42, w * .5, h * .3);
          });
          // laguinho na frente das casas, com o céu e as luzes refletidos
          const ly = hy + 60, g = c.createLinearGradient(0, ly, 0, ly + 110);
          g.addColorStop(0, css(mix(P.horiz, P.meio, .4))); g.addColorStop(1, css(mix(P.meio, PRETO, .35)));
          c.fillStyle = g; c.fillRect(-10, ly, L.larg + 20, 110);
          c.fillStyle = css(mix(P.horiz, BRANCO, .3), .35); c.fillRect(-10, ly, L.larg + 20, 3);
          for (const [x0, w, h] of casas) repetir(per, L.larg, x0, x => {
            if (P.noite > .25) { c.fillStyle = css([255, 196, 120], .22 * P.noite); c.fillRect(x + w * .25, ly + 10, w * .5, 40); }
          });
          const rc = rng(174);
          for (let i = 0; i < 9; i++) {                            // cerejeiras e lanternas de pedra na margem
            const x0 = rc() * per, s = .8 + rc() * .5, pedra = rc() < .35, sd = (rc() * 1e6) | 0;
            repetir(per, L.larg, x0, x => {
              const y = ly + 140 + s * 20;
              if (pedra) {
                c.fillStyle = tom(P, '#7a7a76', .1, .72);
                c.fillRect(x - 6, y - 40, 12, 40); c.fillRect(x - 18, y - 56, 36, 16); c.beginPath(); c.moveTo(x - 24, y - 56); c.lineTo(x, y - 74); c.lineTo(x + 24, y - 56); c.fill();
                if (P.noite > .25) { brilhoRadial(c, x, y - 48, 40, [255, 190, 110], .45 * P.noite); c.fillStyle = css([255, 200, 120], .9 * P.noite); c.fillRect(x - 6, y - 53, 12, 10); }
              } else {
                c.fillStyle = madeira; c.fillRect(x - 5 * s, y - 50 * s, 10 * s, 52 * s);
                copa(c, x, y - 72 * s, 52 * s, tom(P, '#f0a8c0', .1, .72, .15), sd);
              }
            });
          }
          c.fillStyle = tom(P, '#4a5a40', .1, .72, .1); c.fillRect(-10, ly + 110, L.larg + 20, 6);
          for (let i = 0; i < casas.length; i++) {                // varal de lanternas de uma casa à outra
            const [x0, w, h] = casas[i], prox = casas[(i + 1) % casas.length], nx = prox[0] + (i === casas.length - 1 ? per : 0);
            repetir(per, L.larg, x0, x => {
              const xa = x + w + 10, xb = x + nx - x0 - 10, ya = hy - h - 30, yb = hy - prox[2] - 30;
              c.strokeStyle = tom(P, '#2a2a2a', .15); c.lineWidth = 2;
              c.beginPath(); c.moveTo(xa, ya); c.quadraticCurveTo((xa + xb) / 2, Math.max(ya, yb) + 40, xb, yb); c.stroke();
              for (let k = 1; k < 5; k++) {
                const u = k / 5, lx = xa + (xb - xa) * u, ly = (1 - u) * (1 - u) * ya + 2 * u * (1 - u) * (Math.max(ya, yb) + 40) + u * u * yb + 12;
                if (P.noite > .2) brilhoRadial(c, lx, ly, 34, [255, 140, 80], .4 * P.noite);
                c.fillStyle = P.noite > .2 ? css(mix([200, 50, 40], [255, 170, 100], P.noite)) : tom(P, '#c0403a', .1, .7, .1);
                c.beginPath(); c.ellipse(lx, ly, 9, 12, 0, 0, TAU); c.fill();
              }
            });
          }
        } },
      { vel: 140, periodo: 2400, vivo: true, sombras: [{ x: 600, w: 150 }, { x: 1800, w: 150 }],
        desenhar(c, P, L) {                                    // muro baixo e cerejeiras grandes
          const A = L.A, muro = tom(P, '#3a3a40', 0, .6), topoMuro = tom(P, '#26262c', 0, .6), tronco = tom(P, '#2a1e1c', 0, .55);
          const flor = tom(P, '#f2b0c8', 0, .7, .14), florSombra = tom(P, '#c07890', 0, .7);
          c.fillStyle = muro; c.fillRect(-10, A - 130, L.larg + 20, 140);
          c.fillStyle = topoMuro; c.fillRect(-10, A - 140, L.larg + 20, 16);
          for (let x = 0; x < L.larg; x += 120) c.fillRect(x, A - 124, 4, 124);
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => {
            c.strokeStyle = tronco; c.lineCap = 'round';
            c.lineWidth = 34; c.beginPath(); c.moveTo(x, A - 120); c.quadraticCurveTo(x - 30, A * .5, x + 20, A * .28); c.stroke();
            c.lineWidth = 14; c.beginPath(); c.moveTo(x - 10, A * .48); c.quadraticCurveTo(x - 100, A * .36, x - 170, A * .24);
            c.moveTo(x + 14, A * .34); c.quadraticCurveTo(x + 90, A * .26, x + 160, A * .16); c.stroke();
            copa(c, x + 12, A * .2, 200, florSombra, s.x + 3);
            copa(c, x, A * .16, 190, flor, s.x + 2);
          });
        } },
    ],
    vivos(c, P, L, t) { petalas(c, P, L, t, ['#f6c0d4', '#f2a8c4', '#fbe0ea'], 32, 173, 80, 34); },
  };

  // ======================= ACIMA DAS NUVENS =======================
  function nuvemTopo(c, P, x, y, s, seed, sombra) {          // um cúmulo: base na sombra, alto aceso
    const r = rng(seed), clara = css(mix(tomRgb(P, [244, 246, 252], .1, .62), P.luz, .3)), escura = css(mix(tomRgb(P, [190, 200, 220], .1, .62), P.meio, sombra));
    const bolas = Array.from({ length: 9 }, () => [x + (r() - .5) * 1.8 * s, y - r() * .9 * s, s * (.35 + r() * .35)]);
    c.fillStyle = escura; for (const [bx, by, br] of bolas) { c.beginPath(); c.arc(bx, by + br * .25, br, 0, TAU); c.fill(); }
    c.fillStyle = clara; for (const [bx, by, br] of bolas) { c.beginPath(); c.arc(bx - br * .08, by - br * .1, br * .86, 0, TAU); c.fill(); }
  }
  const nuvens = {
    id: 'nuvens', nome: 'Acima das nuvens', horizonte: .72, semente: 175, nuvens: false, sons: [[90, 0]],
    camadas: [
      { vel: 3, periodo: 3200, topo: .5,
        desenhar(c, P, L) {                                    // o mar de nuvens até o horizonte e um pico de fora
          const hy = L.A * .72;
          repetir(this.periodo, L.larg, 2300, x => {
            c.fillStyle = tom(P, '#7a86a0', .45); c.beginPath(); c.moveTo(x - 260, hy + 20); c.lineTo(x, hy - 230); c.lineTo(x + 240, hy + 20); c.fill();
            c.fillStyle = css(mix(tomRgb(P, [236, 242, 255], .25, .5), P.luz, .3));
            c.beginPath(); c.moveTo(x - 62, hy - 170); c.lineTo(x, hy - 230); c.lineTo(x + 56, hy - 176); c.lineTo(x + 20, hy - 186); c.lineTo(x - 10, hy - 168); c.closePath(); c.fill();
          });
          const g = c.createLinearGradient(0, hy - 20, 0, L.A);
          g.addColorStop(0, css(mix(tomRgb(P, [236, 240, 250], .35, .6), P.luz, .3))); g.addColorStop(1, css(mix(tomRgb(P, [180, 190, 214], .2, .62), P.meio, .3)));
          c.fillStyle = g; c.beginPath(); c.moveTo(-10, L.A);
          for (let x = -10; x <= L.larg + 10; x += 10) c.lineTo(x, hy - 6 + 6 * Math.sin(TAU * 21 * x / this.periodo) + 4 * Math.sin(TAU * 47 * x / this.periodo));
          c.lineTo(L.larg + 10, L.A); c.fill();
        } },
      { vel: 14, periodo: 2600, topo: .3,
        desenhar(c, P, L) {                                    // torres de nuvem e balões
          const hy = L.A * .72, per = this.periodo;
          for (const [x0, dy, s] of [[300, 40, 120], [1200, 80, 170], [2000, 30, 100]]) repetir(per, L.larg, x0, x => nuvemTopo(c, P, x, hy + dy, s, x0, .45));
          const bal = [[600, .34, 1, ['#e85a4a', '#f2c23a']], [1500, .46, .7, ['#3a8ad0', '#f4f0e6']], [2300, .28, .55, ['#5ab070', '#f2c23a']], [900, .55, .45, ['#a85ac8', '#f4f0e6']]];
          for (const [x0, yf, s, [c1, c2]] of bal) repetir(per, L.larg, x0, x => {
            const y = L.A * yf, R = 46 * s;
            c.save(); c.beginPath(); c.ellipse(x, y, R, R * 1.15, 0, 0, TAU); c.moveTo(x - R * .5, y + R * .9); c.lineTo(x + R * .5, y + R * .9); c.lineTo(x + R * .25, y + R * 1.35); c.lineTo(x - R * .25, y + R * 1.35); c.closePath(); c.clip();
            for (let k = -3; k <= 3; k++) { c.fillStyle = tom(P, k % 2 ? c1 : c2, .25, .7, .15); c.fillRect(x + k * R * .3 - R * .15, y - R * 1.3, R * .3 + 1, R * 2.8); }
            c.restore();
            c.strokeStyle = tom(P, '#3a2a20', .25); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - R * .25, y + R * 1.35); c.lineTo(x - R * .18, y + R * 1.7); c.moveTo(x + R * .25, y + R * 1.35); c.lineTo(x + R * .18, y + R * 1.7); c.stroke();
            c.fillStyle = tom(P, '#7a5a3a', .25); c.fillRect(x - R * .2, y + R * 1.7, R * .4, R * .3);
            if (P.noite > .3) brilhoRadial(c, x, y + R * 1.4, R * 1.2, [255, 170, 80], .35 * P.noite);
          });
        } },
      { vel: 90, periodo: 2400, vivo: true,
        desenhar(c, P, L) {                                    // as nuvens logo abaixo do trem
          const A = L.A, per = this.periodo;
          for (let x0 = 0; x0 < per; x0 += 300) repetir(per, L.larg, x0, x => nuvemTopo(c, P, x + 150, A - 40, 130 + (x0 % 900) / 9, 177 + x0, .55));
          c.fillStyle = tom(P, '#14181e', 0, .5); c.fillRect(-10, A - 22, L.larg + 20, 30);
        } },
    ],
    vivos(c, P, L, t) {
      c.fillStyle = css(mix(tomRgb(P, [240, 244, 252], .2, .6), P.luz, .3), .35);   // fiapos de nuvem passando rápido
      const r = rng(179);
      for (let i = 0; i < 5; i++) {
        const v = 160 + r() * 120, x = ciclo(r() * 3000 - t * v, L.W + 900) - 450, y = L.A * (.58 + r() * .25);
        c.beginPath(); c.ellipse(x, y, 260 + r() * 160, 12 + r() * 10, 0, 0, TAU); c.fill();
      }
      if (P.noite < .4) aves(c, P, L, t, 90, 40, .4, 4, css(mix(P.topo, PRETO, .5), .7), 8);
    },
  };

  // ======================= LUA =======================
  // Sempre a mesma luz branca do sol no chão cinza; a Terra muda de fase com a hora.
  const lua = {
    id: 'lua', nome: 'Lua', horizonte: .7, semente: 183, semAstros: true, nuvens: false,
    tinta: P => {
      const Q = Object.assign({}, P, { topo: [2, 3, 8], meio: [5, 7, 16], horiz: [18, 20, 32], luz: [226, 230, 242] });
      Q.brilho = .8; Q.noite = .3; Q.estrelas = 1; Q.sol = null; Q.lua = null; Q.sombra = .4;
      return Q;
    },
    ceu(c, P, L) {
      const r = rng(185);                                       // a Via Láctea
      c.save(); c.translate(L.W * .5, L.A * .3); c.rotate(-.6);
      const g = c.createLinearGradient(0, -90, 0, 90);
      g.addColorStop(0, 'rgba(180,190,230,0)'); g.addColorStop(.5, 'rgba(180,190,230,.1)'); g.addColorStop(1, 'rgba(180,190,230,0)');
      c.fillStyle = g; c.fillRect(-L.A, -90, L.A * 2, 180);
      c.fillStyle = '#fff';
      for (let i = 0; i < 260; i++) { c.globalAlpha = .2 + r() * .5; c.fillRect((r() - .5) * L.A * 2, (r() + r() + r() - 1.5) * 70, 1.4, 1.4); }
      c.restore(); c.globalAlpha = 1;
      const x = L.W * .68, y = L.A * .2, R = 95;               // a Terra
      brilhoRadial(c, x, y, R * 1.5, [110, 170, 255], .3);
      const oc = c.createLinearGradient(x - R, y - R, x + R, y + R);
      oc.addColorStop(0, '#5aa0e8'); oc.addColorStop(1, '#1a4a9a');
      c.fillStyle = oc; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip();
      const rt = rng(187);
      for (let i = 0; i < 7; i++) { c.fillStyle = i % 3 ? '#5a9a5a' : '#b09a64'; c.beginPath(); c.ellipse(x + (rt() - .5) * 1.6 * R, y + (rt() - .5) * 1.6 * R, 14 + rt() * 34, 10 + rt() * 22, rt() * 3, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineCap = 'round';
      for (let i = 0; i < 9; i++) {                             // faixas de nuvem
        const cy = y + (rt() - .5) * 1.7 * R, cx = x + (rt() - .5) * R, w = 30 + rt() * 60;
        c.lineWidth = 3 + rt() * 5; c.beginPath(); c.moveTo(cx - w, cy); c.quadraticCurveTo(cx, cy - 8 - rt() * 10, cx + w, cy + 4); c.stroke();
      }
      const k = (P.hora % 24) / 24, dx = R * (1.2 + Math.cos(TAU * k));   // o lado da noite
      c.fillStyle = 'rgba(2,4,12,.88)'; c.beginPath(); c.arc(x + dx, y - dx * .2, R * 1.06, 0, TAU); c.fill();
      c.restore();
      c.strokeStyle = 'rgba(140,190,255,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, R + 1, 0, TAU); c.stroke();
    },
    camadas: [
      { vel: 2, periodo: 3400, topo: .45,
        desenhar(c, P, L) {
          const r = rng(189), base = L.A * .7 + 10, pts = [];
          for (let x = 0; x < this.periodo; x += 100) pts.push([x, base - 30 - r() * 120 * (Math.sin(TAU * 2 * x / this.periodo) * .4 + .7)]);
          serra(c, pts, this.periodo, L.larg, L.A, tom(P, '#5e5e68', .3));
        } },
      { vel: 14, periodo: 2600, topo: .55,
        desenhar(c, P, L) {                                    // planície de crateras e uma base com as janelas acesas
          const hy = L.A * .7 + 40, f = onda(191, this.periodo, [[2, 14], [5, 6]]);
          terreno(c, L.larg, L.A, hy, f, tom(P, '#8c8c94', .15));
          const r = rng(193), escuro = tom(P, '#5a5a62', .1), borda = tom(P, '#c8c8d0', .1);
          for (let i = 0; i < 14; i++) {
            const x0 = r() * this.periodo, dy = 30 + r() * 200, w = 30 + r() * 90 * (dy / 230 + .3);
            repetir(this.periodo, L.larg, x0, x => {
              const y = hy + f(x) + dy;
              c.fillStyle = borda; c.beginPath(); c.ellipse(x, y - 2, w * 1.08, w * .28, 0, 0, TAU); c.fill();
              c.fillStyle = escuro; c.beginPath(); c.ellipse(x, y, w, w * .24, 0, 0, TAU); c.fill();
            });
          }
          repetir(this.periodo, L.larg, 1800, x => {
            const y = hy + f(x) + 60;
            c.fillStyle = tom(P, '#e8e8ee', .1); c.beginPath(); c.arc(x, y, 70, Math.PI, TAU); c.fill(); c.beginPath(); c.arc(x + 110, y, 44, Math.PI, TAU); c.fill();
            c.fillRect(x + 40, y - 22, 60, 22);
            c.fillStyle = css([255, 210, 140], .9);
            for (const a of [-2.6, -2.1, -1.6, -1.1, -.6]) c.fillRect(x + Math.cos(a) * 52 - 4, y + Math.sin(a) * 52 - 3, 8, 6);
            brilhoRadial(c, x + 20, y - 30, 120, [255, 200, 130], .2);
            c.fillStyle = tom(P, '#9a9aa2', .1); c.fillRect(x + 150, y - 120, 4, 120);
            c.beginPath(); c.ellipse(x + 152, y - 124, 26, 10, -.4, 0, TAU); c.fill();
          });
        } },
      { vel: 80, periodo: 2400, vivo: true,
        desenhar(c, P, L) {                                    // o chão bem perto: a borda de uma cratera e pedras
          const A = L.A, chao = tom(P, '#4a4a52', 0, .5), luz = tom(P, '#a8a8b0', 0, .5), per = this.periodo;
          c.fillStyle = chao; c.beginPath(); c.moveTo(-10, A + 10);
          for (let x = -10; x <= L.larg + 10; x += 10) c.lineTo(x, A - 130 + 30 * Math.sin(TAU * 3 * x / per) + 10 * Math.sin(TAU * 11 * x / per));
          c.lineTo(L.larg + 10, A + 10); c.fill();
          c.strokeStyle = luz; c.lineWidth = 3; c.beginPath();
          for (let x = -10; x <= L.larg + 10; x += 10) c.lineTo(x, A - 131 + 30 * Math.sin(TAU * 3 * x / per) + 10 * Math.sin(TAU * 11 * x / per));
          c.stroke();
          for (const [x0, w] of [[300, 50], [1000, 34], [1650, 70], [2100, 28]]) repetir(per, L.larg, x0, x => {
            const y = A - 120 + 30 * Math.sin(TAU * 3 * x / per) + 10 * Math.sin(TAU * 11 * x / per);
            c.fillStyle = chao; c.beginPath(); c.ellipse(x, y, w, w * .6, 0, Math.PI, TAU); c.fill();
            c.fillStyle = luz; c.beginPath(); c.ellipse(x - w * .2, y - w * .45, w * .5, w * .14, 0, Math.PI, TAU); c.fill();
          });
        } },
    ],
    vivos(c, P, L, t) {
      const p = ciclo(t, 95) / 60;                              // um satélite cruzando devagar
      if (p < 1) { c.fillStyle = `rgba(255,255,255,${.5 + .4 * Math.sin(t * 3)})`; c.fillRect(L.W * (-.05 + 1.1 * p), L.A * (.42 - .25 * p), 3, 3); }
    },
  };

  // ======================= CHUVA =======================
  const chuva = {
    id: 'chuva', nome: 'Chuva', horizonte: .66, semente: 195, semAstros: true, nuvens: false,
    tinta: P => {
      const Q = Luz.tingir(P, { topo: [58, 66, 80], meio: [86, 94, 108], horiz: [120, 126, 136], luz: [180, 192, 210] }, .6);
      Q.brilho = P.brilho * .72; Q.estrelas = 0; Q.sol = null; Q.lua = null; Q.sombra = .1;
      return Q;
    },
    ceu(c, P, L) {                                             // nuvens baixas e pesadas
      const r = rng(197);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = css(mix(P.topo, PRETO, .2 + r() * .2), .5);
        c.beginPath(); c.ellipse(r() * L.W, L.A * (.05 + r() * .3), 300 + r() * 300, 40 + r() * 40, 0, 0, TAU); c.fill();
      }
    },
    camadas: [
      { vel: 6, periodo: 2600, topo: .4,
        desenhar(c, P, L) {
          const hy = L.A * .66;
          terreno(c, L.larg, L.A, hy - 60, onda(199, this.periodo, [[2, 40], [5, 16]]), tom(P, '#6a7484', .6));
          const r = rng(201), cor = tom(P, '#525c6c', .5);
          c.fillStyle = cor;
          for (let x0 = 0; x0 < this.periodo;) { const w = 40 + r() * 70, h = 30 + r() * 110, xx = x0; repetir(this.periodo, L.larg, xx, x => c.fillRect(x, hy - h, w, h + 4)); x0 += w + r() * 60; }
          c.fillRect(-10, hy, L.larg + 20, L.A - hy);
        } },
      { vel: 30, periodo: 2400, topo: .45,
        desenhar(c, P, L) {                                    // a cidadezinha molhada, com as luzes borradas pela chuva
          const A = L.A, hy = A * .66 + 80, r = rng(203), per = this.periodo, cor = tom(P, '#3a4250', .25), noite = Math.max(P.noite, (1 - P.brilho) * .8);
          c.fillStyle = cor; c.fillRect(-10, hy, L.larg + 20, A - hy);
          const casas = [];
          for (let x = 0; x < per - 100;) { const w = 90 + r() * 130, h = 80 + r() * 200; casas.push([x, w, h, (r() * 1e6) | 0]); x += w + 10 + r() * 40; }
          for (const [x0, w, h, sd] of casas) repetir(per, L.larg, x0, x => {
            c.fillStyle = cor; c.fillRect(x, hy - h, w, h + 2);
            const rr = rng(sd);
            for (let i = 0; i < 4; i++) {
              const lx = x + 14 + rr() * (w - 28), ly = hy - h + 20 + rr() * (h - 40), cores = [[255, 200, 120], [255, 170, 110], [170, 210, 255]];
              const cl = cores[i % 3];
              if (noite > .2) brilhoRadial(c, lx, ly, 40 + rr() * 30, cl, .35 * noite);
              c.fillStyle = css(cl, .25 + .6 * noite); c.fillRect(lx - 5, ly - 6, 10, 12);
            }
          });
          for (let x0 = 200; x0 < per; x0 += 400) repetir(per, L.larg, x0, x => {   // postes com halo
            c.fillStyle = tom(P, '#22262e', .15); c.fillRect(x - 3, hy - 190, 6, 190); c.fillRect(x - 3, hy - 190, 26, 5);
            brilhoRadial(c, x + 20, hy - 180, 110, [255, 214, 150], .2 + .4 * noite);
            c.fillStyle = css([255, 224, 170], .5 + .5 * noite); c.fillRect(x + 14, hy - 186, 12, 6);
          });
          const g = c.createLinearGradient(0, hy, 0, A);               // reflexo no chão molhado
          g.addColorStop(0, css([255, 200, 140], .14 * noite + .04)); g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g; c.fillRect(-10, hy, L.larg + 20, A - hy);
        } },
      { vel: 140, periodo: 2000, vivo: true, sombras: [{ x: 500, w: 28 }, { x: 1500, w: 28 }],
        desenhar(c, P, L) {
          const A = L.A, cor = tom(P, '#141820', 0, .5);
          c.fillStyle = cor; c.fillRect(-10, A - 100, L.larg + 20, 110);
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => c.fillRect(x - 12, A * .1, 24, A * .9));
          // gotas no vidro: ficam paradas na janela, então desfazem o deslocamento da camada
          const t = L.t || 0, off = (t * this.vel) % this.periodo, r = rng(205);
          c.save(); c.translate(off, 0);
          for (let i = 0; i < 46; i++) {
            const lenta = r() < .7, x = r() * L.W, y = lenta ? r() * A : ciclo(r() * A + t * (40 + r() * 60), A + 40) - 20, s = 3 + r() * 6;
            c.fillStyle = css(mix(P.luz, BRANCO, .3), .22); c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
            c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x - s * .4, y - s * .5, s * .35, s * .35);
            if (!lenta) { c.fillStyle = css(mix(P.luz, BRANCO, .3), .1); c.fillRect(x - s * .3, y - 60, s * .6, 56); }
          }
          c.restore();
        } },
    ],
    vivos(c, P, L, t) {
      const r = rng(207);
      c.strokeStyle = css(mix(P.luz, BRANCO, .3), .28); c.lineWidth = 1.6; c.beginPath();
      for (let i = 0; i < 110; i++) {
        const v = .8 + r() * .4, x = ciclo(r() * L.W * 2 - t * 260 * v, L.W + 100) - 50, y = ciclo(r() * L.A + t * 900 * v, L.A + 80) - 40;
        c.moveTo(x, y); c.lineTo(x - 16, y + 44);
      }
      c.stroke();
    },
  };

  Cenas.TODAS.push(ipes, rio, aurora, lavanda, vilarejo, nuvens, lua, chuva);
  Object.assign(Cenas.aux, { copa, petalas, reflexo, aves });   // usados também no passeios.js
})();
