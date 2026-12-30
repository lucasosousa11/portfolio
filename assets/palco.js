// Simulador completo: o pedido se monta na tela, e dá para voltar, assistir e recomeçar.
(() => {
  const $ = s => document.querySelector(s), D = window.DEMOS;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const abas = [...document.querySelectorAll('[role=tab]')], ruins = ['recusado', 'naoagendado', 'encerrado', 'reprovado'];
  const ehAviso = l => /^(Avisou|Enviou|Pediu|Abriu (a|uma) tarefa|Devolveu|Passou)/.test(l);
  const estados = {}; let id, relogio = null;
  const resolver = (v, r) => typeof v === 'function' ? v(r) : v;
  const novo = d => ({ resp: Object.fromEntries(d.campos.map(c => [c.id, c.opcoes[0]])), enviado: false, escolhas: [] });

  // Refaz o caminho inteiro a partir das escolhas, o que permite voltar um passo
  function calcular() {
    const d = D[id], e = estados[id], trilha = [d.partida ? d.partida(e.resp) : Object.keys(d.etapas)[0]], logs = [];
    if (e.enviado) {
      const i = d.inicio(e.resp); trilha.push(...i.caminho); logs.push(i.log);
      e.escolhas.forEach(n => { const a = d.passos[trilha[trilha.length - 1]].acoes[n]; logs.push(a.log(e.resp)); trilha.push(resolver(a.para, e.resp)); });
    }
    const previsto = [...trilha]; let x = trilha[trilha.length - 1];
    if (!e.enviado) { const c = d.inicio(e.resp).caminho; previsto.push(...c); x = c[c.length - 1]; }
    while (!d.passos[x].fim) { x = resolver(d.passos[x].acoes[0].para, e.resp); previsto.push(x); }
    return { d, e, trilha, logs, previsto, atual: trilha[trilha.length - 1] };
  }

  const parar = () => { clearInterval(relogio); relogio = null; };
  function avancar(n) { const e = estados[id]; if (!e.enviado) e.enviado = true; else e.escolhas.push(n || 0); }

  function pintar(foco) {
    const { d, e, trilha, logs, previsto, atual } = calcular(), passo = e.enviado ? d.passos[atual] : null, fim = passo && passo.fim;
    const total = logs.flat().length;
    // Progresso
    $('.etapa').replaceChildren(el('strong', null, d.etapas[atual]), el('span', null, 'Etapa ' + trilha.length + ' de ' + previsto.length));
    $('.trilho').replaceChildren(...previsto.map((_, i) => el('i', i < trilha.length - 1 || fim ? 'cheio' : i === trilha.length - 1 ? 'agora' : '')));
    // Decisão
    const v = $('.vez'), h = el('h2', null, !e.enviado ? 'Comece aqui' : fim ? (ruins.includes(atual) ? d.etapas[atual] : 'Pronto') : passo.quem); h.tabIndex = -1;
    const caixa = el('div', 'cena'), ac = el('div', 'acoes'); caixa.append(h);
    if (!e.enviado) {
      caixa.append(el('p', null, $('[data-sim="' + id + '"]').dataset.dica));
      d.campos.forEach(c => {
        const fs = el('fieldset'); fs.append(el('legend', null, c.rotulo)); const g = el('div', 'opcoes');
        c.opcoes.forEach(o => { const l = el('label'), r = el('input'); r.type = 'radio'; r.name = c.id; r.checked = e.resp[c.id] === o; r.onchange = () => { parar(); e.resp[c.id] = o; pintarPapel(); pintarTopo(); botoes(); }; l.append(r, el('span', null, o)); g.append(l); });
        fs.append(g); caixa.append(fs);
      });
      const b = el('button', 'botao', d.enviar); b.onclick = () => { parar(); avancar(); pintar(true); }; ac.append(b);
    } else if (fim) {
      caixa.append(el('p', null, fim));
      const n = e.escolhas.length, s = el('p', 'saldo');
      s.append(el('b', null, String(total)), ' ações automáticas e ', el('b', null, String(n)), n === 1 ? ' ação de pessoas.' : ' ações de pessoas.'); caixa.append(s);
      const b = el('button', 'botao', 'Testar outra situação'); b.onclick = () => { estados[id] = novo(d); pintar(true); }; ac.append(b);
    } else {
      caixa.append(el('p', null, passo.texto));
      passo.acoes.forEach((a, i) => { const b = el('button', 'botao' + (i ? ' leve' : ''), a.rotulo); b.onclick = () => { parar(); avancar(i); pintar(true); }; ac.append(b); });
    }
    caixa.append(ac); v.replaceChildren(caixa);
    // O que aconteceu, do mais recente para o mais antigo
    const f = $('.feed'), ult = logs.length - 1; $('.conta').textContent = total ? String(total) : ''; $('.conta').hidden = !total; $('.nada').hidden = total > 0;
    f.replaceChildren(...logs.flatMap((g, k) => g.map((l, i) => { const li = el('li', (ehAviso(l) ? 'aviso' : 'reg') + (k === ult ? ' novo' : ''), l); if (k === ult) li.style.animationDelay = i * 140 + 'ms'; return li; })).reverse());
    f.scrollTop = 0; pintarPapel(); botoes(); if (foco) h.focus({ preventScroll: true });
  }
  function pintarTopo() { const { d, trilha, previsto, atual } = calcular(); $('.etapa').replaceChildren(el('strong', null, d.etapas[atual]), el('span', null, 'Etapa ' + trilha.length + ' de ' + previsto.length)); $('.trilho').replaceChildren(...previsto.map((_, i) => el('i', i ? '' : 'agora'))); }

  function pintarPapel() {
    const { d, e, atual } = calcular(), x = e.enviado ? d.doc(e.resp) : null, tem = x && (!x.depois || x.depois.includes(atual));
    const fim = e.enviado && d.passos[atual].fim, linhas = tem ? x.linhas : d.campos.map(c => [c.rotulo, e.resp[c.id]]), dl = el('dl');
    linhas.forEach(([a, b]) => { const r = el('div'); r.append(el('dt', null, a), el('dd', null, b.replace('R$ ', 'R$\u00a0'))); dl.append(r); });
    const p = $('.papel'), chave = id + (tem ? 'doc' : 'pedido');
    if (p.dataset.chave !== chave) { p.dataset.chave = chave; p.classList.remove('vira'); void p.offsetWidth; p.classList.add('vira'); }
    p.replaceChildren(el('h3', null, tem ? x.titulo : d.pessoa), dl, el('p', 'carimbo ' + (fim ? (ruins.includes(atual) ? 'nao' : 'ok') : ''), d.etapas[atual]));
  }

  function botoes() {
    const { e, d, atual } = calcular(), fim = e.enviado && d.passos[atual].fim;
    $('#voltar').disabled = !e.enviado; $('#assistir').textContent = relogio ? 'Pausar' : fim ? 'Assistir de novo' : 'Assistir sozinho';
  }
  $('#voltar').onclick = () => { parar(); const e = estados[id]; if (e.escolhas.length) e.escolhas.pop(); else e.enviado = false; pintar(); };
  $('#assistir').onclick = () => {
    if (relogio) { parar(); botoes(); return; }
    const c = calcular(); if (c.e.enviado && c.d.passos[c.atual].fim) { const r = c.e.resp; estados[id] = { ...novo(c.d), resp: r }; }
    const passo = () => { avancar(0); const k = calcular(); if (k.d.passos[k.atual].fim) parar(); pintar(); };
    relogio = setInterval(passo, 1900); passo();
  };

  function abrir(novoId, foco) {
    parar(); id = novoId; estados[id] = estados[id] || novo(D[id]);
    abas.forEach(b => { const s = b.dataset.sim === id; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; if (s) { $('#palco').setAttribute('aria-labelledby', b.id); $('.saiba').textContent = b.dataset.saiba; $('.saiba').href = b.dataset.link; if (foco) b.focus(); } });
    pintar();
  }
  abas.forEach((b, i) => { b.onclick = () => abrir(b.dataset.sim); b.onkeydown = e => { const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (x) { e.preventDefault(); abrir(abas[(i + x + abas.length) % abas.length].dataset.sim, true); } }; });
  abrir((abas[0] || $('#palco')).dataset.sim);

  // Outros projetos: filtro e busca
  if (!$('#q')) return;
  const its = [...document.querySelectorAll('.projetos li')], q = $('#q'), nu = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); let g = '';
  const filtrar = () => { const t = nu(q.value.trim()); let n = 0; its.forEach(l => { l.hidden = !((!g || l.dataset.g === g) && nu(l.textContent).includes(t)); n += !l.hidden; }); $('.qtd').textContent = n === 1 ? '1 projeto' : n ? n + ' projetos' : 'Nenhum projeto encontrado. Tente outra palavra ou outro grupo.'; };
  q.oninput = filtrar; document.querySelectorAll('[data-filtro]').forEach(b => b.onclick = () => { g = b.dataset.filtro; document.querySelectorAll('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x === b)); filtrar(); }); filtrar();
})();
