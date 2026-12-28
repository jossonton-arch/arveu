const secuencias={
  8:{carpeta:"night-out",inicio:635,cantidad:75,fps:30},
  9:{carpeta:"dukhan",inicio:342,cantidad:80,fps:25}
};
// Cada visor mantiene solo la posición actual y la última solicitada.
const estados=new WeakMap();
function mostrarToma(root,t){
  const id=root.dataset.perfume??root.dataset.id;
  const s=secuencias[id],img=root.querySelector(".marco img");
  const n=Math.round(limitar(t)*(s.cantidad-1));
  const ruta="tomas/"+s.carpeta+"/"+String(s.inicio+n).padStart(4,"0")+".webp";
  if(!estados.has(img))estados.set(img,{});
  const estado=estados.get(img);
  estado.destino=ruta;
  estado.t=t;
  if(estado.cargando)return;
  async function pintar(){
    estado.cargando=true;
    while(img.isConnected && estado.destino!==img.getAttribute("src")){
      const siguiente=estado.destino,progreso=estado.t;
      const precarga=new Image();
      precarga.src=siguiente;
      try{await precarga.decode()}catch{break}
      if(!img.isConnected || !estado.destino)break;
      img.src=siguiente;
      // El frasco asciende durante la primera parte de la toma.
      if(id==="8")img.style.objectPosition="center "+(84-41*limitar(progreso/.42))+"%";
    }
    estado.cargando=false;
  }
  pintar();
}

let pararReproduccion=()=>{};
vista.addEventListener("close",()=>{pararReproduccion();seguirGiro=()=>{}});
function visorToma(root,p){
  const s=secuencias[p.id],fin=s.cantidad-1;
  root.classList.remove("unica");
  root.insertAdjacentHTML("beforeend",`<div class="controlToma">
    <button id="play" type="button">Reproducir</button>
    <input id="posicion" type="range" aria-label="Recorrer la toma" min="0" max="${fin}" value="0">
    ${p.id===8?'<button type="button" id="estatica">Foto</button>':""}
    </div>`);
  const slider=$("posicion"),play=$("play"),foto=$("estatica"),marco=root.querySelector(".marco");
  let raf=0,origen=null,quieta=false,ultimo=0;
  function pintar(t){
    quieta=false;
    if(foto)foto.textContent="Foto";
    slider.value=Math.round(limitar(t)*fin);
    mostrarToma(root,Number(slider.value)/fin);
  }
  function parar(){
    cancelAnimationFrame(raf);raf=0;play.textContent="Reproducir";
  }
  pararReproduccion=parar;
  play.onclick=()=>{
    if(raf)return parar();
    const desde=Number(slider.value)===fin||quieta?0:Number(slider.value);
    const inicio=performance.now();
    play.textContent="Pausar";
    function paso(ahora){
      const n=desde+(ahora-inicio)*s.fps/1000;
      pintar(n/fin);
      if(n>=fin)parar();
      else raf=requestAnimationFrame(paso);
    }
    raf=requestAnimationFrame(paso);
  };
  slider.oninput=()=>{parar();pintar(Number(slider.value)/fin)};
  if(foto)foto.onclick=()=>{
    parar();
    if(quieta)return pintar(Number(slider.value)/fin);
    quieta=true;
    const img=marco.querySelector("img");
    const estado=estados.get(img);
    if(estado)estado.destino=null;
    img.src="night.webp";foto.textContent="Toma";
  };
  marco.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    parar();origen={x:e.clientX,t:Number(slider.value)/fin};
    marco.setPointerCapture(e.pointerId);
  };
  marco.onpointermove=e=>{
    if(origen && e.isPrimary)pintar(origen.t+(e.clientX-origen.x)/marco.clientWidth);
  };
  marco.onpointerup=marco.onpointercancel=marco.onlostpointercapture=()=>{origen=null};
  seguirGiro=t=>{
    if(t!==ultimo && !origen && !quieta){parar();pintar(t)}
    ultimo=t;
  };
  pintar(0);
}
