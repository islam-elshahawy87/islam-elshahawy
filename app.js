(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var TG='https://t.me/instinct_telegram_bot';
var AV='20261230a';
(function(){var v=document.getElementById('vnum');if(v)v.textContent=AV})();
function tg(t){return TG+'?text='+encodeURIComponent(t)}
function tgBtn(t){return '<a class="tgb" href="'+tg(t)+'">كلمني عن ده</a>'}
var D=null,page='home',view='cards';
var PW=null,SRV=null,SYNC='data.enc',GHREPO='islam-elshahawy87/islam-elshahawy',GHPATH='data.enc',GHSHA=null;
function b64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var LS='amrlocal',MODE='login',KEY=null,SALT=null,IT=200000;
var WK=null;
function kdfWorker(){try{if(WK)return WK===true?false:WK;
 var src="self.onmessage=async function(e){var d=e.data;try{var m=await crypto.subtle.importKey('raw',new TextEncoder().encode(d.pw),'PBKDF2',false,['deriveKey']);var k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:new Uint8Array(d.salt),iterations:d.it,hash:'SHA-256'},m,{name:'AES-GCM',length:256},true,['encrypt','decrypt']);var raw=await crypto.subtle.exportKey('raw',k);self.postMessage({ok:1,raw:Array.from(new Uint8Array(raw))})}catch(err){self.postMessage({ok:0,err:String(err)})}}";
 var w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
 w.onerror=function(){WK=true};WK=w;return w}catch(e){WK=true;return false}}
async function kdfMain(pw,salt,it){var m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:it,hash:'SHA-256'},m,{name:'AES-GCM',length:256},true,['encrypt','decrypt'])}
async function kdf(pw,salt,it){var w=kdfWorker();if(!w)return kdfMain(pw,salt,it);
 var wp=new Promise(function(res,rej){var done=false;
  w.onmessage=function(ev){if(done)return;done=true;var d=ev.data;if(d&&d.ok){crypto.subtle.importKey('raw',new Uint8Array(d.raw),'AES-GCM',true,['encrypt','decrypt']).then(res,rej)}else{rej(new Error('kdf-worker'))}};
  try{w.postMessage({pw:pw,salt:Array.from(new Uint8Array(salt)),it:it})}catch(e){if(!done){done=true;kdfMain(pw,salt,it).then(res,rej)}}});
 var to=new Promise(function(res){setTimeout(function(){res(null)},25000)});
 var r=await Promise.race([wp,to]);
 if(r)return r;WK=true;return kdfMain(pw,salt,it)}
async function dec(key,iv,ct){return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:iv},key,ct)))}
function rawStr(a){return btoa(String.fromCharCode.apply(null,new Uint8Array(a)))}
async function seal(data){var iv=crypto.getRandomValues(new Uint8Array(12));
 var ct=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},KEY,new TextEncoder().encode(JSON.stringify(data)));
 localStorage.setItem(LS,JSON.stringify({salt:rawStr(SALT),iv:rawStr(iv),it:IT,ct:rawStr(ct)}))}
async function after(remember){if(remember)localStorage.setItem('amrk',rawStr(await crypto.subtle.exportKey('raw',KEY)));else localStorage.removeItem('amrk')}
async function setup(pw,remember){SALT=crypto.getRandomValues(new Uint8Array(16));KEY=await kdf(pw,SALT,IT);PW=pw;D={empty:true};await seal(D);await after(remember)}
async function login(pw,remember){try{var L=JSON.parse(localStorage.getItem(LS));SALT=b64(L.salt);IT=L.it;KEY=await kdf(pw,SALT,IT);D=await dec(KEY,b64(L.iv),b64(L.ct));PW=pw;await after(remember);return true}catch(e){return false}}
async function tryStored(){var s=localStorage.getItem('amrk'),l=localStorage.getItem(LS);if(!s||!l)return false;try{var L=JSON.parse(l);SALT=b64(L.salt);IT=L.it;
 KEY=await crypto.subtle.importKey('raw',b64(s),'AES-GCM',true,['encrypt','decrypt']);D=await dec(KEY,b64(L.iv),b64(L.ct));return true}catch(e){return false}}

/* ---------- مزامنة مع السيرفر: نسخة مشفّرة على الريبو ---------- */
function b64u(s){return btoa(unescape(encodeURIComponent(s)))}
function syncTok(){return localStorage.getItem('ghsync')||''}
function stampNum(s){var m=/^(\d{1,2})\/(\d{1,2}) (\d{2}):(\d{2})$/.exec(s||'');if(!m)return 0;var y=new Date().getFullYear();
 return Date.UTC(y,parseInt(m[2],10)-1,parseInt(m[1],10),parseInt(m[3],10)-2,parseInt(m[4],10))}
async function envelope(){var iv=crypto.getRandomValues(new Uint8Array(12));
 var ct=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},KEY,new TextEncoder().encode(JSON.stringify(D)));
 return {app:'islam-dashboard',kind:'sync',v:1,saved_at:D.generated_label||'',stamp:new Date().toISOString(),salt:rawStr(SALT),it:IT,iv:rawStr(iv),ct:rawStr(ct)}}
async function keyFor(env){try{if(env.salt===rawStr(SALT))return KEY;if(!PW)return null;return await kdf(PW,b64(env.salt),env.it||IT)}catch(e){return null}}
async function fetchServer(){try{var r=await fetch(SYNC+'?v='+Date.now(),{cache:'no-store'});if(!r.ok)return null;var t=await r.text();return JSON.parse(t)}catch(e){return null}}
async function pullSync(silent){var env=await fetchServer();if(!env||!env.ct){if(!silent)rfMsg('مفيش نسخة على السيرفر لسه. اعمل «زامن دلوقتي» من تاب نسخة احتياطية.');return}
 var srv=stampNum(env.saved_at),loc=stampNum(D&&D.generated_label);
 if(srv&&loc&&srv<=loc){SRV=null;if(!silent)rfMsg('السيرفر مش أحدث من اللي على الجهاز ('+(env.saved_at||'—')+').');if(page==='backup')render();return}
 var key=await keyFor(env);if(!key){SRV=env;rfMsg('فيه نسخة أحدث على السيرفر ('+(env.saved_at||'—')+'). ادخل بالكود تاني عشان تفتحها.');if(page==='backup')render();return}
 try{var d=await dec(key,b64(env.iv),b64(env.ct));if(!valid(d))throw 0;D=d;await seal(D);SRV=null;var st=$('stamp');if(st)st.textContent='آخر تحديث للبيانات '+(D.generated_label||'—');render();rfMsg('اتفتحت نسخة السيرفر ('+(env.saved_at||'—')+').',1)}
 catch(e){rfMsg('النسخة اللي على السيرفر مش بتتفتح بالكود ده.')}}
async function pushSync(){var b=document.querySelector('[data-sync="push"]');if(b&&b.disabled)return;if(b){b.disabled=true;b.textContent='بيزامن…'}
 try{
  var env=await envelope(),tok=syncTok();
  if(!tok){var blob=new Blob([JSON.stringify(env)],{type:'application/json'}),a=document.createElement('a');
   a.href=URL.createObjectURL(blob);a.download='data.enc';document.body.appendChild(a);a.click();
   setTimeout(function(){try{URL.revokeObjectURL(a.href)}catch(e){}a.remove()},60000);
   bkMsg('bkmsg2','نزّلنا الملف المشفّر (data.enc). ضيف مفتاح النشر من الكارت اللي تحت عشان يتم الرفع لوحده بعد كده.',true);return}
  var api='https://api.github.com/repos/'+GHREPO+'/contents/'+GHPATH;
  var hd={Authorization:'Bearer '+tok,Accept:'application/vnd.github+json'};
  try{var g=await fetch(api+'?ref=main',{headers:hd,cache:'no-store'});if(g.ok){var gj=await g.json();GHSHA=gj.sha}if(g.status===404)GHSHA=null}catch(e){}
  var body={message:'dashboard: sync data '+env.saved_at,content:b64u(JSON.stringify(env)),branch:'main'};
  if(GHSHA)body.sha=GHSHA;
  var r=await fetch(api,{method:'PUT',headers:{Authorization:'Bearer '+tok,Accept:'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok){var t='';try{t=(await r.json()).message||''}catch(e){}
   bkMsg('bkmsg2','الرفع فشل ('+r.status+'). '+t+(r.status===401||r.status===403?' — المفتاح مش شغال أو مش عنده صلاحية كتابة.':''),false);return}
  localStorage.setItem('amrsync',env.saved_at||new Date().toISOString());
  bkMsg('bkmsg2','اتزامن ✓ — النسخة المشفّرة على السيرفر بقت '+env.saved_at+'.',true);render()
 }catch(e){bkMsg('bkmsg2','حصلت مشكلة في المزامنة: '+e,false)}
 finally{var bb=document.querySelector('[data-sync="push"]');if(bb){bb.disabled=false;bb.textContent='زامن دلوقتي'}}}
function syncCard(){var last=localStorage.getItem('amrsync')||'—',tok=!!syncTok();
 return '<div class="card"><div class="ttl">مزامنة مع السيرفر</div>'
 +'<p class="meta">اللي بيترفع نسخة مشفّرة بكودك — السيرفر مش بيشوف غير حروف مشفّرة. تفتحها من أي جهاز بنفس الكود.</p>'
 +'<div class="meta">آخر مزامنة من الجهاز ده: '+esc(last)+'</div>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'
 +'<button class="tgb" data-sync="push" style="padding:10px 16px">زامن دلوقتي</button>'
 +'<button class="tgb" data-sync="pull" style="padding:10px 16px">نزّل نسخة السيرفر</button></div>'
 +'<p id="bkmsg2" class="note" hidden></p>'
 +'<p class="meta" style="margin-top:10px">'+(tok?'مفتاح النشر متسجّل على الجهاز ده ✓':'مفتاح النشر مش متسجّل — المزامنة هتنزّل ملف بدل ما ترفع.')+'</p>'
 +'<input id="ghk" type="password" placeholder="مفتاح النشر (اختياري)" autocomplete="off" style="width:100%;padding:10px;border-radius:10px;border:1px solid #2a2a35;background:#0e0e12;color:inherit;margin-top:6px">'
 +'<button class="tgb" data-sync="key" style="padding:8px 14px;margin-top:8px">حفظ المفتاح</button>'
 +'<p class="note">المفتاح بيتخزن على الجهاز ده بس، ومش بيتبعت للسيرفر. تعمله من GitHub → Settings → Developer settings → Fine-grained tokens → صلاحية Contents: Read and write على ريبو islam-elshahawy.</p></div>'}

function gateMode(){MODE=localStorage.getItem(LS)?'login':'setup';var s=MODE==='setup';$('pw2').hidden=!s;$('gsub').textContent=s?'حدد كود تدخل بيه. 6 حروف على الأقل. مفيش حد هيعرفه غيرك.':'ادخل الكود.';$('gbtn').textContent=s?'حفظ الكود ودخول':'دخول';$('pw').setAttribute('autocomplete',s?'new-password':'current-password')}
function valid(j){return j&&j.app&&Array.isArray(j.projects)&&j.week&&j.totals&&Array.isArray(j.activity)&&Array.isArray(j.followups)&&Array.isArray(j.stale)&&Array.isArray(j.ideas)&&Array.isArray(j.smart)}
async function doImport(file){var m=$('imsg');m.hidden=false;m.className='note';m.textContent='بقرا الملف...';
 try{
  var j=JSON.parse(await file.text());
  if(j&&j.kind==='backup'&&j.data){
   if(!valid(j.data))throw 0;
   D=j.data;await seal(D);
   var n=0,i;
   if(j.files&&j.files.length){for(i=0;i<j.files.length;i++){var bf=j.files[i];
    var bb=b64Blob(bf.b64,bf.type);
    await fAdd({id:bf.id||('f'+Date.now()+Math.random().toString(36).slice(2,8)),proj:bf.proj,name:bf.name,size:bf.size||bb.size,type:bf.type||'',at:bf.at||Date.now(),blob:bb});n++}}
   show();
   if(m){m.className='note';m.textContent='تم استرجاع النسخة — '+((D.projects&&D.projects.length)||0)+' مشروع و'+n+' ملف.'}
   return;
  }
  if(!valid(j))throw 0;D=j;await seal(D);show()
 }catch(e){m.className='err';m.textContent='الملف مش صالح. اختار ملف البيانات أو النسخة الاحتياطية.'}}
function importBox(){return '<div class="card"><div class="ttl">حمّل ملف البيانات أو النسخة الاحتياطية</div><p class="meta">اختار الملف من جهازك (ملف البيانات أو النسخة الاحتياطية اللي نزّلتها من تاب «نسخة احتياطية»). هيتشفّر بالكود بتاعك ويتخزن في المتصفح ده بس، وملفات المشاريع ترجع معاه.</p><input type="file" id="imp" accept=".json,application/json"><p id="imsg" class="note" hidden></p></div>'}
var PAGES=[['home','◎','نظرة عامة'],['plat','▣','المنصات'],['smart','✓','مهام'],['forget','!','ممكن تنساها'],['proj','▦','مشاريع'],['follow','↺','متابعات'],['ideas','✦','أفكار'],['log','≡','النشاط'],['week','▤','الأسبوع'],['backup','⤓','نسخة احتياطية']];
function counts(){var t={open:0,done:0,canc:0,all:0};D.projects.forEach(function(p){p.tasks.forEach(function(k){t.all++;if(k.status==='open')t.open++;else if(k.status==='completed')t.done++;else t.canc++})});return t}
function empty(m){return '<div class="empty">'+esc(m)+'</div>'}
function trBadge(tr){var DASHM='<span style="font-size:11px;font-weight:600;margin-top:3px;display:block;color:var(--mut);opacity:.65">\u2014</span>';if(!tr)return DASHM;var p=tr.pct,d=tr.delta,t='';
 if(p!=null&&Math.abs(p)>=1&&Math.abs(p)<=999){t=(p>0?'\u25b2 +':'\u25bc ')+p+'%'}
 else if(d!=null&&d!==0){t=(d>0?'\u25b2 +':'\u25bc -')+nf(Math.abs(d))+(tr.prev!=null?' من '+nf(tr.prev):'')}
 else if(p===0){t='= 0%'}
 if(!t)return DASHM;var up=t.charAt(0)==='\u25b2';
 return '<span style="font-size:11px;font-weight:600;margin-top:3px;display:block;color:'+(up?'#7ee2a8':'#ff9b9b')+'">'+t+'</span>'}
function stat(n,l,tr,win){return '<div class="stat"><b>'+n+'</b><span>'+esc(l)+'</span>'+(win?'<span class="win">'+esc(win)+'</span>':'')+trBadge(tr)+'</div>'}
function badge(s){return s==='open'?'<span class="badge b-open">مفتوحة</span>':s==='completed'?'<span class="badge b-done">خلصت</span>':'<span class="badge">ملغية</span>'}
function saveLocal(){if(!KEY)return;seal(D).catch(function(){})}
function reCount(){D.projects.forEach(function(p){var o=0,d=0,c=0;p.tasks.forEach(function(k){if(k.status==='open')o++;else if(k.status==='completed')d++;else c++});p.total=p.tasks.length;p.open=o;p.done=d;p.canceled=c})}
function sheet(pi,ti){var p=D.projects[pi],t=ti>-1?p.tasks[ti]:null;
 var inp='width:100%;padding:10px;border-radius:10px;border:1px solid #2a2a35;background:#0e0e12;color:inherit;margin-bottom:8px';
 var h='<div style="position:fixed;inset:0;background:#0009;z-index:99;display:flex;align-items:flex-end"><div id="shBox" style="background:#14141b;border:1px solid #2a2a35;border-radius:16px 16px 0 0;padding:16px;width:100%;max-width:520px;margin:0 auto">'
 +'<div class="ttl" style="margin-bottom:10px">'+(t?'تعديل مهمة':'مهمة جديدة')+'</div>'
 +'<input id="shT" placeholder="اسم المهمة" value="'+esc(t?t.title:'')+'" style="'+inp+'">'
 +'<select id="shP" style="'+inp+'">'+D.projects.map(function(x,i){return '<option value="'+i+'"'+(i===pi?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select>'
 +'<select id="shS" style="'+inp+'">'
 +'<option value="open"'+(t&&t.status==='open'?' selected':'')+'>شغال</option>'
 +'<option value="paused"'+(t&&t.status==='paused'?' selected':'')+'>متوقف</option>'
 +'<option value="completed"'+(t&&t.status==='completed'?' selected':'')+'>خلص</option></select>'
 +'<div style="display:flex;gap:8px"><button id="shOk" class="tgb" style="flex:1;padding:12px">حفظ</button>'
 +(t?'<button id="shDel" class="tgb" style="padding:12px;color:#ff8a8a">حذف</button>':'')
 +'<button id="shNo" class="tgb" style="padding:12px">إلغاء</button></div></div></div>';
 var d=document.createElement('div');d.innerHTML=h;document.body.appendChild(d);
 d.querySelector('#shNo').onclick=function(){d.remove()};
 d.querySelector('#shOk').onclick=function(){var title=d.querySelector('#shT').value.trim();if(!title){d.querySelector('#shT').focus();return}
  var np=+d.querySelector('#shP').value,st=d.querySelector('#shS').value;
  if(t){if(np!==pi){D.projects[pi].tasks.splice(ti,1);t.title=title;t.status=st;D.projects[np].tasks.push(t)}else{t.title=title;t.status=st}}
  else{D.projects[np].tasks.push({id:'local-'+Date.now(),title:title,status:st,owner:'user',age:''})}
  reCount();saveLocal();d.remove();render()};
 var dl=d.querySelector('#shDel');if(dl)dl.onclick=function(){D.projects[pi].tasks.splice(ti,1);reCount();saveLocal();d.remove();render()}}
document.addEventListener('click',function(e){if(!e.target.closest)return;
 var a=e.target.closest('[data-add]');if(a){e.preventDefault();sheet(+a.getAttribute('data-add'),-1);return}
 var b=e.target.closest('[data-edit]');if(b){e.preventDefault();var q=b.getAttribute('data-edit').split(':');sheet(+q[0],+q[1])}});
var PL=null,PLERR=false;
try{PL=JSON.parse(localStorage.getItem('amrplat'))}catch(e){}
function loadPlat(){return fetch('platforms.json?v='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){PL=j;PLERR=false;try{localStorage.setItem('amrplat',JSON.stringify(j))}catch(e){}}).catch(function(){PLERR=true}).then(function(){if(!$('shell').hidden&&(page==='plat'||D.empty))render()})}
function nf(v){return v==null?'—':Number(v).toLocaleString('en-US')}
function sumOf(vs,k){var t=0;for(var i=0;i<vs.length;i++){if(vs[i][k]==null)return null;t+=vs[i][k]}return t}
var PN={youtube:'يوتيوب',instagram:'انستجرام',tiktok:'تيك توك',facebook:'فيسبوك'};
var PU={youtube:'https://www.youtube.com/@leh_bnsal',instagram:'https://www.instagram.com/leh.bnsal/',tiktok:'https://www.tiktok.com/@islammagdy8216',facebook:'https://www.facebook.com/101998085333030'};
var PD={youtube:'youtube://www.youtube.com/@leh_bnsal'};
function openBtn(k){var w=PU[k],d=PD[k]||'';return '<a href="'+(d||w)+'"'+(d?' data-web="'+w+'"':' target="_blank"')+' rel="noopener" style="display:block;text-align:center;margin-top:10px;padding:10px;border-radius:12px;border:1px solid #2a2a35;background:#16161d;color:inherit;text-decoration:none;font-weight:600;font-size:14px">افتح '+PN[k]+'</a>'}
function platCards(){if(!PL)return '<h2>المنصات</h2>'+empty(PLERR?'مقدرتش أجيب أرقام المنصات ومفيش نسخة محفوظة.':'بجيب الأرقام...');
 var age=(Date.now()-Date.parse(PL.generated_at))/36e5,old=age>5;
 var h='<h2>المنصات</h2>'+((PLERR||!navigator.onLine)?'<p class="note">النت مقطوع أو الملف مش متاح، دي آخر نسخة محفوظة</p>':'')+(old?'<div class="stale" style="margin:8px 0">آخر قراءة من '+Math.floor(age)+' ساعة. الأرقام ممكن تكون قديمة.</div>':'');
 ['youtube','instagram','tiktok','facebook'].forEach(function(k){var p=PL.platforms[k];if(!p)return;
  h+='<div class="card"><div class="row"><span class="ttl">'+PN[k]+'</span>'+(p.status==='ok'?'<span class="badge b-done">اتقرا</span>':(p.status==='partial'?'<span class="badge b-done">جزئي</span>':'<span class="badge">'+(p.status==='not_collected'?'لسه ما اتقراش':'فشلت القراءة')+'</span>'))+'</div>'
  +'<div class="meta">آخر قراءة: '+esc(p.read_at||'—')+'</div>'
  +'<div class="meta" style="opacity:.6">السهم جنب الرقم مقارنة بالقراءة اللي قبلها — «—» معناها مفيش قراءة قديمة للمقارنة لسه.</div>'
  if(p.status==='failed'||p.status==='not_collected'){h+='<div class="meta">'+esc(p.note||'')+'</div></div>';return}
  var vs=p.videos||[],tt=p.totals||{};
  var T=p.trend||{},PR=T.prev||{},DL=T.delta||{};
  function mt(pk,prevk){if(T[pk]==null&&DL[pk]==null)return null;return {pct:T[pk],delta:DL[pk],prev:PR[prevk]}}
  var W30='آخر 30 يوم',WT='إجمالي',WN='دلوقتي',NAW='مش متاح',DASH='—',g='';
  var cnt=(tt.video_count!=null)?tt.video_count:(vs.length||null);
  function folCard(){return (p.followers==null&&p.followers_display)?stat(esc(p.followers_display),'متابعين (تقريبي)',mt('followers','followers'),WN):stat(nf(p.followers),'متابعين',mt('followers','followers'),WN)}
  function cmtCard(v,lbl,win,tr){return '<div class="stat"><span class="lb">'+esc(lbl)+': '+(v==null?DASH:nf(v))+'</span><span class="win">'+esc(win)+'</span>'+trBadge(tr)+'</div>'}
  if(k==='youtube'){g=stat(nf(tt.views_30d),'مشاهدات',mt('views','views_30d'),W30)+folCard()
   +stat(nf(tt.likes_30d),'لايكات',mt('likes','likes_30d'),W30)
   +stat(tt.subs_gained_30d==null?DASH:nf(tt.subs_gained_30d),'مشتركين جداد',mt('net','net'),W30)
   +stat(cnt==null?DASH:nf(cnt),'فيديو',mt('count','count'),WT)
   +cmtCard(tt.comments_30d,'كومنتات',W30,mt('comments','comments'));}
  else if(k==='facebook'){var nfv=tt.net_followers_30d;g=stat(nf(tt.views_30d),'مشاهدات',mt('views','views_30d'),W30)+folCard()
   +stat(nf(tt.engagement_30d),'تفاعل',mt('engagement','engagement_30d'),W30)
   +stat(nfv==null?DASH:(nfv>0?'+':'')+nf(nfv),'صافي المتابعين',mt('net','net'),W30)
   +stat(vs.length?nf(vs.length):DASH,'ريلز',mt('count','count'),WT)
   +cmtCard(vs.length?sumOf(vs,'comments'):null,'كومنتات الريلز',WT,mt('comments','comments'));}
  else if(k==='instagram'){g=stat(nf(tt.views_30d),'مشاهدات',mt('views','views_30d'),W30)+folCard()
   +stat(nf(tt.likes_30d),'لايكات',mt('likes','likes_30d'),W30)
   +stat(DASH,'صافي المتابعين',mt('net','net'),NAW)
   +stat(cnt==null?DASH:nf(cnt),'ريلز',mt('count','count'),WT)
   +cmtCard(tt.comments_30d,'كومنتات',W30,mt('comments','comments'));}
  else{var tv2=vs.length?sumOf(vs,'views'):null;var lk=k==='tiktok'?p.likes_total:(vs.length?sumOf(vs,'likes'):null);g=stat(nf(tv2),'مشاهدات'+(vs.length?' ('+vs.length+' فيديو)':''),mt('views','views_30d'),WT)+folCard()
   +stat(nf(lk),k==='tiktok'?'لايكات الحساب':'لايكات',mt('likes','likes_30d'),WT)
   +stat(DASH,'صافي المتابعين',mt('net','net'),NAW)
   +stat(cnt==null?DASH:nf(cnt),k==='instagram'?'ريلز':'فيديو',mt('count','count'),WT)
   +cmtCard(null,'كومنتات',NAW);}
  h+='<div class="grid" style="margin-top:10px">'+g+'</div>';
  if(k==='instagram'&&tt.lifetime_views!=null)h+='<p class="note">إجمالي مشاهدات الـ'+(vs.length||'')+' ريلز: '+nf(tt.lifetime_views)+'</p>';
  if(k==='youtube'&&tt.channel_views!=null)h+='<p class="note">إجمالي مشاهدات القناة: '+nf(tt.channel_views)+'</p>';
  h+=(vs.length?'<details><summary class="meta" style="margin-top:8px">كل فيديو على حدة</summary>':'<details hidden>')+vs.map(function(v){return '<div class="task"><span class="dot"></span><span style="flex:1">'+esc(v.title||v.id)+(v.published?'<div class="meta">'+esc(v.published)+'</div>':'')+'</span><span class="age" style="text-align:left">'+nf(v.views)+' مشاهدة'+(v.likes!==undefined||v.comments!==undefined?'<br>'+nf(v.likes)+' لايك · '+nf(v.comments)+' كومنت':'')+'</span></div>'}).join('')+'</details>'+((T.window&&(k==='youtube'||k==='facebook'))?'<p class="note">'+esc(T.window)+'</p>':'')+(p.note||p.likes_note?'<p class="note">'+esc(p.note||p.likes_note)+'</p>':'')+openBtn(k)+'</div>'});
 return h+'<p class="note">"—" معناها الرقم مش متاح من المصدر. مفيش أي رقم متقدّر.</p>'}

/* ---------- ملفات المشاريع: على الجهاز ده بس (IndexedDB) ---------- */
var FDB='amrfiles',FSTORE='files',_fdb=null,_fpi=null;
function fdb(){if(_fdb)return _fdb;_fdb=new Promise(function(res,rej){
 if(!window.indexedDB){rej(new Error('no idb'));return}
 var r=indexedDB.open(FDB,1);
 r.onupgradeneeded=function(){var d=r.result;if(!d.objectStoreNames.contains(FSTORE)){var st=d.createObjectStore(FSTORE,{keyPath:'id'});st.createIndex('proj','proj',{unique:false})}};
 r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}});return _fdb}
function fTx(mode,fn){return fdb().then(function(d){return new Promise(function(res,rej){
 var t=d.transaction(FSTORE,mode),st=t.objectStore(FSTORE),q=fn(st);
 t.oncomplete=function(){res(q&&q.result)};t.onerror=function(){rej(t.error)}})})}
function fList(proj){return fTx('readonly',function(st){return st.index('proj').getAll(proj)})}
function fAdd(rec){return fTx('readwrite',function(st){return st.put(rec)})}
function fDel(id){return fTx('readwrite',function(st){return st.delete(id)})}
function fGet(id){return fTx('readonly',function(st){return st.get(id)})}
function fAll(){return fTx('readonly',function(st){return st.getAll()})}
function blobB64(b){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){var s=String(r.result);res(s.slice(s.indexOf(',')+1))};r.onerror=rej;r.readAsDataURL(b)})}
function b64Blob(s,t){var bin=atob(s),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:t||'application/octet-stream'})}
function bkMsg(id,t,ok){var m=document.getElementById(id);if(!m)return;m.hidden=false;m.className=ok?'note':'err';m.textContent=t}
async function bkExport(){
 bkMsg('bkmsg','بجهز الملف...',true);
 try{
  var rows=await fAll(),files=[],i;
  for(i=0;i<rows.length;i++){var f=rows[i];files.push({id:f.id,proj:f.proj,name:f.name,size:f.size,type:f.type,at:f.at,b64:await blobB64(f.blob)})}
  var doc={app:'islam-dashboard',kind:'backup',v:1,exported_at:new Date().toISOString(),data:D,files:files};
  var blob=new Blob([JSON.stringify(doc)],{type:'application/json'});
  var d=new Date(),p2=function(n){return (n<10?'0':'')+n};
  var st=''+d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+'-'+p2(d.getHours())+p2(d.getMinutes());
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='islam-dashboard-backup-'+st+'.json';
  document.body.appendChild(a);a.click();
  setTimeout(function(){try{URL.revokeObjectURL(a.href)}catch(e){}a.remove()},60000);
  bkMsg('bkmsg','تم — الملف فيه '+files.length+' ملف و'+((D&&D.projects)?D.projects.length:0)+' مشروع.',true);
 }catch(err){bkMsg('bkmsg','مقدرتش أعمل النسخة: '+(err&&err.message?err.message:'خطأ'),false)}
}
async function bkImport(file){
 bkMsg('bkimsg','بسترجع...',true);
 try{
  var j=JSON.parse(await file.text());
  var data=(j&&j.kind==='backup')?j.data:j;
  if(!valid(data))throw new Error('الملف مش نسخة احتياطية صالحة.');
  D=data;await seal(D);
  var n=0,i;
  if(j&&j.files&&j.files.length){for(i=0;i<j.files.length;i++){var f=j.files[i];
   var blob=b64Blob(f.b64,f.type);
   await fAdd({id:f.id||('f'+Date.now()+Math.random().toString(36).slice(2,8)),proj:f.proj,name:f.name,size:f.size||blob.size,type:f.type||'',at:f.at||Date.now(),blob:blob});n++}}
  page='backup';show();render();
  bkMsg('bkimsg','تم الاسترجاع — رجع '+((D.projects&&D.projects.length)||0)+' مشروع و'+n+' ملف.',true);
 }catch(err){bkMsg('bkimsg','مقدرتش أسترجع: '+(err&&err.message?err.message:'خطأ'),false)}
}
async function changeCode(){
 var o=$('ckOld').value,n1=$('ckNew').value,n2=$('ckNew2').value;
 if(!o){bkMsg('ckmsg','اكتب الكود القديم.',false);return}
 if(!n1||n1.length<6){bkMsg('ckmsg','الكود الجديد لازم 6 حروف على الأقل.',false);return}
 if(n1!==n2){bkMsg('ckmsg','الكودين الجداد مش زي بعض.',false);return}
 bkMsg('ckmsg','بغيّر الكود...',true);
 try{
  var L=JSON.parse(localStorage.getItem(LS));
  var oldKey=await kdf(o,b64(L.salt),L.it);
  await dec(oldKey,b64(L.iv),b64(L.ct));
  SALT=crypto.getRandomValues(new Uint8Array(16));IT=L.it;
  KEY=await kdf(n1,SALT,IT);
  await seal(D);
  if(localStorage.getItem('amrk')){try{localStorage.setItem('amrk',rawStr(await crypto.subtle.exportKey('raw',KEY)))}catch(e){}}
  $('ckOld').value='';$('ckNew').value='';$('ckNew2').value='';
  bkMsg('ckmsg','تم تغيير الكود. البيانات والملفات زي ما هي.',true);
 }catch(err){bkMsg('ckmsg','الكود القديم غلط — مفيش تغيير.',false)}
}
function fsz(n){if(n==null)return '—';if(n<1024)return n+' بايت';if(n<1048576){var k=n/1024;return (k<10?k.toFixed(1):Math.round(k))+' كيلوبايت'}return (n/1048576).toFixed(1)+' ميجا'}
function fBlock(pi){return '<div class="flbox"><div class="flh"><span class="flt">ملفات المشروع</span><button class="tgb fadd" data-fadd="'+pi+'">إضافة ملف</button></div>'
 +'<p class="note fln">الملفات دي محفوظة على الجهاز ده بس — مش بتترفع على أي سيرفر ومش بتتزامن مع أجهزتك التانية.</p>'
 +'<div class="fll" data-fll="'+pi+'"><span class="meta">…</span></div></div>'}
function fPaint(pi){var box=document.querySelector('[data-fll="'+pi+'"]');if(!box||!D||!D.projects[pi])return;
 fList(D.projects[pi].name).then(function(rows){if(!box.isConnected)return;
  if(!rows||!rows.length){box.innerHTML='<span class="meta">مفيش ملفات على المشروع ده.</span>';return}
  rows.sort(function(a,b){return (b.at||0)-(a.at||0)});
  box.innerHTML=rows.map(function(f){return '<div class="flr"><div class="fli"><span class="flname">'+esc(f.name)+'</span><span class="meta">'+fsz(f.size)+'</span></div>'
   +'<span class="fla"><button class="tgb" data-fopen="'+esc(f.id)+'">فتح</button><button class="tgb del" data-fdel="'+esc(f.id)+'">مسح</button></span></div>'}).join('')}
 ).catch(function(){box.innerHTML='<span class="meta">مقدرتش أقرأ الملفات على الجهاز ده.</span>'})}
function fPaintAll(){if(page!=='proj'||!D||!D.projects)return;D.projects.forEach(function(p,i){if(document.querySelector('[data-fll="'+i+'"]'))fPaint(i)})}
function fInput(){var i=document.getElementById('fimp');if(i)return i;
 i=document.createElement('input');i.type='file';i.id='fimp';i.multiple=true;i.hidden=true;i.style.display='none';document.body.appendChild(i);return i}
document.addEventListener('click',function(e){
 var a=e.target.closest?e.target.closest('[data-fadd]'):null;
 if(a){_fpi=+a.getAttribute('data-fadd');var inp=fInput();try{inp.value=''}catch(x){}inp.click();return}
 var o=e.target.closest?e.target.closest('[data-fopen]'):null;
 if(o){fGet(o.getAttribute('data-fopen')).then(function(f){if(!f)return;
  var u=URL.createObjectURL(f.blob),link=document.createElement('a');
  var view=/^image\/|^application\/pdf$|^text\/plain$/.test(f.type||'');
  link.href=u;link.rel='noopener';
  if(view){link.target='_blank'}else{link.download=f.name}
  document.body.appendChild(link);link.click();
  setTimeout(function(){try{URL.revokeObjectURL(u)}catch(x){}link.remove()},60000)});return}
 var d=e.target.closest?e.target.closest('[data-fdel]'):null;
 if(d){if(!confirm('تمسح الملف ده من الجهاز؟'))return;fDel(d.getAttribute('data-fdel')).then(function(){fPaintAll()}).catch(function(){alert('مقدرتش أمسح الملف.')});return}
});
document.addEventListener('change',function(e){
 if(!e.target||e.target.id!=='fimp')return;
 var fl=e.target.files;if(!fl||!fl.length)return;
 var pi=_fpi,proj=(D&&D.projects&&D.projects[pi])?D.projects[pi].name:null;
 if(proj==null)return;
 var arr=[],i;for(i=0;i<fl.length;i++)arr.push(fl[i]);
 Promise.all(arr.map(function(f){return fAdd({id:'f'+Date.now()+Math.random().toString(36).slice(2,8),proj:proj,name:f.name,size:f.size,type:f.type||'',at:Date.now(),blob:f})}))
  .then(function(){fPaint(pi)})
  .catch(function(){alert('مقدرتش أحفظ الملف. يمكن المساحة على الجهاز خلصت.')});
 try{e.target.value=''}catch(x){}
});

var TQ='';
function nq(s){return String(s==null?'':s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim()}
function tRes(q){
 if(!q||!D||!D.projects)return '';
 var n=nq(q),out=[],tot=0;
 D.projects.forEach(function(p,pi){
  if(!p.tasks||!p.tasks.length)return;
  var pm=nq(p.name||'').indexOf(n)>=0;
  p.tasks.forEach(function(k,ki){
   if(pm||nq(k.title||'').indexOf(n)>=0){tot++;if(out.length<150)out.push([p,pi,k,ki])}
  });
 });
 if(!tot)return '<div class="card"><p class="meta">مفيش نتيجة لـ «'+esc(q)+'». جرّب كلمة أقل، أو جزء من اسم المشروع.</p></div>';
 var rows=out.map(function(x){var p=x[0],k=x[2],st=k.status==='open'?(k.age||''):k.status==='paused'?'متوقفة':k.status==='completed'?'خلصت':'';
  return '<div class="srow" data-edit="'+x[1]+':'+x[3]+'"><div class="st">'+esc(k.title)+'</div><div class="sp">'+esc(p.name)+(st?' · '+esc(st):'')+'</div></div>'}).join('');
 return '<div class="card"><div class="row"><span class="ttl">'+nf(tot)+' نتيجة</span>'+(tot>out.length?'<span class="badge">أول '+nf(out.length)+'</span>':'')+'</div>'+rows+'</div>';
}
function sBox(){return '<div class="sbox"><input id="tq" type="search" inputmode="search" autocomplete="off" placeholder="دوّر على مهمة أو مشروع…" value="'+esc(TQ)+'"><button class="tgb" data-tqclr="1"'+(TQ?'':' hidden')+'>مسح</button></div>'}
var R={
plat:platCards,
backup:function(){var np=0,nt=0;if(D&&D.projects){np=D.projects.length;D.projects.forEach(function(p){nt+=p.tasks.length})}
  return '<h2>نسخة احتياطية</h2>'
  +'<p class="note">الكود بتاعك هو مفتاح التشفير. لو نسيته مفيش طريقة نرجّع البيانات من غيره — النسخة الاحتياطية هي الطريقة الوحيدة.</p>'
  +'<div class="card"><div class="ttl">تنزيل نسخة احتياطية</div><p class="meta">ملف واحد فيه بياناتك ('+nf(np)+' مشروع · '+nf(nt)+' مهمة) وكل ملفات المشاريع اللي على الجهاز ده.</p><button class="tgb" data-bkexp="1" style="padding:10px 16px">تنزيل النسخة</button><p id="bkmsg" class="note" hidden></p></div>'
  +syncCard()
  +'<div class="card"><div class="ttl">استرجاع من نسخة احتياطية</div><p class="meta">اختار الملف اللي نزّلته قبل كده — بيرجّع المشاريع والمهام والملفات زي ما كانوا.</p><button class="tgb" data-bkimp="1" style="padding:10px 16px">استرجاع</button><input type="file" id="bkimp" accept=".json,application/json" hidden><p id="bkimsg" class="note" hidden></p></div>'
  +'<div class="card"><div class="ttl">تغيير الكود</div><p class="meta">الكود القديم، وبعده الكود الجديد مرتين. البيانات والملفات اللي على الجهاز بتفضل زي ما هي.</p>'
  +'<input id="ckOld" type="password" placeholder="الكود القديم" autocomplete="current-password" style="width:100%;padding:10px;border-radius:10px;border:1px solid #2a2a35;background:#0e0e12;color:inherit;margin-bottom:8px">'
  +'<input id="ckNew" type="password" placeholder="الكود الجديد" autocomplete="new-password" style="width:100%;padding:10px;border-radius:10px;border:1px solid #2a2a35;background:#0e0e12;color:inherit;margin-bottom:8px">'
  +'<input id="ckNew2" type="password" placeholder="الكود الجديد تاني" autocomplete="new-password" style="width:100%;padding:10px;border-radius:10px;border:1px solid #2a2a35;background:#0e0e12;color:inherit;margin-bottom:8px">'
  +'<button class="tgb" data-ckchg="1" style="padding:10px 16px">تغيير الكود</button><p id="ckmsg" class="note" hidden></p></div>'
  +'<p class="note">الملف بيتخزن على جهازك بس. احتفظ بيه في مكان آمن — أي حد معاه الملف يقدر يقرا اللي فيه.</p>'},
 home:function(){var c=counts(),pr=D.projects.filter(function(p){return p.total&&!p.arch});
 return '<h2>نظرة عامة</h2><div class="grid">'+stat(pr.length,'مشاريع')+stat(c.all,'مهام مسجّلة')+stat(c.open,'مفتوحة')+stat(c.done,'خلصت')+stat(D.followups.length,'مستنية ردك')+stat(D.stale.length,'من غير حركة 48 ساعة+')+'</div><p class="note">'+esc(D.source)+'</p>'
 +'<h2>المشاريع المفتوحة</h2>'+(pr.filter(function(p){return p.open}).sort(function(a,b){return b.open-a.open}).map(function(p){return '<div class="card"><div class="row"><span class="ttl">'+esc(p.name)+'</span><span class="badge b-open">'+p.open+' مفتوحة</span></div><div class="meta">آخر حركة: '+esc(p.last_label||'غير معروف')+'</div>'+tgBtn('بخصوص مشروع: '+p.name+' — ')+'</div>'}).join('')||empty('مفيش مشاريع مفتوحة'))},
smart:function(){return '<h2>المهام الذكية</h2>'+(D.smart.length?D.smart.map(function(s){return '<div class="card'+(s.k==='wait'?' hi':'')+'"><div class="row"><span class="ttl">'+esc(s.title)+'</span><span class="badge '+(s.k==='wait'?'b-wait':'b-stale')+'">'+(s.k==='wait'?'مستنية ردك':'واقفة')+'</span></div><div class="meta">'+esc(s.project)+' · '+esc(s.why)+'</div></div>'}).join(''):empty('مفيش مهام محتاجة تدخل دلوقتي'))},
forget:function(){return '<h2>حاجات ممكن تنساها</h2><p class="note">مهام مفتوحة مفيش عليها حركة 48 ساعة أو أكتر.</p>'+(D.stale.length?D.stale.map(function(s){return '<div class="card"><div class="row"><span class="ttl">'+esc(s.title)+'</span><span class="badge b-stale">'+esc(s.age)+'</span></div><div class="meta">'+esc(s.project)+'</div></div>'}).join(''):empty('مفيش حاجة واقفة'))},
proj:function(){var pr=D.projects.filter(function(p){return p.total});
 var h='<h2>المشاريع</h2>'+sBox()+'<div id="tres">'+tRes(TQ)+'</div><div id="pwrap"'+(TQ?' hidden':'')+'><div class="seg"><button data-v="cards" class="'+(view==='cards'?'on':'')+'">كروت</button><button data-v="kan" class="'+(view==='kan'?'on':'')+'">كانبان</button></div>';
 if(view==='kan'){var cols=[['open','مفتوحة'],['completed','خلصت']];
  return h+'<div class="kan">'+cols.map(function(c){var items=[];pr.forEach(function(p){var pi=D.projects.indexOf(p);p.tasks.forEach(function(k,ki){if(k.status===c[0])items.push([p,k,pi,ki])})});
   return '<div><h3>'+c[1]+' ('+items.length+')</h3>'+(items.slice(0,25).map(function(x){return '<div class="k" data-edit="'+x[2]+':'+x[3]+'" style="cursor:pointer">'+esc(x[1].title)+'<div class="meta">'+esc(x[0].name)+'</div></div>'}).join('')||empty('فاضي'))+(items.length>25?'<p class="note">و'+(items.length-25)+' كمان</p>':'')+'</div>'}).join('')+'</div>'+'</div>'}
 return h+pr.map(function(p){var pi=D.projects.indexOf(p);var pct=p.total?Math.round(p.done/p.total*100):0;
  return '<div class="card"><details><summary><div class="row"><span class="ttl">'+esc(p.name)+'</span><span class="badge">'+p.total+' مهمة</span></div><div class="bar"><i style="width:'+pct+'%"></i></div><div class="meta">'+p.open+' مفتوحة · '+p.done+' خلصت'+(p.canceled?' · '+p.canceled+' ملغية':'')+' · آخر حركة '+esc(p.last_label||'؟')+'</div>'+tgBtn('بخصوص مشروع: '+p.name+' — ')+'</summary>'
  +p.tasks.map(function(k,ki){return '<div class="task '+(k.status==='completed'?'done':k.status==='open'?'':'canc')+'" data-edit="'+pi+':'+ki+'" style="cursor:pointer"><span class="dot"></span><span style="flex:1">'+esc(k.title)+'</span><span class="age">'+(k.status==='open'?esc(k.age):k.status==='paused'?'متوقفة':k.status==='completed'?'خلصت':'')+'</span></div>'}).join('')
  +fBlock(pi)
  +'<div style="padding:8px 0"><button class="tgb" data-add="'+pi+'" style="padding:8px 14px">+ مهمة</button></div></details></div>'}).join('')+'</div>'},
follow:function(){return '<h2>المتابعات</h2><p class="note">مهام مفتوحة شغّالة عندك إنت.</p>'+(D.followups.length?D.followups.map(function(s){return '<div class="card hi"><div class="row"><span class="ttl">'+esc(s.title)+'</span><span class="badge b-wait">'+esc(s.age)+'</span></div><div class="meta">'+esc(s.project)+'</div></div>'}).join(''):empty('مفيش متابعات'))},
ideas:function(){return '<h2>الأفكار</h2>'+(D.ideas.length?D.ideas.map(function(s){return '<div class="card"><div class="row"><span class="ttl">'+esc(s.title)+'</span>'+badge(s.status)+'</div>'+(s.note?'<div class="meta">'+esc(s.note)+'</div>':'')+'</div>'}).join(''):empty('مفيش أفكار مسجّلة'))},
log:function(){return '<h2>سجل النشاط</h2><p class="note">آخر '+D.activity.length+' حركة خلال 14 يوم.</p>'+(D.activity.length?'<div class="tl">'+D.activity.map(function(a){return '<div class="ev"><div class="t">'+esc(a.at_h)+' · '+esc(a.project)+'</div><div class="x">'+esc(a.text)+'</div></div>'}).join('')+'</div>':empty('مفيش نشاط'))},
week:function(){var w=D.week||{};var to=w.top_open||null,tm=w.top_move||null;
 var dash='—';
 function nn(v){return (v==null||isNaN(v))?dash:nf(v)}
 return '<div class="week"><h2>الأسبوع: آخر 7 أيام</h2><div class="grid">'+stat(nn(w.closed),'مهام اتقفلت')+stat(nn(w.moves),'حركات اتسجلت')+'</div>'
 +'<div class="card"><div class="meta">أعلى مشروع مفتوح</div><div class="ttl">'+(to&&to.name?esc(to.name):dash)+'</div><div class="meta">'+nn(to?to.n:null)+' مفتوحة (الرقم شامل شغل قديم)</div></div>'
 +'<div class="card"><div class="meta">أكتر مشروع اتحرك</div><div class="ttl">'+(tm&&tm.name?esc(tm.name):dash)+'</div><div class="meta">'+nn(tm?tm.n:null)+' حركات</div></div>'
 +'<h2>كارت الأسبوع</h2><canvas id="cv" width="1080" height="1350"></canvas><a class="btn" id="dl" download="islam-elshahawy-week.png">تحميل الكارت (1080×1350)</a><h2>تحديث البيانات</h2>'+importBox()+'</div>'},
};
function drawCard(){var cv=$('cv');if(!cv)return;var x=cv.getContext('2d'),w=D.week||{},c=counts();
 var to=w.top_open||{},tm=w.top_move||{};
 x.fillStyle='#0a0c11';x.fillRect(0,0,1080,1350);x.direction='rtl';x.textAlign='right';
 x.fillStyle='#12161f';x.fillRect(900,70,110,110);x.fillStyle='#b9a7ff';x.font='italic 800 80px sans-serif';x.textAlign='center';x.fillText('I',955,150);
 x.textAlign='right';x.fillStyle='#e9eaf2';x.font='700 54px sans-serif';x.fillText('حصيلة الأسبوع',860,130);
 x.fillStyle='#8b90a3';x.font='30px sans-serif';x.fillText('آخر 7 أيام · من '+(w.start||'—')+' لحد '+(D.generated_label||'').slice(0,5),860,175);
 function box(i,n,l,sub){var xx=1010-(i%2)*500,y=260+Math.floor(i/2)*270;x.fillStyle='#141821';x.fillRect(xx-460,y,460,240);
  x.fillStyle='#b9a7ff';x.font='700 110px sans-serif';x.fillText(String(n),xx-30,y+130);x.fillStyle='#e9eaf2';x.font='34px sans-serif';x.fillText(l,xx-30,y+185);
  if(sub){x.fillStyle='#8b90a3';x.font='24px sans-serif';x.fillText(sub,xx-30,y+222)}}
 box(0,w.closed==null?'—':w.closed,'مهام اتقفلت');box(1,w.moves==null?'—':w.moves,'حركات اتسجلت');box(2,c.open,'مفتوحة دلوقتي','الرقم شامل شغل قديم');box(3,D.followups.length,'مستنية ردك');
 x.fillStyle='#8b90a3';x.font='30px sans-serif';x.fillText('أعلى مشروع مفتوح',1010,860);x.fillStyle='#e9eaf2';x.font='700 44px sans-serif';x.fillText((to.name||'—')+' ('+(to.n==null?'—':to.n)+')',1010,915);
 x.fillStyle='#8b90a3';x.font='30px sans-serif';x.fillText('أكتر مشروع اتحرك',1010,1000);x.fillStyle='#e9eaf2';x.font='700 44px sans-serif';x.fillText((tm.name||'—')+' ('+(tm.n==null?'—':tm.n)+' حركات)',1010,1055);
 x.fillStyle='#5d6274';x.font='24px sans-serif';x.textAlign='center';x.fillText('Islam Elshahawy · محسوب من سجل المهام ' + D.generated_label,540,1290);
 $('dl').href=cv.toDataURL('image/png')}
function render(){if(D.empty){$('app').innerHTML='<div class="fade"><h2>مفيش بيانات</h2>'+empty('مفيش بيانات — حمّل ملفك')+importBox()+platCards()+'</div>';$('nav').innerHTML='';return}
 $('app').innerHTML='<div class="fade">'+R[page]()+'</div>';
 try{fPaintAll()}catch(x){}
 $('nav').innerHTML=PAGES.map(function(p){return '<button data-p="'+p[0]+'" class="'+(p[0]===page?'on':'')+'"><i>'+p[1]+'</i>'+p[2]+'</button>'}).join('');
 if(page==='week')drawCard();window.scrollTo(0,0)}
function stale(off){var s=$('stale');if(off&&!D.empty){s.hidden=false;s.textContent='النت مقطوع. دي بيانات قديمة من '+D.generated_label+', مش محدّثة.'}else s.hidden=true}
function normProj(){if(!D||!D.projects)return;D.projects.forEach(function(p){if(/غير مصنّف|مشاريع تانية/.test(p.name||'')){p.name='أرشيف المهام';p.arch=true}})}
function rfMsg(t,ok){var m=$('rfmsg');if(!m)return;m.hidden=false;m.className='rfmsg'+(ok?' ok':'');m.textContent=t;clearTimeout(rfMsg.t);rfMsg.t=setTimeout(function(){m.hidden=true},8000)}
function refreshNow(){var b=$('rf');if(!b||b.disabled)return;b.disabled=true;var t=b.textContent;b.textContent='بيحدّث…';
 var prev=PL?PL.generated_at:null,plab=PL?PL.generated_label:null;
 try{navigator.serviceWorker.getRegistration().then(function(r){if(r){try{r.update()}catch(e){}if(r.waiting)r.waiting.postMessage('skip')}}).catch(function(){})}catch(e){}
 loadPlat().then(function(){render();b.textContent=t;b.disabled=false;var s=$('stamp');
  if(PLERR){s.textContent='مقدرتش أحدّث — دي آخر نسخة محفوظة';rfMsg('مقدرتش أجيب أرقام جديدة. اللي على الشاشة من '+(plab||'—')+'.');return}
  s.textContent='آخر تحديث للبيانات '+(PL.generated_label||'—');
  if(prev&&PL.generated_at===prev){rfMsg('مفيش قراءة أحدث — آخر قراءة '+(PL.generated_label||'—')+'. فيسبوك ويوتيوب كل ١٥ دقيقة، وتيك توك وإنستجرام كل ساعة.')}
  else{rfMsg('اتحدّث — آخر قراءة '+(PL.generated_label||'—'),1)}})}
function show(){normProj();loadPlat();try{pullSync(true)}catch(e){};$('gate').hidden=true;$('shell').hidden=false;$('stamp').textContent=D.empty?'مفيش بيانات':'آخر تحديث للبيانات '+D.generated_label;$('foot').textContent='Islam Elshahawy';render();check()}
function check(){if(!navigator.onLine){stale(true);return}
 fetch('manifest.webmanifest',{cache:'no-store'}).then(function(r){stale(!r.ok)}).catch(function(){stale(true)})}
window.addEventListener('online',function(){check();loadPlat()});document.addEventListener('visibilitychange',function(){if(!document.hidden)loadPlat()});setInterval(function(){if(!document.hidden&&!$('shell').hidden)loadPlat()},300000);window.addEventListener('offline',check);
document.addEventListener('click',function(e){if(e.target&&e.target.id==='rf')refreshNow()});
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[data-web]'):null;if(!a)return;var w=a.getAttribute('data-web');setTimeout(function(){if(!document.hidden)window.open(w,'_blank')},1200)});
document.addEventListener('change',function(e){if(e.target.id==='imp'&&e.target.files[0])doImport(e.target.files[0])});
document.addEventListener('click',function(e){if(!e.target.closest)return;
 var sy=e.target.closest('[data-sync]');if(sy){var k=sy.getAttribute('data-sync');
  if(k==='push'){pushSync();return}
  if(k==='pull'){pullSync(false);return}
  if(k==='key'){var v=(document.getElementById('ghk')||{}).value||'';v=v.trim();
   if(v.length<20){rfMsg('المفتاح قصير — الصقه كامل.');return}
   localStorage.setItem('ghsync',v);render();rfMsg('اتحفظ المفتاح على الجهاز ده.',1);return}}
 var x=e.target.closest('[data-bkexp]');if(x){bkExport();return}
 var y=e.target.closest('[data-bkimp]');if(y){var i=document.getElementById('bkimp');if(i){i.value='';i.click()}return}
 var z=e.target.closest('[data-ckchg]');if(z){changeCode();return}});
document.addEventListener('change',function(e){if(e.target&&e.target.id==='bkimp'&&e.target.files[0])bkImport(e.target.files[0])});
document.addEventListener('input',function(e){if(!e.target||e.target.id!=='tq')return;
 TQ=e.target.value.trim();
 var c=document.getElementById('tres');if(c)c.innerHTML=tRes(TQ);
 var w=document.getElementById('pwrap');if(w)w.hidden=!!TQ;
 var b=document.querySelector('[data-tqclr]');if(b)b.hidden=!TQ;});
document.addEventListener('click',function(e){if(!e.target.closest)return;
 if(e.target.closest('[data-tqclr]')){TQ='';render();var i=document.getElementById('tq');if(i)i.focus();return}});
document.addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(b){page=b.dataset.p;render();return}var v=e.target.closest('[data-v]');if(v){view=v.dataset.v;render()}});
$('gf').addEventListener('submit',async function(e){e.preventDefault();var ge=$('ge'),pw=$('pw').value;ge.hidden=true;
 if(MODE==='setup'){if(pw.length<6){ge.textContent='الكود لازم يكون 6 حروف على الأقل.';ge.hidden=false;return}
  if(pw!==$('pw2').value){ge.textContent='الكودين مش زي بعض.';ge.hidden=false;return}
  try{await setup(pw,$('rem').checked);show()}catch(x){ge.textContent='حصلت مشكلة. جرب تاني.';ge.hidden=false}return}
 ge.textContent='كلمة السر غلط.';if(await login(pw,$('rem').checked))show();else ge.hidden=false});
gateMode();
function reloadOnce(){try{var t=+(sessionStorage.getItem('swrel')||0);if(t&&Date.now()-t<600000)return;sessionStorage.setItem('swrel',String(Date.now()))}catch(e){}try{location.reload()}catch(e){}}
if('serviceWorker' in navigator)window.addEventListener('load',function(){
 var hadCtrl=!!navigator.serviceWorker.controller,reg=null;
 navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).then(function(r){reg=r;try{r.update()}catch(e){}
  r.addEventListener('updatefound',function(){var w=r.installing;if(!w)return;w.addEventListener('statechange',function(){if(w.state==='installed'&&navigator.serviceWorker.controller)reloadOnce()})});
  setInterval(function(){if(!document.hidden){try{r.update()}catch(e){}}},300000)
 }).catch(function(){});
 navigator.serviceWorker.addEventListener('controllerchange',function(){if(hadCtrl&&navigator.serviceWorker.controller)reloadOnce()});
 document.addEventListener('visibilitychange',function(){if(!document.hidden&&reg){try{reg.update()}catch(e){}}});
});
try{fetch('sw.js?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){var m=t.match(/CACHE='([^']+)'/);if(m&&m[1].indexOf(AV)<0)reloadOnce()}).catch(function(){})}catch(e){}
tryStored().then(function(ok){if(ok)show()});
})();
