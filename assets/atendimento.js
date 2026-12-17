/* Assistente de primeiro atendimento: coleta informações e orienta de forma geral.
   Não emite parecer jurídico. Nenhum dado é armazenado no site: o resumo é enviado pelo próprio visitante via WhatsApp. */
(function(){
  var raiz=document.querySelector('.js-assist');if(!raiz)return;
  var WA='5508005510109';
  var P={
    trabalho:{t:'Problema no trabalho',area:'Direito Trabalhista',pag:'/advogado-trabalhista/',
      qs:[{k:'sit',p:'O que aconteceu?',o:['Fui demitido sem justa causa','Fui demitido por justa causa','Pedi demissão','Ainda trabalho e tenho problemas (horas extras, salário, assédio)','Trabalhei sem carteira assinada','Estou grávida ou fui demitida grávida']},
          {k:'quando',p:'Quando o contrato terminou?',o:['Ainda trabalho na empresa','Há menos de 1 ano','Entre 1 e 2 anos','Há mais de 2 anos']},
          {k:'pago',p:'A empresa pagou a rescisão?',o:['Sim, tudo','Pagou só uma parte','Não pagou','Não sei / ainda não venceu']}],
      orient:function(r){var o=['A ação trabalhista pode ser proposta em até 2 anos após o fim do contrato, cobrando os direitos dos últimos 5 anos.'];
        if(r.quando==='Há mais de 2 anos')o.unshift('Atenção: passados 2 anos do fim do contrato, em regra o prazo para a ação já terminou. Ainda assim, há exceções que precisam ser analisadas.');
        if(r.quando==='Entre 1 e 2 anos')o.unshift('Atenção ao prazo: faltam menos de 12 meses para terminar o prazo de 2 anos para entrar com a ação.');
        if(r.pago==='Não pagou'||r.pago==='Pagou só uma parte')o.push('A rescisão deve ser paga em até 10 dias após o fim do contrato. O atraso gera multa de um salário (art. 477 da CLT).');
        if(/justa causa/.test(r.sit)&&!/sem justa/.test(r.sit))o.push('A justa causa exige falta grave, comprovada e punida logo após o fato. Quando esses requisitos faltam, ela pode ser revertida na Justiça.');
        if(/sem carteira/.test(r.sit))o.push('Havendo trabalho pessoal, frequente, pago e com subordinação, o vínculo pode ser reconhecido, com todos os direitos de um empregado registrado.');
        if(/grávida/.test(r.sit))o.push('A gestante tem estabilidade desde a confirmação da gravidez até 5 meses após o parto, mesmo no contrato de experiência.');
        return o;},
      docs:['Carteira de trabalho (física ou digital)','Contracheques/holerites','Termo de rescisão (TRCT), se houver','Extrato do FGTS (app FGTS)','Mensagens, e-mails ou provas do problema'],
      links:[['/calculadora-de-rescisao-trabalhista/','Calculadora de rescisão trabalhista'],['/respostas/prazo-para-entrar-com-processo-trabalhista/','Prazo para o processo trabalhista'],['/respostas/direitos-de-quem-trabalha-sem-carteira-assinada/','Trabalho sem carteira assinada'],['/blog/direitos-da-gestante-no-trabalho/','Direitos da gestante no trabalho']]},
    criminal:{t:'Prisão, investigação ou processo criminal',area:'Direito Criminal',pag:'/advogado-criminal/',
      qs:[{k:'sit',p:'Qual é a situação?',o:['Um familiar foi preso agora (flagrante)','Recebi intimação para depor ou estou sendo investigado','Respondo a um processo criminal','Fui condenado e cumpro pena (ou um familiar)','Sou vítima de um crime']},
          {k:'prazo',p:'Existe audiência ou prazo marcado nos próximos dias?',o:['Sim','Não','Não sei']}],
      orient:function(r){var o=[];
        if(/preso agora/.test(r.sit))o.push('Toda pessoa presa em flagrante deve ser apresentada ao juiz em até 24 horas, na audiência de custódia. Reúna logo comprovantes de residência e de trabalho do preso: eles ajudam a defesa a pedir a liberdade.');
        if(/intimação/.test(r.sit))o.push('Quem é intimado para depor como investigado tem direito de ficar em silêncio e de estar acompanhado de advogado. Evite prestar depoimento sem orientação.');
        if(/processo criminal/.test(r.sit))o.push('Dependendo do crime e da pena, pode caber acordo de não persecução penal, transação penal ou suspensão do processo, que evitam a condenação.');
        if(/condenado/.test(r.sit))o.push('Na execução da pena há direitos como progressão de regime, livramento condicional, remição pelo trabalho e estudo, indulto e comutação. As calculadoras do site ajudam a estimar as datas.');
        if(/vítima/.test(r.sit))o.push('A vítima pode registrar ocorrência, pedir medidas protetivas quando houver risco e atuar no processo como assistente de acusação, além de buscar a reparação do dano.');
        if(r.prazo==='Sim')o.unshift('Há prazo ou audiência próxima: envie o resumo agora para que o caso seja analisado com prioridade.');
        return o;},
      docs:['Documento de identidade da pessoa envolvida','Número do processo ou do inquérito, se souber','Intimação, mandado ou decisão recebida','Comprovantes de residência e de trabalho','Atestado de pena (para quem já cumpre pena)'],
      links:[['/respostas/audiencia-de-custodia-prazo-24-horas/','Audiência de custódia em 24 horas'],['/respostas/reu-primario-pena-ate-4-anos-vai-preso/','Réu primário com pena de até 4 anos'],['/calculadora-de-progressao-de-regime/','Calculadora de progressão de regime'],['/verificador-de-indulto/','Verificador de indulto']]},
    banco:{t:'Banco, dívida ou nome sujo',area:'Direito do Consumidor',pag:'/direito-do-consumidor/',
      qs:[{k:'sit',p:'O que aconteceu?',o:['Meu nome foi negativado indevidamente','Paguei e meu nome continua sujo','Recebo cobrança de algo que não devo','Conta bancária ou maquininha bloqueada','Caí em golpe do Pix ou fraude bancária','Descontos de empréstimo que não reconheço ou abusivos']},
          {k:'quando',p:'Quando isso começou?',o:['Nos últimos 7 dias','Neste mês','Há mais de um mês']}],
      orient:function(r){var o=[];
        if(/indevidamente|cobrança/.test(r.sit))o.push('Negativação ou cobrança sem dívida é falha do serviço e costuma gerar a retirada do nome e indenização por danos morais.');
        if(/continua sujo/.test(r.sit))o.push('Depois do pagamento, o credor tem 5 dias úteis para retirar o nome dos cadastros (Súmula 548 do STJ). Passado esse prazo, a manutenção é indevida.');
        if(/bloqueada/.test(r.sit))o.push('O bloqueio de conta ou de valores precisa de motivo claro e informado. O bloqueio prolongado sem justificativa pode ser questionado na Justiça, inclusive com pedido urgente de liberação.');
        if(/golpe|fraude/.test(r.sit))o.push('Em golpe do Pix, conteste imediatamente no banco pedindo o MED (Mecanismo Especial de Devolução), registre boletim de ocorrência e guarde todos os comprovantes. Quanto mais rápido, maior a chance de recuperar o dinheiro.');
        if(/empréstimo/.test(r.sit))o.push('Empréstimo não contratado deve ser cancelado, com devolução dos valores descontados. Em descontos abusivos, a autorização de débito pode ser revogada e há proteção contra o superendividamento.');
        if(r.quando==='Nos últimos 7 dias'&&/golpe|fraude/.test(r.sit))o.unshift('Como foi há poucos dias, ainda dá tempo de pedir o MED ao banco, que tem prazo curto.');
        return o;},
      docs:['Print ou certidão da consulta do SPC/Serasa','Extratos bancários do período','Comprovantes de pagamento e de transferência','Protocolos de atendimento e conversas com o banco','Boletim de ocorrência (em caso de golpe)'],
      links:[['/blog/golpe-do-pix-o-que-fazer-e-como-recuperar-o-dinheiro/','Golpe do Pix: o que fazer'],['/blog/conta-bancaria-ou-maquininha-bloqueada-o-que-fazer/','Conta ou maquininha bloqueada'],['/respostas/prazo-para-tirar-o-nome-do-spc-e-serasa-apos-pagar-a-divida/','Nome no SPC depois de pagar'],['/respostas/banco-pode-descontar-emprestimo-da-conta-salario/','Desconto de empréstimo na conta salário']]},
    consumo:{t:'Compra, produto, voo ou serviço',area:'Direito do Consumidor',pag:'/direito-do-consumidor/',
      qs:[{k:'sit',p:'Qual é o problema?',o:['Produto com defeito','Quero cancelar uma compra pela internet','Voo cancelado, atrasado ou bagagem extraviada','Minha conta de motorista de aplicativo foi desativada','Plano de saúde, telefonia, internet ou outro serviço']},
          {k:'quando',p:'Quando aconteceu?',o:['Nos últimos 7 dias','Neste mês','Há mais de um mês']}],
      orient:function(r){var o=[];
        if(/defeito/.test(r.sit))o.push('A loja tem 30 dias para resolver o defeito. Se não resolver, você escolhe entre troca, dinheiro de volta ou desconto. O prazo para reclamar é de 30 dias (não duráveis) ou 90 dias (duráveis).');
        if(/cancelar/.test(r.sit))o.push('Compras feitas fora da loja física podem ser canceladas em até 7 dias do recebimento, com devolução integral, inclusive do frete.');
        if(/Voo/.test(r.sit))o.push('A companhia deve oferecer alimentação a partir de 2 horas de espera e hotel a partir de 4 horas. Com atraso acima de 4 horas ou cancelamento, você escolhe entre reacomodação, reembolso ou outro transporte. A indenização depende da prova do prejuízo.');
        if(/motorista/.test(r.sit))o.push('A plataforma pode encerrar a parceria, mas precisa agir com transparência e dar chance de defesa. A desativação sem motivo e sem provas pode gerar reativação e indenização.');
        if(/Plano|telefonia/.test(r.sit))o.push('Cobranças indevidas, cancelamentos e negativas de serviço podem ser questionados com base no Código de Defesa do Consumidor. Guarde os protocolos de atendimento.');
        if(r.quando==='Nos últimos 7 dias'&&/cancelar/.test(r.sit))o.unshift('Ainda está dentro do prazo de 7 dias: comunique a desistência à loja por escrito o quanto antes.');
        return o;},
      docs:['Nota fiscal ou comprovante de compra','Cartão de embarque e comunicações da companhia (voos)','Prints do aplicativo e das mensagens recebidas','Protocolos de atendimento','Fotos ou vídeos do problema'],
      links:[['/respostas/prazo-para-troca-de-produto-com-defeito/','Produto com defeito'],['/respostas/direito-de-arrependimento-compra-pela-internet/','Arrependimento em compra online'],['/blog/voo-cancelado-ou-atrasado-direitos-e-indenizacao/','Voo cancelado ou atrasado'],['/blog/conta-de-motorista-de-aplicativo-desativada-o-que-fazer/','Conta de motorista desativada']]},
    inss:{t:'INSS e benefícios',area:'Direito Previdenciário',pag:'/advogado-previdenciario/',
      qs:[{k:'sit',p:'Qual é a situação?',o:['Meu benefício foi negado','O INSS está demorando para responder','Quero saber se tenho direito a aposentadoria','BPC/LOAS para idoso ou pessoa com deficiência','Salário-maternidade','Auxílio-doença ou incapacidade']},
          {k:'quando',p:'Quando foi o pedido ou a decisão do INSS?',o:['Ainda não fiz o pedido','Há menos de 30 dias','Entre 30 e 90 dias','Há mais de 90 dias']}],
      orient:function(r){var o=[];
        if(/negado/.test(r.sit))o.push('Da negativa cabe recurso administrativo em 30 dias, ou ação na Justiça Federal. Muitas negativas são revertidas com documentos complementares ou nova perícia.');
        if(/demorando/.test(r.sit))o.push('O INSS tem de 30 a 90 dias para analisar, conforme o benefício. Confira se há exigência pendente no Meu INSS; se o prazo estourar, é possível pedir na Justiça que o INSS decida.');
        if(/aposentadoria/.test(r.sit))o.push('O direito depende da idade, do tempo de contribuição e das regras de transição da Reforma da Previdência. Um planejamento com o CNIS evita pedidos negados e valores menores.');
        if(/BPC/.test(r.sit))o.push('O BPC paga 1 salário mínimo a idosos com 65 anos ou mais e a pessoas com deficiência de baixa renda, mesmo sem contribuição. É preciso estar inscrito no CadÚnico.');
        if(/maternidade/.test(r.sit))o.push('O salário-maternidade é pago por 120 dias. Desempregadas e autônomas também podem ter direito, conforme as contribuições.');
        if(/doença/.test(r.sit))o.push('O auxílio por incapacidade exige, em regra, 12 contribuições e perícia que comprove a incapacidade. Laudos e exames atualizados são essenciais.');
        return o;},
      docs:['Documento de identidade e CPF','Extrato do CNIS (Meu INSS)','Carta de indeferimento ou protocolo do pedido','Laudos e exames médicos (benefícios por incapacidade e BPC)','Comprovante de inscrição no CadÚnico (BPC)'],
      links:[['/respostas/prazo-do-inss-para-analisar-pedido-de-beneficio/','Prazo do INSS para analisar'],['/respostas/bpc-loas-quem-tem-direito-sem-contribuir/','BPC/LOAS sem contribuição'],['/blog/bpc-loas-negado-pelo-inss-como-recorrer/','BPC/LOAS negado: como recorrer'],['/blog/salario-maternidade-quem-tem-direito-e-como-pedir/','Salário-maternidade']]},
    familia:{t:'Família: pensão, divórcio ou guarda',area:'Direito de Família',pag:'/direito-de-familia/',
      qs:[{k:'sit',p:'Qual é a situação?',o:['Quero pedir pensão alimentícia','A pensão não está sendo paga','Quero revisar o valor ou parar de pagar a pensão','Divórcio ou fim de união estável','Guarda ou convivência com os filhos']},
          {k:'acordo',p:'Existe acordo com a outra parte?',o:['Sim, estamos de acordo','Não há acordo','Em parte']}],
      orient:function(r){var o=[];
        if(/pedir pensão/.test(r.sit))o.push('A pensão considera as necessidades do filho e as possibilidades de quem paga. Pode ser pedida em juízo com fixação de alimentos provisórios logo no início.');
        if(/não está sendo paga/.test(r.sit))o.push('A dívida das 3 últimas parcelas permite pedir a prisão civil do devedor, de 1 a 3 meses. As parcelas mais antigas são cobradas com penhora de bens e salário.');
        if(/revisar/.test(r.sit))o.push('A pensão não acaba sozinha aos 18 anos nem pode ser reduzida por conta própria: é preciso ação de revisão ou exoneração. Parar de pagar pode gerar prisão.');
        if(/Divórcio/.test(r.sit))o.push(r.acordo==='Sim, estamos de acordo'?'Com acordo, o divórcio pode ser feito em cartório, inclusive com filhos menores, se guarda e pensão já estiverem definidas na Justiça.':'Sem acordo, o divórcio é feito na Justiça, que decide também sobre partilha, guarda e pensão.');
        if(/Guarda/.test(r.sit))o.push('A regra é a guarda compartilhada, sempre pensando no melhor interesse da criança. A convivência pode ser regulamentada por acordo homologado ou decisão judicial.');
        return o;},
      docs:['Certidão de nascimento dos filhos','Certidão de casamento ou prova da união','Comprovantes de renda e de despesas dos filhos','Decisão ou acordo anterior de pensão, se houver','Relação dos bens do casal'],
      links:[['/blog/pensao-alimenticia-guia-completo/','Pensão alimentícia: guia completo'],['/respostas/prisao-por-divida-de-pensao-alimenticia/','Prisão por dívida de pensão'],['/respostas/pensao-alimenticia-ate-que-idade/','Pensão até que idade'],['/respostas/divorcio-em-cartorio-com-filhos-menores/','Divórcio em cartório com filhos menores']]},
    empresa:{t:'Empresa, tributos ou contratos',area:'Consultoria Tributária',pag:'/consultoria-tributaria/',
      qs:[{k:'sit',p:'O que você precisa?',o:['Entender a reforma tributária para minha empresa ou profissão','Revisar ou elaborar um contrato','Dívida ou cobrança de tributos','Outro assunto empresarial']}],
      orient:function(r){var o=[];
        if(/reforma/.test(r.sit))o.push('A reforma tributária está em fase de teste em 2026. A CBS substitui PIS e Cofins em 2027 e o IBS substitui ICMS e ISS até 2033. Vale revisar preços, contratos e o regime tributário desde já.');
        if(/contrato/.test(r.sit))o.push('Um contrato bem redigido previne conflitos: defina objeto, prazos, multas, forma de rescisão e foro.');
        if(/tributos/.test(r.sit))o.push('Dívidas tributárias podem ter parcelamento, transação com descontos ou defesa contra cobranças indevidas e prescritas.');
        return o;},
      docs:['Contrato social ou CNPJ','Contratos ou minutas envolvidos','Notificações, autos de infração ou certidões de débito','Regime tributário atual (Simples, Lucro Presumido ou Real)'],
      links:[['/respostas/quando-a-reforma-tributaria-comeca-a-valer/','Cronograma da reforma tributária'],['/blog/reforma-tributaria-o-que-muda-para-empresas-e-profissionais/','Reforma tributária: o que muda']]},
    outro:{t:'Outro assunto',area:'Outro assunto',pag:'/#areas',qs:[],
      orient:function(){return ['Descreva o que aconteceu no campo abaixo. O advogado analisa e retorna pelo WhatsApp.'];},
      docs:['Documentos relacionados ao problema','Prints de conversas e comprovantes'],links:[['/respostas/','Respostas jurídicas diretas'],['/blog/','Blog jurídico']]}
  };
  var est={p:null,r:{}},passo=raiz.querySelector('.as-passo'),barra=raiz.querySelector('.as-barra span');
  function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild;}
  function prog(n,t){barra.style.width=Math.round(n/t*100)+'%';}
  function topo(){raiz.scrollIntoView({behavior:'smooth',block:'start'});}
  function inicio(){
    est={p:null,r:{}};prog(0,1);
    var h='<div><p class="as-tit">Com o que você precisa de ajuda?</p><div class="as-opcoes as-grade">';
    Object.keys(P).forEach(function(k){h+='<button type="button" class="as-op" data-p="'+k+'">'+P[k].t+'</button>';});
    passo.innerHTML='';passo.appendChild(el(h+'</div></div>'));
    passo.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){est.p=b.dataset.p;try{gtag('event','assistente_iniciado',{problema:est.p});}catch(e){}pergunta(0);topo();};});
  }
  function total(){return P[est.p].qs.length+2;}
  function pergunta(i){
    var c=P[est.p];if(i>=c.qs.length)return gerais();
    var q=c.qs[i];prog(i+1,total());
    var h='<div><p class="as-area">'+c.t+'</p><p class="as-tit">'+q.p+'</p><div class="as-opcoes">';
    q.o.forEach(function(o,j){h+='<button type="button" class="as-op" data-j="'+j+'">'+o+'</button>';});
    h+='</div><button type="button" class="as-voltar">← Voltar</button></div>';
    passo.innerHTML='';passo.appendChild(el(h));
    passo.querySelectorAll('[data-j]').forEach(function(b){b.onclick=function(){est.r[q.k]=q.o[+b.dataset.j];pergunta(i+1);topo();};});
    passo.querySelector('.as-voltar').onclick=function(){i?pergunta(i-1):inicio();};
  }
  function gerais(){
    var c=P[est.p];prog(c.qs.length+1,total());
    var h='<div><p class="as-area">'+c.t+'</p><p class="as-tit">Conte um pouco mais</p>'+
      '<label class="as-campo">Já existe processo na Justiça?<select name="processo"><option>Não</option><option>Sim</option><option>Não sei</option></select></label>'+
      '<label class="as-campo">Descreva brevemente o que aconteceu<textarea name="desc" rows="4" maxlength="800" placeholder="Ex.: fui demitido em outubro e até hoje não recebi a rescisão."></textarea></label>'+
      '<div class="as-linha"><label class="as-campo">Seu nome<input name="nome" autocomplete="name"></label><label class="as-campo">Cidade/UF<input name="cidade" autocomplete="address-level2"></label></div>'+
      '<label class="as-campo">Melhor horário para retorno<select name="hora"><option>Qualquer horário</option><option>Manhã</option><option>Tarde</option><option>Noite</option></select></label>'+
      '<p class="as-nota">Evite informar dados sensíveis, como senhas ou números de documentos. O site não armazena suas respostas: o resumo só é enviado se você tocar no botão do WhatsApp.</p>'+
      '<button type="button" class="btn btn-escuro as-ver">Ver orientações</button> <button type="button" class="as-voltar">← Voltar</button></div>';
    passo.innerHTML='';passo.appendChild(el(h));
    passo.querySelector('.as-voltar').onclick=function(){if(c.qs.length)pergunta(c.qs.length-1);else inicio();};
    passo.querySelector('.as-ver').onclick=function(){
      ['processo','desc','nome','cidade','hora'].forEach(function(k){est.r[k]=passo.querySelector('[name='+k+']').value.trim();});
      resultado();topo();};
  }
  function resultado(){
    var c=P[est.p],r=est.r;prog(1,1);
    var o=c.orient(r);if(r.processo==='Sim')o.push('Como já existe processo, tenha em mãos o número dele: os prazos processuais são curtos.');
    var h='<div><p class="as-area">'+c.t+'</p><p class="as-tit">Orientações iniciais</p><ul class="as-lista">'+o.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>'+
      '<p class="as-sub">Documentos que costumam ser necessários</p><ul class="as-docs">'+c.docs.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>'+
      '<p class="as-sub">Leia também</p><ul class="as-links">'+c.links.map(function(l){return '<li><a href="'+l[0]+'">'+l[1]+'</a></li>';}).join('')+'</ul>'+
      '<div class="as-envio"><p><strong>Próximo passo:</strong> envie o resumo ao advogado pelo WhatsApp. A análise do seu caso é feita pessoalmente pelo Dr. Breno.</p>'+
      '<a class="btn btn-wa as-wa" target="_blank" rel="noopener" href="#">Enviar resumo pelo WhatsApp</a></div>'+
      '<p class="as-nota">As orientações acima são informações gerais e não substituem a análise do caso por um advogado.</p>'+
      '<button type="button" class="as-voltar">↺ Recomeçar</button></div>';
    passo.innerHTML='';passo.appendChild(el(h));
    var linhas=['Olá! Usei o atendimento do site.','Assunto: '+c.t];
    c.qs.forEach(function(q){if(r[q.k])linhas.push(q.p+' '+r[q.k]);});
    linhas.push('Processo na Justiça: '+r.processo);
    if(r.desc)linhas.push('Relato: '+r.desc);
    if(r.nome)linhas.push('Nome: '+r.nome);
    if(r.cidade)linhas.push('Cidade: '+r.cidade);
    linhas.push('Melhor horário: '+r.hora);
    var a=passo.querySelector('.as-wa');a.href='https://wa.me/'+WA+'?text='+encodeURIComponent(linhas.join('\n'));
    a.addEventListener('click',function(){if(window.BFTrack)BFTrack.lead('assistente',BFTrack.normArea(c.area),{problema:est.p});});
    passo.querySelector('.as-voltar').onclick=function(){inicio();topo();};
    try{gtag('event','assistente_concluido',{area:window.BFTrack?BFTrack.normArea(c.area):c.area,problema:est.p});}catch(e){}
  }
  var ini=new URLSearchParams(location.search).get('p');
  if(ini&&P[ini]){est.p=ini;try{gtag('event','assistente_iniciado',{problema:ini});}catch(e){}pergunta(0);}else inicio();
})();
