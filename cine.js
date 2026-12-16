/* LUTHIA · Cine
   Video vertical 9:16 de la obra en estudio: rollo de digitación que cae, cápsulas doradas,
   ocarina con los dedos, nota actual y progreso. Se dibuja en un canvas a partir del tiempo T
   (determinista) y usa lo que ya tiene la página: parse(), DIG, HOYOS, CUERPO, programar() y el audio.
   Se carga DESPUÉS de app.js. No modifica nada de app.js. */
(()=>{
'use strict';
const BW=1080, BH=1920, LEAD=1.6, LOOK=2.6, TAIL=1.4;          // lienzo lógico, segundos de entrada, de anticipación y de cola
const COLS=[10,0,1,2,3,4,5,6,7,8,9,11];                         // orden de columnas (índices de HOYOS): pulgares en los extremos
const ETQ=['L1','L2','L3','L4','S1','S2','R1','R2','R3','R4','LT','RT'];   // etiqueta por agujero
const X_L=150, X_R=930, PITCH=(X_R-X_L)/12, Y_TOP=560, Y_LINE=1000, CAP_Y=1032, CAP_H=100, CAP_W=30, LAB_Y=1170;
const OS=5, OX=540-65.5*OS, OY=1190, BASE_Y=1080, BASE_H=620;  // ocarina: escala y posición
const TIT='"Cinzel","Trajan Pro",Palatino,"Palatino Linotype",Georgia,serif', SANS='"Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
const TINTA='#261C15', PERG='#F4E9CE', LACRE='#9C3823', CARM='#7E2A1A', LATON='#B3843E', LATON_T='#8B6224', GRIS='#5C4B43', ESQ='rgba(122,82,34,.75)';
const MARCA_EN_GRABACION=false;   // true = la dirección también sale en los videos que grabas con el código
const colX=i=>X_L+(i+.5)*PITCH;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), suave=x=>{x=clamp(x);return x*x*(3-2*x);};
function rng(s){ return()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; }; }
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }

let K=(typeof LITE!=='undefined'&&LITE)?.45:.6;                 // resolución de la vista previa (la grabación usa 1)
let ev=[], total=0, run=null, abierto=false, raf=0, base=null, idleT=-.5, ultSeg=-1;

// ---- Interfaz ---------------------------------------------------------------------------------
const el=document.createElement('div');
el.className='cine'; el.hidden=true; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','Video de digitación');
el.innerHTML='<canvas class="cine-cv"></canvas>'+
  '<div class="cine-barra">'+
  '<button type="button" data-a="play" class="cine-prim">▶ Reproducir</button>'+
  '<button type="button" data-a="reiniciar" aria-label="Reiniciar" title="Reiniciar">↺</button>'+
  '<button type="button" data-a="enlace" title="Copia un enlace que abre esta obra">🔗<span class="t"> Enlace</span></button>'+
  '<button type="button" data-a="grabar" title="Graba el video con su audio (hay que dejar esta pestaña a la vista)">● Grabar video</button>'+
  '<span class="cine-est" role="status"></span>'+
  '<button type="button" data-a="cerrar" aria-label="Cerrar">✕<span class="t"> Cerrar</span></button></div>';
document.body.appendChild(el);
const cv=el.querySelector('canvas'), g=cv.getContext('2d'), est=el.querySelector('.cine-est');
const bPlay=el.querySelector('[data-a=play]'), bRec=el.querySelector('[data-a=grabar]');

function reajusta(){ cv.width=Math.round(BW*K); cv.height=Math.round(BH*K); base=null; papel=null; }

// ---- Datos: eventos con tiempos (mismas cuentas que programar(), con las ligaduras unidas) ------
function construir(){
  const ns=parse(cancion.notas), spb=60/(cancion.tempo*VEL); ev=[]; let t=0;
  for(let i=0;i<ns.length;i++){
    const n=ns[i]; let d=n.beats*spb;
    if(n.rest){ ev.push({n,t0:t,t1:t+d,dig:null,rest:true}); }
    else{
      let j=i; while(ns[j].tie&&j+1<ns.length&&!ns[j+1].rest&&ns[j+1].midi===n.midi){ j++; d+=ns[j].beats*spb; }
      i=j; ev.push({n,t0:t,t1:t+d,dig:DIG[n.name]||null});
    }
    t+=d;
  }
  total=t;
  ev.forEach((e,i)=>{ const p=ev[i-1]; e.big=!e.rest&&(!ev.slice(0,i).some(x=>!x.rest)||(p&&p.rest&&p.n.beats>=.5)); });   // primera nota o nota tras un silencio: efecto grande
}
function indice(T){ let k=-1; for(let i=0;i<ev.length;i++){ if(ev[i].t0<=T) k=i; else break; } return k; }
function agujeros(T){   // valor 0..1 de cada agujero en T, con una transición corta entre notas
  const v=Array(12).fill(0); if(T>=total) return {v,k:-1};
  const k=indice(T); if(k<0) return {v,k};
  const e=ev[k], c=e.dig||v, p=(k>0&&ev[k-1].dig)||v, a=suave((T-e.t0)/.14);
  for(let i=0;i<12;i++) v[i]=(p[i]||0)*(1-a)+(c[i]||0)*a;
  return {v,k};
}
function digTxt(d){
  if(!d) return 'sin digitación registrada';
  const L=[],R=[],p=[];
  for(let i=0;i<4;i++){ if(d[i]>0) L.push((i+1)+(d[i]<1?'½':'')); if(d[6+i]>0) R.push((i+1)+(d[6+i]<1?'½':'')); }
  if(L.length) p.push('Izq. '+L.join(' ')); if(R.length) p.push('Der. '+R.join(' '));
  const sb=[]; if(d[4]>0) sb.push('sub. grande'); if(d[5]>0) sb.push('sub. pequeño'); if(sb.length) p.push(sb.join(' + '));
  if(d[10]>0&&d[11]>0) p.push('ambos pulgares'); else if(d[10]>0) p.push('pulgar izq.'); else if(d[11]>0) p.push('pulgar der.');
  return p.length?p.join(' · '):'todo abierto';
}

// ---- Pergamino y ocarina (se pintan una vez en lienzos aparte) ---------------------------------
let papel=null;
function construirPapel(){
  const b=document.createElement('canvas'); b.width=Math.round(BW*K); b.height=Math.round(BH*K);
  const c=b.getContext('2d'), R=rng(11); c.setTransform(K,0,0,K,0,0);
  c.fillStyle='#F1E3C0'; c.fillRect(0,0,BW,BH);
  const lz=c.createRadialGradient(540,720,0,540,720,800); lz.addColorStop(0,'rgba(255,247,222,.6)'); lz.addColorStop(1,'rgba(255,247,222,0)'); c.fillStyle=lz; c.fillRect(0,0,BW,BH);
  for(let i=0;i<30;i++){   // manchas de humedad y edad
    const x=R()*BW, y=R()*BH, r=110+R()*320, q=c.createRadialGradient(x,y,0,x,y,r);
    q.addColorStop(0,'rgba(140,92,40,'+(.07+R()*.12).toFixed(3)+')'); q.addColorStop(1,'rgba(140,92,40,0)'); c.fillStyle=q; c.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<650;i++){ c.fillStyle='rgba(90,56,20,'+(.1+R()*.25).toFixed(3)+')'; c.beginPath(); c.arc(R()*BW,R()*BH,.6+R()*1.5,0,6.2832); c.fill(); }
  const vg=c.createRadialGradient(540,940,560,540,940,1240); vg.addColorStop(0,'rgba(122,76,26,0)'); vg.addColorStop(1,'rgba(122,76,26,.6)'); c.fillStyle=vg; c.fillRect(0,0,BW,BH);
  c.strokeStyle='rgba(78,44,12,.5)'; c.lineWidth=16; c.strokeRect(0,0,BW,BH);
  papel=b;
}
function construirBase(){
  const b=document.createElement('canvas'); b.width=Math.round(BW*K); b.height=Math.round(BASE_H*K);
  const c=b.getContext('2d'), P=new Path2D(CUERPO);
  c.setTransform(K,0,0,K,0,-BASE_Y*K);
  c.save(); c.translate(OX,OY); c.scale(OS,OS);
  c.fillStyle='rgba(255,247,222,.4)'; c.fill(P);
  c.lineWidth=1; c.strokeStyle=TINTA; c.lineJoin='round'; c.stroke(P);
  HOYOS.forEach(([hx,hy,r])=>{ c.beginPath(); c.arc(hx,hy,r,0,6.2832); c.fillStyle=PERG; c.fill(); c.lineWidth=.65; c.strokeStyle=TINTA; c.stroke(); });
  c.restore();
  base=b;
}
function isotipo(c,x,y,w){
  const sc=w/138; c.save(); c.translate(x-w/2+4*sc,y+6*sc); c.scale(sc,sc); c.lineJoin='round';
  const P=new Path2D(CUERPO); c.lineWidth=4.5; c.strokeStyle=TINTA; c.stroke(P);
  HOYOS.forEach(([hx,hy,r],i)=>{ c.beginPath(); c.arc(hx,hy,r,0,6.2832);
    if(i===3){ c.fillStyle=LACRE; c.fill(); c.lineWidth=3.5; c.strokeStyle=LACRE; c.stroke(); }
    else if(i>=10){ c.fillStyle=TINTA; c.fill(); c.lineWidth=3.5; c.strokeStyle=TINTA; c.stroke(); }
    else { c.fillStyle=PERG; c.fill(); c.lineWidth=3.5; c.strokeStyle=TINTA; c.stroke(); } });
  c.restore();
}

// ---- Dibujo ----------------------------------------------------------------------------------
function fondo(c){ if(!papel) construirPapel(); c.drawImage(papel,0,0,BW,BH); }
function marco(c){
  c.save(); c.strokeStyle=ESQ; c.lineWidth=2; c.strokeRect(40,40,BW-80,BH-80);
  c.strokeStyle='rgba(122,82,34,.4)'; c.lineWidth=1; c.strokeRect(52,52,BW-104,BH-104);
  [[40,40],[BW-40,40],[40,BH-40],[BW-40,BH-40]].forEach(([x,y])=>{   // adorno de esquina: punto y aro, como en la hoja de la página
    c.fillStyle=ESQ; c.beginPath(); c.arc(x,y,5,0,6.2832); c.fill(); c.lineWidth=2; c.strokeStyle=ESQ; c.beginPath(); c.arc(x,y,20,0,6.2832); c.stroke(); });
  c.restore();
}
function espaciado(c,px){ if('letterSpacing' in c) c.letterSpacing=px+'px'; }
function titulos(c){
  c.save(); c.textBaseline='alphabetic'; c.textAlign='center';
  isotipo(c,540,104,190);
  if(MARCA_EN_GRABACION||!(run&&run.rec)){   // marca de agua: la dirección de la página, junto al título
    const url=(location.host+location.pathname).replace(/\/(index\.html)?$/,'')||'luthia';
    c.font='600 25px '+SANS; espaciado(c,2.5); c.fillStyle=LATON_T; c.fillText(url,540,294); espaciado(c,0);
  }
  const t=(cancion.titulo||''); c.font='700 62px '+TIT; espaciado(c,3);
  const w=c.measureText(t).width, s=Math.min(1,880/w);
  c.save(); c.translate(540,372); c.scale(s,s); c.fillStyle=TINTA; c.fillText(t,0,0); c.restore();
  espaciado(c,0);
  const og=(cancion.origen||cancion.categoria||'').toUpperCase();
  if(og){ c.font='600 27px '+SANS; espaciado(c,4); const ow=c.measureText(og).width, os=Math.min(1,880/ow); c.save(); c.translate(540,428); c.scale(os,os); c.fillStyle=GRIS; c.fillText(og,0,0); c.restore(); espaciado(c,0); }
  c.font='600 22px '+SANS; espaciado(c,5); c.fillStyle=LATON_T; const tx='NOTAS + DIGITACIÓN'; c.fillText(tx,540,498);
  const hw=c.measureText(tx).width/2; espaciado(c,0);
  c.strokeStyle=LATON; c.lineWidth=2;
  [-1,1].forEach(sg=>{ c.beginPath(); c.moveTo(540+sg*(hw+26),490); c.lineTo(540+sg*(hw+170),490); c.stroke(); c.fillStyle=LATON; c.beginPath(); c.arc(540+sg*(hw+26),490,3.5,0,6.2832); c.fill(); });
  c.restore();
}
function rollo(c,T,v,k){
  const PPS=(Y_LINE-Y_TOP)/LOOK, y=t=>Y_LINE-(t-T)*PPS;
  c.save();
  COLS.forEach((h,i)=>{ const x=colX(i); c.fillStyle='rgba(38,28,21,.055)'; rr(c,x-20,Y_TOP,40,Y_LINE-Y_TOP,20); c.fill(); });
  const gr=c.createLinearGradient(0,Y_TOP,0,Y_LINE); gr.addColorStop(0,'rgba(38,28,21,0)'); gr.addColorStop(.3,'rgba(38,28,21,.62)'); gr.addColorStop(1,'rgba(38,28,21,.95)');
  const ga=c.createLinearGradient(0,Y_TOP,0,Y_LINE); ga.addColorStop(0,'rgba(156,56,35,.25)'); ga.addColorStop(.4,'rgba(156,56,35,.9)'); ga.addColorStop(1,'#7E2A1A');
  ev.forEach((e,idx)=>{
    if(e.rest||!e.dig||e.t1<=T||e.t0>T+LOOK+.3) return;
    const act=idx===k, top=Math.max(Y_TOP,y(e.t1)+5), bot=Math.min(Y_LINE,y(e.t0)-5); if(bot-top<8) return;
    COLS.forEach((h,i)=>{
      const val=e.dig[h]||0; if(val<=0) return; const x=colX(i);
      c.save(); c.globalAlpha=val<1?.5:1;
      if(act){ c.fillStyle='rgba(156,56,35,.16)'; rr(c,x-26,top-6,52,bot-top+12,26); c.fill(); }   // brillo estático, como la aguja de la partitura
      c.fillStyle=act?ga:gr; rr(c,x-19,top,38,bot-top,19); c.fill(); c.restore();
    });
  });
  // línea de entrada con su aguja
  c.fillStyle='rgba(156,56,35,.16)'; c.fillRect(96,Y_LINE-6,888,12);
  c.fillStyle=LACRE; c.fillRect(96,Y_LINE-2,888,4);
  [[84,1],[996,-1]].forEach(([x,s])=>{ c.beginPath(); c.moveTo(x-s*4,Y_LINE-13); c.lineTo(x+s*16,Y_LINE); c.lineTo(x-s*4,Y_LINE+13); c.closePath(); c.fill(); });
  // etiquetas de nota
  c.textAlign='center'; c.textBaseline='middle'; c.font='700 26px '+TIT;
  const chip=(txt,yy,on)=>{
    rr(c,88,yy-21,60,42,9);
    if(on){ c.fillStyle=LACRE; c.fill(); c.fillStyle=PERG; }
    else{ c.fillStyle='rgba(244,233,206,.85)'; c.fill(); c.strokeStyle='rgba(38,28,21,.55)'; c.lineWidth=1.5; c.stroke(); c.fillStyle=TINTA; }
    c.fillText(txt,118,yy+1);
  };
  let ult=1e9;
  if(k>=0&&!ev[k].rest){ chip(ev[k].n.disp.replace(/\d+$/,''),Y_LINE-36,true); ult=Y_LINE-36; }
  for(let i=Math.max(0,k+1);i<ev.length;i++){
    const e=ev[i]; if(e.t0>T+LOOK) break; if(e.rest) continue;
    const yy=y(e.t0)-36; if(yy<Y_TOP+24||ult-yy<48) continue;
    chip(e.n.disp.replace(/\d+$/,''),yy,false); ult=yy;
  }
  c.restore();
}
function capsulas(c,v){
  c.save(); c.textAlign='center'; c.textBaseline='middle'; c.font='600 21px '+SANS;
  COLS.forEach((h,i)=>{
    const x=colX(i), a=v[h];
    rr(c,x-CAP_W/2,CAP_Y,CAP_W,CAP_H,15); c.fillStyle='rgba(244,233,206,.75)'; c.fill(); c.strokeStyle='rgba(38,28,21,'+(.4+.4*a).toFixed(3)+')'; c.lineWidth=2; c.stroke();
    if(a>.01){ const hh=Math.max(8,CAP_H*a); c.fillStyle=CARM; rr(c,x-CAP_W/2,CAP_Y+CAP_H-hh,CAP_W,hh,15); c.fill(); }
    c.fillStyle=a>.01?CARM:'rgba(92,75,67,.6)'; c.fillText(ETQ[h],x,LAB_Y);
  });
  c.restore();
}
function ocarina(c,T,v,k){
  if(!base) construirBase();
  c.drawImage(base,0,BASE_Y,BW,BASE_H);
  c.save();
  COLS.forEach((h,i)=>{   // hilos de la cápsula al agujero
    const a=v[h]; if(a<.03) return;
    const [hx,hy,r]=HOYOS[h], X=OX+hx*OS, Y=OY+hy*OS, x0=colX(i), y0=LAB_Y+20, dy=(Y-y0)*.55;
    c.beginPath(); c.moveTo(x0,y0);
    if(h>=10){ const s=X>x0?1:-1, ye=Y-70; c.lineTo(x0,ye); c.bezierCurveTo(x0,Y,x0+s*Math.abs(X-x0)*.45,Y,X-s*r*OS,Y); }   // los pulgares rodean la ocarina por fuera
    else c.bezierCurveTo(x0,y0+dy,X,Y-dy,X,Y-r*OS);
    c.lineWidth=2.4; c.strokeStyle='rgba(156,56,35,'+(.6*a).toFixed(3)+')'; c.stroke();
  });
  const e=k>=0?ev[k]:null, pd=e&&k>0&&ev[k-1].dig, hal=e&&e.dig?1-clamp((T-e.t0)/.7):0;
  HOYOS.forEach(([hx,hy,r],h)=>{
    const a=v[h], X=OX+hx*OS, Y=OY+hy*OS, rd=r*OS;
    if(h>=10){ c.font='600 21px '+SANS; espaciado(c,2); c.textAlign='center'; c.fillStyle='rgba(92,75,67,.85)'; c.fillText(h===10?'PULGAR IZQ.':'PULGAR DER.',X,Y+rd+34); espaciado(c,0); }
    if(a>.02){
      c.fillStyle=CARM;
      if(a>.42&&a<.58){ c.beginPath(); c.arc(X,Y,rd,Math.PI/2,Math.PI*1.5); c.closePath(); c.fill(); }
      else { c.beginPath(); c.arc(X,Y,rd*(.3+.7*clamp(a)),0,6.2832); c.fill(); }
      c.lineWidth=2.6; c.strokeStyle=CARM; c.beginPath(); c.arc(X,Y,rd,0,6.2832); c.stroke();
    }
    if(hal>.02&&pd&&e.dig&&(pd[h]||0)!==(e.dig[h]||0)){ c.lineWidth=4.5; c.strokeStyle='rgba(156,56,35,'+(.9*hal).toFixed(3)+')'; c.beginPath(); c.arc(X,Y,rd+9,0,6.2832); c.stroke(); }
  });
  c.restore();
}
function pie(c,T,k){
  c.save(); c.textBaseline='alphabetic';
  const e=k>=0?ev[k]:null, a=e?suave((T-e.t0)/.14):1;
  let big='',oct='',txt='Escucha la melodía';
  if(e&&!e.rest){ big=e.n.disp.replace(/\d+$/,''); const m=e.n.disp.match(/\d+$/); oct=m?m[0]:''; txt=digTxt(e.dig); }
  else if(e&&e.rest){ txt='silencio'; }
  else if(T>=total&&total>0){ txt='fin'; }
  c.globalAlpha=a;
  c.font='700 120px '+TIT; const wb=big?c.measureText(big).width:0;
  c.font='700 42px '+TIT; const wo=oct?c.measureText(oct).width+6:0;
  c.font='600 40px '+SANS; const wt=c.measureText(txt).width;
  const gap=32, bigW=wb+wo, tot=(bigW?bigW+gap*2+3:0)+wt, s=Math.min(1,930/tot);
  c.translate(540,1736); c.scale(s,s); let x=-tot/2;
  if(bigW){
    c.font='700 120px '+TIT; c.fillStyle=CARM; c.fillText(big,x,-6);
    if(oct){ c.font='700 42px '+TIT; c.fillText(oct,x+wb+6,-6); }
    x+=bigW+gap; c.fillStyle=LACRE; c.fillRect(x,-84,3,84); x+=gap+3;
  }
  c.font='600 40px '+SANS; c.fillStyle=TINTA; c.fillText(txt,x,-20);
  c.restore();
}
function progreso(c,T){
  const p=total?clamp(T/total):0, x0=150, x1=930, y=1798;
  c.save(); c.lineCap='round'; c.strokeStyle='rgba(38,28,21,.28)'; c.lineWidth=3; c.beginPath(); c.moveTo(x0,y); c.lineTo(x1,y); c.stroke();
  const xp=x0+(x1-x0)*p; c.strokeStyle=LACRE; c.lineWidth=5; c.beginPath(); c.moveTo(x0,y); c.lineTo(xp,y); c.stroke();
  c.fillStyle=LACRE; c.beginPath(); c.moveTo(xp-9,y-22); c.lineTo(xp+9,y-22); c.lineTo(xp,y-8); c.closePath(); c.fill();
  c.restore();
}
function marca(c){
  c.save(); c.textAlign='center'; c.textBaseline='middle'; c.font='700 30px '+TIT; espaciado(c,7); c.fillStyle=TINTA; c.fillText('LUTHIA',540,1838); espaciado(c,0);
  c.restore();
}
function estrella(c,x,y,r){ c.beginPath(); c.moveTo(x,y-r); c.lineTo(x+r*.28,y-r*.28); c.lineTo(x+r,y); c.lineTo(x+r*.28,y+r*.28); c.lineTo(x,y+r); c.lineTo(x-r*.28,y+r*.28); c.lineTo(x-r,y); c.lineTo(x-r*.28,y-r*.28); c.closePath(); c.fill(); }
// Efectos: ondas en cada ataque; tras un silencio, además destello, haces de luz, anillos y chispas
function efectos(c,T,k){
  if(k<0) return;
  const DB=1.8, ligero=(typeof LITE!=='undefined'&&LITE);
  c.save();
  for(let i=k;i>=0&&T-ev[i].t0<DB;i--){
    const e=ev[i]; if(e.rest||!e.dig) continue;
    const age=T-e.t0, p=age/DB;
    if(age<.55){ const q=age/.55; COLS.forEach((h,ci)=>{ if((e.dig[h]||0)<=0) return;
      c.strokeStyle='rgba(156,56,35,'+((1-q)*.55).toFixed(3)+')'; c.lineWidth=3; c.beginPath(); c.ellipse(colX(ci),CAP_Y+6,18+34*q,8+14*q,0,0,6.2832); c.stroke(); }); }
    if(!e.big) continue;
    const fade=Math.pow(1-p,1.4);
    if(age<.6){ const q=1-age/.6, gR=c.createRadialGradient(540,1060,0,540,1060,560); gR.addColorStop(0,'rgba(200,150,60,'+(.4*q).toFixed(3)+')'); gR.addColorStop(1,'rgba(200,150,60,0)'); c.fillStyle=gR; c.fillRect(0,480,BW,1100); }
    const hgt=520*(1-Math.pow(1-clamp(age/.55),3));
    if(hgt>2){
      const gq=c.createLinearGradient(0,CAP_Y,0,CAP_Y-520); gq.addColorStop(0,'rgba(156,56,35,1)'); gq.addColorStop(.45,'rgba(179,132,62,.7)'); gq.addColorStop(1,'rgba(179,132,62,0)');
      COLS.forEach((h,ci)=>{ const val=e.dig[h]||0; if(val<=0) return; const x=colX(ci);
        c.fillStyle=gq; [[46,.2],[24,.4],[9,.9]].forEach(([w,al])=>{ c.globalAlpha=fade*Math.min(1,val+.2)*al; rr(c,x-w/2,CAP_Y-hgt,w,hgt,w/2); c.fill(); }); });
    }
    [0,.18].forEach(dl=>{ const a2=age-dl; if(a2<=0||a2>1.3) return; const q=a2/1.3;
      c.globalAlpha=1-q; c.lineWidth=14*(1-q)+2; c.strokeStyle='rgba(156,56,35,.16)'; c.beginPath(); c.ellipse(540,CAP_Y+CAP_H/2+12,330+260*q,46+64*q,0,0,6.2832); c.stroke();
      c.lineWidth=5*(1-q)+1.5; c.strokeStyle=LATON; c.stroke(); });
    const cols=COLS.map((h,ci)=>[h,ci]).filter(([h])=>(e.dig[h]||0)>0);
    if(cols.length){
      const R=rng(i*977+13), N=ligero?16:44;
      for(let j=0;j<N;j++){
        const ci=cols[Math.floor(R()*cols.length)][1], x=colX(ci)+(R()-.5)*30, vy=70+R()*280, vx=(R()-.5)*90, sz=3+R()*6, dl=R()*.5, ph=R()*6.3, vida=.9+R()*.9, a2=age-dl;
        if(a2<0||a2>vida) continue; const q=a2/vida;
        c.globalAlpha=(1-q)*(.6+.4*Math.sin(a2*18+ph)); c.fillStyle=j%3===0?LACRE:j%3===1?LATON:LATON_T;
        estrella(c,x+vx*a2,CAP_Y-10-vy*a2,sz*(1-q*.4));
      }
    }
    c.globalAlpha=1;
  }
  c.restore();
}
function dibuja(T,GA){
  const c=g; c.setTransform(K,0,0,K,0,0); c.globalAlpha=1; c.shadowColor='transparent'; c.shadowBlur=0;
  const {v,k}=agujeros(T);
  fondo(c); marco(c); titulos(c); rollo(c,T,v,k); capsulas(c,v); efectos(c,T,k); ocarina(c,T,v,k); pie(c,T,k); progreso(c,T); marca(c);
  if(GA<1){ c.fillStyle='rgba(28,21,16,'+(1-GA).toFixed(3)+')'; c.fillRect(0,0,BW,BH); }
}

// ---- Reproducción y grabación -----------------------------------------------------------------
function tiempoTxt(s){ s=Math.max(0,Math.floor(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
const bloqueado=()=>typeof LIB!=='undefined'&&!LIB;   // sin el código de acceso no se puede grabar ni descargar
let ultBloq=null;
function pintaEstado(){
  const rec=!!(run&&run.rec);
  bPlay.textContent=!run?'▶ Reproducir':run.pausa?'▶ Seguir':'❚❚ Pausa';
  bPlay.disabled=rec; bRec.disabled=!!run&&!rec; bRec.textContent=rec?'■ Detener':(bloqueado()?'🔒 Grabar video':'● Grabar video');
}
function pedirCodigo(){ est.textContent='Grabar y descargar requiere el código de acceso.'; try{ abrirAcceso(); }catch(e){} }
function iniciar(grabando){
  if(grabando&&bloqueado()){ pedirCodigo(); return; }
  detener(true); construir(); if(!total){ est.textContent='Esta obra no tiene notas.'; return; }
  try{ if(typeof parar==='function') parar(); }catch(e){}
  if(grabando){ K=1; reajusta(); }
  const ctx=new AudioContext({latencyHint:'interactive'});
  let dest=null;
  if(grabando){   // el audio va a la salida y también a un destino de grabación
    const real=ctx.destination, master=ctx.createGain(); dest=ctx.createMediaStreamDestination();
    master.connect(real); master.connect(dest); Object.defineProperty(ctx,'destination',{value:master,configurable:true});
  }
  const t0=ctx.currentTime+LEAD, it=programar(ctx,t0,0,1e9,true); volcar(it,ctx.currentTime+3);
  run={ctx,t0,it,rec:!!grabando,pausa:false,mr:null,chunks:[],mime:'',tmr:setInterval(()=>{ if(run&&run.ctx===ctx) volcar(it,ctx.currentTime+3); },200)};
  if(grabando){
    const tipos=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
    const mime=tipos.find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
    if(!mime){ est.textContent='Este navegador no puede grabar video desde la página. Prueba con Chrome o Edge.'; detener(true); return; }
    const stream=new MediaStream([...cv.captureStream(30).getVideoTracks(),...dest.stream.getAudioTracks()]);
    run.mime=mime; run.mr=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:9e6,audioBitsPerSecond:192e3});
    run.mr.ondataavailable=e=>{ if(e.data&&e.data.size) run.chunks.push(e.data); };
    const mine=run, nombre=(cancion.titulo||'obra').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')||'obra';
    run.mr.onstop=()=>{
      const blob=new Blob(mine.chunks,{type:mine.mime.split(';')[0]}), a=document.createElement('a');
      a.href=URL.createObjectURL(blob); a.download='luthia-'+nombre+(mine.mime.startsWith('video/mp4')?'.mp4':'.webm');
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      est.textContent='Listo: se descargó '+a.download;
    };
    run.mr.start(250);
  }
  pintaEstado();
}
function detener(silencio){
  if(!run) { if(!silencio) pintaEstado(); return; }
  const r=run; run=null; clearInterval(r.tmr);
  if(r.mr&&r.mr.state!=='inactive'){ try{ r.mr.stop(); }catch(e){} }
  try{ r.ctx.close(); }catch(e){}
  if(r.rec){ K=(typeof LITE!=='undefined'&&LITE)?.45:.6; reajusta(); }
  if(!silencio&&!r.rec) est.textContent='';
  pintaEstado();
}
function bucle(){
  raf=requestAnimationFrame(bucle);
  if(bloqueado()!==ultBloq){ ultBloq=bloqueado(); pintaEstado(); if(!ultBloq&&est.textContent.startsWith('Grabar y descargar')) est.textContent=''; }
  let T=idleT, GA=1;
  if(run){
    const lat=run.rec?0:(run.ctx.outputLatency||0);
    T=run.ctx.currentTime-run.t0-lat;
    GA=Math.min(clamp((T+LEAD)/.9),clamp((total+TAIL-T)/.8));
    if(run.rec){ const s=Math.floor(Math.max(0,T)); if(s!==ultSeg){ ultSeg=s; est.textContent='● Grabando… '+tiempoTxt(s)+' / '+tiempoTxt(total); } }
    if(T>total+TAIL){ const rec=run.rec; detener(true); if(rec) est.textContent='Procesando el video…'; return; }
  }
  dibuja(T,GA);
}
function abrir(){
  try{ if(typeof parar==='function') parar(); }catch(e){}
  construir(); abierto=true; el.hidden=false; document.body.style.overflow='hidden'; est.textContent='';
  reajusta(); pintaEstado();
  const fuentes=['700 40px "Cinzel"','600 30px "Inter"'];
  Promise.all(fuentes.map(f=>document.fonts?document.fonts.load(f):0)).catch(()=>{}).then(()=>{ base=null; papel=null; });
  cancelAnimationFrame(raf); bucle();
}
function cerrar(){
  detener(true); abierto=false; el.hidden=true; document.body.style.overflow=''; cancelAnimationFrame(raf);
  const b=document.getElementById('btnCine'); if(b) b.focus();
}
el.addEventListener('click',e=>{
  const b=e.target.closest('button[data-a]'); if(!b) return; const a=b.dataset.a;
  if(a==='cerrar') cerrar();
  else if(a==='play'){ if(!run) iniciar(false); else if(!run.rec){ if(run.pausa){ run.ctx.resume(); run.pausa=false; } else { run.ctx.suspend(); run.pausa=true; } pintaEstado(); } }
  else if(a==='reiniciar'){ detener(true); est.textContent=''; iniciar(false); }
  else if(a==='enlace'){ const u=enlace(); (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{ est.textContent='Enlace copiado: '+u; },()=>{ est.textContent=u; }); }
  else if(a==='grabar'){ if(run&&run.rec){ detener(false); est.textContent='Procesando el video…'; } else if(bloqueado()) pedirCodigo(); else iniciar(true); }
});
document.addEventListener('keydown',e=>{
  if(!abierto) return;
  if(e.key==='Escape'){ cerrar(); }
  else if(e.key===' '&&!e.target.closest('button')){ e.preventDefault(); el.querySelector('[data-a=play]').click(); }
});
const btn=document.getElementById('btnCine'); if(btn) btn.onclick=abrir;

// Enlaces con parámetros: ?obra=titulo-de-la-obra  (y &video=1 para abrir directo el video). Otros parámetros (utm_…) se respetan.
const slug=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function enlace(){ const u=new URL(location.href); u.hash=''; u.search=''; u.searchParams.set('obra',slug(cancion.titulo)); return u.toString(); }
try{
  const q=new URLSearchParams(location.search), o=q.get('obra');
  if(o){ const c=CANCIONES.find(x=>slug(x.titulo)===slug(o)&&!x.privada); if(c){ seleccionar(c); if(q.get('video')==='1') abrir(); } }
  else if(q.get('video')==='1') abrir();   // enlace con la obra dentro (#a=…): app.js ya la abrió
}catch(e){ console.warn('Enlace de obra no válido',e); }
})();
