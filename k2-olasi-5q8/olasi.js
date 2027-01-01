/* Olası sorular. Sorular sorular.json'da; çıkmışlar sitedeki ortak veriden okunur. Ayrıntı: OKU.md */
(function(){
var app=document.getElementById('app'),YOL='../donem2/kurul2/kurul-sonu/cikmislar/',L='ABCDE',K='k2-olasi',S=[],by=null,sec='once',c={};
try{c=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
function yaz(){try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}}
function j(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw Error(u);return r.json()})}

/* cevap şık metniyle saklanır: sıra değişirse eski işaret kaymaz */
function secili(q){var i=q.o.indexOf(c[q.id]);return i<0?null:i}
function bolumler(){var b=[['once','Önce bunlar',S.filter(function(q){return q.yil.length>2})]];
  S.forEach(function(q){var x=b.find(function(y){return y[0]===q.ders});x?x[2].push(q):b.push([q.ders,q.ders,[q]])});
  b.push(['yanlis','Yanlışlarım',S.filter(function(q){var s=secili(q);return s!=null&&s!==q.a})]);return b}
function cikmis(){return by?Promise.resolve(by):j(YOL+'data.json').then(function(d){by={};d.forEach(function(q){by[q.id]=q});return by})}
function temiz(h){var d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('img,script,style').forEach(function(x){x.remove()});return d.body.textContent.replace(/refiek/g,'reflek').trim()}
function el(t,cl,tx){var e=document.createElement(t);if(cl)e.className=cl;if(tx!=null)e.textContent=tx;return e}
function soru(q,n,top){
  var a=el('article','so');a.appendChild(el('small','',n+' / '+top+' · '+q.ders));a.appendChild(el('div','q',q.q));
  q.o.forEach(function(o,i){var b=el('button','o');b.appendChild(el('i','',L[i]));b.appendChild(el('span','',o));b.onclick=function(){c[q.id]=o;yaz();ac(i);say()};a.appendChild(b)});
  function ac(s){
    a.querySelectorAll('.o').forEach(function(b,i){b.disabled=true;if(i===q.a){b.classList.add('dg');b.appendChild(el('em','','Doğru'))}else if(i===s){b.classList.add('yn');b.appendChild(el('em','','Senin cevabın'))}});
    var d=el('div','ac'),p=el('p');p.innerHTML=q.e;d.appendChild(p);
    d.appendChild(el('p','n','Neden bekliyorum: '+q.n));
    var ek=el('div','ek'),k1=el('div','kutu'),k2=el('div','kutu');k1.hidden=k2.hidden=true;
    var b1=el('button','','Slaytı göster');b1.onclick=function(){if(!k1.firstChild)q.sl.forEach(function(s){var m=el('img');m.alt='Ders slaydı, '+q.ders+' '+parseInt(s.split('_')[1],10);m.src='img/'+s+'.jpg';k1.appendChild(m)});k1.hidden=!k1.hidden;b1.textContent=k1.hidden?'Slaytı göster':'Slaytı gizle'};ek.appendChild(b1);
    if(q.il.length){var ad=q.il.length>1?'Benzer '+q.il.length+' çıkmış':'Benzer çıkmış',b2=el('button','',ad);b2.onclick=function(){
      if(k2.firstChild){k2.hidden=!k2.hidden;return}
      b2.disabled=true;cikmis().then(function(){q.il.forEach(function(id){var z=by[id];if(!z)return;var x=el('div','c');x.appendChild(el('p','',temiz(z.q)));
        var cv=z.a===-1?temiz(z.at||''):z.a.map(function(i){return temiz(z.o[i])}).join('; ');x.appendChild(el('p')).appendChild(el('b','',cv));x.appendChild(el('small','',z.s.join(', ')));k2.appendChild(x)});k2.hidden=false}).catch(function(){b2.textContent='Çıkmış yüklenemedi, yeniden dene'}).then(function(){b2.disabled=false})};ek.appendChild(b2)}
    d.appendChild(ek);d.appendChild(k1);d.appendChild(k2);a.appendChild(d)}
  var s=secili(q);if(s!=null)ac(s);return a}
var sayac,liste;
function say(){var ck=liste.filter(function(q){return secili(q)!=null}),d=ck.filter(function(q){return secili(q)===q.a});sayac.textContent=ck.length?liste.length+' sorunun '+ck.length+' tanesini çözdün, '+d.length+' doğru.':sec==='once'?'Konusu en az üç farklı yıl sorulmuş '+liste.length+' soru.':liste.length+' soru.';
  var y=app.querySelector('[data-b=yanlis] span');if(y)y.textContent=bolumler().pop()[2].length}
function ciz(){
  app.textContent='';app.appendChild(el('h1','','Olası sorular'));
  app.appendChild(el('p','mut','Kurul 2 fizyoloji, şimdiye kadarki 5 ders. Bunlar çıkmış değil, arşivdeki eğilime bakarak yazdığım tahminler.'));
  var b=bolumler(),nav=el('nav');b.forEach(function(x){var t=el('button','',x[1]);t.dataset.b=x[0];t.appendChild(el('span','',x[2].length));t.setAttribute('aria-pressed',x[0]===sec);t.onclick=function(){sec=x[0];ciz();scrollTo(0,0)};nav.appendChild(t)});app.appendChild(nav);
  liste=b.find(function(x){return x[0]===sec})[2];sayac=app.appendChild(el('small'));sayac.setAttribute('aria-live','polite');
  liste.forEach(function(q,i){app.appendChild(soru(q,i+1,liste.length))});say();
  if(!liste.length){sayac.textContent='Yanlışın yok.';return}
  var son=el('div','son'),r=el('button','','Bu bölümü baştan çöz');r.onclick=function(){liste.forEach(function(q){delete c[q.id]});yaz();if(sec==='yanlis')sec='once';ciz();scrollTo(0,0)};son.appendChild(r);app.appendChild(son)}
j('sorular.json').then(function(d){S=d;ciz()}).catch(function(){app.innerHTML='<p class="bekle">Sorular yüklenemedi. Sayfayı yenile.</p>'});
})();
