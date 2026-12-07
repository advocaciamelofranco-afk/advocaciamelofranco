(function(){
  var f=document.querySelector('.js-resc');if(!f)return;
  var erro=f.querySelector('.calc-erro'),tipo=f.querySelector('[name=tipo]'),aviso=f.querySelector('[name=aviso]');
  var OPC={sem:[['indenizado','Indenizado (a empresa dispensou o cumprimento e vai pagar)'],['trabalhado','Trabalhado']],
    pedido:[['trabalhado','Trabalhado'],['naocumprido','Não cumprido (a empresa vai descontar)'],['dispensado','Dispensado pela empresa sem desconto']],
    acordo:[['indenizado','Indenizado pela metade (regra do acordo)']],justa:[['nao','Não se aplica']]};
  function opcoes(){aviso.innerHTML='';OPC[tipo.value].forEach(function(o){var op=document.createElement('option');op.value=o[0];op.textContent=o[1];aviso.appendChild(op);});}
  tipo.addEventListener('change',opcoes);opcoes();
  function cod(o){return 'RC-'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');}
  function br(s){return s.split('-').reverse().join('/');}
  var NOMES={sem:'Demissão sem justa causa',pedido:'Pedido de demissão',justa:'Demissão por justa causa',acordo:'Acordo entre as partes'};
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var d=new FormData(f),sal=parseFloat(String(d.get('sal')).replace(/\./g,'').replace(',','.')),adm=d.get('adm'),dem=d.get('dem');
    var fg=d.get('fgts')?parseFloat(String(d.get('fgts')).replace(/\./g,'').replace(',','.')):0;
    var msgErro=!(sal>0)?'Informe o salário.':!adm?'Informe a data de admissão.':!dem?'Informe o último dia de trabalho.':dem<=adm?'O último dia de trabalho deve ser depois da admissão.':'';
    if(msgErro){erro.textContent=msgErro;erro.hidden=false;return;}
    erro.hidden=true;
    var o={sal:sal,adm:adm,dem:dem,tipo:d.get('tipo'),aviso:d.get('aviso'),venc:+d.get('venc'),fgts:fg||0};
    var nome=(d.get('nome')||'').trim();
    var msg='Olá! Preenchi a calculadora de rescisão do site e gostaria de receber o cálculo.'+(nome?'\nNome: '+nome:'')+
      '\nSalário: R$ '+sal.toFixed(2).replace('.',',')+'\nAdmissão: '+br(adm)+'\nÚltimo dia: '+br(dem)+'\nMotivo: '+NOMES[o.tipo]+
      '\nFérias vencidas: '+o.venc+(fg?'\nSaldo FGTS: R$ '+fg.toFixed(2).replace('.',','):'')+'\nCódigo: '+cod(o);
    try{gtag('event','calculadora_rescisao',{tipo:o.tipo});}catch(e){}
    try{gtag('event','conversion',{send_to:'AW-715325398/EM_1CND57eIcENb_i9UC'});gtag('event','clique_whatsapp');}catch(e){}
    try{fbq('track','Lead');}catch(e){}
    window.open('https://wa.me/5508005510109?text='+encodeURIComponent(msg),'_blank','noopener');
    f.querySelector('.calc-ok').hidden=false;
  });
})();
