// shared by all new pages: menu, sticky button, opened photo
const $=i=>document.getElementById(i),nav=$('nav');
function sc(){nav.classList.toggle('on',scrollY>30);
  const s=$('stick');if(!s)return;const h=$('heroBtn'),f=$('lead-form')||$('end');
  s.classList.toggle('show',(h?h.getBoundingClientRect().bottom<0:scrollY>500)&&f.getBoundingClientRect().top>innerHeight-60)}
addEventListener('scroll',sc,{passive:true});addEventListener('resize',sc);addEventListener('load',sc);sc();
const tg=o=>{nav.classList.toggle('open',o);$('burger').setAttribute('aria-expanded',nav.classList.contains('open'))};
$('burger').onclick=()=>tg();$('menu').onclick=()=>tg(false);
// gallery: open a photo full size
const lb=$('lb');let Z=[...document.querySelectorAll('.zoom')], zi=0,tx=null;
const show=i=>{zi=(i+Z.length)%Z.length;const m=Z[zi].querySelector('img');$('lbi').src=m.src;$('lbi').alt=m.alt;$('lbp').hidden=$('lbn').hidden=Z.length<2;if(Z[zi].dataset.q)$('lbb').href=Z[zi].dataset.q};
const shut=back=>{lb.hidden=true;document.documentElement.classList.remove('lock');if(back)Z[zi].focus({preventScroll:true})};
const open_=z=>{Z=[...document.querySelectorAll('.zoom')].filter(x=>x.offsetParent);show(Z.indexOf(z));lb.hidden=false;document.documentElement.classList.add('lock');$('lbx').focus()};
document.querySelectorAll('.zoom').forEach(z=>z.onclick=()=>open_(z));
$('lbx').onclick=()=>shut(true);$('lbp').onclick=()=>show(zi-1);$('lbn').onclick=()=>show(zi+1);$('lbb').onclick=()=>shut(false);
lb.onclick=e=>{if(e.target===lb)shut(true)};
lb.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>45)show(zi+(d<0?1:-1))});
addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')shut(true);if(e.key==='ArrowLeft')show(zi-1);if(e.key==='ArrowRight')show(zi+1);
  if(e.key==='Tab'){const b=[...lb.querySelectorAll('button,a')],k=b.indexOf(document.activeElement);e.preventDefault();b[(k+(e.shiftKey?-1:1)+b.length)%b.length].focus()}});

// forms: send through form-submit.js (same address, same analytics events as before), then show the thank-you line
function sendForm(f,build){const er=f.querySelector('.err');f.addEventListener('submit',async e=>{e.preventDefault();er.hidden=true;
  window.beezzStartFormSubmit(f);
  try{await window.beezzSubmitLead(await build());f.classList.add('sent');f.querySelector('.ok').scrollIntoView({behavior:'smooth',block:'nearest'})}
  catch(x){er.textContent=x.message||'Something went wrong. Please try again.';er.hidden=false}
  window.beezzResetFormSubmit(f)})}
