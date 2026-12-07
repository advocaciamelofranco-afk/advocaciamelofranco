(function(){
  var f=document.querySelector('.js-livr');if(!f)return;
  var res=document.querySelector('.calc-res'),erro=f.querySelector('.calc-erro'),DIA=864e5;
  function n(v){v=parseInt(v,10);return isNaN(v)||v<0?0:v;}
  function fmt(d){return ('0'+d.getUTCDate()).slice(-2)+'/'+('0'+(d.getUTCMonth()+1)).slice(-2)+'/'+d.getUTCFullYear();}
  function addYMD(d,a,m,dd){var r=new Date(Date.UTC(d.getUTCFullYear()+a,d.getUTCMonth()+m,1));var u=new Date(Date.UTC(r.getUTCFullYear(),r.getUTCMonth()+1,0)).getUTCDate();r.setUTCDate(Math.min(d.getUTCDate(),u));return new Date(r.getTime()+dd*DIA);}
  function txt(a,m,d){var p=[];if(a)p.push(a+(a>1?' anos':' ano'));if(m)p.push(m+(m>1?' meses':' mês'));if(d||!p.length)p.push(d+(d===1?' dia':' dias'));return p.join(', ').replace(/, ([^,]*)$/,' e $1');}
  function dur(dias,ini){var fim=new Date(ini.getTime()+dias*DIA),a=0,m=0;while(addYMD(ini,a+1,0,0)<=fim)a++;while(addYMD(ini,a,m+1,0)<=fim)m++;return txt(a,m,Math.round((fim-addYMD(ini,a,m,0))/DIA));}
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var d=new FormData(f),a=n(d.get('anos')),m=n(d.get('meses')),dd=n(d.get('dias')),rem=n(d.get('remidos')),bs=d.get('base');
    if(!a&&!m&&!dd){erro.textContent='Informe a pena.';erro.hidden=false;return;}
    if(!bs){erro.textContent='Informe a data do início do cumprimento.';erro.hidden=false;return;}
    erro.hidden=true;
    var p=bs.split('-'),base=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));
    var total=Math.round((addYMD(base,a,m,dd)-base)/DIA),crime=d.get('crime'),sit=d.get('sit'),notas=[];
    var cards=res.querySelector('.calc-cards'),alt=res.querySelector('.r-alt-box'),v=res.querySelector('.calc-veredito');
    var fim=new Date(base.getTime()+Math.max(total-rem,0)*DIA);
    res.querySelector('.r-fim').textContent=fmt(fim);
    var proibido=crime==='morte'||(crime==='hediondo'&&sit==='especifico');
    if(proibido){
      v.innerHTML='<strong>O livramento condicional é proibido</strong> neste caso ('+(crime==='morte'?'crime hediondo com resultado morte, art. 112, VI, "a", e VIII, da LEP':'reincidência específica em crime hediondo, art. 83, V, do Código Penal')+').';
      cards.hidden=true;notas.push('Ainda é possível a progressão de regime. Use a calculadora de progressão para ver as datas.');
    }else{
      cards.hidden=false;
      var fr,rot;
      if(crime==='hediondo'){fr=2/3;rot='mais de 2/3 (crime hediondo ou equiparado)';}
      else if(sit==='reinc'||sit==='especifico'){fr=1/2;rot='mais de 1/2 (reincidente em crime doloso)';}
      else{fr=1/3;rot=sit==='maus'?'mais de 1/3 (entendimento mais favorável para primário com maus antecedentes)':'mais de 1/3 (primário com bons antecedentes)';}
      function data(x){var t=Math.floor(total*x)+1;return {t:t,d:new Date(base.getTime()+Math.max(t-rem,0)*DIA)};}
      var r=data(fr);
      v.innerHTML='Fração aplicada: <strong>'+rot+'</strong>. Pena considerada: '+txt(a,m,dd)+'.';
      res.querySelector('.r-livr').textContent=fmt(r.d);
      res.querySelector('.r-livr-t').textContent=dur(r.t,base)+' de pena cumprida';
      if(sit==='maus'&&crime==='comum'){var r2=data(1/2);alt.hidden=false;res.querySelector('.r-alt').textContent=fmt(r2.d);res.querySelector('.r-alt-t').textContent='alguns juízes aplicam 1/2 para maus antecedentes';}
      else alt.hidden=true;
      if(total<730)notas.unshift('A pena informada é menor que 2 anos. O livramento exige pena de 2 anos ou mais, somando as condenações.');
      if(rem>0)notas.push('Os '+rem+' dias remidos foram descontados.');
      notas.push('Também são exigidos bom comportamento, nenhuma falta grave nos últimos 12 meses e reparação do dano, salvo impossibilidade.');
    }
    var ul=res.querySelector('.calc-notas');ul.innerHTML='';
    notas.forEach(function(t){var li=document.createElement('li');li.textContent=t;ul.appendChild(li);});
    var msg='Olá! Usei a calculadora de livramento condicional do site.\nPena: '+txt(a,m,dd)+'\nInício: '+fmt(base)+'\nResultado: '+(proibido?'livramento proibido':'livramento a partir de '+res.querySelector('.r-livr').textContent)+'\nGostaria que um advogado conferisse o cálculo.';
    res.querySelector('.calc-wa').href='https://wa.me/5508005510109?text='+encodeURIComponent(msg);
    res.hidden=false;res.scrollIntoView({behavior:'smooth',block:'start'});
    try{gtag('event','calculadora_livramento');}catch(e){}
  });
})();
