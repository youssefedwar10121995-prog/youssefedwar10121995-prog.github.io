'use strict';
/* Youssef Edwar Studio Dashboard — Phase 1, local-first.
   No API keys, no tokens, no external libraries, no network calls.
   All data lives in this browser's IndexedDB on this device. */

/* ---------- Pure helpers (also unit-tested in Node) ---------- */
const PLATFORMS = {
  instagram:{name:'Instagram',limit:2200,share:null},
  facebook:{name:'Facebook',limit:63206,share:'https://www.facebook.com/sharer/sharer.php?u='},
  pinterest:{name:'Pinterest',limit:500,share:'https://www.pinterest.com/pin/create/button/?description='},
  threads:{name:'Threads',limit:500,share:null},
  x:{name:'X',limit:280,share:'https://twitter.com/intent/tweet?text='},
  linkedin:{name:'LinkedIn',limit:3000,share:'https://www.linkedin.com/sharing/share-offsite/?url='},
  telegram:{name:'Telegram',limit:4096,share:'https://t.me/share/url?url=&text='},
  tiktok:{name:'TikTok',limit:2200,share:null},
  whatsapp:{name:'WhatsApp Business',limit:65536,share:'https://wa.me/?text='}
};
function cleanName(filename){
  return String(filename||'').replace(/\.[a-z0-9]+$/i,'').replace(/[-_]+/g,' ')
    .replace(/\b(img|dsc|photo|image|pic|pxl|screenshot)\b/gi,' ').replace(/\s+/g,' ').trim();
}
function titleCase(s){return s.replace(/\b\w/g,c=>c.toUpperCase());}
function isPayhipLink(url){
  try{const u=new URL(String(url).trim());return u.protocol==='https:'&&/(^|\.)payhip\.com$/i.test(u.hostname);}
  catch(e){return false;}
}
function shareUrl(platform,text,link){
  const p=PLATFORMS[platform]; if(!p||!p.share) return null;
  const t=encodeURIComponent(text||''), l=encodeURIComponent(link||'');
  if(platform==='facebook'||platform==='linkedin') return p.share+(l||encodeURIComponent('https://payhip.com/Yousse'));
  if(platform==='telegram') return 'https://t.me/share/url?url='+l+'&text='+t;
  return p.share+t;
}
function generateMeta(filename,category,lang,storeName){
  const base=cleanName(filename), cat=(category||'').trim();
  const subject=base?titleCase(base):(lang==='ar'?'صورة فنية':'Artistic Photo');
  const catWords=cat?cat.split(/[\s,،]+/).filter(Boolean):[];
  if(lang==='ar'){
    return {
      title: subject+(cat?' — '+cat:''),
      description:'صورة «'+subject+'»'+(cat?' من تصنيف '+cat:'')+'، متاحة الآن في متجر '+(storeName||'Youssef Edwar Studio')+'. نسخة عالية الجودة للاستخدام الشخصي والتجاري حسب شروط المنتج.',
      keywords:[subject,cat,'صورة','تصوير','فن','Youssef Edwar'].concat(catWords).filter(Boolean).join(', '),
      hashtags:['#تصوير','#فن','#صور'].concat(catWords.map(w=>'#'+w.replace(/\s+/g,'_'))).join(' ')
    };
  }
  return {
    title: subject+(cat?' — '+cat:''),
    description:'"'+subject+'"'+(cat?' ('+cat+')':'')+' — now available at '+(storeName||'Youssef Edwar Studio')+'. High-quality download, licensed per the product terms.',
    keywords:[subject,cat,'photo','photography','art','Youssef Edwar'].concat(catWords).filter(Boolean).join(', '),
    hashtags:['#photography','#art','#photo'].concat(catWords.map(w=>'#'+w.replace(/\s+/g,''))).join(' ')
  };
}
function postText(platform,img,lang,storeLink){
  const title=img.title||cleanName(img.name)||'Photo';
  const link=img.payhip||storeLink||'';
  const tags=img.hashtags||'';
  const desc=img.description||'';
  let text='';
  if(lang==='ar'){
    const cta=link?'\n\n🛒 للشراء: '+link:'';
    switch(platform){
      case 'instagram': text='📸 '+title+'\n\n'+desc+cta+'\n\n'+tags; break;
      case 'facebook': text=title+'\n\n'+desc+'\n\nشاركونا رأيكم 👇'+cta+'\n'+tags; break;
      case 'pinterest': text=title+' | '+desc+cta+' '+tags; break;
      case 'threads': text='📸 '+title+'\n'+desc+cta+'\n'+tags; break;
      case 'x': text='📸 '+title+cta+'\n'+tags; break;
      case 'linkedin': text=title+'\n\n'+desc+'\n\nمتاحة للترخيص والاستخدام المهني.'+cta; break;
      case 'telegram': text='📸 '+title+'\n\n'+desc+cta+'\n'+tags; break;
      case 'tiktok': text=title+' 📸'+cta+'\n'+tags+' #fyp'; break;
      case 'whatsapp': text='📸 '+title+'\n'+desc+cta; break;
      default: text=title+'\n'+desc+cta;
    }
  }else{
    const cta=link?'\n\n🛒 Get it here: '+link:'';
    switch(platform){
      case 'instagram': text='📸 '+title+'\n\n'+desc+cta+'\n\n'+tags; break;
      case 'facebook': text=title+'\n\n'+desc+'\n\nTell us what you think 👇'+cta+'\n'+tags; break;
      case 'pinterest': text=title+' | '+desc+cta+' '+tags; break;
      case 'threads': text='📸 '+title+'\n'+desc+cta+'\n'+tags; break;
      case 'x': text='📸 '+title+cta+'\n'+tags; break;
      case 'linkedin': text=title+'\n\n'+desc+'\n\nAvailable for professional licensing.'+cta; break;
      case 'telegram': text='📸 '+title+'\n\n'+desc+cta+'\n'+tags; break;
      case 'tiktok': text=title+' 📸'+cta+'\n'+tags+' #fyp'; break;
      case 'whatsapp': text='📸 '+title+'\n'+desc+cta; break;
      default: text=title+'\n'+desc+cta;
    }
  }
  const limit=(PLATFORMS[platform]||{}).limit||2200;
  if(text.length>limit) text=text.slice(0,limit-1)+'…';
  return text;
}
function isDuplicateSchedule(posts,imageId,platform,whenISO,excludeId){
  return posts.some(p=>p.id!==excludeId&&p.imageId===imageId&&p.platform===platform&&
    Math.abs(new Date(p.when)-new Date(whenISO))<60000&&p.status!=='cancelled');
}
function duePosts(posts,now){
  return posts.filter(p=>p.status==='scheduled'&&new Date(p.when)<=now);
}

/* ---------- Phase 2: site import (pure, Node-tested) ---------- */
function buildSiteImport(store,payLinks,designsData,designLinks){
  const review=[]; const records=[];
  const cats=(store&&store.categories)||[];
  const catIds=new Set(cats.map(c=>c.id));
  const photos=(store&&store.photos)||[];
  const photoIds=new Set(photos.map(p=>String(p.id)));
  let photosWithLink=0;
  for(const p of photos){
    const link=(payLinks&&payLinks[p.id])||'';
    if(link)photosWithLink++; else review.push({kind:'photo-no-link',ref:'site:'+p.id,detail:p.slug||p.title||''});
    if(!p.preview)review.push({kind:'photo-no-preview',ref:'site:'+p.id,detail:p.slug||''});
    if(p.category&&!catIds.has(p.category))review.push({kind:'unknown-category',ref:'site:'+p.id,detail:p.category});
    records.push({id:'site:'+p.id,source:'site',siteId:String(p.id),slug:p.slug||'',
      name:(p.slug||p.id)+'.jpg',title:p.title||'',description:p.alt||'',
      category:p.category||'',keywords:(p.tags||[]).join(', '),
      hashtags:(p.tags||[]).map(x=>'#'+String(x).replace(/\s+/g,'_')).join(' '),
      payhip:link,thumb:p.preview?'../'+p.preview:'',preview:p.preview?'../'+p.preview:'',
      previewPath:p.preview||'',pageUrl:p.slug?'../photo/'+p.slug+'/':'',
      width:p.w||0,height:p.h||0,createdAt:p.added||'',hash:'',editedLocally:false});
  }
  for(const id of Object.keys(payLinks||{}))
    if(!photoIds.has(String(id)))review.push({kind:'link-no-photo',ref:'site:'+id,detail:payLinks[id]});
  const designs=(designsData&&designsData.designs)||[];
  const designSlugs=new Set(designs.map(d=>d.slug));
  let designsWithLink=0;
  for(const d of designs){
    const link=(designLinks&&designLinks[d.slug])||'';
    if(link)designsWithLink++; else review.push({kind:'design-no-link',ref:'design:'+d.slug,detail:d.title||''});
    if(!d.preview&&!d.thumb)review.push({kind:'design-no-preview',ref:'design:'+d.slug,detail:d.title||''});
    records.push({id:'design:'+d.slug,source:'design',siteId:d.id||'',slug:d.slug||'',
      name:(d.slug||d.id)+'.jpg',title:d.title||'',description:d.description||'',
      category:d.groupName||d.group||'',keywords:(d.tags||[]).join(', '),
      hashtags:(d.tags||[]).slice(0,8).map(x=>'#'+String(x).replace(/\s+/g,'_')).join(' '),
      payhip:link,thumb:'../'+(d.thumb||d.preview||''),preview:'../'+(d.preview||d.thumb||''),
      previewPath:d.preview||d.thumb||'',pageUrl:d.slug?'../design/'+d.slug+'/':'',
      width:d.w||0,height:d.h||0,createdAt:'',hash:'',editedLocally:false});
  }
  for(const slug of Object.keys(designLinks||{}))
    if(!designSlugs.has(slug))review.push({kind:'design-link-no-design',ref:'design:'+slug,detail:designLinks[slug]});
  return {records,review,categories:cats,
    stats:{photos:photos.length,photoLinks:Object.keys(payLinks||{}).length,photosWithLink,
      designs:designs.length,designLinks:Object.keys(designLinks||{}).length,designsWithLink,
      categories:cats.length,total:records.length,review:review.length}};
}
const EDITABLE_FIELDS=['title','description','category','keywords','hashtags','payhip'];
function canonicalRecord(r){const o={};for(const k of Object.keys(r).sort())if(k!=='originalSite'&&k!=='editedLocally')o[k]=r[k];return JSON.stringify(o);}
function mergeSiteImport(existing,records){
  const byId=new Map(existing.map(r=>[r.id,r]));
  let imported=0,updated=0,skipped=0; const out=existing.slice();
  for(const rec of records){
    const cur=byId.get(rec.id);
    const withOriginal=Object.assign({},rec,{originalSite:JSON.parse(JSON.stringify(rec))});
    if(!cur){out.push(withOriginal);byId.set(rec.id,withOriginal);imported++;continue;}
    if(canonicalRecord(cur)===canonicalRecord(rec)&&cur.originalSite){skipped++;continue;}
    const merged=Object.assign({},withOriginal);
    if(cur.editedLocally)for(const f of EDITABLE_FIELDS)merged[f]=cur[f];
    merged.editedLocally=!!cur.editedLocally;
    out[out.indexOf(cur)]=merged;byId.set(rec.id,merged);updated++;
  }
  return {records:out,imported,updated,skipped};
}

if(typeof module!=='undefined'&&module.exports){
  module.exports={PLATFORMS,cleanName,isPayhipLink,shareUrl,generateMeta,postText,isDuplicateSchedule,duePosts,buildSiteImport,mergeSiteImport,EDITABLE_FIELDS};
}

/* ---------- i18n ---------- */
const I18N={
ar:{importedItems:'عناصر مستوردة من الموقع',reviewItems:'بنود مراجعة',
importSiteTitle:'استيراد بيانات الموقع الحالي',importSiteHint:'يجلب store.json وpayhip-links.json وdesigns.json وdesign-links.json من مجلد الموقع (../data/) دون تغيير أي ملف منشور أو رابط. إن فشل الجلب (اختبار محلي) اختر الملفات الأربعة يدويًا. الاستيراد قابل للتكرار دون نسخ مكررة.',
importSiteBtn:'⬇️ استيراد بيانات الموقع الحالي',importSiteFiles:'اختيار ملفات JSON يدويًا',restoreSiteBackup:'استعادة نسخة ما قبل التعديل',
allSources:'كل المصادر',sourceSite:'صور الموقع',sourceDesign:'تصاميم',sourceLocal:'مرفوعة حديثًا',
restoreOriginal:'استعادة الأصل المستورد',localEditNote:'تعديلك هنا محلي في اللوحة فقط — لا يغيّر الموقع المنشور ولا روابطه. تُحفظ نسخة احتياطية قبل أول تعديل.',
importing:'جارٍ الاستيراد…',importDone:'اكتمل الاستيراد',importFailed:'فشل الاستيراد — اختر الملفات الأربعة يدويًا',
importedNew:'جديد',updatedN:'محدّث',skippedN:'متخطى (بلا تغيير)',reviewTitle:'قائمة مراجعة (لم يُخمَّن أي ربط)',
noReview:'لا بنود مراجعة — كل الروابط مربوطة.',restored:'تمت الاستعادة ✅',noBackup:'لا توجد نسخة احتياطية بعد — استورد أولًا',
confirmRestoreBackup:'استعادة كل البيانات المستوردة من نسخة ما قبل التعديل؟ ستفقد التعديلات المحلية عليها.',
confirmDeleteImported:'حذف النسخة المحلية من اللوحة فقط؟ الموقع المنشور لا يتأثر، ويمكن إعادة الاستيراد.',
pageLink:'صفحة الصورة',editedBadge:'معدّلة محليًا',sub:'لوحة محلية على جهازك — بدون مفاتيح، بدون نشر تلقائي',localImages:'صور محلية',products:'منتجات',scheduledPosts:'منشورات مجدولة',dueTasks:'مهام مستحقة',
honestTitle:'⚠️ حدود صادقة',honestBody:'هذه اللوحة تعمل محليًا في متصفح هاتفك فقط (IndexedDB). لا يوجد خادم ولا مفاتيح API، لذلك لا يوجد نشر تلقائي أثناء إغلاق الصفحة ولا مزامنة سحابية. النشر يتم بضغطة مشاركة منك لكل منشور.',
quickActions:'إجراءات سريعة',uploadImages:'رفع صور',addProduct:'إضافة منتج Payhip',preparePost:'تجهيز منشور',schedule:'الجدولة',
uploadHint:'اختر صورة واحدة أو مجموعة (JPG / PNG / WebP). تُحفظ الأصول على جهازك، ويُمنع تكرار نفس الصورة ببصمة SHA-256.',
chooseImages:'📷 اختيار صور من الهاتف',resumeHint:'الصور المحفوظة تبقى حتى لو انقطع الإنترنت أو أغلقت الصفحة — الرفع هنا محلي على الجهاز.',
searchPh:'ابحث بالاسم أو العنوان أو الكلمات…',allCats:'كل التصنيفات',sortNew:'الأحدث',sortOld:'الأقدم',sortName:'بالاسم',loadMore:'عرض المزيد',
editImage:'تعديل بيانات الصورة',title:'العنوان',description:'الوصف',category:'التصنيف',keywords:'كلمات مفتاحية (بفواصل)',hashtags:'هاشتاجات',payhipLink:'رابط Payhip',
templateNote:'التوليد التلقائي قوالب من اسم الملف والتصنيف فقط — لا يفهم محتوى الصورة بصريًا. راجع وعدّل قبل النشر.',
generateMeta:'✨ توليد عنوان/وصف/كلمات',save:'حفظ',downloadPreview:'تنزيل المعاينة',downloadOriginal:'تنزيل الأصل',delete:'حذف',close:'إغلاق',cancel:'إلغاء',
payhipHint:'إضافة روابط Payhip يدويًا وربطها بالصور. اللوحة تتحقق من صيغة الرابط فقط (payhip.com) ولا تدّعي فحصًا حيًا ولا تنشئ منتجات على Payhip.',
productName:'اسم المنتج',priceNote:'السعر (اختياري، للعرض فقط)',buy:'🛒 شراء',edit:'تعديل',
postHint:'يُجهَّز نص مختلف لكل منصة. انسخه أو شاركه من هاتفك، أو افتح رابط المشاركة الرسمي حيث يوجد. لا نشر تلقائي.',
chooseImage:'اختر صورة',platform:'المنصة',generatePostText:'✨ توليد النص',postText:'نص المنشور',copyText:'نسخ النص',sharePhone:'مشاركة من الهاتف',openShareLink:'فتح رابط المشاركة الرسمي',saveDraft:'حفظ كمسودة مجدولة',
scheduleHonest:'الجدولة محلية: لا تنشر تلقائيًا والموقع مغلق (لا خادم، لا مفاتيح). عند فتح اللوحة تظهر المنشورات المستحقة لتراجعها وتشاركها بضغطة.',
dateTime:'التاريخ والوقت',saveSchedule:'حفظ الجدولة',upcomingPosts:'المنشورات القادمة والمستحقة',
log:'سجل العمليات والأخطاء',exportLog:'تصدير السجل',clearLog:'مسح السجل',
settings:'الإعدادات',storeName:'اسم المتجر',storeLink:'رابط متجر Payhip',watermarkOn:'علامة مائية على نسخة المعاينة',watermarkText:'نص العلامة المائية',
pinTitle:'قفل PIN اختياري',pinHint:'يُخزن كـبصمة SHA-256 فقط، لا كنص. هذا قفل واجهة محلي على الجهاز، وليس حماية خادم — من يملك الجهاز وبيانات المتصفح قد يتجاوزه.',
newPin:'رقم PIN جديد (4 أرقام على الأقل)',setPin:'تفعيل القفل',removePin:'إزالة القفل',
backup:'النسخ الاحتياطي',backupHint:'تصدير JSON يشمل البيانات والمنتجات والمنشورات والإعدادات — لا يشمل ملفات الصور الأصلية (كبيرة). احتفظ بالأصول على هاتفك/نسختك الخاصة.',
exportBackup:'تصدير نسخة JSON',importBackup:'استيراد نسخة JSON',exportPack:'تصدير حزمة نشر JSON',
disabledTitle:'غير مفعّل (بسبب واضح)',autoPublishDisabled:'النشر التلقائي على المنصات — معطّل',autoPublishWhy:'النشر التلقائي الرسمي يتطلب مفاتيح/تفويضات وخوادم مدفوعة أو مقيدة، وهو مرفوض في هذا المشروع. البديل العامل: تجهيز النص + مشاركة بضغطة من الهاتف.',
navHome:'الرئيسية',navImages:'الصور',navProducts:'المنتجات',navPosts:'منشور',navSchedule:'جدولة',navLog:'السجل',navSettings:'إعدادات',
unlock:'فتح',lockMsg:'أدخل رقم PIN لفتح اللوحة',lockHint:'قفل محلي على هذا الجهاز فقط.',wrongPin:'رقم PIN غير صحيح',
saved:'تم الحفظ ✅',deleted:'تم الحذف',copied:'تم النسخ ✅',duplicate:'صورة مكررة — تم تخطيها',uploaded:'تمت إضافة الصورة',badFile:'ملف غير مدعوم أو تالف — تم تخطيه',
badPayhip:'الرابط يجب أن يكون https://payhip.com/…',confirmDelete:'حذف نهائي؟ لا يمكن التراجع.',confirmClearLog:'مسح كل السجل؟',
noImages:'لا توجد صور بعد — ارفع أول صورة من هاتفك.',noProducts:'لا توجد منتجات بعد.',noSchedule:'لا توجد منشورات مجدولة.',noLog:'السجل فارغ.',
dueNow:'مستحق الآن — راجع وشارك',markDone:'تم النشر يدويًا',reschedule:'تعديل الموعد',shareNow:'مشاركة الآن',
chars:'حرف',limit:'الحد',noShareLink:'لا يوجد رابط مشاركة رسمي لهذه المنصة — استخدم النسخ أو مشاركة الهاتف.',
shareUnsupported:'المشاركة من الهاتف غير مدعومة في هذا المتصفح — انسخ النص والصقه في التطبيق.',
dupSchedule:'يوجد منشور مجدول لنفس الصورة والمنصة في نفس الوقت تقريبًا — غيّر الوقت أو المنصة.',
pickImageFirst:'اختر صورة أولًا',pickTime:'اختر التاريخ والوقت',imported:'تم الاستيراد ✅',importBad:'ملف النسخة غير صالح',
pinSet:'تم تفعيل قفل PIN ✅',pinRemoved:'تمت إزالة القفل',pinShort:'PIN قصير جدًا (4 على الأقل)',
storage:'مساحة المتصفح المستخدمة تقريبًا',of:'من',imagesShown:'صورة معروضة',draftSaved:'حُفظت المسودة في الجدولة (عدّل وقتها من تبويب الجدولة)'},
en:{importedItems:'Imported site items',reviewItems:'Review items',
importSiteTitle:'Import current site data',importSiteHint:'Fetches store.json, payhip-links.json, designs.json and design-links.json from the site folder (../data/) without changing any published file or link. If fetch fails (local test), pick the four files manually. Re-importing creates no duplicates.',
importSiteBtn:'⬇️ Import current site data',importSiteFiles:'Pick JSON files manually',restoreSiteBackup:'Restore pre-edit backup',
allSources:'All sources',sourceSite:'Site photos',sourceDesign:'Designs',sourceLocal:'New uploads',
restoreOriginal:'Restore imported original',localEditNote:'Your edit here is local to the dashboard only — it does not change the published site or its links. A backup is saved before the first edit.',
importing:'Importing…',importDone:'Import complete',importFailed:'Import failed — pick the four files manually',
importedNew:'new',updatedN:'updated',skippedN:'skipped (unchanged)',reviewTitle:'Review list (nothing was guessed)',
noReview:'No review items — every link is matched.',restored:'Restored ✅',noBackup:'No backup yet — import first',
confirmRestoreBackup:'Restore all imported data from the pre-edit backup? Local edits to it will be lost.',
confirmDeleteImported:'Delete the local dashboard copy only? The published site is unaffected and you can re-import.',
pageLink:'Photo page',editedBadge:'Edited locally',sub:'Local dashboard on your device — no keys, no auto-publishing',localImages:'Local images',products:'Products',scheduledPosts:'Scheduled posts',dueTasks:'Due tasks',
honestTitle:'⚠️ Honest limits',honestBody:'This dashboard runs locally in your phone browser only (IndexedDB). No server and no API keys, so no auto-publishing while the page is closed and no cloud sync. You publish each post with one share tap.',
quickActions:'Quick actions',uploadImages:'Upload images',addProduct:'Add Payhip product',preparePost:'Prepare a post',schedule:'Schedule',
uploadHint:'Pick one or many images (JPG / PNG / WebP). Originals stay on your device; duplicates are blocked by SHA-256 fingerprint.',
chooseImages:'📷 Choose images from phone',resumeHint:'Saved images persist even if internet drops or you close the page — upload here is local to the device.',
searchPh:'Search by name, title or keywords…',allCats:'All categories',sortNew:'Newest',sortOld:'Oldest',sortName:'By name',loadMore:'Load more',
editImage:'Edit image data',title:'Title',description:'Description',category:'Category',keywords:'Keywords (comma separated)',hashtags:'Hashtags',payhipLink:'Payhip link',
templateNote:'Auto-generation is templates from filename + category only — it does not visually understand the image. Review and edit before publishing.',
generateMeta:'✨ Generate title/description/keywords',save:'Save',downloadPreview:'Download preview',downloadOriginal:'Download original',delete:'Delete',close:'Close',cancel:'Cancel',
payhipHint:'Add Payhip links manually and attach them to images. The dashboard only checks link format (payhip.com); it does not claim a live check and does not create Payhip products.',
productName:'Product name',priceNote:'Price (optional, display only)',buy:'🛒 Buy',edit:'Edit',
postHint:'A different text is prepared per platform. Copy it, share from your phone, or open the official share link where one exists. No auto-publishing.',
chooseImage:'Choose image',platform:'Platform',generatePostText:'✨ Generate text',postText:'Post text',copyText:'Copy text',sharePhone:'Share from phone',openShareLink:'Open official share link',saveDraft:'Save as scheduled draft',
scheduleHonest:'Scheduling is local: it does not auto-publish while the site is closed (no server, no keys). Due posts appear when you open the dashboard, ready to review and share in one tap.',
dateTime:'Date & time',saveSchedule:'Save schedule',upcomingPosts:'Upcoming & due posts',
log:'Operations & errors log',exportLog:'Export log',clearLog:'Clear log',
settings:'Settings',storeName:'Store name',storeLink:'Payhip store link',watermarkOn:'Watermark on preview copy',watermarkText:'Watermark text',
pinTitle:'Optional PIN lock',pinHint:'Stored only as a SHA-256 fingerprint, never as text. This is a local UI lock on the device, not server protection.',
newPin:'New PIN (at least 4 digits)',setPin:'Enable lock',removePin:'Remove lock',
backup:'Backup',backupHint:'JSON export includes data, products, posts and settings — not the original image files (too large). Keep originals on your phone / your own backup.',
exportBackup:'Export JSON backup',importBackup:'Import JSON backup',exportPack:'Export publishing pack JSON',
disabledTitle:'Disabled (with reason)',autoPublishDisabled:'Auto-publishing to platforms — disabled',autoPublishWhy:'Official auto-publishing needs keys/authorizations and restricted or paid servers, which this project forbids. Working alternative: prepared text + one-tap phone sharing.',
navHome:'Home',navImages:'Images',navProducts:'Products',navPosts:'Post',navSchedule:'Schedule',navLog:'Log',navSettings:'Settings',
unlock:'Unlock',lockMsg:'Enter PIN to open the dashboard',lockHint:'Local lock on this device only.',wrongPin:'Wrong PIN',
saved:'Saved ✅',deleted:'Deleted',copied:'Copied ✅',duplicate:'Duplicate image — skipped',uploaded:'Image added',badFile:'Unsupported or corrupt file — skipped',
badPayhip:'Link must be https://payhip.com/…',confirmDelete:'Delete permanently? This cannot be undone.',confirmClearLog:'Clear the whole log?',
noImages:'No images yet — upload your first from your phone.',noProducts:'No products yet.',noSchedule:'No scheduled posts.',noLog:'Log is empty.',
dueNow:'Due now — review & share',markDone:'Published manually',reschedule:'Edit time',shareNow:'Share now',
chars:'chars',limit:'limit',noShareLink:'No official share link for this platform — use copy or phone sharing.',
shareUnsupported:'Phone sharing is not supported in this browser — copy the text and paste it in the app.',
dupSchedule:'A post for the same image + platform is already scheduled at about this time — change time or platform.',
pickImageFirst:'Choose an image first',pickTime:'Choose date & time',imported:'Imported ✅',importBad:'Invalid backup file',
pinSet:'PIN lock enabled ✅',pinRemoved:'Lock removed',pinShort:'PIN too short (min 4)',
storage:'Approx. browser storage used',of:'of',imagesShown:'images shown',draftSaved:'Draft saved in Schedule (edit its time in the Schedule tab)'}
};

/* ---------- IndexedDB ---------- */
const DB_NAME='youssef-studio-dashboard', DB_VER=4;
let db=null, lang='ar', settings={storeName:'Youssef Edwar Studio',storeLink:'https://payhip.com/Yousse',watermark:true,watermarkText:'Youssef Edwar',pinHash:''};
let images=[], products=[], posts=[], logs=[], editingImageId=null, editingProductId=null, editingPostId=null, shownCount=60;
let reviewItems=[], siteCategories=[];
const $=id=>document.getElementById(id);
const t=k=>(I18N[lang]&&I18N[lang][k])||I18N.ar[k]||k;
function openDB(){return new Promise((res,rej)=>{
  const r=indexedDB.open(DB_NAME,DB_VER);
  r.onupgradeneeded=e=>{const d=e.target.result;
    ['images','products','posts','logs','campaigns','sales','expenses','bundles','autoqueue'].forEach(n=>{
      if(!d.objectStoreNames.contains(n))d.createObjectStore(n,{keyPath:'id'});});
    if(!d.objectStoreNames.contains('settings'))d.createObjectStore('settings',{keyPath:'key'});};
  r.onsuccess=e=>{db=e.target.result;res(db);};
  r.onerror=e=>rej(e.target.error);});}
function tx(store,mode,fn){return new Promise((res,rej)=>{
  const tr=db.transaction(store,mode), st=tr.objectStore(store), out=fn(st);
  tr.oncomplete=()=>res(out&&out._v); tr.onerror=e=>rej(e.target.error);});}
function getAll(store){return new Promise((res,rej)=>{
  const r=db.transaction(store,'readonly').objectStore(store).getAll();
  r.onsuccess=()=>res(r.result||[]); r.onerror=e=>rej(e.target.error);});}
const put=(store,val)=>tx(store,'readwrite',st=>st.put(val));
const del=(store,id)=>tx(store,'readwrite',st=>st.delete(id));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
async function sha256Hex(buf){
  const h=await crypto.subtle.digest('SHA-256',buf);
  return Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,'0')).join('');}
async function logEvent(type,msg){
  const entry={id:uid(),at:new Date().toISOString(),type,msg};
  logs.unshift(entry); logs=logs.slice(0,500);
  try{await put('logs',entry);}catch(e){}
  renderLog();}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.remove('hidden');
  clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.add('hidden'),3200);}

/* ---------- Image processing (canvas, local) ---------- */
function loadBitmap(file){return createImageBitmap(file).catch(()=>new Promise((res,rej)=>{
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{URL.revokeObjectURL(url);res(img);};
  img.onerror=e=>{URL.revokeObjectURL(url);rej(e);}; img.src=url;}));}
function scaledDataURL(bmp,maxSide,quality,watermark){
  const w=bmp.width,h=bmp.height,s=Math.min(1,maxSide/Math.max(w,h));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));
  const ctx=c.getContext('2d');ctx.drawImage(bmp,0,0,c.width,c.height);
  if(watermark){
    ctx.save();ctx.globalAlpha=.55;ctx.fillStyle='#fff';
    ctx.font='bold '+Math.max(16,Math.round(c.width/22))+'px sans-serif';
    ctx.textAlign='center';ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=6;
    ctx.fillText(settings.watermarkText||'Youssef Edwar',c.width/2,c.height-24);ctx.restore();}
  return c.toDataURL('image/jpeg',quality);}
async function handleFiles(fileList){
  const files=Array.from(fileList||[]); if(!files.length)return;
  const wrap=$('uploadProgress'),bar=$('uploadBar'),label=$('uploadLabel');
  wrap.classList.remove('hidden');
  let added=0,dup=0,bad=0;
  const known=new Set(images.map(i=>i.hash));
  for(let idx=0;idx<files.length;idx++){
    const f=files[idx];
    bar.value=Math.round(idx/files.length*100);
    label.textContent=(idx+1)+' / '+files.length+' — '+f.name;
    try{
      if(!/^image\/(jpeg|png|webp)$/.test(f.type)&&!/\.(jpe?g|png|webp)$/i.test(f.name))throw new Error('type');
      const buf=await f.arrayBuffer(), hash=await sha256Hex(buf);
      if(known.has(hash)){dup++;await logEvent('duplicate',f.name);continue;}
      const bmp=await loadBitmap(f);
      const meta=generateMeta(f.name,'',lang,settings.storeName);
      const rec={id:uid(),hash,name:f.name,type:f.type||'image/jpeg',size:f.size,
        width:bmp.width,height:bmp.height,createdAt:new Date().toISOString(),
        original:new Blob([buf],{type:f.type||'image/jpeg'}),
        thumb:scaledDataURL(bmp,360,.8,false),
        preview:scaledDataURL(bmp,1280,.85,settings.watermark),
        title:meta.title,description:meta.description,category:'',keywords:meta.keywords,
        hashtags:meta.hashtags,payhip:''};
      await put('images',rec); images.unshift(rec); known.add(hash); added++;
      await logEvent('upload',f.name);
    }catch(e){bad++;await logEvent('error','upload '+f.name+': '+(e.message||e));}
  }
  bar.value=100;label.textContent='✓';
  setTimeout(()=>wrap.classList.add('hidden'),1200);
  toast(t('uploaded')+': '+added+(dup?' • '+t('duplicate')+': '+dup:'')+(bad?' • '+t('badFile')+': '+bad:''));
  refreshAll();}

/* ---------- Rendering ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function applyLang(){
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  $('appSub').textContent=t('sub'); $('langBtn').textContent=lang==='ar'?'English':'عربي';
  document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n);});
  $('searchInput').placeholder=t('searchPh');
  $('lockMsg').textContent=t('lockMsg');$('unlockBtn').textContent=t('unlock');$('lockHint').textContent=t('lockHint');
  fillPlatformSelects(); refreshAll(); if(typeof applyP3Lang==='function')applyP3Lang(); if(typeof applyP4Lang==='function')applyP4Lang();}
function fillPlatformSelects(){
  const opts=Object.keys(PLATFORMS).map(k=>'<option value="'+k+'">'+PLATFORMS[k].name+'</option>').join('');
  const a=$('postPlatform').value,b=$('schPlatform').value;
  $('postPlatform').innerHTML=opts;$('schPlatform').innerHTML=opts;
  if(a)$('postPlatform').value=a; if(b)$('schPlatform').value=b;}
function imageOptions(sel){
  const cur=sel.value;
  sel.innerHTML=images.map(i=>'<option value="'+i.id+'">'+esc(i.title||i.name)+'</option>').join('');
  if(cur&&images.some(i=>i.id===cur))sel.value=cur;}
function refreshAll(){
  const now=new Date(), due=duePosts(posts,now);
  $('statImages').textContent=images.filter(i=>!i.source||i.source==='local').length;
  $('statImported').textContent=images.filter(i=>i.source==='site'||i.source==='design').length;
  $('statReview').textContent=reviewItems.length;
  $('statProducts').textContent=products.length;
  $('statScheduled').textContent=posts.filter(p=>p.status==='scheduled').length;
  $('statDue').textContent=due.length;
  const banner=$('dueBanner');
  if(due.length){banner.textContent='⏰ '+due.length+' — '+t('dueNow');banner.classList.remove('hidden');}
  else banner.classList.add('hidden');
  renderCategories(); renderImages(); renderProducts(); renderSchedule(); renderLog();
  imageOptions($('postImageSelect')); imageOptions($('schImageSelect'));
  if(typeof itemOptions==='function'&&$('stockItemSelect')){itemOptions($('stockItemSelect'));itemOptions($('factoryItemSelect'));itemOptions($('saleProduct'));}
  updateCharCount(); updateStorageInfo();}
function renderCategories(){
  const cats=[...new Set(images.map(i=>i.category).filter(Boolean))].sort();
  const cur=$('categoryFilter').value;
  $('categoryFilter').innerHTML='<option value="">'+esc(t('allCats'))+'</option>'+
    cats.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('');
  if(cats.includes(cur))$('categoryFilter').value=cur;
  $('catList').innerHTML=cats.map(c=>'<option value="'+esc(c)+'">').join('');}
function filteredImages(){
  const q=($('searchInput').value||'').trim().toLowerCase(), cat=$('categoryFilter').value;
  const src=$('sourceFilter')?$('sourceFilter').value:'';
  let list=images.filter(i=>(!src||(i.source||'local')===src)&&(!cat||i.category===cat)&&
    (!q||((i.title||'')+' '+(i.name||'')+' '+(i.keywords||'')+' '+(i.category||'')).toLowerCase().includes(q)));
  const sort=$('sortSelect').value;
  list.sort((a,b)=>sort==='name'?(a.title||a.name).localeCompare(b.title||b.name):
    sort==='old'?new Date(a.createdAt)-new Date(b.createdAt):new Date(b.createdAt)-new Date(a.createdAt));
  return list;}
function renderImages(){
  const list=filteredImages(), grid=$('imagesGrid');
  $('imagesCount').textContent=Math.min(shownCount,list.length)+' / '+list.length+' '+t('imagesShown');
  if(!list.length){grid.innerHTML='<p class="hint">'+esc(t('noImages'))+'</p>';$('loadMoreBtn').classList.add('hidden');return;}
  grid.innerHTML=list.slice(0,shownCount).map(i=>
    '<div class="tile"><img loading="lazy" src="'+i.thumb+'" alt="">'+
    '<div class="meta"><b>'+esc(i.title||i.name)+'</b><span>'+esc(i.category||'—')+' • '+i.width+'×'+i.height+(i.editedLocally?' • ✏️ '+esc(t('editedBadge')):'')+'</span></div>'+
    '<div class="actions"><button class="btn" data-edit="'+i.id+'">'+esc(t('edit'))+'</button>'+
    (i.payhip&&isPayhipLink(i.payhip)?'<a class="btn primary" target="_blank" rel="noopener" href="'+esc(i.payhip)+'">'+esc(t('buy'))+'</a>':'')+(i.pageUrl?'<a class="btn" target="_blank" rel="noopener" href="'+esc(i.pageUrl)+'">'+esc(t('pageLink'))+'</a>':'')+
    '</div></div>').join('');
  grid.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEdit(b.dataset.edit));
  $('loadMoreBtn').classList.toggle('hidden',list.length<=shownCount);}
function renderProducts(){
  const el=$('productsList');
  if(!products.length){el.innerHTML='<p class="hint">'+esc(t('noProducts'))+'</p>';return;}
  el.innerHTML=products.map(p=>'<div class="item"><b>'+esc(p.name)+(p.price?' — '+esc(p.price):'')+'</b>'+
    '<div class="small">'+esc(p.link)+'</div><div class="row wrap">'+
    '<a class="btn primary" target="_blank" rel="noopener" href="'+esc(p.link)+'">'+esc(t('buy'))+'</a>'+
    '<button class="btn" data-pedit="'+p.id+'">'+esc(t('edit'))+'</button>'+
    '<button class="btn danger" data-pdel="'+p.id+'">'+esc(t('delete'))+'</button></div></div>').join('');
  el.querySelectorAll('[data-pedit]').forEach(b=>b.onclick=()=>{
    const p=products.find(x=>x.id===b.dataset.pedit);if(!p)return;
    editingProductId=p.id;$('pName').value=p.name;$('pLink').value=p.link;$('pPrice').value=p.price||'';
    $('cancelProductBtn').classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});});
  el.querySelectorAll('[data-pdel]').forEach(b=>b.onclick=async()=>{
    if(!confirm(t('confirmDelete')))return;
    await del('products',b.dataset.pdel);products=products.filter(x=>x.id!==b.dataset.pdel);
    await logEvent('delete','product');toast(t('deleted'));refreshAll();});}
function renderSchedule(){
  const el=$('scheduleList'), now=new Date();
  const list=[...posts].sort((a,b)=>new Date(a.when)-new Date(b.when));
  if(!list.length){el.innerHTML='<p class="hint">'+esc(t('noSchedule'))+'</p>';return;}
  el.innerHTML=list.map(p=>{
    const img=images.find(i=>i.id===p.imageId), isDue=p.status==='scheduled'&&new Date(p.when)<=now;
    const url=shareUrl(p.platform,p.text,img?img.payhip:settings.storeLink);
    return '<div class="item'+(isDue?' due':'')+'"><b>'+esc(PLATFORMS[p.platform]?PLATFORMS[p.platform].name:p.platform)+
      ' — '+esc(img?(img.title||img.name):'—')+'</b>'+
      '<div class="small">'+esc(new Date(p.when).toLocaleString(lang==='ar'?'ar-EG':'en-GB'))+' • '+esc(p.status)+
      (isDue?' • ⏰ '+esc(t('dueNow')):'')+'<br>'+esc((p.text||'').slice(0,160))+'</div>'+
      '<div class="row wrap">'+
      (url?'<a class="btn primary" target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(t('shareNow'))+'</a>':'')+
      '<button class="btn" data-scopy="'+p.id+'">'+esc(t('copyText'))+'</button>'+
      '<button class="btn" data-sedit="'+p.id+'">'+esc(t('reschedule'))+'</button>'+
      (p.status==='scheduled'?'<button class="btn" data-sdone="'+p.id+'">'+esc(t('markDone'))+'</button>':'')+
      '<button class="btn danger" data-sdel="'+p.id+'">'+esc(t('delete'))+'</button></div></div>';}).join('');
  const byId=id=>posts.find(x=>x.id===id);
  el.querySelectorAll('[data-scopy]').forEach(b=>b.onclick=()=>copyText(byId(b.dataset.scopy).text));
  el.querySelectorAll('[data-sdone]').forEach(b=>b.onclick=async()=>{
    const p=byId(b.dataset.sdone);p.status='done';p.doneAt=new Date().toISOString();
    await put('posts',p);await logEvent('post-done',p.platform);refreshAll();});
  el.querySelectorAll('[data-sdel]').forEach(b=>b.onclick=async()=>{
    if(!confirm(t('confirmDelete')))return;
    await del('posts',b.dataset.sdel);posts=posts.filter(x=>x.id!==b.dataset.sdel);
    await logEvent('delete','scheduled post');toast(t('deleted'));refreshAll();});
  el.querySelectorAll('[data-sedit]').forEach(b=>b.onclick=()=>{
    const p=byId(b.dataset.sedit);if(!p)return;editingPostId=p.id;
    $('schImageSelect').value=p.imageId;$('schPlatform').value=p.platform;
    $('schText').value=p.text;
    const d=new Date(p.when);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());
    $('schWhen').value=d.toISOString().slice(0,16);
    $('cancelScheduleBtn').classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});});}
function renderLog(){
  const el=$('logList'); if(!el)return;
  el.innerHTML=logs.length?logs.slice(0,200).map(l=>'<div class="item"><b>'+esc(l.type)+'</b> '+
    '<span class="small">'+esc(new Date(l.at).toLocaleString(lang==='ar'?'ar-EG':'en-GB'))+'</span>'+
    '<div class="small">'+esc(l.msg)+'</div></div>').join('')
    :'<p class="hint">'+esc(t('noLog'))+'</p>';}
async function updateStorageInfo(){
  const el=$('storageInfo'); if(!el||!navigator.storage||!navigator.storage.estimate)return;
  try{const e=await navigator.storage.estimate();
    el.textContent=t('storage')+': '+Math.round((e.usage||0)/1048576)+' MB '+t('of')+' '+Math.round((e.quota||0)/1048576)+' MB';
  }catch(err){}}

/* ---------- Edit image ---------- */
function openEdit(id){
  const i=images.find(x=>x.id===id); if(!i)return; editingImageId=id;
  $('editPreview').src=i.preview;$('fTitle').value=i.title||'';$('fDesc').value=i.description||'';
  $('fCategory').value=i.category||'';$('fKeywords').value=i.keywords||'';
  $('fHashtags').value=i.hashtags||'';$('fPayhip').value=i.payhip||'';
  $('restoreOriginalBtn').classList.toggle('hidden',!i.originalSite);
  $('localEditNote').classList.toggle('hidden',!i.originalSite);
  $('downloadOriginalBtn').classList.toggle('hidden',!i.original);
  $('editCard').classList.remove('hidden');
  $('editCard').scrollIntoView({behavior:'smooth'});}
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();}
async function copyText(text){
  try{await navigator.clipboard.writeText(text);toast(t('copied'));}
  catch(e){const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);
    ta.select();document.execCommand('copy');ta.remove();toast(t('copied'));}}
function updateCharCount(){
  const platform=$('postPlatform').value, limit=(PLATFORMS[platform]||{}).limit||0;
  $('charCount').textContent=$('postText').value.length+' / '+limit+' '+t('chars');
  const img=images.find(i=>i.id===$('postImageSelect').value);
  const url=shareUrl(platform,$('postText').value,img?img.payhip:settings.storeLink);
  const btn=$('shareLinkBtn');
  if(url){btn.href=url;btn.classList.remove('hidden');$('shareNote').textContent='';}
  else{btn.classList.add('hidden');$('shareNote').textContent=t('noShareLink');}}
function exportJSON(obj,name){
  const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'});
  download(URL.createObjectURL(blob),name);}

/* ---------- Wire up ---------- */
function showView(name){
  document.querySelectorAll('.view').forEach(v=>v.classList.add('hidden'));
  $('view-'+name).classList.remove('hidden');
  document.querySelectorAll('.bottomnav button').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
  window.scrollTo({top:0});}
async function saveSettings(){
  await put('settings',{key:'main',value:settings});
  await put('settings',{key:'lang',value:lang});}

/* ---------- Phase 2: site import wiring ---------- */
async function ensureSiteBackup(){
  const all=await getAll('settings');
  if(all.some(s=>s.key==='siteBackup'))return;
  const snapshot=images.filter(i=>i.originalSite).map(i=>JSON.parse(JSON.stringify(i.originalSite)));
  await put('settings',{key:'siteBackup',value:{at:new Date().toISOString(),records:snapshot}});
  await logEvent('site-backup',snapshot.length+' records');}
function renderReview(){
  const el=$('reviewList'); if(!el)return;
  el.innerHTML='<h3>'+esc(t('reviewTitle'))+' ('+reviewItems.length+')</h3>'+
    (reviewItems.length?reviewItems.slice(0,200).map(r=>'<div class="item"><b>'+esc(r.kind)+'</b> '+
      '<span class="small">'+esc(r.ref)+' — '+esc(r.detail)+'</span></div>').join('')
      :'<p class="hint">'+esc(t('noReview'))+'</p>');}
async function applySiteImport(store,payLinks,designsData,designLinks,origin){
  const built=buildSiteImport(store,payLinks,designsData,designLinks);
  const merged=mergeSiteImport(images,built.records);
  // persist only imported/changed records in batches to avoid freezing the phone
  const changed=merged.records.filter(r=>(r.source==='site'||r.source==='design'));
  for(let k=0;k<changed.length;k+=200){
    await Promise.all(changed.slice(k,k+200).map(r=>put('images',r)));
    $('importStatus').textContent=t('importing')+' '+Math.min(k+200,changed.length)+' / '+changed.length;
    await new Promise(r=>setTimeout(r,0));}
  images=merged.records;
  reviewItems=built.review; siteCategories=built.categories;
  await put('settings',{key:'review',value:reviewItems});
  await put('settings',{key:'siteCategories',value:siteCategories});
  await ensureSiteBackup();
  const s=built.stats;
  const msg=t('importDone')+' ('+origin+'): '+s.photos+' photos, '+s.photoLinks+' Payhip links, '+
    s.designs+' designs, '+s.designLinks+' design links, '+s.categories+' categories • '+
    t('importedNew')+' '+merged.imported+' • '+t('updatedN')+' '+merged.updated+' • '+
    t('skippedN')+' '+merged.skipped+' • '+t('reviewItems')+' '+s.review;
  $('importStatus').textContent=msg;
  await logEvent('site-import',msg); toast(t('importDone'));
  renderReview(); refreshAll();}
async function importSiteFromFetch(){
  $('importStatus').textContent=t('importing');
  const names=['store.json','payhip-links.json','designs.json','design-links.json'];
  const data=[];
  for(const n of names){
    const r=await fetch('../data/'+n);
    if(!r.ok)throw new Error(n+' HTTP '+r.status);
    data.push(await r.json());}
  await applySiteImport(data[0],data[1],data[2],data[3],'../data/');}
async function importSiteFromFiles(fileList){
  const files=Array.from(fileList||[]); if(!files.length)return;
  $('importStatus').textContent=t('importing');
  const byName={};
  for(const f of files)byName[f.name.toLowerCase()]=JSON.parse(await f.text());
  const store=byName['store.json'],pay=byName['payhip-links.json'],
        des=byName['designs.json'],dl=byName['design-links.json'];
  if(!store||!pay)throw new Error('store.json + payhip-links.json required');
  await applySiteImport(store,pay,des||{designs:[]},dl||{},'files');}

async function init(){
  await openDB();
  const saved=await getAll('settings');
  saved.forEach(s=>{if(s.key==='main')settings=Object.assign(settings,s.value);if(s.key==='lang')lang=s.value||'ar';if(s.key==='review')reviewItems=s.value||[];if(s.key==='siteCategories')siteCategories=s.value||[];});
  images=(await getAll('images')).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  products=await getAll('products'); posts=await getAll('posts');
  logs=(await getAll('logs')).sort((a,b)=>new Date(b.at)-new Date(a.at));
  $('sStoreName').value=settings.storeName;$('sStoreLink').value=settings.storeLink;
  $('sWatermark').checked=!!settings.watermark;$('sWatermarkText').value=settings.watermarkText;
  applyLang();
  await initPhase3(); await initPhase3Additions(); await initPhase4();
  if(settings.pinHash)$('lockScreen').classList.remove('hidden');
  await logEvent('open','dashboard opened'); refreshAll();

  document.querySelectorAll('.bottomnav button').forEach(b=>b.onclick=()=>showView(b.dataset.view));
  document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>showView(b.dataset.goto));
  $('langBtn').onclick=async()=>{lang=lang==='ar'?'en':'ar';await saveSettings();applyLang();};
  $('unlockBtn').onclick=async()=>{
    const h=await sha256Hex(new TextEncoder().encode($('pinInput').value));
    if(h===settings.pinHash){$('lockScreen').classList.add('hidden');$('pinInput').value='';}
    else toast(t('wrongPin'));};
  $('fileInput').onchange=e=>{handleFiles(e.target.files);e.target.value='';};
  renderReview();
  $('importSiteBtn').onclick=()=>importSiteFromFetch().catch(async e=>{
    $('importStatus').textContent=t('importFailed')+' ('+(e.message||e)+')';
    await logEvent('error','site-import fetch: '+(e.message||e));});
  $('siteFilesInput').onchange=e=>{importSiteFromFiles(e.target.files).catch(async err=>{
    $('importStatus').textContent=t('importFailed')+' ('+(err.message||err)+')';
    await logEvent('error','site-import files: '+(err.message||err));});e.target.value='';};
  $('restoreSiteBackupBtn').onclick=async()=>{
    const all=await getAll('settings');
    const bak=all.find(s=>s.key==='siteBackup');
    if(!bak||!bak.value||!bak.value.records.length){toast(t('noBackup'));return;}
    if(!confirm(t('confirmRestoreBackup')))return;
    const merged=mergeSiteImport(images.filter(i=>!(i.source==='site'||i.source==='design')),
      bak.value.records.map(r=>Object.assign({},r,{editedLocally:false})));
    for(let k=0;k<bak.value.records.length;k+=200)
      await Promise.all(merged.records.filter(r=>r.originalSite).slice(k,k+200).map(r=>put('images',r)));
    images=merged.records;
    await logEvent('site-restore',bak.value.records.length+' records');
    toast(t('restored'));refreshAll();};
  $('restoreOriginalBtn').onclick=async()=>{
    const i=images.find(x=>x.id===editingImageId);if(!i||!i.originalSite)return;
    for(const f of EDITABLE_FIELDS)i[f]=i.originalSite[f];
    i.editedLocally=false;await put('images',i);
    await logEvent('site-restore-one',i.id);toast(t('restored'));openEdit(i.id);refreshAll();};
  $('sourceFilter').addEventListener('input',()=>{shownCount=60;renderImages();});
  ['searchInput','categoryFilter','sortSelect'].forEach(id=>$(id).addEventListener('input',()=>{shownCount=60;renderImages();}));
  $('loadMoreBtn').onclick=()=>{shownCount+=60;renderImages();};
  $('genMetaBtn').onclick=()=>{
    const i=images.find(x=>x.id===editingImageId);if(!i)return;
    const m=generateMeta(i.name,$('fCategory').value,lang,settings.storeName);
    $('fTitle').value=m.title;$('fDesc').value=m.description;$('fKeywords').value=m.keywords;$('fHashtags').value=m.hashtags;};
  $('saveImageBtn').onclick=async()=>{
    const i=images.find(x=>x.id===editingImageId);if(!i)return;
    const link=$('fPayhip').value.trim();
    if(link&&!isPayhipLink(link)){toast(t('badPayhip'));return;}
    if(i.originalSite&&!i.editedLocally)await ensureSiteBackup();
    Object.assign(i,{title:$('fTitle').value,description:$('fDesc').value,category:$('fCategory').value.trim(),
      keywords:$('fKeywords').value,hashtags:$('fHashtags').value,payhip:link});
    if(i.originalSite)i.editedLocally=EDITABLE_FIELDS.some(f=>String(i[f]||'')!==String(i.originalSite[f]||''));
    await put('images',i);await logEvent('edit-image',i.name);toast(t('saved'));refreshAll();};
  $('downloadPreviewBtn').onclick=()=>{const i=images.find(x=>x.id===editingImageId);
    if(i)download(i.preview,'preview-'+i.name.replace(/\.[^.]+$/,'')+'.jpg');};
  $('downloadOriginalBtn').onclick=()=>{const i=images.find(x=>x.id===editingImageId);
    if(i)download(URL.createObjectURL(i.original),i.name);};
  $('deleteImageBtn').onclick=async()=>{
    const _di=images.find(x=>x.id===editingImageId);if(!editingImageId||!confirm(_di&&_di.originalSite?t('confirmDeleteImported'):t('confirmDelete')))return;
    await del('images',editingImageId);images=images.filter(x=>x.id!==editingImageId);
    editingImageId=null;$('editCard').classList.add('hidden');
    await logEvent('delete','image');toast(t('deleted'));refreshAll();};
  $('closeEditBtn').onclick=()=>$('editCard').classList.add('hidden');

  $('saveProductBtn').onclick=async()=>{
    const name=$('pName').value.trim(),link=$('pLink').value.trim();
    if(!name||!isPayhipLink(link)){toast(t('badPayhip'));return;}
    const rec={id:editingProductId||uid(),name,link,price:$('pPrice').value.trim()};
    await put('products',rec);
    if(editingProductId)products=products.map(p=>p.id===rec.id?rec:p);else products.unshift(rec);
    editingProductId=null;$('pName').value=$('pLink').value=$('pPrice').value='';
    $('cancelProductBtn').classList.add('hidden');
    await logEvent('product',name);toast(t('saved'));refreshAll();};
  $('cancelProductBtn').onclick=()=>{editingProductId=null;
    $('pName').value=$('pLink').value=$('pPrice').value='';$('cancelProductBtn').classList.add('hidden');};

  $('genPostBtn').onclick=()=>{
    const img=images.find(i=>i.id===$('postImageSelect').value);
    if(!img){toast(t('pickImageFirst'));return;}
    $('postText').value=postText($('postPlatform').value,img,lang,settings.storeLink);updateCharCount();};
  $('postText').addEventListener('input',updateCharCount);
  $('postPlatform').addEventListener('change',updateCharCount);
  $('postImageSelect').addEventListener('change',updateCharCount);
  $('copyPostBtn').onclick=()=>copyText($('postText').value);
  $('sharePostBtn').onclick=async()=>{
    const img=images.find(i=>i.id===$('postImageSelect').value);
    const data={title:img?(img.title||img.name):settings.storeName,text:$('postText').value,
      url:img&&img.payhip?img.payhip:settings.storeLink};
    try{
      if(img&&img.original&&navigator.canShare){
        const file=new File([img.original],img.name,{type:img.type});
        if(navigator.canShare({files:[file]})){await navigator.share({files:[file],text:data.text,title:data.title});
          await logEvent('share','file '+img.name);return;}}
      if(navigator.share){await navigator.share(data);await logEvent('share','text');}
      else toast(t('shareUnsupported'));
    }catch(e){if(e.name!=='AbortError')toast(t('shareUnsupported'));}};
  $('saveDraftBtn').onclick=async()=>{
    const img=images.find(i=>i.id===$('postImageSelect').value);
    if(!img){toast(t('pickImageFirst'));return;}
    const when=new Date(Date.now()+3600000).toISOString();
    const rec={id:uid(),imageId:img.id,platform:$('postPlatform').value,text:$('postText').value,when,status:'scheduled'};
    await put('posts',rec);posts.push(rec);await logEvent('draft',rec.platform);
    toast(t('draftSaved'));refreshAll();};

  $('genSchTextBtn').onclick=()=>{
    const img=images.find(i=>i.id===$('schImageSelect').value);
    if(!img){toast(t('pickImageFirst'));return;}
    $('schText').value=postText($('schPlatform').value,img,lang,settings.storeLink);};
  $('saveScheduleBtn').onclick=async()=>{
    const imgId=$('schImageSelect').value,platform=$('schPlatform').value,whenVal=$('schWhen').value;
    if(!imgId){toast(t('pickImageFirst'));return;}
    if(!whenVal){toast(t('pickTime'));return;}
    const when=new Date(whenVal).toISOString();
    if(isDuplicateSchedule(posts,imgId,platform,when,editingPostId)){toast(t('dupSchedule'));return;}
    const rec={id:editingPostId||uid(),imageId:imgId,platform,text:$('schText').value,when,status:'scheduled'};
    await put('posts',rec);
    if(editingPostId)posts=posts.map(p=>p.id===rec.id?rec:p);else posts.push(rec);
    editingPostId=null;$('cancelScheduleBtn').classList.add('hidden');
    await logEvent('schedule',platform+' '+when);toast(t('saved'));refreshAll();};
  $('cancelScheduleBtn').onclick=()=>{editingPostId=null;$('cancelScheduleBtn').classList.add('hidden');};

  $('exportLogBtn').onclick=()=>exportJSON({exportedAt:new Date().toISOString(),logs},'studio-log.json');
  $('clearLogBtn').onclick=async()=>{
    if(!confirm(t('confirmClearLog')))return;
    for(const l of logs)await del('logs',l.id);logs=[];renderLog();toast(t('deleted'));};

  $('saveSettingsBtn').onclick=async()=>{
    const link=$('sStoreLink').value.trim();
    if(link&&!isPayhipLink(link)){toast(t('badPayhip'));return;}
    settings.storeName=$('sStoreName').value.trim()||settings.storeName;
    settings.storeLink=link;settings.watermark=$('sWatermark').checked;
    settings.watermarkText=$('sWatermarkText').value.trim()||'Youssef Edwar';
    await saveSettings();await logEvent('settings','saved');toast(t('saved'));refreshAll();};
  $('setPinBtn').onclick=async()=>{
    const pin=$('sPin').value;
    if(pin.length<4){toast(t('pinShort'));return;}
    settings.pinHash=await sha256Hex(new TextEncoder().encode(pin));$('sPin').value='';
    await saveSettings();await logEvent('pin','enabled');toast(t('pinSet'));};
  $('removePinBtn').onclick=async()=>{
    settings.pinHash='';await saveSettings();await logEvent('pin','removed');toast(t('pinRemoved'));};
  $('exportBackupBtn').onclick=()=>{
    exportJSON({app:'youssef-studio-dashboard',version:1,exportedAt:new Date().toISOString(),
      note:'Original image files are NOT included.',
      settings:{storeName:settings.storeName,storeLink:settings.storeLink,watermark:settings.watermark,watermarkText:settings.watermarkText},
      images:images.map(i=>{const{original,thumb,preview,...rest}=i;if(i.source==='site'||i.source==='design'){rest.thumb=thumb;rest.preview=preview;}return rest;}),
      reviewItems,siteCategories,
      products,posts,logs,campaigns,sales,expenses,bundles,taskStates,autoQueue,autoSettings,bizAccounts},'studio-backup.json');
    logEvent('export','backup');};
  $('exportPackBtn').onclick=()=>{
    exportJSON({app:'youssef-studio-publishing-pack',version:1,exportedAt:new Date().toISOString(),
      store:settings.storeLink,
      items:posts.filter(p=>p.status==='scheduled').map(p=>{
        const img=images.find(i=>i.id===p.imageId);
        return {platform:p.platform,when:p.when,text:p.text,
          image:img?{name:img.name,title:img.title,payhip:img.payhip}:null,
          shareUrl:shareUrl(p.platform,p.text,img?img.payhip:settings.storeLink)};})},
      'publishing-pack.json');
    logEvent('export','publishing pack');};
  $('importInput').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    try{
      const data=JSON.parse(await f.text());
      if(data.app!=='youssef-studio-dashboard')throw new Error('bad');
      for(const p of data.products||[]){await put('products',p);}
      for(const im of data.images||[]){if(im.source==='site'||im.source==='design')await put('images',im);}
      if(data.reviewItems){reviewItems=data.reviewItems;await put('settings',{key:'review',value:reviewItems});}
      if(data.siteCategories)siteCategories=data.siteCategories;
      images=(await getAll('images')).sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
      for(const p of data.posts||[]){await put('posts',p);}
      if(data.settings)Object.assign(settings,data.settings);
      products=await getAll('products');posts=await getAll('posts');
      for(const c of data.campaigns||[])await put('campaigns',c);
      for(const x of data.sales||[])await put('sales',x);
      for(const x of data.expenses||[])await put('expenses',x);
      campaigns=await getAll('campaigns');sales=await getAll('sales');expenses=await getAll('expenses');
      for(const bnd of data.bundles||[])await put('bundles',bnd);
      bundles=await getAll('bundles');if(data.taskStates)taskStates=data.taskStates;
      for(const q of data.autoQueue||[])await put('autoqueue',q);
      autoQueue=await getAll('autoqueue');
      if(data.autoSettings){autoSettings=Object.assign(defaultAutoSettings(),data.autoSettings);
        await put('settings',{key:'autoSettings',value:autoSettings});
  await put('settings',{key:'bizAccounts',value:bizAccounts});fillAutoSettingsForm();}
      renderAutoQueue();
      if(typeof renderBundles==='function'){renderBundles();renderTasks();}
      if(typeof renderCampaigns==='function'){renderCampaigns();renderProfit();}
      await saveSettings();await logEvent('import','backup');
      toast(t('imported'));refreshAll();
    }catch(err){await logEvent('error','import: '+err.message);toast(t('importBad'));}};
}
if(typeof document!=='undefined'){
  document.addEventListener('DOMContentLoaded',()=>init().catch(e=>{
    document.body.insertAdjacentHTML('beforeend','<p style="padding:16px">Error: '+esc(e.message||e)+'</p>');}));}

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
