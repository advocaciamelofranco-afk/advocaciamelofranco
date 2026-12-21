(function(){
  var btn=document.querySelector('.menu-btn'),menu=document.getElementById('menu');
  if(btn)btn.addEventListener('click',function(){var o=menu.classList.toggle('aberto');btn.setAttribute('aria-expanded',o);});

  /* ===== Rastreamento: área e origem de cada contato =====
     Eventos enviados:
     - clique_whatsapp (GA4) + conversão "Clique WhatsApp" (Google Ads) + Contact (Meta): clique em qualquer botão de WhatsApp
     - generate_lead (GA4) + conversão (Google Ads) + Lead (Meta): formulário, assistente e calculadora enviados
     - triagem_escolha (GA4): clique nos cards "Qual é o seu problema?"
     Parâmetros: area, origem, tipo_pagina, pagina */
  var ADS='AW-715325398/EM_1CND57eIcENb_i9UC';
  var ROTAS=[
    [/^\/(advogado-criminal|calculadora-de-progressao-de-regime|calculadora-de-livramento-condicional|verificador-de-indulto)\//,'Criminal'],
    [/^\/(advogado-trabalhista|calculadora-de-rescisao-trabalhista)\//,'Trabalhista'],
    [/^\/direito-do-consumidor\//,'Consumidor'],
    [/^\/direito-de-familia\//,'Família'],
    [/^\/advogado-previdenciario\//,'Previdenciário'],
    [/^\/consultoria-tributaria\//,'Tributário']
  ];
  function normArea(t){
    t=(t||'').toLowerCase();
    if(!t)return '';
    if(/crimin|penal|pris|trabalho,? estudo/.test(t))return 'Criminal';
    if(/trabalh/.test(t))return 'Trabalhista';
    if(/consum|banco|d[íi]vida|compra|motorist|aplicativo/.test(t))return 'Consumidor';
    if(/fam[íi]lia|pens[ãa]o|div[óo]rcio|guarda/.test(t))return 'Família';
    if(/previd|inss|benef/.test(t))return 'Previdenciário';
    if(/tribut|empresa/.test(t))return 'Tributário';
    return 'Outro';
  }
  var path=location.pathname;
  function tipoPagina(){
    if(path==='/'||path==='/index.html')return 'home';
    if(/^\/blog\/.+/.test(path))return 'artigo';
    if(/^\/respostas\/.+/.test(path))return 'resposta';
    if(/^\/(calculadora-|verificador-)/.test(path))return 'calculadora';
    if(/^\/atendimento\//.test(path))return 'assistente';
    for(var i=0;i<ROTAS.length;i++)if(ROTAS[i][0].test(path))return 'area';
    return 'outra';
  }
  function areaPagina(){
    for(var i=0;i<ROTAS.length;i++)if(ROTAS[i][0].test(path))return ROTAS[i][1];
    var ld=document.querySelectorAll('script[type="application/ld+json"]');
    for(var j=0;j<ld.length;j++){var m=ld[j].textContent.match(/"articleSection"\s*:\s*"([^"]+)"/);if(m)return normArea(m[1]);}
    return 'Geral';
  }
  var TIPO=tipoPagina(),AREA=areaPagina();
  function origemDe(el){
    if(el.dataset&&el.dataset.origem)return el.dataset.origem;
    if(el.classList.contains('wa-flutuante'))return 'botao_flutuante';
    if(el.classList.contains('calc-wa'))return 'resultado_calculadora';
    if(el.closest('header,nav,#menu'))return 'menu';
    if(el.closest('footer'))return 'rodape';
    if(TIPO==='artigo'||TIPO==='resposta')return 'conteudo';
    var s=el.closest('section');
    if(s&&(s.id||s.className))return s.id||s.className.split(' ')[0];
    if(el.closest('article,main'))return 'conteudo';
    return 'pagina';
  }
  var ultimo=0;
  function adsConv(){var t=Date.now();if(t-ultimo<2000)return;ultimo=t;try{gtag('event','conversion',{send_to:ADS});}catch(e){}}
  function params(area,origem){return {area:area||AREA,origem:origem,tipo_pagina:TIPO,pagina:path};}

  window.BFTrack={
    area:AREA,tipo:TIPO,normArea:normArea,
    whatsapp:function(origem,area){
      var p=params(area,origem);
      try{gtag('event','clique_whatsapp',p);}catch(e){}
      adsConv();
      try{fbq('track','Contact',{content_category:p.area,content_name:origem});}catch(e){}
    },
    lead:function(origem,area,extra){
      var p=params(area,origem);if(extra)for(var k in extra)p[k]=extra[k];
      try{gtag('event','generate_lead',p);}catch(e){}
      adsConv();
      try{fbq('track','Lead',{content_category:p.area,content_name:origem});}catch(e){}
    }
  };

  document.querySelectorAll('.js-wa').forEach(function(a){
    a.addEventListener('click',function(){BFTrack.whatsapp(origemDe(a));});
  });

  document.querySelectorAll('a[href*="/atendimento/?p="]').forEach(function(a){
    a.addEventListener('click',function(){
      var p=(a.getAttribute('href').match(/[?&]p=([a-z]+)/)||[])[1]||'';
      try{gtag('event','triagem_escolha',{problema:p,origem:origemDe(a),tipo_pagina:TIPO,pagina:path});}catch(e){}
    });
  });

  var f=document.querySelector('.js-form');
  if(f)f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var d=new FormData(f),nome=(d.get('nome')||'').trim(),msg=(d.get('msg')||'').trim();
    var erro=f.querySelector('.form-erro');
    if(!nome||!msg){erro.hidden=false;return;}
    erro.hidden=true;
    var t='Olá! Vim pelo site.\nNome: '+nome;
    if(d.get('cidade'))t+='\nCidade/UF: '+d.get('cidade');
    if(d.get('area'))t+='\nAssunto: '+d.get('area');
    t+='\nCaso: '+msg;
    BFTrack.lead('formulario',normArea(d.get('area'))||AREA);
    window.open('https://wa.me/5508005510109?text='+encodeURIComponent(t),'_blank','noopener');
  });
})();

/* ===== Assistente virtual (chat com IA) — código em /assets/chat-ia.js ===== */
(function(){
  var s=document.createElement('script');s.src='/assets/chat-ia.js';s.defer=true;document.body.appendChild(s);
})();
