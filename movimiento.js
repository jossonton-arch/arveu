// Cada perfil define ancho, profundidad, redondez y ancho de tapa.
const perfiles = [
  [55,39,6,34],[43,35,2,35],[46,46,2,44],[42,42,2,32],
  [56,26,8,24],[48,44,2,45],[49,22,10,31],[55,39,6,36]
];

// Construye el vidrio con caras verticales sobre una superelipse.
function prisma(ancho,fondo,forma,clase){
  const coord = v=>Math.sign(v)*Math.pow(Math.abs(v),2/forma);
  const punto = a=>[ancho/2*coord(Math.sin(a)),fondo/2*coord(Math.cos(a))];
  const caras = forma===2 ? 48 : 32;
  let html = "";
  for(let i=0;i<caras;i++){
    const [x,z]=punto(i*2*Math.PI/caras);
    const [u,v]=punto((i+1)*2*Math.PI/caras);
    const w=Math.hypot(u-x,v-z);
    const a=Math.atan2(z-v,u-x);
    const brillo=(0.5+0.5*Math.cos(a*3+1)).toFixed(3);
    html+=`<i style="width:${w+.12}cqw;transform:translate3d(${(x+u-w)/2}cqw,0,${(z+v)/2}cqw) rotateY(${a}rad);--b:${brillo}"></i>`;
  }
  return `<span class="pieza ${clase}">${html}</span>`;
}
function modelo3D(p){
  const [w,d,r,t]=perfiles[p.id];
  return `<span class="objeto tono${p.id}" style="--fondo:${d/2+.3}cqw">
    ${prisma(w,d,r,"vidrio")}
    ${prisma(15,15,2,"cuello")}
    ${prisma(t,t,r,"tapa")}
    <span class="etiqueta"><b>V</b><span>${p.marca}</span><em>${p.nombre}</em></span>
    <span class="reverso">ARVEU<br>—<br>${p.ml} ml</span>
  </span>`;
}

const reducido = matchMedia("(prefers-reduced-motion: reduce)");
const limitar = x=>Math.min(1,Math.max(0,x));
function actualizarVitrina(){
  const visibles = [...document.querySelectorAll("[data-perfume]")].map(el=>[el,el.getBoundingClientRect()]);
  for(const [el,rect] of visibles){
    if(rect.bottom<0 || rect.top>innerHeight) continue;
    const progreso = limitar((innerHeight-rect.top)/(innerHeight+rect.height));
    const t=reducido.matches ? .5 : progreso;
    el.style.setProperty("--parallax",((t-.5)*9).toFixed(2)+"%");
    if(!reducido.matches && el.classList.contains("foto")) iluminar(el,progreso);
    const giro = reducido.matches ? 0 : (progreso-.5)*85*(el.dataset.perfume%2 ? -1 : 1);
    el.style.setProperty("--giro",giro+"deg");
  }
}
let pendiente=false;
function solicitarVitrina(){
  if(pendiente) return;
  pendiente=true;
  requestAnimationFrame(()=>{pendiente=false; actualizarVitrina()});
}
window.addEventListener("scroll",solicitarVitrina,{passive:true});
window.addEventListener("resize",solicitarVitrina);
reducido.addEventListener("change",solicitarVitrina);

