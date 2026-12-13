/* Quick-nav dock: jump to any homepage section, tracks the active one */
(function(){
  var page=document.querySelector('.page');if(!page)return;
  var S=[['Intro','.section-hero'],['About','.section-about'],['Work','.section-projects'],['Services','.section-services'],['Journey','.section-journey'],['Praise','.section-testimonials']];
  S=S.map(function(s){return{n:s[0],el:document.querySelector(s[1])}}).filter(function(s){return s.el&&s.el.offsetParent!==null});
  var pad=function(i){return (i<9?'0':'')+(i+1)};
  var nav=document.createElement('nav');nav.className='qn';nav.setAttribute('aria-label','Quick links');
  var arrow='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l5-5 5 5"/></svg>';
  nav.innerHTML='<div class="qn-rail"><div class="qn-count"><b>01</b><span>/ '+pad(S.length-1)+'</span></div><ul class="qn-list"><span class="qn-line"></span><span class="qn-fill"></span>'+
   S.map(function(s,i){return '<li><button class="qn-btn" type="button" data-i="'+i+'" aria-label="Go to '+s.n+'"><span class="qn-dot"></span><span class="qn-tip"><i>'+pad(i)+'</i>'+s.n+'</span></button></li>'}).join('')+
   '</ul><button class="qn-top" type="button" aria-label="Back to top">'+arrow+'</button></div>'+
   '<button class="qn-pill" type="button" aria-expanded="false" aria-label="Open quick links"><b>01</b><span class="qn-pn">'+S[0].n+'</span>'+arrow+'<span class="qn-pbar"></span></button>'+
   '<div class="qn-sheet" role="menu">'+S.map(function(s,i){return '<a role="menuitem" tabindex="0" data-i="'+i+'"><i>'+pad(i)+'</i>'+s.n+'</a>'}).join('')+'</div>';
  document.body.appendChild(nav);
  var btns=[].slice.call(nav.querySelectorAll('.qn-btn')),links=[].slice.call(nav.querySelectorAll('.qn-sheet a')),
      cnt=nav.querySelector('.qn-count b'),fill=nav.querySelector('.qn-fill'),list=nav.querySelector('.qn-list'),
      pill=nav.querySelector('.qn-pill'),pb=pill.querySelector('b'),pn=nav.querySelector('.qn-pn'),pbar=nav.querySelector('.qn-pbar');
  var cur=-1,ftimer;
  function targetY(s){
    var y=null;
    try{if(window.ScrollTrigger){ScrollTrigger.getAll().forEach(function(t){if(y===null&&(t.trigger===s.el||t.pin===s.el)&&t.pin)y=t.start})}}catch(e){}
    if(y===null)y=s.el.getBoundingClientRect().top+page.scrollTop;
    if(!(s.el.className||'').match(/journey|hero/))y-=70;return Math.max(0,Math.round(y));
  }
  function go(i){
    var y=i<0?0:targetY(S[i]);nav.classList.remove('open');pill.setAttribute('aria-expanded','false');
    if(window.lenis&&lenis.scrollTo){try{lenis.scrollTo(y,{duration:1.6,easing:function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}});return}catch(e){}}
    var a=page.scrollTop,d=y-a,t0=performance.now(),D=1400;
    (function step(t){var k=Math.min(1,(t-t0)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;page.scrollTop=a+d*e;if(k<1)requestAnimationFrame(step)})(t0);
  }
  btns.forEach(function(b){b.addEventListener('click',function(){go(+b.dataset.i)})});
  links.forEach(function(a){a.addEventListener('click',function(){go(+a.dataset.i)});a.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go(+a.dataset.i)}})});
  nav.querySelector('.qn-top').addEventListener('click',function(){go(-1)});
  pill.addEventListener('click',function(){var o=nav.classList.toggle('open');pill.setAttribute('aria-expanded',o)});
  document.addEventListener('click',function(e){if(!nav.contains(e.target)){nav.classList.remove('open');pill.setAttribute('aria-expanded','false')}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')nav.classList.remove('open')});
  function setActive(i){
    if(i===cur)return;cur=i;
    btns.forEach(function(b,k){b.classList.toggle('act',k===i);b.classList.remove('flash')});
    links.forEach(function(a,k){a.classList.toggle('act',k===i)});
    cnt.textContent=pad(i);pb.textContent=pad(i);pn.textContent=S[i].n;
    btns[i].classList.add('flash');clearTimeout(ftimer);ftimer=setTimeout(function(){btns[i].classList.remove('flash')},1700);
  }
  var tick=false;
  function update(){
    tick=false;var h=innerHeight,a=0;
    S.forEach(function(s,i){if(s.el.getBoundingClientRect().top<=h*.42)a=i});
    setActive(a);
    var max=page.scrollHeight-page.clientHeight,p=max>0?Math.min(1,page.scrollTop/max):0;
    var L=list.offsetHeight-28;fill.style.height=Math.max(0,L*p)+'px';pbar.style.width=(p*100)+'%';
  }
  function req(){if(!tick){tick=true;requestAnimationFrame(update)}}
  page.addEventListener('scroll',req,{passive:true});addEventListener('resize',req);

  /* top navbar + mobile menu + logo + CTA: same smooth jumps as the dock */
  function jumpEl(el,toEnd){
    var y=toEnd?page.scrollHeight:(function(){var f=S.filter(function(x){return x.el===el})[0];return f?targetY(f):Math.max(0,Math.round(el.getBoundingClientRect().top+page.scrollTop-70))})();
    var ham=document.querySelector('.ham-navbar'),tg=document.querySelector('.two26-nav-toggle-btn');
    if(ham&&tg&&getComputedStyle(ham).display!=='none'){tg.click()}
    setTimeout(function(){
      if(window.lenis&&lenis.scrollTo){try{lenis.scrollTo(y,{duration:1.6,easing:function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}});return}catch(e){}}
      page.scrollTo({top:y,behavior:'smooth'});
    },ham&&tg&&getComputedStyle(ham).display!=='none'?350:0);
  }
  var MAP={work:'.section-projects',services:'.section-services',about:'.section-about',journey:'.section-journey'};
  function wire(a,fn,label){a.setAttribute('href',label);a.addEventListener('click',function(e){e.preventDefault();fn()})}
  [].slice.call(document.querySelectorAll('.navbar-link-btn')).forEach(function(a){
    var tn=a.querySelector('.navlink-text'),t=((tn&&tn.textContent)||'').trim().toLowerCase(),sel=MAP[t],el=sel&&document.querySelector(sel);
    if(el)wire(a,function(){jumpEl(el)},'#'+t);
  });
  [].slice.call(document.querySelectorAll('.navbar-logo')).forEach(function(a){wire(a,function(){go(-1)},'#top')});
  update();
  setTimeout(function(){nav.classList.add('on');req()},1800);
})();
