/* Página /pergunte/ — IA que responde qualquer dúvida (conversa) + conteúdos do site relacionados
   Índice: /assets/busca.json (gerado por tools/gerar_indice_busca.py)
   IA: Cloudflare Worker chat-ia, modo "busca" */
(function () {
  var URL_WORKER = 'https://chat-ia.advocaciamelofranco.workers.dev';
  var WA = '5508005510109';
  var MAX_RESULTADOS = 6;

  var raiz = document.querySelector('.js-pergunte');
  if (!raiz) return;
  var form = raiz.querySelector('.pg-form');
  var campo = raiz.querySelector('.pg-campo');
  var caixaIA = raiz.querySelector('.pg-ia');
  var lista = raiz.querySelector('.pg-resultados');
  var info = raiz.querySelector('.pg-info');
  var ctaWa = document.querySelector('.pg-cta-wa');

  var STOP = ('a o e de da do das dos em no na nos nas um uma uns umas para pra por com sem que qual quais quando como ' +
    'onde se ao aos as os ou mas mais muito meu minha meus minhas seu sua seus suas eu ele ela eles elas voce isso ' +
    'esse essa este esta ter tem tenho posso pode podem foi ser sou estou esta estao ja nao sim sobre ate apos entre ' +
    'quero preciso gostaria saber direito direitos').split(' ');
  var SINONIMOS = {
    demitido: 'demissao rescisao', demitida: 'demissao rescisao', mandado: 'demissao', preso: 'prisao flagrante',
    presa: 'prisao flagrante', cadeia: 'prisao pena', serasa: 'spc nome negativado', nome: 'serasa spc',
    inss: 'beneficio previdencia', aposentadoria: 'aposentado inss', pensao: 'alimenticia alimentos',
    divorcio: 'separacao', golpe: 'fraude pix', pix: 'golpe', voo: 'aereo companhia', loja: 'consumidor compra',
    salario: 'pagamento', ferias: 'recesso', gravida: 'gestante', bafometro: 'lei seca', loas: 'bpc'
  };

  function norm(t) {
    return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function raizPalavra(p) { return p.length > 5 ? p.slice(0, p.length - 2) : p; }
  function termos(consulta) {
    var base = norm(consulta).split(' ').filter(function (p) { return p.length > 2 && STOP.indexOf(p) < 0; });
    var extra = [];
    base.forEach(function (p) { if (SINONIMOS[p]) extra = extra.concat(SINONIMOS[p].split(' ')); });
    var todos = base.concat(extra), vistos = {};
    return todos.map(raizPalavra).filter(function (p) { if (vistos[p]) return false; vistos[p] = 1; return true; })
      .map(function (p, i) { return { r: p, peso: i < base.length ? 1 : 0.4 }; });
  }
  function contar(texto, raizP) {
    var n = 0, i = texto.indexOf(raizP);
    while (i >= 0 && n < 8) {
      if (i === 0 || texto.charAt(i - 1) === ' ') n++;
      i = texto.indexOf(raizP, i + raizP.length);
    }
    return n;
  }

  var indice = null;
  var carregando = fetch('/assets/busca.json').then(function (r) { return r.json(); }).then(function (dados) {
    indice = dados.map(function (d) {
      return { d: d, t: ' ' + norm(d.t), ds: ' ' + norm(d.d), a: ' ' + norm(d.a), x: ' ' + norm(d.x) };
    });
  }).catch(function () { indice = []; });

  function buscar(consulta) {
    var ts = termos(consulta);
    if (!ts.length || !indice) return [];
    return indice.map(function (it) {
      var s = 0, achou = 0;
      ts.forEach(function (q) {
        var p = 6 * contar(it.t, q.r) + 3 * contar(it.ds, q.r) + 2 * contar(it.a, q.r) + Math.min(contar(it.x, q.r), 5);
        if (p > 0 && q.peso === 1) achou++;
        s += p * q.peso;
      });
      if (it.d.k === 'Resposta' || it.d.k === 'Artigo') s *= 1.15;
      s *= 1 + achou / ts.length;
      return { it: it.d, s: s };
    }).filter(function (r) { return r.s > 4; })
      .sort(function (a, b) { return b.s - a.s; })
      .filter(function (r, i, arr) { return r.s >= arr[0].s * 0.25; })
      .slice(0, MAX_RESULTADOS);
  }

  function el(tag, cls, texto) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto != null) e.textContent = texto;
    return e;
  }

  function mostrarResultados(res, consulta) {
    lista.innerHTML = '';
    if (!consulta.trim()) { info.textContent = ''; return; }
    info.textContent = res.length
      ? (res.length === 1 ? '1 conteúdo encontrado' : res.length + ' conteúdos encontrados')
      : 'Não encontramos um conteúdo do site sobre isso.';
    res.forEach(function (r) {
      var li = el('li', 'pg-item');
      var a = el('a', 'pg-link', r.it.t);
      a.href = r.it.u;
      var meta = el('p', 'pg-meta', [r.it.k, r.it.a].filter(Boolean).join(' · '));
      var desc = el('p', 'pg-desc', r.it.d);
      li.appendChild(meta); li.appendChild(a); li.appendChild(desc);
      lista.appendChild(li);
    });
  }

  function atualizarWa(consulta) {
    if (!ctaWa) return;
    var t = 'Olá! Pesquisei no site sobre: "' + consulta.slice(0, 200) + '" e gostaria de orientação.';
    ctaWa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  }

  function formatar(texto) {
    var esc = texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return esc.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^\s*[\*\-]\s+/gm, '• ')
      .replace(/^#{1,4}\s*/gm, '');
  }

  var historico = [];
  var enviando = false;

  function rolarAte(e) { try { e.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) {} }

  function conversar(consulta, res) {
    enviando = true;
    caixaIA.hidden = false;
    if (!caixaIA.querySelector('.pg-ia-tit')) caixaIA.appendChild(el('p', 'pg-ia-tit', 'Resposta da inteligência artificial'));
    var bloco = el('div', 'pg-troca');
    bloco.appendChild(el('p', 'pg-pergunta', consulta));
    var corpo = el('div', 'pg-ia-texto', 'Pensando na resposta…');
    bloco.appendChild(corpo);
    caixaIA.appendChild(bloco);
    if (historico.length) rolarAte(bloco);
    historico.push({ role: 'user', content: consulta });
    var fontes = res.slice(0, 3).map(function (r) { return { t: r.it.t, x: r.it.x || r.it.d }; });
    fetch(URL_WORKER, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modo: 'livre', mensagens: historico.slice(-8), fontes: fontes })
    }).then(function (r) { return r.json(); }).then(function (d) {
      var txt = (d && d.resposta) || 'Não consegui responder agora. Tente de novo em instantes ou fale com o advogado pelo WhatsApp.';
      corpo.innerHTML = formatar(txt);
      historico.push({ role: 'assistant', content: txt });
    }).catch(function () {
      corpo.textContent = 'Tive um problema de conexão. Tente de novo em instantes ou fale com o advogado pelo WhatsApp.';
      historico.pop();
    }).then(function () {
      enviando = false;
      var nota = caixaIA.querySelector('.pg-ia-nota');
      if (nota) nota.remove();
      caixaIA.appendChild(el('p', 'pg-ia-nota', 'Resposta gerada por inteligência artificial: pode conter erros e não substitui a análise do advogado. Confira os conteúdos do site abaixo.'));
      campo.placeholder = 'Faça outra pergunta ou peça mais detalhes…';
      campo.focus();
    });
  }

  var espera;
  campo.addEventListener('input', function () {
    if (historico.length) return; // durante a conversa, não troca a lista a cada tecla
    clearTimeout(espera);
    espera = setTimeout(function () {
      carregando.then(function () { mostrarResultados(buscar(campo.value), campo.value); });
    }, 200);
  });

  function pesquisar(consulta) {
    consulta = consulta.trim();
    if (consulta.length < 3 || enviando) return;
    campo.value = '';
    carregando.then(function () {
      var res = buscar(consulta);
      mostrarResultados(res, consulta);
      if (!res.length) info.textContent = 'O site ainda não tem um conteúdo específico sobre isso.';
      atualizarWa(consulta);
      conversar(consulta, res);
      try { gtag('event', 'busca_site', { resultados: res.length, pagina: '/pergunte/' }); } catch (e) {}
      if (historico.length <= 1) { try { history.replaceState(null, '', '/pergunte/?q=' + encodeURIComponent(consulta)); } catch (e) {} }
    });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); pesquisar(campo.value); });

  raiz.querySelectorAll('.pg-sugestao').forEach(function (b) {
    b.addEventListener('click', function () { campo.value = b.textContent; pesquisar(b.textContent); });
  });

  if (ctaWa) ctaWa.addEventListener('click', function () {
    if (window.BFTrack) window.BFTrack.whatsapp('pergunte');
  });

  var q = new URLSearchParams(location.search).get('q');
  if (q) pesquisar(q);
})();
