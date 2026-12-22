// Menu mobile
const burger=document.getElementById('burger'),menu=document.getElementById('menu');
const setMenu=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Fermer le menu':'Ouvrir le menu')};
burger.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

// Barre de navigation : ombre après scroll
const nav=document.getElementById('nav');
const onScroll=()=>nav.classList.toggle('scrolled',scrollY>20);
addEventListener('scroll',onScroll,{passive:true});onScroll();

// Lien actif selon la section visible
const links=[...menu.querySelectorAll('a')];
const secs=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
if('IntersectionObserver' in window){
  const so=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting)links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id));
  }),{rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(s=>so.observe(s));
}

// Apparition au scroll
document.documentElement.classList.add('js');
const els=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
  els.forEach(el=>io.observe(el));
}else els.forEach(el=>el.classList.add('in'));

// Barre de progression de lecture
const bar=document.getElementById('progress');
const prog=()=>{const m=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${m>0?scrollY/m:0})`};
addEventListener('scroll',prog,{passive:true});prog();

// Visionneuse : une réalisation = un groupe d'images navigables
const lb=document.getElementById('lightbox'),lbImg=lb.querySelector('img'),count=lb.querySelector('.count');
const prevBtn=lb.querySelector('.prev'),nextBtn=lb.querySelector('.next');
let group=[],idx=0;
const show=i=>{
  idx=(i+group.length)%group.length;
  const img=group[idx].querySelector('img');
  lbImg.classList.remove('in');
  lbImg.src=img.currentSrc||img.src;lbImg.alt=img.alt;
  requestAnimationFrame(()=>lbImg.classList.add('in'));
  count.textContent=group.length>1?`${idx+1} / ${group.length}`:'';
  const multi=group.length>1;prevBtn.hidden=nextBtn.hidden=!multi;
  [1,-1].forEach(d=>{const n=group[(idx+d+group.length)%group.length].querySelector('img');new Image().src=n.src}); // précharge les voisines
};
document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{
  const box=b.closest('.project,.gallery,.video');
  group=[...box.querySelectorAll('[data-zoom]')];
  lb.showModal();show(group.indexOf(b));
}));
prevBtn.addEventListener('click',e=>{e.stopPropagation();show(idx-1)});
nextBtn.addEventListener('click',e=>{e.stopPropagation();show(idx+1)});
lb.querySelector('.close').addEventListener('click',()=>lb.close());
lb.addEventListener('click',e=>{if(e.target===lb||e.target.tagName==='FIGURE')lb.close()});
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1)});
// Swipe tactile
let x0=null;
lb.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50)show(idx+(dx<0?1:-1))});

// Lecteur YouTube : l'iframe ne se charge qu'au clic (page plus rapide, pas de cookies avant)
document.querySelectorAll('[data-yt]').forEach(b=>b.addEventListener('click',()=>{
  const p=document.createElement('div');p.className='frame main player';
  p.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0" title="Vidéo YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  b.replaceWith(p);
}));
