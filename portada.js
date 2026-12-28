document.querySelector(".sky-copy a").addEventListener("click",e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  explorar(11);
});
if(!reducido.matches){
  gsap.registerPlugin(ScrollTrigger);
  document.querySelector(".sky").classList.add("animada");
}
iniciarPortada();
function iniciarPortada() {
  const scene = document.querySelector(".sky");
  const photo = scene.querySelector(".sky-photo");
  const canvas = scene.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const repeat = scene.querySelector(".spritz");
  const notes = [...scene.querySelectorAll(".spray i")];
  const w = canvas.width, h = canvas.height;
  const state = { burst: 0, progress: 0 };
  // Dos capas de microgotas precalculadas. El origen permanece en la boquilla.
  function mist(layer) {
    const sheet = document.createElement("canvas");
    sheet.width = w;
    sheet.height = h;
    const c = sheet.getContext("2d");
    const random = Math.random;
    for (let n=0; n<360; n++) {
      const t = random() ** 1.6;
      const radius = 6 + 200*t;
      const x = w*t, y = h/2 + radius*(random()-.5)*1.4;
      const haze = c.createRadialGradient(x,y,0,x,y,radius);
      haze.addColorStop(0,"rgba(255,185,112,"+(.048*(1-t))+")");
      haze.addColorStop(1,"rgba(255,145,70,0)");
      c.fillStyle = haze;
      c.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    c.fillStyle = layer ? "#ffd5a0" : "#fff5de";
    for (let n=0; n<39000; n++) {
      const t = random();
      const spread = (random()+random()+random()-1.5);
      const x = t*w, y = h/2+spread*(4+t*(layer?275:196));
      const size = .55 + random()**6 * (layer?2.4:1.4);
      c.globalAlpha = (.1+.86*random())*(1-t*t);
      c.fillRect(x,y,size*1.6,size);
    }
    return sheet;
  }
  const sheets = [mist(0),mist(1)];
  function paint() {
    const p = state.progress, b = state.burst;
    ctx.clearRect(0,0,w,h);
    sheets.forEach((sheet,i)=>{
      const length = (.03+.8*b + p*.18)*(i?.86:1);
      const spread = length*(.48+.46*b + p*.55);
      ctx.globalAlpha = Math.min(1,b*6)*(1-.45*p);
      ctx.drawImage(sheet,0,h*(1-spread)/2,w*length,h*spread);
    });
    notes.forEach((note,i)=>{
      const f = Math.max(0, Math.min(1,(b-.32-.06*i)*2));
      const d = [1,.52,.8,.38][i];
      note.style.opacity = f;
      note.style.transform = "translate("+((f-1)*110+p*24*d)+"%,"+((1-f)*95-p*56*d)+"%) rotate("+((f-1)*40+p*d*48)+"deg) scale("+(.35+.65*f)+")";
    });
    photo.style.transform = "scale("+(1+.052*p)+")";
  }
  function spray() {
    gsap.fromTo(state,{burst:0},{burst:1,duration:1.45,ease:"power2.out",overwrite:"auto",onUpdate:paint});
  }
  if(reducido.matches){state.burst=1;paint();return;}
  paint();
  repeat.hidden = false;
  repeat.addEventListener("click",spray);
  const bottle = photo.querySelector("img");
  if (bottle.complete) spray();
  else bottle.addEventListener("load",spray,{once:true});
  gsap.to(state,{progress:1,ease:"none",onUpdate:paint,
    scrollTrigger:{trigger:scene,start:"top top",end:"bottom bottom",scrub:true}});
  gsap.to(".sky-copy",{yPercent:-14,ease:"none",
    scrollTrigger:{trigger:scene,start:"top top",end:"bottom bottom",scrub:true}});
}
