/* Okları çizer. Satır biçimi (script.ok içinde):
   kimden kenar oran > kime kenar oran | tip | etiket | t dx dy | eğim
   kenar: t r b l; "kimlik @ x y" fotoğrafın içinde bir nokta (0-1); tip: y (ok), k (baskı, T uç), z (noktalı ok), - (uçsuz). "m:" ile başlayan satır telefonda, "d:" tablette geçerli. */
(function(){
var NS='http://www.w3.org/2000/svg',N={t:[0,-1],r:[1,0],b:[0,1],l:[-1,0]};
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e}
function ciz(){
 var tel=!matchMedia('(min-width:700px)').matches;
 document.querySelectorAll('.s').forEach(function(s){
  s.querySelectorAll(':scope>svg,.e').forEach(function(e){e.remove()});
  var R=s.getBoundingClientRect(),W=tel?390:900,u=R.width/W,H=R.height/u;
  var v=document.createElementNS(NS,'svg');v.setAttribute('viewBox','0 0 '+W+' '+H);v.setAttribute('aria-hidden','true');s.appendChild(v);
  function uc(p){p=p.trim().split(/\s+/);var d=s.querySelector('[data-i="'+p[0]+'"]'),r=d.getBoundingClientRect();if(p[1]=='@')return{i:p[0],n:[0,0],g:1,x:(r.left-R.left+r.width*p[2])/u,y:(r.top-R.top+r.height*p[3])/u};var f=p[2]==null?.5:+p[2],n=N[p[1]],b=5;
   var x=(r.left-R.left)/u,y=(r.top-R.top)/u,w=r.width/u,h=r.height/u;
   return{i:p[0],n:n,x:(n[0]?(n[0]>0?x+w:x):x+w*f)+n[0]*b,y:(n[1]?(n[1]>0?y+h:y):y+h*f)+n[1]*b}}
  s.querySelector('.ok').textContent.trim().split('\n').forEach(function(l){
   l=l.trim();if(!l)return;var on=l.slice(0,2);if(on=='m:'||on=='d:'){if((on=='m:')!=tel)return;l=l.slice(2)}
   var q=l.split('|').map(function(a){return a.trim()}),ab=q[0].split('>'),a=uc(ab[0]),b=uc(ab[1]),tip=q[1]||'y';
   var g=(q[4]?+q[4]:.42)*Math.hypot(b.x-a.x,b.y-a.y);
   var P=[[a.x,a.y],[a.x+a.n[0]*g,a.y+a.n[1]*g],[b.x+b.n[0]*g,b.y+b.n[1]*g],[b.x,b.y]];
   function add(d,c){var p=el('path',{d:d},v);p.setAttribute('class',c||'');p.dataset.a=a.i;p.dataset.b=b.i}
   add('M'+P[0]+'C'+P[1]+' '+P[2]+' '+P[3],tip=='-'?'':tip=='y'?'':tip);
   if(b.g){el('circle',{cx:b.x,cy:b.y,r:4.5,'data-a':a.i,'data-b':b.i},v);tip='-'}
   var nx=b.n[0],ny=b.n[1],px=-ny,py=nx;
   if(tip=='k')add('M'+[b.x+px*8,b.y+py*8]+'L'+[b.x-px*8,b.y-py*8],'k');
   else if(tip!='-')add('M'+[b.x+nx*8+px*5.5,b.y+ny*8+py*5.5]+'L'+[b.x,b.y]+'L'+[b.x+nx*8-px*5.5,b.y+ny*8-py*5.5]);
   if(q[2]){var o=(q[3]||'.5').split(/\s+/).map(Number),t=o[0],m=1-t,c=[m*m*m,3*m*m*t,3*m*t*t,t*t*t],X=0,Y=0;
    P.forEach(function(p,i){X+=c[i]*p[0];Y+=c[i]*p[1]});
    var e=document.createElement('span');e.className='e';e.innerHTML=q[2];e.dataset.a=a.i;e.dataset.b=b.i;
    e.style.left='calc('+(X+(o[1]||0))+'*var(--u))';e.style.top='calc('+(Y+(o[2]||0))+'*var(--u))';s.appendChild(e)}
  });
 });
}
/* Hormona dokununca yalnız onun bağlantıları kalır. */
function birak(){document.querySelectorAll('.odak').forEach(function(s){s.classList.remove('odak')});document.querySelectorAll('.ac').forEach(function(e){e.classList.remove('ac')});document.querySelectorAll('.h').forEach(function(h){h.setAttribute('aria-pressed','false')})}
function sec(h){var acik=h.classList.contains('ac');birak();if(acik)return;var s=h.closest('.s'),i=h.dataset.i,K={};K[i]=1;h.setAttribute('aria-pressed','true');
 s.querySelectorAll('[data-a]').forEach(function(e){if(e.dataset.a==i||e.dataset.b==i){e.classList.add('ac');K[e.dataset.a]=K[e.dataset.b]=1}});
 s.querySelectorAll('.d').forEach(function(d){if(K[d.dataset.i]||(d.dataset.k||'').split(' ').indexOf(i)>=0)d.classList.add('ac')});s.classList.add('odak')}
document.querySelectorAll('.h:not(.hh)').forEach(function(h){h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-pressed','false')});
document.addEventListener('click',function(e){var h=e.target.closest('.h:not(.hh)');h?sec(h):birak()});
document.addEventListener('keydown',function(e){if((e.key=='Enter'||e.key==' ')&&e.target.classList.contains('h')){e.preventDefault();sec(e.target)}});
var w=0;function yenile(){if(innerWidth!=w){w=innerWidth;birak();ciz()}}
addEventListener('resize',yenile);(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){w=innerWidth;ciz()});addEventListener('load',ciz);
})();
