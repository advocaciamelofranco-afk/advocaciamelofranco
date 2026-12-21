#!/usr/bin/env python3
"""Gera assets/busca.json, o índice usado pela página /pergunte/.

Lê o blog, as respostas jurídicas, as páginas de área e as ferramentas do site
e guarda título, descrição e o texto de cada uma. Roda sozinho pelo GitHub
Actions a cada alteração no site; para rodar à mão: python3 tools/gerar_indice_busca.py
"""
import html
import json
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "assets" / "busca.json"
MAX_TEXTO = 3000

AREAS = {
    "advogado-criminal": "Criminal",
    "direito-do-consumidor": "Consumidor",
    "advogado-trabalhista": "Trabalhista",
    "direito-de-familia": "Família",
    "advogado-previdenciario": "Previdenciário",
    "consultoria-tributaria": "Tributário",
}
FERRAMENTAS = [
    "atendimento",
    "calculadora-de-progressao-de-regime",
    "calculadora-de-livramento-condicional",
    "calculadora-de-rescisao-trabalhista",
    "verificador-de-indulto",
]


def limpar(trecho):
    trecho = re.sub(r"<(script|style|noscript)\b.*?</\1>", " ", trecho, flags=re.S | re.I)
    trecho = re.sub(r"<[^>]+>", " ", trecho)
    return re.sub(r"\s+", " ", html.unescape(trecho)).strip()


def pegar(padrao, texto):
    m = re.search(padrao, texto, flags=re.S | re.I)
    return limpar(m.group(1)) if m else ""


def ler_pagina(arquivo, tipo, area=""):
    fonte = arquivo.read_text(encoding="utf-8")
    titulo = pegar(r'<h2 class="resposta-pergunta">(.*?)</h2>', fonte) or pegar(r"<h1[^>]*>(.*?)</h1>", fonte)
    descricao = html.unescape(pegar(r'<meta name="description" content="(.*?)"', fonte))
    corpo = ""
    m = re.search(r'<article class="artigo">(.*?)(<div class="aviso">|</article>)', fonte, flags=re.S)
    if m:
        corpo = limpar(m.group(1))
    if not area:
        migalha = pegar(r'<nav class="eyebrow migalhas"[^>]*>(.*?)</nav>', fonte)
        partes = [p.strip() for p in migalha.split("/") if p.strip()]
        if len(partes) >= 3:
            area = partes[-1]
        if not area:
            secao = re.search(r'"articleSection"\s*:\s*"([^"]+)"', fonte)
            area = secao.group(1) if secao else ""
    url = "/" + arquivo.parent.relative_to(RAIZ).as_posix() + "/"
    return {"u": url, "t": titulo, "d": descricao, "a": area, "k": tipo, "x": corpo[:MAX_TEXTO]}


def main():
    itens = []
    for pasta, tipo in (("respostas", "Resposta"), ("blog", "Artigo")):
        for arq in sorted((RAIZ / pasta).glob("*/index.html")):
            itens.append(ler_pagina(arq, tipo))
    for slug, area in AREAS.items():
        arq = RAIZ / slug / "index.html"
        if arq.exists():
            itens.append(ler_pagina(arq, "Área de atuação", area))
    for slug in FERRAMENTAS:
        arq = RAIZ / slug / "index.html"
        if arq.exists():
            item = ler_pagina(arq, "Ferramenta")
            item["a"] = ""
            itens.append(item)
    itens = [i for i in itens if i["t"]]
    SAIDA.write_text(json.dumps(itens, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(itens)} páginas indexadas em {SAIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
