const whatsapp = "51910624805";
const enlaceWA = texto => "https://wa.me/"+whatsapp+"?text="+encodeURIComponent(texto);
const consultaWA = p => enlaceWA("Hola, ARVEU. ¿Me confirman el precio, la disponibilidad y el envío de "+p.marca+" "+p.nombre+(p.ml?" ("+p.ml+" ml)":"")+"?");
const productos = [
  // Marca, nombre, precio de ejemplo en soles, género, colección, volumen
  ["Lattafa","Khamrah",139.90,"Unisex","Árabes",100],
  ["Afnan","9 PM Clásico",139.90,"Hombre","Árabes",100],
  ["Lattafa","Yara",124.90,"Mujer","Árabes",100],
  ["Dior","Sauvage",499,"Hombre","De diseñador",100],
  ["Versace","Eros",359,"Hombre","De diseñador",100],
  ["Lattafa","Asad",149,"Hombre","Árabes",100],
  ["Yves Saint Laurent","Libre",469,"Mujer","De diseñador",90],
  ["Lattafa","Khamrah Qahwa",139.90,"Unisex","Árabes",100],
  , // ID 8 retirado. Mantener los demás identificadores de la bolsa.
  ["Lattafa","Khamrah Dukhan",139.90,"Unisex","Árabes",100],
  ["Rasasi","Hawas Ice",149.90,"Hombre","Árabes",null],
  ["Armaf","Odyssey Mandarin Sky",139.90,"Hombre","Árabes","60 o 100"],
  ["Zakat","Turbo Energy",null,"Hombre","Árabes",100],
].map(([marca,nombre,precio,genero,tipo,ml],id)=>({id,marca,nombre,precio,genero,tipo,ml}));

const $ = id => document.getElementById(id);
$("preguntar").href=$("contacto").href=enlaceWA("Hola, ARVEU. Me gustaría consultar sobre los perfumes y envíos en Perú.");
const soles = n => "S/ " + n.toFixed(2);
const normalizar = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/9\s*pm/g,"9 pm").trim();

const conFoto = productos.filter(p=>Boolean(fotos[p.id]));
for(const [id,campo] of [["type","tipo"],["gender","genero"]]){
  const filtro=$(id);
  for(const op of [...filtro.options]){
    if(op.value && !conFoto.some(p=>p[campo]===op.value))op.remove();
  }
  if(filtro.options.length<=2 && id==="type")filtro.style.display="none";
}
if(!conFoto.some(p=>p.tipo==="De diseñador")) $("designer").style.display="none";
function mostrar(){
  const lista = conFoto.filter(p =>
    (!$("ocasion").value || perfilesAroma[p.id][2].split(" · ").includes($("ocasion").value)) &&
    (!$("type").value || p.tipo === $("type").value) &&
    (!$("gender").value || p.genero === $("gender").value) &&
    normalizar(p.marca+" "+p.nombre).includes(normalizar($("search").value))
  ).sort((a,b)=>{
    const sentido=Number($("sort").value);
    if(sentido && (a.precio===null || b.precio===null))return Number(a.precio===null)-Number(b.precio===null);
    return (a.precio-b.precio)*sentido || orden.indexOf(a.id)-orden.indexOf(b.id);
  });
  $("cantidad").textContent=lista.length+(lista.length===1?" fragancia":" fragancias");
  $("grid").innerHTML = lista.map(p=>`
    <article>
      <button class="art ${fotos[p.id]?"foto":""}" data-perfume="${p.id}" aria-label="Explorar ${p.nombre}" onclick="explorar(${p.id})">
        ${imagen(p)}<span class="zoom">${tomas[p.id]?.length?(tomas[p.id].length+1)+" fotos":fotos[p.id]?"Ver foto":"3D aprox."}</span>
      </button>
      <small>${p.marca.toUpperCase()}</small>
      <h3>${p.nombre}</h3>
      <p>${p.ml?p.genero+" · "+p.ml+" ml":p.genero||"Colección árabe"}</p>
      ${p.precio===null?`<a class="pedirPrecio" target="_blank" rel="noopener noreferrer" href="${consultaWA(p)}">Consultar precio</a>`:
      `<div class="row"><b>${soles(p.precio)}</b>
      <button aria-label="Agregar ${p.nombre}" onclick="cambiar(${p.id},1); $('drawer').showModal()">+</button></div>`}
    </article>`).join("") || "<p>No hay coincidencias. Prueba con otros filtros.</p>";
  activarMiniaturas();
  actualizarVitrina();
}
for(const id of ["type","gender","ocasion","sort","search"]) $(id).oninput = mostrar;
function coleccion(tipo){
  $("type").value = tipo;
  $("ocasion").value = $("search").value = $("gender").value = "";
  mostrar();
  location.hash = "catalogo";
}
$("arabe").onclick = ()=>coleccion("Árabes");
$("designer").onclick = ()=>coleccion("De diseñador");

let bolsa = {};
try { bolsa = JSON.parse(localStorage.getItem("velmont-bolsa")) || {}; } catch {}
function cambiar(id,delta){
  bolsa[id] = Math.max(0,(bolsa[id]||0)+delta);
  try { localStorage.setItem("velmont-bolsa",JSON.stringify(bolsa)); } catch {}
  actualizar();
}
function actualizar(){
  const elegidos = conFoto.filter(p=>p.precio!==null && bolsa[p.id]>0);
  const total = elegidos.reduce((n,p)=>n+p.precio*bolsa[p.id],0);
  $("count").textContent = elegidos.reduce((n,p)=>n+bolsa[p.id],0);
  $("items").innerHTML = elegidos.map(p=>`
    <div class="line">
      <div class="row"><span>${p.marca} · ${p.nombre}</span><b>${soles(p.precio*bolsa[p.id])}</b></div>
      <div class="qty"><button aria-label="Quitar uno" onclick="cambiar(${p.id},-1)">−</button>
      ${bolsa[p.id]}<button aria-label="Agregar uno" onclick="cambiar(${p.id},1)">+</button></div>
    </div>`).join("") || "Tu bolsa está vacía.";
  $("total").textContent = "Subtotal · "+soles(total);
  const activo = /^519[0-9]{8}$/.test(whatsapp);
  $("note").textContent = activo ? "Precios referenciales. Confirma stock, precio final y costo de envío por WhatsApp antes de pagar." :
    "Vista previa. Los pedidos y pagos aún no están habilitados.";
  $("send").disabled = !activo || !total;
  $("send").onclick = ()=>{
    const lineas=elegidos.map(p=>bolsa[p.id]+" × "+p.marca+" "+p.nombre+(p.ml?" ("+p.ml+" ml)":"")+" · "+soles(bolsa[p.id]*p.precio));
    const mensaje=["Hola, ARVEU. Quisiera hacer este pedido.",...lineas,"Subtotal referencial sin envío · "+soles(total),"¿Me confirman stock, precio final y envío?"].join("\n");
    window.open(enlaceWA(mensaje),"_blank","noopener,noreferrer");
  };
}
$("bag").onclick = ()=>$("drawer").showModal();
mostrar();
actualizar();

// Abrir la ficha elegida en la galería y dejar el catálogo listo al cerrar.
const enlaceFicha = new URL(location.href);
const elegido = conFoto.find(p=>String(p.id)===enlaceFicha.searchParams.get("perfume"));
if(elegido){
  enlaceFicha.searchParams.delete("perfume");
  history.replaceState(null,"",enlaceFicha.href);
  explorar(elegido.id);
}
