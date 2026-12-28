// Recursos de la colección y posiciones de luz. Los identificadores son estables para la bolsa.
const fotos={"0":"alta/khamrah.webp","1":"alta/afnan.webp","2":"yara.webp","7":"qahwa.webp","9":"alta/dukhan.webp","10":"alta/hawas.webp","11":"alta/mandarin.webp","12":"alta/energy.webp"};
const orden=[12,10,1,11,0,9,2,7,3,4,5,6];
const vista=document.getElementById("vista");
const recorrido=document.getElementById("recorrido");
function imagen(p,detalle=false){
  const variantes=detalle?"":`loading="lazy" srcset="alta/${p.id}-600.webp 600w, ${fotos[p.id]} ${p.id===9?1060:1122}w" sizes="(max-width:900px) 46vw, 23vw"`;
  const media=fotos[p.id] ? `<img ${variantes} src="${fotos[p.id]}" alt="${p.nombre}" decoding="async">` : modelo3D(p);
  return `<span class="marco">${media}</span>`;
}

function iluminar(){}
function ajustarFoto(){
  const img=document.querySelector("#detalle .marco img");
  if(!img?.naturalWidth || !img.clientWidth)return;
  const proporcion=img.naturalWidth*img.clientHeight/(img.naturalHeight*img.clientWidth);
  img.classList.toggle("encajar",proporcion<.86||proporcion>1.14);
}
new ResizeObserver(ajustarFoto).observe(document.getElementById("detalle"));
function explorar(id){
  const p=productos[id];
  const detalle=$("detalle");
  detalle.dataset.id=id;
  detalle.className=fotos[id]?"foto":"";
  montarVisor(p);
  detalle.querySelector("img")?.addEventListener("load",ajustarFoto);
  $("firma").textContent=p.marca.toUpperCase();
  $("titulo").textContent=p.nombre;
  const [notas,olor,ocasiones,uso]=perfilesAroma[id];
  const formato=[p.genero,p.ml?p.ml+" ml":null].filter(Boolean).join(" · ");
  const datos=[
    ["Colección",p.tipo],
    ["Presentación",formato],
    ["A qué huele",notas,olor],
    ["Cuándo usarlo",ocasiones,uso],
    [p.precio===null?"Precio":"Precio referencial",p.precio===null?"Por consultar":soles(p.precio)]
  ];
  $("fichas").innerHTML=datos.map(([etiqueta,valor,texto])=>
    `<div class="tarjeta${texto?" ampliada":""}"><small>${etiqueta}</small><strong>${valor}</strong>${texto?`<p>${texto}</p>`:""}</div>`
  ).join("");
  const consulta=$("consulta");
  consulta.href=consultaWA(p);
  consulta.setAttribute("aria-label","Consultar "+p.nombre+" por WhatsApp");
  consulta.textContent=p.precio===null?"Consultar por WhatsApp ↗":"WhatsApp ↗";
  if(p.precio!==null)consulta.prepend($("preguntar").querySelector("svg").cloneNode(true));
  $("agregar").hidden=p.precio===null;
  $("agregar").textContent=p.precio===null?"":"Añadir · "+soles(p.precio);
  $("agregar").onclick=p.precio===null?null:()=>{vista.close();cambiar(id,1);$("drawer").showModal()};
  vista.showModal();
  recorrido.scrollTop=0;
  recorrido.focus({preventScroll:true});
  animarFichas();
}

// Cada tramo alterna una entrada de la siguiente tarjeta y una pausa para leerla.
let pendienteFichas=0;
function animarFichas(){
  pendienteFichas=0;
  if(!vista.open)return;
  const tarjetas=$("fichas").children;
  const progreso=limitar(recorrido.scrollTop/Math.max(1,recorrido.scrollHeight-recorrido.clientHeight));
  const posicion=progreso*(tarjetas.length-1);
  // Cuando la nueva tarjeta llega a la mitad, cambia la toma del mismo perfume.
  seguirGiro(Math.round(posicion));
  const final=progreso>=.985;
  const paso=$("paso");
  const rotulo=final?"Volver ↑":"Desliza ↓";
  if(paso.textContent!==rotulo||!paso.hasAttribute("aria-label")){
    paso.textContent=rotulo;
    paso.setAttribute("aria-label",final?"Volver a la primera tarjeta":"Ver la siguiente tarjeta");
  }
  $("avance").style.transform="scaleX("+progreso+")";
  $("titulo").style.setProperty("--luz",progreso*120+"%");
  $("detalle").style.setProperty("--encuadre",(35+progreso*15)+"%");
  $("detalle").classList.toggle("leyendo",progreso>.08);
  for(let i=0;i<tarjetas.length;i++){
    const el=tarjetas[i];
    const fraccion=i===0?1:limitar((posicion-i+.82)/.63);
    const entrada=fraccion*fraccion*(3-2*fraccion);
    const fondo=limitar((posicion-i-.18)/.63);
    el.style.opacity=entrada;
    el.style.transform=`translateY(calc(${(1-entrada)*130}% + ${i} * var(--salto))) scale(${1-.035*fondo})`;
    // Las fichas con descripción pueden ser más altas que la de precio.
    if(el.classList.contains("ampliada")){
      const recorte=limitar((fondo-.54)/.46);
      el.style.clipPath=recorte?`inset(-30px -30px calc(${recorte*100}% - 2.5 * var(--salto)))`:"none";
    }
  }
}
function solicitarFichas(){
  if(!pendienteFichas)pendienteFichas=requestAnimationFrame(animarFichas);
}
recorrido.addEventListener("scroll",solicitarFichas,{passive:true});
window.addEventListener("resize",solicitarFichas);
document.getElementById("paso").onclick=()=>{
  const max=recorrido.scrollHeight-recorrido.clientHeight;
  const tramos=$("fichas").children.length-1;
  const siguiente=Math.floor(recorrido.scrollTop/Math.max(1,max)*tramos+.01)+1;
  recorrido.scrollTo({top:recorrido.scrollTop>=max*.985?0:max*siguiente/tramos,behavior:reducido.matches?"instant":"smooth"});
};
document.getElementById("cerrar").onclick=()=>vista.close();
vista.addEventListener("close",()=>{$("detalle").innerHTML="";actualizarVitrina()});
