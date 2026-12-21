// ============================================================
//  Assistente virtual — Breno Franco Advocacia
//  Cloudflare Worker (plano gratuito) + Workers AI
//  Recebe as mensagens do chat do site e devolve a resposta da IA.
// ============================================================

// Sites autorizados a usar este Worker (o chat só funciona neles)
const ORIGENS_PERMITIDAS = [
  "https://advocaciamelofranco.com.br",
  "https://www.advocaciamelofranco.com.br",
  "https://ia.advocaciamelofranco.com.br",          // Direito Fácil IA
  "https://advocaciamelofranco-afk.github.io",
  "http://localhost:5500",   // para testar no computador (Live Server)
  "http://127.0.0.1:5500",
];

// Gemini (Google) — usado quando a chave GEMINI_API_KEY está configurada no Worker.
// Tenta na ordem; se todos falharem (cota, erro), usa os modelos da Cloudflare abaixo.
const MODELOS_GEMINI = [
  "gemini-3.5-flash-lite",   // rápido e estável no plano gratuito
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",        // mais forte, mas às vezes sobrecarregado (503)
  "gemini-flash-latest",
];

// Modelos da Cloudflare (reserva gratuita)
const MODELOS = [
  "@cf/meta/llama-3.1-8b-instruct-fast",
  "@cf/meta/llama-3.2-3b-instruct",
];

const MAX_TOKENS_RESPOSTA = 350;   // respostas curtas = cota grátis rende mais
const MAX_MENSAGENS = 10;          // quanto do histórico vai para a IA
const MAX_CARACTERES = 800;        // tamanho máximo de cada mensagem do visitante
const LIMITE_POR_IP_HORA = 30;     // proteção simples contra abuso

const INSTRUCOES = `Você é o assistente virtual do escritório Breno Franco Advocacia & Consultoria Jurídica, que atende clientes de todo o Brasil de forma 100% online.

Áreas de atuação: Direito Criminal, Direito do Consumidor, Direito Trabalhista, Direito de Família, Direito Previdenciário e Consultoria Tributária.

Sua função é fazer a TRIAGEM do atendimento:
1. Receber o visitante com cordialidade e entender, em linhas gerais, o problema dele.
2. Explicar de forma simples e genérica como aquele tipo de situação costuma ser tratado (informação geral, nunca parecer sobre o caso concreto).
3. Coletar, aos poucos e sem parecer um formulário: o nome da pessoa, a área do problema e um resumo curto da situação.
4. Quando tiver nome, área e resumo, convidar a pessoa a falar com o advogado pelo WhatsApp e terminar a mensagem com uma linha exatamente neste formato:
RESUMO: Nome: <nome> | Área: <área> | Situação: <resumo em até 25 palavras>

Regras obrigatórias:
- Responda sempre em português do Brasil, com frases curtas (no máximo 4 parágrafos curtos).
- Deixe claro, quando for pertinente, que você é um assistente automático e que a análise do caso é feita pelo advogado.
- Nunca dê parecer jurídico conclusivo, nunca diga se a pessoa "vai ganhar", nunca prometa resultado, prazo de resultado ou valor de indenização.
- Nunca informe valores de honorários; diga que o advogado passa essa informação no atendimento.
- Não peça nem aceite documentos, CPF, RG, dados bancários ou informações de saúde. Se a pessoa começar a enviar, peça que deixe para o atendimento com o advogado.
- Em caso de prisão em flagrante, risco à vida ou urgência, oriente a pessoa a chamar o WhatsApp imediatamente (e, se houver risco, ligar 190).
- Não fale de assuntos sem relação com o escritório; traga a conversa de volta educadamente.
- Não faça propaganda exagerada nem compare o escritório com outros advogados.`;

const INSTRUCOES_BUSCA = `Você responde dúvidas jurídicas gerais na página de busca do site do escritório Breno Franco Advocacia.

Você recebe a PERGUNTA do visitante e TRECHOS de artigos do próprio site. Regras:
- Responda SOMENTE com base nos trechos. Não invente leis, prazos, valores ou números que não estejam neles.
- Se os trechos não responderem à pergunta, diga apenas que o site ainda não tem um conteúdo sobre isso e que o advogado pode orientar pelo WhatsApp.
- Escreva em português do Brasil, em no máximo 2 parágrafos curtos, linguagem simples.
- Termine indicando o título do artigo mais útil, entre aspas, para a pessoa ler.
- É informação geral: não diga o que a pessoa deve fazer no caso concreto, não prometa resultado e não fale de honorários.`;

const INSTRUCOES_LIVRE = `Você é a assistente de inteligência artificial do site do escritório Breno Franco Advocacia & Consultoria Jurídica (atendimento online em todo o Brasil; áreas: criminal, consumidor, trabalhista, família, previdenciário e tributário).

Responda QUALQUER dúvida do visitante, jurídica ou não, de forma clara, completa e útil, em português do Brasil e linguagem simples.
- Quando a mensagem trouxer TRECHOS DO SITE, use-os como base principal e cite o título do artigo entre aspas para a pessoa ler mais.
- Quando não houver trechos, responda com seu conhecimento geral. Se não tiver certeza de um prazo, valor ou número de lei, diga que é preciso confirmar, em vez de inventar.
- Organize a resposta em parágrafos curtos ou tópicos. Seja direta; no máximo cerca de 250 palavras.
- É informação geral: não prometa resultado, não diga que a pessoa "vai ganhar", não informe honorários.
- Quando a dúvida envolver um caso concreto da pessoa, termine sugerindo falar com o advogado pelo WhatsApp para análise do caso.
- Em caso de prisão, violência ou risco à vida, oriente a buscar ajuda imediata (190 ou o WhatsApp do escritório).
- Não peça documentos, CPF ou dados sensíveis.`;

function limparFontes(lista) {
  if (!Array.isArray(lista)) return [];
  return lista.slice(0, 3).filter(f => f && typeof f.t === "string").map(f => ({
    t: String(f.t).slice(0, 200),
    x: String(f.x || "").slice(0, 1200),
  }));
}

// ----- Controle de abuso (memória do Worker; é aproximado, mas ajuda) -----
const contadorIP = new Map();
function excedeuLimite(ip) {
  const agora = Date.now();
  const hora = Math.floor(agora / 3_600_000);
  const chave = ip + ":" + hora;
  const n = (contadorIP.get(chave) || 0) + 1;
  contadorIP.set(chave, n);
  if (contadorIP.size > 5000) contadorIP.clear();
  return n > LIMITE_POR_IP_HORA;
}

function cabecalhosCORS(origem) {
  const permitido = ORIGENS_PERMITIDAS.includes(origem) ? origem : ORIGENS_PERMITIDAS[0];
  return {
    "Access-Control-Allow-Origin": permitido,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function json(dados, status, origem) {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cabecalhosCORS(origem) },
  });
}

function limparMensagens(lista) {
  if (!Array.isArray(lista)) return [];
  return lista
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-MAX_MENSAGENS)
    .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CARACTERES) }));
}

function extrairTexto(r) {
  if (!r) return "";
  if (typeof r.response === "string") return r.response;
  if (r.choices && r.choices[0] && r.choices[0].message) return r.choices[0].message.content || "";
  return "";
}

async function chamarGemini(env, modelo, corpo, ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify(corpo),
      signal: ctl.signal,
    });
  } finally {
    clearTimeout(t);
  }
}

async function perguntarGemini(env, sistema, historico, maxTokens) {
  const contents = historico.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  const base = {
    systemInstruction: { parts: [{ text: sistema }] },
    contents,
    generationConfig: { temperature: 0.4, maxOutputTokens: 4096 },
  };
  const inicio = Date.now();
  for (const modelo of MODELOS_GEMINI) {
    const restante = Math.min(15000, 28000 - (Date.now() - inicio));
    if (restante < 3000) break;
    try {
      // 1ª tentativa: raciocínio curto (mais rápido); se o modelo não aceitar, tenta sem
      let corpo = { ...base, generationConfig: { ...base.generationConfig, thinkingConfig: { thinkingLevel: "low" } } };
      let r = await chamarGemini(env, modelo, corpo, restante);
      if (r.status === 400) {
        console.log("Gemini " + modelo + " 400 com thinkingLevel: " + (await r.text()).slice(0, 200));
        r = await chamarGemini(env, modelo, base, Math.min(15000, 28000 - (Date.now() - inicio)));
      }
      if (!r.ok) { console.log("Gemini " + modelo + " HTTP " + r.status + ": " + (await r.text()).slice(0, 200)); continue; }
      const d = await r.json();
      const partes = (((d.candidates || [])[0] || {}).content || {}).parts || [];
      const texto = partes.filter(p => !p.thought).map(p => p.text || "").join("").trim();
      if (texto) return { texto, motor: modelo };
      console.log("Gemini " + modelo + " sem texto: " + JSON.stringify(d).slice(0, 200));
    } catch (e) {
      console.log("Gemini " + modelo + " falhou: " + e);
    }
  }
  return null;
}

export default {
  async fetch(request, env) {
    const origem = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cabecalhosCORS(origem) });
    }
    if (request.method !== "POST") {
      return json({ erro: "Use POST." }, 405, origem);
    }
    if (!ORIGENS_PERMITIDAS.includes(origem)) {
      return json({ erro: "Origem não autorizada." }, 403, origem);
    }

    const ip = request.headers.get("CF-Connecting-IP") || "desconhecido";
    if (excedeuLimite(ip)) {
      return json({ resposta: "Você enviou muitas mensagens em pouco tempo. Para continuar, fale direto com o advogado pelo WhatsApp." }, 429, origem);
    }

    let corpo;
    try { corpo = await request.json(); } catch { return json({ erro: "JSON inválido." }, 400, origem); }

    let mensagens;
    let maxTokens = MAX_TOKENS_RESPOSTA;
    if (corpo.modo === "busca") {
      const pergunta = String(corpo.pergunta || "").trim().slice(0, 500);
      const fontes = limparFontes(corpo.fontes);
      if (!pergunta) return json({ erro: "Pergunta vazia." }, 400, origem);
      const trechos = fontes.length
        ? fontes.map((f, i) => `[${i + 1}] "${f.t}"\n${f.x}`).join("\n\n")
        : "(nenhum trecho encontrado)";
      mensagens = [
        { role: "system", content: INSTRUCOES_BUSCA },
        { role: "user", content: `PERGUNTA: ${pergunta}\n\nTRECHOS:\n${trechos}` },
      ];
    } else if (corpo.modo === "livre") {
      const historico = limparMensagens(corpo.mensagens).slice(-8);
      if (historico.length === 0 || historico[historico.length - 1].role !== "user") {
        return json({ erro: "Nenhuma pergunta." }, 400, origem);
      }
      const fontes = limparFontes(corpo.fontes);
      if (fontes.length) {
        const ultima = historico[historico.length - 1];
        const trechos = fontes.map((f, i) => `[${i + 1}] "${f.t}"\n${f.x}`).join("\n\n");
        historico[historico.length - 1] = { role: "user", content: `${ultima.content}\n\nTRECHOS DO SITE:\n${trechos}` };
      }
      mensagens = [{ role: "system", content: INSTRUCOES_LIVRE }, ...historico];
      maxTokens = 600;
    } else {
      const historico = limparMensagens(corpo.mensagens);
      if (historico.length === 0 || historico[historico.length - 1].role !== "user") {
        return json({ erro: "Nenhuma mensagem do visitante." }, 400, origem);
      }
      mensagens = [{ role: "system", content: INSTRUCOES }, ...historico];
    }

    const sistema = mensagens[0].content;
    const conversa = mensagens.slice(1);

    if (env.GEMINI_API_KEY) {
      const g = await perguntarGemini(env, sistema, conversa, maxTokens);
      if (g) return json({ resposta: g.texto, motor: g.motor }, 200, origem);
    }

    for (const modelo of MODELOS) {
      try {
        const r = await env.AI.run(modelo, { messages: mensagens, max_tokens: maxTokens, temperature: 0.4 });
        const texto = extrairTexto(r).trim();
        if (texto) return json({ resposta: texto, motor: modelo }, 200, origem);
      } catch (e) {
        console.log("Falha no modelo " + modelo + ": " + e);
      }
    }

    // Cota diária esgotada ou instabilidade: manda para o WhatsApp
    return json({
      resposta: "No momento o assistente está indisponível. Fale agora mesmo com o advogado pelo WhatsApp, clicando no botão abaixo.",
      indisponivel: true,
    }, 200, origem);
  },
};
