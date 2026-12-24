(function(){
  /* Regras do Decreto 13.218/2026 (publicado em 23/12/2026). Atualizar REF, DEC e as hipóteses quando sair o decreto de 2027. */
  var REF=Date.UTC(2026,11,25),REF_TXT='25/12/2026',DEC='Decreto 13.218/2026';
  var f=document.querySelector('.js-indulto');if(!f)return;
  var res=document.querySelector('.calc-res'),erro=f.querySelector('.calc-erro'),DIA=864e5;
  function n(v){v=parseInt(v,10);return isNaN(v)||v<0?0:v;}
  function addYM(d,a,m){var r=new Date(Date.UTC(d.getUTCFullYear()+a,d.getUTCMonth()+m,1));var u=new Date(Date.UTC(r.getUTCFullYear(),r.getUTCMonth()+1,0)).getUTCDate();r.setUTCDate(Math.min(d.getUTCDate(),u));return r;}
  function dur(dias){if(dias<0)dias=0;var a=Math.floor(dias/365),r=dias%365,m=Math.floor(r/30.4),d=Math.round(r-m*30.4),p=[];if(d>=30){m++;d=0;}if(a)p.push(a+(a>1?' anos':' ano'));if(m)p.push(m+(m>1?' meses':' mês'));if(d||!p.length)p.push(d+(d===1?' dia':' dias'));return p.join(', ').replace(/, ([^,]*)$/,' e $1');}
  function fr(x){return {0.2:'1/5',0.25:'1/4',0.125:'1/8'}[x]||({}[x])||(Math.abs(x-1/3)<1e-9?'1/3':Math.abs(x-1/6)<1e-9?'1/6':Math.abs(x-.5)<1e-9?'1/2':Math.abs(x-1/10)<1e-9?'1/10':Math.abs(x-1/12)<1e-9?'1/12':Math.abs(x-1/16)<1e-9?'1/16':Math.round(x*100)+'%');}
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var d=new FormData(f),a=n(d.get('anos')),m=n(d.get('meses')),rem=n(d.get('remidos')),ini=d.get('inicio');
    if(!a&&!m){erro.textContent='Informe a pena.';erro.hidden=false;return;}
    if(!ini){erro.textContent='Informe a data do início do cumprimento.';erro.hidden=false;return;}
    erro.hidden=true;
    var p=ini.split('-'),base=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));
    var total=Math.round((addYM(base,a,m)-base)/DIA),anos=a+m/12;
    var cump=Math.round((REF-base)/DIA)+rem,reinc=d.get('reinc')==='sim',crime=d.get('crime'),reg=d.get('regime');
    var semViol=crime!=='violento',idade=d.get('idade'),mulher=!!d.get('mulher'),filhos=!!d.get('filhos'),pcd=!!d.get('pcd');
    var metade=idade==='idoso'||filhos||pcd;
    var notas=[],ok=null,vered='',cls='';
    function fim(v,c){vered=v;cls=c;}
    if(cump<0){fim('O cumprimento começou depois de '+REF_TXT+', a data de referência do '+DEC+'. Pelo decreto atual não há direito; será preciso aguardar o próximo decreto, que costuma sair no fim do ano.','nao');}
    else if(crime==='impeditivo'){fim('Pelo '+DEC+', esse tipo de crime (incluindo organização criminosa, milícia e os crimes da Lei Antifacção) <strong>não é alcançado pelo indulto nem pela comutação</strong>.','nao');notas.push('Se a pessoa cumpre pena também por um crime comum, o indulto desse crime pode ser declarado depois de cumpridos 2/3 da pena do crime impeditivo.');}
    else if(crime==='adm'&&anos>4){fim('Pelo '+DEC+', corrupção, peculato, lavagem, licitação e crimes financeiros só são alcançados quando a pena não passa de 4 anos.','nao');}
    else if(d.get('excluido')){fim('Pelo '+DEC+', quem fez colaboração premiada, está no RDD, em presídio de segurança máxima ou lidera facção <strong>não é alcançado</strong>.','nao');notas.push('A exclusão por liderança de facção precisa ser fundamentada em elementos objetivos. Se não houver prova, o pedido pode ser feito.');}
    else if(d.get('falta')){fim('A falta grave reconhecida nos 12 meses anteriores a '+REF_TXT+' <strong>impede o indulto e a comutação</strong> pelo '+DEC+'.','nao');notas.push('Se a falta foi reconhecida sem audiência de justificação ou sem defesa, ela pode ser questionada.');}
    else{
      var hip=[],k=metade?.5:1;
      function add(nome,fracao,cond){if(!cond)return;hip.push({nome:nome,f:fracao,dias:Math.ceil(total*fracao)});}
      add('art. 9º, I: pena de até 8 anos por crime sem violência',(reinc?1/3:1/5)*k,semViol&&anos<=8);
      add('art. 9º, II: pena de até 12 anos por crime sem violência',(reinc?1/2:1/3)*k,semViol&&anos<=12);
      add('art. 9º, III: pena de até 4 anos por crime com violência',(reinc?1/2:1/3)*k,!semViol&&anos<=4);
      add('art. 9º, VII: regime aberto, restritiva de direitos ou sursis',(reinc?1/5:1/6)*k,reg==='aberto'||reg==='restritiva');
      if(mulher&&semViol&&(filhos||idade==='idoso'||idade==='jovem'||pcd))add('art. 10: indulto especial da mulher',1/8,true);
      var anosCump=(cump)/365.25,lim=(reinc?20:15)*k;
      if(anosCump>=lim)hip.push({nome:'art. 9º, IV: '+lim+' anos de pena cumpridos',f:0,dias:0});
      if((reg==='livramento'||reg==='aberto')&&(total-cump)/365.25<=(reinc?4:6))hip.push({nome:'art. 9º, VIII: livramento condicional ou aberto com até '+(reinc?4:6)+' anos restantes',f:0,dias:0});
      var atingida=hip.filter(function(h){return cump>=h.dias;}).sort(function(x,y){return x.dias-y.dias;});
      if(atingida.length){
        var h=atingida[0];ok=true;
        fim('<strong>Pode ter direito ao indulto</strong> ('+h.nome+'). Tempo cumprido até '+REF_TXT+': '+dur(cump)+(h.f?' (exigido: '+fr(h.f)+' da pena, ou '+dur(h.dias)+').':'.'),'sim');
        if(metade)notas.push('Foi aplicada a redução do prazo pela metade (art. 9º, § 2º).');
        notas.push('O indulto também alcança a multa, e a falta de pagamento não impede o benefício.');
      }else{
        var menor=hip.sort(function(x,y){return x.dias-y.dias;})[0];
        var t='Pelo '+DEC+', <strong>ainda não havia tempo suficiente</strong> para o indulto em '+REF_TXT+'. Tempo cumprido: '+dur(cump)+'.';
        if(menor&&menor.f)t+=' A hipótese mais próxima ('+menor.nome+') exigia '+fr(menor.f)+' da pena, ou '+dur(menor.dias)+'.';
        var fc=reinc?1/4:1/5;
        if(cump>=Math.ceil(total*fc)){
          var resto=total-cump,red=metade?2/3:1/5;
          t+=' <strong>Mas pode ter direito à comutação</strong> (art. 13): perdão de '+(metade?'2/3':'1/5')+' do restante da pena, cerca de '+dur(Math.floor(resto*red))+'.';ok='parcial';cls='talvez';
        }else cls='nao';
        fim(t,cls);
        notas.push('Quem completar o tempo depois de 25/12/2026 só poderá ter direito pelo próximo decreto, que costuma sair no fim de cada ano.');
        if(!semViol&&anos>4)notas.push('Para crimes com violência, o decreto de 2026 só prevê indulto comum para penas de até 4 anos, além das hipóteses especiais.');
      }
      if(d.get('doenca'))notas.unshift('Pela doença ou deficiência informada, pode haver direito ao indulto humanitário (art. 9º, XVI), sem tempo mínimo de pena, desde que comprovada por laudo médico.');
    }
    notas.push('Estimativa com base nas hipóteses mais comuns do decreto. O decreto prevê outras situações, e o direito depende de análise dos documentos da execução.');
    res.querySelector('.calc-veredito').innerHTML=vered;
    res.querySelector('.calc-veredito').className='calc-veredito v-'+cls;
    var ul=res.querySelector('.calc-notas');ul.innerHTML='';
    notas.forEach(function(t){var li=document.createElement('li');li.textContent=t;ul.appendChild(li);});
    var msg='Olá! Usei o verificador de indulto do site.\nPena: '+a+' anos e '+m+' meses\nInício: '+ini.split('-').reverse().join('/')+'\nResultado: '+vered.replace(/<[^>]+>/g,'')+'\nGostaria de uma análise do caso.';
    res.querySelector('.calc-wa').href='https://wa.me/558005510109?text='+encodeURIComponent(msg);
    res.hidden=false;res.scrollIntoView({behavior:'smooth',block:'start'});
    try{gtag('event','verificador_indulto',{resultado:cls});}catch(e){}
  });
})();
