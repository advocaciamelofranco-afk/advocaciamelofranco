/* ============================================================
   Chat com IA — Breno Franco Advocacia
   Carregado automaticamente em todas as páginas pelo /assets/site.js.
   Backend: Cloudflare Worker chat-ia (advocaciamelofranco.workers.dev).
   ============================================================ */
(function () {
  // ===== CONFIGURAÇÃO (altere só aqui) =====
  var URL_WORKER = "https://chat-ia.advocaciamelofranco.workers.dev"; // endereço do Worker
  var WHATSAPP = "5508005510109"; // mesmo número usado no botão de WhatsApp do site
  var CONVERSAO_GOOGLE_ADS = "AW-715325398/EM_1CND57eIcENb_i9UC"; // "Clique WhatsApp"
  var COR_PRINCIPAL = "#263a33";  // verde do site
  var COR_DESTAQUE = "#cdb68b";   // dourado do site
  var BOAS_VINDAS = "Olá! Sou o assistente virtual do escritório Breno Franco Advocacia. Me conte, em poucas palavras, o que está acontecendo que eu te ajudo a encaminhar.";
  // ==========================================

  var historico = [];
  var resumoAtual = "";
  var enviando = false;
  var zapMostrado = false;

  var css = "" +
    "#bfchat-botao{position:fixed;right:33px;bottom:90px;width:58px;height:58px;border-radius:50%;border:none;cursor:pointer;background:" + COR_PRINCIPAL + ";color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.25);z-index:99998;display:flex;align-items:center;justify-content:center}" +
    "#bfchat-botao svg{width:28px;height:28px}" +
    "#bfchat-janela{position:fixed;right:20px;bottom:160px;width:360px;max-width:calc(100vw - 32px);height:520px;max-height:calc(100vh - 200px);background:#fff;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.25);display:none;flex-direction:column;overflow:hidden;z-index:99999;font-family:Manrope,system-ui,sans-serif;font-size:15px}" +
    "#bfchat-janela.aberta{display:flex}" +
    "#bfchat-topo{background:" + COR_PRINCIPAL + ";color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between}" +
    "#bfchat-topo strong{display:block;font-size:15px}#bfchat-topo span{font-size:12px;opacity:.85}" +
    "#bfchat-fechar{background:none;border:none;color:#fff;font-size:22px;cursor:pointer;line-height:1}" +
    "#bfchat-msgs{flex:1;overflow-y:auto;padding:14px;background:#f6f5f1}" +
    ".bfchat-m{max-width:85%;padding:9px 12px;border-radius:12px;margin:0 0 10px;line-height:1.4;white-space:pre-wrap;word-wrap:break-word}" +
    ".bfchat-ia{background:#fff;color:#222;border:1px solid #e6e2d6;border-bottom-left-radius:4px}" +
    ".bfchat-eu{background:" + COR_PRINCIPAL + ";color:#fff;margin-left:auto;border-bottom-right-radius:4px}" +
    ".bfchat-digitando{color:#777;font-style:italic;font-size:13px;margin-bottom:10px}" +
    ".bfchat-zap{display:block;text-align:center;background:#1fa855;color:#fff!important;text-decoration:none;font-weight:bold;padding:10px;border-radius:10px;margin:0 0 10px}" +
    "#bfchat-form{display:flex;border-top:1px solid #e6e2d6;background:#fff}" +
    "#bfchat-texto{flex:1;border:none;padding:12px;font-size:15px;outline:none;font-family:inherit}" +
    "#bfchat-enviar{background:" + COR_DESTAQUE + ";color:#16211d;border:none;padding:0 16px;font-weight:bold;cursor:pointer}" +
    "#bfchat-enviar:disabled{opacity:.5;cursor:default}" +
    "#bfchat-aviso{font-size:11px;color:#777;padding:6px 12px;background:#fff;border-top:1px solid #f0ede4}";

  var estilo = document.createElement("style");
  estilo.textContent = css;
  document.head.appendChild(estilo);

  var botao = document.createElement("button");
  botao.id = "bfchat-botao";
  botao.setAttribute("aria-label", "Abrir assistente virtual");
  botao.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.3 21l3.6-1.6c1.3.4 2.7.7 4.1.7 5.5 0 10-3.9 10-8.7S17.5 3 12 3zm-4 9.7a1.2 1.2 0 110-2.4 1.2 1.2 0 010 2.4zm4 0a1.2 1.2 0 110-2.4 1.2 1.2 0 010 2.4zm4 0a1.2 1.2 0 110-2.4 1.2 1.2 0 010 2.4z"/></svg>';

  var janela = document.createElement("div");
  janela.id = "bfchat-janela";
  janela.setAttribute("role", "dialog");
  janela.innerHTML =
    '<div id="bfchat-topo"><div><strong>Assistente virtual</strong><span>Breno Franco Advocacia · resposta automática</span></div>' +
    '<button id="bfchat-fechar" aria-label="Fechar">&times;</button></div>' +
    '<div id="bfchat-msgs" aria-live="polite"></div>' +
    '<div id="bfchat-aviso">Assistente automático: não substitui a análise do advogado. Não envie documentos, CPF ou dados sensíveis.</div>' +
    '<form id="bfchat-form"><input id="bfchat-texto" type="text" maxlength="800" placeholder="Digite sua mensagem..." autocomplete="off">' +
    '<button id="bfchat-enviar" type="submit">Enviar</button></form>';

  document.body.appendChild(botao);
  document.body.appendChild(janela);

  var caixaMsgs = janela.querySelector("#bfchat-msgs");
  var form = janela.querySelector("#bfchat-form");
  var campo = janela.querySelector("#bfchat-texto");
  var btnEnviar = janela.querySelector("#bfchat-enviar");

  function rolar() { caixaMsgs.scrollTop = caixaMsgs.scrollHeight; }

  function adicionarMsg(texto, quem) {
    var d = document.createElement("div");
    d.className = "bfchat-m " + (quem === "eu" ? "bfchat-eu" : "bfchat-ia");
    d.textContent = texto;
    caixaMsgs.appendChild(d);
    rolar();
  }

  function linkWhatsApp() {
    var texto = "Olá! Vim pelo site e falei com o assistente virtual.";
    if (resumoAtual) texto += "\n" + resumoAtual;
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto);
  }

  function adicionarBotaoZap() {
    var a = document.createElement("a");
    a.className = "bfchat-zap";
    a.href = linkWhatsApp();
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Falar com o advogado no WhatsApp";
    a.addEventListener("click", function () {
      var m = resumoAtual.match(/Área:\s*([^|]+)/i);
      if (window.BFTrack) {
        // usa o rastreamento do site: clique_whatsapp (GA4) + "Clique WhatsApp" (Google Ads) + Contact (Meta)
        window.BFTrack.whatsapp("chat_ia", m ? window.BFTrack.normArea(m[1]) : undefined);
      } else {
        try { window.gtag("event", "conversion", { send_to: CONVERSAO_GOOGLE_ADS }); } catch (e) {}
        try { window.fbq("track", "Contact"); } catch (e) {}
      }
    });
    caixaMsgs.appendChild(a);
    rolar();
  }

  function separarResumo(texto) {
    var m = texto.match(/\n?\s*RESUMO:\s*(.+)\s*$/i);
    if (!m) return { texto: texto, resumo: "" };
    return { texto: texto.slice(0, m.index).trim(), resumo: "Resumo: " + m[1].trim() };
  }

  function abrir() {
    janela.classList.add("aberta");
    if (historico.length === 0 && caixaMsgs.children.length === 0) {
      adicionarMsg(BOAS_VINDAS, "ia");
    }
    setTimeout(function () { campo.focus(); }, 50);
  }

  botao.addEventListener("click", function () {
    if (janela.classList.contains("aberta")) janela.classList.remove("aberta");
    else abrir();
  });
  janela.querySelector("#bfchat-fechar").addEventListener("click", function () {
    janela.classList.remove("aberta");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var texto = campo.value.trim();
    if (!texto || enviando) return;
    campo.value = "";
    adicionarMsg(texto, "eu");
    historico.push({ role: "user", content: texto });

    enviando = true;
    btnEnviar.disabled = true;
    var digitando = document.createElement("div");
    digitando.className = "bfchat-digitando";
    digitando.textContent = "Digitando...";
    caixaMsgs.appendChild(digitando);
    rolar();

    fetch(URL_WORKER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensagens: historico.slice(-10) })
    })
      .then(function (r) { return r.json(); })
      .then(function (dados) {
        digitando.remove();
        var bruto = (dados && dados.resposta) || "Não consegui responder agora. Fale com o advogado pelo WhatsApp.";
        var partes = separarResumo(bruto);
        if (partes.resumo) resumoAtual = partes.resumo;
        adicionarMsg(partes.texto || bruto, "ia");
        historico.push({ role: "assistant", content: bruto });
        if (partes.resumo || (dados && dados.indisponivel) || (historico.length >= 8 && !zapMostrado)) {
          zapMostrado = true;
          adicionarBotaoZap();
        }
      })
      .catch(function () {
        digitando.remove();
        adicionarMsg("Tive um problema de conexão. Você pode falar direto com o advogado pelo WhatsApp:", "ia");
        adicionarBotaoZap();
      })
      .then(function () {
        enviando = false;
        btnEnviar.disabled = false;
        campo.focus();
      });
  });
})();
