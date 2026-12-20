'use strict';
// Cat: um gatinho dorme na janela de um trem. Este arquivo junta tudo: medidas,
// hora, troca de paisagem, quadro a quadro, relógio, bateria, carinho e gestos.
(() => {
  const q = new URLSearchParams(location.search), DEBUG = q.has('debug');
  if (DEBUG) addEventListener('error', e => { const d = document.getElementById('debug'); d.hidden = false; d.textContent += '\nERRO ' + e.message + ' ' + e.lineno; });
  const $ = id => document.getElementById(id);
  const palco = $('palco'), cvJ = $('janela'), cvQ = $('quarto'), cvG = $('gato');
  const cJ = cvJ.getContext('2d'), cQ = cvQ.getContext('2d'), cG = cvG.getContext('2d');
  const QPS = 30, W = 1080, CX = 560, KG = 1.06;
  const RAPIDO = Number(q.get('rapido')) || 1;

  // ---------- Medidas: tudo é desenhado num quadro de 1080 de largura ----------
  let H = 2340, U = 1, S = 1, WIN, BASE, RG, L;
  function medir() {
    const vw = innerWidth, vh = innerHeight, dpr = Math.min(devicePixelRatio || 1, 3);
    U = vw / W; H = Math.round(vh / U); S = vw * dpr / W;
    WIN = { x: 80, y: 150, w: 920, h: H - 150 - 560 };
    BASE = WIN.y + WIN.h + 40;
    RG = { x: 0, y: BASE - 480, w: W, h: 610 };
    L = { A: WIN.h, W: WIN.w };
    palco.style.setProperty('--u', U + 'px');
    for (const [cv, r] of [[cvJ, WIN], [cvQ, { x: 0, y: 0, w: W, h: H }], [cvG, RG]]) {
      Object.assign(cv.style, { left: r.x * U + 'px', top: r.y * U + 'px', width: r.w * U + 'px', height: r.h * U + 'px' });
      cv.width = Math.round(r.w * S); cv.height = Math.round(r.h * S);
    }
    assado.chave = quartoChave = null;
  }

  // ---------- Hora (no debug dá para fixar com &hora=HH:MM) ----------
  const horaFixa = q.get('hora') && q.get('hora').split(':').map(Number);
  function agora() {
    const d = new Date();
    if (horaFixa) d.setHours(horaFixa[0], horaFixa[1] || 0, 0, 0);
    return d;
  }
  const horaDe = d => d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  const diaDe = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  function hash(s) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }

  // ---------- Qual paisagem e qual gato ----------
  const CENAS = Cenas.TODAS, PELAGENS = Gatos.PELAGENS;
  const BLOCO = 15;                                  // minutos de cada paisagem
  const TURNO = 10;                                  // minutos de cada gato
  function cenaDoBloco(d) {
    const r = Cenas.rng(hash(diaDe(d))), ordem = CENAS.map((c, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const b = Math.floor((d.getHours() * 60 + d.getMinutes()) / BLOCO);
    return { bloco: b, i: ordem[b % ordem.length] };
  }
  const cenaFixa = CENAS.findIndex(c => c.id === q.get('cena'));
  let blocoAtual = -1, cenaI = 0, cenaEscolhida = false;
  // Os gatos da casa se revezam, sozinhos ou juntos: uma turma a cada TURNO minutos,
  // sempre na mesma ordem. As outras pelagens só entram por teste (&gato=).
  const indice = id => PELAGENS.findIndex(p => p.id === id);
  const turma = tm => ({ id: tm.gatos.map(g => g.id).join('+'), larg: tm.larg || 1, almofadaI: indice(tm.almofada || tm.gatos[0].id),
    gatos: tm.gatos.map(g => ({ x: 0, y: 0, s: 1, ...g, i: indice(g.id) })) });
  const TURMAS = Gatos.TURMAS.map(turma), NA_CASA = TURMAS.length;
  for (const p of PELAGENS) if (!p.casa) TURMAS.push(turma({ gatos: [{ id: p.id }] }));
  function turmaDoTurno(d) {
    const turno = Math.floor((d.getHours() * 60 + d.getMinutes()) / TURNO);
    return { turno, i: (turno + hash('gato' + diaDe(d))) % NA_CASA };
  }
  const gatoFixo = TURMAS.findIndex(tm => tm.id === q.get('gato'));
  let turmaI = gatoFixo >= 0 ? gatoFixo : turmaDoTurno(agora()).i, turnoAtual = -1, gatoEscolhido = false;
  // Troca de gato: ele some devagar e o próximo aparece no lugar
  let trocaGato = null;                              // { t0, para }
  const SUMIR = 2.4;
  // quem sai boceja antes de sumir; quem chega se ajeita na almofada
  const BOCEJO = 3.4;
  function trocarGato(i, t) {
    if (trocaGato || i === turmaI) return;
    trocaGato = { t0: t + BOCEJO, para: i, trocou: false };
    sono.forEach((z, k) => { z.acao = { nome: 'bocejo', t0: t + k * .6 }; z.proxima = t + BOCEJO + SUMIR + 6 + k * 9; });
  }

  // ---------- Troca de paisagem: um túnel curto escurece a janela ----------
  let troca = null;                                  // { t0, para }
  const TUNEL = 3.2;
  function trocarPara(i, t) {
    if (troca || i === cenaI) return;
    troca = { t0: t, para: i, trocou: false };
    sono.forEach((z, k) => { if (!z.acao) z.acao = { nome: 'escutar', t0: t + .4 + k * .25 }; });   // o barulho do túnel
  }

  // ---------- Pinturas guardadas (refeitas quando a luz muda) ----------
  const assado = { chave: null, ceu: null, camadas: [] };
  let quartoChave = null;
  function novo(w, h) {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w * S)); cv.height = Math.max(1, Math.ceil(h * S));
    const c = cv.getContext('2d'); c.setTransform(S, 0, 0, S, 0, 0);
    return [cv, c];
  }
  function assar(cena, P) {
    const [ceu, cc] = novo(L.W, L.A);
    Cenas.ceu(cc, cena, P, L);
    assado.ceu = ceu;
    assado.camadas = cena.camadas.map(cam => {
      if (cam.vivo) return null;
      const larg = cam.periodo + L.W, y0 = Math.floor(L.A * (cam.topo || 0));
      const [cv, c] = novo(larg, L.A - y0);
      c.translate(0, -y0);
      cam.desenhar(c, P, { A: L.A, W: L.W, larg });
      return { cv, y0, larg };
    });
    const r = Cenas.rng(cena.semente + 3);
    estrelas = Array.from({ length: 14 }, () => [r() * L.W, r() * L.A * cena.horizonte * .8, r() * 6, 1.5 + r() * 1.5]);
  }
  let estrelas = [];

  function retanguloRedondo(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
  function desenharQuarto(P) {
    const c = cQ, luz = P.luz;
    c.setTransform(S, 0, 0, S, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, W, H);
    c.fillStyle = Cor.css(Cor.mix([5, 6, 8], luz, .05 * P.brilho * (1 - P.noite))); c.fillRect(0, 0, W, H);
    const cx = W / 2, cy = WIN.y + WIN.h * .45, g = c.createRadialGradient(cx, cy, 100, cx, cy, 1150);
    g.addColorStop(0, Cor.css(luz, .2 * P.brilho)); g.addColorStop(.6, Cor.css(luz, .05 * P.brilho)); g.addColorStop(1, Cor.css(luz, 0));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // luz que cai pelo parapeito até o chão
    const yb = WIN.y + WIN.h + 34, gl = c.createRadialGradient(W / 2, yb - 200, 100, W / 2, yb - 200, H - yb + 250);
    gl.addColorStop(0, Cor.css(luz, .09 * P.brilho)); gl.addColorStop(1, Cor.css(luz, 0));
    c.fillStyle = gl; c.fillRect(0, yb, W, H - yb);
    // moldura
    c.strokeStyle = '#07080c'; c.lineWidth = 44; retanguloRedondo(c, WIN.x, WIN.y, WIN.w, WIN.h, 64); c.stroke();
    c.strokeStyle = Cor.css(luz, .1); c.lineWidth = 3; retanguloRedondo(c, WIN.x - 32, WIN.y - 32, WIN.w + 64, WIN.h + 64, 92); c.stroke();
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = '#000'; retanguloRedondo(c, WIN.x + 22, WIN.y + 22, WIN.w - 44, WIN.h - 44, 44); c.fill();
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = Cor.css(luz, .3); c.lineWidth = 3; retanguloRedondo(c, WIN.x + 22, WIN.y + 22, WIN.w - 44, WIN.h - 44, 44); c.stroke();
    // reflexo no vidro
    c.save(); retanguloRedondo(c, WIN.x + 22, WIN.y + 22, WIN.w - 44, WIN.h - 44, 44); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 64;
    c.beginPath(); c.moveTo(WIN.x + 700, WIN.y); c.lineTo(WIN.x + 320, WIN.y + WIN.h); c.moveTo(WIN.x + 810, WIN.y); c.lineTo(WIN.x + 430, WIN.y + WIN.h); c.stroke();
    c.restore();
    // parapeito
    c.fillStyle = '#0d0e14'; c.fillRect(0, WIN.y + WIN.h, W, 34);
    c.fillStyle = Cor.css(luz, .4 * (.4 + .6 * P.brilho)); c.fillRect(WIN.x + 20, WIN.y + WIN.h, WIN.w - 40, 3);
    palco.style.setProperty('--luz', Cor.css(Cor.mix(luz, [255, 255, 255], .2)));
  }

  // ---------- Os gatos e o que cada um está fazendo ----------
  // Um sono para cada lugar da turma: cada gato sonha, boceja e escuta por conta própria.
  const sono = [{ acao: null, proxima: 8 }, { acao: null, proxima: 20 }];
  let coracoes = [];
  const acaoFixa = q.get('acao');
  // Barulhos lá fora (o boto, os passarinhos, o avião): a orelha vira para eles.
  let sons = { cena: null, k: [] };
  function escutarLaFora(t) {
    const cena = CENAS[cenaI];
    if (sons.cena !== cena.id) sons = { cena: cena.id, k: [] };
    (cena.sons || []).forEach(([per, fase], i) => {
      const k = Math.floor((t - fase) / per);
      if (sons.k[i] !== undefined && k !== sons.k[i]) sono.forEach((z, j) => { if (!z.acao) z.acao = { nome: 'escutar', t0: t + j * .3 }; });
      sons.k[i] = k;
    });
  }
  function cuidarDoGato(t) {
    for (const z of sono) if (z.acao && t - z.acao.t0 > Gatos.ACOES[z.acao.nome].dur) z.acao = null;
    escutarLaFora(t);
    for (const z of sono) if (!z.acao && t > z.proxima) {
      z.acao = { nome: acaoFixa && Gatos.ACOES[acaoFixa] ? acaoFixa : Gatos.sortear(), t0: t };
      z.proxima = t + Gatos.ACOES[z.acao.nome].dur + (acaoFixa ? 2 : 14 + Math.random() * 46);
    }
  }
  function carinho(tipo) {
    const t = tempo();
    sono.forEach((z, k) => { z.acao = { nome: tipo, t0: t + k * .4 }; z.proxima = t + Gatos.ACOES[tipo].dur + 20 + k * 7; });
    const alvo = { cabeca: [-230, -230], queixo: [-300, -60], costas: [40, -280], pata: [-300, -50] }[tipo];
    for (let i = 0; i < 3; i++) coracoes.push({ x: alvo[0] + (i - 1) * 40, y: alvo[1], t0: t + i * .35 });
  }

  function desenharGato(t, P) {
    const c = cG, tm = TURMAS[turmaI];
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cvG.width, cvG.height);
    c.setTransform(S, 0, 0, S, 0, 0);
    c.save();
    c.translate(CX - RG.x, BASE - RG.y); c.scale(KG, KG);
    Gatos.almofada(c, P, PELAGENS[tm.almofadaI], tm.larg);
    const pose = q.get('pose') && q.get('pose').split(':'), fixa = pose && Gatos.ACOES[pose[0]] ? { nome: pose[0], t0: t - Number(pose[1] || .5) * Gatos.ACOES[pose[0]].dur } : null;
    const estados = tm.gatos.map((g, k) => Gatos.estado(t, fixa || sono[k].acao, k * 2.1));
    const noLugar = (k, fn) => { const g = tm.gatos[k]; c.save(); c.translate(g.x, g.y); c.scale(g.s, g.s); fn(PELAGENS[g.i]); c.restore(); };
    const desenha = (k, so) => noLugar(k, pel => Gatos.desenhar(c, P, pel, estados[k], so));
    if (tm.gatos.length === 1) desenha(0);
    else { desenha(0, Gatos.ATRAS); desenha(1); desenha(0, Gatos.POR_CIMA); }   // a cabeça de quem está atrás fica por cima
    coracoes = coracoes.filter(h => t - h.t0 < 2.6);
    noLugar(tm.gatos.length - 1, pel => {
      const aro = Gatos.tons(P, pel).aro;
      for (const h of coracoes) {
        const p = (t - h.t0) / 2.6;
        if (p > 0) Gatos.coracao(c, h.x + 14 * Math.sin(p * 6), h.y - 140 * p, 16 + 8 * p, aro, Math.sin(Math.PI * p) * .9);
      }
    });
    c.restore();
    // sombra dos postes e árvores que passam entre a janela e o gato
    const cena = CENAS[cenaI], frente = cena.camadas[cena.camadas.length - 1];
    if (frente.sombras && !troca) {
      const off = (t * frente.vel) % frente.periodo;
      c.globalCompositeOperation = 'source-atop';
      for (const s of frente.sombras) for (let k = -1; k <= 1; k++) {
        const x = WIN.x + s.x - off + k * frente.periodo - RG.x, w = s.w * 1.6 + 80;
        if (x < -w || x > RG.w + w) continue;
        const g = c.createLinearGradient(x - w, 0, x + w, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, `rgba(0,0,0,${P.sombra})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(x - w, 0, w * 2, RG.h);
      }
      c.globalCompositeOperation = 'source-over';
    }
  }

  // ---------- A janela ----------
  function desenharJanela(t, P, cena) {
    const c = cJ;
    c.setTransform(S, 0, 0, S, 0, 0);
    c.drawImage(assado.ceu, 0, 0, L.W, L.A);
    if (P.estrelas > .1) {
      c.fillStyle = '#fff';
      for (const [x, y, f, s] of estrelas) { c.globalAlpha = P.estrelas * (.35 + .65 * Math.max(0, Math.sin(t * .9 + f))); c.fillRect(x, y, s * 1.6, s * 1.6); }
      c.globalAlpha = 1;
    }
    const offs = cena.camadas.map(cam => (t * cam.vel) % cam.periodo);
    cena.camadas.forEach((cam, i) => {
      if (i === cena.camadas.length - 1 && cena.vivos) cena.vivos(c, P, L, t, offs);
      if (cam.vivo) { c.save(); c.translate(-offs[i], 0); cam.desenhar(c, P, { A: L.A, W: L.W, larg: cam.periodo + L.W, t }); c.restore(); }
      else { const b = assado.camadas[i]; c.drawImage(b.cv, -offs[i], b.y0, b.larg, L.A - b.y0); }
    });
    if (troca) {
      const p = (t - troca.t0) / TUNEL, a = p < .4 ? p / .4 : p > .6 ? (1 - p) / .4 : 1;
      c.fillStyle = `rgba(3,4,6,${Math.min(1, a) * .96})`; c.fillRect(0, 0, L.W, L.A);
      if (a > .3) for (let i = 0; i < 4; i++) {
        const x = L.W + 200 - ((t * 1500 + i * 380) % (L.W + 400));
        const g = c.createRadialGradient(x, L.A * .16, 0, x, L.A * .16, 120);
        g.addColorStop(0, `rgba(255,190,110,${.5 * a})`); g.addColorStop(1, 'rgba(255,190,110,0)');
        c.fillStyle = g; c.fillRect(x - 120, L.A * .16 - 120, 240, 240);
      }
    }
  }

  // ---------- Quadro a quadro ----------
  const inicio = performance.now();
  const tempo = () => (performance.now() - inicio) / 1000 * RAPIDO;
  let ultimo = 0, quadros = 0, fps = 0, fpsEm = 0;
  function quadro(ms) {
    requestAnimationFrame(quadro);
    if (ms - ultimo < 1000 / QPS - 2) return;
    ultimo = ms;
    pintar(ms);
  }
  function pintar(ms) {
    const t = tempo(), d = agora();
    // paisagem do bloco de horário
    if (cenaFixa >= 0) cenaI = cenaFixa;
    else {
      const { bloco, i } = cenaDoBloco(d);
      if (bloco !== blocoAtual) { if (blocoAtual < 0) cenaI = i; else if (!cenaEscolhida) trocarPara(i, t); blocoAtual = bloco; cenaEscolhida = false; }
    }
    // gato do turno (espera o carinho terminar)
    if (gatoFixo < 0) {
      const { turno, i } = turmaDoTurno(d);
      if (turno !== turnoAtual && !sono.some(z => z.acao && Gatos.ACOES[z.acao.nome].carinho)) {
        if (turnoAtual >= 0 && !gatoEscolhido) trocarGato(i, t);
        turnoAtual = turno; gatoEscolhido = false;
      }
    }
    if (trocaGato) {
      const p = (t - trocaGato.t0) / SUMIR;
      if (p >= .5 && !trocaGato.trocou) {
        turmaI = trocaGato.para; trocaGato.trocou = true;
        sono.forEach((z, k) => { z.acao = { nome: 'ajeitar', t0: t + SUMIR / 2 + k * .5 }; });
      }
      if (p >= 0) cvG.style.opacity = p >= 1 ? '' : Math.abs(1 - 2 * p).toFixed(3);
      if (p >= 1) trocaGato = null;
    }
    if (troca) {
      const p = (t - troca.t0) / TUNEL;
      if (p >= .5 && !troca.trocou) { cenaI = troca.para; troca.trocou = true; assado.chave = null; }
      if (p >= 1) troca = null;
    }
    const cena = CENAS[cenaI], Pb = Luz.em(horaDe(d)), P = cena.tinta ? cena.tinta(Pb) : Pb;
    const chave = cena.id + ':' + Math.floor(horaDe(d) * 20);
    if (assado.chave !== chave) { assar(cena, P); assado.chave = chave; }
    if (quartoChave !== chave) { desenharQuarto(P); quartoChave = chave; }
    cuidarDoGato(t);
    desenharJanela(t, P, cena);
    desenharGato(t, P);
    quadros++;
    if (ms - fpsEm > 1000) { fps = quadros; quadros = 0; fpsEm = ms; if (DEBUG) mostrarDebug(d, cena); }
  }
  function mostrarDebug(d, cena) {
    const dbg = $('debug'); dbg.hidden = false;
    dbg.textContent = `${innerWidth}x${innerHeight} dpr ${devicePixelRatio} H ${H}\n${cena.id} · ${TURMAS[turmaI].id} · ${d.toTimeString().slice(0, 5)}\n${fps} qps${sono.map(z => z.acao ? ' · ' + z.acao.nome : '').join('')}`;
  }

  // ---------- Relógio, data, bateria, tela que descansa ----------
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  let bateria = null;
  const bateriaFixa = q.get('bateria');
  if (!bateriaFixa && navigator.getBattery) navigator.getBattery().then(b => { bateria = b; relogio(); }).catch(() => {});
  function relogio() {
    const d = agora();
    $('relogio').textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    $('data').textContent = `${DIAS[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()]}`;
    const nivel = bateriaFixa ? Number(bateriaFixa) / 100 : bateria ? bateria.level : null;
    $('pct').textContent = nivel == null ? '--' : Math.round(nivel * 100) + '%';
    $('nivel').setAttribute('width', 17 * (nivel == null ? 1 : Math.max(.08, nivel)));
    $('raio').hidden = !(bateria && bateria.charging);
    // madrugada mais escura (tela AMOLED e quarto de quem dorme)
    const h = horaDe(d), escuro = h < 5.5 ? .45 : h < 6.5 ? .45 * (6.5 - h) : h > 23 ? .3 : h > 22 ? .3 * (h - 22) : 0;
    $('escuro').style.opacity = escuro;
    // a cada 4 minutos tudo se desloca uns pixels, para não marcar a tela
    const passo = Math.floor(d.getTime() / 240000), dx = (hash('x' + passo) % 11) - 5, dy = (hash('y' + passo) % 11) - 5;
    palco.style.transform = `translate(${dx * U}px, ${dy * U}px)`;
  }
  setInterval(relogio, 1000);

  // ---------- Carinho e gestos ----------
  const painel = $('painel'), barra = $('carinhos'), botao = $('botao');
  let fecharEm = 0;
  function abrirBarra(abrir) {
    barra.hidden = !abrir; painel.classList.toggle('aberto', abrir); botao.setAttribute('aria-expanded', abrir);
    clearTimeout(fecharEm); if (abrir) fecharEm = setTimeout(() => abrirBarra(false), 7000);
  }
  botao.addEventListener('click', () => abrirBarra(barra.hidden));
  if (DEBUG && q.has('carinhos')) abrirBarra(true);
  barra.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { carinho(b.dataset.tipo); abrirBarra(false); } });

  let toque = null;
  const emDesenho = e => [(e.clientX / U), (e.clientY / U)];
  palco.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const [x, y] = emDesenho(e);
    const area = y > BASE - 330 && y < BASE + 100 && x > 150 && x < 920 ? 'gato' : y < WIN.y + WIN.h ? 'janela' : null;
    toque = { x0: e.clientX, y0: e.clientY, ponta: e.clientX, lado: 0, voltas: 0, area, afagou: false };
  });
  palco.addEventListener('pointermove', e => {
    if (!toque || toque.area !== 'gato') return;
    const d = e.clientX - toque.ponta;
    if (toque.lado * d > 0 || !toque.lado && Math.abs(d) > 25) { toque.lado = Math.sign(d); toque.ponta = e.clientX; }
    else if (toque.lado && Math.abs(d) > 25) {        // o dedo voltou: é afago
      toque.lado = Math.sign(d); toque.ponta = e.clientX; toque.voltas++;
      if (toque.voltas >= 2 && !toque.afagou) { toque.afagou = true; carinho(['cabeca', 'costas', 'queixo'][Math.floor(Math.random() * 3)]); }
    }
  });
  palco.addEventListener('pointerup', e => {
    if (!toque) return;
    const dx = e.clientX - toque.x0, dy = e.clientY - toque.y0, t = tempo();
    if (!toque.voltas && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const passo = dx < 0 ? 1 : -1;
      if (toque.area === 'gato') {
        const n = turmaI < NA_CASA ? NA_CASA : TURMAS.length;
        gatoEscolhido = true; trocarGato((turmaI + passo + n) % n, t);
      } else if (toque.area === 'janela') { cenaEscolhida = true; trocarPara((cenaI + passo + CENAS.length) % CENAS.length, t); }
    }
    toque = null;
  });
  palco.addEventListener('pointercancel', () => { toque = null; });
  document.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- Tela acesa e tela cheia ----------
  let trava = null;
  async function manterAcesa() {
    if (!('wakeLock' in navigator) || document.hidden || (trava && !trava.released)) return;
    try { trava = await navigator.wakeLock.request('screen'); } catch { /* tenta de novo no próximo toque */ }
  }
  document.addEventListener('visibilitychange', manterAcesa);
  palco.addEventListener('click', () => {
    manterAcesa();
    // às vezes o Android diz que está em tela cheia mas ainda reserva o espaço das barras
    const sobra = screen.height - innerHeight > 20;
    if (!DEBUG && !document.fullscreenElement && (sobra || !matchMedia('(display-mode: fullscreen)').matches))
      document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  });
  addEventListener('resize', medir);

  medir(); relogio(); manterAcesa(); pintar(performance.now()); requestAnimationFrame(quadro);

  // ---------- Atualização: o aparelho fica ligado o dia todo, então procura versão nova de hora em hora ----------
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const tinha = !!navigator.serviceWorker.controller;
    let recarregou = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && !recarregou) { recarregou = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      const procurar = () => reg.update().catch(() => {});
      setInterval(procurar, 3600000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) procurar(); });
    }).catch(() => {});
  }
})();
