// Modo ligero: en móvil se simplifica el sonido, las animaciones y los efectos visuales
const LITE=matchMedia('(max-width:900px), (pointer:coarse)').matches;
document.documentElement.classList.toggle('lite',LITE);
document.documentElement.classList.toggle('android',/Android/i.test(navigator.userAgent));   // en Android no hay menú lateral: sus herramientas siguen en la barra y en Taller
let ultF=0;
const LET={C:0,D:1,E:2,F:3,G:4,A:5,B:6}, SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const DUR={1:4,2:2,4:1,8:.5,16:.25,32:.125}, SILENCIO={1:'𝄻',2:'𝄼',4:'𝄽',8:'𝄾',16:'𝄿',32:'\u{1D140}'};
const GAP=10, YB=100; let S=.9, MINS=.66;   // S: tamaño de los diagramas; MINS: escala mínima antes de usar scroll horizontal
let W=920, ultimoAvail=0, INM=null, WL=null, IMP=false;   // IMP: dibujando para imprimir
let X0=76, POS=[], raf=0, lastLi=-1, actNt=null, actK=null;
let MED=[], MEDPOS=[], BUCLE=null, bucleOn=false, bucleSel=null, CUR=null, PAUSA=false, tmr=0, curMed=0, RANGO={from:0,to:1e9};
let CIF='lat'; try{CIF=localStorage.getItem('luthia_cifrado')==='ame'?'ame':'lat'}catch(e){}   // cifrado de las notas: latino (Do) o americano (C)
let DX=56;
const MARCAS={};   // estado de cada nota en el modo escucha: k -> 'ok' | 'cerca' | 'mal'
// Ocarina de 12 agujeros (coordenadas locales). Orden: 0-3 arco izquierdo, 4-5 pequeños,
// 6-9 arco derecho, 10-11 pulgares (agujeros traseros).
const HOYOS=[[14,26,8],[30,25,8],[45,19,8],[60,12,8.5],[36,37,4.5],[74,16,4.5],
  [68,36,8],[81,28,8],[96,24,8],[112,24,8],[14,62,7.5],[79,62,7.5]];
const CUERPO='M3 28 C3 6 45 -2 80 1 C108 3 124 16 128 27 C118 42 90 50 60 50 C30 50 3 46 3 28 Z M38 48 L43 68 Q45 84 48 84 Q51 84 53 68 L58 48';
let VEL=1, modo='ambos', editar=false, cancion=CANCIONES[0], ac=null, DIG={};
// Digitaciones por defecto (1 = tapado, 0 = abierto). Orden de agujeros:
// 0-3 mano izq. (índice, medio, anular, meñique), 4 subagujero izq. (junto al medio), 5 subagujero der., 6-9 mano der. (índice..meñique),
// 10 pulgar izq., 11 pulgar der.
const DEF=(()=>{
  const c=Array(12).fill(1), d={}, abre=k=>{c[k]=0;};
  d.A4=[...c]; abre(5); d.B4=[...c]; abre(4); d.C5=[...c];
  abre(9); d.D5=[...c]; abre(8); d.E5=[...c]; abre(7); d.F5=[...c]; abre(6); d.G5=[...c];
  abre(2); d.A5=[...c]; abre(1); d.B5=[...c]; abre(0); d.C6=[...c];
  abre(10); d.D6=[...c]; abre(11); d.E6=[...c]; abre(3); d.F6=[...c];
  // Medios tonos (digitación cruzada). Subagujero 4 = el grande (izq., junto al medio), 5 = el pequeño.
  const alt=(base,cierra,abre2,...nombres)=>{
    const x=[...d[base]]; cierra.forEach(k=>x[k]=1); abre2.forEach(k=>x[k]=0);
    nombres.forEach(n=>d[n]=[...x]);
  };
  alt('B4',[5],[4],'A#4','Bb4');      // Si grave con los subagujeros invertidos
  alt('D5',[4],[],'C#5','Db5');
  alt('E5',[4],[],'D#5','Eb5');
  alt('G5',[7],[],'F#5','Gb5');
  alt('A5',[8],[],'G#5','Ab5');
  alt('B5',[6],[],'A#5','Bb5');
  alt('D6',[8],[],'C#6','Db6');
  alt('E6',[8],[],'D#6','Eb6');
  return d;
})();
let EDIT={};
try{EDIT=JSON.parse(localStorage.getItem('digitaciones4')||'{}')}catch(e){}
DIG={...DEF,...EDIT};

const SOL={do:'C',re:'D',mi:'E',fa:'F',sol:'G',la:'A',si:'B'}, NOM={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'};
function parse(txt,av){
  const KEY=cancion.bemoles||'';
  const res=txt.trim().split(/\s+/).filter(Boolean).map(t=>{
    const mk=t.match(/^(?:==|§)(.*)$/);                       // marca de sección: == o ==Nombre_con_guiones
    if(mk) return {marca:true,nombre:mk[1].replace(/_/g,' ')};
    if(/^[,’']$/.test(t)) return {suelta:true};                // marca de respiración suelta: se pega a la nota anterior (n.resp)
    const m=t.match(/^(do|re|mi|fa|sol|la|si|[a-g]|r)([#b♯♭n]?)(\d?)\/(\d+)(\.?)(~?)(,?)$/i);
    if(!m||!DUR[m[4]]){ if(av) av.push(`Token no válido: "${t}"`); return null; }
    let [,p,a,o,d,pt,tie,br]=m; p=p.toLowerCase(); const rest=p==='r';
    if(!rest&&o===''){ if(av) av.push(`Falta la octava: "${t}"`); return null; }
    const l=rest?'R':(SOL[p]||p.toUpperCase());
    a=a==='♯'?'#':a==='♭'?'b':a.toLowerCase();
    let sig='';
    if(a==='n'){a='';sig='♮';}
    else if(a==='#') sig='♯';
    else if(a==='b'){ if(!KEY.includes(l)) sig='♭'; }
    else if(KEY.includes(l)) a='b';
    return {rest,tie:!rest&&!!tie,resp:!!br,d:+d,beats:DUR[d]*(pt?1.5:1),dot:!!pt,a,sig,
      step:rest?0:(+o)*7+LET[l], name:l+a+o,
      disp:rest?'':(CIF==='ame'?l:NOM[l])+(a==='#'?'♯':a==='b'?'♭':'')+o,
      midi:rest?0:12*(+o+1)+SEMI[l]+(a==='#'?1:a==='b'?-1:0)};
  }).filter(Boolean);
  // La marca se pega a la nota siguiente (n.sec); así el audio y el resto del código no la ven.
  const out=[]; let pend=null;
  for(const n of res){
    if(n.marca){ pend=n; continue; }
    if(n.suelta){ if(out.length) out[out.length-1].resp=true; else if(av) av.push('Hay una marca de respiración antes de la primera nota'); continue; }
    if(pend){ n.sec={nombre:pend.nombre}; pend=null; } out.push(n);
  }
  if(pend&&av) av.push('Hay una marca de sección al final, sin notas después');
  return out;
}

function render(){
  const av=[], notas=parse(cancion.notas,av), cont=document.getElementById('partitura');
  const mov=!IMP&&matchMedia('(max-width:640px)').matches; S=mov?.62:.9; MINS=mov?.6:.66;   // en móvil: diagramas más pequeños para que el sistema quepa sin scroll
  cont.innerHTML=''; POS=[]; MEDPOS=[]; cont.className=editar?'edit':''; DX=modo==='pentagrama'?56:Math.round(128*S)+10; X0=(cancion.bemoles||'').length?84+11*cancion.bemoles.length:76;
  const comp=[]; let cur=[], acc=0, lim=cancion.anacrusa||cancion.compas, num=cancion.anacrusa?0:1;
  const chk=()=>{ if(Math.abs(acc-lim)>1e-6) av.push(`Compás ${num}: suma ${+acc.toFixed(3)} tiempos y debería sumar ${lim}`); };
  let pendSec=null;   // una marca a mitad de compás se aplaza al compás siguiente
  notas.forEach(n=>{if(n.sec) pendSec=n.sec; if(!cur.length&&pendSec){cur.sec=pendSec;pendSec=null;} cur.push(n);acc+=n.beats;if(acc>=lim-1e-6){chk();comp.push(cur);cur=[];acc=0;lim=cancion.compas;num++;}});
  if(cur.length){ chk(); comp.push(cur); }
  MED=[]; { let k=0; comp.forEach(m=>{ MED.push({i0:k,i1:k+m.length-1}); k+=m.length; }); }   // rango de notas de cada compás
  if(comp.some(m=>m.sec)){            // si hay marcas, lo anterior a la primera es la sección 1; se numeran solas
    if(!comp[0].sec) comp[0].sec={nombre:''};
    let k=0; comp.forEach(m=>{ if(m.sec) m.sec.num=++k; });
  }
  let box=document.getElementById('avisos');
  if(!box){ box=document.createElement('div'); box.id='avisos'; box.style.cssText='color:#8a1f11;font-size:13px;margin:6px 0'; cont.parentNode.insertBefore(box,cont); }
  box.innerHTML=''; av.forEach(m=>{ const p=document.createElement('div'); p.textContent='⚠ '+m; box.appendChild(p); });
  if(av.length) console.warn('['+cancion.titulo+']\n'+av.join('\n'));
  const avail=IMP?900:Math.max(300,Math.floor(cont.clientWidth)||920); ultimoAvail=avail;   // la partitura usa todo el ancho disponible
  W=Math.max(avail,Math.max(...comp.map(m=>m.length*DX+16))+X0+20);
  let lineas=[], linea=[], x=X0;
  comp.forEach(m=>{
    const w=m.length*DX+16;
    if((x+w>W||m.sec)&&linea.length){lineas.push(linea);linea=[];x=X0;}
    linea.push(m); x+=w;
  });
  if(linea.length) lineas.push(linea);
  let mk=0;   // índice global del primer compás de cada línea
  lineas.forEach((l,i)=>{
    const d=document.createElement('div'); d.className='linea'; d.innerHTML=dibujaLinea(l,i,!!(lineas[i+1]&&lineas[i+1][0].sec),mk); mk+=l.length; cont.appendChild(d);
  });
}

const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function dibujaLinea(compases,li,finSec,m0){
  const verS=modo!=='digitacion', verF=modo!=='pentagrama';
  const fy=verS?168:10, nomY=fy+84*S+17, H=verF?Math.round(nomY+10):158;
  const sec=compases[0].sec, T=sec?24:0;
  const RW=verF?Math.max(DX,Math.round(128*S+2)+16):DX;   // ancho del recuadro activo: diagrama completo + 8px por lado   // T = franja superior para la etiqueta de sección
  let s=`<svg viewBox="0 0 ${W} ${H+T}" style="min-width:${Math.round(W*MINS)}px" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gR${li}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C3823" stop-opacity="0"/><stop offset=".22" stop-color="#9C3823" stop-opacity=".11"/><stop offset=".5" stop-color="#9C3823" stop-opacity=".22"/><stop offset=".78" stop-color="#9C3823" stop-opacity=".11"/><stop offset="1" stop-color="#9C3823" stop-opacity="0"/></linearGradient></defs><g transform="translate(0 ${T})">`, x=X0;
  if(sec){
    const tx=`Sección ${sec.num}`+(sec.nombre?` · ${sec.nombre}`:''), w=Math.round(tx.length*7+24);
    s+=`<rect class="sec-caja" x="20" y="-21" width="${w}" height="17" rx="8.5"/><text class="sec-txt" x="${20+w/2}" y="-9">${esc(tx)}</text>`;
  }
  if(verS){
    for(let i=0;i<5;i++) s+=`<line class="lin" x1="20" x2="${W-10}" y1="${YB-i*GAP}" y2="${YB-i*GAP}"/>`;
    s+=`<text class="clave" x="26" y="${YB+6}">𝄞</text>`;
    [...(cancion.bemoles||'')].forEach((l,k)=>{const st={B:34,E:37,A:33,D:36,G:32}[l]; s+=`<text x="${72+k*11}" y="${YB-(st-30)*GAP/2+6}" font-size="24" fill="#261C15">♭</text>`;});
  }
  let pend=null, lb=null, extra='';
  compases.forEach((m,mi)=>{
    const xm0=x;
    x+=8;
    m.forEach(n=>{
      const cx=x+DX/2, k=POS.length; POS.push({li,cx}); s+=`<g class="nt${MARCAS[k]?' '+MARCAS[k]:''}" data-k="${k}">${dibujaNota(n,cx,verS,verF,fy)}</g>`;
      if(verS){
        if(n.rest) pend=null;
        else {
          const y=YB-(n.step-30)*GAP/2, up=n.step<34;
          if(pend&&pend.midi===n.midi) s+=arco(pend.cx,cx,pend.y,pend.up);
          pend=n.tie?{cx,y,up,midi:n.midi}:null;
        }
      }
      if(n.resp) s+=marcaResp(x+DX,verS?YB-4*GAP-16:fy+6);   // la coma queda entre esta nota y la siguiente
      x+=DX;
    });
    if(verS) s+=`<line class="lin" x1="${x}" x2="${x}" y1="${YB}" y2="${YB-4*GAP}"/>`;
    if(verS&&finSec&&mi===compases.length-1) s+=`<line class="lin" style="stroke-width:3" x1="${x+3.5}" x2="${x+3.5}" y1="${YB}" y2="${YB-4*GAP}"/>`;   // doble barra: fin de sección
    x+=8;
    const mm={li,x0:xm0,x1:x,mi:m0+mi}; MEDPOS.push(mm);
    if(BUCLE&&mm.mi>=BUCLE.a&&mm.mi<=BUCLE.b) lb=lb?{x0:lb.x0,x1:mm.x1}:{x0:mm.x0,x1:mm.x1};
    if(bucleSel===mm.mi) extra+=`<rect class="b-fill" x="${mm.x0}" y="0" width="${mm.x1-mm.x0}" height="${H}"/><path class="b-corch" d="M${mm.x0+3} 9V3h8"/>`;
    if(CUR===mm.mi) extra+=`<rect class="m-cur" x="${mm.x0+2}" y="1" width="${mm.x1-mm.x0-4}" height="${H-2}" rx="6"/>`;
  });
  if(lb) extra+=`<rect class="b-fill" x="${lb.x0}" y="0" width="${lb.x1-lb.x0}" height="${H}"/><path class="b-corch" d="M${lb.x0+3} 9V3H${lb.x1-3}V9"/>`;
  return s+extra+`</g><rect class="resalte" style="fill:url(#gR${li})" rx="8" data-w="${RW}" x="0" y="0" width="${RW}" height="${H+T}" visibility="hidden"/><g class="aguja" visibility="hidden"><line class="aguja-brillo" x1="0" x2="0" y1="6" y2="${H+T}"/><line class="barra-r" x1="0" x2="0" y1="6" y2="${H+T}"/><path class="aguja-t" d="M-5.5 0H5.5L0 8.5Z"/></g></svg>`;
}

function dibujaNota(n,cx,verS,verF,fy){
  let s='';
  if(n.rest){
    if(verS) s+=`<text x="${cx}" y="${YB-2*GAP+8}" font-size="30" text-anchor="middle" fill="currentColor">${SILENCIO[n.d]}</text>`+(n.dot?`<circle cx="${cx+13}" cy="${YB-2*GAP}" r="1.8" fill="currentColor"/>`:'');
    return s;
  }
  if(verS){
    const y=YB-(n.step-30)*GAP/2;
    for(let st=28;st>=n.step;st-=2) s+=ledger(cx,YB-(st-30)*GAP/2);
    for(let st=40;st<=n.step;st+=2) s+=ledger(cx,YB-(st-30)*GAP/2);
    if(n.sig) s+=`<text x="${cx-20}" y="${y+5}" font-size="17" fill="currentColor">${n.sig}</text>`;
    s+=`<ellipse cx="${cx}" cy="${y}" rx="6.5" ry="4.8" transform="rotate(-20 ${cx} ${y})" fill="${n.d>=4?'currentColor':'none'}" stroke="currentColor" stroke-width="1.5"/>`+(n.dot?`<circle cx="${cx+12}" cy="${y-3}" r="1.8" fill="currentColor"/>`:'');
    if(n.d>=2){
      const up=n.step<34, sx=up?cx+6:cx-6, ey=up?y-35:y+35;
      s+=`<line x1="${sx}" x2="${sx}" y1="${y}" y2="${ey}" stroke="currentColor" stroke-width="1.4"/>`;
      for(let f=0;f<(n.d===8?1:n.d===16?2:n.d===32?3:0);f++) s+=`<path d="M${sx} ${ey+(up?f*6:-f*6)} q 10 ${up?8:-8} 6 ${up?20:-20}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    }
  }
  if(verF){
    const dg=DIG[n.name];
    s+=`<g transform="translate(${cx-65.5*S} ${fy}) scale(${S})"><path class="cuerpo" d="${CUERPO}"/>`;
    HOYOS.forEach(([hx,hy,r],i)=>{
      const v=dg?dg[i]:null, cls=v===null?'h u':v===1?'h c':'h';
      s+=`<circle class="${cls}" cx="${hx}" cy="${hy}" r="${r}" data-n="${n.name}" data-i="${i}"/>`;
      if(v===.5) s+=`<path class="hm" d="M${hx} ${hy-r} a${r} ${r} 0 0 0 0 ${2*r} z"/>`;
    });
    s+=`</g><text class="nom" x="${cx}" y="${fy+84*S+17}">${n.disp}</text>`;
  }
  return s;
}
const marcaResp=(x,y)=>`<g class="resp" transform="translate(${x} ${y})"><title>Respira</title><circle cx="0" cy="1.5" r="2.7" fill="#9C3823"/><path d="M2.2 2.5C3.8 7 1.6 11 -2.2 13.2" fill="none" stroke="#9C3823" stroke-width="2.3" stroke-linecap="round"/></g>`;
const arco=(x1,x2,y,up)=>{const k=up?1:-1; return `<path d="M${x1+7} ${y+k*7} Q${(x1+x2)/2} ${y+k*17} ${x2-7} ${y+k*7}" fill="none" stroke="#261C15" stroke-width="1.3"/>`;};
const ledger=(cx,y)=>`<line class="lin" x1="${cx-11}" x2="${cx+11}" y1="${y}" y2="${y}"/>`;

// Barra que sigue el audio: resalta la nota que suena y desliza una barra por ella
let LINS=null, scrT=0;
function armaLins(){   // referencias y medidas de cada línea, una sola vez por dibujo (nada de leer el layout en cada fotograma)
  LINS=[...document.querySelectorAll('#partitura .linea')].map(lin=>{
    const sv=lin.querySelector('svg');
    return {lin,sv,r:sv.querySelector('.resalte'),ag:sv.querySelector('.aguja'),esc:sv.getBoundingClientRect().width/W,cw:lin.clientWidth,max:lin.scrollWidth-lin.clientWidth,bx:-1,sx:0,i:-2};
  });
  lastLi=-2;   // fuerza a re-encender el resaltado si la partitura se redibujó sonando
}
window.addEventListener('resize',()=>{ LINS=null; });
function mover(i,prog){
  if(!LINS||(LINS[0]&&!LINS[0].sv.isConnected)) armaLins();
  const k=(i!==null&&POS[i])?POS[i].li:-1, t=performance.now(), dt=Math.min(.1,(t-scrT)/1000); scrT=t;
  if(k!==lastLi){   // cambio de línea (o fin): apaga la anterior y enciende la nueva
    const o=LINS[lastLi]; if(o){ o.r.setAttribute('visibility','hidden'); o.ag.setAttribute('visibility','hidden'); o.i=-2; }
    lastLi=k;
    const n=LINS[k];
    if(n){
      n.r.setAttribute('visibility','visible'); n.ag.setAttribute('visibility','visible'); n.sx=n.lin.scrollLeft;
      n.lin.scrollIntoView({behavior:'smooth',block:'center',inline:'nearest'});
    }
  }
  if(k>=0){
    const L=LINS[k];
    if(L.i!==i){ L.i=i; L.r.setAttribute('x',POS[i].cx-(+L.r.dataset.w||DX)/2); }
    const bx=POS[i].cx-DX/2+prog*DX;
    if(Math.abs(bx-L.bx)>.25){ L.bx=bx; L.ag.setAttribute('transform','translate('+bx.toFixed(1)+' 0)'); }
    if(L.max>1){   // línea con scroll horizontal (móvil): la sigue con un deslizamiento suave en vez de saltos
      const tg=Math.min(L.max,Math.max(0,bx*L.esc-L.cw*.35));
      L.sx+=(tg-L.sx)*(1-Math.exp(-dt*10)); L.lin.scrollLeft=L.sx;
    }
  }
  // Tinta activa: la nota que suena se tiñe de carmesí mientras dura su pulso
  if(i!==actK||(i!==null&&(!actNt||!actNt.isConnected))){
    if(actNt) actNt.classList.remove('act');
    actNt=i!==null?document.querySelector(`#partitura .nt[data-k="${i}"]`):null;
    if(actNt) actNt.classList.add('act');
    actK=i;
  }
}

// ---- Cuenta regresiva ----
// Un compás de clics antes de empezar (4·3·2·1 en un compás de 4 tiempos), con el número grande en pantalla.
// Se activa solo desde Escuchar, Inmersivo y la barra espaciadora; el video y los reinicios internos no la usan. Se apaga desde "Taller".
let CUENTA=true; try{ CUENTA=localStorage.getItem('luthia_cuenta')!=='0'; }catch(e){}
let SES=null, ultK=-1;   // SES: reloj de la reproducción en curso (lo lee el modo escucha)
const CT={el:document.createElement('div'),n:0};
CT.el.id='cuenta'; CT.el.className='cuenta'; CT.el.hidden=true; CT.el.setAttribute('aria-hidden','true'); CT.el.innerHTML='<span></span>'; document.body.appendChild(CT.el);
function pintaCuenta(n,spb){
  if(n===CT.n) return; CT.n=n;
  if(!n){ CT.el.hidden=true; return; }
  const host=INM?document.getElementById('inmersivo'):document.body;   // en pantalla completa solo se ve lo que cuelga del modo inmersivo
  if(CT.el.parentNode!==host) host.appendChild(CT.el);
  const s=CT.el.firstChild; CT.el.hidden=false; s.textContent=n; CT.el.style.setProperty('--b',(spb||.6)+'s');
  s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop');
}
function clic(ctx,t,acento){   // clic seco de metrónomo, sin reverberación
  const o=ctx.createOscillator(), g=ctx.createGain(); o.type='triangle'; o.frequency.value=acento?1320:880;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.28,t+.003); g.gain.exponentialRampToValueAtTime(.001,t+.07);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+.09);
}

// Sonido (opcional)
function parar(keep){   // keep===true: reinicio interno (saltar de compás, cambiar velocidad…) sin salir del modo inmersivo
  cancelAnimationFrame(raf); clearInterval(tmr); mover(null,0); pintaCuenta(0); SES=null; if(keep!==true) cerrarInmersivo(); PAUSA=false;
  if(ac){ac.close();ac=null;}
  document.getElementById('btnTocar').textContent='▶ Escuchar';
  if(CUR!==null){ CUR=null; render(); }
}
// ---- Timbre de ocarina -------------------------------------------------------------
// Ajustes rápidos (1 = valor por defecto, 0 = apagado):
//   soplo   · aire que resuena en el cuerpo de la ocarina: ráfaga al atacar + hilo continuo afinado a la nota
//   vibrato · oscilación de intérprete, solo en notas largas y con retardo
//   deriva  · inestabilidad lenta de afinación (es lo que evita que suene a sintetizador)
//   respiro · inhalación audible en las marcas de respiración (una coma en las notas)
const TIMBRE={ soplo:.1, vibrato:.5, reverb:1, brillo:1, deriva:1, respiro:1 };
const BUSES=new WeakMap();
// Armónicos por registro: la ocarina grave es algo más rica; la aguda es casi una senoide pura
const ONDAS=[[0,1,.15,.055,.018],[0,1,.08,.03,.01],[0,1,.03,.012,.004]];
const registro=f=>f<600?0:f<1000?1:2;
// Cadena común a todas las notas de un contexto: filtro suave -> (seco + reverberación) -> compresor -> salida
function bus(ctx){
  let b=BUSES.get(ctx); if(b) return b;
  const sr=ctx.sampleRate, inp=ctx.createGain();
  const ondas=ONDAS.map(a=>ctx.createPeriodicWave(new Float32Array(a.length),new Float32Array(a)));
  if(LITE){   // móvil: sin filtro, reverberación ni compresor (es lo que más carga la CPU de audio)
    inp.gain.value=.9; inp.connect(ctx.destination);
    b={inp,ondas,onda:ondas[1],nb:null}; BUSES.set(ctx,b); return b;
  }
  const tono=ctx.createBiquadFilter(); tono.type='lowpass'; tono.frequency.value=2200+2200*TIMBRE.brillo; tono.Q.value=.4;
  const comp=ctx.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=3; comp.attack.value=.01; comp.release.value=.2;
  // Reverberación: respuesta al impulso sintética (ruido que decae, suavizado) = sala pequeña y cálida
  const len=Math.floor(sr*1.3), ir=ctx.createBuffer(2,len,sr);
  for(let c=0;c<2;c++){ const d=ir.getChannelData(c); let lp=0;
    for(let i=0;i<len;i++){ lp+=((Math.random()*2-1)*Math.pow(1-i/len,3.2)-lp)*.35; d[i]=lp; } }
  const rev=ctx.createConvolver(); rev.buffer=ir;
  const seco=ctx.createGain(), humedo=ctx.createGain(); seco.gain.value=.85; humedo.gain.value=.35*TIMBRE.reverb;
  inp.connect(tono); tono.connect(seco); seco.connect(comp);
  tono.connect(rev); rev.connect(humedo); humedo.connect(comp); comp.connect(ctx.destination);
  // Ruido blanco en bucle: es el aire del soplo y de la inhalación
  const nb=ctx.createBuffer(1,sr*2,sr), nd=nb.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
  b={inp,ondas,onda:ondas[1],nb}; BUSES.set(ctx,b); return b;
}
// Una nota de ocarina: midi, instante de inicio t, duración dd (en segundos) y resp (true = tras ella hay que respirar)
function voz(ctx,midi,t,dd,resp){
  const b=bus(ctx), f=440*2**((midi-69)/12);
  let gap=0; if(resp&&dd>.12){ gap=Math.min(.2,dd*.35); dd-=gap; }   // el aire se toma del final de la nota, no del siguiente tiempo
  const at=Math.min(.055,dd/3), re=Math.min(.09,dd/3), fin=t+dd-Math.min(.01,re/2);
  // Tono
  const o=ctx.createOscillator(), g=ctx.createGain(); o.setPeriodicWave(b.ondas[registro(f)]);
  o.frequency.setValueAtTime(f*.99,t); o.frequency.exponentialRampToValueAtTime(f,t+Math.min(.08,dd/3));   // el soplo "sube" a la nota
  const pico=.24*(1-.12*Math.min(1,Math.max(0,(f-600)/800)))*(.95+Math.random()*.1), sost=pico*.9;          // agudas algo más suaves + variación humana
  const ts=Math.max(t+at,Math.min(t+at+.25,t+dd-re));
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(pico,t+at);
  g.gain.linearRampToValueAtTime(sost,ts);                                   // tras el ataque, el aire se asienta un poco
  g.gain.setValueAtTime(sost,t+dd-re); g.gain.linearRampToValueAtTime(0,fin);
  o.connect(g).connect(b.inp);
  if(!LITE){
    // Vibrato y temblor de aire suaves, solo en notas largas y con retardo (como en un intérprete real)
    if(TIMBRE.vibrato>0&&dd>.5){
      const lfo=ctx.createOscillator(), vg=ctx.createGain(), tg=ctx.createGain();
      lfo.frequency.value=5+Math.random()*.6;
      const ini=t+.25, fi=ini+Math.min(.5,(dd-.25)*.6);
      vg.gain.setValueAtTime(0,t); vg.gain.setValueAtTime(0,ini); vg.gain.linearRampToValueAtTime(11*TIMBRE.vibrato,fi);   // ±11 cents
      tg.gain.setValueAtTime(0,t); tg.gain.setValueAtTime(0,ini); tg.gain.linearRampToValueAtTime(.02*TIMBRE.vibrato,fi);   // ±8 % de volumen
      lfo.connect(vg).connect(o.detune); lfo.connect(tg).connect(g.gain);
      lfo.start(t); lfo.stop(t+dd);
    }
    // Deriva: oscilación lenta e irregular de la afinación (unos pocos cents), distinta en cada nota
    if(TIMBRE.deriva>0&&dd>.35){
      const dr=ctx.createOscillator(), dg=ctx.createGain();
      dr.frequency.value=.4+Math.random()*.5; dg.gain.value=3.5*TIMBRE.deriva;
      dr.connect(dg).connect(o.detune); dr.start(t); dr.stop(t+dd);
    }
  }
  o.start(t); o.stop(t+dd);
  // Soplo: el aire resuena en la cámara de la ocarina, así que es ruido filtrado en torno a la propia nota.
  // Al atacar la banda es ancha (el "chiff" de la embocadura) y enseguida se estrecha hasta un hilo de aire continuo.
  if(!LITE&&TIMBRE.soplo>0){
    const k=TIMBRE.soplo, s=ctx.createBufferSource(), bp=ctx.createBiquadFilter(), ng=ctx.createGain(), ch=Math.min(.03,dd/4);
    s.buffer=b.nb; s.loop=true; bp.type='bandpass'; bp.frequency.value=f;
    bp.Q.setValueAtTime(1.2,t); bp.Q.linearRampToValueAtTime(5,t+.14);
    const td=Math.max(t+ch+.001,Math.min(t+.14,t+dd-re));
    ng.gain.setValueAtTime(0,t); ng.gain.linearRampToValueAtTime(.8*k,t+ch);
    ng.gain.exponentialRampToValueAtTime(.5*k,td);
    ng.gain.setValueAtTime(.5*k,Math.max(td,t+dd-re)); ng.gain.linearRampToValueAtTime(0,fin);
    s.connect(bp).connect(ng).connect(b.inp); s.start(t,Math.random()*1.5); s.stop(t+dd);
  }
  // Inhalación: un soplo de aire corto y suave en el hueco que deja la respiración
  if(gap>.05&&!LITE&&TIMBRE.respiro>0){
    const s=ctx.createBufferSource(), bp=ctx.createBiquadFilter(), ig=ctx.createGain(), k=TIMBRE.respiro, i0=t+dd+gap*.12, i1=t+dd+gap*.9;
    s.buffer=b.nb; s.loop=true; bp.type='bandpass'; bp.frequency.value=1900; bp.Q.value=.7;
    ig.gain.setValueAtTime(0,i0); ig.gain.linearRampToValueAtTime(.22*k,(i0+i1)/2); ig.gain.linearRampToValueAtTime(0,i1);
    s.connect(bp).connect(ig).connect(b.inp); s.start(i0,Math.random()*1.5); s.stop(i1+.02);
  }
}

// Programa las notas en un contexto de audio (en directo o sin conexión).
// Devuelve [inicio,duración] de cada nota (relativo a t0) y el instante final.
function programar(ctx,t0,from=0,to=1e9,lazy=false){   // programa solo las notas from..to
  const spb=60/(cancion.tempo*VEL), seg=[], jobs=[], ns=parse(cancion.notas).slice(from,to+1); let t=t0;
  ns.forEach((n,i)=>{
    const dur=n.beats*spb; seg.push([t-t0,dur]);
    const cont=i>0&&ns[i-1].tie&&!n.rest&&ns[i-1].midi===n.midi;   // continuación de una ligadura: no se vuelve a atacar
    if(!n.rest&&!cont){
      let tot=n.beats, j=i;
      while(ns[j].tie&&j+1<ns.length&&!ns[j+1].rest&&ns[j+1].midi===n.midi){ j++; tot+=ns[j].beats; }
      jobs.push([n.midi,t,tot*spb,ns[j].resp]);   // la respiración cuenta en la última nota de la ligadura
    }
    t+=dur;
  });
  const it={seg,fin:t,t0,jobs,ix:0,ctx};
  if(!lazy) volcar(it,Infinity);   // sin conexión (.wav): todo de golpe
  return it;
}
// En directo, las notas se crean poco a poco (unos segundos por delante) en vez de todas a la vez
function volcar(it,hasta){
  while(it.ix<it.jobs.length&&it.jobs[it.ix][1]<hasta){ const j=it.jobs[it.ix++]; if(!it.mudo) voz(it.ctx,j[0],j[1],j[2],j[3]); }
}
// opc.cuenta: antecede un compás de clics a la velocidad elegida (solo si el ajuste está activo; la piden los botones, no los reinicios internos ni el video)
// opc.mudo: corre el mismo reloj y los mismos avisos pero sin sonido de ocarina (base del modo escucha)
function tocar(desde,opc){
  const m0=desde!==undefined?desde:CUR;   // compás desde el que empezar (flechas); con bucle, empieza en el inicio del bucle
  const eraInm=!!INM; parar(eraInm); ac=new AudioContext({latencyHint:LITE?'playback':'interactive'}); const ctx=ac, total=parse(cancion.notas).length;
  let from=0, to=total-1, loop=false;
  if(BUCLE){ from=MED[BUCLE.a].i0; to=MED[BUCLE.b].i1; loop=true; }
  else if(m0!=null&&MED[m0]) from=MED[m0].i0;
  RANGO={from,to}; if(eraInm) armaInm();
  const mudo=!!(opc&&opc.mudo), spb=60/(cancion.tempo*VEL), nc=(opc&&opc.cuenta&&(CUENTA||opc.cuenta==='siempre'))?Math.max(2,Math.min(6,cancion.compas|0||4)):0;
  const tC=ctx.currentTime+.1, tIni=tC+nc*spb;   // tC: primer clic · tIni: empieza la obra
  for(let k=0;k<nc;k++) clic(ctx,tC+k*spb,k===0);
  const nueva=t0=>{ const x=programar(ctx,t0,from,to,true); x.mudo=mudo; return x; };
  const its=[nueva(tIni)], ADEL=2.5, alimenta=()=>its.forEach(x=>volcar(x,ctx.currentTime+ADEL));
  SES={ctx,tIni,from,to,spb,nc,mudo,loop}; ultK=-1;
  alimenta();
  document.getElementById('btnTocar').textContent='■ Parar';
  lastLi=-1;
  tmr=setInterval(()=>{   // en bucle deja programada la siguiente vuelta con antelación; sin bucle, para al terminar
    if(ac!==ctx) return;
    const last=its[its.length-1];
    if(loop){ if(last.fin-ctx.currentTime<ADEL+.5) its.push(nueva(last.fin)); while(its.length>1&&its[0].fin<ctx.currentTime-.5) its.shift(); }
    else if(ctx.currentTime>last.fin+1.2) parar();   // margen para que se apague la reverberación
    if(ac===ctx) alimenta();
  },150);
  const paso=()=>{
    if(ac!==ctx) return;
    raf=requestAnimationFrame(paso);
    const now=ctx.currentTime;
    if(nc&&now<tIni){   // contando: la obra aún no suena. Se ve la primera nota lista en el modo inmersivo
      pintaCuenta(nc-Math.min(nc-1,Math.max(0,Math.floor((now-tC)/spb))),spb);
      curMed=Math.max(0,MED.findIndex(m=>from>=m.i0&&from<=m.i1));
      if(INM) inmersivoPaso(0,0,its[0].seg);
      return;
    }
    if(CT.n) pintaCuenta(0);
    const it=its.find(x=>now<x.fin)||its[its.length-1], seg=it.seg, rel=now-it.t0;
    let i=0; while(i<seg.length-1&&rel>=seg[i+1][0]) i++;
    curMed=Math.max(0,MED.findIndex(m=>from+i>=m.i0&&from+i<=m.i1));
    mover(from+i,Math.max(0,Math.min(1,(rel-seg[i][0])/seg[i][1])));
    if(INM) inmersivoPaso(i,rel,seg);
    if(from+i!==ultK){ ultK=from+i; if(window.LUTHIA&&typeof LUTHIA.alNota==='function') LUTHIA.alNota(ultK,{ctx,t:it.t0+seg[i][0],dur:seg[i][1]}); }
  };
  paso();
}
function pausar(){   // el reloj del AudioContext se congela: la pausa conserva el punto exacto
  if(!ac) return;
  const b=document.getElementById('btnTocar');
  if(PAUSA){ ac.resume(); PAUSA=false; b.textContent='■ Parar'; } else { ac.suspend(); PAUSA=true; b.textContent='▶ Seguir'; }
}
function irCompas(d){   // ← →: sin sonar, mueve el compás marcado; sonando, salta la reproducción a ese compás
  if(!MED.length) return;
  const m=Math.max(0,Math.min(MED.length-1,(ac?curMed:(CUR===null?(d>0?-1:1):CUR))+d));
  if(ac){ const pausado=PAUSA; tocar(m); if(pausado) pausar(); return; }
  CUR=m; render();
  const q=MEDPOS.find(x=>x.mi===m), sv=q&&document.querySelectorAll('#partitura svg')[q.li];
  if(sv){ const lin=sv.parentNode; lin.scrollIntoView({behavior:'smooth',block:'center',inline:'nearest'}); lin.scrollLeft=Math.max(0,q.x0*(sv.getBoundingClientRect().width/W)-lin.clientWidth*.3); }
}

// Modo inmersivo: nota actual + las dos siguientes, en posiciones fijas. Sigue la vista elegida (pentagrama / digitación / ambos).
// Las notas ligadas se funden en una sola y los silencios seguidos también, para que la barra de progreso cubra todo su valor.
function agrupar(ns){
  const g=[], idx=[];
  ns.forEach((n,i)=>{
    const p=g[g.length-1];
    if(p&&((n.rest&&p.n.rest)||(!n.rest&&!p.n.rest&&p.tie&&p.n.midi===n.midi))){ p.last=i; p.tie=n.tie; p.resp=n.resp; }
    else g.push({n,first:i,last:i,tie:n.tie,resp:n.resp});
    idx.push(g.length-1);
  });
  return {g,idx};
}
function ocaSVG(name,prev){   // prev: nota anterior; los agujeros que cambian reciben un anillo carmesí
  const dg=DIG[name], pd=prev?DIG[prev]:null; let s=`<svg class="oca" viewBox="-2 -4 134 92"><path class="cuerpo" d="${CUERPO}"/>`;
  HOYOS.forEach(([hx,hy,r],i)=>{
    const v=dg?dg[i]:null, cls=v===null?'h u':v===1?'h c':'h';
    s+=`<circle class="${cls}" cx="${hx}" cy="${hy}" r="${r}"/>`;
    if(v===.5) s+=`<path class="hm" d="M${hx} ${hy-r} a${r} ${r} 0 0 0 0 ${2*r} z"/>`;
    if(HALOS&&pd&&dg&&pd[i]!==v) s+=`<circle class="halo" cx="${hx}" cy="${hy}" r="${r+4.5}"/>`;
  });
  return s+'</svg>';
}
function pentMini(n,clave){   // clave=true solo en la tarjeta protagonista; en las demás, cinco líneas y la nota
  const bem=clave?(cancion.bemoles||''):'', cx=clave?50+11*bem.length+40:46, w=clave?cx+30:cx+34;
  let s=`<svg class="pent" viewBox="0 10 ${w} 130">`;
  for(let i=0;i<5;i++) s+=`<line class="lin" x1="0" x2="${w}" y1="${YB-i*GAP}" y2="${YB-i*GAP}"/>`;
  if(clave){
    s+=`<text class="clave" x="4" y="${YB+6}">𝄞</text>`;
    [...bem].forEach((l,k)=>{const st={B:34,E:37,A:33,D:36,G:32}[l]; s+=`<text x="${50+k*11}" y="${YB-(st-30)*GAP/2+6}" font-size="24" fill="#261C15">♭</text>`;});
  }
  return s+dibujaNota(n,cx,true,false,0)+'</svg>';
}
// Tarjetas: k=0 EN CURSO, k=1 SIGUIENTE, k=2 LUEGO. 'prev' = nota anterior, para marcar los dedos que cambian.
const ETQ=['EN CURSO','SIGUIENTE','LUEGO'], FONDO=['#F4E7C6','#DFCDA1','#C6B48B'], OPAC=[1,.88,.66];
function tarjetaHTML(n,k,prev,resp){
  const riel=k===0?'<div class="tiempo"><div class="riel" style="--p:0"><i></i><u></u></div></div>':'';
  let cuerpo;
  if(n.rest) cuerpo=`<div class="silencio">𝄽</div><div class="nombre"><span class="nn">Silencio</span></div>`;
  else {
    const m=/^(.*?)(\d+)$/.exec(n.disp)||[0,n.disp,''];
    cuerpo=(modo!=='digitacion'?pentMini(n,k===0):'')+(modo!=='pentagrama'?ocaSVG(n.name,k===0?prev:null):'')
      +`<div class="nombre"><span class="nn">${m[1]}</span><span class="oc">${m[2]}</span></div>`;
  }
  return `<span class="et">${ETQ[k]}</span>`+(resp?'<span class="resp-tag">RESPIRA</span>':'')+cuerpo+riel;
}
function nombreAnterior(gi){   // última nota con sonido antes de este grupo (los silencios no cuentan)
  for(let j=gi-1;j>=0;j--) if(!INM.g[j].n.rest) return INM.g[j].n.name;
  return null;
}
// Coreografía: la actual se desvanece hacia la izquierda; siguiente y luego avanzan, crecen y se iluminan (FLIP).
function pintaTarjetas(gi){
  const els=['nAct','nSig1','nSig2'].map(id=>document.getElementById(id)), cont=els[0].parentNode;
  const anima=!LITE&&INM.pintado&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ahora=performance.now(), dur=Math.max(90,Math.min(380,(ahora-(INM.t||ahora-540))*.7)); INM.t=ahora;   // nunca más larga que la nota
  cont.querySelectorAll('.fantasma').forEach(f=>f.remove());
  if(!LITE) els.forEach(e=>e.getAnimations().forEach(an=>an.cancel()));
  const antes=anima?els.map(e=>e.getBoundingClientRect()):[], cr=anima?cont.getBoundingClientRect():null;   // sin animación no se lee el layout
  let fant=null;
  if(anima&&els[0].style.visibility!=='hidden'&&els[0].firstChild){
    fant=els[0].cloneNode(true); fant.removeAttribute('id'); fant.classList.add('fantasma');
    const r=antes[0]; fant.style.cssText=`left:${r.left-cr.left}px;top:${r.top-cr.top}px;width:${r.width}px;height:${r.height}px`;
  }
  const prev=nombreAnterior(gi);
  els.forEach((el,k)=>{ const x=INM.g[gi+k]; el.style.visibility=x?'visible':'hidden'; el.innerHTML=x?tarjetaHTML(x.n,k,prev,x.resp):''; });
  INM.barra=els[0].querySelector('.riel'); INM.pp=-1;
  if(anima){
    const ease='cubic-bezier(.22,.8,.3,1)';
    els.forEach((el,k)=>{
      if(!INM.g[gi+k]) return;
      if(k<2){   // viene de la casilla de su vecina de la derecha
        const o=antes[k+1], d=el.getBoundingClientRect(), s=o.width/d.width;
        el.animate([{transform:`translate(${o.left+o.width/2-d.left-d.width/2}px,${o.top+o.height/2-d.top-d.height/2}px) scale(${s})`,backgroundColor:FONDO[k+1],opacity:OPAC[k+1]},
                    {transform:'none',backgroundColor:FONDO[k],opacity:OPAC[k]}],{duration:dur,easing:ease});
      } else el.animate([{transform:'translateX(48px) scale(.92)',opacity:0},{transform:'none',opacity:OPAC[2]}],{duration:dur,easing:ease});
    });
    if(fant){
      cont.appendChild(fant);
      fant.animate([{transform:'none',opacity:1},{transform:'translateX(-80px) scale(.9)',opacity:0}],{duration:dur,easing:'ease-in',fill:'forwards'}).onfinish=()=>fant.remove();
    }
  }
  INM.pintado=true;
}
const inmEl=document.getElementById('inmersivo'), inmPausa=document.getElementById('inmPausa'), inmBucle=document.getElementById('inmBucle');
const ICO_PLAY='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';
const ICO_PAUSA='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
let HALOS=false; try{ HALOS=localStorage.getItem('luthia_halos')==='1'; }catch(e){}   // anillos de transición: desactivados por defecto
const p2=n=>String(n).padStart(2,'0');
function inmersivoPaso(i,now,seg){
  const gi=INM.idx[i], g=INM.g[gi];
  if(INM.gi!==gi){ INM.gi=gi; pintaTarjetas(gi); }
  const t0=seg[g.first][0], t1=seg[g.last][0]+seg[g.last][1];
  if(INM.barra){ const p=Math.max(0,Math.min(1,(now-t0)/(t1-t0))); if(!LITE||Math.abs(p-INM.pp)>.003||p>=1){ INM.pp=p; INM.barra.style.setProperty('--p',p); } }
  if(INM.cm!==curMed){ INM.cm=curMed; document.getElementById('inmCompas').textContent=`Compás ${p2(curMed+1)} / ${p2(MED.length)}`; }
  if(INM.pz!==PAUSA){   // al pausar la barra recupera su nitidez; sonando, se apaga
    INM.pz=PAUSA; inmEl.classList.toggle('sonando',!PAUSA);
    inmPausa.innerHTML=PAUSA?ICO_PLAY:ICO_PAUSA; inmPausa.setAttribute('aria-label',PAUSA?'Seguir':'Pausa');
  }
  const lb=!!BUCLE; if(INM.lb!==lb){ INM.lb=lb; inmBucle.classList.toggle('on',lb); inmBucle.setAttribute('aria-pressed',lb); }
}
function armaInm(){ INM={...agrupar(parse(cancion.notas).slice(RANGO.from,RANGO.to+1)),gi:-1,barra:null,pintado:false,t:0,pz:null,lb:null,cm:-1}; }
let despT=0;
function despertar(){ inmEl.classList.add('despierta'); clearTimeout(despT); despT=setTimeout(()=>inmEl.classList.remove('despierta'),2800); }
['pointermove','pointerdown','touchstart'].forEach(ev=>inmEl.addEventListener(ev,despertar,{passive:true}));
document.addEventListener('keydown',()=>{ if(INM) despertar(); });
function abrirInmersivo(){
  armaInm();
  document.getElementById('inmTit').textContent=cancion.titulo;
  document.getElementById('inmCompas').textContent=`Compás ${p2(curMed+1)} / ${p2(MED.length)}`;
  inmEl.hidden=false; document.body.classList.add('inm'); despertar();
  try{ if(inmEl.requestFullscreen) inmEl.requestFullscreen().catch(()=>{}); }catch(e){}
  try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(l=>{WL=l;}).catch(()=>{}); }catch(e){}   // que la pantalla no se apague
}
function cerrarInmersivo(){
  if(!INM) return; INM=null;
  inmEl.hidden=true; inmEl.classList.remove('sonando','despierta'); document.body.classList.remove('inm');
  try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
  try{ if(WL){ WL.release(); WL=null; } }catch(e){}
}

// Exportar a .wav (mono, 16 bits, 44,1 kHz): el mismo sonido que "Escuchar", generado sin conexión
function aWav(buf){
  const d=buf.getChannelData(0), n=d.length, ab=new ArrayBuffer(44+n*2), v=new DataView(ab);
  const w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF'); v.setUint32(4,36+n*2,true); w(8,'WAVEfmt '); v.setUint32(16,16,true);
  v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,buf.sampleRate,true);
  v.setUint32(28,buf.sampleRate*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true);
  w(36,'data'); v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){ const x=Math.max(-1,Math.min(1,d[i])); v.setInt16(44+i*2,x<0?x*0x8000:x*0x7fff,true); }
  return new Blob([ab],{type:'audio/wav'});
}
async function exportarWav(){
  const sr=44100, t0=.05, spb=60/(cancion.tempo*VEL);
  const total=t0+parse(cancion.notas).reduce((a,n)=>a+n.beats,0)*spb+1.5;   // + cola de reverberación
  const oc=new OfflineAudioContext(1,Math.ceil(sr*total),sr);
  programar(oc,t0);
  const blob=aWav(await oc.startRendering());
  const nombre=(cancion.titulo.replace(/[\\/:*?"<>|]+/g,'').trim()||'ocarina')+' ('+Math.round(cancion.tempo*VEL)+' bpm).wav';
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=nombre;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

// Interfaz
// Repertorio: botón con la obra en estudio + panel con buscador, colecciones y lista de obras
const CATS=['Todas','Videojuegos','Anime','Rock','Originales','Técnica','Mis arreglos'], enCat=(c,k)=>k==='Todas'||(k==='Mis arreglos'?!!c.propia:c.categoria===k), NIVEL=['','fácil','media','difícil'];
let catSel='Todas';
// Obras en preparación (privada:true en canciones.js): ocultas hasta introducir el código.
// Es solo una capa de ocultación en la página: las notas siguen estando en canciones.js.
const CODIGO_HASH='1tkyeedmck8';
const hashC=s=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (4294967296*(2097151&h2)+(h1>>>0)).toString(36);};
let LIB=false; try{LIB=localStorage.getItem('luthia_acceso')===CODIGO_HASH}catch(e){}
const visible=c=>!c.privada||LIB;
const R={btn:document.getElementById('btnRepertorio'),panel:document.getElementById('panelRep'),busca:document.getElementById('rBusca'),
  fondo:document.getElementById('repFondo'),pil:document.getElementById('rPildoras'),lista:document.getElementById('rLista'),tit:document.getElementById('obraTit')};
const esc2=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const puntos=n=>'●'.repeat(n)+'○'.repeat(3-n);
// Versiones de una obra: una canción con variacionDe:"título de la obra base" cuelga de esa obra.
// En el repertorio solo sale la obra base; sus versiones aparecen como botones bajo el título (Original · Double Time...).
const V=document.getElementById('variaciones');
const baseDe=c=>c.variacionDe?(CANCIONES.find(x=>x!==c&&x.titulo===c.variacionDe)||null):null;
const baseVis=c=>{ const b=baseDe(c); return b&&visible(b)?b:null; };   // si la base está oculta (privada), la versión se muestra sola
const variantesDe=b=>CANCIONES.filter(v=>baseDe(v)===b&&visible(v));
const familia=c=>{ const b=baseDe(c)||c; return [b,...variantesDe(b)].filter(visible); };
const etiquetaVar=c=>c.variacion||(baseDe(c)?c.titulo:'Original');
const ICO_VAR='<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><circle cx="3" cy="2.5" r="1.4" fill="currentColor"/><circle cx="3" cy="9.5" r="1.4" fill="currentColor"/><circle cx="9" cy="4.5" r="1.4" fill="currentColor"/><path d="M3 3.9v4.2M9 5.9c0 2-3.5 1.6-6 2.6" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>';
const tagVar=c=>{ const n=variantesDe(c).length; return n?`<span class="f-var">${ICO_VAR}${n+1} variaciones</span>`:''; };
function pintarVariaciones(){
  const fam=familia(cancion);
  if(fam.length<2){ V.hidden=true; V.innerHTML=''; V.parentNode.classList.remove('con-var'); return; }
  const foco=V.contains(document.activeElement)?document.activeElement.dataset.i:null;   // conserva el foco del teclado al cambiar de versión
  V.innerHTML='<span class="var-et">VARIACIONES</span>'+fam.map(c=>{ const i=CANCIONES.indexOf(c);
    return `<button type="button" data-i="${i}" class="${c===cancion?'on':''}" aria-pressed="${c===cancion}">${esc2(etiquetaVar(c))}</button>`; }).join('');
  V.hidden=false; V.parentNode.classList.add('con-var');   // la ficha crece con su pie de variaciones
  if(foco!=null){ const b=V.querySelector(`[data-i="${foco}"]`); if(b) b.focus(); }
}
function pintarObra(){
  const c=cancion, o=c.origenCard||c.origen;
  R.tit.innerHTML=esc2(c.titulo)+(o?`<small>(${esc2(o)})</small>`:'');
  pintarVariaciones();
  const bb=document.getElementById('btnBorrar'); if(bb) bb.hidden=!c.propia; const bn=document.getElementById('btnNotas'); if(bn) bn.hidden=!c.propia;
}
function pintarPildoras(){
  R.pil.innerHTML=CATS.filter(k=>k==='Todas'||CANCIONES.some(c=>enCat(c,k)&&visible(c))).map(k=>`<button type="button" data-cat="${k}" class="${k===catSel?'on':''}" aria-pressed="${k===catSel}">${k}</button>`).join('');
}
function pintarLista(){
  const q=norm(R.busca.value.trim());
  const it=CANCIONES.map((c,i)=>({c,i})).filter(({c})=>visible(c)&&!baseVis(c)&&enCat(c,catSel)&&
    (!q||norm([c.titulo,c.origen,c.origenCard,c.categoria,...variantesDe(c).map(v=>[v.titulo,v.variacion,v.origen].join(' '))].join(' ')).includes(q)));
  if(catSel==='Originales'||catSel==='Técnica') it.sort((a,b)=>(a.c.dificultad||9)-(b.c.dificultad||9));   // de fácil a difícil (el orden es estable: empatadas, como en el archivo)
  const mismoOrigen=catSel!=='Todas'&&it.length>1&&it.every(({c})=>c.origen===it[0].c.origen);   // si todas comparten origen, la pestaña ya lo dice: se muestra compás y tempo
  const sub=c=>mismoOrigen?(c.compas&&c.tempo?`${c.compas}/4 · ♩ ${c.tempo}`:''):(c.origen||'');
  R.lista.innerHTML=it.length?it.map(({c,i})=>`<li><button type="button" class="fila" data-i="${i}"${(c===cancion||baseVis(cancion)===c)?' aria-current="true"':''}>`+
    `<span class="f-info"><span class="f-tit">${esc2(c.titulo)}</span>${sub(c)?`<span class="f-orig">${esc2(sub(c))}</span>`:''}${tagVar(c)}</span>`+
    `<span class="f-meta">${c.dificultad?`<span class="puntos" role="img" aria-label="Dificultad ${NIVEL[c.dificultad]||''}">${puntos(c.dificultad)}</span>`:''}`+
    `<span class="f-ton">${esc2(tonTxt(c.tonalidad))}</span></span></button></li>`).join('')
    :'<li class="vacio">No hay obras que coincidan. Prueba con otro nombre o quita el filtro.</li>';
}
function abrirRep(){
  R.panel.hidden=false; R.fondo.hidden=false; R.busca.hidden=CANCIONES.filter(c=>visible(c)&&!baseVis(c)).length<=8;   // el buscador solo aparece cuando la colección crece
  R.btn.setAttribute('aria-expanded','true'); pintarPildoras(); pintarLista();
  if(matchMedia('(hover:hover)').matches) R.busca.focus();   // en el móvil no se abre el teclado solo
}
function cerrarRep(volver){
  if(R.panel.hidden) return; R.panel.hidden=true; R.fondo.hidden=true; R.btn.setAttribute('aria-expanded','false'); if(volver) R.btn.focus();
}
function elegirCancion(i){ resetNav(); parar(); cancion=CANCIONES[i]; pintarObra(); render(); cerrarRep(true); }
R.btn.onclick=()=>R.panel.hidden?abrirRep():cerrarRep(true);
R.busca.oninput=pintarLista;
R.pil.addEventListener('click',e=>{ const b=e.target.closest('[data-cat]'); if(!b) return; catSel=b.dataset.cat; R.pil.querySelectorAll('button').forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b); }); pintarLista(); });
R.lista.addEventListener('click',e=>{ const b=e.target.closest('.fila'); if(b) elegirCancion(+b.dataset.i); });
V.addEventListener('click',e=>{   // cambiar de versión de la misma obra
  const b=e.target.closest('[data-i]'); if(!b) return;
  const c=CANCIONES[+b.dataset.i]; if(!c||c===cancion) return;
  resetNav(); parar(); cancion=c; pintarObra(); render(); cerrarRep(false);
});
R.panel.addEventListener('keydown',e=>{
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return;
  const f=[...R.lista.querySelectorAll('.fila')]; if(!f.length) return;
  const k=f.indexOf(document.activeElement), d=e.key==='ArrowDown'?1:-1;
  e.preventDefault();
  if(k<0) f[d>0?0:f.length-1].focus(); else if(k+d<0) R.busca.focus(); else f[Math.min(f.length-1,k+d)].focus();
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!R.panel.hidden) cerrarRep(true); });
document.addEventListener('click',e=>{ if(!R.panel.hidden&&!e.composedPath().some(n=>n.classList&&n.classList.contains('repertorio'))) cerrarRep(false); });
pintarObra();
// Velocidad de reproducción (0.75x / 1.0x); si está sonando, reinicia con la nueva velocidad
document.querySelectorAll('[data-vel]').forEach(b=>b.onclick=()=>{
  VEL=+b.dataset.vel;
  document.querySelectorAll('[data-vel]').forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b); });
  if(ac){ const pausado=PAUSA; tocar(INM?curMed:undefined); if(pausado) pausar(); }   // en el inmersivo sigue desde el compás actual
});
document.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>{
  modo=b.dataset.modo; document.querySelectorAll('[data-modo]').forEach(x=>{x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b);}); render();
});
document.getElementById('btnTocar').onclick=()=>PAUSA?pausar():ac?parar():tocar(undefined,{cuenta:true});
document.getElementById('btnInmersivo').onclick=()=>{ tocar(undefined,{cuenta:true}); abrirInmersivo(); };
document.getElementById('btnSalir').onclick=()=>parar();
const inmHalos=document.getElementById('inmHalos');
const pintaHalos=()=>{ inmHalos.classList.toggle('on',HALOS); inmHalos.setAttribute('aria-pressed',HALOS); };
inmHalos.onclick=()=>{
  HALOS=!HALOS; try{ localStorage.setItem('luthia_halos',HALOS?'1':'0'); }catch(e){}
  pintaHalos(); if(INM){ INM.gi=-1; INM.pintado=false; }   // redibuja las tarjetas al instante, sin animación
};
pintaHalos();
document.getElementById('inmPausa').onclick=()=>pausar();
document.getElementById('inmPrev').onclick=()=>irCompas(-1);
document.getElementById('inmSig').onclick=()=>irCompas(1);
inmBucle.onclick=()=>{   // repite el compás que suena; otra pulsación lo suelta y sigue desde ahí
  const m=curMed, pausado=PAUSA, activo=!!BUCLE;
  BUCLE=activo?null:{a:m,b:m}; bucleSel=null; bucleOn=!activo;
  btnB.classList.toggle('on',bucleOn); btnB.setAttribute('aria-pressed',bucleOn); document.body.classList.toggle('bucle',bucleOn);
  pintaAyuda(); render(); tocar(m); if(pausado) pausar();
};
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&INM) parar(); });
document.addEventListener('fullscreenchange',()=>{ if(!document.fullscreenElement&&INM) parar(); });   // salir de pantalla completa también sale del modo
const btnW=document.getElementById('btnWav'); if(btnW) btnW.onclick=exportarWav;
document.getElementById('btnEditar').onclick=e=>{
  editar=!editar; e.target.classList.toggle('on',editar); e.target.setAttribute('aria-pressed',editar);
  pintaAyuda(); document.getElementById('btnCopiar').hidden=!editar; btnR.hidden=!editar; render();
};
document.getElementById('btnCopiar').onclick=()=>navigator.clipboard.writeText(JSON.stringify(EDIT));
const btnR=document.createElement('button'); btnR.id='btnReset'; btnR.textContent='Restablecer'; btnR.hidden=true;
btnR.className=document.getElementById('btnCopiar').className;
document.getElementById('btnCopiar').after(btnR);
btnR.onclick=()=>{
  if(!confirm('¿Borrar todas las digitaciones editadas y volver a las predeterminadas?')) return;
  EDIT={}; try{localStorage.removeItem('digitaciones4');}catch(err){}
  DIG={...DEF}; render();
};
// Si editas A#4 también se edita Bb4 (y viceversa)
const ENARM={'C#':'Db','D#':'Eb','F#':'Gb','G#':'Ab','A#':'Bb'};
const gemelo=nm=>{
  const m=nm.match(/^([A-G][#b])(\d)$/); if(!m) return null;
  for(const [s,f] of Object.entries(ENARM)){ if(m[1]===s) return f+m[2]; if(m[1]===f) return s+m[2]; }
  return null;
};
document.getElementById('partitura').addEventListener('click',e=>{
  const el=e.target.closest('[data-n]'); if(!editar||!el) return;
  const nm=el.dataset.n, i=+el.dataset.i, a=[...(DIG[nm]||Array(12).fill(0))];
  a[i]=a[i]===0?.5:a[i]===.5?1:0; DIG[nm]=a; EDIT[nm]=a;
  const g=gemelo(nm); if(g){ DIG[g]=[...a]; EDIT[g]=[...a]; }
  try{localStorage.setItem('digitaciones4',JSON.stringify(EDIT));}catch(err){}
  render();
});
// Al cambiar el ancho de la ventana se recoloca la partitura para aprovechar el espacio
let tResize=0;
window.addEventListener('resize',()=>{ clearTimeout(tResize); tResize=setTimeout(()=>{
  if(Math.abs(Math.floor(document.getElementById('partitura').clientWidth)-ultimoAvail)>=24) render();
},150); });

// Acceso a las obras en preparación: 5 clics seguidos en el título "LUTHIA" abren el cuadro del código
const AC={caja:document.getElementById('acceso'),inp:document.getElementById('accesoCodigo'),msg:document.getElementById('accesoMsg'),
  ok:document.getElementById('accesoOk'),cerrar:document.getElementById('accesoCerrar'),tit:document.getElementById('accesoTit')};
function abrirAcceso(){
  AC.tit.textContent=LIB?'Obras en preparación visibles':'Acceso restringido';
  AC.inp.hidden=LIB; AC.ok.textContent=LIB?'Volver a ocultar':'Liberar'; AC.msg.textContent='';
  AC.caja.hidden=false; (LIB?AC.ok:AC.inp).focus();
}
function cerrarAcceso(){ AC.caja.hidden=true; AC.inp.value=''; }
function aplicarAcceso(){   // repinta lo que depende de qué obras son visibles
  if(!LIB&&cancion.privada){ resetNav(); parar(); cancion=CANCIONES[0]; pintarObra(); render(); }
  if(catSel!=='Todas'&&!CANCIONES.some(c=>enCat(c,catSel)&&visible(c))) catSel='Todas';
  if(!R.panel.hidden){ pintarPildoras(); pintarLista(); }
  pintarVariaciones();
}
AC.ok.onclick=()=>{
  if(LIB){ LIB=false; try{localStorage.removeItem('luthia_acceso');}catch(e){} aplicarAcceso(); cerrarAcceso(); return; }
  if(hashC(AC.inp.value.trim().toUpperCase())===CODIGO_HASH){
    LIB=true; try{localStorage.setItem('luthia_acceso',CODIGO_HASH);}catch(e){}
    aplicarAcceso(); AC.msg.textContent='Obras liberadas ✓'; AC.inp.hidden=true; setTimeout(cerrarAcceso,800);
  } else { AC.msg.textContent='Código incorrecto'; AC.inp.value=''; AC.inp.focus(); }
};
AC.inp.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); AC.ok.click(); } });
AC.cerrar.onclick=cerrarAcceso;
AC.caja.addEventListener('click',e=>{ if(e.target===AC.caja) cerrarAcceso(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!AC.caja.hidden) cerrarAcceso(); });
let nClics=0,tClics=0;
document.querySelector('.marca h1').addEventListener('click',()=>{
  nClics++; clearTimeout(tClics); tClics=setTimeout(()=>{nClics=0;},2500);
  if(nClics>=5){ nClics=0; abrirAcceso(); }
});

// Bucle A–B: con "Bucle" activo, un clic en un compás marca el inicio y otro marca el final; ese pasaje se repite mientras suena
const ayuda=document.getElementById('ayuda'), AY_EDIT=ayuda.textContent,
  AY_BUCLE='Pulsa un compás para marcar el inicio y otro para marcar el final: ese pasaje se repetirá en bucle.';
function pintaAyuda(){ ayuda.hidden=!(editar||bucleOn); ayuda.textContent=[editar?AY_EDIT:'',bucleOn?AY_BUCLE:''].filter(Boolean).join(' '); }
function resetNav(){ BUCLE=null; bucleSel=null; CUR=null; for(const k in MARCAS) delete MARCAS[k]; }
function elegirCompas(mi){
  if(bucleSel===null||BUCLE){ const habia=!!BUCLE; BUCLE=null; bucleSel=mi; render(); if(habia&&ac) parar(); return; }
  BUCLE={a:Math.min(bucleSel,mi),b:Math.max(bucleSel,mi)}; bucleSel=null; render();
  if(ac) tocar();
}
const btnB=document.getElementById('btnBucle');
btnB.onclick=()=>{
  bucleOn=!bucleOn; btnB.classList.toggle('on',bucleOn); btnB.setAttribute('aria-pressed',bucleOn);
  document.body.classList.toggle('bucle',bucleOn);
  if(!bucleOn){ const habia=!!BUCLE; BUCLE=null; bucleSel=null; if(habia&&ac) parar(); }
  pintaAyuda(); render();
};
document.getElementById('partitura').addEventListener('click',e=>{
  if(!bucleOn||(editar&&e.target.closest('[data-n]'))) return;
  const sv=e.target.closest('svg'); if(!sv) return;
  const li=[...document.querySelectorAll('#partitura svg')].indexOf(sv), r=sv.getBoundingClientRect(), x=(e.clientX-r.left)*(W/r.width);
  const m=MEDPOS.find(q=>q.li===li&&x>=q.x0&&x<=q.x1); if(m) elegirCompas(m.mi);
});

// Menú "Taller ▾": editar digitaciones, importar/exportar, enlace, imprimir. Va con position:fixed para no recortarse con la barra.
const btnMas=document.getElementById('btnMas'), menuT=document.getElementById('taller');
function cerrarMenu(volver){ if(menuT.hidden) return; menuT.hidden=true; btnMas.classList.remove('on'); btnMas.setAttribute('aria-expanded','false'); if(volver) btnMas.focus(); }
function abrirMenu(){
  menuT.hidden=false; btnMas.classList.add('on'); btnMas.setAttribute('aria-expanded','true');
  const r=btnMas.getBoundingClientRect();
  if(innerWidth<=640){ menuT.style.left='4%'; menuT.style.right='4%'; menuT.style.width='auto'; }
  else { menuT.style.width=''; menuT.style.right='auto'; menuT.style.left=Math.max(8,Math.min(r.left,innerWidth-menuT.offsetWidth-8))+'px'; }
  menuT.style.top=(r.bottom+8)+'px'; menuT.style.maxHeight=Math.max(160,innerHeight-r.bottom-20)+'px';
}
btnMas.onclick=()=>menuT.hidden?abrirMenu():cerrarMenu(true);
menuT.addEventListener('click',e=>{ if(e.target.closest('button')&&!e.target.closest('#btnEnlace')) cerrarMenu(); });
document.addEventListener('click',e=>{ if(!menuT.hidden&&!menuT.contains(e.target)&&!btnMas.contains(e.target)) cerrarMenu(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!menuT.hidden) cerrarMenu(true); });
window.addEventListener('resize',()=>cerrarMenu()); window.addEventListener('scroll',()=>cerrarMenu(),{passive:true});

// Cifrado de las notas: latino (Do Re Mi) o americano (C D E); también cambia la tonalidad de la ficha
function tonTxt(t){
  if(CIF!=='ame') return t;
  return String(t||'').replace(/\b(Do|Re|Mi|Fa|Sol|La|Si)\b/g,m=>({Do:'C',Re:'D',Mi:'E',Fa:'F',Sol:'G',La:'A',Si:'B'}[m])).replace(/Mayor/g,'Major').replace(/Menor/g,'Minor');
}
const btnC=document.getElementById('btnCifrado');
const pintaCif=()=>{ btnC.textContent=CIF==='ame'?'C · D · E':'Do · Re · Mi'; };
btnC.onclick=()=>{ CIF=CIF==='ame'?'lat':'ame'; try{localStorage.setItem('luthia_cifrado',CIF);}catch(e){} pintaCif(); render(); if(!R.panel.hidden) pintarLista(); };
pintaCif();
const btnCu=document.getElementById('btnCuenta');
const pintaBtnCuenta=()=>{ btnCu.textContent='⏱ Cuenta regresiva: '+(CUENTA?'sí':'no'); btnCu.setAttribute('aria-pressed',CUENTA); };
btnCu.onclick=()=>{ CUENTA=!CUENTA; try{ localStorage.setItem('luthia_cuenta',CUENTA?'1':'0'); }catch(e){} pintaBtnCuenta(); };
pintaBtnCuenta();

// Atajos: Espacio = reproducir / pausar · ← → = compás anterior / siguiente · Esc (ya existía) = cerrar repertorio o salir del modo inmersivo
const tecleando=t=>t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable);
const atajosLibres=e=>!(e.ctrlKey||e.metaKey||e.altKey||tecleando(e.target)||!AC.caja.hidden||!R.panel.hidden||!menuT.hidden||!CP.caja.hidden);
document.addEventListener('keydown',e=>{
  if(!atajosLibres(e)) return;
  if(e.code==='Space'){ e.preventDefault(); if(e.repeat) return; if(ac) pausar(); else tocar(undefined,{cuenta:true}); }
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ e.preventDefault(); irCompas(e.key==='ArrowRight'?1:-1); }
});
document.addEventListener('keyup',e=>{ if(e.code==='Space'&&atajosLibres(e)) e.preventDefault(); });   // evita que Espacio pulse el botón enfocado

// ---- Imprimir / PDF: al imprimir se redibuja a un ancho fijo de hoja y luego se restaura la vista ----
function impCab(){
  document.getElementById('impTit').textContent=cancion.titulo;
  document.getElementById('impSub').textContent=[cancion.origenCard||cancion.origen,tonTxt(cancion.tonalidad),cancion.tempo?'♩ = '+cancion.tempo:''].filter(Boolean).join(' · ');
}
window.addEventListener('beforeprint',()=>{ if(IMP) return; IMP=true; impCab(); render(); });
window.addEventListener('afterprint',()=>{ if(!IMP) return; IMP=false; render(); });
document.getElementById('btnImprimir').onclick=()=>window.print();

// ---- Arreglos propios: .json, enlace compartible y guardado en este navegador ----
// Formato: {"luthia":1,"titulo","origen","tonalidad","compas","anacrusa","tempo","bemoles","notas":"Do5/4 Re5/4 ...","digitaciones":{"A5":[12 valores 0|0.5|1]}}
const KEY_PROP='luthia_propias';
function limpiar(o){   // valida y normaliza un arreglo venido de fuera
  if(!o||typeof o!=='object'||typeof o.notas!=='string'||!o.notas.trim()||o.notas.length>20000) return null;
  const t=k=>o[k]==null||o[k]===''?undefined:String(o[k]).slice(0,80), n=(k,a,b,d)=>Math.min(b,Math.max(a,Math.round(+o[k])||d));
  const c={titulo:t('titulo')||'Sin título',origen:t('origen'),origenCard:t('origenCard'),tonalidad:t('tonalidad'),
    dificultad:o.dificultad?n('dificultad',1,3,1):undefined,compas:n('compas',1,12,4),tempo:n('tempo',20,300,80),
    bemoles:String(o.bemoles||'').toUpperCase().replace(/[^BEADG]/g,''),notas:o.notas};
  if(+o.anacrusa>0) c.anacrusa=Math.min(c.compas,+o.anacrusa);
  return c;
}
let PROP=[]; try{PROP=JSON.parse(localStorage.getItem(KEY_PROP)||'[]').map(limpiar).filter(Boolean)}catch(e){}
PROP.forEach(c=>{ c.propia=true; CANCIONES.push(c); });
const guardaProp=()=>{ try{localStorage.setItem(KEY_PROP,JSON.stringify(PROP.map(({propia,...r})=>r)));}catch(e){} };
function mezclaDig(d){
  if(!d||typeof d!=='object') return;
  for(const [k,v] of Object.entries(d)) if(/^[A-G][#b]?\d$/.test(k)&&Array.isArray(v)&&v.length===12&&v.every(x=>x===0||x===.5||x===1)){ DIG[k]=[...v]; EDIT[k]=[...v]; }
  try{localStorage.setItem('digitaciones4',JSON.stringify(EDIT));}catch(e){}
}
function agregarProp(raw){
  const c=limpiar(raw); if(!c) throw new Error('falta el campo "notas"');
  const v=CANCIONES.findIndex(x=>x.propia&&x.titulo===c.titulo);   // mismo título = se sustituye
  if(v>=0){ CANCIONES.splice(v,1); PROP=PROP.filter(p=>p.titulo!==c.titulo); }
  c.propia=true; CANCIONES.push(c); PROP.push(c); mezclaDig(raw.digitaciones); guardaProp(); return c;
}
function seleccionar(c){ resetNav(); parar(); cancion=c; pintarObra(); render(); }
function datosActuales(){
  const o={luthia:1}; ['titulo','origen','origenCard','dificultad','tonalidad','compas','anacrusa','tempo','bemoles','notas'].forEach(k=>{ if(cancion[k]!=null&&cancion[k]!=='') o[k]=cancion[k]; });
  if(Object.keys(EDIT).length) o.digitaciones=EDIT; return o;
}
document.getElementById('btnJsonOut').onclick=()=>{
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(datosActuales(),null,2)],{type:'application/json'}));
  a.download=(cancion.titulo.replace(/[\\/:*?"<>|]+/g,'').trim()||'arreglo')+'.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
const fileJ=document.getElementById('fileJson');
document.getElementById('btnJsonIn').onclick=()=>fileJ.click();
fileJ.onchange=async()=>{
  const f=fileJ.files[0]; fileJ.value=''; if(!f) return;
  try{
    const j=JSON.parse(await f.text()), lista=Array.isArray(j)?j:Array.isArray(j.arreglos)?j.arreglos:[j];
    const nuevos=lista.map(agregarProp); seleccionar(nuevos[0]);
  }catch(err){ alert('No se pudo importar el archivo: '+err.message); }
};
const b64e=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
document.getElementById('btnEnlace').onclick=async e=>{
  const url=location.href.split('#')[0]+'#a='+b64e(JSON.stringify(datosActuales())), b=e.currentTarget, txt=b.textContent;
  try{ await navigator.clipboard.writeText(url); b.textContent='✓ Enlace copiado'; setTimeout(()=>{b.textContent=txt;cerrarMenu();},1200); }
  catch(err){ prompt('Copia este enlace:',url); }
};
document.getElementById('btnBorrar').onclick=()=>{
  if(!cancion.propia||!confirm('¿Eliminar "'+cancion.titulo+'" de tus arreglos?')) return;
  const c=cancion; PROP=PROP.filter(p=>p!==c); CANCIONES.splice(CANCIONES.indexOf(c),1); guardaProp(); seleccionar(CANCIONES[0]);
};
// ---- Componer: crea o edita un arreglo propio desde un lienzo en blanco ----
const CP={caja:document.getElementById('componer'),h2:document.getElementById('compTit'),tit:document.getElementById('compTitulo'),comp:document.getElementById('compCompas'),
  tempo:document.getElementById('compTempo'),arm:document.getElementById('compArm'),notas:document.getElementById('compNotas'),msg:document.getElementById('compMsg'),
  ok:document.getElementById('compOk'),cancelar:document.getElementById('compCancelar')};
let cpViejo=null;
function abrirComponer(c){
  cerrarRep(false); cerrarMenu(); cpViejo=c||null;
  CP.h2.textContent=c?'Editar notas':'Componer una obra'; CP.ok.textContent=c?'Guardar':'Crear'; CP.msg.textContent='';
  CP.tit.value=c?c.titulo:''; CP.comp.value=c?c.compas:4; CP.tempo.value=c?c.tempo:90; CP.notas.value=c?c.notas:'';
  const a=c?(c.bemoles||''):''; if(![...CP.arm.options].some(o=>o.value===a)) CP.arm.add(new Option(a,a)); CP.arm.value=a;
  CP.caja.hidden=false; CP.tit.focus();
}
CP.ok.onclick=()=>{
  const t=CP.tit.value.trim(), compas=+CP.comp.value;
  if(!t){ CP.msg.textContent='Ponle un título a la obra.'; CP.tit.focus(); return; }
  const otra=CANCIONES.find(x=>x!==cpViejo&&x.titulo===t);
  if(otra){ CP.msg.textContent=otra.propia?'Ya tienes un arreglo con ese título.':'Ya existe una obra con ese título.'; CP.tit.focus(); return; }
  if(cpViejo&&cpViejo.titulo!==t){ PROP=PROP.filter(p=>p!==cpViejo); CANCIONES.splice(CANCIONES.indexOf(cpViejo),1); }
  const nuevo=!cpViejo, notas=CP.notas.value.trim()||Array(compas).fill('R/4').join(' ');
  const c=agregarProp({...(cpViejo||{}),titulo:t,compas,tempo:CP.tempo.value,bemoles:CP.arm.value,notas});
  CP.caja.hidden=true; seleccionar(c);
  if(nuevo&&!editar) document.getElementById('btnEditar').click();   // lienzo en blanco: directo al modo de edición
};
CP.cancelar.onclick=()=>{ CP.caja.hidden=true; };
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!CP.caja.hidden) CP.caja.hidden=true; });
document.getElementById('btnComponer').onclick=()=>abrirComponer();
document.getElementById('btnNotas').onclick=()=>abrirComponer(cancion);
// Abrir un enlace compartido: #a=... se importa y se limpia de la barra de direcciones
if(/^#a=/.test(location.hash)){
  try{ seleccionar(agregarProp(JSON.parse(b64d(location.hash.slice(3))))); }catch(err){ console.warn('Enlace de arreglo no válido',err); }
  try{ history.replaceState(null,'',location.href.split('#')[0]); }catch(e){}
}
// ---- API para el modo escucha ----
// escucha.js (detector de notas del micrófono) se apoya en esto. Nada de aquí cambia lo que ya se ve o se oye.
//   LUTHIA.notasEsperadas()  -> [{k,rest,midi,name,disp,ataque,compas,ini,dur,resp}] con ini/dur en segundos desde la 1.ª nota, a la velocidad actual
//   LUTHIA.sesion            -> {ctx,tIni,from,to,spb,nc,mudo,loop} mientras suena (tIni = instante del reloj de audio en que empieza la obra), o null
//   LUTHIA.alNota            -> función opcional (k,{ctx,t,dur}) que se llama cada vez que el reloj pasa a una nota nueva
//   LUTHIA.marcar(k,estado)  -> tiñe la nota k: 'ok' | 'cerca' | 'mal' (o null para quitar). Sobrevive a los redibujados
//   LUTHIA.empezar(opc)      -> tocar(undefined,opc), p. ej. {mudo:true,cuenta:true}: el reloj y la cuenta sin sonido de ocarina
window.LUTHIA={
  get cancion(){ return cancion; }, get velocidad(){ return VEL; }, get sesion(){ return SES; }, alNota:null,
  notasEsperadas(){
    const spb=60/(cancion.tempo*VEL); let b=0;
    return parse(cancion.notas).map((n,k,a)=>{
      const cont=k>0&&a[k-1].tie&&!n.rest&&a[k-1].midi===n.midi;   // continuación de ligadura: no hay ataque nuevo que detectar
      const o={k,rest:!!n.rest,midi:n.midi,name:n.name,disp:n.disp,ataque:!n.rest&&!cont,compas:MED.findIndex(m=>k>=m.i0&&k<=m.i1),ini:b*spb,dur:n.beats*spb,resp:!!n.resp};
      b+=n.beats; return o;
    });
  },
  marcar(k,estado){
    if(estado) MARCAS[k]=estado; else delete MARCAS[k];
    const el=document.querySelector(`#partitura .nt[data-k="${k}"]`);
    if(el){ el.classList.remove('ok','cerca','mal'); if(estado) el.classList.add(estado); }
  },
  limpiarMarcas(){ for(const k in MARCAS) delete MARCAS[k]; document.querySelectorAll('#partitura .nt.ok,#partitura .nt.cerca,#partitura .nt.mal').forEach(e=>e.classList.remove('ok','cerca','mal')); },
  empezar(opc){ tocar(undefined,opc); }
};
render();
