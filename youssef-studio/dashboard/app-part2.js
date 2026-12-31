/* ---------- Phase 3: sales system (pure, Node-tested) ----------
   Text-data analysis only: titles/descriptions/categories/keywords already
   stored. No visual/AI image analysis is claimed or performed. */
const CAT_DICT={
 portrait:{en:['portrait','face','model','beauty','expression','studio portrait','headshot','person','close up','looking at camera','natural beauty','facial expression','portrait photography','beauty portrait','elegant portrait','confident','youth','skin','eyes','smile'],ar:['بورتريه','وجه','موديل','جمال','تعبير','تصوير بورتريه','شخص','لقطة قريبة','جمال طبيعي','أناقة','ثقة','عيون','ابتسامة','بشرة']},
 makeup:{en:['makeup','cosmetics','beauty','lipstick','lips','glamour','makeup artist','cosmetic product','beauty salon','glossy lips','eye makeup','foundation','mascara','eyeshadow','beauty industry','makeup application','cosmetology','glam look','beauty portrait','lip gloss'],ar:['مكياج','مستحضرات تجميل','جمال','أحمر شفاه','شفاه','صالون تجميل','لمعان','مكياج عيون','كريم أساس','مسكارا','ظلال عيون','فن المكياج']},
 skincare:{en:['skincare','skin care','facial','beauty treatment','spa','wellness','healthy skin','cosmetic cream','moisturizer','serum','glowing skin','beauty salon','self care','dermatology','skin treatment','natural beauty','face cream','hydration','beauty routine','spa treatment'],ar:['عناية بالبشرة','بشرة','علاج وجه','سبا','صحة','بشرة صحية','كريم','مرطب','سيروم','بشرة متوهجة','عناية ذاتية','ترطيب']},
 hair:{en:['hair','hairstyle','hair salon','hairdresser','beauty salon','long hair','hair care','hair coloring','haircut','styling','barber','hair treatment','curly hair','straight hair','hair fashion','beauty','salon','hairdressing','hair styling','glamour'],ar:['شعر','تسريحة شعر','صالون شعر','مصفف شعر','عناية بالشعر','صبغة شعر','قص شعر','تصفيف','شعر طويل','جمال']},
 nails:{en:['nails','manicure','nail polish','nail art','beauty salon','hands','fingernails','gel nails','nail design','pedicure','nail care','polish','beauty','manicurist','colorful nails','nail studio','glossy nails','hand care','nail fashion','cosmetics'],ar:['أظافر','مانيكير','طلاء أظافر','فن الأظافر','صالون تجميل','يدين','تصميم أظافر','عناية بالأظافر','جمال']},
 jewelry:{en:['jewelry','jewellery','necklace','earrings','ring','gold','luxury','gemstone','diamond','bracelet','pendant','elegant','fashion accessory','bridal jewelry','gold jewelry','precious','ornament','glamour','luxury lifestyle','jewelry store'],ar:['مجوهرات','قلادة','أقراط','خاتم','ذهب','فخامة','أحجار كريمة','ألماس','سوار','أناقة','إكسسوارات']},
 fashion:{en:['fashion','style','dress','clothing','model','elegant','fashion photography','outfit','trend','glamour','beauty','apparel','fashion model','stylish','wardrobe','designer','couture','fashion industry','posing','editorial fashion'],ar:['موضة','أسلوب','فستان','ملابس','موديل','أناقة','تصوير موضة','إطلالة','جمال','أزياء']},
 bridal:{en:['bridal','bride','wedding','wedding dress','marriage','romance','veil','bridal portrait','wedding day','bride portrait','elegant bride','wedding photography','love','celebration','bridal fashion','white dress','wedding ceremony','romantic','bride to be','wedding inspiration'],ar:['عروس','زفاف','فستان زفاف','زواج','رومانسية','طرحة','يوم الزفاف','حب','احتفال','أناقة']},
 dental:{en:['dental','dentist','teeth','smile','dental clinic','oral health','tooth','whitening','dental care','healthy smile','orthodontics','dental treatment','dentistry','bright smile','oral hygiene','dental office','teeth whitening','happy smile','medical','healthcare'],ar:['أسنان','طبيب أسنان','ابتسامة','عيادة أسنان','صحة الفم','تبييض','عناية بالأسنان','ابتسامة صحية','تقويم أسنان']},
 sweets:{en:['sweets','dessert','cake','pastry','bakery','sweet food','chocolate','cupcake','confectionery','baking','delicious','sugar','patisserie','dessert photography','food photography','treat','celebration cake','birthday cake','gourmet','sweet shop'],ar:['حلويات','حلوى','كيك','معجنات','مخبز','شوكولاتة','كب كيك','سكر','تصوير طعام','لذيذ']},
 general:{en:['photography','photo','image','art','creative','design','background','concept','visual','artistic','composition','color','light','studio','digital art','print','poster','wall art','decor','gift'],ar:['تصوير','صورة','فن','إبداع','تصميم','خلفية','لوحة','ديكور','هدية','ألوان']},
 christmas:{en:['christmas','holiday','festive','winter','christmas gift','holiday season','merry christmas','christmas decoration','seasonal','celebration','christmas print','holiday card','festive season','winter holiday','christmas art','gift idea','december','christmas tree','ornament','joy'],ar:['عيد الميلاد','كريسماس','عطلة','شتاء','هدية','احتفال','زينة','موسمي']}
};
const TAG_AR={beauty:'جمال',blue:'أزرق',face:'وجه',model:'موديل',portrait:'بورتريه',soft:'ناعم',cosmetics:'مستحضرات تجميل',gloss:'لمعان',lip:'شفاه',lips:'شفاه',lipstick:'أحمر شفاه',gold:'ذهب',wedding:'زفاف',bride:'عروس',smile:'ابتسامة',hair:'شعر',nails:'أظافر',makeup:'مكياج',skin:'بشرة',dress:'فستان',fashion:'موضة',jewelry:'مجوهرات',christmas:'عيد الميلاد',cake:'كيك',sweet:'حلوى',woman:'امرأة',girl:'فتاة',elegant:'أناقة',luxury:'فخامة',red:'أحمر',pink:'وردي',white:'أبيض',black:'أسود',eyes:'عيون',hand:'يد',hands:'يدين'};
const OCCASION_RULES=[
 {key:'christmas',labelAr:'عيد الميلاد',labelEn:'Christmas',months:[11,12],words:['christmas','xmas','santa','reindeer','christmas tree','noel']},
 {key:'newyear',labelAr:'رأس السنة',labelEn:'New Year',months:[12,1],words:['new year','fireworks','celebration','party','champagne','countdown']},
 {key:'valentine',labelAr:'عيد الحب',labelEn:"Valentine's",months:[1,2],words:['valentine','romance','romantic','love','heart','couple']},
 {key:'wedding',labelAr:'الزفاف',labelEn:'Wedding',months:[4,5,6,7,8,9],words:['wedding','bride','bridal','veil','groom','marriage']},
 {key:'mothersday',labelAr:'عيد الأم',labelEn:"Mother's Day",months:[2,3,5],words:['mother','mom','mothers day','flowers','bouquet']},
 {key:'summer',labelAr:'الصيف',labelEn:'Summer',months:[5,6,7,8],words:['summer','beach','sea','sun','vacation','pool']},
 {key:'winter',labelAr:'الشتاء',labelEn:'Winter',months:[11,12,1,2],words:['winter','snow','cold','cozy']},
 {key:'birthday',labelAr:'أعياد الميلاد',labelEn:'Birthday',months:[1,2,3,4,5,6,7,8,9,10,11,12],words:['birthday','cake','party','balloon','celebration']},
 {key:'beauty',labelAr:'الجمال والعناية',labelEn:'Beauty & Care',months:[1,2,3,4,5,6,7,8,9,10,11,12],words:['beauty','makeup','skincare','spa','salon','cosmetics','nails','hair']},
 {key:'jewelry',labelAr:'المجوهرات',labelEn:'Jewelry',months:[1,2,3,4,5,6,7,8,9,10,11,12],words:['jewelry','necklace','earrings','gemstone','bracelet']},
 {key:'business',labelAr:'الأعمال والتسويق',labelEn:'Business & Marketing',months:[1,2,3,4,5,6,7,8,9,10,11,12],words:['business','office','marketing','advertising','commercial','brand','corporate']}
];
const USE_RULES=[
 {key:'social',labelAr:'منشورات سوشيال ميديا',labelEn:'Social media posts',cats:['portrait','makeup','fashion','bridal','jewelry','nails','hair','skincare']},
 {key:'salon',labelAr:'صالونات ومراكز تجميل',labelEn:'Salons & beauty centers',cats:['makeup','skincare','hair','nails','dental']},
 {key:'ecommerce',labelAr:'متاجر إلكترونية وإعلانات منتجات',labelEn:'E-commerce & product ads',cats:['jewelry','fashion','sweets','general']},
 {key:'print',labelAr:'طباعة ولوحات وهدايا',labelEn:'Prints, wall art & gifts',cats:['general','portrait','fashion']},
 {key:'clinic',labelAr:'عيادات وخدمات صحية',labelEn:'Clinics & health services',cats:['dental','skincare']},
 {key:'weddingbiz',labelAr:'خدمات زفاف ومناسبات',labelEn:'Wedding & events services',cats:['bridal','jewelry','sweets','fashion']}
];
function itemText(i){return ((i.title||'')+' '+(i.description||'')+' '+(i.keywords||'')+' '+(i.category||'')+' '+(i.slug||'').replace(/-/g,' ')).toLowerCase();}
function itemTags(i){return String(i.keywords||'').split(',').map(s=>s.trim()).filter(Boolean);}
function analyzeItem(i,now){
  const txt=itemText(i), tags=itemTags(i), month=(now||new Date()).getMonth()+1;
  const occasions=OCCASION_RULES.filter(r=>r.words.some(w=>txt.includes(w))||(r.key==='beauty'&&['makeup','skincare','hair','nails'].includes(i.category))||(r.key==='jewelry'&&i.category==='jewelry')||(r.key==='wedding'&&i.category==='bridal'));
  const uses=USE_RULES.filter(r=>r.cats.includes(i.category));
  let score=0; const reasons=[];
  if(i.payhip&&isPayhipLink(i.payhip)){score+=25;reasons.push({ar:'رابط شراء جاهز',en:'Buy link ready'});}
  else reasons.push({ar:'ينقصه رابط شراء',en:'Missing buy link'});
  if(tags.length>=6){score+=20;reasons.push({ar:'كلمات مفتاحية غنية ('+tags.length+')',en:'Rich keywords ('+tags.length+')'});}
  else if(tags.length>=3){score+=10;reasons.push({ar:'كلمات مفتاحية متوسطة ('+tags.length+')',en:'Moderate keywords ('+tags.length+')'});}
  else reasons.push({ar:'كلمات مفتاحية قليلة ('+tags.length+')',en:'Few keywords ('+tags.length+')'});
  if((i.title||'').trim().length>=12){score+=15;reasons.push({ar:'عنوان واضح',en:'Clear title'});}
  if((i.description||'').trim().length>=40){score+=15;reasons.push({ar:'وصف مكتمل',en:'Complete description'});}
  const seasonal=occasions.filter(o=>o.months.includes(month));
  if(seasonal.length){score+=25;reasons.push({ar:'مناسب لموسم/مناسبة حالية: '+seasonal.map(o=>o.labelAr).join('، '),en:'Fits current season/occasion: '+seasonal.map(o=>o.labelEn).join(', ')});}
  else if(occasions.length){score+=8;reasons.push({ar:'له مناسبة موسمية قادمة: '+occasions.map(o=>o.labelAr).join('، '),en:'Has an upcoming occasion: '+occasions.map(o=>o.labelEn).join(', ')});}
  if(uses.length){score+=10;reasons.push({ar:'استخدام تجاري: '+uses.map(u=>u.labelAr).join('، '),en:'Commercial use: '+uses.map(u=>u.labelEn).join(', ')});}
  const needs=[];
  if(!i.payhip)needs.push('no-link');
  if(tags.length<6)needs.push('few-keywords');
  if(!(i.title||'').trim())needs.push('no-title');
  if((i.description||'').trim().length<40)needs.push('short-description');
  if(!i.thumb&&!i.preview)needs.push('no-preview');
  return {id:i.id,score:Math.min(100,score),reasons,occasions:occasions.map(o=>o.key),uses:uses.map(u=>u.key),needs};
}
function analyzeOpportunities(items,now){
  const analyzed=items.map(i=>({item:i,a:analyzeItem(i,now)})).sort((x,y)=>y.a.score-x.a.score);
  const bundleMap={};
  for(const {item,a} of analyzed){
    const keys=[...new Set([item.category||'general'].concat(a.occasions))];
    for(const k of keys){(bundleMap[k]=bundleMap[k]||[]).push(item.id);}
  }
  const bundles=Object.keys(bundleMap).filter(k=>bundleMap[k].length>=3)
    .map(k=>({key:k,count:bundleMap[k].length,ids:bundleMap[k].slice(0,200)}))
    .sort((x,y)=>y.count-x.count);
  const needsImprovement=analyzed.filter(x=>x.a.needs.length);
  const campaignIdeas=bundles.slice(0,8).map(b=>{
    const occ=OCCASION_RULES.find(o=>o.key===b.key);
    return {key:b.key,count:b.count,ids:b.ids,
      nameAr:'حملة '+(occ?occ.labelAr:b.key),nameEn:(occ?occ.labelEn:b.key)+' campaign'};
  });
  return {ranked:analyzed,bundles,needsImprovement,campaignIdeas,
    stats:{total:items.length,withLink:items.filter(i=>i.payhip).length,
      needs:needsImprovement.length,topScore:analyzed.length?analyzed[0].a.score:0}};
}
/* Stock metadata: keywords ONLY from the item's own tags/title/description/
   slug/category + that category's related dictionary + combinations of the
   item's own tags. Nothing unrelated is invented to pad the count. */
function stockKeywords(i,lang,target){
  target=target||50;
  const seen=new Set(), out=[];
  const push=w=>{w=String(w||'').trim().toLowerCase().replace(/\s+/g,' ');
    if(w&&w.length>1&&!seen.has(w)&&out.length<target){seen.add(w);out.push(w);}};
  const tags=itemTags(i).map(s=>s.toLowerCase());
  if(!tags.length&&!(i.title||'').trim())return {keywords:[],count:0,complete:false,warning:'insufficient-data'};
  const cat=(i.category||'general').toLowerCase();
  const dict=CAT_DICT[cat]||CAT_DICT.general;
  if(lang==='ar'){
    tags.forEach(tg=>{if(TAG_AR[tg])push(TAG_AR[tg]);});
    (dict.ar||[]).forEach(push);
    const catAr=(dict.ar||[])[0]||'';
    tags.forEach(tg=>{if(TAG_AR[tg]&&catAr)push(TAG_AR[tg]+' '+catAr);});
    (dict.ar||[]).slice(0,8).forEach(w=>push(w+' احترافي'));
    (dict.ar||[]).forEach(w=>push('صورة '+w));
    (dict.ar||[]).forEach(w=>push(w+' للبيع'));
    (dict.ar||[]).forEach((a,x)=>(dict.ar||[]).forEach((b,y)=>{if(y>x&&x<6)push(a+' و'+b);}));
  }else{
    tags.forEach(push);
    String(i.title||'').toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2&&!['the','and','for','with','photo','photograph'].includes(w)).forEach(push);
    dict.en.forEach(push);
    const catWord=cat==='general'?'art':cat;
    tags.forEach(tg=>{if(tg!==catWord)push(tg+' '+catWord);push(tg+' photography');push(tg+' photo');});
    tags.forEach((a,x)=>tags.forEach((b,y)=>{if(y>x)push(a+' '+b);}));
    dict.en.forEach(w=>{if(!w.includes(catWord))push(w+' '+catWord);push('professional '+w);});
    dict.en.slice(0,10).forEach(w=>{push(w+' photography');});
    tags.forEach(tg=>push('professional '+tg));
    push(catWord+' photography');push('commercial '+catWord);push(catWord+' advertising');
    push(catWord+' marketing');push(catWord+' background');push('high resolution '+catWord);
  }
  return {keywords:out,count:out.length,complete:out.length>=target,
    warning:out.length>=target?'':'insufficient-data'};
}
function stockMeta(i,lang){
  const kw=stockKeywords(i,lang,50);
  const title=(i.title||cleanName(i.name)||'').trim();
  const cat=i.category||'';
  let description=(i.description||'').trim();
  if(description.length<40){
    description=lang==='ar'
      ?('صورة «'+title+'»'+(cat?' من تصنيف '+cat:'')+'، مناسبة للاستخدام التجاري والتسويقي حسب شروط الترخيص.')
      :(title+(cat?' — '+cat+' photograph':' photograph')+', suitable for commercial and marketing use under the licence terms.');
  }
  return {id:i.id,filename:(i.slug||i.siteId||i.id)+'.jpg',title,description,
    keywords:kw.keywords,keywordCount:kw.count,complete:kw.complete,warning:kw.warning,
    category:cat,payhip:i.payhip||''};
}
function csvCell(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function csvRow(cells){return cells.map(csvCell).join(',');}
const STOCK_TEMPLATES={
 shutterstock:{name:'Shutterstock',headers:['Filename','Description','Keywords','Categories','Editorial','Mature content','illustration'],
   row:m=>[m.filename,m.description,m.keywords.join(','),m.category,'No','No','No']},
 adobe:{name:'Adobe Stock',headers:['Filename','Title','Keywords','Category','Releases'],
   row:m=>[m.filename,m.title,m.keywords.join(','),m.category,'']},
 dreamstime:{name:'Dreamstime',headers:['Filename','Title','Description','Keywords','Categories'],
   row:m=>[m.filename,m.title,m.description,m.keywords.join(','),m.category]},
 vecteezy:{name:'Vecteezy',headers:['filename','title','description','keywords','category'],
   row:m=>[m.filename,m.title,m.description,m.keywords.join(','),m.category]},
 zoonar:{name:'Zoonar',headers:['filename','title','description','keywords','category'],
   row:m=>[m.filename,m.title,m.description,m.keywords.join(','),m.category]}
};
function stockCSV(platform,metas){
  const tpl=STOCK_TEMPLATES[platform]; if(!tpl)throw new Error('unknown platform '+platform);
  return [csvRow(tpl.headers)].concat(metas.map(m=>csvRow(tpl.row(m)))).join('\n')+'\n';
}
function parseCSV(text){
  const rows=[];let row=[],cell='',q=false;
  text=String(text||'').replace(/\r\n?/g,'\n');
  for(let k=0;k<text.length;k++){const c=text[k];
    if(q){if(c==='"'){if(text[k+1]==='"'){cell+='"';k++;}else q=false;}else cell+=c;}
    else if(c==='"')q=true;
    else if(c===','){row.push(cell);cell='';}
    else if(c==='\n'){row.push(cell);cell='';if(row.some(x=>x.trim()!==''))rows.push(row);row=[];}
    else cell+=c;}
  row.push(cell);if(row.some(x=>x.trim()!==''))rows.push(row);
  if(!rows.length)return {headers:[],records:[]};
  const headers=rows[0].map(h=>h.trim());
  const records=rows.slice(1).map(r=>{const o={};headers.forEach((h,idx)=>o[h]=(r[idx]||'').trim());return o;});
  return {headers,records};
}
function postVariants(platform,i,lang,storeLink){
  const base=postText(platform,i,lang,storeLink);
  const title=i.title||cleanName(i.name)||'Photo', link=i.payhip||storeLink||'';
  const tags=(i.hashtags||itemTags(i).slice(0,8).map(x=>'#'+x.replace(/\s+/g,'_')).join(' '));
  const limit=(PLATFORMS[platform]||{}).limit||2200;
  const cut=s=>s.length>limit?s.slice(0,limit-1)+'…':s;
  const v2=lang==='ar'
    ?cut('✨ جديد في المتجر: '+title+'\nمتاح الآن للشراء والتحميل الفوري.'+(link?'\n🛒 '+link:'')+'\n'+tags)
    :cut('✨ New in the store: '+title+'\nAvailable now for instant download.'+(link?'\n🛒 '+link:'')+'\n'+tags);
  const v3=lang==='ar'
    ?cut(title+' 📸\nلو بتدور على صورة مميزة لمشروعك أو منشورك الجاي، دي اختيارك.'+(link?'\nللشراء: '+link:'')+'\n'+tags)
    :cut(title+' 📸\nLooking for a standout image for your next project or post? This is it.'+(link?'\nGet it: '+link:'')+'\n'+tags);
  return [base,v2,v3];
}
const CAMPAIGN_TEMPLATES=[
 {key:'christmas',nameAr:'حملة عيد الميلاد',nameEn:'Christmas campaign',match:i=>itemText(i).includes('christmas')||i.category==='christmas'},
 {key:'newyear',nameAr:'حملة رأس السنة',nameEn:'New Year campaign',match:i=>/new year|celebration|party|fireworks/.test(itemText(i))},
 {key:'wedding',nameAr:'حملة الزفاف',nameEn:'Wedding campaign',match:i=>i.category==='bridal'||/wedding|bride/.test(itemText(i))},
 {key:'beauty',nameAr:'حملة الجمال والعناية',nameEn:'Beauty & care campaign',match:i=>['makeup','skincare','hair','nails'].includes(i.category)},
 {key:'jewelry',nameAr:'حملة المجوهرات',nameEn:'Jewelry campaign',match:i=>i.category==='jewelry'||/jewelry|gold|diamond/.test(itemText(i))},
 {key:'seasonal',nameAr:'حملة التصاميم الموسمية',nameEn:'Seasonal designs campaign',match:i=>i.source==='design'}
];
function campaignFromTemplate(tpl,items,now){
  const matched=items.filter(tpl.match);
  const ranked=matched.map(i=>({i,s:analyzeItem(i,now).score})).sort((a,b)=>b.s-a.s);
  return {templateKey:tpl.key,matched:matched.length,ids:ranked.slice(0,50).map(x=>x.i.id)};
}
function qualityCheck(items){
  const issues=[]; const titleSeen={}, slugSeen={};
  for(const i of items){
    const tags=itemTags(i).map(s=>s.toLowerCase());
    const dupKw=tags.filter((x,idx)=>tags.indexOf(x)!==idx);
    if(!(i.title||'').trim())issues.push({id:i.id,kind:'empty-title'});
    if((i.description||'').trim().length<20)issues.push({id:i.id,kind:'short-description'});
    if(dupKw.length)issues.push({id:i.id,kind:'duplicate-keywords',detail:[...new Set(dupKw)].join(', ')});
    if(!i.payhip||!isPayhipLink(i.payhip))issues.push({id:i.id,kind:'missing-link'});
    if(!i.thumb&&!i.preview)issues.push({id:i.id,kind:'no-preview'});
    if(!i.category)issues.push({id:i.id,kind:'no-category'});
    const tk=(i.title||'').trim().toLowerCase();
    if(tk){if(titleSeen[tk])issues.push({id:i.id,kind:'duplicate-title',detail:titleSeen[tk]});else titleSeen[tk]=i.id;}
    if(i.slug){if(slugSeen[i.slug])issues.push({id:i.id,kind:'duplicate-slug',detail:slugSeen[i.slug]});else slugSeen[i.slug]=i.id;}
  }
  const byKind={};issues.forEach(x=>byKind[x.kind]=(byKind[x.kind]||0)+1);
  return {issues,byKind,affected:new Set(issues.map(x=>x.id)).size,total:items.length};
}
function safeQualityFix(i){
  const before=JSON.stringify({keywords:i.keywords,hashtags:i.hashtags,title:i.title});
  const seen=new Set();
  i.keywords=itemTags(i).filter(x=>{const k=x.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;}).join(', ');
  const hs=new Set();
  i.hashtags=String(i.hashtags||'').split(/\s+/).filter(x=>{if(!x||hs.has(x.toLowerCase()))return false;hs.add(x.toLowerCase());return true;}).join(' ');
  i.title=String(i.title||'').replace(/\s+/g,' ').trim();
  return JSON.stringify({keywords:i.keywords,hashtags:i.hashtags,title:i.title})!==before;
}
function salesStats(sales,expenses,items,campaigns){
  const total=sales.reduce((s,x)=>s+(+x.amount||0),0);
  const expTotal=(expenses||[]).reduce((s,x)=>s+(+x.amount||0),0);
  const byProduct={},byMonth={},byCampaign={};
  for(const s of sales){
    const pid=s.productId||'unmatched';
    byProduct[pid]=(byProduct[pid]||{count:0,revenue:0});
    byProduct[pid].count+=+s.qty||1;byProduct[pid].revenue+=+s.amount||0;
    const mk=String(s.date||'').slice(0,7)||'unknown';
    byMonth[mk]=(byMonth[mk]||0)+(+s.amount||0);
    const ck=s.campaignId||'none';
    byCampaign[ck]=(byCampaign[ck]||{count:0,revenue:0});
    byCampaign[ck].count+=+s.qty||1;byCampaign[ck].revenue+=+s.amount||0;
  }
  const titleOf=id=>{const it=(items||[]).find(i=>i.id===id);return it?(it.title||it.name):id;};
  const ranked=Object.keys(byProduct).map(id=>({id,title:titleOf(id),count:byProduct[id].count,revenue:byProduct[id].revenue}))
    .sort((a,b)=>b.revenue-a.revenue);
  return {total,count:sales.length,qty:sales.reduce((s,x)=>s+(+x.qty||1),0),
    average:sales.length?total/sales.length:0,expenses:expTotal,net:total-expTotal,
    top:ranked.slice(0,10),bottom:ranked.slice(-10).reverse(),
    byPeriod:Object.keys(byMonth).sort().map(k=>({period:k,revenue:byMonth[k]})),
    byCampaign:Object.keys(byCampaign).map(k=>{const c=(campaigns||[]).find(x=>x.id===k);
      return {id:k,name:c?c.name:k,count:byCampaign[k].count,revenue:byCampaign[k].revenue};})};
}
function importSalesCSV(text,items){
  const {records}=parseCSV(text); const out=[];let matched=0;
  const byId=new Map(),bySite=new Map(),bySlug=new Map();
  for(const i of items||[]){byId.set(i.id,i);if(i.siteId)bySite.set(String(i.siteId),i);if(i.slug)bySlug.set(i.slug,i);}
  for(const r of records){
    const keys=Object.keys(r);const get=(...names)=>{for(const n of names){const k=keys.find(x=>x.toLowerCase()===n);if(k&&r[k])return r[k];}return '';};
    const ref=get('productid','product id','id','siteid','slug','product','item');
    const amount=parseFloat(String(get('amount','revenue','price','total','sale')).replace(/[^0-9.\-]/g,''));
    if(isNaN(amount))continue;
    const item=byId.get(ref)||bySite.get(String(ref))||bySlug.get(ref)||null;
    if(item)matched++;
    out.push({date:get('date','day')||'',productId:item?item.id:'',productRef:ref,
      amount,qty:parseInt(get('qty','quantity','count'))||1,
      campaignId:get('campaignid','campaign')||'',note:get('note','notes')||''});
  }
  return {sales:out,matched,unmatched:out.length-matched};
}
if(typeof module!=='undefined'&&module.exports){
  Object.assign(module.exports,{CAT_DICT,OCCASION_RULES,USE_RULES,analyzeItem,analyzeOpportunities,
    stockKeywords,stockMeta,STOCK_TEMPLATES,stockCSV,parseCSV,postVariants,CAMPAIGN_TEMPLATES,
    campaignFromTemplate,qualityCheck,safeQualityFix,salesStats,importSalesCSV,itemTags});
}

/* ---------- Phase 3: UI wiring (local only) ---------- */
let campaigns=[], sales=[], expenses=[], oppCache=null, stockSelection=new Set(), oppSelection=new Set();
const P3={
 ar:{navOpp:'فرص البيع',navStock:'مصنع Stock',navFactory:'مصنع المنشورات',navCampaigns:'الحملات',navProfit:'الأرباح',navQuality:'الجودة',
  oppTitle:'💡 فرص البيع',oppHint:'تحليل نصي للعناوين والأوصاف والتصنيفات والكلمات المحفوظة فقط — لا تحليل بصري للصورة ولا ذكاء اصطناعي. الدرجة أولوية تسويقية مع سبب كل ترشيح.',
  analyze:'تحليل الفرص الآن',bundles:'مجموعات تجارية مقترحة',campaignIdeas:'اقتراحات حملات',needsImprove:'منتجات تحتاج تحسين بيانات',
  topRanked:'الأعلى أولوية تسويقية',score:'الدرجة',createCampaignSel:'إنشاء حملة من المحدد',selectHint:'علّم على منتجات ثم أنشئ حملة منها بضغطة.',
  stockTitle:'🏭 مصنع بيانات Stock',stockHint:'كلمات مفتاحية من بيانات الصورة نفسها وقاموس تصنيفها فقط — لا كلمات عشوائية. قوالب CSV ملفات للرفع اليدوي، ليست اتصال API بالمنصات. راجع الأعمدة عند الرفع لأن المنصات قد تحدّث قوالبها.',
  pickItem:'اختر منتجًا',genStock:'توليد بيانات Stock',stockLang:'لغة البيانات',copyMeta:'نسخ البيانات',exportCsv:'تصدير CSV للمنصة',
  kwCount:'عدد الكلمات',kwWarn:'⚠️ معلومات غير كافية لتوليد 50 كلمة مرتبطة — أكمل عنوان/كلمات الصورة أولًا بدل اختراع وصف بصري.',
  addToBatch:'إضافة للمجموعة',batchCount:'في مجموعة التصدير',clearBatch:'تفريغ المجموعة',
  factoryTitle:'📣 مصنع المنشورات',factoryHint:'منشورات جاهزة للنسخ أو المشاركة من تطبيقات الهاتف الرسمية. لا نشر مباشر ولا جدولة خلفية — المنصات تتطلب مفاتيح/صلاحيات غير متاحة مجانًا هنا.',
  variant:'صيغة المنشور',genFactory:'تجهيز المنشورات لكل المنصات',
  campTitle:'🎯 مدير الحملات',campHint:'حملات محلية على جهازك: منتجات ونصوص وروابط وحالة ونتائج تدخلها بنفسك.',
  campName:'اسم الحملة',campStart:'البداية',campEnd:'النهاية',campStatus:'الحالة',campNotes:'ملاحظات ونتائج مبيعات مدخلة',
  campText:'نص منشور الحملة',createCamp:'إنشاء الحملة',templates:'قوالب جاهزة (تُملأ من منتجات مطابقة فعليًا، حتى 50)',
  productsN:'منتج',deleteCamp:'حذف الحملة',confirmDelCamp:'حذف هذه الحملة؟',
  profitTitle:'💰 الأرباح والمبيعات',profitHint:'يبدأ فارغًا تمامًا — لا أرقام افتراضية ولا اتصال مباشر بـ Payhip. أدخل مبيعاتك يدويًا أو استورد CSV تقرير مبيعات.',
  saleDate:'تاريخ البيع',saleProduct:'المنتج',saleAmount:'المبلغ',saleQty:'الكمية',saleCampaign:'الحملة (اختياري)',addSale:'إضافة عملية بيع',
  expLabel:'مصروف',expAmount:'مبلغ المصروف',addExp:'إضافة مصروف',importSales:'استيراد CSV مبيعات',exportReport:'تصدير تقرير أرباح CSV',
  revenue:'إجمالي الإيرادات',salesN:'عدد المبيعات',avgSale:'متوسط قيمة البيع',expensesT:'المصروفات',netProfit:'صافي الربح',
  topProducts:'الأعلى مبيعًا',bottomProducts:'الأقل أداءً (من المبيعات المدخلة)',byPeriod:'الإيرادات حسب الفترة',campPerf:'أداء الحملات',
  noSales:'لا مبيعات مدخلة بعد — الأرقام ستظهر هنا بعد إدخالك الحقيقي.',
  qualityTitle:'🧹 مدير جودة المحتوى',qualityHint:'فحص آلي للبيانات المحفوظة. الإصلاح الجماعي الآمن يزيل الكلمات/الهاشتاجات المكررة ويضبط العناوين فقط، مع تراجع.',
  runQuality:'فحص الجودة الآن',showReview:'عرض المحتاج مراجعة',safeFix:'إصلاح جماعي آمن',undoFix:'تراجع عن الإصلاح',affected:'عنصر متأثر',
  localNote:'البيانات المحلية محفوظة داخل متصفح هذا الجهاز فقط (IndexedDB) — ليست مزامنة سحابية. صدّر نسخة JSON بانتظام.',
  emptyFirst:'استورد بيانات الموقع أولًا من تبويب الصور، أو ارفع صورًا جديدة.'},
 en:{navOpp:'Opportunities',navStock:'Stock Factory',navFactory:'Post Factory',navCampaigns:'Campaigns',navProfit:'Profits',navQuality:'Quality',
  oppTitle:'💡 Sales Opportunities',oppHint:'Text analysis of stored titles/descriptions/categories/keywords only — no visual image analysis, no AI. Score is marketing priority with a reason per item.',
  analyze:'Analyze opportunities',bundles:'Suggested commercial bundles',campaignIdeas:'Campaign suggestions',needsImprove:'Products needing data improvement',
  topRanked:'Top marketing priority',score:'Score',createCampaignSel:'Create campaign from selected',selectHint:'Tick products, then create a campaign from them in one tap.',
  stockTitle:'🏭 Stock Metadata Factory',stockHint:'Keywords only from the item data + its category dictionary — no random padding. CSV templates are files for manual upload, not an API connection. Check columns on upload; platforms may update templates.',
  pickItem:'Pick a product',genStock:'Generate Stock metadata',stockLang:'Metadata language',copyMeta:'Copy metadata',exportCsv:'Export platform CSV',
  kwCount:'Keyword count',kwWarn:'⚠️ Not enough information for 50 related keywords — complete the title/keywords first instead of inventing a visual description.',
  addToBatch:'Add to batch',batchCount:'in export batch',clearBatch:'Clear batch',
  factoryTitle:'📣 Post Factory',factoryHint:'Posts ready to copy or share via official phone apps. No direct publishing or background scheduling — platforms require keys/permissions not freely available here.',
  variant:'Post variant',genFactory:'Prepare posts for all platforms',
  campTitle:'🎯 Campaign Manager',campHint:'Local campaigns on your device: products, texts, links, status and results you enter yourself.',
  campName:'Campaign name',campStart:'Start',campEnd:'End',campStatus:'Status',campNotes:'Notes & entered sales results',
  campText:'Campaign post text',createCamp:'Create campaign',templates:'Ready templates (filled from actually matching products, up to 50)',
  productsN:'products',deleteCamp:'Delete campaign',confirmDelCamp:'Delete this campaign?',
  profitTitle:'💰 Profits & Sales',profitHint:'Starts completely empty — no sample numbers and no direct Payhip connection. Enter sales manually or import a sales-report CSV.',
  saleDate:'Sale date',saleProduct:'Product',saleAmount:'Amount',saleQty:'Quantity',saleCampaign:'Campaign (optional)',addSale:'Add sale',
  expLabel:'Expense',expAmount:'Expense amount',addExp:'Add expense',importSales:'Import sales CSV',exportReport:'Export profit report CSV',
  revenue:'Total revenue',salesN:'Sales count',avgSale:'Average sale',expensesT:'Expenses',netProfit:'Net profit',
  topProducts:'Top sellers',bottomProducts:'Lowest performers (from entered sales)',byPeriod:'Revenue by period',campPerf:'Campaign performance',
  noSales:'No sales entered yet — numbers appear here after your real entries.',
  qualityTitle:'🧹 Content Quality Manager',qualityHint:'Automated check of stored data. Safe bulk fix only removes duplicate keywords/hashtags and tidies titles, with undo.',
  runQuality:'Run quality check',showReview:'Show items needing review',safeFix:'Safe bulk fix',undoFix:'Undo fix',affected:'affected items',
  localNote:'Local data is stored inside this device browser only (IndexedDB) — not cloud sync. Export a JSON backup regularly.',
  emptyFirst:'Import site data first from the Images tab, or upload new images.'}
};
const p3=k=>(P3[lang]&&P3[lang][k])||P3.ar[k]||k;
function applyP3Lang(){
  document.querySelectorAll('[data-p3]').forEach(el=>{el.textContent=p3(el.dataset.p3);});
  renderCampaigns(); renderProfit();
  if(typeof renderBundles==='function'){renderBundles();renderTasks();renderPerformance();renderRemarketing();}
}
function itemOptions(sel,limit){
  const cur=sel.value;
  sel.innerHTML=images.slice(0,limit||2486).map(i=>'<option value="'+i.id+'">'+esc((i.title||i.name)+' • '+(i.category||''))+'</option>').join('');
  if(cur&&images.some(i=>i.id===cur))sel.value=cur;
}
function downloadText(text,name,type){
  const blob=new Blob([text],{type:type||'text/csv;charset=utf-8'});
  download(URL.createObjectURL(blob),name);
}
function renderOpportunities(){
  const box=$('oppResults'); if(!box)return;
  if(!images.length){box.innerHTML='<p class="hint">'+esc(p3('emptyFirst'))+'</p>';return;}
  oppCache=analyzeOpportunities(images,new Date());
  const s=oppCache.stats;
  let h='<p class="hint">'+s.total+' • Payhip: '+s.withLink+' • '+esc(p3('needsImprove'))+': '+s.needs+'</p>';
  h+='<h3>'+esc(p3('bundles'))+'</h3>'+oppCache.bundles.slice(0,12).map(b=>
    '<div class="item"><b>'+esc(b.key)+'</b><span class="small">'+b.count+' '+esc(p3('productsN'))+'</span></div>').join('');
  h+='<h3>'+esc(p3('campaignIdeas'))+'</h3>'+oppCache.campaignIdeas.map((c,idx)=>
    '<div class="item"><b>'+esc(lang==='ar'?c.nameAr:c.nameEn)+'</b><span class="small">'+c.count+' '+esc(p3('productsN'))+'</span>'+
    '<div class="row"><button class="btn primary" data-idea="'+idx+'">'+esc(p3('createCamp'))+'</button></div></div>').join('');
  h+='<h3>'+esc(p3('topRanked'))+'</h3><p class="hint">'+esc(p3('selectHint'))+'</p>';
  h+=oppCache.ranked.slice(0,60).map(({item,a})=>
    '<div class="item"><label class="check"><input type="checkbox" data-opp-sel="'+item.id+'" '+(oppSelection.has(item.id)?'checked':'')+'> <b>'+esc(item.title||item.name)+'</b></label>'+
    '<span class="small">'+esc(p3('score'))+': '+a.score+'/100 • '+esc(item.category||'')+
    (item.payhip?' • <a target="_blank" rel="noopener" href="'+esc(item.payhip)+'">Payhip</a>':'')+
    '<br>'+a.reasons.map(r=>esc(lang==='ar'?r.ar:r.en)).join(' • ')+'</span></div>').join('');
  h+='<h3>'+esc(p3('needsImprove'))+' ('+oppCache.needsImprovement.length+')</h3>';
  h+=oppCache.needsImprovement.slice(0,40).map(({item,a})=>
    '<div class="item"><b>'+esc(item.title||item.name)+'</b><span class="small">'+esc(a.needs.join(', '))+'</span></div>').join('');
  box.innerHTML=h;
  box.querySelectorAll('[data-opp-sel]').forEach(cb=>cb.onchange=()=>{cb.checked?oppSelection.add(cb.dataset.oppSel):oppSelection.delete(cb.dataset.oppSel);});
  box.querySelectorAll('[data-idea]').forEach(btn=>btn.onclick=async()=>{
    const c=oppCache.campaignIdeas[+btn.dataset.idea];
    await createCampaign(lang==='ar'?c.nameAr:c.nameEn,c.ids.slice(0,50),'');
    showView('campaigns');});
}
async function createCampaign(name,ids,notes){
  const items=ids.map(id=>images.find(i=>i.id===id)).filter(Boolean);
  const camp={id:uid(),name:name||'Campaign',productIds:ids.slice(),start:'',end:'',
    status:'draft',notes:notes||'',
    text:items.slice(0,5).map(i=>(i.title||i.name)+(i.payhip?' — '+i.payhip:'')).join('\n'),
    createdAt:new Date().toISOString()};
  campaigns.unshift(camp); await put('campaigns',camp);
  await logEvent('campaign',camp.name+' ('+ids.length+')'); toast(t('saved'));
  renderCampaigns(); return camp;
}
function renderCampaigns(){
  const box=$('campaignList'); if(!box)return;
  const tpl=$('campTemplates');
  if(tpl)tpl.innerHTML=CAMPAIGN_TEMPLATES.map((c,idx)=>{
    const r=campaignFromTemplate(c,images,new Date());
    return '<button class="btn" data-tpl="'+idx+'">'+esc(lang==='ar'?c.nameAr:c.nameEn)+' ('+r.matched+')</button>';}).join('');
  if(tpl)tpl.querySelectorAll('[data-tpl]').forEach(btn=>btn.onclick=async()=>{
    const c=CAMPAIGN_TEMPLATES[+btn.dataset.tpl];
    const r=campaignFromTemplate(c,images,new Date());
    await createCampaign(lang==='ar'?c.nameAr:c.nameEn,r.ids,'');});
  box.innerHTML=campaigns.length?campaigns.map(c=>
    '<div class="item"><b>'+esc(c.name)+'</b><span class="small">'+c.productIds.length+' '+esc(p3('productsN'))+
    ' • '+esc(c.status||'draft')+(c.start?' • '+esc(c.start)+' → '+esc(c.end||''):'')+
    (c.notes?'<br>'+esc(c.notes):'')+'</span>'+
    '<label><span>'+esc(p3('campStart'))+'</span><input type="date" data-camp-start="'+c.id+'" value="'+esc(c.start||'')+'"></label>'+
    '<label><span>'+esc(p3('campEnd'))+'</span><input type="date" data-camp-end="'+c.id+'" value="'+esc(c.end||'')+'"></label>'+
    '<label><span>'+esc(p3('campStatus'))+'</span><select data-camp-status="'+c.id+'">'+
    ['draft','active','paused','done'].map(st=>'<option '+(c.status===st?'selected':'')+'>'+st+'</option>').join('')+'</select></label>'+
    '<label><span>'+esc(p3('campText'))+'</span><textarea rows="4" data-camp-text="'+c.id+'">'+esc(c.text||'')+'</textarea></label>'+
    '<label><span>'+esc(p3('campNotes'))+'</span><textarea rows="2" data-camp-notes="'+c.id+'">'+esc(c.notes||'')+'</textarea></label>'+
    '<div class="row wrap"><button class="btn primary" data-camp-save="'+c.id+'">'+esc(t('save'))+'</button>'+
    '<button class="btn" data-camp-copy="'+c.id+'">'+esc(t('copyText'))+'</button>'+
    '<button class="btn danger" data-camp-del="'+c.id+'">'+esc(p3('deleteCamp'))+'</button></div></div>').join('')
    :'<p class="hint">—</p>';
  const save=async(id)=>{
    const c=campaigns.find(x=>x.id===id); if(!c)return;
    c.start=box.querySelector('[data-camp-start="'+id+'"]').value;
    c.end=box.querySelector('[data-camp-end="'+id+'"]').value;
    c.status=box.querySelector('[data-camp-status="'+id+'"]').value;
    c.text=box.querySelector('[data-camp-text="'+id+'"]').value;
    c.notes=box.querySelector('[data-camp-notes="'+id+'"]').value;
    await put('campaigns',c); await logEvent('campaign-save',c.name); toast(t('saved')); renderCampaigns(); renderProfit();};
  box.querySelectorAll('[data-camp-save]').forEach(b=>b.onclick=()=>save(b.dataset.campSave));
  box.querySelectorAll('[data-camp-copy]').forEach(b=>b.onclick=()=>{
    const c=campaigns.find(x=>x.id===b.dataset.campCopy); if(c)copyText(c.name+'\n'+(c.text||''));});
  box.querySelectorAll('[data-camp-del]').forEach(b=>b.onclick=async()=>{
    if(!confirm(p3('confirmDelCamp')))return;
    campaigns=campaigns.filter(x=>x.id!==b.dataset.campDel);
    await del('campaigns',b.dataset.campDel); renderCampaigns(); renderProfit();});
  const sel=$('saleCampaign');
  if(sel){const cur=sel.value;sel.innerHTML='<option value="">—</option>'+campaigns.map(c=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join('');sel.value=cur;}
}
let currentStockMeta=null;
function renderStockMeta(){
  const id=$('stockItemSelect').value, item=images.find(i=>i.id===id), box=$('stockResult');
  if(!item){box.innerHTML='<p class="hint">'+esc(p3('emptyFirst'))+'</p>';return;}
  const m=stockMeta(item,$('stockLang').value); currentStockMeta=m;
  box.innerHTML=(m.warning?'<p class="hint warn">'+esc(p3('kwWarn'))+'</p>':'')+
    '<label><span>'+esc(t('title'))+'</span><input id="stockTitle" value="'+esc(m.title)+'"></label>'+
    '<label><span>'+esc(t('description'))+'</span><textarea id="stockDesc" rows="3">'+esc(m.description)+'</textarea></label>'+
    '<label><span>'+esc(t('keywords'))+' — '+esc(p3('kwCount'))+': '+m.keywordCount+'/50</span>'+
    '<textarea id="stockKw" rows="6">'+esc(m.keywords.join(', '))+'</textarea></label>'+
    '<p class="hint">'+esc(m.filename)+' • '+esc(m.category)+(m.payhip?' • '+esc(m.payhip):'')+'</p>';
}
function editedStockMeta(){
  if(!currentStockMeta)return null;
  const kw=$('stockKw').value.split(',').map(s=>s.trim()).filter(Boolean);
  return Object.assign({},currentStockMeta,{title:$('stockTitle').value,
    description:$('stockDesc').value,keywords:[...new Set(kw.map(s=>s.toLowerCase()))],
    keywordCount:new Set(kw.map(s=>s.toLowerCase())).size});
}
function renderFactory(){
  const id=$('factoryItemSelect').value, item=images.find(i=>i.id===id), box=$('factoryResult');
  if(!item){box.innerHTML='<p class="hint">'+esc(p3('emptyFirst'))+'</p>';return;}
  const variant=+$('factoryVariant').value||0;
  box.innerHTML=Object.keys(PLATFORMS).map(k=>{
    const text=postVariants(k,item,lang,settings.storeLink)[variant];
    const share=shareUrl(k,text,item.payhip||settings.storeLink);
    return '<div class="item"><b>'+PLATFORMS[k].name+'</b><span class="small">'+text.length+' / '+PLATFORMS[k].limit+' '+esc(t('chars'))+'</span>'+
      '<textarea rows="5" readonly id="fac-'+k+'">'+esc(text)+'</textarea>'+
      '<div class="row wrap"><button class="btn primary" data-fac-copy="'+k+'">'+esc(t('copyText'))+'</button>'+
      '<button class="btn" data-fac-share="'+k+'">'+esc(t('sharePhone'))+'</button>'+
      (share?'<a class="btn" target="_blank" rel="noopener" href="'+esc(share)+'">'+esc(t('openShareLink'))+'</a>':'')+'</div></div>';}).join('');
  box.querySelectorAll('[data-fac-copy]').forEach(b=>b.onclick=()=>copyText($('fac-'+b.dataset.facCopy).value));
  box.querySelectorAll('[data-fac-share]').forEach(b=>b.onclick=async()=>{
    const text=$('fac-'+b.dataset.facShare).value;
    if(navigator.share){try{await navigator.share({text,url:item.payhip||settings.storeLink});}catch(e){}}
    else toast(t('shareUnsupported'));});
}
const money=n=>(Math.round((+n||0)*100)/100).toFixed(2);
function renderProfit(){
  const box=$('profitStats'); if(!box)return;
  const st=salesStats(sales,expenses,images,campaigns);
  if(!sales.length&&!expenses.length){box.innerHTML='<p class="hint">'+esc(p3('noSales'))+'</p>';}
  else{
    const list=(title,rows)=>'<h3>'+esc(title)+'</h3>'+(rows.length?rows.map(r=>'<div class="item"><b>'+esc(r)+'</b></div>').join(''):'<p class="hint">—</p>');
    box.innerHTML='<div class="cards">'+
      [[p3('revenue'),money(st.total)],[p3('salesN'),st.count],[p3('avgSale'),money(st.average)],
       [p3('expensesT'),money(st.expenses)],[p3('netProfit'),money(st.net)]]
      .map(x=>'<div class="card stat"><span class="num">'+esc(String(x[1]))+'</span><span>'+esc(x[0])+'</span></div>').join('')+'</div>'+
      list(p3('topProducts'),st.top.map(r=>r.title+' — '+r.count+' • '+money(r.revenue)))+
      list(p3('bottomProducts'),st.bottom.map(r=>r.title+' — '+r.count+' • '+money(r.revenue)))+
      list(p3('byPeriod'),st.byPeriod.map(r=>r.period+' — '+money(r.revenue)))+
      list(p3('campPerf'),st.byCampaign.map(r=>r.name+' — '+r.count+' • '+money(r.revenue)));
  }
  const sl=$('salesList');
  if(sl)sl.innerHTML=sales.slice(-30).reverse().map(s=>{
    const it=images.find(i=>i.id===s.productId);
    return '<div class="item"><b>'+esc(it?(it.title||it.name):(s.productRef||'—'))+'</b><span class="small">'+
      esc(s.date||'')+' • '+money(s.amount)+' × '+(s.qty||1)+'</span>'+
      '<div class="row"><button class="btn danger" data-sale-del="'+s.id+'">'+esc(t('delete'))+'</button></div></div>';}).join('');
  if(sl)sl.querySelectorAll('[data-sale-del]').forEach(b=>b.onclick=async()=>{
    if(!confirm(t('confirmDelete')))return;
    sales=sales.filter(x=>x.id!==b.dataset.saleDel);await del('sales',b.dataset.saleDel);renderProfit();});
}
let qualityCache=null;
function renderQuality(onlyReview){
  const box=$('qualityResult'); if(!box)return;
  qualityCache=qualityCheck(images);
  const q=qualityCache;
  let h='<p class="hint">'+q.total+' • '+esc(p3('affected'))+': '+q.affected+' • '+
    Object.keys(q.byKind).map(k=>k+': '+q.byKind[k]).join(' • ')+'</p>';
  if(onlyReview)h+=q.issues.slice(0,200).map(x=>{
    const it=images.find(i=>i.id===x.id);
    return '<div class="item"><b>'+esc(it?(it.title||it.name):x.id)+'</b><span class="small">'+esc(x.kind)+(x.detail?' — '+esc(x.detail):'')+'</span></div>';}).join('');
  box.innerHTML=h;
}
async function initPhase3(){
  try{campaigns=await getAll('campaigns');sales=await getAll('sales');expenses=await getAll('expenses');
      for(const bnd of data.bundles||[])await put('bundles',bnd);
      bundles=await getAll('bundles');if(data.taskStates)taskStates=data.taskStates;
      if(typeof renderBundles==='function'){renderBundles();renderTasks();}}
  catch(e){campaigns=[];sales=[];expenses=[];}
  sales.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  itemOptions($('stockItemSelect')); itemOptions($('factoryItemSelect')); itemOptions($('saleProduct'));
  $('analyzeBtn').onclick=renderOpportunities;
  $('createCampSelBtn').onclick=async()=>{
    if(!oppSelection.size){toast(p3('selectHint'));return;}
    await createCampaign(lang==='ar'?'حملة من فرص البيع':'Campaign from opportunities',[...oppSelection],'');
    oppSelection.clear(); showView('campaigns');};
  $('genStockBtn').onclick=renderStockMeta;
  $('stockItemSelect').onchange=renderStockMeta;
  $('stockLang').onchange=renderStockMeta;
  $('copyStockBtn').onclick=()=>{const m=editedStockMeta();if(m)copyText(m.title+'\n'+m.description+'\n'+m.keywords.join(', '));};
  $('addStockBatchBtn').onclick=()=>{const m=editedStockMeta();if(!m)return;
    stockSelection.set(m.id,m);$('stockBatchCount').textContent=stockSelection.size+' '+p3('batchCount');toast(t('saved'));};
  $('clearStockBatchBtn').onclick=()=>{stockSelection.clear();$('stockBatchCount').textContent='0 '+p3('batchCount');};
  $('exportStockCsvBtn').onclick=async()=>{
    const platform=$('stockPlatform').value;
    let metas=[...stockSelection.values()];
    if(!metas.length){const m=editedStockMeta();if(m)metas=[m];}
    if(!metas.length){toast(p3('pickItem'));return;}
    downloadText(stockCSV(platform,metas),'stock-'+platform+'.csv');
    await logEvent('stock-csv',platform+' '+metas.length);};
  $('genFactoryBtn').onclick=renderFactory;
  $('factoryItemSelect').onchange=renderFactory;
  $('factoryVariant').onchange=renderFactory;
  $('createCampBtn').onclick=async()=>{
    const name=$('campName').value.trim(); if(!name){toast(p3('campName'));return;}
    const ids=oppSelection.size?[...oppSelection]:(oppCache?oppCache.ranked.slice(0,20).map(x=>x.item.id):[]);
    const c=await createCampaign(name,ids,$('campNotes').value);
    c.start=$('campStart').value;c.end=$('campEnd').value;c.status=$('campStatus').value;
    if($('campText').value)c.text=$('campText').value;
    await put('campaigns',c); renderCampaigns();};
  $('addSaleBtn').onclick=async()=>{
    const amount=parseFloat($('saleAmount').value);
    if(isNaN(amount)){toast(p3('saleAmount'));return;}
    const s={id:uid(),date:$('saleDate').value||new Date().toISOString().slice(0,10),
      productId:$('saleProduct').value,amount,qty:parseInt($('saleQty').value)||1,
      campaignId:$('saleCampaign').value,note:''};
    sales.push(s); await put('sales',s); await logEvent('sale',money(amount)); toast(t('saved')); renderProfit();};
  $('addExpBtn').onclick=async()=>{
    const amount=parseFloat($('expAmount').value);
    if(isNaN(amount)){toast(p3('expAmount'));return;}
    const e={id:uid(),label:$('expLabel').value,amount,date:new Date().toISOString().slice(0,10)};
    expenses.push(e); await put('expenses',e); toast(t('saved')); renderProfit();};
  $('importSalesInput').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    const r=importSalesCSV(await f.text(),images);
    for(const s of r.sales){s.id=uid();sales.push(s);await put('sales',s);}
    await logEvent('sales-import',r.sales.length+' matched '+r.matched+' unmatched '+r.unmatched);
    toast(r.sales.length+' • matched '+r.matched+' • unmatched '+r.unmatched); renderProfit();};
  $('exportReportBtn').onclick=()=>{
    const st=salesStats(sales,expenses,images,campaigns);
    const rows=[csvRow(['metric','value']),csvRow(['revenue',money(st.total)]),
      csvRow(['sales_count',st.count]),csvRow(['average_sale',money(st.average)]),
      csvRow(['expenses',money(st.expenses)]),csvRow(['net_profit',money(st.net)]),csvRow(['period','revenue'])]
      .concat(st.byPeriod.map(r=>csvRow([r.period,money(r.revenue)])))
      .concat([csvRow(['product','count','revenue'])])
      .concat(st.top.map(r=>csvRow([r.title,r.count,money(r.revenue)])));
    downloadText(rows.join('\n')+'\n','profit-report.csv');};
  $('runQualityBtn').onclick=()=>renderQuality(false);
  $('showQualityBtn').onclick=()=>renderQuality(true);
  $('safeFixBtn').onclick=async()=>{
    if(!confirm(p3('safeFix')+'?'))return;
    const snapshot=images.map(i=>({id:i.id,keywords:i.keywords,hashtags:i.hashtags,title:i.title}));
    await put('settings',{key:'qualityUndo',value:snapshot});
    let fixed=0;
    for(const i of images)if(safeQualityFix(i)){fixed++;i.editedLocally=true;await put('images',i);}
    await logEvent('quality-fix',fixed+' fixed'); toast(fixed+' ✅'); renderQuality(false); refreshAll();};
  $('undoQualityBtn').onclick=async()=>{
    const all=await getAll('settings');const u=all.find(s=>s.key==='qualityUndo');
    if(!u||!u.value){toast(t('noBackup'));return;}
    const byId=new Map(u.value.map(x=>[x.id,x]));
    for(const i of images){const s=byId.get(i.id);if(s){i.keywords=s.keywords;i.hashtags=s.hashtags;i.title=s.title;await put('images',i);}}
    await logEvent('quality-undo','restored'); toast(t('restored')); renderQuality(false); refreshAll();};
  applyP3Lang();
}

/* ---------- Phase 3 additions (pure, Node-tested) ---------- */
function parsePrice(v){const n=parseFloat(String(v==null?'':v).replace(/[^0-9.\-]/g,''));return isNaN(n)?null:n;}
function bundleMath(items,bundlePrice){
  const prices=items.map(i=>parsePrice(i.price!=null?i.price:i.priceNote)).filter(x=>x!=null);
  const individualTotal=prices.length?prices.reduce((a,b)=>a+b,0):null;
  const bp=parsePrice(bundlePrice);
  return {count:items.length,pricedCount:prices.length,individualTotal,
    bundlePrice:bp,
    saving:(individualTotal!=null&&bp!=null)?individualTotal-bp:null,
    discountPct:(individualTotal&&bp!=null)?Math.round((1-bp/individualTotal)*1000)/10:null};
}
function bulkSelect(items,mode,value,searchResults){
  if(mode==='category')return items.filter(i=>i.category===value).map(i=>i.id);
  if(mode==='search')return (searchResults||[]).map(i=>i.id);
  if(mode==='source')return items.filter(i=>(i.source||'local')===value).map(i=>i.id);
  return [];
}
function bulkEditPreview(items,ids,change){
  const set=new Set(ids);const affected=items.filter(i=>set.has(i.id));
  return {affected:affected.length,ids:affected.map(i=>i.id),change};
}
function applyBulkEdit(items,ids,change){
  const set=new Set(ids);let changed=0;const snapshot=[];
  for(const i of items){if(!set.has(i.id))continue;
    snapshot.push({id:i.id,category:i.category,keywords:i.keywords,status:i.status||''});
    if(change.category)i.category=change.category;
    if(change.addTags){const cur=itemTags(i);const add=String(change.addTags).split(',').map(s=>s.trim()).filter(Boolean);
      i.keywords=[...new Set(cur.concat(add))].join(', ');}
    if(change.status)i.status=change.status;
    i.editedLocally=true;changed++;}
  return {changed,snapshot};
}
function undoBulkEdit(items,snapshot){
  const byId=new Map(snapshot.map(s=>[s.id,s]));let restored=0;
  for(const i of items){const s=byId.get(i.id);if(s){i.category=s.category;i.keywords=s.keywords;i.status=s.status;restored++;}}
  return restored;
}
function classifyLinkResult(ok,errorName){
  if(ok)return 'reachable-or-opaque';
  return 'unverifiable';
}
function pricingCalc(price,discountPct,feePct,qty){
  const p=parsePrice(price)||0,d=Math.min(100,Math.max(0,+discountPct||0)),
    f=Math.min(100,Math.max(0,+feePct||0)),q=Math.max(1,parseInt(qty)||1);
  const afterDiscount=p*(1-d/100),fee=afterDiscount*f/100,netEach=afterDiscount-fee;
  return {price:p,discountPct:d,feePct:f,qty:q,afterDiscount,fee,netEach,netTotal:netEach*q,
    grossTotal:afterDiscount*q};
}
function priceSuggestions(items,products){
  const prices=[];
  for(const i of items||[]){const p=parsePrice(i.price!=null?i.price:i.priceNote);if(p!=null&&p>0)prices.push(p);}
  for(const p of products||[]){const v=parsePrice(p.priceNote!=null?p.priceNote:p.price);if(v!=null&&v>0)prices.push(v);}
  if(!prices.length)return {found:0,note:'no-current-prices',ranges:[]};
  prices.sort((a,b)=>a-b);
  const q=f=>prices[Math.min(prices.length-1,Math.floor(f*prices.length))];
  return {found:prices.length,min:prices[0],max:prices[prices.length-1],
    median:q(.5),ranges:[{label:'low',value:q(.25)},{label:'mid',value:q(.5)},{label:'high',value:q(.75)}],
    note:'from-current-data-only'};
}
function performanceAnalysis(sales,expenses,items,campaigns){
  if(!sales||!sales.length)return {empty:true,note:'no-actual-sales-entered'};
  const st=salesStats(sales,expenses||[],items||[],campaigns||[]);
  const campRevenue=st.byCampaign.filter(c=>c.id!=='none').reduce((s,c)=>s+c.revenue,0);
  let trend=null;
  if(st.byPeriod.length>=2){const a=st.byPeriod[st.byPeriod.length-2].revenue,b=st.byPeriod[st.byPeriod.length-1].revenue;
    trend={from:st.byPeriod[st.byPeriod.length-2].period,to:st.byPeriod[st.byPeriod.length-1].period,
      changePct:a?Math.round((b-a)/a*1000)/10:null};}
  return {empty:false,total:st.total,net:st.net,average:st.average,count:st.count,
    top:st.top,bottom:st.bottom,byPeriod:st.byPeriod,byCampaign:st.byCampaign,
    campaignSharePct:st.total?Math.round(campRevenue/st.total*1000)/10:0,trend};
}
function newProductSuggestions(items,sales,now){
  if(sales&&sales.length){
    const byCat={},byTag={};
    for(const s of sales){const it=(items||[]).find(i=>i.id===s.productId);if(!it)continue;
      byCat[it.category||'general']=(byCat[it.category||'general']||0)+(+s.amount||0);
      itemTags(it).forEach(tg=>byTag[tg.toLowerCase()]=(byTag[tg.toLowerCase()]||0)+(+s.amount||0));}
    const cats=Object.keys(byCat).sort((a,b)=>byCat[b]-byCat[a]);
    const tags=Object.keys(byTag).sort((a,b)=>byTag[b]-byTag[a]).slice(0,8);
    return {basis:'actual-sales',suggestions:cats.slice(0,5).map(c=>({
      category:c,revenue:byCat[c],ideaAr:'منتجات جديدة في تصنيف '+c+' مع وسوم ناجحة: '+tags.join('، '),
      ideaEn:'New '+c+' products using proven tags: '+tags.join(', ')}))};
  }
  const opp=analyzeOpportunities(items||[],now||new Date());
  return {basis:'opportunities-not-proven',suggestions:opp.bundles.slice(0,5).map(b=>({
    category:b.key,count:b.count,
    ideaAr:'اقتراح من فرص البيع (ليس نجاحًا مثبتًا): مجموعة '+b.key+' ('+b.count+' منتجًا)',
    ideaEn:'Opportunity-based suggestion (not proven success): '+b.key+' bundle ('+b.count+' products)'}))};
}
function remarketingList(items,sales,campaigns,posts,limit){
  const sold=new Set((sales||[]).map(s=>s.productId));
  const inCamp=new Set();(campaigns||[]).forEach(c=>(c.productIds||[]).forEach(id=>inCamp.add(id)));
  const inPost=new Set((posts||[]).map(p=>p.imageId));
  const list=(items||[]).filter(i=>!sold.has(i.id)&&!inCamp.has(i.id)&&!inPost.has(i.id))
    .map(i=>({item:i,score:analyzeItem(i,new Date()).score}))
    .sort((a,b)=>b.score-a.score);
  return {total:list.length,items:list.slice(0,limit||60)};
}
function buildTasks(items,sales,campaigns,posts,now){
  const tasks=[];const opp=analyzeOpportunities(items||[],now||new Date());
  const q=qualityCheck(items||[]);
  opp.campaignIdeas.slice(0,3).forEach((c,idx)=>tasks.push({
    id:'task-campaign-'+c.key,kind:'campaign',priority:90-idx*5,value:c.count,
    titleAr:'إنشاء '+c.nameAr+' ('+c.count+' منتجًا)',titleEn:'Create '+c.nameEn+' ('+c.count+' products)',refIds:c.ids.slice(0,50)}));
  if(q.affected)tasks.push({id:'task-quality',kind:'quality',priority:80,value:q.affected,
    titleAr:'مراجعة جودة '+q.affected+' عنصرًا',titleEn:'Review quality of '+q.affected+' items',refIds:[]});
  const noLink=(items||[]).filter(i=>!i.payhip).length;
  if(noLink)tasks.push({id:'task-links',kind:'links',priority:85,value:noLink,
    titleAr:'إضافة روابط شراء لـ '+noLink+' منتجًا',titleEn:'Add buy links to '+noLink+' products',refIds:[]});
  const rem=remarketingList(items,sales,campaigns,posts,20);
  if(rem.total)tasks.push({id:'task-remarketing',kind:'remarketing',priority:70,value:rem.total,
    titleAr:'إعادة تسويق '+rem.total+' منتجًا بلا اهتمام مسجل',titleEn:'Re-market '+rem.total+' products with no recorded interest',
    refIds:rem.items.map(x=>x.item.id)});
  if(opp.needsImprovement.length)tasks.push({id:'task-improve',kind:'improve',priority:75,value:opp.needsImprovement.length,
    titleAr:'تحسين بيانات '+opp.needsImprovement.length+' منتجًا',titleEn:'Improve data of '+opp.needsImprovement.length+' products',refIds:[]});
  if(!sales||!sales.length)tasks.push({id:'task-enter-sales',kind:'sales',priority:65,value:0,
    titleAr:'إدخال مبيعات فعلية لتفعيل تحليل الأداء',titleEn:'Enter actual sales to enable performance analysis',refIds:[]});
  return tasks.sort((a,b)=>b.priority-a.priority||b.value-a.value);
}
if(typeof module!=='undefined'&&module.exports){
  Object.assign(module.exports,{parsePrice,bundleMath,bulkSelect,bulkEditPreview,applyBulkEdit,undoBulkEdit,
    classifyLinkResult,pricingCalc,priceSuggestions,performanceAnalysis,newProductSuggestions,remarketingList,buildTasks});
}

/* ---------- Phase 3 additions: UI ---------- */
let bundles=[], taskStates={}, bulkSelection=new Set();
Object.assign(P3.ar,{navTasks:'المهام',tasksTitle:'✅ مركز المهام',tasksHint:'مهام مرتبة بالأولوية والقيمة التجارية المحتملة من فرص البيع والجودة والروابط وإعادة التسويق. الإنجاز والتأجيل محفوظان محليًا.',
 done:'إنجاز',snooze:'تأجيل',priority:'الأولوية',value:'القيمة المحتملة',refreshTasks:'تحديث المهام',
 bundlesTitle:'📦 حزم Bundle',bundlesHint:'اربط الحزمة بصفحة بيع Payhip يدويًا برابط تدخله أنت — اللوحة لا تنشئ منتجات على Payhip.',
 bundleName:'اسم الحزمة',bundleLink:'رابط صفحة بيع الحزمة على Payhip (يدوي)',bundlePrice:'سعر الحزمة',
 createBundle:'إنشاء حزمة من المحدد في فرص البيع',bundleFromTop:'إنشاء حزمة من أعلى 20 فرصة',
 bulkTitle:'🗂️ إدارة جماعية',bulkHint:'تحديد بالتصنيف أو نتيجة البحث الحالي، تعديل آمن مع معاينة العدد وتراجع. الحذف الجماعي بتحذير صريح.',
 selectByCat:'تحديد كل التصنيف الحالي',selectSearch:'تحديد نتيجة البحث الحالية',clearSel:'مسح التحديد',
 bulkCategory:'تصنيف جديد (اختياري)',bulkTags:'وسوم تُضاف (بفواصل)',bulkStatus:'حالة (اختياري)',
 bulkPreview:'معاينة المتأثر',bulkApply:'تطبيق التعديل الجماعي',bulkUndo:'تراجع',bulkDelete:'حذف المحدد',
 selectedN:'محدد',confirmBulkDelete:'تحذير: حذف النسخ المحلية المحددة نهائيًا من اللوحة؟ الموقع المنشور لا يتأثر.',
 linkMonTitle:'🔗 مراقبة روابط الشراء',linkMonHint:'فحص عند الضغط فقط من متصفحك (fetch no-cors). الحظر أو قيود المتصفح قد تمنع التأكد، فالنتيجة «تعذر التأكد» لا تعني رابطًا مكسورًا. لا مراقبة خلفية.',
 checkLinks:'فحص أول 30 رابطًا',checking:'جارٍ الفحص…',reachable:'يبدو متاحًا',unverifiable:'تعذر التأكد',
 pricingTitle:'🧮 اقتراح أسعار وحاسبة خصم وصافي',pricingHint:'الرسوم نسبة تدخلها أنت. النطاقات من أسعار منتجاتك الحالية في البيانات فقط، لا أرقام سوق مخترعة.',
 priceIn:'السعر',discountIn:'خصم %',feeIn:'رسوم %',qtyIn:'الكمية',calc:'احسب',netEach:'الصافي للوحدة',netTotal:'الصافي الكلي',
 perfTitle:'📊 تحليل الأداء (بيانات فعلية مدخلة فقط)',suggestTitle:'🌱 اقتراح منتجات جديدة',
 remarkTitle:'🔁 إعادة تسويق بلا اهتمام',remarkHint:'منتجات بلا مبيعات أو حملات أو منشورات في سجلاتك المحلية.',
 addToCampaign:'إضافة لحملة',makePost:'تجهيز منشور',refresh:'تحديث'});
Object.assign(P3.en,{navTasks:'Tasks',tasksTitle:'✅ Task Center',tasksHint:'Tasks ranked by priority and potential commercial value from opportunities, quality, links and re-marketing. Done/snooze saved locally.',
 done:'Done',snooze:'Snooze',priority:'Priority',value:'Potential value',refreshTasks:'Refresh tasks',
 bundlesTitle:'📦 Bundles',bundlesHint:'Link a bundle to a Payhip sales page manually with a link you enter — the dashboard does not create Payhip products.',
 bundleName:'Bundle name',bundleLink:'Bundle Payhip sales-page link (manual)',bundlePrice:'Bundle price',
 createBundle:'Create bundle from Opportunities selection',bundleFromTop:'Create bundle from top 20 opportunities',
 bulkTitle:'🗂️ Bulk management',bulkHint:'Select by category or current search, safe edit with affected-count preview and undo. Bulk delete warns explicitly.',
 selectByCat:'Select whole current category',selectSearch:'Select current search results',clearSel:'Clear selection',
 bulkCategory:'New category (optional)',bulkTags:'Tags to add (comma separated)',bulkStatus:'Status (optional)',
 bulkPreview:'Preview affected',bulkApply:'Apply bulk edit',bulkUndo:'Undo',bulkDelete:'Delete selected',
 selectedN:'selected',confirmBulkDelete:'Warning: permanently delete selected local copies from the dashboard? The published site is unaffected.',
 linkMonTitle:'🔗 Buy-link monitoring',linkMonHint:'On-tap check only from your browser (fetch no-cors). Blocking or browser limits may prevent confirmation, so “unverifiable” does not mean a broken link. No background monitoring.',
 checkLinks:'Check first 30 links',checking:'Checking…',reachable:'Seems reachable',unverifiable:'Unverifiable',
 pricingTitle:'🧮 Price suggestions & discount/net calculator',pricingHint:'Fee is a percentage you enter. Ranges come only from your current product prices in the data, no invented market numbers.',
 priceIn:'Price',discountIn:'Discount %',feeIn:'Fee %',qtyIn:'Quantity',calc:'Calculate',netEach:'Net per unit',netTotal:'Net total',
 perfTitle:'📊 Performance analysis (entered actual data only)',suggestTitle:'🌱 New product suggestions',
 remarkTitle:'🔁 Re-market no-interest products',remarkHint:'Products with no sales, campaigns or posts in your local records.',
 addToCampaign:'Add to campaign',makePost:'Prepare post',refresh:'Refresh'});
function renderBundles(){
  const box=$('bundleList');if(!box)return;
  box.innerHTML=bundles.length?bundles.map(b=>{
    const items=b.productIds.map(id=>images.find(i=>i.id===id)).filter(Boolean);
    const math=bundleMath(items,b.price);
    return '<div class="item"><b>'+esc(b.name)+'</b><span class="small">'+math.count+' '+esc(p3('productsN'))+
      (math.individualTotal!=null?' • Σ '+money(math.individualTotal):'')+
      (math.bundlePrice!=null?' • '+esc(p3('bundlePrice'))+' '+money(math.bundlePrice):'')+
      (math.discountPct!=null?' • -'+math.discountPct+'%':'')+'</span>'+
      (b.payhip&&isPayhipLink(b.payhip)?'<div class="row"><a class="btn primary" target="_blank" rel="noopener" href="'+esc(b.payhip)+'">'+esc(t('buy'))+'</a>'+
      '<button class="btn" data-bundle-copy="'+b.id+'">'+esc(t('copyText'))+'</button></div>':'')+
      '<div class="row"><button class="btn danger" data-bundle-del="'+b.id+'">'+esc(t('delete'))+'</button></div></div>';}).join('')
    :'<p class="hint">—</p>';
  box.querySelectorAll('[data-bundle-del]').forEach(btn=>btn.onclick=async()=>{
    if(!confirm(t('confirmDelete')))return;
    bundles=bundles.filter(x=>x.id!==btn.dataset.bundleDel);await del('bundles',btn.dataset.bundleDel);renderBundles();});
  box.querySelectorAll('[data-bundle-copy]').forEach(btn=>btn.onclick=()=>{
    const b=bundles.find(x=>x.id===btn.dataset.bundleCopy);
    if(b)copyText(b.name+'\n'+(b.payhip||''));});
}
async function createBundle(name,ids){
  const link=$('bundleLink').value.trim();
  if(link&&!isPayhipLink(link)){toast(t('badPayhip'));return null;}
  const b={id:uid(),name:name||'Bundle',productIds:ids.slice(),payhip:link,
    price:$('bundlePrice').value,createdAt:new Date().toISOString()};
  bundles.unshift(b);await put('bundles',b);await logEvent('bundle',b.name+' ('+ids.length+')');
  toast(t('saved'));renderBundles();return b;
}
function bulkChange(){return {category:$('bulkCategory').value.trim(),
  addTags:$('bulkTags').value.trim(),status:$('bulkStatus').value};}
function renderBulkCount(){$('bulkCount').textContent=bulkSelection.size+' '+p3('selectedN');}
async function checkLinks(){
  const box=$('linkResults');const targets=images.filter(i=>i.payhip).slice(0,30);
  box.innerHTML='<p class="hint">'+esc(p3('checking'))+' '+targets.length+'</p>';
  const results=[];
  for(const i of targets){
    let ok=false;
    try{await fetch(i.payhip,{mode:'no-cors',cache:'no-store'});ok=true;}catch(e){ok=false;}
    results.push({item:i,result:classifyLinkResult(ok)});
  }
  const bad=results.filter(r=>r.result==='unverifiable');
  box.innerHTML='<p class="hint">'+esc(p3('reachable'))+': '+(results.length-bad.length)+
    ' • ⚠️ '+esc(p3('unverifiable'))+': '+bad.length+'</p>'+
    results.map(r=>'<div class="item"><b>'+esc(r.item.title||r.item.name)+'</b><span class="small">'+
      (r.result==='unverifiable'?'⚠️ '+esc(p3('unverifiable')):'✅ '+esc(p3('reachable')))+
      ' • '+esc(r.item.payhip)+'</span></div>').join('');
  await logEvent('link-check',results.length+' checked, '+bad.length+' unverifiable');
}
function renderPricing(){
  const box=$('pricingResult');if(!box)return;
  const c=pricingCalc($('priceIn').value,$('discountIn').value,$('feeIn').value,$('qtyIn').value);
  const sug=priceSuggestions(images,products);
  box.innerHTML='<p class="hint">'+esc(p3('netEach'))+': <b>'+money(c.netEach)+'</b> • '+
    esc(p3('netTotal'))+': <b>'+money(c.netTotal)+'</b></p>'+
    (sug.found?'<p class="hint">'+sug.found+' • min '+money(sug.min)+' • median '+money(sug.median)+
      ' • max '+money(sug.max)+'<br>'+sug.ranges.map(r=>r.label+': '+money(r.value)).join(' • ')+'</p>'
      :'<p class="hint warn">'+esc(lang==='ar'?'لا أسعار حالية في البيانات — أدخل سعرك في الحاسبة، لا نطاقات مخترعة.':'No current prices in data — enter your price in the calculator; no invented ranges.')+'</p>');
}
function renderPerformance(){
  const box=$('perfResult');if(!box)return;
  const perf=performanceAnalysis(sales,expenses,images,campaigns);
  const sug=newProductSuggestions(images,sales,new Date());
  let h='<h3>'+esc(p3('perfTitle'))+'</h3>';
  if(perf.empty)h+='<p class="hint">'+esc(p3('noSales'))+'</p>';
  else h+='<p class="hint">'+esc(p3('revenue'))+': '+money(perf.total)+' • '+esc(p3('netProfit'))+': '+money(perf.net)+
    ' • '+esc(p3('campPerf'))+': '+perf.campaignSharePct+'%'+
    (perf.trend?' • '+perf.trend.from+' → '+perf.trend.to+': '+(perf.trend.changePct==null?'—':perf.trend.changePct+'%'):'')+'</p>';
  h+='<h3>'+esc(p3('suggestTitle'))+'</h3><p class="hint">'+esc(sug.basis)+'</p>'+
    sug.suggestions.map(s=>'<div class="item"><b>'+esc(s.category)+'</b><span class="small">'+
      esc(lang==='ar'?s.ideaAr:s.ideaEn)+'</span></div>').join('');
  box.innerHTML=h;
}
function renderRemarketing(){
  const box=$('remarkList');if(!box)return;
  const rem=remarketingList(images,sales,campaigns,posts,40);
  box.innerHTML='<p class="hint">'+rem.total+'</p>'+rem.items.map(({item,score})=>
    '<div class="item"><b>'+esc(item.title||item.name)+'</b><span class="small">'+esc(p3('score'))+': '+score+
    ' • '+esc(item.category||'')+'</span><div class="row wrap">'+
    '<button class="btn primary" data-rem-camp="'+item.id+'">'+esc(p3('addToCampaign'))+'</button>'+
    '<button class="btn" data-rem-post="'+item.id+'">'+esc(p3('makePost'))+'</button></div></div>').join('');
  box.querySelectorAll('[data-rem-camp]').forEach(b=>b.onclick=async()=>{
    await createCampaign(lang==='ar'?'حملة إعادة تسويق':'Re-marketing campaign',[b.dataset.remCamp],'');
    showView('campaigns');});
  box.querySelectorAll('[data-rem-post]').forEach(b=>b.onclick=()=>{
    $('factoryItemSelect').value=b.dataset.remPost;showView('factory');renderFactory();});
}
function renderTasks(){
  const box=$('taskList');if(!box)return;
  const tasks=buildTasks(images,sales,campaigns,posts,new Date());
  box.innerHTML=tasks.map(task=>{
    const st=taskStates[task.id]||{};
    const snoozed=st.snoozeUntil&&new Date(st.snoozeUntil)>new Date();
    return '<div class="item'+(st.done?' due':'')+'"><b>'+(st.done?'✅ ':'')+esc(lang==='ar'?task.titleAr:task.titleEn)+'</b>'+
      '<span class="small">'+esc(p3('priority'))+': '+task.priority+' • '+esc(p3('value'))+': '+task.value+
      (snoozed?' • 💤 '+esc(st.snoozeUntil.slice(0,10)):'')+'</span>'+
      '<div class="row wrap"><button class="btn primary" data-task-done="'+task.id+'">'+esc(p3('done'))+'</button>'+
      '<button class="btn" data-task-snooze="'+task.id+'">'+esc(p3('snooze'))+' +7d</button></div></div>';}).join('')
    ||'<p class="hint">—</p>';
  const saveState=async()=>{await put('settings',{key:'taskStates',value:taskStates});renderTasks();};
  box.querySelectorAll('[data-task-done]').forEach(b=>b.onclick=async()=>{
    taskStates[b.dataset.taskDone]=Object.assign({},taskStates[b.dataset.taskDone],{done:true});await saveState();});
  box.querySelectorAll('[data-task-snooze]').forEach(b=>b.onclick=async()=>{
    const d=new Date(Date.now()+7*864e5).toISOString();
    taskStates[b.dataset.taskSnooze]=Object.assign({},taskStates[b.dataset.taskSnooze],{snoozeUntil:d});await saveState();});
}
async function initPhase3Additions(){
  try{bundles=await getAll('bundles');}catch(e){bundles=[];}
  const all=await getAll('settings');
  const ts=all.find(s=>s.key==='taskStates');if(ts)taskStates=ts.value||{};
  $('createBundleBtn').onclick=async()=>{
    if(!oppSelection.size){toast(p3('selectHint'));return;}
    await createBundle($('bundleName').value.trim(),[...oppSelection]);};
  $('bundleTopBtn').onclick=async()=>{
    const opp=analyzeOpportunities(images,new Date());
    await createBundle($('bundleName').value.trim()||'Top Bundle',opp.ranked.slice(0,20).map(x=>x.item.id));};
  $('selectByCatBtn').onclick=()=>{
    const cat=$('categoryFilter').value;
    bulkSelection=new Set(bulkSelect(images,'category',cat));renderBulkCount();};
  $('selectSearchBtn').onclick=()=>{
    bulkSelection=new Set(bulkSelect(images,'search','',filteredImages()));renderBulkCount();};
  $('clearBulkBtn').onclick=()=>{bulkSelection.clear();renderBulkCount();};
  $('bulkPreviewBtn').onclick=()=>{
    const prev=bulkEditPreview(images,[...bulkSelection],bulkChange());
    $('bulkPreviewOut').textContent=prev.affected+' '+p3('affected');};
  $('bulkApplyBtn').onclick=async()=>{
    if(!bulkSelection.size)return;
    const r=applyBulkEdit(images,[...bulkSelection],bulkChange());
    await put('settings',{key:'bulkUndo',value:r.snapshot});
    for(const id of bulkSelection){const i=images.find(x=>x.id===id);if(i)await put('images',i);}
    await logEvent('bulk-edit',r.changed+' changed');toast(r.changed+' ✅');refreshAll();};
  $('bulkUndoBtn').onclick=async()=>{
    const allS=await getAll('settings');const u=allS.find(s=>s.key==='bulkUndo');
    if(!u||!u.value){toast(t('noBackup'));return;}
    const n=undoBulkEdit(images,u.value);
    for(const s of u.value){const i=images.find(x=>x.id===s.id);if(i)await put('images',i);}
    toast(n+' ✅');refreshAll();};
  $('bulkDeleteBtn').onclick=async()=>{
    if(!bulkSelection.size)return;
    if(!confirm(p3('confirmBulkDelete')+' ('+bulkSelection.size+')'))return;
    for(const id of bulkSelection)await del('images',id);
    images=images.filter(i=>!bulkSelection.has(i.id));bulkSelection.clear();
    renderBulkCount();await logEvent('bulk-delete','done');refreshAll();};
  $('checkLinksBtn').onclick=checkLinks;
  $('calcPriceBtn').onclick=renderPricing;
  $('refreshPerfBtn').onclick=()=>{renderPerformance();renderRemarketing();};
  $('refreshTasksBtn').onclick=renderTasks;
  renderBundles();renderBulkCount();renderPerformance();renderRemarketing();renderTasks();
}
