// LUTHIA · menú lateral de herramientas
// Agrupa las funciones menos frecuentes (hoy: Afinador y Cuenta regresiva). Los botones se MUEVEN aquí, no se copian, así que conservan sus
// controladores. En Android no se construye: allí siguen en la barra de práctica y en Taller. Para añadir otra herramienta, agrega su id a ITEMS.
(()=>{
  if(document.documentElement.classList.contains('android')) return;
  const $=id=>document.getElementById(id), tab=$('latTab'), fondo=$('latFondo'), cajon=$('lateral'), lista=$('latItems');
  if(!tab||!cajon) return;
  const ITEMS=[
    ['btnAfinador','Mide cuánto se desvía cada nota de tu ocarina y ajusta el La de referencia.',true],   // [id, descripción, cerrar el menú al pulsarlo]
    ['btnCuenta','Un compás de clics antes de empezar a escuchar. No afecta al video.',false]
  ];
  for(const [id,txt,cierra] of ITEMS){
    const b=$(id); if(!b) continue;
    const fila=document.createElement('div'), p=document.createElement('p');
    fila.className='lat-fila'; p.textContent=txt; b.classList.add('lat-item'); if(cierra) b.dataset.cierraMenu='1';
    fila.append(b,p); lista.appendChild(fila);
  }
  const abierto=()=>cajon.classList.contains('abierto');
  function abrir(){
    cajon.removeAttribute('inert'); cajon.classList.add('abierto'); fondo.hidden=false; tab.setAttribute('aria-expanded','true'); $('latCerrar').focus();
  }
  function cerrar(foco){
    cajon.setAttribute('inert',''); cajon.classList.remove('abierto'); fondo.hidden=true; tab.setAttribute('aria-expanded','false'); if(foco) tab.focus();
  }
  tab.onclick=()=>abrir(); fondo.onclick=()=>cerrar(true); $('latCerrar').onclick=()=>cerrar(true);
  lista.addEventListener('click',e=>{ const b=e.target.closest('button'); if(b&&b.dataset.cierraMenu) cerrar(false); });   // corre después del propio botón
  document.addEventListener('keydown',e=>{   // en captura: con el menú abierto, Esc solo lo cierra a él y no a otros paneles
    if(!abierto()) return;
    if(e.key==='Escape'){ e.stopImmediatePropagation(); e.preventDefault(); cerrar(true); }
    else if(e.key==='Tab'){   // el foco se queda dentro del menú
      const f=[...cajon.querySelectorAll('button')].filter(x=>!x.hidden&&x.offsetParent!==null); if(!f.length) return;
      const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); }
    }
  },true);
})();
