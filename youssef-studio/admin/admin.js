(function(){
'use strict';
var OWNER='youssefedwar10121995-prog',REPO='youssefedwar10121995-prog.github.io',DIR='youssef-studio',BRANCH='main';
var API='https://api.github.com/repos/'+OWNER+'/'+REPO;
var app=document.getElementById('app');
var token=localStorage.getItem('yes_token')||'';
var store=null,sha=null,dirty=false,links=null,lsha=null,ldirty=false;
function $(s,c){return (c||document).querySelector(s);}
function el(tag,attrs,kids){var e=document.createElement(tag);if(attrs){for(var k in attrs){if(k==='text')e.textContent=attrs[k];else if(k==='class')e.className=attrs[k];else if(k==='value')e.value=attrs[k];else e.setAttribute(k,attrs[k]);}}(kids||[]).forEach(function(c){e.appendChild(typeof c==='string'?document.createTextNode(c):c);});return e;}
function slugify(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'photo';}
function msg(kind,text){var m=$('#msgs');if(!m)return;m.textContent='';m.appendChild(el('div',{class:'msg '+kind,role:'status',text:text}));try{m.scrollIntoView({block:'nearest'});}catch(e){}}
function gh(method,path,body){return fetch(API+path,{method:method,headers:{'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok){var e=new Error((j&&j.message)||('GitHub error '+r.status));e.status=r.status;throw e;}return j;});});}
function b64utf8(s){var b=new TextEncoder().encode(s),bin='';for(var i=0;i<b.length;i++)bin+=String.fromCharCode(b[i]);return btoa(bin);}
function fromb64utf8(s){var bin=atob(s.replace(/\n/g,'')),b=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return new TextDecoder().decode(b);}
function loadStore(){return gh('GET','/contents/'+DIR+'/data/store.json?ref='+BRANCH).then(function(j){sha=j.sha;store=JSON.parse(fromb64utf8(j.content));dirty=false;return gh('GET','/contents/'+DIR+'/data/payhip-links.json?ref='+BRANCH);}).then(function(j){lsha=j.sha;links=JSON.parse(fromb64utf8(j.content));ldirty=false;});}
function saveLinks(text){return gh('PUT','/contents/'+DIR+'/data/payhip-links.json',{message:text||'Update Payhip links',content:b64utf8(JSON.stringify(links,null,1)),sha:lsha,branch:BRANCH}).then(function(j){lsha=j.content.sha;ldirty=false;});}
function safePayhip(u){try{var x=new URL(String(u||'').trim());var h=x.hostname.toLowerCase();if(x.protocol==='https:'&&(h==='payhip.com'||h==='www.payhip.com'||/\.payhip\.com$/.test(h)))return x.href;}catch(e){}return '';}
function saveStore(text){return gh('PUT','/contents/'+DIR+'/data/store.json',{message:text||'Update store settings',content:b64utf8(JSON.stringify(store,null,1)),sha:sha,branch:BRANCH}).then(function(j){sha=j.content.sha;dirty=false;});}

/* ---------- watermark on the phone ---------- */
function makePreview(file){
 return createImageBitmap(file,{imageOrientation:'from-image'}).then(function(bm){
  var max=1400,s=Math.min(1,max/Math.max(bm.width,bm.height));var w=Math.round(bm.width*s),h=Math.round(bm.height*s);
  var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.drawImage(bm,0,0,w,h);
  var fs=Math.max(18,Math.round(w*0.034));x.save();x.translate(w/2,h/2);x.rotate(-30*Math.PI/180);x.font='700 '+fs+'px Arial, Helvetica, sans-serif';x.textBaseline='middle';
  var t='YOUSSEF EDWAR STUDIO',tw=x.measureText(t).width,stepX=tw+fs*3,stepY=fs*5;var R=Math.hypot(w,h)/2;
  for(var yy=-R,row=0;yy<R;yy+=stepY,row++){for(var xx=-R-(row%2?stepX/2:0);xx<R;xx+=stepX){x.fillStyle='rgba(0,0,0,.28)';x.fillText(t,xx+1,yy+1);x.fillStyle='rgba(255,255,255,.47)';x.fillText(t,xx,yy);}}
  x.restore();var f2=Math.max(14,Math.round(w*0.026));x.font='700 '+f2+'px Arial, Helvetica, sans-serif';x.textAlign='right';x.fillStyle='rgba(0,0,0,.6)';x.fillText('\u00a9 Youssef Edwar Studio',w-w*0.03+1,h-f2*0.9+1);x.fillStyle='rgba(255,255,255,.92)';x.fillText('\u00a9 Youssef Edwar Studio',w-w*0.03,h-f2*0.9);
  return new Promise(function(res,rej){c.toBlob(function(b){b?res({blob:b,w:w,h:h}):rej(new Error('Could not make the preview'));},'image/jpeg',0.86);});
 });
}
function blobToB64(b){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1]);};r.onerror=rej;r.readAsDataURL(b);});}

/* ---------- views ---------- */
function connectView(){
 app.textContent='';
 app.appendChild(el('div',{id:'msgs'}));
 var p=el('div',{class:'panel'},[el('h2',{text:'Connect this phone'}),
  el('p',{text:'To change prices or add photos from this page, paste your GitHub access token once. It is kept only in this browser on this phone and is sent only to GitHub.'}),
  el('p',{text:'Create it at github.com: Settings, Developer settings, Fine-grained tokens. Choose only the repository youssefedwar10121995-prog.github.io, and give it Contents: Read and write.'})]);
 var f=el('form',{class:'form'});var inp=el('input',{type:'password',autocomplete:'off',placeholder:'github_pat_...','aria-label':'GitHub token'});
 f.appendChild(el('label',{text:'GitHub token'}));f.appendChild(inp);
 var b=el('button',{type:'submit',class:'btn',style:'margin-top:14px',text:'Connect'});f.appendChild(b);
 f.addEventListener('submit',function(ev){ev.preventDefault();token=inp.value.trim();if(!token)return;msg('info','Checking...');loadStore().then(function(){localStorage.setItem('yes_token',token);mainView();}).catch(function(e){token='';msg('err','Could not connect: '+e.message+'. Check that the token has Contents: Read and write for this repository.');});});
 p.appendChild(f);app.appendChild(p);
}
function mainView(tab){
 tab=tab||'photos';app.textContent='';app.appendChild(el('div',{id:'msgs'}));
 var tabs=el('div',{class:'tabs',role:'tablist'});[['photos','Photos and prices'],['add','Add photos'],['settings','Settings'],['more','More']].forEach(function(t){var b=el('button',{type:'button',role:'tab','aria-selected':t[0]===tab?'true':'false',text:t[1]});b.addEventListener('click',function(){mainView(t[0]);});tabs.appendChild(b);});
 app.appendChild(tabs);
 var bar=el('div',{class:'panel'+(dirty?'':' hidden'),id:'savebar'},[el('p',{text:'You have changes that are not published yet.'})]);
 var sb=el('button',{type:'button',class:'btn',text:'Publish changes'});sb.addEventListener('click',publish);bar.appendChild(sb);app.appendChild(bar);
 if(tab==='photos')photosView();else if(tab==='add')addView();else if(tab==='settings')settingsView();else moreView();
}
function markDirty2(){var s=$('#savebar');if(s)s.classList.remove('hidden');}
function markDirty(){dirty=true;ldirty=ldirty;var s=$('#savebar');if(s)s.classList.remove('hidden');}
function publish(){msg('info','Publishing...');(dirty?saveStore('Update store settings from the settings page'):Promise.resolve()).then(function(){return ldirty?saveLinks('Update Payhip links from the settings page'):null;}).then(function(){var s=$('#savebar');if(s)s.classList.add('hidden');msg('ok','Published. The live site updates within 1 to 2 minutes.');}).catch(function(e){msg('err','Could not publish: '+e.message+(e.status===409?' (the file changed elsewhere; reload this page and try again)':''));});}
function num(v){v=String(v).trim();if(v==='')return '';var n=Number(v);return isFinite(n)&&n>0?n:'';}
function photosView(){
 var wrap=el('div');var q=el('input',{type:'search',placeholder:'Search your photos','aria-label':'Search',style:'width:100%;padding:11px 13px;border:1px solid var(--line);border-radius:10px;margin-bottom:10px'});wrap.appendChild(q);
 var list=el('div');wrap.appendChild(list);
 function draw(){list.textContent='';var t=q.value.toLowerCase();store.photos.filter(function(p){return !t||(p.title+' '+p.id+' '+p.category).toLowerCase().indexOf(t)>-1;}).slice(0,60).forEach(function(p){
  var row=el('div',{class:'prow'},[el('img',{src:'../'+p.preview,alt:'',width:'70',height:'70'}),el('div',{},[el('b',{text:p.title}),el('div',{style:'font-size:.85rem;color:var(--muted)',text:'ID '+p.id+' \u00b7 '+p.category+(p.forSale===false?' \u00b7 not for sale':'')+(p.visible===false?' \u00b7 hidden':'')})])]);
  var acts=el('div',{class:'acts'});var eb=el('button',{type:'button',class:'btn ghost sm',text:'Edit'});eb.addEventListener('click',function(){editView(p);});acts.appendChild(eb);row.appendChild(acts);list.appendChild(row);});
  if(store.photos.length>60&&!t)list.appendChild(el('p',{style:'color:var(--muted)',text:'Showing the first 60. Use search to find others.'}));}
 q.addEventListener('input',draw);draw();app.appendChild(wrap);
}
function field(label,input){return el('div',{},[el('label',{text:label}),input]);}
function editView(p){
 app.textContent='';app.appendChild(el('div',{id:'msgs'}));
 var f=el('form',{class:'form panel'});f.appendChild(el('h2',{text:p.title+' (ID '+p.id+')'}));
 var title=el('input',{type:'text',value:p.title});f.appendChild(field('Title',title));
 var cat=el('select');store.categories.forEach(function(c){var o=el('option',{value:c.id,text:c.name});if(c.id===p.category)o.selected=true;cat.appendChild(o);});f.appendChild(field('Category',cat));
 var tags=el('input',{type:'text',value:(p.tags||[]).join(' ')});f.appendChild(field('Search keywords (separated by spaces)',tags));
 var row=el('div',{class:'row c3'});var pi={};store.licences.forEach(function(l){var i=el('input',{type:'number',min:'1',step:'0.01',inputmode:'decimal',placeholder:'default '+l.price,value:(p.prices&&p.prices[l.id])||''});pi[l.id]=i;row.appendChild(field(l.name+' price (USD)',i));});f.appendChild(row);
 f.appendChild(el('p',{style:'color:var(--muted);font-size:.88rem',text:'Leave a price empty to use the default price from Settings.'}));
 var pu=el('input',{type:'url',placeholder:'https://payhip.com/b/...',value:links[p.id]||''});f.appendChild(field('Payhip product page for this photo (the Buy button opens it)',pu));
 var sale=el('select');[['true','Yes, available to license'],['false','No, not for sale']].forEach(function(o){var op=el('option',{value:o[0],text:o[1]});if(String(p.forSale!==false)===o[0])op.selected=true;sale.appendChild(op);});f.appendChild(field('Available for sale',sale));
 var vis=el('select');[['true','Shown on the site'],['false','Hidden from the site']].forEach(function(o){var op=el('option',{value:o[0],text:o[1]});if(String(p.visible!==false)===o[0])op.selected=true;vis.appendChild(op);});f.appendChild(field('Visibility',vis));
 var rel=el('select');[['unconfirmed','Model release not confirmed'],['confirmed','Model release on file'],['not-needed','No identifiable people']].forEach(function(o){var op=el('option',{value:o[0],text:o[1]});if((p.release||'unconfirmed')===o[0])op.selected=true;rel.appendChild(op);});f.appendChild(field('People in the photo',rel));
 var ok=el('button',{type:'submit',class:'btn',style:'margin-top:16px',text:'Save'});var bk=el('button',{type:'button',class:'btn ghost',style:'margin:16px 0 0 8px',text:'Back'});bk.addEventListener('click',function(){mainView('photos');});f.appendChild(ok);f.appendChild(bk);
 f.addEventListener('submit',function(ev){ev.preventDefault();var bad='';p.title=title.value.trim()||p.title;p.category=cat.value;p.tags=tags.value.toLowerCase().split(/\s+/).filter(Boolean);p.prices={};
  store.licences.forEach(function(l){var n=num(pi[l.id].value);if(n!=='')p.prices[l.id]=n;});var u=pu.value.trim();if(u){var s2=safePayhip(u);if(s2){links[p.id]=s2;ldirty=true;}else bad='Payhip link';}else if(links[p.id]){links[p.id]='';ldirty=true;}
  p.forSale=sale.value==='true';p.visible=vis.value==='true';p.release=rel.value;p.alt=p.title+', '+store.categories.filter(function(c){return c.id===p.category;})[0].name.toLowerCase()+' photograph by Youssef Edwar';
  dirty=true;mainView('photos');markDirty2();if(bad)msg('err','The Payhip link was ignored: only https payhip.com links are accepted.');else msg('ok','Saved on this page. Press Publish changes to put it on the website.');});
 app.appendChild(f);
}
function addView(){
 var f=el('form',{class:'form panel'});f.appendChild(el('h2',{text:'Add photos'}));
 f.appendChild(el('p',{text:'Pick photos from this phone. A watermarked copy is made on the phone and only that copy is uploaded. The original stays on your phone. You upload the original to Payhip yourself.'}));
 var file=el('input',{type:'file',accept:'image/*',multiple:'multiple'});f.appendChild(field('Photos',file));
 var cat=el('select');store.categories.forEach(function(c){cat.appendChild(el('option',{value:c.id,text:c.name}));});f.appendChild(field('Category for these photos',cat));
 var title=el('input',{type:'text',placeholder:'For one photo. For several, titles come from the file names.'});f.appendChild(field('Title (optional)',title));
 var go=el('button',{type:'submit',class:'btn',style:'margin-top:16px',text:'Add to the store'});f.appendChild(go);
 f.addEventListener('submit',function(ev){ev.preventDefault();var files=[].slice.call(file.files||[]);if(!files.length){msg('err','Choose at least one photo first.');return;}
  go.disabled=true;var done=0;var ids=store.photos.map(function(p){return parseInt(p.id,10)||0;});var next=Math.max.apply(null,ids)+1;
  var chain=Promise.resolve();
  files.forEach(function(fl){chain=chain.then(function(){msg('info','Preparing '+(done+1)+' of '+files.length+'...');return makePreview(fl).then(function(r){
    var id=String(next++).padStart(3,'0');var t=(files.length===1&&title.value.trim())||fl.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim()||('Photo '+id);var slug=slugify(t)+'-'+id;var path='previews/'+slug+'.jpg';
    return blobToB64(r.blob).then(function(b){return gh('PUT','/contents/'+DIR+'/'+path,{message:'Add watermarked preview '+slug,content:b,branch:BRANCH});}).then(function(){
      store.photos.push({id:id,slug:slug,title:t,category:cat.value,preview:path,w:r.w,h:r.h,alt:t+', photograph by Youssef Edwar',tags:slugify(t).split('-').filter(Boolean),forSale:true,visible:true,prices:{},release:'unconfirmed',page:false,added:new Date().toISOString().slice(0,10),originalName:fl.name});links[id]='';ldirty=true;done++;});});});});
  chain.then(function(){return saveStore('Add '+done+' photo(s)').then(function(){return saveLinks('Add Payhip link slots');});}).then(function(){msg('ok',done+' photo(s) added. They appear on the site in 1 to 2 minutes. Add the original file to Payhip yourself, then paste the Payhip link in Photos and prices.');go.disabled=false;}).catch(function(e){msg('err','Stopped: '+e.message+'. '+done+' photo(s) were prepared. Reload and check the list before trying again.');go.disabled=false;});});
 app.appendChild(f);
}
function settingsView(){
 var f=el('form',{class:'form panel'});f.appendChild(el('h2',{text:'Settings'}));
  var em=el('input',{type:'email',value:store.site.email});f.appendChild(field('Contact email',em));
 f.appendChild(el('h2',{style:'margin-top:20px',text:'Default prices (USD)'}));var pr={};
 store.licences.forEach(function(l){var i=el('input',{type:'number',min:'1',step:'0.01',inputmode:'decimal',value:l.price});pr[l.id]=i;f.appendChild(field(l.name+' licence',i));});
 var ok=el('button',{type:'submit',class:'btn',style:'margin-top:16px',text:'Save'});f.appendChild(ok);
 f.addEventListener('submit',function(ev){ev.preventDefault();store.site.email=em.value.trim()||store.site.email;store.licences.forEach(function(l){var n=num(pr[l.id].value);if(n!=='')l.price=n;});markDirty();mainView('settings');msg('ok','Saved on this page. Press Publish changes to put it on the website.');});
 app.appendChild(f);
}
function moreView(){
 var p=el('div',{class:'panel'},[el('h2',{text:'More'}),el('p',{text:'Signed in to GitHub as a token stored on this phone.'})]);
 var o=el('button',{type:'button',class:'btn ghost',text:'Forget the token on this phone'});o.addEventListener('click',function(){localStorage.removeItem('yes_token');token='';store=null;connectView();});p.appendChild(o);
 p.appendChild(el('p',{style:'margin-top:14px;color:var(--muted);font-size:.9rem',text:'Payments and delivery of originals happen on Payhip. This page only changes the showcase: prices shown here, titles, categories, links and new watermarked previews.'}));
 app.appendChild(p);
}
window.addEventListener('beforeunload',function(e){if(dirty){e.preventDefault();e.returnValue='';}});
if(token){app.appendChild(el('div',{id:'msgs'}));app.appendChild(el('p',{text:'Loading...'}));loadStore().then(function(){mainView();}).catch(function(e){token='';localStorage.removeItem('yes_token');connectView();msg('err','Could not load: '+e.message);});}else connectView();
})();
