(function(){
  var f=document.querySelector('.js-calc');if(!f)return;
  var res=document.querySelector('.calc-res'),erro=f.querySelector('.calc-erro');
  var DIA=864e5;
  function n(v){v=parseInt(v,10);return isNaN(v)||v<0?0:v;}
  function fmt(d){return ('0'+d.getUTCDate()).slice(-2)+'/'+('0'+(d.getUTCMonth()+1)).slice(-2)+'/'+d.getUTCFullYear();}
  function addYMD(d,a,m,dd){var r=new Date(Date.UTC(d.getUTCFullYear()+a,d.getUTCMonth()+m,1));var ult=new Date(Date.UTC(r.getUTCFullYear(),r.getUTCMonth()+1,0)).getUTCDate();r.setUTCDate(Math.min(d.getUTCDate(),ult));return new Date(r.getTime()+dd*DIA);}
  function dur(dias,ini){ini=ini||new Date(Date.UTC(2001,0,1));var fim=new Date(ini.getTime()+dias*DIA),a=0,m=0;
    while(addYMD(ini,a+1,0,0)<=fim)a++;while(addYMD(ini,a,m+1,0)<=fim)m++;var d=Math.round((fim-addYMD(ini,a,m,0))/DIA);return txt(a,m,d);}
  function txt(a,m,d){var p=[];if(a)p.push(a+(a>1?' anos':' ano'));if(m)p.push(m+(m>1?' meses':' mês'));if(d||!p.length)p.push(d+(d===1?' dia':' dias'));return p.join(', ').replace(/, ([^,]*)$/,' e $1');}
  function pct(x){return (Math.round(x*1000)/10).toString().replace('.',',')+'%';}
  function fracao(c,r,antigo,mae,notas){
    var nova={comum:r==='nao'?.16:.20,violento:r==='nao'?.25:.30,hediondo:r==='hediondo'?.60:.40,morte:r==='hediondo'?.70:.50}[c];
    var rot='regra atual do art. 112 da LEP';
    if(antigo){
      var velha=(c==='hediondo'||c==='morte')?(r==='nao'?.4:.6):1/6;
      if(velha<nova){nova=velha;rot='regra anterior ao Pacote Anticrime, mais favorável neste caso';}
    }
    if((c==='hediondo'||c==='morte')&&r==='comum')notas.push('Reincidência por crime comum: pelo STJ, aplica-se a fração de primário em hediondo (40% ou 50%), e não a de 60% ou 70%.');
    if(mae){
      if(c!=='violento'&&c!=='morte'&&r==='nao'){if(.125<nova){nova=.125;rot='art. 112, § 3º, da LEP (gestante ou mãe/responsável)';}notas.push('A fração de 1/8 exige também que o crime não tenha sido contra o filho ou dependente, bom comportamento e não integrar organização criminosa.');}
      else notas.push('A fração de 1/8 para gestantes e mães só vale para mulheres primárias condenadas por crime sem violência ou grave ameaça.');
    }
    if(c==='morte')notas.push('Nos crimes hediondos com resultado morte, a lei veda o livramento condicional.');
    return {f:nova,rot:rot};
  }
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var d=new FormData(f),a=n(d.get('anos')),m=n(d.get('meses')),dd=n(d.get('dias')),rem=n(d.get('remidos'));
    var bs=d.get('base');
    if(!bs){erro.textContent='Informe a data-base.';erro.hidden=false;return;}
    if(!a&&!m&&!dd){erro.textContent='Informe a pena (anos, meses ou dias).';erro.hidden=false;return;}
    erro.hidden=true;
    var p=bs.split('-'),base=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));
    var total=Math.round((addYMD(base,a,m,dd)-base)/DIA);
    var notas=[],fr=fracao(d.get('crime'),d.get('reinc'),!!d.get('antigo'),!!d.get('mae'),notas);
    var t1=Math.ceil(total*fr.f),d1=new Date(base.getTime()+Math.max(t1-rem,0)*DIA);
    var saldo=total-t1,t2=Math.ceil(saldo*fr.f),d2=new Date(d1.getTime()+t2*DIA);
    var fimDias=Math.max(total-rem,0),fim=new Date(base.getTime()+fimDias*DIA);
    if(rem>=t1)notas.unshift('Os dias remidos já cobrem a fração da primeira progressão.');
    if(rem>0)notas.push('Os '+rem+' dias remidos foram descontados da primeira etapa e do fim da pena.');
    notas.push('Para crimes cometidos a partir de 11/04/2024, a progressão também exige exame criminológico. Falta grave reinicia a contagem.');
    res.querySelector('.calc-fracao').innerHTML='Fração aplicada: <strong>'+pct(fr.f)+'</strong> ('+fr.rot+'). Pena considerada: '+dur(total,base)+'.';
    res.querySelector('.r-semi').textContent=fmt(d1);
    res.querySelector('.r-semi-t').textContent=dur(t1,base)+' de pena cumprida';
    res.querySelector('.r-aberto').textContent=fmt(d2);
    res.querySelector('.r-aberto-t').textContent='+ '+dur(t2,d1)+' no semiaberto';
    res.querySelector('.r-fim').textContent=fmt(fim);
    res.querySelector('.r-fim-t').textContent='sem considerar indulto ou comutação';
    var ul=res.querySelector('.calc-notas');ul.innerHTML='';
    notas.forEach(function(t){var li=document.createElement('li');li.textContent=t;ul.appendChild(li);});
    var msg='Olá! Usei a calculadora de progressão de regime do site.\nPena: '+dur(total,base)+'\nData-base: '+fmt(base)+'\nFração: '+pct(fr.f)+'\nSemiaberto previsto: '+fmt(d1)+'\nAberto previsto: '+fmt(d2)+'\nGostaria que um advogado conferisse o cálculo.';
    res.querySelector('.calc-wa').href='https://wa.me/5508005510109?text='+encodeURIComponent(msg);
    res.hidden=false;res.scrollIntoView({behavior:'smooth',block:'start'});
    try{gtag('event','calculadora_progressao',{fracao:fr.f});}catch(e){}
  });
})();
