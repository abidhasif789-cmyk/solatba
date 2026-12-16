const $=s=>document.querySelector(s);
const el=(tag,html='',cls='')=>{const e=document.createElement(tag);e.innerHTML=html;e.className=cls;return e};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};

const PRAYERS=[
 {n:'Subuh',i:'🌅',r:2,s:'Apabila terbit fajar sadiq.',e:'Sebelum matahari terbit.',c:'#fbdcec'},
 {n:'Zohor',i:'☀️',r:4,s:'Selepas matahari gelincir dari tengah langit.',e:'Apabila masuk waktu Asar.',c:'#fff1a8'},
 {n:'Asar',i:'🌤️',r:4,s:'Apabila masuk waktunya.',e:'Sebelum matahari terbenam.',c:'#ffd9a3'},
 {n:'Maghrib',i:'🌇',r:3,s:'Selepas matahari terbenam.',e:'Apabila hilang cahaya merah di ufuk.',c:'#ffc3b0'},
 {n:'Isyak',i:'🌙✨',r:4,s:'Apabila hilang cahaya merah di ufuk.',e:'Sebelum masuk waktu Subuh.',c:'#d3d5fa'}];

/* Pop-up */
let paused=false;
function popup(title,body,buttons=[['Teruskan']]){
 paused=true;$('#mTitle').textContent=title;$('#mBody').replaceChildren(typeof body==='string'?el('div',body):body);
 $('#mBtns').replaceChildren(...buttons.map(([t,fn])=>button(t,()=>{closePopup();fn&&fn()})));
 $('#modal').hidden=false;
}
function closePopup(){paused=false;$('#modal').hidden=true}

/* Navigasi */
const PAGES=[['utama','Utama','🏠','Lihat maklumat pembelajaran.'],['menu','Menu','🗂️','Pilih bahagian pembelajaran.'],['pengenalan','Pengenalan','📖','Kenali lima waktu solat.'],['tutorial','Tutorial','🗺️','Teroka lima dunia solat.'],['kuiz','Kuiz','🏃','Lari dan jawab soalan.'],['penutup','Penutup','✍️','Tulis refleksi anda.']];
PAGES.forEach(([id,name,icon,desc])=>{
 const a=el('a',name);a.href='#'+id;$('#nav').append(a);
 const c=el('a',`<span class="big">${icon}</span><h3>${name}</h3><p>${desc}</p>`,'card');c.href='#'+id;$('#menuGrid').append(c);
});
function route(){
 const id=PAGES.some(p=>p[0]===location.hash.slice(1))?location.hash.slice(1):'utama';
 document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===id));
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+id));
 closePopup();scrollTo(0,0);
}
addEventListener('hashchange',route);route();

/* Pengenalan */
PRAYERS.forEach((p,i)=>{
 const c=el('article',`<span class="big">${p.i}</span><h3>${i+1}. ${p.n}</h3><p><b>${p.r} rakaat</b><br><b>Bermula:</b> ${p.s}<br><b>Berakhir:</b> ${p.e}</p>`,'card');
 c.style.setProperty('--c',p.c);$('#prayers').append(c);
 const b=button(`<div class="big">${p.i}</div>${p.n}`,()=>{
  document.querySelectorAll('#timeline button').forEach(x=>x.classList.toggle('on',x===b));
  $('#tlInfo').innerHTML=`<b>${p.n} (${p.r} rakaat)</b><br>Bermula: ${p.s}<br>Berakhir: ${p.e}`;
 });
 $('#timeline').append(b);if(!i)b.click();
});
const cards=(id,list)=>list.forEach(([i,t,d])=>$(id).append(el('article',`<span class="big">${i}</span><h3>${t}</h3><p>${d}</p>`,'card')));
cards('#why',[['🤲','Mendekatkan diri kepada Allah','Ketika solat, kita berdoa dan memuji Allah.'],['💚','Tanda ketaatan kepada Allah','Kita patuh pada perintah Allah.'],['⏰','Membentuk disiplin diri','Kita belajar menjaga masa.'],['💭','Sentiasa mengingati Allah','Lima kali sehari kita mengingati Allah.'],['😊','Membentuk akhlak yang baik','Solat mengingatkan kita supaya berbuat baik.']]);
cards('#early',[['🕰️','Melatih disiplin','Apabila masuk waktu, kita bersiap untuk solat.'],['💪','Bersungguh-sungguh','Kita rajin melaksanakan perintah Allah.'],['🚫','Tidak melengah-lengahkan solat','Kita solat dahulu supaya tidak terlupa.'],['🎒','Bertanggungjawab','Kita menjaga kewajipan diri sendiri.']]);
[['Berapakah rakaat solat Maghrib?',['2 rakaat','3 rakaat','4 rakaat'],1,'Maghrib ada 3 rakaat.'],
 ['Waktu Subuh berakhir sebelum matahari terbit.',['Betul','Salah'],0,'Subuh berakhir sebelum matahari terbit.'],
 ['Apakah yang patut dilakukan apabila masuk waktu solat?',['Terus bermain','Segera bersiap untuk solat','Tunggu hingga lewat'],1,'Solat pada awal waktu melatih disiplin.']
].forEach(([q,o,a,why],i)=>{
 const box=el('div',`<p><b>${i+1}. ${q}</b></p>`,'card'),fb=el('p');fb.setAttribute('aria-live','polite');
 o.forEach((t,j)=>box.append(button(t,e=>{
  box.querySelectorAll('.opt').forEach(b=>b.classList.remove('ok','no'));
  e.currentTarget.classList.add(j===a?'ok':'no');
  fb.textContent=j===a?`✅ Hebat! ${why}`:'❌ Belum tepat. Cuba lagi!';
 },'opt')));
 box.append(fb);$('#mini').append(box);
});

/* Refleksi (disimpan selama sesi pelayar) */
const QS=['Apakah lima waktu solat fardu yang telah anda pelajari?','Bilakah waktu bermula dan berakhir bagi solat fardu?','Mengapakah kita perlu menunaikan solat pada awal waktu?'];
let saved={a:['','',''],sent:false};
try{saved=JSON.parse(sessionStorage.getItem('refleksi'))||saved}catch(e){}
const save=()=>{try{sessionStorage.setItem('refleksi',JSON.stringify(saved))}catch(e){}};
const areas=QS.map((q,i)=>{
 const l=el('label',`<b>${i+1}. ${q}</b>`,'card');l.style.display='block';
 const t=el('textarea');t.value=saved.a[i];t.oninput=()=>{saved.a[i]=t.value;save()};
 l.append(t);$('#reflect').append(l);return t;
});
const note=m=>{$('#done').textContent=m;$('#done').hidden=!m};
function showSummary(){
 areas.forEach(t=>t.disabled=saved.sent);$('#summary').replaceChildren();
 if(!saved.sent)return;
 QS.forEach((q,i)=>{const c=el('div','','card'),b=el('b'),p=el('p');b.textContent=q;p.textContent=saved.a[i];c.append(b,p);$('#summary').append(c)});
}
$('#reflect').append(
 button('HANTAR',()=>{
  if(saved.a.some(x=>!x.trim()))return note('✏️ Sila jawab ketiga-tiga soalan dahulu.');
  saved.sent=true;save();showSummary();note('🎉 Tahniah! Refleksi anda telah dihantar.');
 },'btn'),
 button('EDIT',()=>{saved.sent=false;save();showSummary();note('✏️ Anda boleh mengubah jawapan sekarang.');areas[0].focus()},'btn alt'),
 button('PADAM',()=>popup('Padam semua jawapan?','Jawapan anda akan dikosongkan.',[['Ya, padam',()=>{saved={a:['','',''],sent:false};areas.forEach(t=>t.value='');save();showSummary();note('🗑️ Jawapan telah dipadam.')}],['Batal']]),'btn alt')
);
showSummary();if(saved.sent)note('🎉 Refleksi anda telah dihantar.');
