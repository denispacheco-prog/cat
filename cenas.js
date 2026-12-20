'use strict';
// As paisagens que passam pela janela. Cada uma tem camadas: as de trás são
// pintadas uma vez (a cada poucos minutos, quando a luz muda) e só deslizam; a
// da frente é desenhada a cada quadro. Tudo se repete num período fixo, sem emenda.
// Coordenadas: dentro da janela, x de 0 a L.W, y de 0 (alto) a L.A (parapeito).

const Cenas = (() => {
  const { mix, css } = Cor;
  const PRETO = [0, 0, 0], BRANCO = [255, 255, 255];
  const TAU = Math.PI * 2;

  function rng(seed) {
    return () => {
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  // Cor de um objeto da paisagem: escurece à noite e some na névoa do horizonte.
  function tomRgb(P, base, nevoa = 0, noite = .72, luzK = 0) {
    let c = mix(base, PRETO, Math.min(.92, P.noite * noite + (1 - P.brilho) * .25));
    if (luzK) c = mix(c, P.luz, luzK * P.brilho * (1 - P.noite));
    if (nevoa) c = mix(c, P.horiz, nevoa * (1 - P.noite * .35));
    return c;
  }
  const tom = (P, base, nevoa, noite, luzK) => css(tomRgb(P, base, nevoa, noite, luzK));
  // Ondulação periódica: soma de senos com número inteiro de voltas no período.
  function onda(seed, periodo, termos) {
    const r = rng(seed), fs = termos.map(([k, a]) => [k, a, r() * TAU]);
    return x => fs.reduce((s, [k, a, f]) => s + a * Math.sin(TAU * k * x / periodo + f), 0);
  }
  function terreno(c, larg, A, y, f, cor) {
    c.fillStyle = cor; c.beginPath(); c.moveTo(-10, A + 10);
    for (let x = -10; x <= larg + 10; x += 8) c.lineTo(x, y + f(x));
    c.lineTo(larg + 10, A + 10); c.closePath(); c.fill();
  }
  // Repete um objeto do período em todas as cópias visíveis da faixa.
  function repetir(periodo, larg, x, fn) { for (let k = -1; x + k * periodo < larg + 300; k++) fn(x + k * periodo); }
  // Serra contínua (montanhas, rochas): pontos de um período, repetidos.
  function serra(c, pontos, periodo, larg, A, cor) {
    c.fillStyle = cor; c.beginPath(); c.moveTo(-periodo, A + 10);
    for (let k = -1; k * periodo < larg + periodo; k++) for (const [x, y] of pontos) c.lineTo(x + k * periodo, y);
    c.lineTo(larg + periodo, A + 10); c.closePath(); c.fill();
  }
  function brilhoRadial(c, x, y, r, cor, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, css(cor, a)); g.addColorStop(1, css(cor, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const ciclo = (t, per) => ((t % per) + per) % per;

  // ---------- Céu (comum a todas, cada cena pode acrescentar) ----------
  function ceu(c, cena, P, L) {
    const A = L.A, W = L.W, hz = A * cena.horizonte;
    const g = c.createLinearGradient(0, 0, 0, A);
    g.addColorStop(0, css(P.topo)); g.addColorStop(.42 * cena.horizonte / .66, css(P.meio));
    g.addColorStop(cena.horizonte, css(P.horiz)); g.addColorStop(1, css(mix(P.horiz, PRETO, .3)));
    c.fillStyle = g; c.fillRect(0, 0, W, A);
    if (P.estrelas > .02) {
      const r = rng(cena.semente || 5);
      c.fillStyle = '#fff';
      for (let i = 0; i < 150; i++) {
        const x = r() * W, y = r() * hz * .92, s = r();
        c.globalAlpha = P.estrelas * (.25 + .6 * s) * (1 - y / hz * .5);
        c.fillRect(x, y, 1.2 + s * 1.8, 1.2 + s * 1.8);
      }
      c.globalAlpha = 1;
    }
    if (P.sol && !cena.semAstros) {
      const x = P.sol.x * W, y = P.sol.y * A, baixo = Math.max(0, 1 - (hz - y) / (A * .25));
      const corSol = mix([255, 248, 224], [255, 150, 90], baixo * .8);
      brilhoRadial(c, x, y, 340, corSol, .4);
      brilhoRadial(c, x, y, 120, corSol, .5);
      c.fillStyle = css(corSol); c.beginPath(); c.arc(x, y, 48, 0, TAU); c.fill();
    }
    if (P.lua && !cena.semAstros) {
      const x = P.lua.x * W, y = P.lua.y * A;
      brilhoRadial(c, x, y, 300, [201, 212, 255], .22);
      c.fillStyle = '#f3efe0'; c.beginPath(); c.arc(x, y, 42, 0, TAU); c.fill();
      c.fillStyle = 'rgba(200,192,170,.55)';
      for (const [dx, dy, r] of [[-14, -10, 10], [12, 14, 7], [8, -16, 4.5], [-6, 18, 4]]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill(); }
    }
    // nuvens altas, quase paradas (pintadas no céu)
    if (cena.nuvens !== false) {
      const r = rng((cena.semente || 5) + 9);
      for (let i = 0; i < 4; i++) {
        const x = r() * W, y = hz * (.2 + r() * .45), w = 160 + r() * 260;
        c.fillStyle = css(mix(mix(P.meio, P.topo, .5), BRANCO, .25 * P.brilho * (1 - P.noite)), .55);
        c.beginPath(); c.ellipse(x, y, w, 14 + r() * 8, 0, 0, TAU); c.fill();
        c.fillStyle = css(P.luz, .22 + .15 * P.brilho);
        c.beginPath(); c.ellipse(x + w * .1, y - 6, w * .7, 5, 0, 0, TAU); c.fill();
      }
    }
    if (cena.ceu) cena.ceu(c, P, L);
  }

  // ======================= CIDADE =======================
  const cidade = {
    id: 'cidade', nome: 'Cidade', horizonte: .7, semente: 11, sons: [[140, 0]],
    camadas: [
      { vel: 9, periodo: 2100, topo: .3, antenas: [],
        desenhar(c, P, L) {
          const r = rng(7), hy = L.A * .7 + 40, cor = tom(P, '#55648a', .6);
          const pr = [];
          for (let x = 0; x < this.periodo;) { const w = 50 + r() * 90, h = 70 + r() * 280; pr.push([x, w, h, r()]); x += w + r() * 16; }
          this.antenas = pr.filter(b => b[3] > .82).map(([x, w, h]) => [x + w / 2, hy - h - 64]);
          c.fillStyle = cor; c.fillRect(-10, hy, L.larg + 20, L.A - hy);
          for (const [x0, w, h, q] of pr) repetir(this.periodo, L.larg, x0, x => {
            c.fillStyle = cor; c.fillRect(x, hy - h, w, h + 2);
            if (q > .82) c.fillRect(x + w / 2 - 2, hy - h - 62, 4, 62);
            if (P.noite > .05) {
              const rr = rng(q * 1e9 | 0);
              c.fillStyle = css([255, 213, 138], .5 * P.noite);
              for (let i = 0; i < 7; i++) c.fillRect(x + 6 + rr() * (w - 12), hy - h + 12 + rr() * (h - 20), 4, 5);
            }
          });
        } },
      { vel: 34, periodo: 2300, topo: .3,
        desenhar(c, P, L) {
          const r = rng(21), A = L.A, cor = tom(P, '#2b3650', .22), lado = tom(P, '#43547a', .2, .72, .25);
          const pr = [];
          for (let x = 0; x < this.periodo;) { const w = 130 + r() * 150, h = 330 + r() * 520; pr.push([x, w, h, r(), r()]); x += w + 12 + r() * 50; }
          for (const [x0, w, h, q, q2] of pr) repetir(this.periodo, L.larg, x0, x => {
            const topo = A - h, rr = rng(q * 1e9 | 0);
            c.fillStyle = cor; c.fillRect(x, topo, w, h);
            if (q > .5) c.fillRect(x + w * .2, topo - 90, w * .6, 92);
            if (q2 > .62) { c.fillRect(x + w * .6, topo - 52, 40, 34); c.fillRect(x + w * .6 + 4, topo - 18, 4, 18); c.fillRect(x + w * .6 + 32, topo - 18, 4, 18); }
            else if (q2 < .18) c.fillRect(x + w * .3, topo - 120, 5, 120);
            c.fillStyle = lado; c.fillRect(x, topo, 5, h);
            c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + w * .78, topo, w * .22, h);
            const cols = Math.floor((w - 24) / 34), lin = Math.floor((h - 50) / 46);
            for (let i = 0; i < cols; i++) for (let j = 0; j < lin; j++) {
              const v = rr(), jx = x + 14 + i * 34, jy = topo + 24 + j * 46;
              if (P.noite > .1 && v < .34) c.fillStyle = css([255, 207, 122], (.45 + .5 * rr()) * P.noite);
              else if (P.noite > .1 && v < .4) c.fillStyle = css([168, 216, 255], .6 * P.noite);
              else c.fillStyle = css(mix(P.meio, P.luz, .2 + .5 * (v > .85)), (.14 + .24 * rr()) * (1 - P.noite) + .05);
              c.fillRect(jx, jy, 16, 24);
            }
          });
        } },
      { vel: 150, periodo: 1800, vivo: true, sombras: [{ x: 300, w: 30 }, { x: 900, w: 30 }, { x: 1500, w: 30 }],
        desenhar(c, P, L) {
          const A = L.A, cor = tom(P, '#1a2030', 0, .6);
          c.fillStyle = cor; c.strokeStyle = cor;
          c.fillRect(-10, A - 110, L.larg + 20, 120);
          c.fillRect(-10, A - 165, L.larg + 20, 9);
          for (let x = 20; x < L.larg; x += 90) c.fillRect(x, A - 165, 7, 58);
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => {
            c.fillRect(x - 13, A * .2, 26, A * .8);
            c.fillRect(x - 72, A * .22, 144, 11);
            c.fillRect(x - 66, A * .22 - 16, 8, 16); c.fillRect(x + 58, A * .22 - 16, 8, 16);
          });
          c.lineWidth = 3; c.beginPath();
          for (let k = -1; 300 + k * 600 < L.larg + 600; k++) for (const d of [-62, 62]) {
            const x0 = 300 + k * 600 + d, y = A * .22 - 16;
            c.moveTo(x0, y); c.quadraticCurveTo(x0 + 300, y + 70, x0 + 600, y);
          }
          c.stroke();
        } },
    ],
    vivos(c, P, L, t, offs) {
      const far = this.camadas[0];
      if (P.noite > .2) for (const [ax, ay] of far.antenas) repetir(far.periodo, L.W + 200, ax, x => {
        const sx = x - offs[0];
        if (sx < -20 || sx > L.W + 20) return;
        const a = (Math.sin(t * 2.6 + ax) > .2 ? 1 : .15) * P.noite;
        brilhoRadial(c, sx, ay, 14, [255, 80, 80], .5 * a);
        c.fillStyle = css([255, 90, 90], a); c.fillRect(sx - 2.5, ay - 2.5, 5, 5);
      });
      if (P.noite > .5) {                               // avião ao longe, piscando
        const p = ciclo(t, 140) / 50;
        if (p < 1) {
          const x = L.W * (1.1 - 1.25 * p), y = L.A * .16 + 30 * Math.sin(p * 3);
          c.fillStyle = Math.sin(t * 6) > .6 ? '#ff6a6a' : 'rgba(255,255,255,.85)'; c.fillRect(x, y, 4, 4);
        }
      }
    },
  };

  // ======================= CAMPO =======================
  const campo = {
    id: 'campo', nome: 'Campo', horizonte: .62, semente: 23, sons: [[75, 0]],
    camadas: [
      { vel: 5, periodo: 2600, topo: .35,
        desenhar(c, P, L) {
          const hy = L.A * .62;
          terreno(c, L.larg, L.A, hy - 90, onda(3, this.periodo, [[2, 60], [5, 30], [11, 12]]), tom(P, '#7f9ec2', .65));
          terreno(c, L.larg, L.A, hy - 20, onda(4, this.periodo, [[3, 40], [7, 18], [13, 6]]), tom(P, '#6b8f7a', .45, .72, .1));
        } },
      { vel: 26, periodo: 2400, topo: .5,
        desenhar(c, P, L) {
          const hy = L.A * .62 + 70, f = onda(5, this.periodo, [[2, 30], [4, 18], [9, 6]]);
          terreno(c, L.larg, L.A, hy, f, tom(P, '#76a04a', .15, .72, .18));
          terreno(c, L.larg, L.A, hy + 90, x => f(x) * .6 + 8 * Math.sin(TAU * 6 * x / this.periodo), tom(P, '#8bb45a', .1, .72, .2));
          terreno(c, L.larg, L.A, hy + 190, x => f(x) * .3, tom(P, '#6c9a44', .05, .72, .15));
          const r = rng(41), arvore = tom(P, '#3f6a34', .1), tronco = tom(P, '#4a3a28', .1);
          for (let i = 0; i < 11; i++) {
            const x0 = r() * this.periodo, s = .6 + r() * .7, perto = r() * 120;
            repetir(this.periodo, L.larg, x0, x => {
              const y = hy + f(x) + perto;
              c.fillStyle = tronco; c.fillRect(x - 4 * s, y - 40 * s, 8 * s, 42 * s);
              c.fillStyle = arvore;
              for (const [dx, dy, rr] of [[0, -62, 30], [-22, -48, 22], [22, -46, 24], [0, -84, 20]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, rr * s, 0, TAU); c.fill(); }
            });
          }
          repetir(this.periodo, L.larg, 1300, x => {                 // casinha
            const y = hy + f(x) + 40;
            c.fillStyle = tom(P, '#d8c8a8', .1, .75, .2); c.fillRect(x, y - 70, 120, 70);
            c.fillStyle = tom(P, '#8a3a2a', .1); c.beginPath(); c.moveTo(x - 12, y - 68); c.lineTo(x + 60, y - 120); c.lineTo(x + 132, y - 68); c.fill();
            c.fillStyle = P.noite > .3 ? css([255, 207, 122], .4 + .6 * P.noite) : tom(P, '#3a4a5a', .1);
            c.fillRect(x + 22, y - 50, 22, 22); c.fillRect(x + 76, y - 50, 22, 22);
            if (P.noite > .3) brilhoRadial(c, x + 60, y - 40, 90, [255, 200, 120], .25 * P.noite);
          });
          const fardo = tom(P, '#c9a24a', .1, .72, .2);
          for (const x0 of [400, 520, 1800]) repetir(this.periodo, L.larg, x0, x => {
            c.fillStyle = fardo; c.beginPath(); c.arc(x, hy + f(x) + 150, 22, 0, TAU); c.fill();
          });
        } },
      { vel: 140, periodo: 2600, vivo: true, sombras: [{ x: 700, w: 170 }, { x: 2000, w: 170 }],
        desenhar(c, P, L) {
          const A = L.A, chao = tom(P, '#24361e', 0, .62), escuro = tom(P, '#16220f', 0, .6);
          if (!this.capim) { const r = rng(77); this.capim = Array.from({ length: 260 }, () => [r() * this.periodo, 30 + r() * 70, (r() - .5) * 30]); }
          c.fillStyle = chao; c.fillRect(-10, A - 130, L.larg + 20, 140);
          c.fillStyle = escuro;
          for (let x = 30; x < L.larg; x += 130) c.fillRect(x, A - 240, 12, 120);
          c.fillRect(-10, A - 222, L.larg + 20, 3); c.fillRect(-10, A - 180, L.larg + 20, 3);
          c.strokeStyle = chao; c.lineWidth = 3; c.beginPath();
          for (const [x0, h, l] of this.capim) repetir(this.periodo, L.larg, x0, x => { c.moveTo(x, A - 120); c.quadraticCurveTo(x + l * .3, A - 120 - h * .6, x + l, A - 120 - h); });
          c.stroke();
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => {
            c.fillStyle = escuro; c.fillRect(x - 22, A * .4, 44, A * .6);
            for (const [dx, dy, rr] of [[0, .3, 170], [-120, .38, 120], [120, .36, 130], [-40, .2, 120], [70, .22, 110]]) { c.beginPath(); c.arc(x + dx, A * dy, rr, 0, TAU); c.fill(); }
          });
        } },
    ],
    vivos(c, P, L, t, offs) {
      if (P.noite < .5 && P.brilho > .6) {                // passarinhos
        const p = ciclo(t, 75) / 30;
        if (p < 1) {
          c.strokeStyle = css(mix(P.topo, PRETO, .6), .8); c.lineWidth = 2.5; c.beginPath();
          for (let i = 0; i < 5; i++) {
            const x = L.W * (1.15 - 1.3 * p) + i * 34 + (i % 2) * 10, y = L.A * .22 + i * 12 + 8 * Math.sin(t + i), a = 7 * Math.sin(t * 9 + i);
            c.moveTo(x - 10, y - a); c.quadraticCurveTo(x - 4, y - 2, x, y); c.quadraticCurveTo(x + 4, y - 2, x + 10, y - a);
          }
          c.stroke();
        }
      }
      if (P.noite > .5) {                                 // vaga-lumes
        const r = rng(88);
        for (let i = 0; i < 26; i++) {
          const x = ciclo(r() * 2600 - offs[1] * .9, L.W + 200) - 100, y = L.A * (.72 + r() * .18) + 10 * Math.sin(t * .7 + i);
          const a = Math.max(0, Math.sin(t * (1 + r()) + i * 2)) * P.noite;
          if (a > .05) { brilhoRadial(c, x, y, 16, [220, 255, 140], .45 * a); c.fillStyle = css([235, 255, 170], a); c.fillRect(x - 2, y - 2, 4, 4); }
        }
      }
    },
  };

  // ======================= LITORAL =======================
  const litoral = {
    id: 'litoral', nome: 'Litoral', horizonte: .56, semente: 31, sons: [[60, 0]],
    ceu(c, P, L) {
      const hy = L.A * .56, g = c.createLinearGradient(0, hy, 0, L.A);
      g.addColorStop(0, css(mix(P.horiz, [30, 70, 120], .28)));
      g.addColorStop(.4, css(mix(mix(P.meio, P.topo, .4), [20, 60, 100], .5)));
      g.addColorStop(1, css(mix(P.topo, [10, 30, 60], .5)));
      c.fillStyle = g; c.fillRect(0, hy, L.W, L.A - hy);
      c.fillStyle = css(P.horiz, .6); c.fillRect(0, hy - 1, L.W, 3);
    },
    camadas: [
      { vel: 4, periodo: 3000, topo: .45, farol: [1900, 0],
        desenhar(c, P, L) {
          const hy = L.A * .56 + 2, cor = tom(P, '#3c5a6c', .6);
          c.fillStyle = cor;
          for (const [x0, w, h] of [[200, 380, 46], [700, 220, 26], [1700, 460, 60], [2500, 260, 34]]) repetir(this.periodo, L.larg, x0, x => {
            c.beginPath(); c.moveTo(x, hy); c.quadraticCurveTo(x + w * .3, hy - h * 1.6, x + w * .55, hy - h); c.quadraticCurveTo(x + w * .8, hy - h * .5, x + w, hy); c.fill();
          });
          this.farol = [1900, hy - 100];
          repetir(this.periodo, L.larg, 1900, x => { c.fillRect(x - 7, hy - 96, 14, 60); c.fillRect(x - 10, hy - 104, 20, 10); });
        } },
      { vel: 18, periodo: 2600, topo: .48,
        desenhar(c, P, L) {
          const hy = L.A * .56, casco = tom(P, '#2a3440', .2), vela = css(mix(mix([244, 239, 228], PRETO, P.noite * .6), P.luz, .3));
          for (const [x0, dy, s] of [[300, 50, 1], [1100, 110, 1.4], [1900, 30, .7], [2300, 160, 1.8]]) repetir(this.periodo, L.larg, x0, x => {
            const y = hy + dy;
            c.fillStyle = casco; c.beginPath(); c.moveTo(x - 40 * s, y); c.lineTo(x + 46 * s, y); c.lineTo(x + 34 * s, y + 12 * s); c.lineTo(x - 30 * s, y + 12 * s); c.fill();
            c.fillRect(x - 1.5 * s, y - 92 * s, 3 * s, 92 * s);
            c.fillStyle = vela; c.beginPath(); c.moveTo(x + 3 * s, y - 88 * s); c.lineTo(x + 40 * s, y - 6 * s); c.lineTo(x + 3 * s, y - 6 * s); c.fill();
            c.beginPath(); c.moveTo(x - 4 * s, y - 70 * s); c.lineTo(x - 28 * s, y - 8 * s); c.lineTo(x - 4 * s, y - 8 * s); c.fill();
          });
          c.fillStyle = tom(P, '#26343c', .2);
          for (const x0 of [700, 1500]) repetir(this.periodo, L.larg, x0, x => { c.beginPath(); c.ellipse(x, hy + 170, 90, 30, 0, Math.PI, TAU); c.fill(); });
        } },
      { vel: 120, periodo: 2000, vivo: true, sombras: [{ x: 520, w: 50 }, { x: 1460, w: 50 }],
        desenhar(c, P, L) {
          const A = L.A, t = L.t || 0;
          c.fillStyle = tom(P, '#cdb48a', 0, .78, .15); c.fillRect(-10, A - 250, L.larg + 20, 260);
          c.fillStyle = tom(P, '#a89070', 0, .78); c.fillRect(-10, A - 250, L.larg + 20, 26);
          c.strokeStyle = css(mix(BRANCO, P.luz, .3), .55 * (1 - P.noite * .5)); c.lineWidth = 4; c.beginPath();
          for (let x = -10; x < L.larg + 10; x += 12) c.lineTo(x, A - 252 + 5 * Math.sin(TAU * 26 * x / this.periodo + t * 1.3));
          c.stroke();
          const tronco = tom(P, '#151a1e', 0, .5);
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x - 20, x => {
            c.strokeStyle = tronco; c.lineWidth = 24; c.lineCap = 'round';
            c.beginPath(); c.moveTo(x, A - 120); c.quadraticCurveTo(x + 10, A * .5, x + 50, A * .34); c.stroke();
            c.fillStyle = tronco;
            const tx = x + 50, ty = A * .34;
            for (const [ang, comp] of [[-2.7, 210], [-2.2, 190], [-1.5, 150], [-.8, 200], [-.3, 220], [.25, 170], [2.9, 170]]) {
              const ex = tx + Math.cos(ang) * comp, ey = ty + Math.sin(ang) * comp * .6 + 60;
              c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + ex) / 2, ty + Math.sin(ang) * comp * .5 - 40, ex, ey);
              c.quadraticCurveTo((tx + ex) / 2, ty + Math.sin(ang) * comp * .5 - 10, tx, ty + 6); c.fill();
            }
          });
          c.fillStyle = tronco; c.fillRect(-10, A - 110, L.larg + 20, 120);
        } },
    ],
    vivos(c, P, L, t, offs) {
      const astro = P.sol || P.lua;
      if (astro) {                                         // brilho do sol ou da lua no mar
        const hy = L.A * .56, x0 = astro.x * L.W;
        for (let i = 0; i < 30; i++) {
          const y = hy + 8 + i * i * .42, w = 10 + i * 2.2, a = (.25 + .35 * Math.sin(t * 2.2 + i * 1.7)) * (P.sol ? .9 : .6);
          if (y > L.A - 250) break;
          c.fillStyle = css(mix(P.luz, BRANCO, .4), Math.max(0, a)); c.fillRect(x0 - w / 2 + 14 * Math.sin(i * 2.3 + t * .4), y, w, 2.5);
        }
      }
      if (P.noite > .3) {                                  // farol girando
        const far = this.camadas[0], [fx, fy] = far.farol;
        repetir(far.periodo, L.W + 400, fx, x => {
          const sx = x - offs[0];
          if (sx < -400 || sx > L.W + 400) return;
          const ang = Math.sin(t * .7) * 1.2 + Math.PI, a = .22 * P.noite * (.5 + .5 * Math.abs(Math.cos(t * .7)));
          c.save(); c.translate(sx, fy); c.rotate(ang);
          const g = c.createLinearGradient(0, 0, 500, 0); g.addColorStop(0, `rgba(255,240,200,${a})`); g.addColorStop(1, 'rgba(255,240,200,0)');
          c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(500, -40); c.lineTo(500, 40); c.fill(); c.restore();
          c.fillStyle = `rgba(255,240,200,${.6 + .4 * P.noite})`; c.fillRect(sx - 4, fy - 4, 8, 8);
        });
      }
      if (P.noite < .4) {                                  // gaivotas
        const p = ciclo(t, 60) / 26;
        if (p < 1) {
          c.strokeStyle = css(mix(BRANCO, P.horiz, .3), .9); c.lineWidth = 3; c.beginPath();
          for (let i = 0; i < 2; i++) { const x = L.W * (-.1 + 1.2 * p) + i * 60, y = L.A * .3 + i * 30, a = 10 * Math.sin(t * 5 + i); c.moveTo(x - 14, y - a); c.quadraticCurveTo(x - 5, y - 3, x, y); c.quadraticCurveTo(x + 5, y - 3, x + 14, y - a); }
          c.stroke();
        }
      }
    },
  };

  // ======================= MONTANHAS =======================
  function picos(seed, periodo, base, alt, n) {
    const r = rng(seed), pts = [], ps = [];
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * periodo / n + (r() - .5) * periodo / n * .4, h = alt * (.55 + r() * .45);
      ps.push([x, base - h, h]);
    }
    for (let i = 0; i < n; i++) {
      const [x, y, h] = ps[i], prox = ps[(i + 1) % n], nx = prox[0] + (i === n - 1 ? periodo : 0);
      pts.push([x, y]);
      const vx = (x + nx) / 2 + (r() - .5) * 40, vy = base - Math.min(h, prox[2]) * (.2 + r() * .25);
      pts.push([x + (vx - x) * .4, y + (vy - y) * .5 + (r() - .5) * 20], [vx, vy]);
    }
    return { pts, ps };
  }
  const montanhas = {
    id: 'montanhas', nome: 'Montanhas', horizonte: .6, semente: 47,
    camadas: [
      { vel: 3, periodo: 3200, topo: .15,
        desenhar(c, P, L) {
          const base = L.A * .62, { pts, ps } = picos(51, this.periodo, base, L.A * .42, 6);
          serra(c, pts, this.periodo, L.larg, L.A, tom(P, '#6e86a8', .45));
          const neve = css(mix(tomRgb(P, [236, 243, 255], .2, .5), P.luz, .3));
          c.fillStyle = neve;
          for (const [x0, y, h] of ps) repetir(this.periodo, L.larg, x0, x => {
            const d = h * .28;
            c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * .9, y + d); c.lineTo(x + d * .45, y + d * .8); c.lineTo(x + d * .1, y + d * 1.1);
            c.lineTo(x - d * .3, y + d * .85); c.lineTo(x - d * .75, y + d); c.closePath(); c.fill();
          });
        } },
      { vel: 22, periodo: 2400, topo: .45,
        desenhar(c, P, L) {
          const hy = L.A * .62 + 40, f = onda(57, this.periodo, [[2, 40], [5, 16]]);
          terreno(c, L.larg, L.A, hy, f, tom(P, '#d4e0ee', .25, .55, .2));
          const r = rng(59), pinho = tom(P, '#203c34', .2);
          c.fillStyle = pinho;
          for (let i = 0; i < 70; i++) {
            const x0 = r() * this.periodo, s = .5 + r() * .7, dy = r() * 160;
            repetir(this.periodo, L.larg, x0, x => {
              const y = hy + f(x) + dy;
              for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y - (60 + k * -18) * s - 30 * s); c.lineTo(x - (22 - k * 5) * s, y - k * 18 * s); c.lineTo(x + (22 - k * 5) * s, y - k * 18 * s); c.fill(); }
            });
          }
          repetir(this.periodo, L.larg, 1100, x => {
            const y = hy + f(x) + 70;
            c.fillStyle = tom(P, '#5a3e2c', .15); c.fillRect(x, y - 60, 110, 60); c.fillRect(x + 78, y - 100, 14, 30);
            c.fillStyle = tom(P, '#e8f0fa', .15, .5, .2); c.beginPath(); c.moveTo(x - 14, y - 56); c.lineTo(x + 55, y - 104); c.lineTo(x + 124, y - 56); c.fill();
            c.fillStyle = P.noite > .3 ? css([255, 200, 120], .5 + .5 * P.noite) : tom(P, '#3a4a5a', .1); c.fillRect(x + 20, y - 40, 20, 20);
            if (P.noite > .3) brilhoRadial(c, x + 30, y - 30, 80, [255, 190, 110], .3 * P.noite);
          });
        } },
      { vel: 125, periodo: 2200, vivo: true, sombras: [{ x: 420, w: 120 }, { x: 1520, w: 120 }],
        desenhar(c, P, L) {
          const A = L.A, pinho = tom(P, '#101c18', 0, .5), neve = tom(P, '#c8d6e6', 0, .55, .2);
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => {
            c.fillStyle = pinho;
            for (let k = 0; k < 7; k++) {
              const y = A * (.12 + k * .11), w = 70 + k * 30;
              c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x - w, y + 120); c.lineTo(x + w, y + 120); c.fill();
            }
            c.fillStyle = neve;
            for (let k = 1; k < 7; k += 2) { const y = A * (.12 + k * .11), w = 70 + k * 30; c.fillRect(x - w * .8, y + 112, w * .7, 7); }
          });
          c.fillStyle = neve; c.beginPath(); c.moveTo(-10, A + 10);
          for (let x = -10; x <= L.larg + 10; x += 10) c.lineTo(x, A - 150 + 14 * Math.sin(TAU * 5 * x / this.periodo) + 8 * Math.sin(TAU * 11 * x / this.periodo));
          c.lineTo(L.larg + 10, A + 10); c.fill();
          c.fillStyle = pinho; for (let x = 60; x < L.larg; x += 220) c.fillRect(x, A - 230, 9, 90);
        } },
    ],
    vivos(c, P, L, t) {                                     // neve caindo, puxada pelo vento do trem
      const r = rng(61);
      c.fillStyle = css(mix(BRANCO, P.luz, .3), .85);
      for (let i = 0; i < 80; i++) {
        const v = .5 + r(), x = ciclo(r() * 3000 - t * 110 * v, L.W + 40) - 20, y = ciclo(r() * L.A + t * 45 * v, L.A + 20) - 10, s = 2 + r() * 3.5;
        c.beginPath(); c.arc(x + 6 * Math.sin(t + i), y, s, 0, TAU); c.fill();
      }
    },
  };

  // ======================= FUNDO DO MAR =======================
  const mar = {
    id: 'mar', nome: 'Fundo do mar', horizonte: .82, semente: 67, semAstros: true, nuvens: false,
    tinta: P => {
      const Q = Luz.tingir(P, { topo: [70, 190, 210], meio: [18, 112, 142], horiz: [10, 58, 90], luz: [143, 232, 239] }, .7);
      Q.estrelas = 0;
      return Q;
    },
    ceu(c, P, L) {
      const a = .09 * (1 - P.noite * .8);
      c.fillStyle = css(mix(P.luz, BRANCO, .5), a);
      for (const [x, w] of [[120, 70], [330, 50], [520, 90], [760, 60]]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x - 180 + w * 1.6, L.A); c.lineTo(x - 260, L.A); c.fill(); }
      const r = rng(69); c.fillStyle = css(BRANCO, .25);
      for (let i = 0; i < 60; i++) c.fillRect(r() * L.W, r() * L.A, 2, 2);
    },
    camadas: [
      { vel: 6, periodo: 2800, topo: .5,
        desenhar(c, P, L) {
          const r = rng(71), base = L.A * .8, pts = [];
          for (let x = 0; x < this.periodo; x += 70) pts.push([x, base - 40 - r() * 160 * (Math.sin(x / 300) * .5 + .7)]);
          serra(c, pts, this.periodo, L.larg, L.A, tom(P, '#1e5468', .6, .5));
          c.strokeStyle = tom(P, '#245e5a', .55, .5); c.lineWidth = 6;
          for (const x0 of [200, 650, 1500, 2300]) repetir(this.periodo, L.larg, x0, x => { c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x - 30, base - 140, x + 10, base - 300); c.stroke(); });
        } },
      { vel: 24, periodo: 2400, topo: .6,
        desenhar(c, P, L) {
          const hy = L.A * .84, f = onda(73, this.periodo, [[3, 22], [7, 10]]);
          terreno(c, L.larg, L.A, hy, f, tom(P, '#8a9a7c', .2, .55));
          const r = rng(79), rocha = tom(P, '#3c5a58', .15, .55);
          for (let i = 0; i < 9; i++) {
            const x0 = r() * this.periodo, w = 60 + r() * 90, tipo = r(), cor = ['#ff8a7a', '#ffb347', '#c58bff', '#ff6aa0', '#7fe3c0'][i % 5];
            repetir(this.periodo, L.larg, x0, x => {
              const y = hy + f(x) + 10;
              c.fillStyle = rocha; c.beginPath(); c.ellipse(x, y, w, w * .45, 0, Math.PI, TAU); c.fill();
              const cc = tom(P, cor, .15, .55, .1);
              if (tipo < .4) {                              // coral galhado
                c.strokeStyle = cc; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();
                for (let k = -2; k <= 2; k++) { const bx = x + k * 14; c.moveTo(bx, y - w * .4); c.quadraticCurveTo(bx + k * 10, y - w * .9, bx + k * 18, y - w * 1.25); c.moveTo(bx + k * 6, y - w * .8); c.lineTo(bx + k * 6 + 16, y - w * 1.05); }
                c.stroke();
              } else if (tipo < .7) {                       // leque
                c.fillStyle = cc; c.globalAlpha = .85; c.beginPath(); c.ellipse(x, y - w * .45, w * .7, w * .75, 0, Math.PI, TAU); c.fill(); c.globalAlpha = 1;
                c.strokeStyle = tom(P, '#2a2030', .1, .5); c.lineWidth = 2; c.beginPath();
                for (let k = -3; k <= 3; k++) { c.moveTo(x, y - w * .45); c.lineTo(x + k * w * .2, y - w * 1.1); }
                c.stroke();
              } else {                                      // anêmona
                c.strokeStyle = cc; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
                for (let k = -4; k <= 4; k++) { c.moveTo(x + k * 5, y - w * .4); c.quadraticCurveTo(x + k * 9, y - w * .7, x + k * 13 + 6, y - w * .85); }
                c.stroke();
              }
            });
          }
        } },
      { vel: 110, periodo: 2000, vivo: true, sombras: [{ x: 200, w: 40 }, { x: 1200, w: 40 }],
        desenhar(c, P, L) {
          const A = L.A, t = L.t || 0, alga = tom(P, '#1d6a4c', 0, .55, .05), arco = tom(P, '#0c1a20', 0, .4);
          c.strokeStyle = alga; c.lineCap = 'round';
          for (const [x0, alt, gros] of [[480, .62, 16], [560, .4, 11], [900, .55, 14], [1500, .7, 17], [1620, .45, 12], [1840, .5, 13]]) repetir(this.periodo, L.larg, x0, x => {
            const topo = A * (1 - alt), b = Math.sin(t * .8 + x0) * 40;
            c.lineWidth = gros; c.beginPath(); c.moveTo(x, A); c.bezierCurveTo(x - 30, A - (A - topo) * .4, x + 30 + b * .5, A - (A - topo) * .7, x + b, topo); c.stroke();
            c.fillStyle = alga;
            for (let k = 1; k < 5; k++) { const yy = A - (A - topo) * k / 5, xx = x + b * k / 5; c.beginPath(); c.ellipse(xx + 18, yy, 28, 8, -.6 + Math.sin(t + k) * .2, 0, TAU); c.fill(); }
          });
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => {   // costelas do túnel de vidro
            c.fillStyle = arco; c.fillRect(x - 11, 0, 22, A);
            c.fillStyle = css(P.luz, .25); c.fillRect(x - 11, 0, 3, A);
          });
        } },
    ],
    vivos(c, P, L, t, offs) {
      for (const [seed, n, cor, y0, vel] of [[81, 9, [255, 179, 71], .35, 30], [83, 12, [127, 227, 234], .55, 22]]) {
        const r = rng(seed), cx = ciclo(-t * vel + seed * 40, L.W + 600) - 300;
        c.fillStyle = css(tomRgb(P, cor, .1, .5));
        for (let i = 0; i < n; i++) {
          const x = cx + (r() - .5) * 180, y = L.A * y0 + (r() - .5) * 120 + 8 * Math.sin(t * 1.5 + i);
          c.beginPath(); c.ellipse(x, y, 11, 5, 0, 0, TAU); c.fill();
          c.beginPath(); c.moveTo(x + 9, y); c.lineTo(x + 19, y - 6 + 2 * Math.sin(t * 9 + i)); c.lineTo(x + 19, y + 6 + 2 * Math.sin(t * 9 + i)); c.fill();
        }
      }
      const r = rng(89); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const x = ciclo(r() * 2000 - offs[1], L.W + 40) - 20, y = ciclo(r() * L.A - t * (30 + r() * 30), L.A), s = 3 + r() * 5;
        c.beginPath(); c.arc(x + 5 * Math.sin(t * 2 + i), y, s, 0, TAU); c.stroke();
      }
      if (P.noite > .3) {                                    // águas-vivas
        const rj = rng(97);
        for (let i = 0; i < 4; i++) {
          const x = ciclo(rj() * 2400 - offs[1] * .6, L.W + 200) - 100, y = L.A * (.2 + rj() * .35) + 30 * Math.sin(t * .5 + i), pul = 1 + .12 * Math.sin(t * 2.2 + i);
          const cor = i % 2 ? [199, 155, 255] : [127, 227, 234], a = P.noite;
          brilhoRadial(c, x, y, 70, cor, .25 * a);
          c.fillStyle = css(cor, .85 * a); c.beginPath(); c.ellipse(x, y, 26 * pul, 20 / pul, 0, Math.PI, TAU); c.fill();
          c.strokeStyle = css(cor, .55 * a); c.lineWidth = 2; c.beginPath();
          for (let k = -2; k <= 2; k++) { c.moveTo(x + k * 9, y); c.quadraticCurveTo(x + k * 9 + 8 * Math.sin(t * 2 + k), y + 30, x + k * 9, y + 60); }
          c.stroke();
        }
      }
    },
  };

  // ======================= PLANETA =======================
  const planeta = {
    id: 'planeta', nome: 'Planeta', horizonte: .66, semente: 101, semAstros: true,
    tinta: P => {
      const Q = Luz.tingir(P, { topo: [42, 15, 74], meio: [122, 58, 138], horiz: [255, 154, 114], luz: [255, 184, 216] }, .5);
      Q.estrelas = Math.max(P.estrelas, .35);
      return Q;
    },
    ceu(c, P, L) {
      const x = L.W * .7, y = L.A * .2, r = 150;
      c.save(); c.translate(x, y); c.rotate(-.25);
      c.strokeStyle = css(mix([244, 215, 176], PRETO, P.noite * .4), .75); c.lineWidth = 9;
      c.beginPath(); c.ellipse(0, 0, r * 1.75, r * .32, 0, Math.PI, TAU); c.stroke();
      c.restore();
      const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
      g.addColorStop(0, css(mix([238, 190, 140], P.luz, .2))); g.addColorStop(1, css(mix([150, 90, 80], PRETO, .3)));
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
      c.fillStyle = 'rgba(160,90,70,.35)';
      for (const [dy, h] of [[-70, 18], [-25, 26], [30, 14], [70, 22]]) c.fillRect(x - r, y + dy, r * 2, h);
      c.restore();
      c.save(); c.translate(x, y); c.rotate(-.25);
      c.strokeStyle = css(mix([244, 215, 176], PRETO, P.noite * .4), .9); c.lineWidth = 9;
      c.beginPath(); c.ellipse(0, 0, r * 1.75, r * .32, 0, 0, Math.PI); c.stroke();
      c.restore();
      brilhoRadial(c, L.W * .22, L.A * .34, 60, [150, 230, 230], .3);
      c.fillStyle = '#9fe6e0'; c.beginPath(); c.arc(L.W * .22, L.A * .34, 22, 0, TAU); c.fill();
    },
    camadas: [
      { vel: 4, periodo: 3000, topo: .45,
        desenhar(c, P, L) {
          const hy = L.A * .68, cor = tom(P, '#8a4a6a', .55);
          c.fillStyle = cor; c.fillRect(-10, hy, L.larg + 20, L.A - hy);
          for (const [x0, w, h] of [[150, 340, 120], [800, 200, 80], [1400, 420, 150], [2200, 260, 100], [2650, 180, 60]]) repetir(this.periodo, L.larg, x0, x => {
            c.beginPath(); c.moveTo(x, hy); c.lineTo(x + w * .15, hy - h); c.lineTo(x + w * .85, hy - h); c.lineTo(x + w, hy); c.fill();
          });
        } },
      { vel: 20, periodo: 2400, topo: .5,
        desenhar(c, P, L) {
          const hy = L.A * .74, f = onda(103, this.periodo, [[3, 30], [6, 14]]);
          terreno(c, L.larg, L.A, hy, f, tom(P, '#b9604c', .2, .7, .15));
          c.strokeStyle = css(P.luz, .25 * P.brilho); c.lineWidth = 3; c.beginPath();
          for (let x = -10; x <= L.larg + 10; x += 8) c.lineTo(x, hy + f(x));
          c.stroke();
          const r = rng(107), cristal = tom(P, '#5ad8e0', .15, .45, .1);
          for (let i = 0; i < 7; i++) {
            const x0 = r() * this.periodo, s = .6 + r() * .8;
            repetir(this.periodo, L.larg, x0, x => {
              const y = hy + f(x) + 20;
              if (P.noite > .3) brilhoRadial(c, x, y - 60 * s, 110 * s, [90, 216, 224], .25 * P.noite);
              c.fillStyle = cristal;
              for (const [dx, h, w] of [[0, 150, 22], [-26, 90, 16], [24, 110, 15], [44, 60, 12]]) {
                c.beginPath(); c.moveTo(x + dx * s - w * s, y); c.lineTo(x + dx * s - w * .6 * s, y - h * s); c.lineTo(x + dx * s, y - (h + 24) * s); c.lineTo(x + dx * s + w * .6 * s, y - h * s); c.lineTo(x + dx * s + w * s, y); c.fill();
              }
            });
          }
        } },
      { vel: 115, periodo: 2000, vivo: true, sombras: [{ x: 520, w: 70 }, { x: 1420, w: 70 }],
        desenhar(c, P, L) {
          const A = L.A, cor = tom(P, '#2e1426', 0, .5);
          c.fillStyle = cor;
          for (const s of this.sombras) repetir(this.periodo, L.larg, s.x, x => {
            c.beginPath(); c.moveTo(x - 40, A); c.lineTo(x - 30, A * .45); c.quadraticCurveTo(x - 50, A * .32, x - 10, A * .28);
            c.lineTo(x + 34, A * .3); c.quadraticCurveTo(x + 46, A * .36, x + 32, A * .48); c.lineTo(x + 44, A); c.fill();
          });
          c.beginPath(); c.moveTo(-10, A + 10);
          for (let x = -10; x <= L.larg + 10; x += 20) c.lineTo(x, A - 120 + 20 * Math.sin(TAU * 4 * x / this.periodo) + 12 * Math.sin(TAU * 9 * x / this.periodo));
          c.lineTo(L.larg + 10, A + 10); c.fill();
        } },
    ],
    vivos(c, P, L, t) {
      const p = ciclo(t, 23) / 1.3;                         // estrela cadente
      if (p < 1 && P.estrelas > .3) {
        const x = L.W * (.9 - .6 * p), y = L.A * (.05 + .25 * p), g = c.createLinearGradient(x, y, x + 120, y - 50);
        g.addColorStop(0, `rgba(255,255,255,${.9 * (1 - p)})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.strokeStyle = g; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 120, y - 50); c.stroke();
      }
      const r = rng(109);
      for (let i = 0; i < 14; i++) {                         // esporos que flutuam
        const x = ciclo(r() * 1200 - t * 18, L.W + 40) - 20, y = ciclo(r() * L.A - t * (8 + r() * 10), L.A);
        brilhoRadial(c, x, y, 12, [255, 200, 230], .4);
        c.fillStyle = 'rgba(255,220,240,.8)'; c.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    },
  };

  const TODAS = [cidade, campo, litoral, montanhas, mar, planeta];
  // As ferramentas também servem às paisagens de viagem (viagens.js).
  const aux = { tom, tomRgb, onda, terreno, repetir, serra, brilhoRadial, ciclo, rng };
  return { TODAS, ceu, rng, aux };
})();
