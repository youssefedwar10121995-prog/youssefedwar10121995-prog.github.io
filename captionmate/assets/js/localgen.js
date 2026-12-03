// Template-based content generator. This is NOT AI: it fills hand-written patterns with the user's topic.
// Groups: 0 = curious/marketing/entertaining/creative, 1 = informative, 2 = friendly/simple.
export const TONE_GROUP = { marketing: 0, entertaining: 0, creative: 0, professional: 1, educational: 1, formal: 1, friendly: 2, simple: 2 };

export const PLATFORMS = {
  youtube:   { label: 'YouTube',   titleMax: 100,  descMax: 5000, tags: 3,  tagsAtEnd: true },
  facebook:  { label: 'Facebook',  titleMax: 120,  descMax: 63206, tags: 2 },
  instagram: { label: 'Instagram', titleMax: 125,  descMax: 2200, tags: 8 },
  tiktok:    { label: 'TikTok',    titleMax: 90,   descMax: 2200, tags: 5 },
  x:         { label: 'X',         titleMax: 100,  descMax: 280,  tags: 2, total: 280 },
  pinterest: { label: 'Pinterest', titleMax: 100,  descMax: 500,  tags: 4 },
  linkedin:  { label: 'LinkedIn',  titleMax: 150,  descMax: 3000, tags: 4 },
};

const P = {
  en: {
    stop: 'a an the of to in on for and or with how what why is are be your you my our this that it at by from as',
    mods: ['guide', 'tips', 'tutorial', 'for beginners', 'explained'],
    T: [['{t}: the truth nobody tells you', 'Why everyone is talking about {t}', '{t} like you have never seen it'], ['{t}: a complete guide', 'How to get started with {t}', '{t} explained step by step'], ['Let us talk about {t}', 'My honest take on {t}', '{t}: what I wish I knew sooner']],
    H: ['Want to know the secret behind {t}?', 'Stop scrolling. This is about {t}.', 'Here is the one thing about {t} most people miss.'],
    C: ['Subscribe so you do not miss the next one.', 'Tell me in the comments what you think.', 'Share this with someone who needs it.'],
    D: ['Discover everything about {t} in this video.', 'In this video we cover {t} step by step.', 'Today I want to share {t} with you.'],
    X: ['You will see the main ideas, common mistakes and simple steps you can try today.', 'Watch to the end for a quick summary.', 'Leave your questions below and I will answer them.'],
    forA: 'Made for {a}.',
    Po: ['{t}? Read this before you start.', 'A short guide to {t}: what it is, why it matters and how to begin.', 'I have been thinking about {t} lately and I would love to hear your experience.'],
    AD: ['Ready to try {t}? Start today.', '{t}, made simple. See it for yourself.', 'Meet {t}. Your next step starts here.'],
    PR: ['If you liked this, watch our video about {t}.', 'We made a full video about {t}. Watch it and tell us what you think.', 'Want more on {t}? New content is on the channel.'],
    PD: ['{t}: designed to be simple, useful and ready to use.', 'Meet {t}. Clear benefits, easy to start, built for everyday use.', '{t} gives you what you need without the extras.'],
  },
  ar: {
    stop: 'في من على إلى عن مع هل ما لماذا كيف هذا هذه ذلك و أو أن إن كل بين',
    mods: ['دليل', 'نصائح', 'شرح', 'للمبتدئين', 'خطوة بخطوة'],
    T: [['{t}: الحقيقة التي لا يقولها أحد', 'لماذا يتحدث الجميع عن {t}؟', '{t} كما لم تره من قبل'], ['{t}: دليل كامل', 'كيف تبدأ مع {t}', 'شرح {t} خطوة بخطوة'], ['تعالوا نتكلم عن {t}', 'رأيي الصريح في {t}', '{t}: ما تمنيت أن أعرفه مبكرًا']],
    H: ['هل تريد معرفة السر وراء {t}؟', 'توقف قليلًا. هذا الفيديو عن {t}.', 'هذه هي النقطة التي يتجاهلها معظم الناس في {t}.'],
    C: ['اشترك في القناة حتى لا يفوتك الجديد.', 'اكتب لي رأيك في التعليقات.', 'شارك هذا المحتوى مع من يحتاجه.'],
    D: ['اكتشف كل شيء عن {t} في هذا الفيديو.', 'في هذا الفيديو نشرح {t} خطوة بخطوة.', 'اليوم أريد أن أشاركك حديثي عن {t}.'],
    X: ['ستعرف الأفكار الأساسية والأخطاء الشائعة وخطوات بسيطة تجربها اليوم.', 'شاهد حتى النهاية لتجد ملخصًا سريعًا.', 'اترك أسئلتك في التعليقات وسأجيب عنها.'],
    forA: 'مناسب لـ {a}.',
    Po: ['{t}؟ اقرأ هذا قبل أن تبدأ.', 'دليل مختصر عن {t}: ما هو، ولماذا يهم، وكيف تبدأ.', 'أفكر في {t} هذه الأيام وأحب أن أسمع تجربتك.'],
    AD: ['جاهز لتجربة {t}؟ ابدأ اليوم.', '{t} بشكل أبسط. جرّب بنفسك.', 'تعرّف على {t}. خطوتك التالية تبدأ من هنا.'],
    PR: ['إذا أعجبك هذا فشاهد فيديونا عن {t}.', 'قدمنا فيديو كاملًا عن {t}. شاهده وأخبرنا برأيك.', 'تريد المزيد عن {t}؟ المحتوى الجديد على القناة.'],
    PD: ['{t}: مصمم ليكون بسيطًا ومفيدًا وجاهزًا للاستخدام.', 'تعرّف على {t}. فوائد واضحة وبداية سهلة وللاستخدام اليومي.', '{t} يعطيك ما تحتاجه دون زيادات.'],
  },
  fr: {
    stop: 'le la les un une des de du et ou en au aux pour sur dans avec par comment pourquoi que qui est sont votre vos mon ma mes ce cette',
    mods: ['guide', 'conseils', 'tutoriel', 'pour débutants', 'expliqué'],
    T: [['{t} : la vérité que personne ne dit', 'Pourquoi tout le monde parle de {t}', '{t} comme vous ne l\'avez jamais vu'], ['{t} : le guide complet', 'Comment débuter avec {t}', '{t} expliqué étape par étape'], ['Parlons de {t}', 'Mon avis sincère sur {t}', '{t} : ce que j\'aurais aimé savoir plus tôt']],
    H: ['Vous voulez connaître le secret de {t} ?', 'Arrêtez de défiler. Ça parle de {t}.', 'Voici ce que la plupart des gens oublient sur {t}.'],
    C: ['Abonnez-vous pour ne pas rater la suite.', 'Dites-moi en commentaire ce que vous en pensez.', 'Partagez ceci avec quelqu\'un qui en a besoin.'],
    D: ['Découvrez tout sur {t} dans cette vidéo.', 'Dans cette vidéo, nous voyons {t} étape par étape.', 'Aujourd\'hui, je veux vous parler de {t}.'],
    X: ['Vous verrez les idées principales, les erreurs courantes et des étapes simples à essayer dès aujourd\'hui.', 'Regardez jusqu\'à la fin pour un résumé rapide.', 'Posez vos questions en commentaire, je répondrai.'],
    forA: 'Pensé pour {a}.',
    Po: ['{t} ? Lisez ceci avant de commencer.', 'Un guide court sur {t} : de quoi il s\'agit, pourquoi c\'est utile et comment commencer.', 'Je réfléchis à {t} ces temps-ci et j\'aimerais connaître votre expérience.'],
    AD: ['Prêt à essayer {t} ? Commencez aujourd\'hui.', '{t}, en plus simple. Voyez par vous-même.', 'Découvrez {t}. Votre prochaine étape commence ici.'],
    PR: ['Si ça vous a plu, regardez notre vidéo sur {t}.', 'Nous avons fait une vidéo complète sur {t}. Regardez-la et dites-nous ce que vous en pensez.', 'Envie d\'en savoir plus sur {t} ? Du nouveau contenu est sur la chaîne.'],
    PD: ['{t} : conçu pour être simple, utile et prêt à l\'emploi.', 'Découvrez {t}. Des avantages clairs, facile à prendre en main, pour tous les jours.', '{t} vous donne l\'essentiel, sans superflu.'],
  },
  es: {
    stop: 'el la los las un una unos unas de del y o en con por para sobre como cómo por qué que es son tu tus mi mis este esta',
    mods: ['guía', 'consejos', 'tutorial', 'para principiantes', 'explicado'],
    T: [['{t}: la verdad que nadie te cuenta', 'Por qué todos hablan de {t}', '{t} como nunca lo has visto'], ['{t}: guía completa', 'Cómo empezar con {t}', '{t} explicado paso a paso'], ['Hablemos de {t}', 'Mi opinión sincera sobre {t}', '{t}: lo que ojalá hubiera sabido antes']],
    H: ['¿Quieres saber el secreto de {t}?', 'Deja de hacer scroll. Esto va de {t}.', 'Esto es lo que la mayoría pasa por alto sobre {t}.'],
    C: ['Suscríbete para no perderte el próximo.', 'Cuéntame en los comentarios qué opinas.', 'Comparte esto con alguien que lo necesite.'],
    D: ['Descubre todo sobre {t} en este video.', 'En este video vemos {t} paso a paso.', 'Hoy quiero compartir contigo {t}.'],
    X: ['Verás las ideas principales, los errores comunes y pasos sencillos que puedes probar hoy.', 'Mira hasta el final para un resumen rápido.', 'Deja tus preguntas abajo y te respondo.'],
    forA: 'Pensado para {a}.',
    Po: ['¿{t}? Lee esto antes de empezar.', 'Una guía corta sobre {t}: qué es, por qué importa y cómo empezar.', 'Últimamente pienso en {t} y me encantaría conocer tu experiencia.'],
    AD: ['¿Listo para probar {t}? Empieza hoy.', '{t}, más fácil. Compruébalo tú mismo.', 'Conoce {t}. Tu siguiente paso empieza aquí.'],
    PR: ['Si te gustó, mira nuestro video sobre {t}.', 'Hicimos un video completo sobre {t}. Míralo y cuéntanos qué te parece.', '¿Quieres más sobre {t}? Hay contenido nuevo en el canal.'],
    PD: ['{t}: pensado para ser sencillo, útil y listo para usar.', 'Conoce {t}. Ventajas claras, fácil de empezar, hecho para el día a día.', '{t} te da lo que necesitas sin extras.'],
  },
  de: {
    stop: 'der die das ein eine einen und oder in im mit für auf zu von wie warum was ist sind dein deine mein meine dieser diese',
    mods: ['Anleitung', 'Tipps', 'Tutorial', 'für Anfänger', 'erklärt'],
    T: [['{t}: die Wahrheit, die dir niemand sagt', 'Warum alle über {t} sprechen', '{t} wie du es noch nie gesehen hast'], ['{t}: der komplette Leitfaden', 'So startest du mit {t}', '{t} Schritt für Schritt erklärt'], ['Lass uns über {t} reden', 'Meine ehrliche Meinung zu {t}', '{t}: was ich gern früher gewusst hätte']],
    H: ['Willst du das Geheimnis hinter {t} kennen?', 'Hör auf zu scrollen. Es geht um {t}.', 'Das übersehen die meisten bei {t}.'],
    C: ['Abonniere, damit du das nächste Video nicht verpasst.', 'Schreib mir in den Kommentaren, was du denkst.', 'Teile das mit jemandem, der es braucht.'],
    D: ['Entdecke in diesem Video alles über {t}.', 'In diesem Video gehen wir {t} Schritt für Schritt durch.', 'Heute möchte ich {t} mit dir teilen.'],
    X: ['Du siehst die wichtigsten Ideen, häufige Fehler und einfache Schritte, die du heute ausprobieren kannst.', 'Schau bis zum Ende für eine kurze Zusammenfassung.', 'Stell deine Fragen unten, ich antworte.'],
    forA: 'Gemacht für {a}.',
    Po: ['{t}? Lies das, bevor du anfängst.', 'Ein kurzer Leitfaden zu {t}: was es ist, warum es wichtig ist und wie du beginnst.', 'Ich denke in letzter Zeit viel über {t} nach und würde gern deine Erfahrung hören.'],
    AD: ['Bereit, {t} auszuprobieren? Starte heute.', '{t}, einfach gemacht. Überzeuge dich selbst.', 'Lerne {t} kennen. Dein nächster Schritt beginnt hier.'],
    PR: ['Wenn dir das gefallen hat, schau unser Video zu {t}.', 'Wir haben ein ganzes Video zu {t} gemacht. Sieh es dir an und sag uns deine Meinung.', 'Mehr zu {t}? Neue Inhalte gibt es auf dem Kanal.'],
    PD: ['{t}: einfach, nützlich und sofort einsetzbar.', 'Lerne {t} kennen. Klare Vorteile, leicht zu starten, gemacht für den Alltag.', '{t} gibt dir, was du brauchst, ohne Überflüssiges.'],
  },
  pt: {
    stop: 'o a os as um uma uns umas de do da dos das e ou em com por para sobre como porque que é são seu sua seus suas meu minha este esta',
    mods: ['guia', 'dicas', 'tutorial', 'para iniciantes', 'explicado'],
    T: [['{t}: a verdade que ninguém conta', 'Por que todo mundo fala de {t}', '{t} como você nunca viu'], ['{t}: guia completo', 'Como começar com {t}', '{t} explicado passo a passo'], ['Vamos falar de {t}', 'Minha opinião sincera sobre {t}', '{t}: o que eu queria ter sabido antes']],
    H: ['Quer saber o segredo de {t}?', 'Pare de rolar a tela. Isto é sobre {t}.', 'Eis o que a maioria das pessoas ignora sobre {t}.'],
    C: ['Inscreva-se para não perder o próximo.', 'Conte nos comentários o que você acha.', 'Compartilhe com quem precisa.'],
    D: ['Descubra tudo sobre {t} neste vídeo.', 'Neste vídeo vemos {t} passo a passo.', 'Hoje quero compartilhar {t} com você.'],
    X: ['Você vai ver as ideias principais, os erros comuns e passos simples para testar hoje.', 'Assista até o fim para um resumo rápido.', 'Deixe suas perguntas abaixo que eu respondo.'],
    forA: 'Feito para {a}.',
    Po: ['{t}? Leia isto antes de começar.', 'Um guia curto sobre {t}: o que é, por que importa e como começar.', 'Tenho pensado em {t} e adoraria ouvir a sua experiência.'],
    AD: ['Pronto para experimentar {t}? Comece hoje.', '{t}, mais simples. Veja você mesmo.', 'Conheça {t}. Seu próximo passo começa aqui.'],
    PR: ['Se você gostou, assista ao nosso vídeo sobre {t}.', 'Fizemos um vídeo completo sobre {t}. Assista e diga o que achou.', 'Quer mais sobre {t}? Tem conteúdo novo no canal.'],
    PD: ['{t}: pensado para ser simples, útil e pronto para usar.', 'Conheça {t}. Benefícios claros, fácil de começar, feito para o dia a dia.', '{t} dá o que você precisa sem excessos.'],
  },
  tr: {
    stop: 've veya ile için bir bu şu nasıl neden ne mi mı mu mü senin benim bizim gibi da de',
    mods: ['rehber', 'ipuçları', 'eğitim', 'yeni başlayanlar için', 'anlatım'],
    T: [['{t}: kimsenin söylemediği gerçek', 'Herkes neden {t} hakkında konuşuyor', '{t}, daha önce görmediğin gibi'], ['{t}: eksiksiz rehber', '{t} ile nasıl başlanır', '{t} adım adım anlatım'], ['{t} hakkında konuşalım', '{t} üzerine dürüst görüşüm', '{t}: keşke daha önce bilseydim dediklerim']],
    H: ['{t} konusunun sırrını öğrenmek ister misin?', 'Kaydırmayı bırak. Bu video {t} hakkında.', '{t} konusunda çoğu kişinin gözden kaçırdığı şey bu.'],
    C: ['Sonrakini kaçırmamak için abone ol.', 'Ne düşündüğünü yorumlarda yaz.', 'Bunu ihtiyacı olan biriyle paylaş.'],
    D: ['Bu videoda {t} hakkında her şeyi keşfet.', 'Bu videoda {t} konusunu adım adım ele alıyoruz.', 'Bugün seninle {t} konusunu paylaşmak istiyorum.'],
    X: ['Ana fikirleri, sık yapılan hataları ve bugün deneyebileceğin basit adımları göreceksin.', 'Kısa bir özet için sonuna kadar izle.', 'Sorularını aşağıya yaz, cevaplayayım.'],
    forA: '{a} için hazırlandı.',
    Po: ['{t}? Başlamadan önce bunu oku.', '{t} için kısa rehber: nedir, neden önemlidir, nasıl başlanır.', 'Son zamanlarda {t} üzerine düşünüyorum ve senin deneyimini duymak isterim.'],
    AD: ['{t} denemeye hazır mısın? Bugün başla.', '{t}, daha basit. Kendin gör.', '{t} ile tanış. Bir sonraki adımın burada başlıyor.'],
    PR: ['Beğendiysen {t} hakkındaki videomuza göz at.', '{t} hakkında tam bir video yaptık. İzle ve ne düşündüğünü söyle.', '{t} hakkında daha fazlası mı? Kanalda yeni içerik var.'],
    PD: ['{t}: basit, kullanışlı ve kullanıma hazır olacak şekilde tasarlandı.', '{t} ile tanış. Net faydalar, kolay başlangıç, günlük kullanım için.', '{t}, fazlalık olmadan ihtiyacın olanı verir.'],
  },
  it: {
    stop: 'il lo la i gli le un una uno di del della dei delle e o in con per su come perché che è sono tuo tua tuoi mio mia questo questa',
    mods: ['guida', 'consigli', 'tutorial', 'per principianti', 'spiegato'],
    T: [['{t}: la verità che nessuno ti dice', 'Perché tutti parlano di {t}', '{t} come non l\'hai mai visto'], ['{t}: la guida completa', 'Come iniziare con {t}', '{t} spiegato passo dopo passo'], ['Parliamo di {t}', 'La mia opinione sincera su {t}', '{t}: quello che avrei voluto sapere prima']],
    H: ['Vuoi conoscere il segreto di {t}?', 'Smetti di scorrere. Si parla di {t}.', 'Ecco cosa la maggior parte delle persone ignora su {t}.'],
    C: ['Iscriviti per non perdere il prossimo.', 'Scrivimi nei commenti cosa ne pensi.', 'Condividilo con chi ne ha bisogno.'],
    D: ['Scopri tutto su {t} in questo video.', 'In questo video vediamo {t} passo dopo passo.', 'Oggi voglio condividere con te {t}.'],
    X: ['Vedrai le idee principali, gli errori comuni e semplici passi da provare oggi.', 'Guarda fino alla fine per un riassunto veloce.', 'Lascia le tue domande qui sotto e risponderò.'],
    forA: 'Pensato per {a}.',
    Po: ['{t}? Leggi questo prima di iniziare.', 'Una breve guida su {t}: cos\'è, perché conta e come iniziare.', 'Ultimamente penso a {t} e mi piacerebbe sapere la tua esperienza.'],
    AD: ['Pronto a provare {t}? Inizia oggi.', '{t}, più semplice. Vedi tu stesso.', 'Scopri {t}. Il tuo prossimo passo inizia qui.'],
    PR: ['Se ti è piaciuto, guarda il nostro video su {t}.', 'Abbiamo fatto un video completo su {t}. Guardalo e dicci cosa ne pensi.', 'Vuoi saperne di più su {t}? Nuovi contenuti sul canale.'],
    PD: ['{t}: pensato per essere semplice, utile e pronto all\'uso.', 'Scopri {t}. Vantaggi chiari, facile da iniziare, fatto per ogni giorno.', '{t} ti dà ciò che serve, senza extra.'],
  },
  hi: {
    stop: 'का की के में से पर और या को है हैं एक यह वह कैसे क्यों क्या मेरा मेरी आपका आपकी',
    mods: ['गाइड', 'टिप्स', 'ट्यूटोरियल', 'शुरुआती लोगों के लिए', 'आसान भाषा में'],
    T: [['{t}: वो सच जो कोई नहीं बताता', 'हर कोई {t} के बारे में क्यों बात कर रहा है', '{t}, जैसा आपने पहले कभी नहीं देखा'], ['{t}: पूरी गाइड', '{t} कैसे शुरू करें', '{t} कदम दर कदम समझें'], ['आइए {t} पर बात करें', '{t} पर मेरी सीधी राय', '{t}: काश मुझे यह पहले पता होता']],
    H: ['{t} का राज़ जानना चाहते हैं?', 'स्क्रॉल करना रोकें। यह {t} के बारे में है।', '{t} के बारे में ज़्यादातर लोग यह बात छोड़ देते हैं।'],
    C: ['अगला वीडियो न छूटे इसलिए सब्सक्राइब करें।', 'कमेंट में बताइए आप क्या सोचते हैं।', 'इसे उस इंसान को भेजें जिसे इसकी ज़रूरत है।'],
    D: ['इस वीडियो में {t} के बारे में सब कुछ जानें।', 'इस वीडियो में हम {t} को कदम दर कदम समझते हैं।', 'आज मैं आपके साथ {t} साझा करना चाहता हूं।'],
    X: ['आप मुख्य बातें, आम गलतियां और आज आज़माने लायक आसान कदम देखेंगे।', 'छोटे सारांश के लिए अंत तक देखें।', 'अपने सवाल नीचे लिखें, मैं जवाब दूंगा।'],
    forA: '{a} के लिए बनाया गया।',
    Po: ['{t}? शुरू करने से पहले यह पढ़ें।', '{t} पर छोटी गाइड: यह क्या है, क्यों ज़रूरी है और कैसे शुरू करें।', 'मैं इन दिनों {t} के बारे में सोच रहा हूं, आपका अनुभव जानना चाहूंगा।'],
    AD: ['{t} आज़माने के लिए तैयार हैं? आज ही शुरू करें।', '{t}, और आसान। खुद देखें।', '{t} से मिलिए। आपका अगला कदम यहीं से शुरू होता है।'],
    PR: ['अगर आपको यह पसंद आया तो {t} पर हमारा वीडियो देखें।', 'हमने {t} पर पूरा वीडियो बनाया है। देखें और अपनी राय बताएं।', '{t} पर और जानना है? चैनल पर नया कंटेंट है।'],
    PD: ['{t}: सरल, उपयोगी और इस्तेमाल के लिए तैयार।', '{t} से मिलिए। साफ़ फ़ायदे, आसान शुरुआत, रोज़ के इस्तेमाल के लिए।', '{t} बिना फ़ालतू चीज़ों के वही देता है जो आपको चाहिए।'],
  },
  id: {
    stop: 'dan atau di ke dari untuk dengan yang ini itu cara bagaimana mengapa apa adalah kamu anda saya kita',
    mods: ['panduan', 'tips', 'tutorial', 'untuk pemula', 'penjelasan'],
    T: [['{t}: kebenaran yang tidak diceritakan siapa pun', 'Kenapa semua orang membicarakan {t}', '{t} seperti belum pernah kamu lihat'], ['{t}: panduan lengkap', 'Cara memulai {t}', '{t} dijelaskan langkah demi langkah'], ['Ayo bahas {t}', 'Pendapat jujurku tentang {t}', '{t}: yang kuharap kuketahui lebih awal']],
    H: ['Mau tahu rahasia di balik {t}?', 'Berhenti menggulir. Ini tentang {t}.', 'Inilah hal tentang {t} yang sering terlewat.'],
    C: ['Berlangganan agar tidak ketinggalan video berikutnya.', 'Tulis pendapatmu di kolom komentar.', 'Bagikan ke orang yang membutuhkannya.'],
    D: ['Temukan semua tentang {t} di video ini.', 'Di video ini kita bahas {t} langkah demi langkah.', 'Hari ini aku ingin berbagi tentang {t} denganmu.'],
    X: ['Kamu akan melihat ide utama, kesalahan umum, dan langkah sederhana yang bisa dicoba hari ini.', 'Tonton sampai akhir untuk ringkasan singkat.', 'Tulis pertanyaanmu di bawah, nanti aku jawab.'],
    forA: 'Dibuat untuk {a}.',
    Po: ['{t}? Baca ini sebelum mulai.', 'Panduan singkat tentang {t}: apa itu, kenapa penting, dan cara memulainya.', 'Belakangan aku memikirkan {t} dan ingin mendengar pengalamanmu.'],
    AD: ['Siap mencoba {t}? Mulai hari ini.', '{t}, lebih sederhana. Lihat sendiri.', 'Kenali {t}. Langkah berikutnya dimulai di sini.'],
    PR: ['Kalau kamu suka, tonton video kami tentang {t}.', 'Kami membuat video lengkap tentang {t}. Tonton dan beri tahu pendapatmu.', 'Mau lebih banyak tentang {t}? Konten baru ada di kanal.'],
    PD: ['{t}: dirancang sederhana, berguna, dan siap dipakai.', 'Kenali {t}. Manfaat jelas, mudah dimulai, dibuat untuk sehari-hari.', '{t} memberi yang kamu butuhkan tanpa tambahan yang tidak perlu.'],
  },
};

export const CONTENT_LANGS = Object.keys(P);

const wordRe = /[\p{L}\p{N}]+/gu;
const isLatin = (s) => /[A-Za-z\u00C0-\u024F]/.test(s) && !/[\u0600-\u06FF\u0900-\u097F]/.test(s);

export function topicWords(topic, lang) {
  const stop = new Set((P[lang]?.stop || '').split(/\s+/));
  const all = (topic.match(wordRe) || []);
  return all.filter((w) => w.length > 1 && !stop.has(w.toLowerCase()));
}

export function makeKeywords(topic, lang, max = 10) {
  const L = P[lang] || P.en;
  const words = topicWords(topic, lang);
  const phrase = (topic.match(wordRe) || []).join(' ').trim();
  const out = [];
  const push = (k) => { k = k.trim(); if (k && !out.some((o) => o.toLowerCase() === k.toLowerCase())) out.push(k); };
  if (phrase) push(phrase);
  // the topic words themselves (only meaningful ones)
  for (const w of words) if (w.length >= 3) push(w);
  // the phrase combined with a modifier that fits the language
  const base = words.length ? words.slice(0, 3).join(' ') : phrase;
  if (base) for (const m of L.mods) push(`${base} ${m}`);
  return out.slice(0, max);
}

export function makeHashtags(topic, lang, platform, extra = []) {
  const words = topicWords(topic, lang);
  const tags = [];
  const clean = (s) => s.replace(/[^\p{L}\p{N}_]/gu, '');
  const push = (t) => { t = clean(t); if (t && !tags.some((x) => x.toLowerCase() === t.toLowerCase())) tags.push(t); };
  const latin = isLatin(topic);
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  if (words.length > 1 && words.length <= 4) push(latin ? words.map(cap).join('') : words.join('_'));
  for (const w of words) if (w.length >= 3) push(latin ? cap(w) : w);
  for (const e of extra) push(e);
  const limit = (PLATFORMS[platform] || PLATFORMS.youtube).tags;
  return tags.slice(0, Math.max(1, limit)).map((t) => '#' + t);
}

function fill(s, vars) { return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? ''); }
function trimTo(s, max) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,:;،؛-]+$/, '') + '…';
}

/**
 * @param {{platform,lang,topic,type,tone,length,audience,count,seed}} o
 * @returns {{suggestions: Array<{title,description,hashtags:string[],keywords:string[],cta}>, local:true}}
 */
export function generateLocal(o) {
  const lang = P[o.lang] ? o.lang : 'en';
  const L = P[lang];
  const plat = PLATFORMS[o.platform] || PLATFORMS.youtube;
  const topic = (o.topic || '').trim().replace(/\s+/g, ' ');
  if (!topic) throw new Error('empty topic');
  const group = TONE_GROUP[o.tone] ?? 1;
  const count = Math.max(1, Math.min(8, o.count || 3));
  const seed = o.seed || 0;
  const vars = { t: topic, a: (o.audience || '').trim() };
  const kws = makeKeywords(topic, lang, o.length === 'long' ? 12 : o.length === 'short' ? 6 : 9);
  const type = o.type || 'video_title';
  const extraTags = o.platform === 'youtube' && (type === 'shorts_title') ? ['Shorts'] : [];
  const hashtags = makeHashtags(topic, lang, o.platform, extraTags);
  const sugg = [];
  for (let i = 0; i < count; i++) {
    const n = i + seed;
    const g = (group + Math.floor(n / 3)) % 3; // rotate the style group after exhausting one group
    const pick = (arr, k = n) => arr[((k % arr.length) + arr.length) % arr.length];
    const titlePool = L.T[g];
    let title = fill(pick(titlePool), vars);
    let desc = '';
    const cta = fill(pick(L.C), vars);
    const forA = vars.a ? ' ' + fill(L.forA, vars) : '';
    const extras = o.length === 'short' ? 0 : o.length === 'long' ? 3 : 1;
    const body = (opener) => [opener, ...L.X.slice(0, extras)].join(' ') + forA;
    switch (type) {
      case 'video_title': desc = fill(pick(L.D, n + group), vars) + forA; break;
      case 'video_desc': desc = body(fill(pick(L.D, n + group), vars)); break;
      case 'shorts_title': title = trimTo(fill(pick(L.T[g]), vars), 60); desc = fill(pick(L.H), vars); break;
      case 'post': title = fill(pick(L.H), vars); desc = body(fill(pick(L.Po, n + group), vars)); break;
      case 'promo_comment': title = ''; desc = fill(pick(L.PR), vars); break;
      case 'marketing': desc = body(fill(pick(L.Po, n + group), vars)); break;
      case 'product_desc': title = fill(L.T[1][0], vars); desc = body(fill(pick(L.PD), vars)); break;
      case 'ad_copy': title = fill(pick(L.AD), vars); desc = body(fill(pick(L.PD), vars)); break;
      case 'hook': title = fill(pick(L.H), vars); desc = ''; break;
      case 'cta': title = ''; desc = ''; break;
      case 'hashtags': case 'keywords': title = ''; desc = ''; break;
      default: desc = fill(pick(L.D), vars);
    }
    title = title ? trimTo(title, plat.titleMax) : '';
    desc = desc ? trimTo(desc, plat.descMax) : '';
    const s = { title, description: desc, hashtags: [...hashtags], keywords: [...kws], cta: type === 'hashtags' || type === 'keywords' ? '' : cta };
    if (type === 'hashtags') { s.keywords = []; }
    if (type === 'keywords') { s.hashtags = []; }
    if (type === 'cta') { s.hashtags = []; s.keywords = []; s.cta = [fill(pick(L.C, n), vars), fill(pick(L.C, n + 1), vars)].join(' '); }
    if (plat.total) fitTotal(s, plat.total);
    sugg.push(s);
  }
  return { suggestions: sugg, local: true };
}

const clen = (str) => Array.from(str || '').length;
/** Text that is actually published: title, description, call to action and hashtags (keywords are not published). */
export function publishedText(s) {
  return [s.title, s.description, s.cta, s.hashtags?.length ? s.hashtags.join(' ') : ''].filter(Boolean).join('\n\n');
}
export const publishedLength = (s) => clen(publishedText(s));
/** Make the whole published text fit `max` characters (X). Order of sacrifice: title, description tail, call to action. */
export function fitTotal(s, max) {
  const over = () => publishedLength(s) - max;
  if (over() <= 0) return s;
  if (s.title && s.description) s.title = ''; // a post has one body; keep the description
  if (over() > 0 && s.description) {
    const room = clen(s.description) - over();
    if (room >= 40 || !s.cta) s.description = trimTo(s.description, Math.max(20, room));
  }
  if (over() > 0 && s.cta) { const room = clen(s.cta) - over(); s.cta = room >= 15 ? trimTo(s.cta, room) : ''; }
  if (over() > 0 && s.description) s.description = trimTo(s.description, Math.max(10, clen(s.description) - over()));
  if (over() > 0 && s.title) s.title = trimTo(s.title, Math.max(10, clen(s.title) - over()));
  while (over() > 0 && s.hashtags?.length > 1) s.hashtags = s.hashtags.slice(0, -1);
  return s;
}

export function suggestionToText(s, labels = {}) {
  const parts = [];
  if (s.title) parts.push(s.title);
  if (s.description) parts.push(s.description);
  if (s.cta) parts.push(s.cta);
  if (s.hashtags?.length) parts.push(s.hashtags.join(' '));
  if (s.keywords?.length) parts.push((labels.keywords ? labels.keywords + ': ' : '') + s.keywords.join(', '));
  return parts.join('\n\n');
}
