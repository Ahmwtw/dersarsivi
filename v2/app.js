(function(){
'use strict';
/* Ders Arşivi v2. Cevaplar ve yanlış destesi eski görünümle aynı localStorage anahtarlarında durur;
   v2'ye özgü olan her şey (tekrar takvimi, konu seçimi, yarım kalan oturum) d2kN-v2 altındadır. */
var DAY=864e5,L='ABCDE',app=document.getElementById('app');
var KUR={
 2:{ad:'Kurul 2',alt:'Sindirim, lenfatik ve savunma',yol:'../donem2/kurul2/kurul-sonu/cikmislar/',ac:'aciklama-k2.json',sinav:'2027-01-15',
  ders:['Fizyoloji','Anatomi','Histoloji ve Embriyoloji','Biyokimya','Tıbbi Biyoloji','Klinik Bilimler','Patoloji','Farmakoloji','Mikrobiyoloji','Tıp Tarihi ve Etik'],diger:[]},
 1:{ad:'Kurul 1',alt:'Dolaşım, kan ve solunum',yol:'../donem2/kurul1/kurul-sonu/cikmislar/',ac:null,sinav:null,
  ders:['FORMATİF','Fizyoloji','Anatomi','Histoloji ve Embriyoloji','Biyokimya','Biyofizik','Tıbbi Biyoloji','İmmünoloji','Farmakoloji','Patoloji','Mikrobiyoloji','Klinik Bilimler','Tıp Tarihi ve Etik'],
  diger:[['Formatif','../donem2/kurul1/formatif/'],['Kurul haritası','../donem2/kurul1/kurul-sonu/harita/'],['Kurul sonu planı','../donem2/kurul1/kurul-sonu/'],['100 Yolu','../donem2/kurul1/kurul-sonu/yol/']]}
};
function ld(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function h(html){app.innerHTML=html;return app}
function $(s,r){return(r||app).querySelector(s)}
function $$(s,r){return[].slice.call((r||app).querySelectorAll(s))}
function go(p){if(location.hash==='#'+p)route();else location.hash=p}
function sayi(x){return String(+x.toFixed(2)).replace('.',',').replace('-','−')}
function plain(s){return s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}
function rnd(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){var x=2166136261;for(var i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return x}
function mix(a,r){a=a.slice();r=r||Math.random;for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function seed(){return Math.floor(Math.random()*2147483647)}
/* gün 04:00'te döner: gece çalışırken tarih ortada değişmesin */
function gun(t){var d=new Date((t||Date.now())-4*36e5);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)}
function tarihGun(s){var p=s.split('-');return Math.round(Date.UTC(+p[0],p[1]-1,+p[2])/DAY)}

/* ---------- görünüm ---------- */
var TON={acik:[['beyaz','Beyaz','#fff','#17181a'],['krem','Krem','#faf5e9','#17181a'],['gri','Gri','#eeeff1','#17181a']],koyu:[['komur','Kömür','#2a2c30','#e9e9ea'],['mavi','Mavi','#25303d','#e9e9ea'],['kahve','Kahve','#332d28','#efe8df'],['siyah','Siyah','#121314','#e9e9ea']]};
var SKOYU=matchMedia('(prefers-color-scheme:dark)');
function koyuMu(){var t=ld('v2-tema',{});return t.koyu==null?SKOYU.matches:t.koyu}
function tema(d){
 var t=ld('v2-tema',{});if(d){for(var x in d)t[x]=d[x];sv('v2-tema',t)}
 var k=koyuMu(),e=document.documentElement;if(k)e.dataset.koyu='';else delete e.dataset.koyu;
 e.dataset.ton=(k?t.kt:t.at)||(k?'komur':'beyaz');
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(e).getPropertyValue('--bg').trim();
}
SKOYU.addEventListener('change',function(){tema()});
var AY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',GUNES='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.700 5.3l-1.4 1.4M6.700 17.3l-1.4 1.4"/></svg>';
function tonSec(){
 var d=dialog('<div class="top"><span>Görünüm</span><button data-kapat>Tamam</button></div><label class="row"><span>Koyu tema</span><input type="checkbox" role="switch" class="sw" id="kt"></label><p style="margin:18px 0 0">Ton</p><div class="ton"></div>');
 function ciz(){var k=koyuMu(),s=document.documentElement.dataset.ton;$('#kt',d).checked=k;
  $('.ton',d).innerHTML=TON[k?'koyu':'acik'].map(function(t){return'<button data-t="'+t[0]+'" aria-pressed="'+(t[0]===s)+'" style="background:'+t[2]+';color:'+t[3]+'">'+t[1]+'</button>'}).join('');
  $$('[data-t]',d).forEach(function(b){b.onclick=function(){tema(k?{kt:b.dataset.t}:{at:b.dataset.t});ciz()}})}
 $('#kt',d).onchange=function(){tema({koyu:this.checked});ciz()};d.addEventListener('close',function(){var i=$('#ay');if(i)ayCiz(i)});ciz();
}
function ayCiz(b){var k=koyuMu();b.innerHTML=k?GUNES:AY;b.setAttribute('aria-label',k?'Açık temaya geç':'Koyu temaya geç')}

/* ---------- veri ---------- */
var K=null,cache={};
function yukle(n){
 if(cache[n]){K=cache[n];return Promise.resolve(K)}
 var c=KUR[n],k={n:n,c:c,by:{},ac:{}};
 return Promise.all([fetch(c.yol+'data.json').then(function(r){if(!r.ok)throw 0;return r.json()}),
  c.ac?fetch(c.ac).then(function(r){return r.ok?r.json():{}}).catch(function(){return{}}):{}]).then(function(a){
  k.ac=a[1].aciklama||{};k.D=a[0];k.D.forEach(function(q,i){q._i=i;k.by[q.id]=q});
  /* PDF'ten bozuk aktarılmış yazımlar yalnız gösterimde düzeltilir, ortak veri dosyasına dokunulmaz */
  k.D.forEach(function(q){var f=function(s){return s.replace(/refiek/g,'reflek')};q.q=f(q.q);q.o=q.o.map(f)});
  (a[1].duzelt||[]).forEach(function(z){var q=k.by[z[0]];if(!q)return;var f=function(s){return s.split(z[1]).join(z[2])};q.q=f(q.q);q.o=q.o.map(f)});
  for(var g in a[1].gorsel||{})if(k.by[g])k.by[g].ib=a[1].gorsel[g];
  var di=function(q){var i=c.ders.indexOf(q.d);return i<0?99:i},px=function(q){return q.k==='Diğer'||q.k.indexOf('Programda yok')===0?1:0};
  k.D.sort(function(a,b){return di(a)-di(b)||px(a)-px(b)||a.k.localeCompare(b.k,'tr')||a._i-b._i});
  var p='d2k'+n+'-';k.p=p;
  k.S=ld(p+'cikmis-v1',{mode:'cikmis',off:{},offk:{},show:'all',n:'40',ans:{}});k.S.ans=k.S.ans||{};
  k.R=ld(p+'cikmis-srs',{});
  k.V=ld(p+'v2',null);
  if(!k.V){k.V={sch:{},off:{},sinav:c.sinav,gun:{},ses:null,akis:null};K=k;aktar(k)}
  K=cache[n]=k;return k;
 });
}
/* Eski sitedeki geçmiş: yanlışlar hemen, doğrular önümüzdeki günlere yayılarak takvime girer. */
function aktar(k){
 var g=gun(),i=0;
 for(var id in k.R)if(k.by[id])k.V.sch[id]={d:Math.max(g,gun(k.R[id].due)),t:0,s:0};
 if(k.V.sinav)for(id in k.S.ans)if(k.by[id]&&!k.V.sch[id]&&k.S.ans[id]!==-9&&ok(k.by[id],k.S.ans[id]))plan(k,id,2+(i++%7),2,0);
 kaydet(k);
}
function kaydet(k){k=k||K;sv(k.p+'v2',k.V)}
function ok(q,i){return q.a!==-1&&q.a.indexOf(i)>=0}
function kalan(k){return k.V.sinav?tarihGun(k.V.sinav)-gun():null}
/* t: 0 yanlış, 1 tahmin, 2 biliyordum · s: kaç kez üst üste bilindi */
function plan(k,id,iv,t,s){
 var r=kalan(k),son=r==null?1e9:r-1;
 if(r!=null&&r>=0&&iv>son){iv=s<2&&son>=1?Math.max(1,Math.round(son*(.5+Math.random()*.5))):null}
 k.V.sch[id]={d:iv==null?null:gun()+iv,t:t,s:s};
}
function yaz(q,sec,t){
 var id=q.id,k=K,e=k.V.sch[id],g=gun(),now=Date.now(),c=k.R[id];
 k.S.ans[id]=sec==null?-9:sec;sv(k.p+'cikmis-v1',k.S);
 if(e&&e.d!=null&&e.d<=g){var G=k.V.gun;if(G.g!==g)k.V.gun=G={g:g,n:0};G.n++}
 if(t===0){
  if(!c)k.R[id]={due:now,iv:0,ef:2.5,reps:0,lapses:0,wrong:1,added:now};
  else{c.wrong=(c.wrong||0)+1;c.due=now;c.iv=0;c.reps=0;c.ef=Math.max(1.3,c.ef-.2)}
  plan(k,id,1,0,0);
 }else{
  if(c&&c.due<=now){c.iv=t===1?1:c.reps===0?1:c.reps===1?6:Math.max(1,Math.round(c.iv*c.ef));c.reps++;c.due=now+c.iv*DAY}
  if(t===1)plan(k,id,1,1,0);
  else if(e&&e.d!=null&&e.d>g){/* vaktinden önce yeniden bilindi: takvim yerinde kalsın */}
  else if(e&&e.d==null){/* sınava kadar tamam */}
  else{var s=e&&e.t===2?e.s+1:1;plan(k,id,s===1?4:s===2?10:25,2,s)}
 }
 sv(k.p+'cikmis-srs',k.R);kaydet();
}
var TAVAN=20;
function donen(){
 var g=gun(),V=K.V,yap=V.gun.g===g?V.gun.n:0;
 var a=Object.keys(V.sch).filter(function(id){var e=V.sch[id];return K.by[id]&&e.d!=null&&e.d<=g}).sort(function(a,b){a=V.sch[a];b=V.sch[b];return a.t-b.t||a.d-b.d});
 return a.slice(0,Math.max(0,TAVAN-yap)).map(function(id){return K.by[id]});
}
function ogrenildi(q){var x=K.S.ans[q.id];if(x==null)return false;if(x===-9){var e=K.V.sch[q.id];return!e||e.t>0}return ok(q,x)}

/* ---------- soru parçaları ---------- */
var OLUMSUZ=/(yanlıştır|yanlış olanı?|yanlıştır|yanlış|değildir|hatalı(?: olan)?|bulunmaz|gözlenmez|gerçekleşmez|yer almaz|görev almaz|gelişmez|olmaz|beklenmez|beklemezsiniz|yoktur)(?=[^<>]*(?:<|$))/gi;
function resim(s){return s.replace(/src="(?!https?:|\/|data:)/g,'src="'+K.c.yol)}
function kok(q){return resim(q.q).replace(/<p>|<\/p>/g,function(m){return m}).replace(OLUMSUZ,'<u>$1</u>')+(q.ib||[]).map(function(s){return'<img src="'+K.c.yol+s+'" alt="Soru görseli">'}).join('')}
function sira(q,sd){
 var a=q.o.map(function(_,i){return i});
 if(/\b[A-E]\)|\b[A-E] şıkkı|\b[A-E][–-][A-E]\b|\b[A-E]’d[iı]r/.test(q.e))return a; /* açıklaması şık harfine değinen soru karıştırılmaz */
 return mix(a,rnd(sd^hash(q.id)));
}
function siklar(q,ord,cls){return ord.map(function(i,n){return'<button class="o" data-i="'+i+'"><i>'+(cls?L[n].toLowerCase()+')':L[n])+'</i><span>'+q.o[i]+'</span></button>'}).join('')}
function cevap(q){return q.a===-1?q.at:q.a.map(function(i){return q.o[i]}).join(' / ')}
function yil(q){
 var m=/(\d+) farklı yılda soruldu: ([\d, -]+)/.exec(q.e);
 return m?m[1]+' yılda soruldu: '+m[2].trim().replace(/\d\d-(\d\d)/g,'20$1')+'.':'';
}
function aciklama(q){
 var e=q.e.replace(/🔁[^.<]*\.(<br>)?/g,''),zayif=/zayıf eşleş/.test(e);
 e=e.replace(/⚠️?\s*Cevap öğrenci notundan zayıf[^;]*; kontrol et\./g,'').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]\s*/gu,'').replace(/^(\s|<br>)+|(\s|<br>)+$/g,'');
 var y=yil(q),s='',dg=/Değiştirilmiş hali de var: ([\d, -]+)\./.exec(e);if(dg)e=e.replace(dg[0],'').replace(/^(\s|<br>)+|(\s|<br>)+$/g,'');
 if(e)s+='<p>'+resim(e)+'</p>';
 if(K.ac[q.id])s+='<p>'+esc(K.ac[q.id])+'</p>';
 (q.ia||[]).forEach(function(i){s+='<img loading="lazy" src="'+K.c.yol+i+'" alt="Açıklama görseli">'});
 var n=[];
 if(y)n.push(y);if(dg)n.push('Değiştirilmiş hâli de çıktı: '+dg[1].replace(/\d\d-(\d\d)/g,'20$1')+'.');
 if(K.ac[q.id])n.push('Açıklama resmî değil.');
 if(zayif)n.push('Cevap öğrenci notundan bulundu ve kesin değil, kontrol et.');
 else if(q.own)n.push('Resmî anahtar yok, cevap öğrenci notuna ya da hatırlamaya dayanıyor.');
 n.push(esc(q.d)+', '+esc(q.k)+'. Kaynak: '+q.s.map(esc).join(', ')+'.');
 return s+'<p class="n">'+n.join(' ')+'</p>';
}
function boya(el,q,sec,sade){
 $$('.o',el).forEach(function(b){var i=+b.dataset.i,sp=b.lastElementChild;b.disabled=true;b.classList.remove('el');
  if(ok(q,i)){sp.innerHTML='<mark'+(sade?'':' class="sweep"')+'>'+sp.innerHTML+'</mark>'}
  else if(i===sec)b.classList.add('no');else b.classList.add('dim');
  if(i===sec){var d=ok(q,i);b.classList.add('ben');if(d)b.classList.add('iyi');b.insertAdjacentHTML('beforeend','<em>'+(d?'':'Seçtiğin')+ISARET(d)+'</em>')}});
 if(!sade)el.classList.add('ani');
}
function ISARET(d){return'<svg viewBox="0 0 24 24" role="img" aria-label="'+(d?'Seçtiğin şık doğru':'Seçtiğin şık yanlış')+'"><path pathLength="100" d="'+(d?'M4 13l5.5 5.5L20 6.5':'M6 6l12 12M18 6L6 18')+'"/></svg>'}
/* kaydırarak eleme; dokunma yalnız parmak yerinden oynamadıysa seçer */
function dinle(el,sec){
 $$('.o',el).forEach(function(b){
  var x=null,y,kay=false;
  b.addEventListener('pointerdown',function(e){x=e.clientX;y=e.clientY;kay=false});
  b.addEventListener('pointermove',function(e){if(x==null||b.disabled||kay)return;var d=e.clientX-x;
   if(d<-36&&Math.abs(e.clientY-y)<24){kay=true;b.classList.toggle('el')}});
  b.addEventListener('pointercancel',function(){x=null});
  b.addEventListener('click',function(e){if(kay){kay=false;return}if(b.classList.contains('el')){b.classList.remove('el');return}sec(+b.dataset.i,b)});
 });
}

/* ---------- seçim paneli ---------- */
function acikmi(q){var o=K.V.off;return!o[q.d]&&!o[q.d+'|'+q.k]}
function dersler(){
 var a=[],m={};K.D.forEach(function(q){var d=m[q.d];if(!d){d=m[q.d]={ad:q.d,n:0,k:[],km:{}};a.push(d)}d.n++;var t=d.km[q.k];if(!t){t=d.km[q.k]={ad:q.k,q:[]};d.k.push(t)}t.q.push(q)});return a;
}
function dad(d){return d==='FORMATİF'?'Formatif':d}
function dialog(html){
 var d=document.createElement('dialog');d.innerHTML='<div class="dg">'+html+'</div>';document.body.appendChild(d);
 d.addEventListener('close',function(){d.remove()});d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-kapat]'))d.close()});
 d.showModal();return d;
}
function konuSec(bitti,goster){
 var off=K.V.off,D=dersler();
 var d=dialog('<div class="top"><button id="hepsi"></button><button data-kapat>Tamam</button></div>'+
  (goster?'<div class="seg" role="group" aria-label="Hangi sorular">'+[['all','Tümü'],['un','Çözmediklerim'],['wrong','Yanlışlarım']].map(function(x){return'<button data-g="'+x[0]+'" aria-pressed="'+((K.V.gos||'all')===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>':'')+
  D.map(function(x,i){return'<div class="ls"><div><label class="ck"><input type="checkbox" data-d="'+i+'"><span>'+esc(dad(x.ad))+'</span><span>'+x.n+'</span></label><button class="lnk sm" data-ac aria-expanded="false">Konular</button></div><div class="sub" hidden>'+
   x.k.map(function(t,j){return'<label class="ck"><input type="checkbox" data-d="'+i+'" data-k="'+j+'"><span>'+esc(t.ad)+'</span><span>'+t.q.length+'</span></label>'}).join('')+'</div></div>'}).join(''));
 var deg=false;
 function ciz(){var hep=true;$$('input[data-d]',d).forEach(function(c){var x=D[c.dataset.d],k=c.dataset.k;
   if(k!=null)c.checked=!off[x.ad]&&!off[x.ad+'|'+x.k[k].ad];else c.checked=!off[x.ad]&&x.k.some(function(t){return!off[x.ad+'|'+t.ad]});if(!c.checked)hep=false});
  $('#hepsi',d).textContent=hep?'Hepsini kapat':'Hepsini aç';$('#hepsi',d).dataset.h=hep?1:''}
 d.addEventListener('change',function(e){var c=e.target;if(c.dataset.d==null)return;deg=true;var x=D[c.dataset.d];
  if(c.dataset.k==null){x.k.forEach(function(t){delete off[x.ad+'|'+t.ad]});if(c.checked)delete off[x.ad];else off[x.ad]=1}
  else{if(off[x.ad]){delete off[x.ad];x.k.forEach(function(t){off[x.ad+'|'+t.ad]=1})}var key=x.ad+'|'+x.k[c.dataset.k].ad;if(c.checked)delete off[key];else off[key]=1}
  ciz()});
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.id==='hepsi'){deg=true;var kapa=!!b.dataset.h;for(var k in off)delete off[k];if(kapa)D.forEach(function(x){off[x.ad]=1});ciz()}
  if('ac'in b.dataset){var s=b.parentNode.nextElementSibling;s.hidden=!s.hidden;b.setAttribute('aria-expanded',!s.hidden)}
  if(b.dataset.g){deg=true;K.V.gos=b.dataset.g;$$('[data-g]',d).forEach(function(x){x.setAttribute('aria-pressed',x===b)})}});
 d.addEventListener('close',function(){kaydet();if(deg)bitti()});ciz();
}
function secim(){var g=K.V.gos||'all';return K.D.filter(function(q){if(!acikmi(q))return false;if(g==='un')return K.S.ans[q.id]==null;if(g==='wrong')return!!K.R[q.id];return true})}

/* ---------- açılış ---------- */
function ana(){
 document.title='Ders Arşivi';
 h('<main class="s"><h1>Ders Arşivi</h1><h2>Dönem 2</h2>'+[2,1].map(function(n){return'<a class="row" href="#/k'+n+'"><span><b>'+KUR[n].ad+'</b><small>'+KUR[n].alt+'</small></span></a>'}).join('')+
 '<h2>Ayrıca</h2><a class="row" href="../nazliturta/"><span><b>Nazlıturta</b><small>Eski görünümde açılır</small></span></a><div class="gr"></div><button class="lnk sm" id="eski">Eski görünüme dön</button></main>');
 $('#eski').onclick=eski;
}
function eski(){localStorage.setItem('gorunum','v1');location.href=K&&location.hash.length>2?'../donem2/kurul'+K.n+'/':'../'}
function kurul(){
 localStorage.setItem('v2-son',K.n);document.title=K.c.ad;
 var r=kalan(K),dn=donen(),s=K.V.ses,D=dersler(),coz=K.D.filter(ogrenildi).length;
 h('<main class="s"><div class="top"><a href="#/">'+K.c.ad+'</a><span class="r"><a href="#/k'+K.n+'/ara">Ara</a><button id="ton">Ton</button><button id="menu">Ayarlar</button><button class="ic" id="ay"></button></span></div>'+
 '<h1>'+(r!=null&&r>1?r+' gün kaldı':r===1?'Sınav yarın':r===0?'Sınav bugün':K.c.ad)+'</h1><p class="mut" style="margin:0 0 20px">'+(dn.length?'Bugün '+dn.length+' soru geri dönüyor.':coz?K.D.length+' sorunun '+coz+' tanesini biliyorsun.':K.D.length+' çıkmış soru.')+'</p>'+
 (s?'<button class="btn" id="dev">Kaldığın yerden devam et</button><p class="mut sm" style="margin:10px 0 0">'+esc(s.ad)+', '+(s.i+1)+'. soru</p>':dn.length?'<button class="btn" id="tek">Geri dönenleri çöz</button>':'<button class="btn" id="on">10 soru çöz</button>')+
 (s&&dn.length?'<button class="btn g" style="margin-top:14px" id="tek">Geri dönenleri çöz</button>':!s&&dn.length?'<button class="btn g" style="margin-top:10px" id="on">10 yeni soru çöz</button>':'')+
 '<div style="height:18px"></div><button class="row" id="tt"><span><b>Tek tek</b><small>'+(s?'Yarım kalan oturumun, '+(s.i+1)+'. soru':'Onar soruluk oturum, her doğrudan sonra tahmin miydi diye sorar')+'</small></span></button><a class="row" href="#/k'+K.n+'/bildikce"><span><b>Bildikçe</b><small>Bildikçe yeni soru gelir, bilemediğin biraz sonra döner</small></span></a><a class="row" href="#/k'+K.n+'/akis"><span><b>Akış</b><small>Konularını seç, çözdüklerin dahil baştan sona çöz</small></span></a>'+
 '<a class="row" href="#/k'+K.n+'/kagit"><span><b>Sınav kâğıdı</b><small>Aynı sorular A4 sayfada, iki sütun</small></span></a>'+
 '<a class="row" href="#/k'+K.n+'/deneme"><span><b>Deneme</b><small>Cevaplar en sonda, net hesabıyla</small></span></a>'+
 '<a class="row" href="#/k'+K.n+'/songun"><span><b>Son gün</b><small>Cevapları boyalı, hızlı okuma</small></span></a>'+
 D.map(function(d,i){return'<h2>'+esc(dad(d.ad))+'</h2>'+d.k.map(function(t,j){var o=t.q.filter(ogrenildi).length;
  return'<button class="row" data-t="'+i+','+j+'"><span><span class="pr" style="--w:'+Math.round(100*o/t.q.length)+'%">'+esc(t.ad)+'</span></span><span aria-label="'+t.q.length+' sorudan '+o+' tanesi biliniyor">'+(o&&o<t.q.length?o+' / ':'')+t.q.length+'</span></button>'}).join('')}).join('')+
 (K.c.diger.length?'<h2>Diğer sayfalar</h2>'+K.c.diger.map(function(x){return'<a class="row" href="'+x[1]+'"><span><b>'+x[0]+'</b><small>Eski görünümde açılır</small></span></a>'}).join(''):'')+'</main>');
 $('#tt').onclick=function(){if(K.V.ses)go('/k'+K.n+'/coz');else yeniOn('Karışık')};
 if($('#dev'))$('#dev').onclick=function(){go('/k'+K.n+'/coz')};
 if($('#tek'))$('#tek').onclick=function(){basla(dn.slice(0,10),'Tekrar',1)};
 if($('#on'))$('#on').onclick=function(){yeniOn('Karışık')};
 $('#menu').onclick=ayar;$('#ton').onclick=tonSec;ayCiz($('#ay'));$('#ay').onclick=function(){tema({koyu:!koyuMu()});ayCiz(this)};
 $$('[data-t]').forEach(function(b){b.onclick=function(){var p=b.dataset.t.split(','),t=D[p[0]].k[p[1]];
  var y=t.q.filter(function(q){return!ogrenildi(q)});basla((y.length?y:mix(t.q)).slice(0,10),t.ad)}});
}
function yeniOn(ad){
 var a=mix(K.D.filter(function(q){return acikmi(q)&&K.S.ans[q.id]==null}));
 if(!a.length)a=mix(K.D.filter(function(q){return acikmi(q)}));if(!a.length)a=mix(K.D);basla(a.slice(0,10),ad);
}
function ayar(){
 var d=dialog('<div class="top"><span>Ayarlar</span><button data-kapat>Tamam</button></div>'+
 '<label class="row"><span>Sınav tarihi</span><input type="date" id="tar" value="'+(K.V.sinav||'')+'" style="background:none;border:0;min-height:44px"></label>'+
 '<button class="row" id="yk"><span>Karışık soruların konuları</span></button><button class="row" id="bk"><span>Yedeği indir</span></button><label class="row" style="cursor:pointer"><span>Yedeği yükle</span><input type="file" id="yu" accept=".json,application/json" hidden></label>'+
 '<button class="row" id="es"><span>Eski görünüme dön</span></button><p class="mut sm" id="msg" role="status">Cevapların yalnız bu cihazda durur. Başka cihaza taşımak için yedeği kullan.</p>');
 $('#tar',d).onchange=function(){K.V.sinav=this.value||null;
  var r=kalan(K);if(r!=null&&r>1)for(var id in K.V.sch){var e=K.V.sch[id];if(e.d!=null&&e.d>gun()+r-1)e.d=gun()+Math.max(1,Math.round((r-1)*(.5+Math.random()*.5)))}
  kaydet();kurul()};
 $('#yk',d).onclick=function(){d.close();konuSec(kurul)};
 $('#es',d).onclick=eski;
 $('#bk',d).onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({kurul:K.n,S:K.S,R:K.R,V:K.V})],{type:'application/json'}));a.download='kurul'+K.n+'-yedek.json';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)};
 $('#yu',d).onchange=function(){var f=this.files[0];if(!f)return;f.text().then(function(t){var o=JSON.parse(t),k,x=0;
   if(!o.S&&!o.R)throw 0;if(o.kurul&&o.kurul!==K.n){$('#msg',d).textContent='Bu yedek Kurul '+o.kurul+' için. Önce o kurulu aç.';return}
   for(k in(o.S&&o.S.ans)||{})if(K.by[k]){K.S.ans[k]=o.S.ans[k];x++}
   for(k in o.R||{})if(K.by[k]&&(!K.R[k]||o.R[k].wrong>K.R[k].wrong))K.R[k]=o.R[k];
   if(o.V)for(k in o.V.sch)if(K.by[k])K.V.sch[k]=o.V.sch[k];
   sv(K.p+'cikmis-v1',K.S);sv(K.p+'cikmis-srs',K.R);if(!o.V)aktar(K);kaydet();kurul();$('#msg',d).textContent=x+' cevap yüklendi.'})
  .catch(function(){$('#msg',d).textContent='Dosya okunamadı. Bu siteden indirilen yedeği seç.'})};
}

/* ---------- tek soru oturumu ---------- */
function basla(qs,ad,tekrar){
 if(!qs.length)return;
 K.V.ses={ad:ad,q:qs.map(function(q){return q.id}),n:qs.length,i:0,sd:seed(),t:tekrar?1:0,c:{},don:[]};kaydet();go('/k'+K.n+'/coz');
}
function sikGerek(q){return/doğru|yanlış|değil|hatalı|maz\b|mez\b|mazsınız|mezsiniz|yoktur|en iyi|tanımla|eşleştir|ifade|seçenek|aşağıdaki/i.test(plain(q.q))}
function coz(){
 var s=K.V.ses;if(!s)return go('/k'+K.n);
 var q=K.by[s.q[s.i]];if(!q){if(++s.i>=s.q.length){K.V.ses=null;kaydet();return go('/k'+K.n)}return coz()}
 var tekrar=s.t||s.i>=s.n,kapali=tekrar&&q.o.length&&!sikGerek(q),ord=sira(q,s.sd+s.i),ipucu=ld('v2-ipucu',0);
 document.title=s.ad;
 h('<main class="s w"><div class="top"><button id="x">Kapat</button><span>'+(s.i<s.n?(s.i+1)+' / '+s.n:'Yanlışını tekrar dene')+'</span></div><div class="body"><div><div class="q">'+kok(q)+'</div><div id="os"'+(kapali?' hidden':'')+'>'+siklar(q,ord)+'</div></div><div class="ex" id="ex" hidden></div></div><div class="gr"></div><div class="act" id="act"></div></main>');
 window.scrollTo(0,0);$('#x').onclick=function(){go('/k'+K.n)};
 var act=$('#act'),bitti=false;
 function ileri(t,sec){
  if(bitti)return;bitti=true;
  if(!(q.id in s.c))s.c[q.id]=t;
  if(t===0&&s.don.indexOf(q.id)<0){s.don.push(q.id);s.q.splice(Math.min(s.q.length,Math.max(s.n,s.i+4)),0,q.id)}
  s.i++;kaydet();
  if(s.i>=s.q.length)son();else coz();
 }
 function goster(sec){var ex=$('#ex');ex.innerHTML=(q.o.length?'':'<p style="font-size:1.15em"><mark class="sweep">'+cevap(q)+'</mark></p>')+aciklama(q);ex.hidden=false}
 function isle(t,sec){yaz(q,sec,t);ileri(t)}
 function sec(i){
  if(act.dataset.b)return;act.dataset.b=1;var d=ok(q,i);boya($('#os'),q,i);goster();
  if(d){act.innerHTML='<p role="status">Doğru. Nasıl bildin?</p><div class="two"><button class="btn g" data-t="1">Tahmindi</button><button class="btn" data-t="2">Biliyordum</button></div>';
   $$('[data-t]',act).forEach(function(b){b.onclick=function(){isle(+b.dataset.t,i)}})}
  else{yaz(q,i,0);if(!(q.id in s.c))s.c[q.id]=0;kaydet();act.innerHTML='<p role="status">Yanlış. '+(s.don.indexOf(q.id)<0?'Oturum bitmeden bir kez daha gelecek.':'Yarın yeniden gelecek.')+'</p><button class="btn">Devam</button>';act.lastChild.onclick=function(){ileri(0)}}
 }
 if(!q.o.length||kapali){
  act.innerHTML='<p>Önce cevabı aklından söyle.</p><button class="btn">'+(kapali?'Şıkları aç':'Cevabı göster')+'</button>';
  act.lastChild.onclick=function(){
   if(kapali){$('#os').hidden=false;act.innerHTML='';return}
   goster();act.innerHTML='<div class="two"><button class="btn g" data-t="0">Bilemedim</button><button class="btn" data-t="2">Biliyordum</button></div>';
   $$('[data-t]',act).forEach(function(b){b.onclick=function(){isle(+b.dataset.t,null)}});
  };
 }else if(ipucu<4){act.innerHTML='<p style="text-align:center">Şıkkı sola kaydırarak eleyebilirsin</p>';sv('v2-ipucu',ipucu+1)}
 dinle($('#os'),sec);
}
document.addEventListener('keydown',function(e){
 if(document.querySelector('dialog')||e.target.closest('input')||!/\/(coz|bildikce)$/.test(location.hash))return;
 var i=L.indexOf(e.key.toUpperCase()),b=$$('#os:not([hidden]) .o')[i];if(e.key.length===1&&i>=0&&b&&!b.disabled)b.click();
 if(e.key==='Enter'&&e.target===document.body){b=$('.act .btn:last-child');if(b)b.click()}
});
/* ---------- bildikçe: bilinen soru havuzdan çıkar, bilinmeyen birkaç soru sonra döner ---------- */
function bilYeni(){var a=K.D.filter(acikmi),y=a.filter(function(q){return!ogrenildi(q)});a=mix(y).concat(mix(a.filter(ogrenildi)));K.V.bil={q:a.map(function(q){return q.id}),n:a.length,sd:seed(),i:0,ust:0};kaydet()}
function bildikce(){
 var B=K.V.bil;document.title='Bildikçe';
 if(B){var f=B.q.filter(function(id){return K.by[id]});if(f.length!==B.q.length)B.q=f}
 if(!B){bilYeni();B=K.V.bil}
 function sec1(){konuSec(function(){bilYeni();bildikce()})}
 if(!B.q.length){
  h('<main class="s"><div class="top"><button id="x">Kapat</button></div><h1>'+(B.n?'Hepsini bildin':'Konu seçili değil')+'</h1><p class="mut">'+(B.n?B.n+' sorunun tamamını en az bir kez doğru yaptın.':'Başlamak için en az bir konu aç.')+'</p><div class="gr"></div><div class="act">'+(B.n?'<button class="btn" id="y">Baştan başla</button>':'')+'<button class="btn g" id="k" style="margin-top:10px">Konuları seç</button></div></main>');
  $('#x').onclick=function(){go('/k'+K.n)};$('#k').onclick=sec1;if($('#y'))$('#y').onclick=function(){bilYeni();bildikce()};return;
 }
 var q=K.by[B.q[0]],bil=B.n-B.q.length,zaman,bitti=false;
 h('<main class="s w"><div class="top"><button id="x">Kapat</button><span class="yol" role="progressbar" aria-valuemin="0" aria-valuemax="'+B.n+'" aria-valuenow="'+bil+'" aria-label="Bilinen soru"><div style="width:'+100*bil/B.n+'%"></div></span><button id="k">Konular</button></div><p class="mut sm" style="margin:2px 0 0">'+bil+' / '+B.n+' bildin'+(B.ust>2?', üst üste '+B.ust:'')+'</p><div class="body"><div><div class="q">'+kok(q)+'</div><div id="os">'+siklar(q,sira(q,B.sd+B.i))+'</div></div><div class="ex" id="ex" hidden></div></div><div class="gr"></div><div class="act" id="act"></div></main>');
 window.scrollTo(0,0);temizle=function(){clearTimeout(zaman)};
 $('#x').onclick=function(){go('/k'+K.n)};$('#k').onclick=function(){clearTimeout(zaman);sec1()};
 var act=$('#act');
 function ileri(){if(!bitti)return;bitti=false;clearTimeout(zaman);bildikce()}
 function goster(){var ex=$('#ex');ex.innerHTML=(q.o.length?'':'<p style="font-size:1.15em"><mark class="sweep">'+cevap(q)+'</mark></p>')+aciklama(q);ex.hidden=false}
 function sonuc(d,i){
  if(bitti)return;bitti=true;yaz(q,i,d?2:0);B.q.shift();B.i++;
  if(d)B.ust++;else{B.ust=0;B.q.splice(Math.min(B.q.length,4),0,q.id)}
  kaydet();
  if(d)$('.yol div').style.width=100*(bil+1)/B.n+'%';
  if(!q.o.length)return ileri();
  boya($('#os'),q,i);
  if(d){act.innerHTML='<p role="status">Doğru</p><div class="two"><button class="btn g">Açıklama</button><button class="btn">Sonraki</button></div>';
   var b=$$('.btn',act);b[0].onclick=function(){clearTimeout(zaman);goster();act.innerHTML='<button class="btn">Sonraki</button>';act.firstChild.onclick=ileri};b[1].onclick=ileri;zaman=setTimeout(ileri,1500)}
  else{goster();act.innerHTML='<p role="status">Yanlış. Birkaç soru sonra yeniden gelecek.</p><button class="btn">Devam</button>';act.lastChild.onclick=ileri}
 }
 if(!q.o.length){act.innerHTML='<p>Önce cevabı aklından söyle.</p><button class="btn">Cevabı göster</button>';act.lastChild.onclick=function(){goster();act.innerHTML='<div class="two"><button class="btn g" data-t="0">Bilemedim</button><button class="btn" data-t="2">Biliyordum</button></div>';$$('[data-t]',act).forEach(function(b){b.onclick=function(){sonuc(+b.dataset.t>0,null)}})}}
 dinle($('#os'),function(i){sonuc(ok(q,i),i)});
}
function son(){
 var s=K.V.ses,ids=Object.keys(s.c),d=ids.filter(function(i){return s.c[i]>0}).length,th=ids.filter(function(i){return s.c[i]===1}).length;
 var g=ids.filter(function(i){return s.c[i]<2&&K.by[i]});K.V.ses=null;kaydet();
 h('<main class="s"><div class="top"><button id="x">Kapat</button><span>'+s.n+' / '+s.n+'</span></div><h1>'+d+' doğru</h1><p class="mut" style="margin:0 0 14px">'+
 (th?(th===d?'Hepsi tahmindi. ':'Bunların '+th+' tanesi tahmindi. '):'')+(g.length?'Aşağıdaki '+(g.length>1?g.length+' soru':'soru')+' yarın geri gelecek.':'Hepsini biliyordun. Birkaç gün sonra yeniden sorulacak.')+'</p>'+
 g.map(function(i){var q=K.by[i];return'<div style="padding:12px 0;border-bottom:1px solid var(--rule)"><div class="mut sm" style="margin-bottom:3px">'+esc(plain(q.q))+'</div><mark>'+cevap(q)+'</mark></div>'}).join('')+
 '<div class="gr"></div><div class="act"><button class="btn" id="b">Bugünlük bitir</button><button class="btn g" id="d" style="margin-top:10px">10 soru daha</button></div></main>');
 window.scrollTo(0,0);$('#x').onclick=$('#b').onclick=function(){go('/k'+K.n)};$('#d').onclick=function(){yeniOn('Karışık');route()};
}

/* ---------- çark: üst çubuk sayfayla birlikte kayar, menü sağdaki küçük düğmede kalır ---------- */
function cark(isler){
 var b=document.createElement('button'),m=document.createElement('div');b.className='cark';b.setAttribute('aria-label','Menü');b.setAttribute('aria-expanded','false');
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M10.3 3h3.4l.5 2.6 1.8 1 2.500-.9 1.700 2.900-2 1.700v2.100l2 1.700-1.700 2.900-2.500-.9-1.800 1-.5 2.6h-3.4l-.5-2.6-1.800-1-2.500.9-1.700-2.900 2-1.700v-2.100l-2-1.700 1.700-2.900 2.500.9 1.800-1z"/></svg>';
 m.className='cmenu';m.hidden=true;m.innerHTML=isler.map(function(x,i){return'<button class="row" data-m="'+i+'"><span>'+x[0]+'</span></button>'}).join('');
 function ac(a){m.hidden=!a;b.setAttribute('aria-expanded',a)}
 b.onclick=function(){ac(m.hidden)};
 m.onclick=function(e){var x=e.target.closest('[data-m]');if(x){ac(false);isler[x.dataset.m][1](x)}};
 app.addEventListener('click',function(e){if(!m.hidden&&!b.contains(e.target)&&!m.contains(e.target))ac(false)},true);
 app.appendChild(b);app.appendChild(m);
}

/* ---------- akış ve kâğıt aynı oturumu paylaşır ---------- */
function akisOturum(){var A=K.V.akis;if(!A||!Object.keys(A.c).length){A=K.V.akis={sd:seed(),c:{}};kaydet()}return A}
function bastan(don){
 if(!Object.keys(K.V.akis.c).length){K.V.akis=null;return don()}
 var d=dialog('<h1 style="font-size:24px">Baştan başlansın mı?</h1><p class="mut">Bu listedeki işaretlerin silinir ve şıkların yeri yeniden karışır. Tekrar takvimin değişmez.</p><button class="btn" id="e">Baştan başla</button><button class="btn g" data-kapat style="margin-top:10px">Vazgeç</button>');
 $('#e',d).onclick=function(){K.V.akis=null;kaydet();d.close();don()};
}
/* akışta "nasıl bildin" sorulmaz: doğru, biliyordum sayılır; tahmin tek soru oturumunda işaretlenir */
function akisYaz(A,q,i,t){A.c[q.id]=q.o.length?i:t?-2:-3;yaz(q,q.o.length?i:null,t);kaydet()}
function say(A,qs){var a=0,d=0;qs.forEach(function(q){var x=A.c[q.id];if(x!=null){a++;if(x===-2||ok(q,x))d++}});return a?a+' çözüldü, '+d+' doğru':qs.length+' soru'}
var BOY=40;
function liste(kap,qs,A,sade,bas){
 var i=0,gz=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting}))daha()},{rootMargin:'1200px'}),dip=document.createElement('div');kap.appendChild(dip);
 function daha(){
  if(i>=qs.length){gz.disconnect();return}
  var f=document.createDocumentFragment(),e=Math.min(qs.length,i+BOY);
  for(;i<e;i++){var q=qs[i],p=qs[i-1];if(!p||p.d!==q.d||p.k!==q.k){var t=document.createElement('h2');t.textContent=(p&&p.d===q.d?'':dad(q.d)+': ')+q.k;f.appendChild(t)}f.appendChild(kart(q,i+1))}
  kap.insertBefore(f,dip);gz.unobserve(dip);gz.observe(dip);
 }
 function kart(q,n){
  var el=document.createElement('article');el.className='fl';
  if(sade){el.innerHTML='<div class="q" style="margin-bottom:6px"><span class="no1">'+n+'</span>'+kok(q).replace(/^<p>/,'').replace('</p>','')+'</div><div style="font-size:19px"><mark>'+cevap(q)+'</mark></div>';return el}
  el.innerHTML='<div class="q"><span class="no1">'+n+'</span>'+kok(q).replace(/^<p>/,'').replace('</p>','')+'</div><div class="os">'+(q.o.length?siklar(q,sira(q,A.sd)):'<button class="lnk">Cevabı göster</button>')+'</div><div class="ex" hidden></div>';
  var ex=$('.ex',el),x=A.c[q.id];
  function ac(bilgi){ex.innerHTML=(q.o.length?'':'<p><mark class="sweep">'+cevap(q)+'</mark></p>')+aciklama(q)+(bilgi||'');ex.hidden=false}
  function bit(i){boya(el,q,i);ac()}
  if(x!=null){if(q.o.length)boya(el,q,x,1);else $('.os',el).remove();ac(q.o.length?(x===-1?'<p class="n">Boş bıraktın.</p>':''):'<p class="n">'+(x===-2?'Bildin.':'Bilemedin.')+'</p>');return el}
  dinle(el,function(i){if(A.c[q.id]!=null)return;akisYaz(A,q,i,ok(q,i)?2:0);bit(i);bas&&bas()});
  var g=$('.lnk',el);if(g)g.onclick=function(){g.parentNode.remove();ac('<div class="two"><button class="btn g" data-t="0">Bilemedim</button><button class="btn" data-t="2">Bildim</button></div>');
   $$('[data-t]',ex).forEach(function(b){b.onclick=function(){akisYaz(A,q,null,+b.dataset.t);b.parentNode.outerHTML='<p class="n">'+(+b.dataset.t?'Bildin.':'Bilemedin. Yarın yeniden gelecek.')+'</p>';bas&&bas()}})};
  return el;
 }
 daha();
 temizle=function(){gz.disconnect()};
}
function akis(){
 var A=akisOturum(),qs=secim();document.title='Akış';
 h('<div class="akis"><main class="s"><div class="top"><button id="x">Kapat</button></div><h1 style="margin-top:10px">Akış</h1><p class="mut" id="say" style="margin:0" role="status"></p><div id="l"></div></main></div>');
 cark([['Konular',function(){konuSec(akis,1)}],['Sınav kâğıdına geç',function(){go('/k'+K.n+'/kagit')}],['Baştan başla',function(){bastan(akis)}],['Görünüm',tonSec],['Kapat',function(){go('/k'+K.n)}]]);
 function s(){$('#say').textContent=say(A,qs)}s();
 $('#x').onclick=function(){go('/k'+K.n)};
 if(qs.length)liste($('#l'),qs,A,0,s);else bos();
 window.scrollTo(0,0);
}
function bos(){$('#l').innerHTML='<p style="margin:40px 0 16px">Bu seçimde soru yok.</p><button class="btn">Konuları seç</button>';$('#l .btn').onclick=function(){konuSec(route,1)}}
function ara(){
 var A=akisOturum(),z;document.title='Ara';
 h('<div class="akis"><main class="s"><div class="top"><button id="x">Kapat</button></div><input class="t" id="t" type="search" placeholder="Soru, şık ya da konu" aria-label="Sorularda ara" autocomplete="off"><p class="mut" id="say" role="status"></p><div id="l"></div></main></div>');
 $('#x').onclick=function(){go('/k'+K.n)};var t=$('#t');t.focus();
 t.oninput=function(){clearTimeout(z);z=setTimeout(function(){var s=t.value.trim().toLocaleLowerCase('tr');temizle();$('#l').innerHTML='';if(s.length<2){$('#say').textContent='';return}
  var a=K.D.filter(function(q){return plain(q.q+' '+q.o.join(' ')+' '+q.at+' '+q.k).toLocaleLowerCase('tr').indexOf(s)>=0});$('#say').textContent=a.length?a.length+' soru':'Eşleşen soru yok.';if(a.length)liste($('#l'),a,A,0)},200)};
}
function songun(){
 var qs=K.D.filter(acikmi),kap=false;document.title='Son gün';
 h('<div class="akis"><main class="s"><div class="top"><button id="x">Kapat</button></div><h1 style="margin-top:10px">Son gün</h1><p class="mut" style="margin:0">'+qs.length+' soru</p><div id="l"></div></main></div>');
 var l=$('#l');cark([['Cevapları kapat',function(b){kap=!kap;b.firstChild.textContent=kap?'Cevapları aç':'Cevapları kapat';l.classList.toggle('cov',kap);$$('.ac1',l).forEach(function(m){m.classList.remove('ac1');m.style.cssText=''})}],['Konular',function(){konuSec(songun)}],['Görünüm',tonSec],['Kapat',function(){go('/k'+K.n)}]]);
 $('#x').onclick=function(){go('/k'+K.n)};
 l.addEventListener('click',function(e){var a=e.target.closest('.fl'),m=a&&$('mark',a);if(kap&&m){m.classList.add('ac1');m.style.setProperty('color','#17181a','important')}});
 if(qs.length)liste(l,qs,null,1);else bos();window.scrollTo(0,0);
}

/* ---------- deneme ---------- */
var DN=null;
function dnSakla(){if(DN&&!DN.bit){K.V.den={q:DN.q.map(function(q){return q.id}),c:DN.c,f:DN.f,i:DN.i,sd:DN.sd,t0:DN.t0,kagit:DN.kagit,sure:DN.sure}}else K.V.den=null;kaydet()}
function deneme(){
 if(!DN&&K.V.den){DN=Object.assign({},K.V.den);DN.q=DN.q.map(function(i){return K.by[i]}).filter(Boolean);DN.kn=K.n}
 if(DN&&DN.kn!==K.n)DN=null;
 document.title='Deneme';if(DN&&!DN.bit)return DN.kagit?kagit(DN):denemeSoru();
 var n=ld('v2-dn',40),kg=ld('v2-dk',innerWidth>=700);
 function ciz(){var v=K.D.filter(function(q){return acikmi(q)&&q.a!==-1&&q.o.length}).length;
  h('<main class="s"><div class="top"><button id="x">Kapat</button><button id="ko">Konular</button></div><h1>Deneme</h1><p class="mut" style="margin:0 0 20px">Cevaplar sen bitirene kadar gizli kalır. Seçtiğin konularda '+v+' şıklı soru var.</p>Soru sayısı<div class="seg">'+[20,40,60,100].map(function(x){return'<button data-n="'+x+'" aria-pressed="'+(x===n)+'">'+x+'</button>'}).join('')+'</div>Görünüm<div class="seg"><button data-k="" aria-pressed="'+!kg+'">Tek soru</button><button data-k="1" aria-pressed="'+!!kg+'">Sınav kâğıdı</button></div><div class="gr"></div><div class="act"><button class="btn" id="b"'+(v?'':' disabled')+'>Başla</button></div></main>');
  $('#x').onclick=function(){go('/k'+K.n)};$('#ko').onclick=function(){konuSec(ciz)};
  $$('[data-n]').forEach(function(b){b.onclick=function(){n=+b.dataset.n;sv('v2-dn',n);ciz()}});$$('[data-k]').forEach(function(b){b.onclick=function(){kg=!!b.dataset.k;sv('v2-dk',kg);ciz()}});
  $('#b').onclick=function(){var a=mix(K.D.filter(function(q){return acikmi(q)&&q.a!==-1&&q.o.length})).slice(0,n);a.sort(function(x,y){return K.D.indexOf(x)-K.D.indexOf(y)});
   DN={q:a,c:{},f:{},i:0,sd:seed(),t0:Date.now(),kagit:kg,sure:true,kn:K.n};dnSakla();deneme()};
 }ciz();
}
function sure(){var s=Math.floor((Date.now()-DN.t0)/1e3);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
var tik=setInterval(function(){var t=document.getElementById('sr');if(t&&DN&&!DN.bit)t.textContent=DN.sure?sure():'Süre'},1000);
function denemeSoru(){
 var d=DN,q=d.q[d.i],ord=sira(q,d.sd);
 h('<main class="s"><div class="top"><button id="x">Bırak</button><button id="sr" aria-label="Süreyi göster ya da gizle">'+(d.sure?sure():'Süre')+'</button><button id="ls">'+(d.i+1)+' / '+d.q.length+'</button></div><div class="q">'+kok(q)+'</div><div id="os">'+siklar(q,ord)+'</div><div class="gr"></div><div class="act"><button class="lnk" id="f" aria-pressed="'+!!d.f[q.id]+'">'+(d.f[q.id]?'İşareti kaldır':'Sonra bakmak için işaretle')+'</button><div class="two" style="margin-top:6px"><button class="btn g" id="o"'+(d.i?'':' disabled style="opacity:.35"')+'>Önceki</button><button class="btn" id="n">'+(d.i<d.q.length-1?'Sonraki':'Soru listesi')+'</button></div></div></main>');
 window.scrollTo(0,0);
 function sel(){$$('.o').forEach(function(b){b.classList.toggle('sel',+b.dataset.i===d.c[q.id])})}sel();
 dinle($('#os'),function(i){if(d.c[q.id]===i)delete d.c[q.id];else d.c[q.id]=i;dnSakla();sel()});
 $('#sr').onclick=function(){d.sure=!d.sure;this.textContent=d.sure?sure():'Süre'};
 $('#f').onclick=function(){if(d.f[q.id])delete d.f[q.id];else d.f[q.id]=1;dnSakla();denemeSoru()};
 $('#o').onclick=function(){if(d.i){d.i--;denemeSoru()}};$('#n').onclick=function(){if(d.i<d.q.length-1){d.i++;denemeSoru()}else soruListe()};$('#ls').onclick=soruListe;
 $('#x').onclick=birak;
}
function birak(){var d=dialog('<h1 style="font-size:24px">Denemeyi bırak?</h1><p class="mut">Cevapların kaydedilmez.</p><button class="btn" id="e">Denemeyi bırak</button><button class="btn g" data-kapat style="margin-top:10px">Devam et</button>');$('#e',d).onclick=function(){d.close();DN=null;dnSakla();go('/k'+K.n)}}
function soruListe(){
 var b=DN.q.filter(function(q){return DN.c[q.id]==null}).length;
 var d=dialog('<div class="top"><span>'+(b?b+' boş soru var':'Boş soru yok')+'</span><button data-kapat>Kapat</button></div>'+(DN.kagit?'':'<div class="grid">'+DN.q.map(function(q,i){return'<button data-i="'+i+'" class="'+(DN.c[q.id]!=null?'d ':'')+(DN.f[q.id]?'f':'')+'">'+(i+1)+'</button>'}).join('')+'</div>')+'<button class="btn" id="e" style="margin-top:16px">Denemeyi bitir</button>');
 $$('[data-i]',d).forEach(function(x){x.onclick=function(){DN.i=+x.dataset.i;d.close();denemeSoru()}});
 $('#e',d).onclick=function(){d.close();denemeBit()};
}
function denemeBit(){
 var d=DN,c=0,w=0;d.sureT=sure();d.bit=true;dnSakla();d.q.forEach(function(q){var x=d.c[q.id];if(x==null)return;if(ok(q,x)){c++;yaz(q,x,2)}else{w++;yaz(q,x,0)}});
 d.net=c-w/4;d.ozet=c+' doğru, '+w+' yanlış, '+(d.q.length-c-w)+' boş, '+d.sureT+' sürede.';
 if(d.kagit)kagit(d);else denemeSon();
}
function denemeSon(){
 var d=DN;
 h('<div class="akis"><main class="s"><div class="top"><button id="x">Kapat</button><button id="y">Yeni deneme</button></div><h1>'+sayi(d.net)+' net</h1><p class="mut" style="margin:0">'+d.ozet+' Yanlışların yarın geri gelecek.</p><div id="l"></div></main></div>');
 $('#x').onclick=function(){DN=null;go('/k'+K.n)};$('#y').onclick=function(){DN=null;deneme()};
 var y=d.q.filter(function(q){return!ok(q,d.c[q.id])}),z=d.q.filter(function(q){return ok(q,d.c[q.id])}),A={sd:d.sd,c:{}};d.q.forEach(function(q){A.c[q.id]=d.c[q.id]==null?-1:d.c[q.id]});
 liste($('#l'),y.concat(z),A,0);window.scrollTo(0,0);
}

/* ---------- sınav kâğıdı ---------- */
var W=794,H=1123,X1=57,X2=417,UST=58,ALT=1046;
function kagit(dn){
 var A=dn?{sd:dn.sd,c:dn.c}:akisOturum(),qs=dn?dn.q:secim(),gizli=dn&&!dn.bit;document.title=dn?'Deneme':'Sınav kâğıdı';
 h('<div class="desk"><div class="tool" role="toolbar"><button id="x">'+(gizli?'Bırak':'Kapat')+'</button>'+(dn?(gizli?'<button id="sr">'+(dn.sure?sure():'Süre')+'</button>':'<b>'+sayi(dn.net)+' net</b>'):'<button id="ko">Konular</button><button id="ak">Liste</button><button id="ba">Baştan</button>')+'<span class="gr"></span><button id="pg" aria-label="Sayfaya git"></button><button class="z" id="zk" aria-label="Uzaklaştır">−</button><button id="zf">Sığdır</button><button class="z" id="zb" aria-label="Yakınlaştır">+</button>'+(gizli?'<button id="bit"><b>Bitir</b></button>':'')+'</div><div class="view" id="v" tabindex="0"><p class="wait">Kâğıt hazırlanıyor</p></div></div>');
 var v=$('#v'),canli=true;temizle=function(){canli=false};
 $('#x').onclick=function(){if(gizli)return birak();if(dn)DN=null;go('/k'+K.n)};
 if(!dn){$('#ko').onclick=function(){konuSec(kagit0,1)};$('#ak').onclick=function(){go('/k'+K.n+'/akis')};$('#ba').onclick=function(){bastan(kagit0)}}
 if(gizli){$('#bit').onclick=soruListe;$('#sr').onclick=function(){dn.sure=!dn.sure;this.textContent=dn.sure?sure():'Süre'}}
 if(!qs.length){v.innerHTML='<p class="wait">Bu seçimde soru yok. Yukarıdan konularını aç.</p>';return}
 var imgs=[];qs.forEach(function(q){kok(q).replace(/<img[^>]*src="([^"]+)"/g,function(_,s){imgs.push(s)})});
 var hazir=Promise.all([document.fonts.load('14px Tinos','ağış'),document.fonts.load('bold 14px Tinos','ağış'),document.fonts.load('italic bold 14px Tinos','ağış')].concat(imgs.map(function(s){var i=new Image();i.src=s;return i.decode()})).map(function(p){return p.catch(function(){})}));
 Promise.race([hazir,new Promise(function(r){setTimeout(r,4000)})]).then(function(){if(canli)diz()});

 function blok(q,n){
  var el=document.createElement('div');el.className='k';
  el.innerHTML='<span class="nm">'+n+'.</span><div class="q">'+kok(q)+'</div>'+(q.o.length?siklar(q,sira(q,A.sd),1):'<div class="aw"><div class="h"></div></div><button class="tap">Cevap için dokun</button>');
  return el;
 }
 function murekkep(el,d){el.insertAdjacentHTML('beforeend','<svg class="ink" viewBox="0 0 46 46" role="img" aria-label="'+(d?'Doğru':'Yanlış')+'">'+(d?'<path class="y" pathLength="100" d="M7 25c4 3 7 8 9 13C21 25 29 14 41 6"/>':'<path class="x" pathLength="100" d="M10 10c8 8 16 17 26 27"/><path class="x" pathLength="100" d="M36 9C27 18 19 27 9 37"/>')+'</svg>')}
 function neden(el,q){var b=document.createElement('button');b.className='why';b.textContent='açıklama';b.onclick=function(){dialog('<div class="top"><span>Açıklama</span><button data-kapat>Kapat</button></div><p style="font-size:19px;margin:6px 0 0"><mark>'+cevap(q)+'</mark></p><div class="ex">'+aciklama(q)+'</div>')};el.appendChild(b)}
 function isaret(el,q,x,sade){
  if(sade)el.classList.add('still');
  if(q.o.length){$$('.o',el).forEach(function(b){var i=+b.dataset.i,s=b.lastElementChild;b.disabled=true;b.classList.toggle('sel',i===x);if(ok(q,i))s.innerHTML='<mark class="sweep">'+s.innerHTML+'</mark>'});if(x!=null)murekkep(el,ok(q,x));neden(el,q)}
  else{cevapYaz(el,q);murekkep(el,x===-2);neden(el,q)}
 }
 function cevapYaz(el,q){var t=$('.tap',el);if(t)t.style.visibility='hidden';$('.h',el).innerHTML='<mark class="sweep">'+cevap(q)+'</mark>'}
 function bagla(el,q){
  var x=A.c[q.id];
  if(gizli){$$('.o',el).forEach(function(b){b.classList.toggle('sel',+b.dataset.i===x);b.onclick=function(){var i=+b.dataset.i;if(A.c[q.id]===i)delete A.c[q.id];else A.c[q.id]=i;dnSakla();$$('.o',el).forEach(function(c){c.classList.toggle('sel',+c.dataset.i===A.c[q.id])})}});return}
  if(dn||x!=null)return isaret(el,q,x,1);
  $$('.o',el).forEach(function(b){b.onclick=function(){if(A.c[q.id]!=null)return;var i=+b.dataset.i;akisYaz(A,q,i,ok(q,i)?2:0);isaret(el,q,i)}});
  var t=$('.tap',el);if(t)t.onclick=function(){cevapYaz(el,q);var j=document.createElement('div');j.className='jd';j.innerHTML='<button data-t="0">bilemedim</button><button data-t="2">bildim</button>';el.appendChild(j);
   $$('button',j).forEach(function(b){b.onclick=function(){j.remove();akisYaz(A,q,null,+b.dataset.t);murekkep(el,+b.dataset.t>0);neden(el,q)}})};
 }
 var olc=1,P,S,say;
 function diz(){
  v.innerHTML='<div class="size"><div class="pages"></div></div>';S=v.firstChild;P=S.firstChild;
  var m=document.createElement('div');m.className='meas';v.appendChild(m);
  var el=qs.map(function(q,i){var b=blok(q,i+1);m.appendChild(b);return b});
  /* açık uçlu sorularda cevabın kaplayacağı satır kadar noktalı çizgi */
  var ans=el.map(function(b,i){var t=$('.h',b);if(!t)return null;t.style.position='static';t.innerHTML='<mark>'+cevap(qs[i])+'</mark>';return t});
  var sat=ans.map(function(t){return t?Math.max(1,Math.round(t.offsetHeight/21)):0});
  ans.forEach(function(t,i){if(t){t.style.position='';t.innerHTML='';t.insertAdjacentHTML('beforebegin','<div class="ln"></div>'.repeat(sat[i]))}});
  var bas=document.createElement('div');bas.className='sub1';bas.textContent='Fizyoloji';m.appendChild(bas);
  var hb=bas.offsetHeight+12,hs=el.map(function(b){return b.offsetHeight});
  var d=new Date(),bilgi='<div class="hd"><b>DÖNEM II, '+K.c.ad.toLocaleUpperCase('tr')+'</b><b>'+(dn?'DENEME':'ÇIKMIŞ SORULAR')+'</b><div class="in"><div>Adı Soyadı:</div><div>Soru sayısı: <span>'+qs.length+'</span></div><div>Tarih: <span>'+d.toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'})+'</span></div></div></div>';
  var pg=0,kol=0,y,ust,cp,col;
  function sayfa(){cp=document.createElement('section');cp.className='pg';cp.setAttribute('aria-label','Sayfa '+(pg+1));cp.style.top=pg*(H+22)+'px';ust=pg?UST:178;cp.innerHTML=(pg?'':bilgi)+'<div class="rule" style="top:'+ust+'px"></div><div class="ft">'+(pg+1)+'</div>';P.appendChild(cp);pg++}
  function sutun(){col=document.createElement('div');col.className='col';col.style.cssText='left:'+(kol?X2:X1)+'px;top:'+ust+'px';cp.appendChild(col);y=ust}
  sayfa();sutun();
  el.forEach(function(b,i){var q=qs[i],yd=!i||qs[i-1].d!==q.d,hh=hs[i]+(yd?hb:0);
   if(y+hh-26>ALT&&col.children.length){if(kol){kol=0;sayfa()}else kol=1;sutun()}
   if(yd){var t=document.createElement('div');t.className='sub1';t.textContent=dad(q.d);col.appendChild(t)}
   col.appendChild(b);bagla(b,q);y+=hh});
  m.remove();say=pg;P.style.height=(pg*(H+22))+'px';
  var eski=K.V.kz;olcek(eski&&!dn?eski.z:sigdir());v.scrollTop=!dn&&eski&&eski.n===qs.length?eski.y*olc:0;v.scrollLeft=(S.offsetWidth-v.clientWidth)/2;sayfaNo();
  if(!eski||dn)v.scrollLeft=0;
 }
 function sigdir(){return Math.min(1.9,(v.clientWidth-(v.clientWidth>600?40:0))/W)}
 function olcek(z,cx,cy){
  z=Math.max(.3,Math.min(4,z));if(cx==null){cx=v.clientWidth/2;cy=v.clientHeight/3}
  var r=v.getBoundingClientRect(),s=S.getBoundingClientRect(),px=(cx+r.left-s.left)/olc,py=(cy+r.top-s.top)/olc;
  olc=z;P.style.transform='scale('+z+')';S.style.width=W*z+'px';S.style.height=say*(H+22)*z+'px';
  s=S.getBoundingClientRect();v.scrollLeft+=s.left+px*z-(cx+r.left);v.scrollTop+=s.top+py*z-(cy+r.top);
 }
 var kt;function sayfaNo(){if(!say)return;$('#pg').textContent=Math.min(say,1+Math.floor((v.scrollTop+v.clientHeight*.4)/olc/(H+22)))+' / '+say;
  if(!dn){clearTimeout(kt);kt=setTimeout(function(){if(canli){K.V.kz={z:olc,y:v.scrollTop/olc,n:qs.length};kaydet()}},400)}}
 v.addEventListener('scroll',sayfaNo,{passive:true});
 $('#zk').onclick=function(){if(P){olcek(olc/1.2);sayfaNo()}};$('#zb').onclick=function(){if(P){olcek(olc*1.2);sayfaNo()}};
 $('#zf').onclick=function(){if(P){olcek(sigdir());sayfaNo()}};
 $('#pg').onclick=function(){if(!say)return;var d=dialog('<div class="top"><span>Sayfaya git</span><button data-kapat>Kapat</button></div><div class="grid">'+Array.from({length:say},function(_,i){return'<button data-p="'+i+'">'+(i+1)+'</button>'}).join('')+'</div>');
  $$('[data-p]',d).forEach(function(b){b.onclick=function(){d.close();v.scrollTop=b.dataset.p*(H+22)*olc}})};
 /* iki parmak: yakınlaştır ve aynı anda kaydır */
 var p0=null;
 function iki(e){var a=e.touches[0],b=e.touches[1],r=v.getBoundingClientRect();return{d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top}}
 v.addEventListener('touchstart',function(e){if(e.touches.length===2&&P){p0=iki(e);p0.z=olc;e.preventDefault()}},{passive:false});
 v.addEventListener('touchmove',function(e){if(!p0||e.touches.length!==2)return;e.preventDefault();var p=iki(e);v.scrollLeft-=p.x-(p0.lx==null?p0.x:p0.lx);v.scrollTop-=p.y-(p0.ly==null?p0.y:p0.ly);p0.lx=p.x;p0.ly=p.y;olcek(p0.z*p.d/p0.d,p.x,p.y)},{passive:false});
 v.addEventListener('touchend',function(e){if(e.touches.length<2&&p0){p0=null;sayfaNo()}});
 v.addEventListener('wheel',function(e){if(e.ctrlKey&&P){e.preventDefault();var r=v.getBoundingClientRect();olcek(olc*Math.exp(-e.deltaY*.008),e.clientX-r.left,e.clientY-r.top);sayfaNo()}},{passive:false});
 /* çift dokunuş: boş yerde sütuna yaklaş, tekrar dokununca sayfaya dön */
 v.addEventListener('dblclick',function(e){if(!P||e.target.closest('button'))return;var r=v.getBoundingClientRect(),f=sigdir();if(olc>f*1.15)olcek(f);else olcek(Math.min(4,v.clientWidth/390),e.clientX-r.left,e.clientY-r.top);sayfaNo()});
 var gen=innerWidth;function boy(){if(!canli)return removeEventListener('resize',boy);if(P&&innerWidth!==gen){gen=innerWidth;olcek(sigdir());sayfaNo()}}addEventListener('resize',boy);
}
function kagit0(){kagit()}

/* ---------- yönlendirme ---------- */
var temizle=function(){};
function route(){
 temizle();temizle=function(){};document.querySelectorAll('dialog').forEach(function(d){d.close()});
 var m=/^#\/k([12])(?:\/(\w+))?/.exec(location.hash);
 if(!m){if(!location.hash&&!route.ilk){route.ilk=1;history.replaceState(null,'','#/k'+(ld('v2-son',2)===1?1:2));return route()}route.ilk=1;return ana()}
 route.ilk=1;
 yukle(+m[1]).then(function(){({coz:coz,bildikce:bildikce,akis:akis,kagit:kagit0,deneme:deneme,songun:songun,ara:ara}[m[2]]||kurul)()},function(){h('<main class="s"><h1>Sorular yüklenemedi</h1><p>İnternet bağlantını kontrol edip yeniden dene.</p><button class="btn">Yeniden dene</button></main>');$('.btn').onclick=route});
}
addEventListener('hashchange',function(){if(!/\/deneme/.test(location.hash)&&DN&&DN.bit)DN=null;route();window.scrollTo(0,0)});
localStorage.setItem('gorunum','v2');tema();
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
route();
})();
