(function(){
'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS={g(k,d){try{const v=localStorage.getItem('reg:'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},s(k,v){try{localStorage.setItem('reg:'+k,JSON.stringify(v));}catch(e){}}};
/* ---- parse outline ---- */
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const nodes={}, roots=[];
(function(){const st=[];window.REG_OUTLINE.split('\n').forEach(l=>{if(!l.trim())return;const ind=l.match(/^ */)[0].length/2;const p=l.trim().split('|').map(x=>x.trim());
 const fa=p[0],en=p[1]||'';const isRoot=ind===0;const seg=(isRoot?p[2]:(p[2]&&/^[a-z0-9-]+$/.test(p[2])?p[2]:null))||slug(en.split('(')[0])||'n'+Math.random().toString(36).slice(2,6);
 const id=isRoot?seg:st[ind-1].id+'/'+seg;const nd={id,fa,en,ic:isRoot?p[3]:null,ch:[],par:isRoot?null:st[ind-1]};nodes[id]=nd;st[ind]=nd;st.length=ind+1;if(isRoot)roots.push(nd);else nd.par.ch.push(nd);});})();
const C=window.REG_CONTENT;const IMG={pump:'ic-pump.png',diesel:'ic-diesel.png',valves:'ic-valves.png',compressor:'ic-compressor.png',piping:'ic-piping.png',ro:'ic-ro.png'};
const filled=nd=>!!C[nd.id];
const countAll=nd=>nd.ch.reduce((a,c)=>a+countAll(c),1), countFull=nd=>nd.ch.reduce((a,c)=>a+countFull(c),filled(nd)?1:0);
const allNodes=Object.values(nodes);
/* ---- theme ---- */
const THEMES=['ember','aqua','light','forest','sapphire'];let th=LS.g('th','ember');if(!THEMES.includes(th))th='ember';const applyTh=()=>document.documentElement.setAttribute('data-th',th);applyTh();
/* ---- views ---- */
const app=$('#app');
function crumbs(nd){const a=[];for(let x=nd;x;x=x.par)a.unshift(x);return '<div class="crumb"><a href="#/">خانه</a>'+a.map(x=>' › <a href="#/'+x.id+'">'+esc(x.fa)+'</a>').join('')+'</div>';}
function home(){
 const bk=LS.g('bk',[]).filter(i=>nodes[i]);
 app.innerHTML='<div class="hero"><img src="wordmark.png" alt="ROSTERA — Rostampour Engineering, Reliability &amp; Automation"></div><input class="search" id="q" type="search" placeholder="جست‌وجو: پمپ، NPSH، water hammer …" aria-label="جست‌وجو"><div id="sr"></div>'+
 '<div class="grid">'+roots.map(r=>'<a class="sec" href="#/'+r.id+'"><div class="ic">'+(IMG[r.id]?'<img src="'+IMG[r.id]+'" alt="">':r.ic)+'</div><b>'+esc(r.fa)+'</b><small>'+esc(r.en)+'</small><span class="cnt">'+countFull(r)+' / '+countAll(r)+' صفحه کامل</span></a>').join('')+'</div>'+
 '<div class="card"><h3>⭐ نشان‌شده‌ها</h3>'+(bk.length?bk.map(i=>'<a class="chip" href="#/'+i+'">'+esc(nodes[i].fa)+'</a>').join(' '):'<span class="empty">هنوز چیزی نشان نکرده‌اید.</span>')+'</div>'+
 '<div class="card"><h3>📘 وضعیت دانشنامه</h3><p>'+allNodes.length+' سرفصل تعریف شده؛ '+Object.keys(C).length+' صفحه محتوای کامل دارد. هر کاتالوگ/جزوه‌ای که بدهید به شاخهٔ درست اضافه می‌شود.</p></div>';
 const q=$('#q');q.addEventListener('input',()=>{const t=q.value.trim().toLowerCase();const out=$('#sr');if(t.length<2){out.innerHTML='';return;}
  const hits=allNodes.filter(n=>(n.fa+' '+n.en).toLowerCase().includes(t)||(C[n.id]&&JSON.stringify(C[n.id].s).toLowerCase().includes(t))).slice(0,25);
  out.innerHTML='<div class="card tree">'+(hits.length?hits.map(n=>'<a class="n" href="#/'+n.id+'"><span>'+esc(n.fa)+'</span><small>'+esc(n.en)+'</small></a>').join(''):'<span class="empty">چیزی پیدا نشد.</span>')+'</div>';});
}
function treeHtml(nd){return nd.ch.map(c=>'<a class="n" href="#/'+c.id+'"><span><i class="dot'+(filled(c)?' full':'')+'"></i>'+esc(c.fa)+'</span><small>'+esc(c.en)+'</small></a>'+(c.ch.length?'<div class="kids">'+treeHtml(c)+'</div>':'')).join('');}
let tab='s';
function page(id){
 const nd=nodes[id];if(!nd){home();return;}const ct=C[id];const bk=LS.g('bk',[]);const isB=bk.includes(id);
 let h=crumbs(nd)+'<h2>'+esc(nd.fa)+'<small>'+esc(nd.en)+'</small></h2><div><button id="bkb" aria-pressed="'+isB+'">'+(isB?'⭐ نشان‌شده':'☆ نشان‌گذاری')+'</button> '+(ct?'<span class="chip '+ct.conf+'">اطمینان: '+({high:'بالا',medium:'متوسط',draft:'پیش‌نویس'}[ct.conf]||ct.conf)+'</span>':'<span class="chip draft">در انتظار محتوا</span>')+'</div>';
 if(ct){const tabs=[['s','چکیده'],['l','آموزش'],['d','عمیق']];if(ct.tools)tabs.push(['t','ابزار']);if(ct.q)tabs.push(['q','آزمون']);tabs.push(['n','یادداشت']);if(!tabs.some(t=>t[0]===tab))tab='s';
  h+='<div class="tabs" role="tablist">'+tabs.map(t=>'<button role="tab" data-t="'+t[0]+'" class="'+(tab===t[0]?'on':'')+'">'+t[1]+'</button>').join('')+'</div><div id="tb"></div>';}
 else h+='<div class="card empty">این صفحه آمادهٔ دریافت محتواست.<br>کاتالوگ یا جزوهٔ مربوط به «'+esc(nd.fa)+'» را بفرستید تا کامل شود.</div><div class="card"><h3>یادداشت من</h3><textarea id="nt" rows="4" aria-label="یادداشت"></textarea></div>';
 if(nd.ch.length)h+='<div class="card tree"><h3>زیرشاخه‌ها</h3>'+treeHtml(nd)+'</div>';
 app.innerHTML=h;
 $('#bkb').onclick=()=>{const b=LS.g('bk',[]);const i=b.indexOf(id);i<0?b.push(id):b.splice(i,1);LS.s('bk',b);page(id);};
 if(ct){document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;page(id);});renderTab(id,ct);}
 else{const nt=$('#nt');nt.value=LS.g('note:'+id,'');nt.oninput=()=>LS.s('note:'+id,nt.value);}
}
function renderTab(id,ct){const tb=$('#tb');
 if(tab==='s')tb.innerHTML='<div class="card"><ul>'+ct.s.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>'+src(ct);
 else if(tab==='l')tb.innerHTML='<div class="card">'+ct.l+'</div>';
 else if(tab==='d')tb.innerHTML='<div class="card">'+ct.d+'</div>'+src(ct);
 else if(tab==='t')tb.innerHTML=ct.tools.map(calcHtml).join(''),ct.tools.forEach(calcWire);
 else if(tab==='q')quiz(tb,ct.q);
 else if(tab==='n'){tb.innerHTML='<div class="card"><h3>یادداشت من</h3><textarea id="nt" rows="6" aria-label="یادداشت"></textarea></div>';const nt=$('#nt');nt.value=LS.g('note:'+id,'');nt.oninput=()=>LS.s('note:'+id,nt.value);}}
const src=ct=>ct.src?'<div class="card"><h3>منابع</h3><ul>'+ct.src.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><small>این خلاصهٔ بازنویسی‌شده است؛ برای طراحی نهایی به استاندارد/کاتالوگ رسمی مراجعه شود.</small></div>':'';
function calcHtml(cid){const c=window.REG_CALCS.find(x=>x.id===cid);return '<div class="card calc" id="c-'+cid+'"><h3>🧮 '+c.title+' <small>'+c.en+'</small></h3>'+c.fields.map(f=>'<label for="'+cid+'_'+f[0]+'">'+f[1]+'</label>'+(Array.isArray(f[2])?'<select id="'+cid+'_'+f[0]+'">'+f[2].map(o=>'<option value="'+o[0]+'">'+o[1]+'</option>').join('')+'</select>':'<input id="'+cid+'_'+f[0]+'" type="number" step="any" inputmode="decimal" value="'+f[2]+'">')).join('')+'<div class="res" aria-live="polite"></div></div>';}
function calcWire(cid){const c=window.REG_CALCS.find(x=>x.id===cid),box=$('#c-'+cid);const run=()=>{const v={};c.fields.forEach(f=>v[f[0]]=$('#'+cid+'_'+f[0]).value);let r;try{r=c.run(v);}catch(e){box.querySelector('.res').innerHTML='<div class="note bad">ورودی نامعتبر</div>';return;}
 box.querySelector('.res').innerHTML=r.rows.map(x=>'<div class="r"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')+(r.note?'<div class="note '+r.level+'">'+r.note+'</div>':'');};
 box.addEventListener('input',run);box.addEventListener('change',run);run();}
function quiz(tb,qs){let i=0,sc=0;const show=()=>{if(i>=qs.length){tb.innerHTML='<div class="card"><h3>نتیجه: '+sc+' از '+qs.length+'</h3><button class="pri" id="rs">دوباره</button></div>';$('#rs').onclick=()=>{i=0;sc=0;show();};return;}
 const q=qs[i];tb.innerHTML='<div class="card"><h3>'+(i+1)+'/'+qs.length+'  '+q.q+'</h3>'+q.o.map((o,k)=>'<button class="opt" data-k="'+k+'">'+o+'</button>').join('')+'</div>';
 tb.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;tb.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(+x.dataset.k===q.a)x.classList.add('right');});if(k===q.a)sc++;else b.classList.add('wrong');setTimeout(()=>{i++;show();},900);});};show();}
function fast(){const items=allNodes.filter(filled);let i=LS.g('fi',0)%Math.max(items.length,1);
 app.innerHTML='<div id="fv"></div>';const v=()=>{const nd=items[i],ct=C[nd.id];$('#fv').innerHTML='<div class="crumb">مرور سریع — '+(i+1)+' از '+items.length+'</div><h2>'+esc(nd.fa)+'<small>'+esc(nd.en)+'</small></h2><div class="card"><ul>'+ct.s.map(x=>'<li>'+x+'</li>').join('')+'</ul></div><button id="pv">◀ قبلی</button> <button class="pri" id="nx">بعدی ▶</button> <a class="btn" href="#/'+nd.id+'">باز کردن صفحه</a>';
  $('#pv').onclick=()=>{i=(i-1+items.length)%items.length;LS.s('fi',i);v();};$('#nx').onclick=()=>{i=(i+1)%items.length;LS.s('fi',i);v();};};v();}
function route(){const h=location.hash.replace(/^#\/?/,'');document.querySelectorAll('nav.bottom a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#/'+h||(h===''&&a.getAttribute('href')==='#/')));
 if(h==='fast')fast();else if(h==='tools'){app.innerHTML='<h2>🧮 ابزارها</h2>'+window.REG_CALCS.map(c=>calcHtml(c.id)).join('');window.REG_CALCS.forEach(c=>calcWire(c.id));}
 else if(h==='')home();else page(h);window.scrollTo(0,0);}
window.addEventListener('hashchange',route);
$('#thb').onclick=()=>{th=THEMES[(THEMES.indexOf(th)+1)%THEMES.length];LS.s('th',th);applyTh();};
route();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
$('.foot').innerHTML=(location.hash===''||true)?'<a href="#" id="lo" style="color:var(--ac)">خروج از حساب</a>':'';var lo=document.getElementById('lo');if(lo)lo.onclick=function(e){e.preventDefault();window.REGLogout&&REGLogout();};
window.__REG={nodes,roots};
})();
