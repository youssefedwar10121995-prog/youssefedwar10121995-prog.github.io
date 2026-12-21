(function(){
'use strict';
var docEl=document.documentElement;docEl.classList.remove('no-js');docEl.classList.add('js');
var ROOT=document.body.getAttribute('data-root')||'';
var PAGE=document.body.getAttribute('data-page')||'';
function $(s,c){return (c||document).querySelector(s);}
function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));}
function el(tag,attrs,kids){var e=document.createElement(tag);if(attrs){for(var k in attrs){if(k==='text')e.textContent=attrs[k];else if(k==='class')e.className=attrs[k];else e.setAttribute(k,attrs[k]);}}(kids||[]).forEach(function(c){e.appendChild(typeof c==='string'?document.createTextNode(c):c);});return e;}
function enc(s){return encodeURIComponent(s);}

/* ---------- menu ---------- */
var mb=$('.menu-btn'),nav=$('#nav');
if(mb&&nav){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o?'true':'false');});}

/* ---------- share helpers ---------- */
$$('[data-copy]').forEach(function(b){b.addEventListener('click',function(){var u=b.getAttribute('data-copy')||location.href;var done=function(){var t=b.textContent;b.textContent='Link copied';setTimeout(function(){b.textContent=t;},1800);};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(done,function(){window.prompt('Copy this link',u);});}else{window.prompt('Copy this link',u);}});});
$$('[data-native-share]').forEach(function(b){if(navigator.share){b.classList.remove('hidden');b.addEventListener('click',function(){navigator.share({title:document.title,url:b.getAttribute('data-native-share')||location.href}).catch(function(){});});}});

/* ---------- store data ---------- */
var storePromise=null;
function loadStore(){if(!storePromise){storePromise=fetch(ROOT+'data/store.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('store '+r.status);return r.json();});}return storePromise;}
window.YES={loadStore:loadStore};
function money(n,cur){var v=Number(n);if(!isFinite(v))return '';var s=(v%1===0)?String(v):v.toFixed(2);return (cur==='USD'||!cur?'$':cur+' ')+s;}
function priceFor(store,photo,lic){var o=photo.prices&&photo.prices[lic.id];if(o!==undefined&&o!==null&&o!==''&&isFinite(Number(o))&&Number(o)>0)return Number(o);return Number(lic.price);}
function minPrice(store,photo){var m=Infinity;store.licences.forEach(function(l){var p=priceFor(store,photo,l);if(p<m)m=p;});return m;}
function photoUrl(photo){return photo.page?ROOT+'photo/'+photo.slug+'/':ROOT+'photo/item/?id='+enc(photo.id);}
function releaseText(r){if(r==='confirmed')return 'Model release: on file';if(r==='not-needed')return 'No identifiable people in this photo';return 'Model release: not confirmed. Ask before any commercial use of a photo showing people.';}
function catName(store,id){var c=store.categories.filter(function(c){return c.id===id;})[0];return c?c.name:id;}

/* ---------- lightbox ---------- */
var LB=null;
function buildLB(){
 var root=el('div',{class:'lb',role:'dialog','aria-modal':'true','aria-label':'Photo viewer'});
 var top=el('div',{class:'top'},[el('span',{class:'cnt',text:''}),el('button',{type:'button','aria-label':'Close viewer',text:'\u00d7'})]);
 var stage=el('div',{class:'stage'});
 var img=el('img',{alt:''});
 var prev=el('button',{type:'button',class:'nav-b prev','aria-label':'Previous photo',text:'\u2039'});
 var next=el('button',{type:'button',class:'nav-b next','aria-label':'Next photo',text:'\u203a'});
 stage.appendChild(img);stage.appendChild(prev);stage.appendChild(next);
 var cap=el('div',{class:'cap'},[el('b',{text:''}),el('span',{class:'sub',text:''}),el('a',{class:'btn',href:'#',text:'View details and licence options'})]);
 root.appendChild(top);root.appendChild(stage);root.appendChild(cap);document.body.appendChild(root);
 LB={root:root,img:img,cnt:$('.cnt',root),title:$('b',cap),sub:$('.sub',cap),link:$('a',cap),close:$('button',top),prev:prev,next:next,list:[],i:0,opener:null,store:null};
 LB.close.addEventListener('click',closeLB);prev.addEventListener('click',function(){stepLB(-1);});next.addEventListener('click',function(){stepLB(1);});
 root.addEventListener('click',function(e){if(e.target===root||e.target===stage)closeLB();});
 document.addEventListener('keydown',function(e){if(!LB.root.classList.contains('open'))return;if(e.key==='Escape')closeLB();else if(e.key==='ArrowLeft')stepLB(-1);else if(e.key==='ArrowRight')stepLB(1);else if(e.key==='Tab'){var f=$$('button,a[href]',LB.root);if(!f.length)return;var first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
 var sx=null;stage.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
 stage.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)stepLB(dx<0?1:-1);},{passive:true});
}
function showLB(){var p=LB.list[LB.i];LB.img.src=ROOT+p.preview;LB.img.alt=p.alt||p.title;LB.title.textContent=p.title;
 LB.sub.textContent=catName(LB.store,p.category)+' \u00b7 from '+money(minPrice(LB.store,p),LB.store.site.currency)+' \u00b7 Watermarked preview';
 LB.link.href=photoUrl(p);LB.cnt.textContent=(LB.i+1)+' / '+LB.list.length;
 var n=LB.list[(LB.i+1)%LB.list.length],pr=LB.list[(LB.i-1+LB.list.length)%LB.list.length];(new Image()).src=ROOT+n.preview;(new Image()).src=ROOT+pr.preview;}
function openLB(store,list,i,opener){if(!LB)buildLB();LB.store=store;LB.list=list;LB.i=i;LB.opener=opener;LB.root.classList.add('open');document.body.style.overflow='hidden';showLB();LB.close.focus();}
function stepLB(d){LB.i=(LB.i+d+LB.list.length)%LB.list.length;showLB();}
function closeLB(){LB.root.classList.remove('open');document.body.style.overflow='';if(LB.opener&&LB.opener.focus)LB.opener.focus();}

/* ---------- gallery ---------- */
function initGallery(){
 var grid=$('#grid');if(!grid)return;var fixedCat=grid.getAttribute('data-cat')||'';
 loadStore().then(function(store){
  var all=store.photos.filter(function(p){return p.visible!==false;});
  var state={cat:fixedCat,q:''};
  var params=new URLSearchParams(location.search);
  if(!fixedCat&&params.get('cat'))state.cat=params.get('cat');
  if(params.get('q'))state.q=params.get('q');
  var input=$('#q'),count=$('#count'),chips=$$('[data-chip]'),empty=$('#empty');
  if(input)input.value=state.q;
  function match(p){if(state.cat&&p.category!==state.cat)return false;if(!state.q)return true;var hay=(p.title+' '+catName(store,p.category)+' '+(p.tags||[]).join(' ')+' '+p.id).toLowerCase();return state.q.toLowerCase().split(/\s+/).every(function(w){return !w||hay.indexOf(w)>-1;});}
  function render(){
   var list=all.filter(match);grid.textContent='';
   var shown=0,PAGE=48,more=document.getElementById('loadmore');
   if(!more){more=el('button',{class:'btn ghost',id:'loadmore',type:'button',text:'Load more photos'});more.style.cssText='display:block;margin:26px auto';grid.parentNode.insertBefore(more,grid.nextSibling);}
   function thumb(p){return ROOT+p.preview.replace(/^previews\//,'previews/t/');}
   function addMore(){
    var end=Math.min(shown+PAGE,list.length);
    for(var i=shown;i<end;i++){(function(p,i){
     var a=el('a',{class:'tile',href:photoUrl(p),'data-id':p.id});
     var im=el('img',{src:thumb(p),alt:p.alt||p.title,width:String(p.w),height:String(p.h),decoding:'async'});
     if(i>5)im.setAttribute('loading','lazy');
     a.appendChild(im);a.appendChild(el('span',{class:'meta'},[el('b',{text:p.title}),'from '+money(minPrice(store,p),store.site.currency)]));
     a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1)return;e.preventDefault();openLB(store,list,i,a);});
     grid.appendChild(a);})(list[i],i);}
    shown=end;more.style.display=shown<list.length?'block':'none';
   }
   more._add=addMore;more.onclick=addMore;addMore();
   if(window.IntersectionObserver&&!more._io){more._io=new IntersectionObserver(function(es){if(es[0].isIntersecting&&more._add)more._add();},{rootMargin:'600px'});more._io.observe(more);}
   if(count)count.textContent=list.length+(list.length===1?' photo':' photos')+(state.cat?' in '+catName(store,state.cat):'')+(state.q?' matching "'+state.q+'"':'');
   if(empty)empty.classList.toggle('hidden',list.length>0);
   chips.forEach(function(c){var on=(c.getAttribute('data-chip')||'')===state.cat;c.setAttribute('aria-pressed',on?'true':'false');});
   if(!fixedCat){var u=new URLSearchParams();if(state.cat)u.set('cat',state.cat);if(state.q)u.set('q',state.q);var s=u.toString();try{history.replaceState(null,'',location.pathname+(s?'?'+s:''));}catch(e){}}
  }
  chips.forEach(function(c){c.addEventListener('click',function(e){if(fixedCat)return;e.preventDefault();state.cat=c.getAttribute('data-chip')||'';render();});});
  if(input)input.addEventListener('input',function(){state.q=input.value.trim();render();});
  var f=$('#sform');if(f)f.addEventListener('submit',function(e){e.preventDefault();});
  render();
 }).catch(function(){var m=$('#count');if(m)m.textContent='Could not load the live price list. The photos below are still shown; please reload the page.';});
}

/* ---------- purchase panel ---------- */
var linksPromise=null;
function loadLinks(){if(!linksPromise){linksPromise=fetch(ROOT+'data/payhip-links.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};});}return linksPromise;}
function safePayhip(u){try{var x=new URL(String(u||'').trim());if(x.protocol!=='https:')return '';var h=x.hostname.toLowerCase();if(h==='payhip.com'||h==='www.payhip.com'||/\.payhip\.com$/.test(h))return x.href;}catch(e){}return '';}
function addSchema(o){try{var s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify(o);document.head.appendChild(s);}catch(e){}}
function absURL(p){try{return new URL(p,location.href).href;}catch(e){return '';}}
function pageDesc(){var m=document.querySelector('meta[name="description"]');return m?(m.getAttribute('content')||''):'';}
function pageImg(){var i=document.querySelector('figure img')||document.querySelector('img');return i?absURL(i.getAttribute('src')||''):'';}
function offerSchema(name,sku,url,cur,prices){try{var ps=(prices||[]).filter(function(n){return isFinite(n)&&n>0;});if(!ps.length||!url)return;var lo=Math.min.apply(null,ps),hi=Math.max.apply(null,ps);var o={"@context":"https://schema.org","@type":"Product","name":name,"sku":sku,"description":pageDesc(),"brand":{"@type":"Brand","name":"Youssef Edwar Studio"},"offers":{"@type":"AggregateOffer","lowPrice":lo,"highPrice":hi,"priceCurrency":cur,"offerCount":ps.length,"availability":"https://schema.org/InStock","url":url}};var im=pageImg();if(im)o.image=[im];addSchema(o);}catch(e){}}
function initBuy(photoFromPage){
 var box=$('#buy');if(!box)return;
 Promise.all([loadStore(),loadLinks()]).then(function(res){
  var store=res[0],links=res[1]||{};
  var id=box.getAttribute('data-id')||'';var photo=photoFromPage||store.photos.filter(function(p){return p.id===id;})[0];
  if(!photo){box.textContent='';box.appendChild(el('p',{text:'This photo is no longer listed.'}));return;}
  var cur=store.site.currency||'USD';var email=store.site.email;
  box.textContent='';
  box.appendChild(el('h2',{text:'Licence options'}));
  if(photo.forSale===false){box.appendChild(el('p',{text:'This photo is not available for licensing right now.'}));return;}
  var opts=el('div',{class:'opts'});
  store.licences.forEach(function(l){opts.appendChild(el('div',{class:'opt',style:'cursor:default'},[el('span',{style:'flex:1'},[el('b',{},[l.name+' licence',el('span',{text:money(priceFor(store,photo,l),cur)})]),el('small',{text:l.summary})])]));});
  box.appendChild(opts);
  var url=safePayhip(links[photo.id]);
  var wrap=el('div');
  if(url){
   offerSchema(photo.title,'photo-'+photo.id,url,cur,store.licences.map(function(l){return priceFor(store,photo,l);}));
   wrap.appendChild(el('a',{class:'btn',style:'display:block',href:url,target:'_blank',rel:'noopener noreferrer',text:'License this photo on Payhip'}));
   wrap.appendChild(el('p',{style:'font-size:.9rem;color:var(--muted);margin-top:10px',text:'You choose your licence and complete the purchase on Payhip, a separate service that handles payment and delivery of the file. Nothing is bought or delivered on this website.'}));
  }else{
   wrap.appendChild(el('button',{type:'button',class:'btn',style:'display:block;width:100%',disabled:'disabled','aria-disabled':'true',text:'Buy button coming soon'}));
   wrap.appendChild(el('p',{style:'font-size:.9rem;color:var(--muted);margin-top:10px',text:'The purchase link for this photo is not available yet. Check back soon, or email us with questions.'}));
   wrap.appendChild(el('a',{class:'btn ghost sm',href:'mailto:'+email+'?subject='+enc('Question about photo '+photo.id+' '+photo.title),text:'Email a question'}));
  }
  box.appendChild(wrap);
  box.appendChild(el('p',{style:'font-size:.85rem;color:var(--muted);margin-top:14px'},['Full terms: ',el('a',{href:ROOT+'licences/',text:'licence types'}),' and ',el('a',{href:ROOT+'how-it-works/',text:'how buying works'}),'.']));
  box.appendChild(el('div',{class:'note',style:'margin-top:12px'},['Copyright stays with Youssef Edwar. Every licence is non-exclusive.']));
  var facts=el('ul',{class:'facts'});[['Photo ID',photo.id],['Category',catName(store,photo.category)],['What you receive','The original file, without watermark. The preview on this page is watermarked and is not the licensed file.'],['People',releaseText(photo.release)]].forEach(function(r){facts.appendChild(el('li',{},[el('b',{text:r[0]+': '}),r[1]]));});
  box.appendChild(facts);
 }).catch(function(){var b2=$('#buy');if(b2){b2.textContent='';b2.appendChild(el('p',{text:'The price list could not be loaded. Please reload the page.'}));}});
}
function initDynPhoto(){
 var box=$('#buy');if(!box)return;var id=new URLSearchParams(location.search).get('id')||'';
 loadStore().then(function(store){
  var p=store.photos.filter(function(x){return x.id===id&&x.visible!==false;})[0];
  var fig=$('#dyn-fig');
  if(!p){if(fig)fig.textContent='';$('#dyn-title').textContent='Photo not found';box.textContent='';box.appendChild(el('p',{},['This photo is not listed. ',el('a',{href:ROOT+'gallery/',text:'Browse the gallery'}),'.']));return;}
  document.title=p.title+' | Youssef Edwar Studio';
  $('#dyn-title').textContent=p.title;
  var im=el('img',{src:ROOT+p.preview,alt:p.alt||p.title,width:String(p.w),height:String(p.h),decoding:'async'});fig.textContent='';fig.appendChild(im);
  fig.appendChild(el('figcaption',{class:'wmnote',text:'Watermarked preview. The licensed file is the original, delivered by email after payment is confirmed.'}));
  var c=$('#dyn-cat');c.textContent=catName(store,p.category);c.href=ROOT+'gallery/?cat='+enc(p.category);
  box.setAttribute('data-id',p.id);initBuy(p);
 }).catch(function(){});
}

/* ---------- magazine ---------- */
function initMag(){
 var list=$('#articles');if(!list)return;var cards=$$('.card',list);var input=$('#q'),count=$('#count'),empty=$('#empty'),chips=$$('[data-chip]');var state={cat:'',q:''};
 var params=new URLSearchParams(location.search);if(params.get('q'))state.q=params.get('q');if(input)input.value=state.q;
 var fixed=list.getAttribute('data-cat')||'';if(fixed)state.cat=fixed;
 function render(){var n=0;cards.forEach(function(c){var ok=(!state.cat||c.getAttribute('data-cat')===state.cat)&&(!state.q||state.q.toLowerCase().split(/\s+/).every(function(w){return !w||c.getAttribute('data-text').indexOf(w)>-1;}));c.classList.toggle('hidden',!ok);if(ok)n++;});
  if(count)count.textContent=n+(n===1?' article':' articles');if(empty)empty.classList.toggle('hidden',n>0);
  chips.forEach(function(c){c.setAttribute('aria-pressed',((c.getAttribute('data-chip')||'')===state.cat)?'true':'false');});}
 chips.forEach(function(c){c.addEventListener('click',function(e){if(fixed)return;e.preventDefault();state.cat=c.getAttribute('data-chip')||'';render();});});
 if(input)input.addEventListener('input',function(){state.q=input.value.trim();render();});
 var f=$('#sform');if(f)f.addEventListener('submit',function(e){e.preventDefault();});
 render();
}


/* ---------- design purchase panel ---------- */
var designsPromise=null;
function loadDesigns(){if(!designsPromise){designsPromise=fetch(ROOT+'data/designs.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('designs '+r.status);return r.json();});}return designsPromise;}
var dlinksPromise=null;
function loadDesignLinks(){if(!dlinksPromise){dlinksPromise=fetch(ROOT+'data/design-links.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};});}return dlinksPromise;}
function initDesignBuy(){
 var box=$('#buy');if(!box)return;
 Promise.all([loadStore(),loadDesigns(),loadDesignLinks()]).then(function(res){
  var store=res[0],data=res[1]||{},links=res[2]||{};
  var slug=box.getAttribute('data-slug')||'';
  var d=(data.designs||[]).filter(function(x){return x.slug===slug;})[0];
  if(!d){box.textContent='';box.appendChild(el('p',{text:'This design is no longer listed.'}));return;}
  var cur=store.site.currency||'USD';var email=store.site.email;
  box.textContent='';
  box.appendChild(el('h2',{text:'Licence options'}));
  var opts=el('div',{class:'opts'});
  store.licences.forEach(function(l){opts.appendChild(el('div',{class:'opt',style:'cursor:default'},[el('span',{style:'flex:1'},[el('b',{},[l.name+' licence',el('span',{text:money(l.price,cur)})]),el('small',{text:l.summary})])]));});
  box.appendChild(opts);
  var url=safePayhip(links[d.slug]);
  var wrap=el('div');
  if(url){
   offerSchema(d.title,'design-'+d.id,url,cur,store.licences.map(function(l){return Number(l.price);}));
   wrap.appendChild(el('a',{class:'btn',style:'display:block',href:url,target:'_blank',rel:'noopener noreferrer',text:'License this design on Payhip'}));
   wrap.appendChild(el('p',{style:'font-size:.9rem;color:var(--muted);margin-top:10px',text:'You choose your licence and complete the purchase on Payhip, a separate service that handles payment and delivery of the files. Nothing is bought or delivered on this website.'}));
  }else{
   wrap.appendChild(el('button',{type:'button',class:'btn',style:'display:block;width:100%',disabled:'disabled','aria-disabled':'true',text:'Buy button coming soon'}));
   wrap.appendChild(el('p',{style:'font-size:.9rem;color:var(--muted);margin-top:10px',text:'This design is being listed on Payhip. Check back shortly, or email us with questions.'}));
   wrap.appendChild(el('a',{class:'btn ghost sm',href:'mailto:'+email+'?subject='+enc('Question about design '+d.title),text:'Email a question'}));
  }
  box.appendChild(wrap);
  box.appendChild(el('p',{style:'font-size:.85rem;color:var(--muted);margin-top:14px'},['Full terms: ',el('a',{href:ROOT+'licences/',text:'licence types'}),' and ',el('a',{href:ROOT+'how-it-works/',text:'how buying works'}),'.']));
  box.appendChild(el('div',{class:'note',style:'margin-top:12px'},['Copyright stays with Youssef Edwar. Every licence is non-exclusive.']));
  var facts=el('ul',{class:'facts'});[['Design ID',d.id],['Collection',d.groupName],['What you receive',d.files||'The high-resolution transparent PNG and the print-ready JPG, without watermark. The preview on this page is watermarked and is not the licensed file.'],['Original work','Drawn by hand in code. Not generated by AI.']].forEach(function(r){facts.appendChild(el('li',{},[el('b',{text:r[0]+': '}),r[1]]));});
  box.appendChild(facts);
 }).catch(function(){var b2=$('#buy');if(b2){b2.textContent='';b2.appendChild(el('p',{text:'The price list could not be loaded. Please reload the page.'}));}});
}

if(PAGE==='gallery')initGallery();
else if(PAGE==='photo')initBuy();
else if(PAGE==='design')initDesignBuy();
else if(PAGE==='photo-dyn')initDynPhoto();
else if(PAGE==='magazine')initMag();
})();

