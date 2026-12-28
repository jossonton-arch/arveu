// Añadir rutas de fotografías adicionales en orden de giro, sin duplicar la portada.
const tomas={12:["turbo-energy.webp","turbo-energy-pista.webp"],0:["foto8.webp","foto3.webp","foto9.webp"],2:["foto10.webp","foto11.webp","foto7.webp"],7:["foto6.webp","foto12.webp"],1:["afnan-9pm-caja.webp","afnan-9pm-mano.webp"],9:["foto4.webp","foto0.webp"],10:["hawas-mar.webp","hawas-caja.webp"],11:["mandarin-100.webp","mandarin-sol.webp","mandarin-60.webp"]};
let seguirGiro=()=>{};
function montarVisor(p){
  const root=$("detalle");
  const foto=fotos[p.id];
  const serie=foto?[foto,...(tomas[p.id]||[])]:[];
  const unica=serie.length===1;
  root.innerHTML=imagen(p,true);
  root.onpointerdown=root.onpointermove=root.onpointerup=root.onpointercancel=root.onlostpointercapture=root.onkeydown=null;
  seguirGiro=()=>{};
  root.style.setProperty("--giro","0deg");
  root.classList.toggle("unica",unica);
  if(unica) return;
  root.insertAdjacentHTML("beforeend",`<div class="mandos"><div>
    <button id="menos" aria-label="Vista anterior">←</button>
    <button id="rotar">${foto?"Foto inicial":"Girar modelo"}</button>
    <button id="mas" aria-label="Vista siguiente">→</button>
    </div><output id="grados" aria-live="off"></output></div>`);
  const img=root.querySelector("img");
  let valor=0,anterior=0,inicio=null;
  // Preparar solo las fotos de la ficha abierta.
  for(const src of serie.slice(1)){
    const precarga=new Image();
    precarga.src=src;
  }
  img?.addEventListener("load",()=>{
    if(!reducido.matches)img.animate([{opacity:.65},{opacity:1}],{duration:230,easing:"ease-out"});
  });
  const paso=foto?1/serie.length:1/12;
  function pintar(v){
    valor=v;
    if(foto){
      const n=((Math.round(v*serie.length)%serie.length)+serie.length)%serie.length;
      if(img.getAttribute("src")!==serie[n])img.src=serie[n];
      $("grados").textContent="Foto "+(n+1)+" de "+serie.length+(p.id===11&&[1,3].includes(n)?(n===1?" · 100 ml":" · 60 ml"):"");
    }else{
      root.style.setProperty("--giro",v*360+"deg");
      $("grados").textContent="Modelo aproximado · "+((Math.round(v*360)%360+360)%360)+"°";
    }
  }
  $("menos").onclick=()=>pintar(valor-paso);
  $("mas").onclick=()=>pintar(valor+paso);
  $("rotar").onclick=()=>pintar(foto?0:valor+paso);
  root.onpointerdown=e=>{
    if(e.target.closest(".mandos")||!e.isPrimary||e.button!==0)return;
    inicio={x:e.clientX,v:valor};
    root.setPointerCapture(e.pointerId);
  };
  root.onpointermove=e=>{
    if(inicio&&e.isPrimary)pintar(inicio.v-(e.clientX-inicio.x)/Math.min(490,root.clientWidth));
  };
  root.onpointerup=root.onpointercancel=root.onlostpointercapture=()=>{inicio=null};
  root.onkeydown=e=>{
    if(["ArrowLeft","ArrowRight"].includes(e.key)){
      e.preventDefault();pintar(valor+(e.key==="ArrowRight"?paso:-paso));
    }
  };
  seguirGiro=tarjeta=>{
    if(tarjeta===anterior)return;
    const salto=tarjeta-anterior;
    anterior=tarjeta;
    inicio=null;
    // Mantener la selección manual hasta el próximo cambio de tarjeta.
    if(foto) pintar((Math.round(valor*serie.length)+salto)/serie.length);
    else if(!reducido.matches)pintar(valor+salto*paso);
  };
  pintar(0);
}
function activarMiniaturas(){
  for(const el of document.querySelectorAll(".art.foto")){
    el.onpointermove=e=>{
      if(e.pointerType!=="mouse"||reducido.matches)return;
      const rect=el.getBoundingClientRect();
      const x=limitar((e.clientX-rect.left)/rect.width);
      el.style.setProperty("--raton",((x-.5)*-9)+"deg");
    };
    el.onpointerleave=()=>el.style.removeProperty("--raton");
  }
  for(const el of document.querySelectorAll(".art:not(.foto)")){
    el.onpointermove=e=>{
      if(e.pointerType==="mouse"&&!reducido.matches){
        const x=(e.clientX-el.getBoundingClientRect().left)/el.clientWidth;
        el.style.setProperty("--giro",(x-.5)*105+"deg");
      }
    };
    el.onpointerleave=solicitarVitrina;
  }
}

