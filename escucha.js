// LUTHIA · el micrófono: afinador y dictado de notas al componer.
// Núcleo: detector de tono YIN + acceso al micrófono + transcriptor (muestras -> texto de notas).
// Interfaz: panel «Afinador» (botón 🎤) y botón «Dictar con la ocarina» en el compositor.
// El micrófono solo funciona en https:// o en localhost.
const Escucha=(()=>{
  const FMIN=330, FMAX=1800, UMBRAL=.15, NIVEL_MIN=.012;   // rango útil de una ocarina de 12 agujeros (A4–F6) con margen
  let REF=440; try{ const v=+localStorage.getItem('luthia_ref'); if(v>=400&&v<=480) REF=v; }catch(e){}   // frecuencia del La4 con la que se mide
  const aMidi=(f,ref)=>69+12*Math.log2(f/(ref||REF));
  // YIN (de Cheveigné y Kawahara, 2002) sobre un bloque de muestras. Devuelve {f, claridad} o null si no hay un tono claro.
  function yin(x,sr){
    const W=x.length>>1, tMin=Math.max(2,Math.floor(sr/FMAX)), tMax=Math.min(W-2,Math.ceil(sr/FMIN));
    const c=new Float32Array(tMax+2); c[0]=1; let acc=0;
    for(let t=1;t<=tMax+1;t++){
      let s=0; for(let i=0;i<W;i++){ const v=x[i]-x[i+t]; s+=v*v; }
      acc+=s; c[t]=acc?s*t/acc:1;                          // diferencia normalizada por la media acumulada
    }
    let t=tMin;
    for(;t<=tMax;t++) if(c[t]<UMBRAL){ while(t+1<=tMax&&c[t+1]<c[t]) t++; break; }
    if(t>tMax) return null;
    const a=c[t-1], b=c[t], d=c[t+1], den=a-2*b+d, tt=den?t+(a-d)/(2*den):t;   // interpolación parabólica: afinación por debajo de la muestra
    return {f:sr/tt, claridad:Math.max(0,1-b)};
  }
  let S=null;
  async function abrir(){
    if(S) return S;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) throw new Error('El micrófono necesita https:// o localhost, y un navegador que lo permita.');
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});   // sin "mejoras": deforman el tono
    const ctx=new AudioContext(), an=ctx.createAnalyser(); an.fftSize=2048; an.smoothingTimeConstant=0;
    ctx.createMediaStreamSource(stream).connect(an);      // no se conecta a la salida: así no hay realimentación
    if(ctx.state==='suspended') ctx.resume();
    return S={stream,ctx,an,buf:new Float32Array(an.fftSize)};
  }
  function cerrar(){ if(!S) return; S.stream.getTracks().forEach(t=>t.stop()); S.ctx.close(); S=null; }
  // Lectura puntual: {silencio:true,nivel} o {f,midi,nota,cents,claridad,nivel}; null si hay sonido pero sin tono claro
  function leer(){
    if(!S) return null;
    S.an.getFloatTimeDomainData(S.buf);
    let e=0; for(let i=0;i<S.buf.length;i++) e+=S.buf[i]*S.buf[i];
    const nivel=Math.sqrt(e/S.buf.length); if(nivel<NIVEL_MIN) return {silencio:true,nivel};
    const r=yin(S.buf,S.ctx.sampleRate); if(!r) return null;
    const midi=aMidi(r.f), nota=Math.round(midi);
    return {f:r.f,midi,nota,cents:(midi-nota)*100,claridad:r.claridad,nivel};
  }

  // ---- Transcriptor: muestras del micrófono -> texto de notas de LUTHIA ----
  // M: [{t, midi|null, nivel}] con t en segundos desde el primer tiempo del compás 1 (midi con decimales, o null si no había tono).
  // o: {tempo (negras/min), compas (tiempos), grid (1 negra · .5 corchea · .25 semicorchea), armadura ('', 'B', 'BE', 'BEA'), latencia (s, por defecto .08)}
  const DURS=[[4,'1'],[3,'2.'],[2,'2'],[1.5,'4.'],[1,'4'],[.75,'8.'],[.5,'8'],[.375,'16.'],[.25,'16']];
  const LAT_NOM={0:'Do',2:'Re',4:'Mi',5:'Fa',7:'Sol',9:'La',11:'Si'}, BEMOL={1:['Re',2],3:['Mi',4],6:['Sol',7],8:['La',9],10:['Si',11]}, SOST={1:'Do',3:'Re',6:'Fa',8:'Sol',10:'La'};
  const LETRA={Do:'C',Re:'D',Mi:'E',Fa:'F',Sol:'G',La:'A',Si:'B'};
  // Escritura de una nota: con armadura se usan bemoles (y las notas "naturales" de una letra alterada llevan n); sin armadura, sostenidos.
  function escribe(midi,KEY){
    const pc=((midi%12)+12)%12, oc=Math.floor(midi/12)-1;
    if(LAT_NOM[pc]){ const L=LAT_NOM[pc]; return L+(KEY.includes(LETRA[L])?'n':'')+oc; }
    if(!KEY) return SOST[pc]+'#'+oc;
    const L=BEMOL[pc][0]; return L+(KEY.includes(LETRA[L])?'':'b')+oc;
  }
  const mediana=a=>{ const s=[...a].sort((x,y)=>x-y), h=s.length>>1; return s.length%2?s[h]:(s[h-1]+s[h])/2; };
  function transcribir(M,o){
    const spb=60/o.tempo, g=o.grid||.5, lat=o.latencia==null?.08:o.latencia, C=o.compas||4, KEY=o.armadura||'', LO=69, HI=89, avisos=[];
    const vacio=()=>({texto:'',notas:0,compases:0,avisos:avisos.length?avisos:['No se oyó ninguna nota. Acércate al micrófono y vuelve a intentarlo.']});
    if(M.length<4) return vacio();
    const dt=(M[M.length-1].t-M[0].t)/(M.length-1);
    // 1. Etiqueta de cada muestra y filtro de moda (ventana de 5): quita saltos sueltos y huecos de una muestra
    const src=M.map(s=>s.midi==null?null:Math.round(s.midi));
    const lab=src.map((x,i)=>{
      const c=new Map(); for(let j=Math.max(0,i-2);j<=Math.min(src.length-1,i+2);j++) c.set(src[j],(c.get(src[j])||0)+1);
      let best=x,bn=c.get(x); for(const [k,n] of c) if(n>bn){ best=k; bn=n; } return best; });
    // 2. Tramos de la misma etiqueta (null = silencio)
    let runs=[]; lab.forEach((l,i)=>{ const r=runs[runs.length-1]; if(r&&r.l===l) r.i1=i; else runs.push({l,i0:i,i1:i}); });
    // 3. Notas repetidas: una caída marcada del volumen en mitad de un tramo lo parte en dos
    const sub=[];
    for(const r of runs){
      if(r.l==null||r.i1-r.i0<5){ sub.push(r); continue; }
      const lv=[]; for(let i=r.i0;i<=r.i1;i++) lv.push(M[i].nivel); const med=mediana(lv); let a=r.i0, i=r.i0;
      while(i<=r.i1){
        if(M[i].nivel<.35*med){ let j=i; while(j+1<=r.i1&&M[j+1].nivel<.35*med) j++;
          if(j-i>=1&&i-a>=2&&r.i1-j>=2){ sub.push({l:r.l,i0:a,i1:i-1},{l:null,i0:i,i1:j}); a=j+1; } i=j+1; } else i++;
      }
      sub.push({l:r.l,i0:a,i1:r.i1});
    }
    runs=sub;
    // 4. Tramos con tono de menos de 3 muestras (~75 ms): son el paso entre dos digitaciones, no una nota
    runs.forEach(r=>{ if(r.l!=null&&r.i1-r.i0<2) r.l=null; });
    // 5. Une silencios contiguos y una misma nota interrumpida por un hueco de una sola muestra
    for(let ch=true;ch;){ ch=false;
      for(let i=0;i<runs.length-1;i++){
        const a=runs[i], b=runs[i+1];
        if(a.l==null&&b.l==null){ a.i1=b.i1; runs.splice(i+1,1); ch=true; break; }
        const c=runs[i+2];
        if(a.l!=null&&b.l==null&&c&&c.l===a.l&&b.i1-b.i0<1){ a.i1=c.i1; runs.splice(i+1,2); ch=true; break; }
      }
    }
    // 6. Notas con su inicio y fin en segundos; si la ocarina se sale de su rango por una octava, se pliega
    let plegadas=0;
    let notas=runs.filter(r=>r.l!=null).map(r=>{ let m=r.l; while(m<LO){ m+=12; plegadas++; } while(m>HI){ m-=12; plegadas++; } return {midi:m,t0:M[r.i0].t,t1:M[r.i1].t+dt}; });
    if(plegadas) avisos.push(`${plegadas>1?'Se subieron/bajaron':'Se subió/bajó'} de octava ${plegadas} lectura${plegadas>1?'s':''} fuera del rango de la ocarina.`);
    if(!notas.length) return vacio();
    // 7. Cuantización a la rejilla del metrónomo (restando la latencia del micrófono)
    const q=x=>Math.round((x-lat)/spb/g)*g;
    notas.forEach((n,i)=>{ const sig=notas[i+1]; n.qs=Math.max(0,q(n.t0)); n.fin=(sig&&sig.t0-n.t1<Math.max(.12,.25*g*spb))?sig.t0:n.t1; });   // ligado: el fin llega hasta la nota siguiente
    for(let i=0;i<notas.length-1;){ if(notas[i+1].qs<=notas[i].qs){ const a=notas[i], b=notas[i+1]; notas.splice((a.t1-a.t0>=b.t1-b.t0)?i+1:i,1); } else i++; }   // dos notas en el mismo punto: gana la más larga
    notas.forEach((n,i)=>{ const sig=notas[i+1]; n.qe=Math.max(n.qs+g,q(n.fin)); if(sig) n.qe=Math.min(n.qe,sig.qs); });
    // 8. Eventos (notas y silencios) y relleno del último compás
    const ev=[]; let pos=0;
    for(const n of notas){ if(n.qs>pos) ev.push({r:true,s:pos,l:n.qs-pos}); ev.push({midi:n.midi,s:n.qs,l:n.qe-n.qs}); pos=n.qe; }
    const falta=(C-(pos%C))%C; if(falta>1e-6) ev.push({r:true,s:pos,l:falta});
    // 9. Texto: se parte en los compases (con ligaduras) y cada trozo en duraciones escribibles
    const toks=[];
    for(const e of ev){
      let s=e.s, L=e.l; const piezas=[];
      while(L>1e-6){ const p=Math.min(L,C-(s%C)); piezas.push(...trozos(p)); s+=p; L-=p; }
      piezas.forEach((d,i)=>toks.push(e.r?'R/'+d:escribe(e.midi,KEY)+'/'+d+(i<piezas.length-1?'~':'')));
    }
    return {texto:toks.join(' '),notas:notas.length,compases:Math.round((pos+falta)/C),avisos};
  }
  function trozos(L){ const r=[]; let x=L; for(const [b,d] of DURS) while(x>=b-1e-6){ r.push(d); x-=b; } return r; }

  const api={yin,aMidi,abrir,cerrar,leer,transcribir,escribe,mediana,
    get activo(){return !!S;}, get contexto(){return S?S.ctx:null;},
    get ref(){return REF;}, set ref(v){ REF=Math.max(400,Math.min(480,Math.round(v*10)/10)); try{ localStorage.setItem('luthia_ref',REF); }catch(e){} }};
  return api;
})();

// ---- Interfaz ----
if(typeof document!=='undefined'){
  const $=id=>document.getElementById(id);
  const LETRAS=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const nombre=m=>{ const l=LETRAS[((m%12)+12)%12], b=l[0]; return (CIF==='ame'?b:NOM[b])+(l[1]?'♯':'')+(Math.floor(m/12)-1); };
  const errMic=e=>e&&e.name==='NotAllowedError'?'Permiso denegado. Actívalo en el candado de la barra de direcciones y vuelve a pulsar.'
    :e&&e.name==='NotFoundError'?'No se encontró ningún micrófono.':(e&&e.message)||'No se pudo abrir el micrófono.';

  // ===== Afinador =====
  if($('afinador')){(()=>{
    const btn=$('btnAfinador'), pan=$('afinador'), nota=$('afNota'), hz=$('afHz'), aguja=$('afAguja'), cents=$('afCents'), med=$('afMedidor'), refEl=$('afRef'), perfil=$('afPerfil'), resumen=$('afResumen');
    const M0=69, M1=89;   // A4–F6
    let on=false, pidiendo=false, tick=0, hist=[], sm=null, visto=0, ultima=null, estable=0; const prf=new Map();   // prf: nota -> ln(frecuencia medida)
    // Escala del medidor y celdas del perfil
    [-50,-25,0,25,50].forEach(c=>{ const t=document.createElement('span'); t.className='afin-tic'; t.style.left=(50+c)+'%'; t.textContent=c>0?'+'+c:c<0?'−'+(-c):'0'; $('afEscala').appendChild(t); });
    for(let m=M0;m<=M1;m++){ const d=document.createElement('div'); d.className='afp'+(LETRAS[m%12].length>1?' neg':''); d.dataset.m=m; d.innerHTML='<i></i><b></b><span></span>'; perfil.appendChild(d); }
    const rotula=()=>perfil.querySelectorAll('.afp').forEach(d=>{ d.querySelector('b').textContent=nombre(+d.dataset.m); });
    const centsDe=(m,lf)=>1200*(lf-Math.log(Escucha.ref*2**((m-69)/12)))/Math.LN2;
    const clase=c=>Math.abs(c)<=8?'ok':Math.abs(c)<=25?'cerca':'mal';
    const pintaCelda=m=>{
      const d=perfil.querySelector(`.afp[data-m="${m}"]`), lf=prf.get(m); if(!d) return;
      if(lf==null){ d.className=d.className.replace(/ (ok|cerca|mal)\b/g,''); d.querySelector('i').style.height='0'; d.querySelector('span').textContent=''; return; }
      const c=centsDe(m,lf), h=Math.min(40,Math.abs(c)/50*40), i=d.querySelector('i');
      i.style.height=Math.max(2,h)+'px'; i.style.top=(c>=0?40-Math.max(2,h):40)+'px';
      d.className=d.className.replace(/ (ok|cerca|mal)\b/g,'')+' '+clase(c); d.querySelector('span').textContent=(c>=0?'+':'−')+Math.abs(Math.round(c));
    };
    const pintaPerfil=()=>{
      rotula(); for(let m=M0;m<=M1;m++) pintaCelda(m);
      const v=[...prf].map(([m,lf])=>({m,c:centsDe(m,lf)}));
      if(!v.length){ resumen.textContent='Toca las notas de tu ocarina una a una: aquí quedará cuánto se desvía cada una.'; return; }
      const media=v.reduce((a,x)=>a+x.c,0)/v.length, peor=v.reduce((a,x)=>Math.abs(x.c)>Math.abs(a.c)?x:a);
      resumen.textContent=`${v.length} de ${M1-M0+1} notas · desviación media ${media>=0?'+':'−'}${Math.abs(Math.round(media))} ¢ · la más lejos: ${nombre(peor.m)} (${peor.c>=0?'+':'−'}${Math.abs(Math.round(peor.c))} ¢)`;
    };
    const pintaRef=()=>{ refEl.textContent=Escucha.ref%1?Escucha.ref.toFixed(1):Escucha.ref; };
    const cambiaRef=v=>{ Escucha.ref=v; hist=[]; sm=null; pintaRef(); pintaPerfil(); };
    $('afMenos').onclick=()=>cambiaRef(Escucha.ref-1); $('afMas').onclick=()=>cambiaRef(Escucha.ref+1);
    $('afFijar').onclick=()=>{ if(sm) cambiaRef(Escucha.ref*2**(sm.c/1200)); };   // la nota que suena pasa a marcar 0 cents
    $('afBorrar').onclick=()=>{ prf.clear(); pintaPerfil(); };
    // Perfil plegable: con el panel fijo en pantalla mientras tocas, lo normal es verlo compacto
    const pb=$('afPerfilBtn');
    const verPerfil=v=>{ pan.classList.toggle('con-perfil',v); pb.setAttribute('aria-expanded',v); pb.textContent=v?'Perfil ▴':'Perfil ▾'; try{ localStorage.setItem('luthia_afin_perfil',v?'1':'0'); }catch(e){} };
    pb.onclick=()=>verPerfil(!pan.classList.contains('con-perfil'));
    { let v=false; try{ v=localStorage.getItem('luthia_afin_perfil')==='1'; }catch(e){} verPerfil(v); }
    // El panel queda fijo arriba al desplazar la página: se mide su alto para que el seguimiento de la partitura centre la línea en el espacio libre
    const raiz=document.documentElement, medir=()=>raiz.style.setProperty('--afin-alto',(pan.offsetHeight+16)+'px');
    const ro=typeof ResizeObserver==='function'?new ResizeObserver(medir):null;
    const apaga=()=>{ nota.textContent='—'; hz.textContent=''; cents.textContent=''; aguja.style.opacity=0; med.className='afin-medidor'; };
    function paso(){
      const r=Escucha.leer(), ahora=performance.now();
      if(r&&!r.silencio&&r.claridad>.7){
        if(hist.length&&Math.abs(Math.log2(r.f/hist[hist.length-1]))>.03) hist=[];    // cambio de nota: no mezclar
        hist.push(r.f); if(hist.length>5) hist.shift();
        const f=Escucha.mediana(hist), midi=Escucha.aMidi(f), n=Math.round(midi), c=(midi-n)*100;
        sm=(sm&&sm.n===n)?{n,c:sm.c*.6+c*.4}:{n,c}; visto=ahora;
        nota.textContent=nombre(n); hz.textContent=f.toFixed(1)+' Hz'; aguja.style.opacity=1; aguja.style.left=(50+Math.max(-50,Math.min(50,sm.c)))+'%';
        cents.textContent=(sm.c>=0?'+':'−')+Math.abs(sm.c).toFixed(0)+' ¢'+(Math.abs(sm.c)<=8?' · afinada':sm.c>0?' · alta':' · baja'); med.className='afin-medidor '+clase(sm.c);
        if(n===ultima) estable++; else { ultima=n; estable=1; }
        if(estable>=8&&n>=M0&&n<=M1){ const lf=Math.log(f), p=prf.get(n); prf.set(n,p==null?lf:p*.7+lf*.3); pintaCelda(n); if(estable===8||estable%20===0) pintaPerfil(); }
      } else if(ahora-visto>700){ apaga(); hist=[]; sm=null; ultima=null; estable=0; }
    }
    async function abrir(){
      if(on||pidiendo) return; pidiendo=true; pan.hidden=false; apaga(); nota.textContent='…'; hz.textContent='Esperando permiso del micrófono';
      try{ await Escucha.abrir(); } catch(e){ pidiendo=false; hz.textContent=errMic(e); nota.textContent='—'; return; }
      pidiendo=false; on=true; raiz.classList.add('afin-fija'); medir(); if(ro) ro.observe(pan); btn.classList.add('on'); btn.setAttribute('aria-pressed','true'); pan.classList.add('vivo'); apaga(); pintaRef(); pintaPerfil(); tick=setInterval(paso,30);
    }
    function cerrar(){ clearInterval(tick); on=false; raiz.classList.remove('afin-fija'); if(ro) ro.disconnect(); Escucha.cerrar(); pan.hidden=true; pan.classList.remove('vivo'); btn.classList.remove('on'); btn.setAttribute('aria-pressed','false'); hist=[]; sm=null; }
    btn.onclick=()=>{ if(on||!pan.hidden) cerrar(); else abrir(); };
    $('afCerrar').onclick=cerrar;
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!pan.hidden&&$('componer').hidden) cerrar(); });
    $('btnCifrado').addEventListener('click',()=>{ if(!pan.hidden) pintaPerfil(); });
  })();}

  // ===== Dictado en el compositor =====
  if($('compDictar')){(()=>{
    const bt=$('compDictar'), sel=$('compGrid'), met=$('compMet'), est=$('compDictEst'), tempoEl=$('compTempo'), compasEl=$('compCompas'), armEl=$('compArm'), ta=$('compNotas'), msg=$('compMsg'), ok=$('compOk'), caja=$('componer');
    let fase=0, tick=0, M=[], par=null;   // fase: 0 libre · 1 pidiendo permiso · 2 grabando
    const reposo=()=>{ clearInterval(tick); fase=0; Escucha.cerrar(); bt.textContent='🎤 Dictar con la ocarina'; bt.classList.remove('on'); ok.disabled=false; };
    function terminar(){
      const p=par; reposo(); est.textContent='';
      const r=Escucha.transcribir(M,p);
      if(!r.notas){ msg.textContent=r.avisos[0]; return; }
      ta.focus(); ta.setSelectionRange(ta.value.length,ta.value.length);
      const txt=(ta.value.trim()&&!/\s$/.test(ta.value)?' ':'')+r.texto;
      if(!document.execCommand||!document.execCommand('insertText',false,txt)) ta.value+=txt;   // execCommand conserva el deshacer del cuadro
      msg.textContent=`Dictadas ${r.notas} notas en ${r.compases>1?r.compases+' compases':'1 compás'}`+(ta.value.trim()!==r.texto?' y añadidas al final':'')+'. Revísalas y corrige lo que haga falta.'+(r.avisos.length?' '+r.avisos.join(' '):'');
    }
    async function iniciar(){
      const tempo=+tempoEl.value; if(!(tempo>=20&&tempo<=300)){ msg.textContent='Pon un tempo entre 20 y 300 para poder dictar.'; return; }
      fase=1; msg.textContent='Esperando permiso del micrófono…';
      try{ await Escucha.abrir(); } catch(e){ fase=0; msg.textContent=errMic(e); return; }
      if(caja.hidden){ Escucha.cerrar(); fase=0; return; }
      msg.textContent=''; fase=2; M=[]; ok.disabled=true; bt.textContent='■ Terminar'; bt.classList.add('on');
      const ctx=Escucha.contexto, spb=60/tempo, nc=+compasEl.value||4, tC=ctx.currentTime+.15, t0=tC+nc*spb, VENT=[]; let sigClic=t0;
      par={tempo,compas:nc,grid:+sel.value,armadura:armEl.value};
      if(typeof clic==='function') for(let k=0;k<nc;k++) clic(ctx,tC+k*spb,k===0);   // cuenta regresiva (clic() viene de app.js)
      tick=setInterval(()=>{
        const now=ctx.currentTime, t=now-t0;
        if(t<0){ est.textContent='Cuenta… '+(nc-Math.min(nc-1,Math.floor((now-tC)/spb))); return; }
        if(met.checked&&typeof clic==='function') while(sigClic<now+.25){ clic(ctx,sigClic,Math.round((sigClic-t0)/spb)%nc===0); VENT.push([sigClic-.01,sigClic+.1]); sigClic+=spb; if(VENT.length>6) VENT.shift(); }
        const r=Escucha.leer(), tono=r&&!r.silencio&&r.claridad>.7;
        est.textContent=`● Compás ${Math.floor(t/(spb*nc))+1} · tiempo ${Math.floor(t/spb)%nc+1} · `+(tono?'oyes '+nombre(r.nota):'silencio');
        if(!(met.checked&&VENT.some(w=>now>=w[0]&&now<=w[1])))    // el clic del metrónomo no se graba
          M.push(tono?{t,midi:r.midi,nivel:r.nivel}:{t,midi:null,nivel:r?r.nivel:0});
        if(t>180) terminar();
      },25);
    }
    bt.onclick=()=>{ if(fase===2) terminar(); else if(fase===0) iniciar(); };
    new MutationObserver(()=>{ if(caja.hidden&&fase){ reposo(); est.textContent=''; } }).observe(caja,{attributes:true,attributeFilter:['hidden']});   // cerrar el diálogo cancela el dictado
  })();}
}
if(typeof module!=='undefined') module.exports=Escucha;
