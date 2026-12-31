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

/* ---------- Phase 4: auto-posting engine (pure, Node-tested) ----------
   HONEST LIMIT: this dashboard alone cannot publish, and cannot run while
   the browser is closed. It builds a real schedule/queue with correct
   Payhip links and exports it. Actual independent publishing happens via
   Muse's scheduled publishing for Instagram/Facebook, or via official
   platform integrations that require a developer app and access secrets
   stored securely OUTSIDE this repository. No keys/secrets live here. */
const AUTO_PLATFORMS=[
 {key:'instagram',name:'Instagram',auto:true,viaAr:'نشر فعلي عبر جدولة Muse',viaEn:'Real publishing via Muse scheduling',developerApp:false,secrets:false,free:true},
 {key:'facebook',name:'Facebook Pages',auto:true,viaAr:'نشر فعلي عبر جدولة Muse',viaEn:'Real publishing via Muse scheduling',developerApp:false,secrets:false,free:true},
 {key:'pinterest',name:'Pinterest',auto:false,viaAr:'غير متاح تلقائيًا مجانًا بلا تطبيق مطور وأسرار وصول',viaEn:'No free auto-publishing without a developer app and access secrets',developerApp:true,secrets:true,free:false},
 {key:'tiktok',name:'TikTok',auto:false,viaAr:'غير متاح تلقائيًا مجانًا بلا تطبيق مطور وموافقة وأسرار وصول',viaEn:'No free auto-publishing without a developer app, approval and access secrets',developerApp:true,secrets:true,free:false},
 {key:'youtube',name:'YouTube Shorts',auto:false,viaAr:'غير متاح تلقائيًا مجانًا بلا مشروع مطور وأسرار وصول',viaEn:'No free auto-publishing without a developer project and access secrets',developerApp:true,secrets:true,free:false},
 {key:'x',name:'X',auto:false,viaAr:'النشر عبر API مدفوع/مقيد ويحتاج أسرار وصول',viaEn:'API posting is paid/restricted and needs access secrets',developerApp:true,secrets:true,free:false},
 {key:'linkedin',name:'LinkedIn',auto:false,viaAr:'غير متاح تلقائيًا مجانًا بلا تطبيق مطور وموافقة وأسرار وصول',viaEn:'No free auto-publishing without a developer app, approval and access secrets',developerApp:true,secrets:true,free:false},
 {key:'threads',name:'Threads',auto:false,viaAr:'غير متاح تلقائيًا مجانًا بلا تطبيق مطور وأسرار وصول',viaEn:'No free auto-publishing without a developer app and access secrets',developerApp:true,secrets:true,free:false},
 {key:'telegram',name:'Telegram',auto:false,viaAr:'يحتاج بوتًا ورمز وصول (سر) — غير مخزن هنا',viaEn:'Needs a bot and access token (a secret) — not stored here',developerApp:true,secrets:true,free:false},
 {key:'whatsapp',name:'WhatsApp Business',auto:false,viaAr:'غير متاح تلقائيًا مجانًا بلا منصة أعمال وأسرار وصول',viaEn:'No free auto-publishing without a business platform and access secrets',developerApp:true,secrets:true,free:false}
];

/* Business accounts (Phase 4 update): separate commercial accounts for
   Youssef Edwar Studio. ava_shinoda1 / Ava Shenoda are Christian-content
   only and are hard-blocked here. No passwords/tokens are ever stored;
   account creation and OAuth authorization are done by the user on the
   official platform. This dashboard only records handle/URL + status. */
const RESERVED_CHRISTIAN_ACCOUNTS=['ava_shinoda1','ava shenoda','avashenoda'];
const BIZ_PLATFORMS=[
 {key:'instagram',name:'Instagram',signup:'https://www.instagram.com/accounts/emailsignup/',
  stepsAr:'أنشئ حسابًا جديدًا باسم النشاط، حوّله لحساب احترافي/أعمال من الإعدادات، ثم اربطه بصفحة فيسبوك التجارية وفوّض النشر رسميًا.',
  stepsEn:'Create a new account for the business, switch it to a Professional/Business account, link it to the business Facebook Page, then authorize posting officially.'},
 {key:'facebook',name:'Facebook Page',signup:'https://www.facebook.com/pages/create',
  stepsAr:'أنشئ صفحة جديدة باسم Youssef Edwar Studio، أكمل بيانات النشاط، ثم فوّض إدارة/نشر الصفحة رسميًا.',
  stepsEn:'Create a new Page named Youssef Edwar Studio, complete the business details, then authorize Page management/posting officially.'},
 {key:'pinterest',name:'Pinterest',signup:'https://www.pinterest.com/business/create/',
  stepsAr:'أنشئ حساب أعمال، أكّد موقعك إن أمكن، ثم فوّض تطبيق النشر رسميًا.',
  stepsEn:'Create a business account, claim your website if possible, then authorize the posting app officially.'},
 {key:'tiktok',name:'TikTok',signup:'https://www.tiktok.com/signup',
  stepsAr:'أنشئ حسابًا جديدًا للنشاط، حوّله لحساب أعمال، ثم اطلب/فوّض صلاحية النشر عبر المنصة الرسمية للمطورين.',
  stepsEn:'Create a new business account, switch to a Business account, then request/authorize posting via the official developer platform.'},
 {key:'youtube',name:'YouTube',signup:'https://www.youtube.com/create_channel',
  stepsAr:'أنشئ قناة جديدة باسم النشاط بحساب Google مخصص للعمل، ثم فوّض الرفع رسميًا.',
  stepsEn:'Create a new channel for the business with a dedicated Google account, then authorize uploads officially.'},
 {key:'linkedin',name:'LinkedIn',signup:'https://www.linkedin.com/company/setup/new/',
  stepsAr:'أنشئ صفحة شركة باسم النشاط، عيّن نفسك مسؤولًا، ثم فوّض تطبيق النشر رسميًا.',
  stepsEn:'Create a Company Page for the business, make yourself admin, then authorize the posting app officially.'},
 {key:'threads',name:'Threads',signup:'https://www.threads.net/',
  stepsAr:'سجّل بحساب إنستجرام التجاري الجديد نفسه (لا الحساب الشخصي)، ثم فوّض النشر رسميًا.',
  stepsEn:'Sign in with the new business Instagram account itself (not the personal one), then authorize posting officially.'},
 {key:'x',name:'X',signup:'https://x.com/i/flow/signup',
  stepsAr:'أنشئ حسابًا جديدًا للنشاط؛ النشر عبر API يحتاج خطة مطور مدفوعة/مقيدة حاليًا.',
  stepsEn:'Create a new business account; API posting currently needs a paid/restricted developer plan.'},
 {key:'telegram',name:'Telegram',signup:'https://telegram.org/',
  stepsAr:'أنشئ قناة عامة باسم النشاط من التطبيق، واجعل بوت النشر مسؤولًا فيها؛ رمز البوت سر لا يُكتب هنا.',
  stepsEn:'Create a public channel for the business in the app and make the posting bot an admin; the bot token is a secret and is never entered here.'}
];
function normHandle(h){return String(h||'').trim().replace(/^@/,'').toLowerCase();}
function isReservedChristianAccount(handle,url){
  const h=normHandle(handle), u=String(url||'').toLowerCase();
  return RESERVED_CHRISTIAN_ACCOUNTS.some(r=>h===r||h===r.replace(/ /g,'')||
    u.includes('/'+r.replace(/ /g,''))||u.includes(r.replace(/ /g,'.')));
}
function defaultBizAccounts(){
  const out={};
  for(const b of BIZ_PLATFORMS)out[b.key]={platform:b.key,handle:'',url:'',
    connected:false,authStatus:'not-connected',connectedAt:null};
  return out;
}
function normalizeBizAccounts(input){
  const out=defaultBizAccounts();
  if(input&&typeof input==='object')for(const b of BIZ_PLATFORMS){
    const v=input[b.key]; if(!v)continue;
    out[b.key]={platform:b.key,handle:String(v.handle||''),url:String(v.url||''),
      connected:!!v.connected&&!isReservedChristianAccount(v.handle,v.url),
      authStatus:['not-connected','pending','authorized','revoked'].includes(v.authStatus)?
        v.authStatus:'not-connected',
      connectedAt:v.connectedAt||null};
    if(!out[b.key].connected&&out[b.key].authStatus==='authorized')
      out[b.key].authStatus='not-connected';
  }
  return out;
}
function connectBizAccount(accounts,key,data,now){
  const out=normalizeBizAccounts(accounts);
  if(!out[key])return {accounts:out,ok:false,error:'unknown-platform'};
  const handle=String((data&&data.handle)||'').trim(), url=String((data&&data.url)||'').trim();
  if(!handle&&!url)return {accounts:out,ok:false,error:'handle-or-url-required'};
  if(isReservedChristianAccount(handle,url))
    return {accounts:out,ok:false,error:'reserved-christian-account'};
  out[key]={platform:key,handle,url,connected:true,
    authStatus:(data&&data.authStatus)==='authorized'?'authorized':'pending',
    connectedAt:(now||new Date()).toISOString()};
  return {accounts:out,ok:true,error:''};
}
function disconnectBizAccount(accounts,key){
  const out=normalizeBizAccounts(accounts);
  if(!out[key])return {accounts:out,ok:false,error:'unknown-platform'};
  out[key]={platform:key,handle:out[key].handle,url:out[key].url,connected:false,
    authStatus:'not-connected',connectedAt:null};
  return {accounts:out,ok:true,error:''};
}
function setBizAuthStatus(accounts,key,status){
  const out=normalizeBizAccounts(accounts);
  if(!out[key]||!out[key].connected)return {accounts:out,ok:false,error:'not-connected'};
  if(!['pending','authorized','revoked'].includes(status))
    return {accounts:out,ok:false,error:'bad-status'};
  out[key].authStatus=status;
  return {accounts:out,ok:true,error:''};
}
function connectedBizPlatforms(accounts){
  const a=normalizeBizAccounts(accounts);
  return BIZ_PLATFORMS.map(b=>b.key).filter(k=>a[k].connected&&a[k].authStatus==='authorized');
}
function lastPublishedByPlatform(queue){
  const out={};
  for(const b of BIZ_PLATFORMS)out[b.key]=null;
  for(const q of queue||[]){
    if(q.status!=='published'||!out.hasOwnProperty(q.platform))continue;
    const when=q.publishedAt||q.when; if(!when)continue;
    if(!out[q.platform]||new Date(when)>new Date(out[q.platform].when))
      out[q.platform]={when,itemId:q.itemId||'',title:q.title||''};
  }
  return out;
}
function bizGate(settings,accounts){
  const errors=[];
  if(settings&&settings.enabled){
    if(!settings.bizConfirmed)errors.push('business-confirmation-required');
    if(!connectedBizPlatforms(accounts).length)errors.push('no-business-account');
  }
  return {ok:!errors.length,errors};
}

function defaultAutoSettings(){
  return {enabled:false,approved:false,bizConfirmed:false,perDay:1,days:[0,1,2,3,4,5,6],
    times:['19:00'],platforms:['instagram','facebook'],
    noRepeatDays:30,remarketingEvery:3,lang:'ar'};
}
function validateAutoSettings(s,accounts){
  const errors=[];
  if(!s)errors.push('no-settings');
  else{
    if(s.enabled&&!s.approved)errors.push('approval-required');
    if(!(s.perDay>=1&&s.perDay<=20))errors.push('perDay-range');
    if(!Array.isArray(s.days)||!s.days.length)errors.push('no-days');
    if(!Array.isArray(s.times)||!s.times.length)errors.push('no-times');
    const ok=(s.platforms||[]).filter(p=>AUTO_PLATFORMS.some(a=>a.key===p&&a.auto));
    if(s.enabled&&!ok.length)errors.push('no-auto-platform');
    if(s.enabled)for(const e of bizGate(s,accounts).errors)errors.push(e);
  }
  return {ok:!errors.length,errors};
}
function recentAutoItemIds(queue,now,noRepeatDays){
  const cutoff=new Date(now).getTime()-(noRepeatDays||30)*864e5;
  const ids=new Set();
  for(const q of queue||[]){
    if(['scheduled','published','retry'].includes(q.status)&&new Date(q.when).getTime()>=cutoff)
      ids.add(q.itemId);
  }
  return ids;
}
function selectAutoProducts(items,opts){
  opts=opts||{}; const now=opts.now||new Date(), count=opts.count||14;
  const recent=recentAutoItemIds(opts.queue||[],now,opts.noRepeatDays);
  const eligible=(items||[]).filter(i=>i.payhip&&isPayhipLink(i.payhip)&&!recent.has(i.id));
  const ranked=eligible.map(i=>({item:i,a:analyzeItem(i,now)}))
    .sort((x,y)=>y.a.score-x.a.score);
  const remIds=new Set(remarketingList(eligible,opts.sales||[],opts.campaigns||[],opts.posts||[],eligible.length)
    .items.map(x=>x.item.id));
  const picked=[], used=new Set(), catCount={};
  const every=Math.max(0,opts.remarketingEvery==null?3:opts.remarketingEvery);
  const take=(cand,reason)=>{
    if(!cand||used.has(cand.item.id))return false;
    used.add(cand.item.id);catCount[cand.item.category||'general']=(catCount[cand.item.category||'general']||0)+1;
    picked.push({item:cand.item,score:cand.a.score,reasons:cand.a.reasons,occasions:cand.a.occasions,
      remarketing:remIds.has(cand.item.id),pickReason:reason});
    return true;
  };
  while(picked.length<count){
    const slot=picked.length+1;
    let cand=null,reason='top-opportunity';
    if(every&&slot%every===0){
      cand=ranked.find(c=>!used.has(c.item.id)&&remIds.has(c.item.id));
      if(cand)reason='remarketing-no-interest';
    }
    if(!cand){
      /* diversity: prefer high score with category penalty */
      cand=ranked.filter(c=>!used.has(c.item.id))
        .sort((x,y)=>(y.a.score-(catCount[y.item.category||'general']||0)*12)-
                      (x.a.score-(catCount[x.item.category||'general']||0)*12))[0];
      if(cand&&(catCount[cand.item.category||'general']||0)===0)reason='top-opportunity-diverse-category';
    }
    if(!take(cand,reason))break;
  }
  return {picked,eligible:eligible.length,excludedRecent:recent.size,
    remarketingPool:remIds.size};
}
function buildAutoSchedule(items,settings,existingQueue,now,storeLink,ctx){
  settings=Object.assign(defaultAutoSettings(),settings||{}); ctx=ctx||{};
  const v=validateAutoSettings(settings,ctx.accounts||settings.accounts);
  if(!settings.enabled)return {entries:[],reason:'disabled',validation:v};
  if(!v.ok)return {entries:[],reason:v.errors[0],validation:v};
  now=now||new Date();
  const connected=connectedBizPlatforms(ctx.accounts||settings.accounts);
  const platforms=settings.platforms.filter(p=>AUTO_PLATFORMS.some(a=>a.key===p&&a.auto)&&connected.includes(p));
  if(!platforms.length)return {entries:[],reason:'no-business-account',validation:v};
  const slots=[];
  for(let d=0;d<7&&slots.length<settings.perDay*7;d++){
    const day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+d);
    if(!settings.days.includes(day.getDay()))continue;
    for(const tm of settings.times.slice(0,settings.perDay)){
      const [hh,mm]=String(tm).split(':').map(Number);
      const when=new Date(day.getFullYear(),day.getMonth(),day.getDate(),hh||10,mm||0);
      if(when>now)slots.push(when);
      if(slots.length>=settings.perDay*7)break;
    }
  }
  const sel=selectAutoProducts(items,{count:slots.length,queue:existingQueue||[],now,
    noRepeatDays:settings.noRepeatDays,remarketingEvery:settings.remarketingEvery,
    sales:ctx.sales,campaigns:ctx.campaigns,posts:ctx.posts});
  const entries=slots.slice(0,sel.picked.length).map((when,idx)=>{
    const p=sel.picked[idx], platform=platforms[idx%platforms.length], variant=idx%3;
    const text=postVariants(platform,p.item,settings.lang||'ar',storeLink)[variant];
    return {id:'auto-'+when.getTime()+'-'+p.item.id.replace(/[^a-z0-9]+/gi,'-')+'-'+platform,
      itemId:p.item.id,title:p.item.title||p.item.name||'',category:p.item.category||'',
      platform,when:when.toISOString(),variant,text,payhip:p.item.payhip,
      previewPath:p.item.previewPath||'',status:'scheduled',attempts:0,
      score:p.score,pickReason:p.pickReason,remarketing:p.remarketing,
      occasions:p.occasions,resultNote:'',createdAt:new Date(now).toISOString()};
  });
  return {entries,reason:'',validation:v,selection:{eligible:sel.eligible,
    excludedRecent:sel.excludedRecent,remarketingPool:sel.remarketingPool,slots:slots.length}};
}
function applyAutoControl(queue,action,id,note,now){
  now=now||new Date(); let changed=0;
  const out=(queue||[]).map(q=>{
    const c=Object.assign({},q);
    if(action==='pause-all'&&c.status==='scheduled'){c.status='paused';changed++;}
    else if(action==='resume-all'&&c.status==='paused'){c.status='scheduled';changed++;}
    else if(c.id===id){
      if(action==='pause'&&c.status==='scheduled'){c.status='paused';changed++;}
      else if(action==='resume'&&c.status==='paused'){c.status='scheduled';changed++;}
      else if(action==='mark-published'){c.status='published';c.publishedAt=now.toISOString();c.resultNote=note||'';changed++;}
      else if(action==='mark-failed'){c.status='failed';c.attempts=(c.attempts||0)+1;c.resultNote=note||'';changed++;}
      else if(action==='retry'&&c.status==='failed'){c.status='retry';c.attempts=(c.attempts||0)+1;changed++;}
    }
    return c;
  });
  return {queue:out,changed};
}
function autoQueueCSV(queue){
  const head=['id','when','platform','itemId','title','category','variant','status','attempts','payhip','text'];
  return [csvRow(head)].concat((queue||[]).map(q=>csvRow([q.id,q.when,q.platform,q.itemId,
    q.title,q.category,q.variant,q.status,q.attempts,q.payhip,q.text]))).join('\n')+'\n';
}
function autoQueueExport(queue,settings,accounts){
  return {app:'youssef-studio-auto-queue',version:1,exportedAt:new Date().toISOString(),
    note:'Schedule for Muse scheduled publishing (Instagram/Facebook). Dashboard alone does not publish.',
    settings:Object.assign(defaultAutoSettings(),settings||{}),bizAccounts:normalizeBizAccounts(accounts),queue:queue||[]};
}
if(typeof module!=='undefined'&&module.exports){
  Object.assign(module.exports,{AUTO_PLATFORMS,BIZ_PLATFORMS,RESERVED_CHRISTIAN_ACCOUNTS,isReservedChristianAccount,defaultBizAccounts,normalizeBizAccounts,connectBizAccount,disconnectBizAccount,setBizAuthStatus,connectedBizPlatforms,lastPublishedByPlatform,bizGate,defaultAutoSettings,validateAutoSettings,
    recentAutoItemIds,selectAutoProducts,buildAutoSchedule,applyAutoControl,autoQueueCSV,autoQueueExport});
}

/* ---------- Phase 4: UI ---------- */
let autoQueue=[], autoSettings=defaultAutoSettings(), bizAccounts=defaultBizAccounts();
const P4={
 ar:{navAuto:'النشر التلقائي',title:'🚀 النشر التلقائي والتسويق المستقل',
  honest:'⚠️ بصراحة: اللوحة وحدها لا تنشر ولا تعمل عند إغلاق المتصفح. هي تبني جدولًا حقيقيًا بمنتجات وروابط Payhip الصحيحة وتصدّره. النشر الفعلي المستقل يتم بجدولة Muse لإنستجرام وفيسبوك، أو بتكاملات رسمية تحتاج تطبيق مطور وأسرار وصول محفوظة بأمان خارج المستودع — لا مفاتيح هنا أبدًا.',
  settings:'إعدادات النشر',enabled:'تفعيل النشر التلقائي',approved:'أوافق على إعدادات النشر الأولية (موافقة أولية قبل التفعيل)',
  perDay:'منشورات يوميًا',noRepeat:'منع تكرار المنتج (أيام)',remarkEvery:'إعادة تسويق كل كم منشور (0=إيقاف)',
  days:'أيام النشر',times:'أوقات النشر (HH:MM بفواصل)',platforms:'المنصات وحالتها الحقيقية',
  save:'حفظ الإعدادات',generate:'توليد جدول أسبوعي',pauseAll:'⏸ إيقاف شامل',resumeAll:'▶ استئناف الكل',
  exportJson:'تصدير الجدول JSON لـ Muse',exportCsv:'تصدير الجدول CSV',queue:'قائمة الانتظار',
  empty:'لا جدول بعد. فعّل ووافق ثم ولّد جدولًا أسبوعيًا بعد استيراد بيانات الموقع.',
  statusScheduled:'مجدول',statusPublished:'منشور',statusFailed:'فاشل',statusPaused:'متوقف',statusRetry:'إعادة محاولة',
  markPublished:'تسجيل منشور',markFailed:'تسجيل فاشل',retry:'إعادة محاولة',pause:'إيقاف',resume:'استئناف',
  saved:'تم الحفظ ✅',generated:'تم توليد الجدول',needApproval:'فعّل ووافق أولًا',autoVia:'تلقائي',manualOnly:'غير تلقائي مجانًا',
  bizTitle:'🏢 الحسابات التجارية المستقلة — Youssef Edwar Studio',
  bizWarn:'⛔ تنبيه ثابت: حسابا ava_shinoda1 وAva Shenoda للمحتوى المسيحي فقط، وممنوع نشر أي منتجات أو إعلانات تجارية عليهما. النشر التجاري يكون فقط على حسابات تجارية مستقلة باسم النشاط، ولا يتفعّل الجدول قبل ربط حساب تجاري واحد على الأقل وتأكيدك.',
  bizNote:'إنشاء الحساب والتفويض الرسمي (OAuth) يتم بيدك على موقع المنصة الرسمي. لا حسابات وهمية، ولا تكتب كلمة مرور أو رمز وصول في هذه اللوحة أبدًا — هنا يُحفظ اسم/رابط الحساب وحالة الربط فقط محليًا.',
  bizConfirm:'أؤكد أن الحسابات المربوطة حسابات تجارية مستقلة للنشاط، وليست حسابات المحتوى المسيحي',
  handle:'اسم الحساب التجاري',accountUrl:'رابط الحساب التجاري',signup:'إنشاء حساب رسمي',
  connect:'ربط',disconnect:'فصل',connected:'مربوط',notConnected:'غير مربوط',
  auth:'حالة التفويض',authPending:'بانتظار التفويض',authAuthorized:'مفوّض',authRevoked:'ملغي',authNone:'غير مربوط',
  lastPublished:'آخر نشر ناجح',neverPublished:'لا نشر ناجح بعد',
  needBiz:'اربط حسابًا تجاريًا واحدًا على الأقل وفعّل تأكيد الحسابات التجارية أولًا',
  reserved:'ممنوع: هذا حساب محتوى مسيحي، لا يُستخدم تجاريًا',
  needHandle:'اكتب اسم أو رابط الحساب التجاري أولًا'},
 en:{navAuto:'Auto-posting',title:'🚀 Auto-posting & independent marketing',
  honest:'⚠️ Honestly: this dashboard alone does not publish and does not run while the browser is closed. It builds a real schedule with correct Payhip links and exports it. Actual independent publishing happens via Muse scheduling for Instagram/Facebook, or official integrations needing a developer app and access secrets stored securely outside the repository — never keys here.',
  settings:'Posting settings',enabled:'Enable auto-posting',approved:'I approve the initial posting settings (required before enabling)',
  perDay:'Posts per day',noRepeat:'No-repeat window (days)',remarkEvery:'Re-market every N posts (0=off)',
  days:'Posting days',times:'Posting times (HH:MM, comma separated)',platforms:'Platforms and their real status',
  save:'Save settings',generate:'Generate weekly schedule',pauseAll:'⏸ Pause all',resumeAll:'▶ Resume all',
  exportJson:'Export schedule JSON for Muse',exportCsv:'Export schedule CSV',queue:'Queue',
  empty:'No schedule yet. Enable, approve, then generate a weekly schedule after importing site data.',
  statusScheduled:'Scheduled',statusPublished:'Published',statusFailed:'Failed',statusPaused:'Paused',statusRetry:'Retry',
  markPublished:'Mark published',markFailed:'Mark failed',retry:'Retry',pause:'Pause',resume:'Resume',
  saved:'Saved ✅',generated:'Schedule generated',needApproval:'Enable and approve first',autoVia:'automatic',manualOnly:'not free-automatic',
  bizTitle:'🏢 Independent business accounts — Youssef Edwar Studio',
  bizWarn:'⛔ Standing warning: ava_shinoda1 and Ava Shenoda are for Christian content only; no commercial products or ads may be posted there. Commercial posting uses only separate business accounts, and the schedule cannot activate before at least one business account is connected and you confirm.',
  bizNote:'Account creation and official OAuth authorization are done by you on the official platform site. No fake accounts, and never type a password or access token into this dashboard — only the account handle/URL and connection status are stored locally here.',
  bizConfirm:'I confirm the connected accounts are separate business accounts, not the Christian-content accounts',
  handle:'Business account handle',accountUrl:'Business account URL',signup:'Create official account',
  connect:'Connect',disconnect:'Disconnect',connected:'Connected',notConnected:'Not connected',
  auth:'Authorization status',authPending:'Pending authorization',authAuthorized:'Authorized',authRevoked:'Revoked',authNone:'Not connected',
  lastPublished:'Last successful post',neverPublished:'No successful post yet',
  needBiz:'Connect at least one business account and tick the business confirmation first',
  reserved:'Blocked: this is a Christian-content account, not for commercial use',
  needHandle:'Enter the business account handle or URL first'}
};
const p4=k=>(P4[lang]&&P4[lang][k])||P4.ar[k]||k;
function applyP4Lang(){
  document.querySelectorAll('[data-p4]').forEach(el=>{el.textContent=p4(el.dataset.p4);});
  renderAutoPlatforms(); renderAutoQueue(); renderBizAccounts();
}

function renderBizAccounts(){
  const box=$('bizAccounts'); if(!box)return;
  const last=lastPublishedByPlatform(autoQueue);
  const authLabel={ 'not-connected':p4('authNone'),pending:p4('authPending'),
    authorized:p4('authAuthorized'),revoked:p4('authRevoked')};
  box.innerHTML=BIZ_PLATFORMS.map(b=>{
    const a=bizAccounts[b.key]||defaultBizAccounts()[b.key];
    const lp=last[b.key];
    return '<div class="item"><b>'+esc(b.name)+'</b>'+
    '<span class="small">'+(a.connected?'🟢 '+esc(p4('connected')):'⚪ '+esc(p4('notConnected')))+
    ' • '+esc(p4('auth'))+': '+esc(authLabel[a.authStatus]||a.authStatus)+'</span>'+
    '<span class="small">'+esc(p4('lastPublished'))+': '+
    (lp?esc(new Date(lp.when).toLocaleString())+' — '+esc(lp.title):esc(p4('neverPublished')))+'</span>'+
    '<label>'+esc(p4('handle'))+'<input data-biz-handle="'+b.key+'" value="'+esc(a.handle)+'" placeholder="Youssef Edwar Studio"></label>'+
    '<label>'+esc(p4('accountUrl'))+'<input data-biz-url="'+b.key+'" value="'+esc(a.url)+'" inputmode="url" placeholder="https://"></label>'+
    '<p class="hint">'+esc(lang==='ar'?b.stepsAr:b.stepsEn)+'</p>'+
    '<div class="row wrap"><a class="btn" href="'+esc(b.signup)+'" target="_blank" rel="noopener">'+esc(p4('signup'))+'</a>'+
    (a.connected
      ? '<button class="btn" data-biz-auth="'+b.key+'">'+esc(p4('authAuthorized'))+' ✓</button>'+
        '<button class="btn danger" data-biz-disconnect="'+b.key+'">'+esc(p4('disconnect'))+'</button>'
      : '<button class="btn primary" data-biz-connect="'+b.key+'">'+esc(p4('connect'))+'</button>')+
    '</div></div>';}).join('');
  box.querySelectorAll('[data-biz-connect]').forEach(btn=>btn.onclick=async()=>{
    const k=btn.dataset.bizConnect;
    const r=connectBizAccount(bizAccounts,k,{
      handle:box.querySelector('[data-biz-handle="'+k+'"]').value,
      url:box.querySelector('[data-biz-url="'+k+'"]').value},new Date());
    if(!r.ok){toast(r.error==='reserved-christian-account'?p4('reserved'):p4('needHandle'));return;}
    bizAccounts=r.accounts; await saveAutoState(); renderBizAccounts();
    await logEvent('biz-connect',k); toast(p4('connected')+' ✅');});
  box.querySelectorAll('[data-biz-disconnect]').forEach(btn=>btn.onclick=async()=>{
    bizAccounts=disconnectBizAccount(bizAccounts,btn.dataset.bizDisconnect).accounts;
    await saveAutoState(); renderBizAccounts();
    await logEvent('biz-disconnect',btn.dataset.bizDisconnect);});
  box.querySelectorAll('[data-biz-auth]').forEach(btn=>btn.onclick=async()=>{
    const r=setBizAuthStatus(bizAccounts,btn.dataset.bizAuth,'authorized');
    if(r.ok){bizAccounts=r.accounts;await saveAutoState();renderBizAccounts();
      await logEvent('biz-authorized',btn.dataset.bizAuth);}});
}

function renderAutoPlatforms(){
  const box=$('autoPlatforms'); if(!box)return;
  box.innerHTML=AUTO_PLATFORMS.map(a=>{
    const checked=autoSettings.platforms.includes(a.key)?' checked':'';
    const dis=a.auto?'':' disabled';
    return '<label class="check"><input type="checkbox" data-auto-platform="'+a.key+'"'+checked+dis+'> <b>'+esc(a.name)+'</b> — '+
      esc(lang==='ar'?a.viaAr:a.viaEn)+'</label>';}).join('');
  const daysBox=$('autoDays');
  if(daysBox){const names=lang==='ar'?['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']:
    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    daysBox.innerHTML=names.map((n,d)=>'<label class="check"><input type="checkbox" data-auto-day="'+d+'"'+
      (autoSettings.days.includes(d)?' checked':'')+'> '+n+'</label>').join('');}
}
function readAutoSettingsForm(){
  autoSettings.enabled=$('autoEnabled').checked;
  autoSettings.approved=$('autoApproved').checked;
  if($('bizConfirmed'))autoSettings.bizConfirmed=$('bizConfirmed').checked;
  autoSettings.perDay=Math.min(20,Math.max(1,parseInt($('autoPerDay').value)||2));
  autoSettings.noRepeatDays=Math.max(0,parseInt($('autoNoRepeat').value)||0);
  autoSettings.remarketingEvery=Math.max(0,parseInt($('autoRemarkEvery').value)||0);
  autoSettings.times=$('autoTimes').value.split(',').map(s=>s.trim()).filter(s=>/^\d{1,2}:\d{2}$/.test(s));
  if(!autoSettings.times.length)autoSettings.times=['10:00'];
  autoSettings.days=[...document.querySelectorAll('[data-auto-day]:checked')].map(el=>+el.dataset.autoDay);
  autoSettings.platforms=[...document.querySelectorAll('[data-auto-platform]:checked')].map(el=>el.dataset.autoPlatform);
  autoSettings.lang=lang;
  return autoSettings;
}
function fillAutoSettingsForm(){
  if(!$('autoEnabled'))return;
  $('autoEnabled').checked=!!autoSettings.enabled;
  $('autoApproved').checked=!!autoSettings.approved;
  if($('bizConfirmed'))$('bizConfirmed').checked=!!autoSettings.bizConfirmed;
  $('autoPerDay').value=autoSettings.perDay;
  $('autoNoRepeat').value=autoSettings.noRepeatDays;
  $('autoRemarkEvery').value=autoSettings.remarketingEvery;
  $('autoTimes').value=(autoSettings.times||[]).join(', ');
  renderAutoPlatforms();
}
async function saveAutoState(){
  await put('settings',{key:'autoSettings',value:autoSettings});
  for(const q of autoQueue)await put('autoqueue',q);
}
function renderAutoQueue(){
  const box=$('autoQueueList'); if(!box)return;
  if(!autoQueue.length){box.innerHTML='<p class="hint">'+esc(p4('empty'))+'</p>';return;}
  const st={scheduled:'statusScheduled',published:'statusPublished',failed:'statusFailed',paused:'statusPaused',retry:'statusRetry'};
  box.innerHTML=autoQueue.slice().sort((a,b)=>String(a.when).localeCompare(String(b.when))).map(q=>
    '<div class="item"><b>'+esc(q.title)+'</b><span class="small">'+esc(q.platform)+' • '+
    esc(new Date(q.when).toLocaleString())+' • '+esc(p4(st[q.status]||q.status))+
    ' • '+esc(q.category)+' • score '+q.score+(q.remarketing?' • ♻️':'')+'</span>'+
    '<span class="small">'+esc(q.payhip)+'</span>'+
    '<div class="row wrap">'+
    '<button class="btn" data-auto-act="mark-published" data-auto-id="'+esc(q.id)+'">'+esc(p4('markPublished'))+'</button>'+
    '<button class="btn" data-auto-act="mark-failed" data-auto-id="'+esc(q.id)+'">'+esc(p4('markFailed'))+'</button>'+
    '<button class="btn" data-auto-act="retry" data-auto-id="'+esc(q.id)+'">'+esc(p4('retry'))+'</button>'+
    '<button class="btn" data-auto-act="pause" data-auto-id="'+esc(q.id)+'">'+esc(p4('pause'))+'</button>'+
    '<button class="btn" data-auto-act="resume" data-auto-id="'+esc(q.id)+'">'+esc(p4('resume'))+'</button>'+
    '</div></div>').join('');
  box.querySelectorAll('[data-auto-act]').forEach(b=>b.onclick=async()=>{
    const r=applyAutoControl(autoQueue,b.dataset.autoAct,b.dataset.autoId,'',new Date());
    autoQueue=r.queue; await saveAutoState(); renderAutoQueue(); renderBizAccounts();
    await logEvent('auto-'+b.dataset.autoAct,b.dataset.autoId);});
}
async function initPhase4(){
  try{autoQueue=await getAll('autoqueue');}catch(e){autoQueue=[];}
  const all=await getAll('settings');
  const s=all.find(x=>x.key==='autoSettings');
  if(s&&s.value)autoSettings=Object.assign(defaultAutoSettings(),s.value);
  const ba=all.find(x=>x.key==='bizAccounts');
  if(ba&&ba.value)bizAccounts=normalizeBizAccounts(ba.value);
  fillAutoSettingsForm(); applyP4Lang();
  $('saveAutoBtn').onclick=async()=>{readAutoSettingsForm();
    const v=validateAutoSettings(autoSettings,bizAccounts);
    if(autoSettings.enabled&&!v.ok){toast((v.errors.includes('no-business-account')||
      v.errors.includes('business-confirmation-required'))?p4('needBiz'):
      p4('needApproval')+': '+v.errors.join(', '));return;}
    await saveAutoState(); await logEvent('auto-settings',JSON.stringify(autoSettings)); toast(p4('saved'));};
  $('genAutoBtn').onclick=async()=>{readAutoSettingsForm();
    const r=buildAutoSchedule(images,autoSettings,autoQueue,new Date(),settings.storeLink,
      {sales,campaigns,posts,accounts:bizAccounts});
    if(!r.entries.length){toast((r.reason==='no-business-account'||
      r.reason==='business-confirmation-required')?p4('needBiz'):
      p4('needApproval')+(r.reason?': '+r.reason:''));return;}
    const ids=new Set(autoQueue.map(q=>q.id));
    autoQueue=autoQueue.concat(r.entries.filter(e=>!ids.has(e.id)));
    await saveAutoState(); renderAutoQueue();
    await logEvent('auto-schedule',r.entries.length+' entries');
    toast(p4('generated')+': '+r.entries.length);};
  $('pauseAutoBtn').onclick=async()=>{autoSettings.enabled=false;$('autoEnabled').checked=false;
    autoQueue=applyAutoControl(autoQueue,'pause-all').queue;
    await saveAutoState(); renderAutoQueue(); await logEvent('auto-pause-all','');};
  $('resumeAutoBtn').onclick=async()=>{readAutoSettingsForm();
    if(!autoSettings.approved){toast(p4('needApproval'));return;}
    if(!bizGate({enabled:true,bizConfirmed:autoSettings.bizConfirmed},bizAccounts).ok){
      toast(p4('needBiz'));return;}
    autoSettings.enabled=true;$('autoEnabled').checked=true;
    autoQueue=applyAutoControl(autoQueue,'resume-all').queue;
    await saveAutoState(); renderAutoQueue(); await logEvent('auto-resume-all','');};
  $('exportAutoJsonBtn').onclick=()=>{readAutoSettingsForm();
    exportJSON(autoQueueExport(autoQueue,autoSettings,bizAccounts),'auto-queue-for-claude.json');
    logEvent('export','auto queue json');};
  $('exportAutoCsvBtn').onclick=()=>{downloadText(autoQueueCSV(autoQueue),'auto-queue.csv');
    logEvent('export','auto queue csv');};
}
