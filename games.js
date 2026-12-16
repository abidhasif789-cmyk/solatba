(()=>{
if(!window.THREE){['#msg1','#msg2'].forEach(s=>$(s).innerHTML='<span>Permainan tidak dapat dimuatkan. Semak sambungan internet.</span>');return}
const T=THREE,keys={};
const mat=c=>new T.MeshLambertMaterial({color:c});
function add(parent,geo,c,x=0,y=0,z=0){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);parent.add(m);return m}
const box=(p,c,w,h,d,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),c,x,y,z);
const star=(p,x,y,z)=>add(p,new T.OctahedronGeometry(.4),0xffd21f,x,y,z);
function hero(){
 const g=new T.Group();
 box(g,0x0f766e,.8,.8,.45,0,.9,0);box(g,0xf2c29b,.6,.55,.55,0,1.6,0);box(g,0xffffff,.64,.18,.6,0,1.95,0);
 [-.1,.1].forEach(x=>box(g,0x173b57,.07,.09,.02,x*1.4,1.65,.29));
 g.legs=[-.2,.2].map(x=>box(g,0x173b57,.3,.5,.35,x,.25,0));
 [-.55,.55].forEach(x=>box(g,0xf2c29b,.22,.7,.3,x,.9,0));
 g.vy=0;return g;
}
function physics(p,dt,moving){
 if(keys.jump&&p.position.y<=0)p.vy=7;
 p.vy-=18*dt;p.position.y=Math.max(0,p.position.y+p.vy*dt);if(!p.position.y)p.vy=0;
 p.legs.forEach((l,i)=>l.rotation.x=moving?Math.sin(Date.now()/90+i*Math.PI)*.6:0);
}
function world(id){
 let r;try{r=new T.WebGLRenderer({canvas:$(id),antialias:true})}catch(e){return null}
 r.setPixelRatio(Math.min(devicePixelRatio,2));
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.1,200);
 scene.add(new T.HemisphereLight(0xffffff,0x668866,1));
 const items=new T.Group(),p=hero();scene.add(items,p);
 return{r,scene,cam,items,p,draw(){
  const c=r.domElement,w=c.clientWidth,h=c.clientHeight;
  if(w&&h){r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h*1.2?70:55;cam.updateProjectionMatrix();r.render(scene,cam)}
 }};
}
const g1=world('#c1'),g2=world('#c2');
if(!g1||!g2){$('#msg1').innerHTML=$('#msg2').innerHTML='<span>Peranti ini tidak menyokong grafik 3D.</span>';return}
let timers={};
function say(n,text){const m=$('#msg'+n);m.innerHTML=`<span>${text}</span>`;clearTimeout(timers[n]);timers[n]=setTimeout(()=>m.innerHTML='',3500)}

/* ===== TUTORIAL: Prayer World Adventure ===== */
const SKY=[0xf7b8d2,0x9fdcff,0xffc979,0xf28c78,0x27305f];
const TASK=[['Berapakah rakaat solat Subuh?',['2','3','4'],0],['Bilakah waktu Zohor bermula?',['Matahari tegak di atas kepala','Selepas matahari gelincir','Selepas matahari terbenam'],1],['Bilakah waktu Asar berakhir?',['Sebelum matahari terbenam','Apabila terbit fajar','Pada waktu tengah hari'],0],['Berapakah rakaat solat Maghrib?',['4','2','3'],2],['Bilakah waktu Isyak berakhir?',['Sebelum matahari terbit','Sebelum masuk waktu Subuh','Apabila masuk waktu Zohor'],1]];
let lv=0,stars=[],got=0,read=false,check=3,near='',sign,flag;
function level(n){
 lv=n;got=0;read=false;check=3;near='';const w=g1.items;w.clear();g1.scene.background=new T.Color(SKY[n]);
 box(w,0x72c653,11,1,46,0,-.5,-17);box(w,0xf3d9a4,3,.05,46,0,.01,-17);
 box(w,0x35a7e8,11,.06,1.6,0,.05,-18);
 for(let z=0;z>-40;z-=7)[-4.6,4.6].forEach(x=>{box(w,0x8a5a35,.4,1,.4,x,.5,z);add(w,new T.ConeGeometry(1,2,7),0x228b52,x,2,z)});
 stars=[[0,1,-3],[2.5,1,-10],[-2,1,-15],[1.5,1.8,-25],[-1.5,1,-30]].map(a=>star(w,...a));
 sign=box(w,0x8a5a35,.2,1.4,.2,-2.8,.7,-7);box(w,0x3d7be0,1.4,.9,.2,-2.8,1.8,-7);
 flag=box(w,0xeeeeee,.15,3,.15,0,1.5,-36);box(w,0xff5a3c,1.3,.8,.1,.7,2.6,-36);
 const moon=add(w,new T.SphereGeometry(2,16,12),n===4?0xfff6c2:0xffb21f,[-12,0,9,13,8][n],[3,18,11,3,14][n],-45);
 moon.material.emissive.set(moon.material.color);
 g1.p.position.set(0,0,3);hud1();say(1,`Selamat datang ke Dunia ${PRAYERS[n].n}!`);
}
function hud1(){$('#hud1').innerHTML=`Tahap ${lv+1}/5: Dunia ${PRAYERS[lv].n} ${PRAYERS[lv].i} · ⭐ ${got}/5 · 📘 ${read?'✔':'belum'}<progress max="30" value="${lv*6+got+(read?1:0)}"></progress>`}
function task(){
 const [q,o,a]=TASK[lv];
 popup('🚩 Tugasan: '+q,'Pilih jawapan.',o.map((t,i)=>[t,()=>{
  if(i!==a)return popup('Cuba lagi 💪','Baca semula maklumat, kemudian jawab.',[['Jawab semula',()=>popup(PRAYERS[lv].n,info(),[['Jawab',task]])]]);
  if(lv<4)popup('🎉 Hebat!',`Anda berjaya melengkapkan Dunia ${PRAYERS[lv].n}.`,[['Dunia seterusnya',()=>level(lv+1)]]);
  else popup('🏆 Tahniah!','Anda berjaya melengkapkan kelima-lima dunia solat!',[['Pergi ke Kuiz',()=>{level(0);location.hash='kuiz'}],['Main semula',()=>level(0)]]);
 }]));
}
const info=()=>{const p=PRAYERS[lv];return `<p><b>${p.r} rakaat</b><br>Bermula: ${p.s}<br>Berakhir: ${p.e}</p>`};
function step1(dt){
 const p=g1.p,dx=(keys.right?1:0)-(keys.left?1:0),dz=(keys.down?1:0)-(keys.up?1:0),moving=dx||dz;
 p.position.x=Math.max(-4,Math.min(4,p.position.x+dx*5*dt));p.position.z=Math.max(-38,Math.min(5,p.position.z+dz*5*dt));
 if(moving)p.rotation.y=Math.atan2(dx,dz);
 physics(p,dt,moving);
 const {x,y,z}=p.position;
 if(y<.1&&Math.abs(z+18)<.8){p.position.set(0,0,check);say(1,'💦 Alamak! Lompat semasa melintasi sungai.')}
 if(z<-20&&check===3){check=-21;say(1,'✅ Titik semak disimpan!')}
 stars.forEach(s=>{s.rotation.y+=dt*2;if(s.visible&&s.position.distanceTo(new T.Vector3(x,y+1,z))<1.1){s.visible=false;got++;hud1();say(1,'⭐ Bagus! Satu bintang dikumpul.')}});
 const at=Math.hypot(x+2.8,z+7)<1.6?'sign':Math.hypot(x,z+36)<1.6?'flag':'';
 if(at&&at!==near){
  if(at==='sign'){read=true;hud1();popup(`📘 Solat ${PRAYERS[lv].n}`,info())}
  else if(got===5&&read)task();
  else say(1,'Kumpulkan 5 bintang dan baca papan maklumat dahulu.');
 }
 near=at;
 g1.cam.position.set(x*.5,5,z+8);g1.cam.lookAt(x*.5,1,z-2);
}

/* ===== KUIZ: Prayer Runner Challenge ===== */
const Q=[
 {q:'Berapakah waktu solat fardu dalam sehari?',o:['3','5','7'],a:1,w:'Ada lima waktu solat fardu.'},
 {q:'Berapakah rakaat solat Subuh?',o:['2','3','4'],a:0,w:'Subuh ada 2 rakaat.'},
 {q:'Solat Zohor ada 4 rakaat.',o:['Betul','','Salah'],a:0,w:'Zohor ada 4 rakaat.'},
 {q:'Waktu Subuh bermula apabila…',o:['matahari terbit','terbit fajar sadiq','matahari terbenam'],a:1,w:'Subuh bermula apabila terbit fajar sadiq.'},
 {q:'Zohor bermula ketika matahari tegak di tengah langit.',o:['Betul','','Salah'],a:2,w:'Zohor bermula selepas matahari gelincir dari tengah langit.'},
 {q:'Padankan solat dengan bilangan rakaat.',m:[['Subuh','2 rakaat'],['Maghrib','3 rakaat'],['Asar','4 rakaat']],w:'Subuh 2, Maghrib 3, Asar 4.'},
 {q:'Waktu Asar berakhir…',o:['selepas Isyak','pada tengah hari','sebelum matahari terbenam'],a:2,w:'Asar berakhir sebelum matahari terbenam.'},
 {q:'Waktu Maghrib bermula…',o:['selepas matahari terbenam','sebelum matahari terbenam','apabila terbit fajar'],a:0,w:'Maghrib bermula selepas matahari terbenam.'},
 {q:'Isyak bermula apabila hilang cahaya merah di ufuk.',o:['Betul','','Salah'],a:0,w:'Ketika itu Maghrib berakhir dan Isyak bermula.'},
 {q:'Padankan solat dengan waktu berakhirnya.',m:[['Subuh','Sebelum matahari terbit'],['Zohor','Masuk waktu Asar'],['Isyak','Sebelum masuk Subuh']],w:'Ingat waktu berakhir setiap solat.'},
 {q:'Berapakah rakaat solat Isyak?',o:['2','3','4'],a:2,w:'Isyak ada 4 rakaat.'},
 {q:'Mengapakah kita solat pada awal waktu?',o:['Supaya boleh berlengah','Melatih disiplin dan tanggungjawab','Supaya boleh tinggalkan solat'],a:1,w:'Solat awal waktu melatih disiplin dan tanggungjawab.'}];
let run=false,qi=0,score=0,lives=3,lane=1,objs=[],gate;
const L=2.2;
g2.scene.background=new T.Color(0xaee3f5);
box(g2.scene,0x72c653,40,.5,160,0,-.3,-60);box(g2.scene,0xf3d9a4,7,.1,160,0,-.04,-60);
[-1.1,1.1].forEach(x=>box(g2.scene,0xffffff,.1,.02,160,x,.02,-60));
const trees=[];for(let i=0;i<20;i++)trees.push(add(g2.scene,new T.ConeGeometry(1,3,7),0x228b52,i%2?6:-6,1.5,-Math.floor(i/2)*7));
g2.cam.position.set(0,5,7.5);g2.cam.lookAt(0,.5,-5);
function hud2(){$('#hud2').innerHTML=`Skor: ${score} · ${'❤️'.repeat(lives)} · Soalan ${Math.min(qi+1,Q.length)}/${Q.length}<progress max="${Q.length}" value="${qi}"></progress>`}
function lanes(){const q=Q[qi];$('#ask').innerHTML=!run?'':`<b>${q.q}</b>`+(q.o?`<div class="lanes">${q.o.map((t,i)=>`<span class="${i===lane?'on':''}">${['⬅️','⬆️','➡️'][i]} ${t||'·'}</span>`).join('')}</div>`:'<div>Terus berlari ke pintu gerbang!</div>')}
function obj(type,l,z){
 const x=(l-1)*L,m=type==='star'?star(g2.items,x,.9,z):box(g2.items,0xb5542d,1.6,.7,.5,x,.35,z);
 objs.push({m,type,l});
}
function round(){
 g2.items.clear();objs=[];
 [-14,-30].forEach(z=>{const l=Math.floor(Math.random()*3);obj('wall',l,z);obj('star',(l+1)%3,z)});
 gate=new T.Group();[-3.4,-1.1,1.1,3.4].forEach(x=>box(gate,0x7a4fd0,.2,3,.2,x,1.5,0));box(gate,0x7a4fd0,7,.4,.3,0,3,0);gate.position.z=-48;g2.items.add(gate);
 hud2();lanes();
 const q=Q[qi];
 if(q.m)match(q);
 else popup(`Soalan ${qi+1}`,`<p>${q.q}</p><p>${['Kiri','Tengah','Kanan'].map((n,i)=>q.o[i]?`${n}: <b>${q.o[i]}</b>`:'').filter(Boolean).join('<br>')}</p>`,[['Sedia, lari!']]);
}
function match(q){
 const wrap=el('div',`<p>${q.q} Tekan satu di kiri, kemudian pasangannya di kanan.</p>`),g=el('div','','match'),fb=el('p');
 let pick=null,done=0,errors=0;
 const right=[q.m[2],q.m[0],q.m[1]];
 q.m.forEach((pair,i)=>{
  const a=button(pair[0],()=>{g.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));a.classList.add('sel');pick=[a,pair[1]]},'opt');
  const b=button(right[i][1],()=>{
   if(!pick)return fb.textContent='Pilih di sebelah kiri dahulu.';
   if(pick[1]!==right[i][1]){errors++;return fb.textContent='❌ Belum sepadan. Cuba lagi!'}
   [pick[0],b].forEach(x=>{x.disabled=true;x.classList.remove('sel');x.classList.add('ok')});pick=null;fb.textContent='✅ Sepadan!';
   if(++done===3){score+=errors?50:100;hud2();popup('🎉 Hebat!',q.w,[['Sambung berlari']])}
  },'opt');
  g.append(a,b);
 });
 wrap.append(g,fb);popup(`Soalan ${qi+1}`,wrap,[]);
}
function finish(won){
 run=false;lanes();g2.items.clear();objs=[];$('#start2').textContent='Main semula';
 popup(won?'🏆 Tahniah! Cabaran selesai':'💪 Nyawa habis. Cuba lagi!',`<p style="font-size:2rem">${score>=900?'⭐⭐⭐':score>=500?'⭐⭐':'⭐'}</p><p>Skor anda: <b>${score}</b></p>`,[['Main semula',start],['Pergi ke Penutup',()=>location.hash='penutup']]);
}
function start(){run=true;qi=0;score=0;lives=3;lane=1;g2.p.position.set(0,0,0);$('#start2').textContent='Mula semula';round()}
function next(){qi++;hud2();if(qi<Q.length)round();else finish(true)}
function step2(dt){
 const p=g2.p;p.rotation.y=Math.PI;
 p.position.x+=((lane-1)*L-p.position.x)*Math.min(1,dt*12);
 if(!run)return;
 physics(p,dt,true);
 const v=7*dt;
 trees.forEach(t=>{t.position.z+=v;if(t.position.z>6)t.position.z-=70});
 for(const o of objs){
  o.m.position.z+=v;if(o.type==='star')o.m.rotation.y+=dt*3;
  if(o.m.visible&&o.l===lane&&Math.abs(o.m.position.z)<.6){
   if(o.type==='star'){o.m.visible=false;score+=10;hud2()}
   else if(p.position.y<.7){o.m.visible=false;lives--;hud2();say(2,'💥 Alamak! Lompat atau tukar lorong.');if(!lives)return finish(false)}
  }
 }
 gate.position.z+=v;
 if(gate.position.z>=0){
  const q=Q[qi];
  if(q.m)return next();
  if(!q.o[lane]){gate.position.z=-20;return say(2,'Pilih lorong Kiri (Betul) atau Kanan (Salah).')}
  const ok=lane===q.a;if(ok)score+=100;hud2();
  popup(ok?'✅ Betul! Syabas!':'💡 Belum tepat',`<p>${ok?'':'Jawapan betul: <b>'+q.o[q.a]+'</b>.<br>'}${q.w}</p>`,[['Teruskan',next]]);
 }
}

/* Kawalan papan kekunci dan sentuh */
const MAP={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump'};
function press(k){
 keys[k]=true;
 if(location.hash==='#kuiz'&&run&&!paused){if(k==='left')lane=Math.max(0,lane-1);if(k==='right')lane=Math.min(2,lane+1);lanes()}
}
const release=()=>Object.keys(keys).forEach(k=>keys[k]=false);
addEventListener('keydown',e=>{const k=MAP[e.code];if(k&&!paused&&/#(tutorial|kuiz)/.test(location.hash)){e.preventDefault();if(!e.repeat)press(k)}});
addEventListener('keyup',e=>{if(MAP[e.code])keys[MAP[e.code]]=false});
addEventListener('blur',release);
document.querySelectorAll('.pad button').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();press(b.dataset.k)};
 b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[b.dataset.k]=false;
 b.oncontextmenu=e=>e.preventDefault();
});
$('#start2').onclick=e=>{e.currentTarget.blur();start()};
$('#reset1').onclick=e=>{e.currentTarget.blur();level(0)};
addEventListener('hashchange',release);
level(0);hud2();
let last=0;
requestAnimationFrame(function loop(t){
 const dt=Math.min((t-last)/1000,.05);last=t;
 if(paused)release();
 const page=location.hash;
 if(page==='#tutorial'){if(!paused)step1(dt);g1.draw()}
 if(page==='#kuiz'){if(!paused)step2(dt);g2.draw()}
 requestAnimationFrame(loop);
});
})();
