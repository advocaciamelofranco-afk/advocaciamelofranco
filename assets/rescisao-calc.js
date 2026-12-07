/* Cálculo de rescisão trabalhista (estimativa, valores brutos). Usado pela página do escritório. */
(function(){
  var DIA=864e5;
  function d(s){var p=s.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));}
  function addM(x,m){var r=new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+m,1));var u=new Date(Date.UTC(r.getUTCFullYear(),r.getUTCMonth()+1,0)).getUTCDate();r.setUTCDate(Math.min(x.getUTCDate(),u));return r;}
  function anosCompletos(a,b){var n=0;while(addM(a,12*(n+1))<=b)n++;return n;}
  /* meses de 15 dias ou mais entre ini (inclusive) e fim (inclusive) */
  function avos(ini,fim){if(fim<ini)return 0;var n=0,c=ini;while(true){var prox=addM(c,1);if(prox>fim){var dias=Math.round((fim-c)/DIA)+1;if(dias>=15)n++;break;}n++;c=prox;}return Math.min(n,12);}
  function fmt(v){return (v<0?'- ':'')+'R$ '+Math.abs(v).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');}
  function br(x){return ('0'+x.getUTCDate()).slice(-2)+'/'+('0'+(x.getUTCMonth()+1)).slice(-2)+'/'+x.getUTCFullYear();}
  window.calcRescisao=function(e){
    var S=+e.sal,A=d(e.adm),D=d(e.dem),tipo=e.tipo,aviso=e.aviso,venc=+e.venc||0,notas=[],it=[];
    var anos=anosCompletos(A,D),diasAviso=Math.min(30+3*anos,90),P=D;
    var indeniz=(tipo==='sem'&&aviso==='indenizado')||tipo==='acordo';
    if(indeniz)P=new Date(D.getTime()+(tipo==='acordo'?Math.round(diasAviso/2):diasAviso)*DIA);
    var dia=Math.min(D.getUTCDate(),30);
    it.push(['Saldo de salário ('+dia+' dias)',S/30*dia]);
    var vAviso=0;
    if(tipo==='sem'&&aviso==='indenizado'){vAviso=S/30*diasAviso;it.push(['Aviso prévio indenizado ('+diasAviso+' dias)',vAviso]);}
    if(tipo==='acordo'){vAviso=S/30*diasAviso/2;it.push(['Metade do aviso prévio indenizado ('+String(diasAviso/2).replace('.',',')+' dias)',vAviso]);}
    var v13=0,vFp=0,vFv=0;
    if(tipo!=='justa'){
      for(var y=D.getUTCFullYear();y<=P.getUTCFullYear();y++){
        var i0=new Date(Date.UTC(y,0,1)),f0=new Date(Date.UTC(y,11,31));if(A>i0)i0=A;if(P<f0)f0=P;
        var m13=avos(i0,f0);if(!m13&&y>D.getUTCFullYear())continue;var v=S/12*m13;v13+=v;
        it.push(['13º salário '+(m13===12?'integral':'proporcional')+' de '+y+' ('+m13+'/12)',v]);
      }
      notas.push('Se a 1ª parcela do 13º já foi paga, ela é descontada do valor acima.');
      var k=anosCompletos(A,P),iniF=addM(A,12*k),mf=avos(iniF,P);vFp=S/12*mf*4/3;it.push(['Férias proporcionais + 1/3 ('+mf+'/12)',vFp]);
    }
    if(venc>0){vFv=S*4/3*venc;it.push(['Férias vencidas + 1/3 ('+venc+(venc>1?' períodos)':' período)'),vFv]);notas.push('Férias vencidas fora do prazo de concessão devem ser pagas em dobro (art. 137 da CLT), o que não está incluído.');}
    var desc=0;
    if(tipo==='pedido'&&aviso==='naocumprido'){desc=S;it.push(['Desconto do aviso prévio não cumprido',-S]);}
    var bruto=it.reduce(function(s,x){return s+x[1];},0);
    var meses=Math.max(Math.round((D-A)/DIA/30.44),0);
    var saldoF=e.fgts?+e.fgts:+(S*0.08*meses).toFixed(2);
    var baseMulta=saldoF+0.08*(S/30*dia+vAviso+v13);
    var multa=tipo==='sem'?baseMulta*0.4:tipo==='acordo'?baseMulta*0.2:0;
    var saque=tipo==='sem'?'100% do saldo':tipo==='acordo'?'80% do saldo':'não pode sacar';
    if(!e.fgts)notas.push('Saldo do FGTS estimado em 8% do salário por mês trabalhado ('+meses+' meses). Confira o extrato no app FGTS.');
    if(tipo==='sem')notas.push('Pode ter direito ao seguro-desemprego, conforme o tempo de trabalho e os pedidos anteriores.');
    if(tipo==='acordo')notas.push('No acordo (art. 484-A da CLT) não há seguro-desemprego.');
    if(tipo==='justa')notas.push('Na justa causa, vale conferir se a falta foi grave, comprovada e punida logo após o fato; se não, a dispensa pode ser revertida.');
    notas.push('Valores brutos, sem descontos de INSS e IR e sem horas extras, adicionais ou comissões. O pagamento deve ocorrer em até 10 dias após o fim do contrato (art. 477 da CLT), sob pena de multa de um salário.');
    return {itens:it.map(function(x){return [x[0],fmt(x[1])];}),total:fmt(bruto),fgts:{saldo:fmt(saldoF),multa:fmt(multa),saque:saque},
      resumo:{tempo:anos+(anos===1?' ano':' anos'),projecao:br(P),aviso:diasAviso},notas:notas,totalNum:bruto,multaNum:multa};
  };
  window.rcDecodificar=function(c){c=c.trim().replace(/^[\s\S]*?RC-/,'').split(/\s/)[0].replace(/-/g,'+').replace(/_/g,'/');while(c.length%4)c+='=';return JSON.parse(decodeURIComponent(escape(atob(c))));};
})();
