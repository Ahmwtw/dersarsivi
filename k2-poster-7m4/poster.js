/* Ders posterleri. Yeni ders eklemek: dersler/<kimlik>.html yaz, dersler.json'a satır ekle. Ayrıntı: OKU.md
   Sorular ve açıklamalar sitedeki ortak veriden okunur, burada kopyası yok. */
(function(){
var app=document.getElementById('app'),YOL='../donem2/kurul2/kurul-sonu/cikmislar/',L='ABCDEFG',by={},ac={},D=[],sira=0;
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function j(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw Error(u);return r.json()})}
var sorular=null;
function soruYukle(){return sorular||(sorular=Promise.all([j(YOL+'data.json'),j('../v2/aciklama-k2.json').catch(function(){return{}})]).then(function(a){
  a[0].forEach(function(q){var f=function(s){return s.replace(/refiek/g,'reflek')};q.q=f(q.q);q.o=q.o.map(f);by[q.id]=q});
  (a[1].duzelt||[]).forEach(function(z){var q=by[z[0]];if(!q)return;var f=function(s){return s.split(z[1]).join(z[2])};q.q=f(q.q);q.o=q.o.map(f)});
  for(var g in a[1].gorsel||{})if(by[g])by[g].ib=a[1].gorsel[g];
  ac=a[1].aciklama||{}}).catch(function(e){sorular=null;throw e}))}
function resim(s){return s.replace(/src="(?!https?:|\/|data:)/g,'src="'+YOL)}
function img(l,alt){return(l||[]).map(function(s){return'<img loading="lazy" src="'+YOL+s+'" alt="'+alt+'">'}).join('')}
function aciklama(q,not){
  var e=q.e,y=/(\d+) farklı yılda soruldu: ([\d, -]+)/.exec(e),zayif=/zayıf eşleş/.test(e),n=[];
  e=e.replace(/🔁[^.<]*\.(<br>)?/g,'').replace(/🔄?\s*Değiştirilmiş hali de var: [\d, -]+\.(<br>)?/gu,'').replace(/⚠️?\s*Cevap öğrenci notundan zayıf[^;]*; kontrol et\./g,'').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]\s*/gu,'').replace(/^(\s|<br>)+|(\s|<br>)+$/g,'');
  if(y)n.push(y[1]+' farklı yılda soruldu.');
  if(ac[q.id])n.push('Açıklama resmî değil.');
  if(zayif)n.push('Cevap öğrenci notundan bulundu, kontrol et.');else if(q.own)n.push('Resmî anahtar yok, cevap hatırlamaya ya da öğrenci notuna dayanıyor.');
  n.push(esc(q.d)+'. '+q.s.map(esc).join(', ')+'.');
  return(ac[q.id]?'<p>'+esc(ac[q.id])+'</p>':'')+(not?'<p class="not">'+esc(not)+'</p>':'')+(e?'<p>'+resim(e)+'</p>':'')+img(q.ia,'Açıklama görseli')+'<p><small>'+n.join(' ')+'</small></p>'}
function soru(c,n){
  var q=by[c[0]];if(!q)return null;
  var el=document.createElement('article');el.className='so';
  el.innerHTML='<small>'+n+(c[1]?' · slayt '+esc(c[1]):'')+'</small><div class="q">'+resim(q.q)+img(q.ib,'Soru görseli')+'</div>'+q.o.map(function(o,i){return'<button class="o" data-i="'+i+'"><i>'+L[i]+'</i><span>'+o+'</span></button>'}).join('')+'<button class="goster">Cevabı göster</button><div class="ac" hidden></div>';
  function goster(sec){
    el.querySelectorAll('.o').forEach(function(b){var i=+b.dataset.i;b.disabled=true;if(q.a!==-1&&q.a.indexOf(i)>=0){b.classList.add('dg');b.lastChild.innerHTML='<mark>'+b.lastChild.innerHTML+'</mark>'}else if(i===sec)b.classList.add('yn')});
    var a=el.querySelector('.ac');a.innerHTML=(q.a===-1?'<p><mark>'+q.at+'</mark></p>':'')+aciklama(q,c[2]);a.hidden=false;el.querySelector('.goster').remove()}
  el.onclick=function(e){var b=e.target.closest('.o');if(b&&!b.disabled)goster(+b.dataset.i);else if(e.target.closest('.goster'))goster(-1)};
  return el}
function ana(){
  document.title='Ders posterleri';
  app.innerHTML='<h1>Ders posterleri</h1><p class="mut">Kurul 2. Her derste poster, kazanımlar, karıştırılanlar ve o dersin çıkmışları var.</p><ul class="liste">'+D.map(function(d){return'<li><a href="#'+d.id+'"><span><b>'+esc(d.ad)+'</b><small>'+esc(d.alt)+'</small></span><span class="say">'+d.cikmis.length+' çıkmış</span></a></li>'}).join('')+'</ul>';
  scrollTo(0,0)}
function ders(d){
  var s=++sira;document.title=d.ad;app.innerHTML='<p class="bekle">Yükleniyor</p>';scrollTo(0,0);
  fetch('dersler/'+d.id+'.html',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(h){
    if(s!==sira)return;
    h=h.replace(/ ([↑↓])/g,'\u00a0$1');
    app.innerHTML='<div class="ust"><a href="#">← Dersler</a><small>'+esc(d.hoca)+'</small></div><h1>'+esc(d.ad)+'</h1>'+h+'<h2 id="cikmis">Çıkmışlar</h2><p class="mut">'+d.cikmis.length+' soru. Şıkka dokununca cevap açılır.</p><div id="cikmislar"></div>';
    var oz=app.querySelector('.oz'),g=document.createElement('div');g.className='git';
    g.innerHTML=[['poster','Poster'],['kazanim','Kazanımlar'],['karistirma','Karıştırılanlar'],['cikmis','Çıkmışlar']].filter(function(x){return document.getElementById(x[0])}).map(function(x){return'<button data-git="'+x[0]+'">'+x[1]+'</button>'}).join('')+'<button data-yokla aria-pressed="false">Kendini yokla</button>';
    oz.after(g);
    g.onclick=function(e){var b=e.target.closest('button');if(!b)return;
      if(b.dataset.git)document.getElementById(b.dataset.git).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
      else{var a=document.body.classList.toggle('yokla');b.setAttribute('aria-pressed',a);b.textContent=a?'Hepsini aç':'Kendini yokla';app.querySelectorAll('.acik').forEach(function(x){x.classList.remove('acik')})}};
    soruYukle().then(function(){if(s!==sira)return;var k=document.getElementById('cikmislar');d.cikmis.forEach(function(c,i){var el=soru(c,i+1);if(el)k.append(el)})}).catch(function(){if(s===sira)document.getElementById('cikmislar').innerHTML='<p>Sorular yüklenemedi. Bağlantını kontrol edip sayfayı yenile.</p>'});
  }).catch(function(){if(s===sira)app.innerHTML='<p class="bekle">Ders yüklenemedi. Bağlantını kontrol edip sayfayı yenile.<br><a href="#">Derslere dön</a></p>'})}
app.addEventListener('click',function(e){if(!document.body.classList.contains('yokla'))return;var m=e.target.closest('mark,g-k,.mek');if(m)m.classList.add('acik')});
function yol(){document.body.classList.remove('yokla');var id=location.hash.slice(1),d=D.filter(function(x){return x.id===id})[0];d?ders(d):(sira++,ana())}
j('dersler.json').then(function(x){D=x;yol();addEventListener('hashchange',yol)}).catch(function(){app.innerHTML='<p class="bekle">Sayfa yüklenemedi. Bağlantını kontrol edip yenile.</p>'});
})();
