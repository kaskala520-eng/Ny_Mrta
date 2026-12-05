import { DialogueCompanion } from './dialogueHelper';

export const WORK_DIALOGUES: Record<string, DialogueCompanion> = {
  work_01: [
    ['Are you still at home or already on the road?', 'هل ما زلت في البيت أم أنك في الطريق بالفعل؟', 'آر يو سْتِل آت هوم أور أولرِيدي أون ذا رود؟', 'already تُنطق أول-رِ-دي؛ و on the road = في الطريق.', 'سؤال يومي شائع في الصباح بين الزملاء أو الأهل.'],
    ['I just left home — should reach the office in twenty minutes', 'غادرت البيت للتو — سأصل المكتب خلال عشرين دقيقة', 'آي جَست لِفت هوم — شُود رِيتْش ذا أوفِس إِن تْوِينتي مِنتْس', 'reach لا يأخذ حرف الجر to (reach the office مباشرة).', 'left ماضي leave.'],
  ],
  work_02: [
    ['I am a graphic designer at a tech company — what about you?', 'أنا مصمم غرافيك في شركة تقنية — وماذا عنك؟', 'آي آم أ غْرافِك دِزاينَر آت أ تِك كَمپَني — وات أباوت يو؟', 'ch في tech تُلفظ "ك": تِك؛ و company بفتح الكاف: كَم-پَني.', 'g في designer صامتة تماماً.'],
    ['I work as a medical lab specialist at the central hospital', 'أعمل كأخصائي مختبر طبي في المستشفى المركزي', 'آي وُرْك آز أ مِدِكال لاب سْپِشَلِست آت ذا سِنتْرال هوسپِتال', 'work as + أداة نكرة + المهنة.', 'at قبل اسم جهة العمل المحددة.'],
  ],
  work_03: [
    ['Hey, where are you right now? We need the folder signed', 'مرحباً، أين أنت الآن؟ نحتاج توقيع الملف', 'هَي، وِير آر يو رايت ناو؟ وِي نِيد ذا فولدَر سايند', 'g في signed صامتة.', 'folder = حافظة أوراق.'],
    ['Come on up to room 302 — I just got to my desk!', 'اصعد إلى غرفة 302 — وصلت للتو إلى مكتبي!', 'كَم أون أپ تو رُوم ثْرِي أو تُو — آي جَست غوت تو ماي دِسْك!', 'come up = اصعد للطابق الأعلى.', 'desk = طاولة المكتب الفردية.'],
  ],
  work_04: [
    ['Are you free around two PM to grab coffee?', 'هل أنت متفرغ حوالي الثانية ظهراً لنشرب القهوة؟', 'آر يو فْرِي أراوند تُو پِي إِم تو غْراب كوفي؟', 'around = قرابة / حوالي وقت محدد.', 'to + المصدر للتعليل.'],
    ['Maybe after three! Our team has a client review at two', 'ربما بعد الثالثة! فريقنا لديه مراجعة مع عميل في الثانية', 'مَيبي آفتر ثْرِي! آور تِيم هاز أ كْلايَنت رِفْيو آت تُو', 'review = جلسة مراجعة.', 'at قبل الساعة بالضبط.'],
  ],
  work_05: [
    ['How should I send over the updated price list?', 'كيف ينبغي أن أرسل لك قائمة الأسعار المحدثة؟', 'هاو شُود آي سِند أوفر ذا أپدَيتِد پْرايس لِست؟', 'l في should صامتة.', 'send over = يرسل عن طريق البريد أو الرسائل.'],
    ['Could you attach the PDF and email it to my work inbox before noon?', 'هل يمكنك إرفاق ملف PDF وإرساله لبريد عملي قبل الظهر؟', 'كُود يو أتاتْش ذا پِي دِي إِف أند إيمَيل إِت تو ماي وُرْك إِنبوكس بيفور نُون؟', 'email هنا كفعل مباشر.', 'before noon = قبل الساعة 12 ظهراً.'],
  ],
  work_06: [
    ['Why are you hurrying down the hallway right now?', 'لماذا تسرع في الممر الآن؟', 'واي آر يو هَريِنغ داون ذا هولْوَي رايت ناو؟', 'hurry + ing بدون حذف y.', 'hallway = ممر المكاتب.'],
    ['Did anyone tell you what the manager wants to discuss?', 'هل أخبرك أحد بما يريد المدير مناقشته؟', 'دِد إِنيوَن تِل يو وات ذا مانِجَر وونتْس تو دِسْكَس؟', 'discuss لا يأخذ about!', 'tell + مفعول شخصي مباشرة.'],
  ],
  work_07: [
    ['Good morning! How is everyone feeling ahead of today’s launch?', 'صباح الخير! كيف حال الجميع قبل إطلاق اليوم؟', 'غُود مورنِنغ! هاو إِز إِفريوَن فِيلِنغ أهيد أوف تودَيز لونتْش؟', 'ahead of = قبيل الحدث.', 'everyone مفرد يأخذ is.'],
    ['Morning! Coffee is brewing and the whole team is fired up!', 'صباح النور! القهوة تُحضّر والفريق كله متحمس ومنطلق!', 'مورنِنغ! كوفي إِز بْروئِنغ أند ذا هول تِيم إِز فايَرد أپ!', 'fired up عبارة شارع ممتازة تعني متحمس بشدة!', 'w في whole صامتة.'],
  ],
  work_08: [
    ['Hey, can you join the call for five minutes right now?', 'مرحباً، هل يمكنك دخول المكالمة لخمس دقائق الآن؟', 'هَي، كان يو جوين ذا كول فور فايف مِنتْس رايت ناو؟', 'join لا يأخذ حرف جر.', 'minutes جمع.'],
    ['Give me ten minutes — I stepped away from my desk for lunch', 'أعطني عشر دقائق — ابتعدت عن مكتبي لتناول الغداء', 'غِف مي تِن مِنتْس — آي سْتِپْت أواي فْروم ماي دِسْك فور لَنتْش', 'stepped away = غادرت مكتبي مؤقتاً (تعبير مهني رائع).', 'step يضاعف p بالماضي stepped.'],
  ],
  work_09: [
    ['Usually at five o’clock, unless there is an urgent delivery', 'عادةً في الخامسة تماماً، إلا إذا كان هناك تسليم عاجل', 'يُوجوالي آت فايف أوكلوك، أنلِس ذِير إِز آن إِرجِنت دِلِفَري', 'unless = ما لم / إلا إذا.', 'urgent = طارئ وعاجل.'],
    ['I wrap up at six today, then the evening crew takes over', 'أنهي عملي في السادسة اليوم، ثم يتسلم فريق المساء المناوبة', 'آي راپ أپ آت سِكْس تودَي، ذِن ذا إيفنِنغ كْرو تَيكْس أوفر', 'w في wrap صامتة؛ wrap up تعني ينهي دوامه بنجاح!', 'take over = يستلم المسؤولية من السابق.'],
  ],
  work_10: [
    ['What are your standard office hours at this company?', 'ما هي ساعات الدوام المكتبي الاعتيادية في هذه الشركة؟', 'وات آر يور سْتاندَرد أوفِس آورز آت ذِس كَمپَني؟', 'h في hours صامتة: آورز.', 'standard = قياسي/معتاد.'],
    ['Monday to Friday, nine AM to five PM with an hour lunch break', 'من الإثنين للجمعة، من 9 صباحاً لـ 5 مساءً مع ساعة استراحة غداء', 'مَندَي تو فرايدَي، ناين إي إِم تو فايف پِي إِم وِذ آن آور لَنتْش بْرَيك', 'an قبل hour لأن h صامتة!', 'lunch break = استراحة الغداء.'],
  ],
  work_11: [
    ['Sure! Pull up a chair — which step are you stuck on?', 'بالتأكيد! اسحب كرسياً — عند أي خطوة توقفت؟', 'شُور! پُل أپ أ تْشِير — وِتْش سْتِپ آر يو سْتَك أون؟', 'stuck on = عالق في مشكلة أو مهمة.', 'sure تُلفظ شُور بالشين.'],
    ['Gladly! Send me the file link and I’ll check it right after this call', 'بكل سرور! أرسل لي رابط الملف وسأفحصه مباشرة بعد هذه المكالمة', 'غْلادْلي! سِند مي ذا فايل لِنك أند آيل تْشِيك إِت رايت آفتر ذِس كول', 'gladly = بكل سرور.', 'right after = فور انتهاء.'],
  ],
  work_12: [
    ['No problem! Should we start without you and update you when you arrive?', 'لا مشكلة! هل نبدأ بدونك ونبلغك بما فاتك عند وصولك؟', 'نو پْروبْلِم! شُود وِي سْتارت وِذاوت يو أند أپدَيت يو وِين يو أرايف؟', 'l في should صامتة.', 'when + مضارع بسيط للمستقبل.'],
    ['Thanks for letting us know! Take your time and drive safely', 'شكراً لإبلاغنا! خذ وقتك وقد السيارة بأمان', 'ثانكْس فور لِتِنغ أَس نو! تَيك يور تايم أند دْرايف سَيفْلي', 'letting يضاعف t؛ k في know صامتة!', 'drive safely أصح من drive safe في الكتابة.'],
  ],
  work_13: [
    ['Did you already email out the updated contract?', 'هل أرسلت العقد المحدث بالبريد الإلكتروني بالفعل؟', 'دِد يو أولرِيدي إيمَيل آوت ذا أپدَيتِد كونتْراكت؟', 'already = بالفعل سلفاً.', 'updated صفة للمفرد.'],
    ['Yes, it should be at the top of your inbox — let me know if it opens fine', 'نعم، يجب أن يكون أعلى بريدك الوارد — أخبرني إن فُتح بشكل سليم', 'يِس، إِت شُود بي آت ذا توپ أوف يور إِنبوكس — لِت مي نو إِف إِت أوپِنز فاين', 'fine هنا ظرف شارع بمعنى سليم وبلا مشاكل.', 'at the top of = في أعلى القائمة.'],
  ],
  work_14: [
    ['Why hasn’t the accounting team replied to our message yet?', 'لماذا لم يرد فريق المحاسبة على رسالتنا بعد؟', 'واي هازنت ذا أكاونتِنغ تِيم رِپْلايد تو آور مِسِج يِت؟', 'replied من reply بقلب y إلى ied.', 'reply يأخذ to.'],
    ['Give IT ten minutes — the network router is restarting right now', 'امنح قسم التقنية عشر دقائق — جهاز الشبكة يعيد التشغيل الآن', 'غِف آي تِي تِن مِنتْس — ذا نِتوُرْك راوتَر إِز رِيسْتارتِنغ رايت ناو', 'IT = قسم تكنولوجيا المعلومات.', 'restarting = يُعيد التشغيل.'],
  ],
  work_15: [
    ['Of course! Would two PM tomorrow work for your team?', 'بالطبع! هل تناسب الساعة الثانية غداً فريقك؟', 'أوف كورس! وُود تُو پِي إِم تومورو وُرْك فور يور تِيم؟', 'work هنا فعل معناه "يناسب الموعد".', 'Would + الوقت + work = صيغة مهنية ذهبية!'],
    ['Sure, let’s move it to Wednesday at ten AM and I will send calendar invites', 'أكيد، لننقلها للأربعاء العاشرة صباحاً وسأرسل دعوات التقويم', 'شُور، لِتْس مُوف إِت تو وِنزدَي آت تِن إي إِم أند آي وِل سِند كالِندَر إِنفايتس', 'd في Wednesday صامت تماماً: وِنزدَي!', 'invites هنا اسم جمع لدعوات الاجتماع.'],
  ],
  work_16: [
    ['When can leadership expect the weekly sales summary?', 'متى تتوقع الإدارة استلام ملخص المبيعات الأسبوعي؟', 'وِين كان لِيدَرشِپ إِكْسْپِكت ذا وِيكلي سَيلز سَمَري؟', 'summary تُنطق سَ-مَ-ري.', 'expect = يتوقع.'],
    ['It is almost ready — I’ll drop it in your inbox before noon!', 'إنه شبه جاهز — سأضعه في بريدك قبل الظهر!', 'إِتْس أولموسْت رِيدي — آيل دْروپ إِت إِن يور إِنبوكس بيفور نُون!', 'drop it in تعبير عمل ودي وخفيف.', 'by noon / before noon متقاربتان جداً.'],
  ],
  work_17: [
    ['Sami is leading the evening operations tonight — check extension 204', 'سامي يدير العمليات المسائية الليلة — اتصل بالتحويلة 204', 'سامي إِز لِيدِنغ ذا إيفنِنغ أوپرَيشنز تونايت — تْشِيك إِكْسْتِنشن تُو أو فور', 'extension = رقم التحويلة الداخلية بالعمل.', 'gh في tonight صامتة.'],
    ['Ask Nora at reception — she has the weekly shift schedule right on her desk', 'اسأل نورا في الاستقبال — لديها جدول الورديات الأسبوعي على مكتبها', 'آسْك نورا آت رِسِپشَن — شِي هاز ذا وِيكلي شِفت سْكِجُوَل رايت أون هِر دِسْك', 'on her desk للتواجد على السطح.', 'shift schedule = جدول المناوبات.'],
  ],
  work_18: [
    ['Why did security stop me at the main turnstile?', 'لماذا أوقفني الأمن عند البوابة الدوارة الرئيسية؟', 'واي دِد سِكْيورِتي سْتوپ مي آت ذا مَين تِرنْسْتايل؟', 'turnstile = البوابة الإلكترونية التي تمرر فيها البطاقة.', 'Did + مصدر (stop).'],
    ['Keep your ID visible on a lanyard whenever you walk between floors', 'أبقِ بطاقتك ظاهرة على الحبل العنقي كلما تنقلت بين الطوابق', 'كِيپ يور آي دِي فِزَبِل أون أ لانْيَرد وِنِفر يو ووك بِتْوِين فْلورز', 'lanyard = شريط تعليق البطاقة حول العنق؛ l في walk صامتة.', 'visible = ظاهر ومرئي.'],
  ],
  work_19: [
    ['Yes! Right at eight fifty-five at the lobby machine', 'نعم! تماماً الساعة 8:55 عند الجهاز في البهو', 'يِس! رايت آت إَيت فِفتي-فايف آت ذا لوبي ماشِين', 'lobby = مدخل المبنى الرئيسي.', 'ch في machine تُنطق "ش".'],
    ['Oh, thanks for reminding me! I forgot to swipe my card at the entrance', 'أوه، شكراً لتذكيري! نسيت تمرير بطاقتي عند المدخل', 'أوه، ثانكْس فور رِمايندِنغ مي! آي فورغوت تو سْوايپ ماي كارد آت ذا إِنتْرَنس', 'forgot to + مصدر = نسيت أن أفعل كذا!', 'swipe = يمرر البطاقة بالماكينة.'],
  ],
  work_20: [
    ['Do we have much planned for the end of next week?', 'هل لدينا الكثير في الجدول لنهاية الأسبوع القادم؟', 'دو وِي هاف مَتش پْلاند فور ذا إِند أوف نِكست وِيك؟', 'much للمفرد/الكمية غير المعدودة.', 'planned = مُخطط له.'],
    ['Go ahead and submit it in the HR portal so we can arrange coverage', 'تفضل وقدمه في بوابة الموارد البشرية لنتمكن من ترتيب البديل', 'غو أهيد أند سَبمِت إِت إِن ذا إِيتْش آر پورتَل صو وِي كان أرَينج كَفَرِج', 'HR = الموارد البشرية (Human Resources).', 'coverage = تغطية المهام أثناء غيابك.'],
  ],
  work_21: [
    ['Wait, why isn’t my document printing right now?', 'انتظر، لماذا لا يُطبع مستندي الآن؟', 'وِيت، واي إِزنت ماي دوكْيومِنت پْرِنتِنغ رايت ناو؟', 'document تُنطق دوك-يو-مِنت.', 'مضارع مستمر منفي للسؤال عن مشكلة حالية.'],
    ['Hold on — let me grab a fresh ream from the supply closet', 'انتظر — دعني أحضر رزمة ورق جديدة من خزانة اللوازم', 'هولد أون — لِت مي غْراب أ فْرِيش رِيم فْروم ذا سَپْلاي كْلوزِت', 'ream = رزمة 500 ورقة؛ closet = خزانة.', 'supply = الإمدادات والمستلزمات.'],
  ],
  work_22: [
    ['Did they accept our revised proposal from last night?', 'هل قبلوا عرضنا المعدّل من ليلة أمس؟', 'دِد ذَي أكْسِپْت آور رِفايزْد پْرَپوزال فْروم لاست نايت؟', 'proposal = عرض مشروع أو سعر رسمي.', 'gh في night صامتة.'],
    ['Not yet! I will message you the minute I hear back from them', 'ليس بعد! سأراسلك في اللحظة التي أسمع فيها رداً منهم', 'نوت يِت! آي وِل مِسِج يو ذا مِنت آي هِير باك فْروم ذِم', 'the minute تعبير يومي ذكي معناه "فور حدوث كذا"!', 'hear back = يتلقى رداً.'],
  ],
  work_23: [
    ['Did we actually finish this whole rollout two days early?', 'هل أنهينا حقاً كل هذا الإطلاق قبل موعده بيومين؟', 'دِد وِي آكتْشوالي فِنِش ذِس هول رول آوت تُو دَيز إِرلي؟', 'w في whole صامتة.', 'two days early = مبكراً بيومين.'],
    ['Everyone pulled together smoothly — proud of how we handled this!', 'الجميع تكاتف بسلاسة — فخور جداً بالطريقة التي أدرنا بها الأمر!', 'إِفريوَن پُلد توغِذر سْمُوذلي — پْراود أوف هاو وِي هاندِلد ذِس!', 'pull together = يتعاون ويتكاتف وقت الشدة.', 'proud of = فخور بـ.'],
  ],
  work_24: [
    ['No, things are quiet tonight — you can log off right on time!', 'لا، الأمور هادئة الليلة — يمكنك تسجيل الخروج في الموعد تماماً!', 'نو، ثِنغز آر كْوايَت تونايت — يو كان لوغ أوف رايت أون تايم!', 'log off = يُسجّل الخروج من جهاز العمل.', 'right on time = في الموعد بالضبط.'],
    ['Just one extra hour to finish the presentation — double pay applies!', 'فقط ساعة إضافية واحدة لإنهاء العرض — ويُسري الأجر المضاعف!', 'جَست وَن إِكْسْترا آور تو فِنِش ذا پْرِزِنتَيشن — دَبِل پَي أپْلايز!', 'applies من apply بقلب y إلى ies.', 'h في hour صامتة.'],
  ],
  work_25: [
    ['Any plans for the twelve-thirty lunch break today?', 'هل من خطط لاستراحة الغداء الساعة 12:30 اليوم؟', 'إِني پْلانز فور ذا تْوِلف-ثِرتي لَنتْش بْرَيك تودَي؟', 'صفـة رقمية مركبة للوقت.', 'plans جمع بدون فعل لإطلاق الاقتراح السريع.'],
    ['Sure! There is a great falafel and grill spot right across the street', 'بالتأكيد! يوجد مطعم مشويات وفلافل رائع عبر الشارع مباشرة', 'شُور! ذِير إِز أ غْرَيت فالافِل أند غْرِل سْپوت رايت أكروس ذا سْتْرِيت', 'spot في الشارع معناها مكان جميل صغير أو مطعم محبوب.', 'across the street = في الجهة المقابلة.'],
  ],
  work_26: [
    ['Why aren’t you logged into the project dashboard yet?', 'لماذا لم تسجل الدخول إلى لوحة المشروع بعد؟', 'واي آرنت يو لوغد إِنتو ذا پْروجِكت داشبورد يِت؟', 'dashboard = لوحة التحكم والبيانات.', 'logged into = مسجل الدخول إلى.'],
    ['Click "Reset Password" or message IT support — they unlock it in two minutes', 'اضغط "إعادة تعيين كلمة المرور" أو راسل الدعم التقني — يفتحونها بدقيقتين', 'كْلِك رِيسِت پاسوُرْد أور مِسِج آي تِي سَپورت — ذَي أنلوك إِت إِن تُو مِنتْس', 'unlock = يفتح القفل.', 'reset نفس التصريف في كل الأزمنة (reset/reset).'],
  ],
  work_27: [
    ['What do you think about the new landing page mockup?', 'ما رأيك في التصميم التجريبي الجديد لصفحة الهبوط؟', 'وات دو يو ثِنك أباوت ذا نْيو لاندِنغ پَيج موكاپ؟', 'mockup = نموذج تصميم بصري أولي.', 'think about = ما رأيك في.'],
    ['Thank you! I worked late polishing the colors and layout last night', 'شكراً لك! عملت حتى وقت متأخر على صقل الألوان والتنسيق ليلة أمس', 'ثانك يو! آي وُرْكت لَيت پُولِشِنغ ذا كَلَرز أند لَي آوت لاست نايت', 'worked تنتهي بصوت t: وُرْكْت!', 'polish هنا تعني يُحسّن ويصقل اللمسات النهائية.'],
  ],
  work_28: [
    ['Hey, I tried calling your mobile twice around eleven AM!', 'مرحباً، حاولت الاتصال بهاتفك مرتين حوالي الحادية عشرة صباحاً!', 'هَي، آي تْرايد كولِنغ يور موبَيل تْوايس أراوند إِلِفِن إي إِم!', 'try + verb-ing معناها جرب فعل شيء.', 'mobile / cell phone كلاهما شائع.'],
    ['No problem! Just send me a quick voice note when you get back to desk', 'لا مشكلة! فقط أرسل لي رسالة صوتية سريعة عندما تعود لمكتبك', 'نو پْروبْلِم! جَست سِند مي أ كْوِك فويس نوت وِين يو غِت باك تو دِسْك', 'voice note = رسالة صوتية.', 'get back = يعود.'],
  ],
  work_29: [
    ['Got it — did I already send it to the whole team or just finance?', 'فهمت — هل أرسلتُه للفريق كله أم للمالية فقط؟', 'غوت إِت — دِد آي أولرِيدي سِند إِت تو ذا هول تِيم أور جَست فاينانس؟', 'w في whole صامتة؛ finance تُلفظ فاي-نانس.', 'Did + مصدر (send).'],
    ['Right away! Should I include her as CC or BCC on this reply?', 'حالاً! هل أضعها في النسخة العامة CC أم المخفية BCC في هذا الرد؟', 'رايت أواي! شُود آي إِنكْلُود هِر آز سِي سِي أور بِي سِي سِي أون ذِس رِپْلاي؟', 'as هنا معناها "بصفتها كذا".', 'reply جاءت هنا اسماً.'],
  ],
  work_30: [
    ['Wait, who is handling Nadia’s support tickets this morning?', 'انتظر، من يتولى طلبات دعم نادية هذا الصباح؟', 'وِيت، هُو إِز هاندْلِنغ نَادياز سَپورت تِكِتْس ذِس مورنِنغ؟', 'handling = يتولى ويدير.', 'الاسم + ’s للملكية.'],
    ['That’s super kind of you — let me forward her urgent folder to your inbox', 'هذا لطف كبير منك — دعني أحوّل ملفها العاجل لبريدك الوارد', 'ذاتْس سُوپَر كايند أوف يو — لِت مي فورْوَرد هِر إِرجِنت فولدَر تو يور إِنبوكس', 'forward في الإيميل تعني إعادة توجيه الرسالة لشخص آخر.', 'super kind = لطيف جداً.'],
  ],
  work_31: [
    ['Everything on our board is marked high priority — what comes first?', 'كل شيء على لوحتنا محدد بأولوية قصوى — ماذا يأتي أولاً؟', 'إِفريثِنغ أون آور بورد إِز ماركْت هاي پْرايورِتي — وات كَمز فِرست؟', 'gh في high صامتة.', 'everything يأخذ is.'],
    ['Agreed — let us handle customer outages first, then finish routine edits', 'موافق — لنتعامل مع أعطال العملاء أولاً، ثم ننهي التعديلات الروتينية', 'أغْرِيد — لِت أَس هاندِل كَسْتَمَر آوتِجِز فِرست، ذِن فِنِش روتِين إِدِتس', 'routine تُنطق رو-تِين.', 'outages = انقطاعات الخدمة.'],
  ],
  work_32: [
    ['Those email instructions look confusing — should I type a long reply?', 'تعليمات الإيميل هذه تبدو مربكة — هل أكتب رداً طويلاً؟', 'ذوز إيمَيل إِنْسْتْرَكْشنز لُوك كَنفْيوزِنغ — شُود آي تايپ أ لونغ رِپْلاي؟', 'confusing للأشياء المربكة، و confused للشخص.', 'those للجمع البعيد.'],
    ['Smart idea! Send the Zoom link and I’ll hop on in two minutes', 'فكرة ذكية! أرسل رابط زوم وسأنضم خلال دقيقتين', 'سْمارت آيدِيا! سِند ذا زُوم لِنك أند آيل هوپ أون إِن تُو مِنتْس', 'hop on عبارة عمل حديثة لطيفة معناها أنضم للمكالمة!', 'in two minutes = خلال دقيقتين.'],
  ],
  work_33: [
    ['Did the client sign off on our first version already?', 'هل اعتمد العميل نسختنا الأولى بالفعل؟', 'دِد ذا كْلايَنت ساين أوف أون آور فِرست فِرْجَن أولرِيدي؟', 'sign off on معناها يعتمد رسمياً للمتابعة (g صامتة في sign)!', 'version = فِر-جَن.'],
    ['No problem — let’s implement both notes tonight and resend tomorrow AM', 'لا مشكلة — لننفذ الملاحظتين الليلة ونعيد الإرسال صباح الغد', 'نو پْروبْلِم — لِتْس إِمپْلِمِنت بوث نوتْس تونايت أند رِيسِند تومورو إي إِم', 'resend تعني يعيد الإرسال.', 'both + اسم جمع (both notes).'],
  ],
  work_34: [
    ['How did sales perform at the end of Q3?', 'كيف كان أداء المبيعات في نهاية الربع الثالث؟', 'هاو دِد سَيلز پَرفورم آت ذا إِند أوف كْيو ثْرِي؟', 'Q3 = الربع الثالث من السنة المالية.', 'perform = يؤدي عملاً أو يحقق نتائج.'],
    ['Way to go, team! Bonus points for zero bugs on delivery too', 'أحسنت يا فريق! ونقاط إضافية لعدم وجود أي أخطاء عند التسليم أيضاً', 'وَاي تو غو، تِيم! بونَس پوينتْس فور زِيرو بَغز أون دِلِفَري تُو', 'Way to go تعبير تشجيعي أمريكي رائع معناه "برافو عليكم"!', 'bugs في العمل التقني تعني أخطاء برمجية.'],
  ],
  work_35: [
    ['Wait, why are you copying everything to Google Drive every afternoon?', 'انتظر، لماذا تنسخ كل شيء لجوجل درايف كل ظهيرة؟', 'وِيت، واي آر يو كوپيِنغ إِفريثِنغ تو غُوغِل دْرايف إِفري آفترنون؟', 'copying تحفظ الـ y قبل ing!', 'every + مفرد.'],
    ['Smart habit — one drive failure without cloud backup hurts whole months of work', 'عادة ذكية — تعطل قرص واحد بلا نسخة سحابية يضيع عمل أشهر كاملة', 'سْمارت هابِت — وَن دْرايف فَيلْيَر وِذاوت كْلاود باكاپ هِرتْس هول مَنثْس أوف وُرْك', 'hurts أخذت s لأن الفاعل failure مفرد.', 'failure = تعطل/فشل تقني.'],
  ],
  work_36: [
    ['I just transferred into this department — everything looks new to me!', 'انتقلت للتو إلى هذا القسم — كل شيء يبدو جديداً عليّ!', 'آي جَست تْرانسْفِرد إِنتو ذِس دِپارتْمِنت — إِفريثِنغ لُوكْس نْيو تو مي!', 'new to me = جديد وغير مألوف لي.', 'transferred يضاعف r بالماضي.'],
    ['Happy to! Let’s sit for fifteen minutes and review each step slowly', 'بكل سرور! لنجلس لـ 15 دقيقة ونراجع كل خطوة على مهل', 'هاپي تو! لِتْس سِت فور فِفتِين مِنتْس أند رِفْيو إِيتْش سْتِپ سْلوْلي', 'Happy to اختصار ودود لعبارة I am happy to help.', 'each + مفرد (each step).'],
  ],
  work_37: [
    ['Why does every purchase order sit pending for three days?', 'لماذا يظل كل طلب شراء معلقاً لمدة ثلاثة أيام؟', 'واي دَز إِفري پِرتْشَس أوردَر سِت پِندِنغ فور ثْرِي دَيز؟', 'pending = قيد الانتظار والمراجعة.', 'sit هنا بمعنى يبقى متوقفاً.'],
    ['True — only one director currently signs them, so we should delegate backups', 'صحيح — مدير واحد فقط يوقعها حالياً، لذا يجب تفويض نواب عنه', 'تْرو — أونلي وَن دَيرِكتَر كَرَنتْلي ساينز ذِم، صو وِي شُود دِلِغَيت باكاپس', 'l في should صامتة؛ signs بحرف g صامت.', 'backups = بدائل احتياطية.'],
  ],
  work_38: [
    ['Who is going to organize the weekly client calls while we prep the expo?', 'من سينظم مكالمات العملاء الأسبوعية بينما نحضر للمعرض؟', 'هُو إِز غوئِنغ تو أورغَنايز ذا وِيكلي كْلايَنت كولز وايل وِي پْرِپ ذا إِكْسْپو؟', 'prep اختصار دارج لـ prepare.', 'expo = معرض تجاري كبير.'],
    ['Great call — he already knows the CRM dashboard inside out', 'قرار موفق — هو أصلاً يعرف لوحة نظام العملاء عن ظهر قلب', 'غْرَيت كول — هِي أولرِيدي نوز ذا سِي آر إِم داشبورد إِنْسايد آوت', 'know X inside out تعبير بليغ معناه "يعرفه بالكامل أدق المعرفة"!', 'Great call تعني "اختيار/قرار صائب".'],
  ],
  work_39: [
    ['Is this quarterly Excel sheet finally ready to submit to accounting?', 'هل ملف إكسل الفصلي هذا جاهز أخيراً للتسليم للمحاسبة؟', 'إِز ذِس كْوورْتَرلي إِكْسِل شِيت فاينَلي رِيدي تو سَبمِت تو أكاونتِنغ؟', 'Excel = برنامج الجداول الحسابية.', 'to + مصدر.'],
    ['Give me five minutes to check column D — one wrong zero ruins totals!', 'أعطني خمس دقائق لفحص العمود D — صفر واحد خطأ يفسد الإجماليات!', 'غِف مي فايف مِنتْس تو تْشِيك كولَم دِي — وَن رونغ زِيرو رُوِنز توتالز!', 'مهم جداً: حرف n في column صامت تماماً! قل "كولَم"؛ و w في wrong صامت!', 'totals جمع.'],
  ],
  work_40: [
    ['Sometimes teammates hesitate to point out flaws during team reviews', 'أحياناً يتردد الزملاء في الإشارة للثغرات أثناء مراجعات الفريق', 'صَمْتايمز تِيمْمَيتْس هِزِتَيت تو پوينت آوت فْلوز دْيورِنغ تِيم رِفْيوز', 'hesitate = يتردد وتنطق هِ-زِ-تَيت.', 'point out = يشير إلى / ينبّه على.'],
    ['True! Open, respectful critique turns good projects into standout work', 'صحيح! النقد المفتوح والمحترم يحول المشاريع الجيدة إلى عمل متميز', 'تْرو! أوپن، رِسْپِكتفُل كْرِتِيك تِرنز غُود پْروجِكتس إِنتو سْتاندآوت وُرْك', 'critique تُلفظ كْرِ-تِيك (الـ ue صامتة)!', 'turn A into B = يحوّل أ إلى ب.'],
  ],
  work_41: [
    ['Can everyone hear the speaker cleanly on this Zoom meeting?', 'هل يسمع الجميع المتحدث بوضوح في اجتماع زوم هذا؟', 'كان إِفريوَن هِير ذا سْپِيكَر كْلِينلي أون ذِس زُوم مِيتِنغ؟', 'hear بالمد اليائي هِير.', 'on + الاجتماع الإلكتروني.'],
    ['There is a slight echo — somebody still has background audio unmuted!', 'يوجد صدى صوت بسيط — أحدهم ما زال ميكروفونه مفتوحاً في الخلفية!', 'ذِير إِز أ سْلايت إِيكو — صَمبَدي سْتِل هاز باكغْراوند أوديو أنميوتِد!', 'echo ch فيها تُلفظ "ك": إِيكو؛ gh في slight صامتة.', 'unmuted = غير مكتوم الصوت.'],
  ],
  work_42: [
    ['Did HR already review my vacation request for mid-month?', 'هل راجعت الموارد البشرية طلب إجازتي لمنتصف الشهر بالفعل؟', 'دِد إِيتْش آر أولرِيدي رِفْيو ماي فاكَيشن رِكْوِست فور مِد-مَنث؟', 'vacation تُلفظ فا-كَي-شَن (وتسمى holiday في بريطانيا).', 'mid-month = منتصف الشهر.'],
    ['Just make sure your backup person signs off on coverage first', 'فقط تأكد أن الشخص البديل يوافق على التغطية أولاً', 'جَست مَيك شُور يور باكاپ پِرسِن ساينز أوف أون كَفَرِج فِرست', 'sure: شُور بالشين!', 'make sure + جملة مضارع بسيط.'],
  ],
  work_43: [
    ['Why does everyone seem rushed on Monday morning?', 'لماذا يبدو الجميع متعجلاً صباح الإثنين؟', 'واي دَز إِفريوَن سِيم رَشْت أون مَندَي مورنِنغ؟', 'rushed تنتهي بصوت t.', 'on قبل صباح يوم محدد (on Monday morning)!'],
    ['We will add two temporary coordinators until next month’s rush stabilizes', 'سنضيف منسقين مؤقتين حتى تستقر ذروة الشهر القادم', 'وِي وِل آد تُو تِمپُورَري كوأوردِنَيتَرز أنتِل نِكست مَنثْس رَش سْتَيبِلايزِز', 'temporary = مؤقت.', 'until + مضارع بسيط للمستقبل.'],
  ],
  work_44: [
    ['Wait, half the team scheduled Tuesday free while the other half booked Friday!', 'انتظر، نصف الفريق خطط للتفرغ الثلاثاء بينما حجز النصف الآخر الجمعة!', 'وِيت، هاف ذا تِيم سْكِجُوَلد تْيوزدَي فْرِي وايل ذا أذَر هاف بُوكْت فرايدَي!', 'booked = حجز؛ l في half صامتة.', 'other مع المفرد، others بدون اسم.'],
    ['Good catch! Let’s share a live availability poll on Slack right now', 'ملاحظة موفقة! لنشارك استطلاع أوقات التفرغ المباشر على سلاك حالاً', 'غُود كاتْش! لِتْس شِير أ لايف أفايلَبِلِتي پُول أون سْلاك رايت ناو', 'poll (استطلاع رأي) تُنطق "پُول" مثل pole!', 't في catch صامتة.'],
  ],
  work_45: [
    ['How can we stop engineering and sales from duplicating the exact same reports?', 'كيف نمنع قسم الهندسة والمبيعات من تكرار نفس التقارير؟', 'هاو كان وِي سْتوپ إِنجِنِيرِنغ أند سَيلز فْروم دْيوپْلِكَيتِنغ ذا إِغزاكت سَيم رِپورتْس؟', 'duplicating = تكرار بلا داعي.', 'stop X from + verb-ing.'],
    ['Shared weekly dashboards and concise Friday stand-ups keep everyone synced', 'لوحات المتابعة الأسبوعية المشتركة واجتماعات الجمعة السريعة تبقي الجميع متزامناً', 'شِيرد وِيكلي داشبوردز أند كَنسَايس فرايدَي سْتاند-أپس كِيپ إِفريوَن سِنكْت', 'synced تُلفظ "سِنكْت" ومعناها متوافق ومحدّث أولاً بأول!', 'concise = موجز ومركّز.'],
  ],
  work_46: [
    ['Should we switch all twenty branches to the new ERP tool overnight?', 'هل نحول جميع الفروع العشرين إلى النظام الجديد في ليلة واحدة؟', 'شُود وِي سْوِتْش أول تْوِينتي بْرانتْشِز تو ذا نْيو إِي آر پِي تُول أوفرنايت؟', 'branches = فروع؛ overnight = بين عشية وضحاها.', 'l في should صامتة.'],
    ['No — piloting two regional offices first catches bugs early and protects clients', 'لا — تجربة مكتبين إقليميين أولاً تكشف الأخطاء مبكراً وتحمي العملاء', 'نو — پايْلُتِنغ تُو رِيجُنال أوفِسِز فِرست كاتْشِز بَغز إِرلي أند پْروتِكْتْس كْلايَنتْس', 'pilot كفعل تقني معناه يطلق تجربة محدودة أولاً.', 'catches أخذت es لأن الفاعل piloting مفرد.'],
  ],
  work_47: [
    ['Do we really need safety audits on calm office weeks too?', 'هل نحتاج فعلاً لفحوصات السلامة حتى في الأسابيع المكتبية الهادئة؟', 'دو وِي رِيلي نِيد سَيفتي أودِتس أون كام أوفِس وِيكس تُو؟', 'audits تُلفظ أو-دِتس؛ l في calm صامتة.', 'too في الآخر بمعنى أيضاً.'],
    ['Absolutely — consistent habits prevent minor oversights from turning into accidents', 'بالتأكيد — العادات المنتظمة تمنع الهفوات الصغيرة من التحول لحوادث', 'أبسولُوتْلي — كَنسِسْتَنت هابِتس پْرِفِنت ماينَر أوفرسايتْس فْروم تِرنِنغ إِنتو أكْسِدِنتس', 'prevent X from + verb-ing.', 'oversight = سهو أو غفلة.'],
  ],
  work_48: [
    ['How did our systems survive Black Friday traffic without crashing?', 'كيف صمدت أنظمتنا أمام ضغط الجمعة البيضاء دون أن تتعطل؟', 'هاو دِد آور سِسْتِمز سِرفايف بْلاك فرايدَي تْرافِك وِذاوت كْراشِنغ؟', 'survive = يصمد وينجو.', 'without + verb-ing.'],
    ['Continuous load testing at three AM caught a memory leak days earlier!', 'اختبارات التحمل المتواصلة في الثالثة فجراً كشفت تسرب ذاكرة قبلها بأيام!', 'كَنتِنْيوأس لود تِسْتِنغ آت ثْرِي إي إِم كوت أ مِموري لِيك دَيز إِرلِيَر!', 'caught ماضي catch (gh صامتة: كوت)!', 'days earlier = قبل الموعد بأيام.'],
  ],
  work_49: [
    ['Why are our quarterly review slides looking at numbers first?', 'لماذا تركز شرائح المراجعة الفصلية على الأرقام أولاً؟', 'واي آر آور كْوورْتَرلي رِفْيو سْلايدز لُوكِنغ آت نَمبرز فِرست؟', 'look at = ينظر أو يفحص بتركيز.', 'quarterly = كل ثلاثة أشهر.'],
    ['Clear metrics remove guesswork so promotions and training budgets stay fair', 'المؤشرات الواضحة تزيل التخمين كي تبقى الترقيات وميزانيات التدريب عادلة', 'كْلِير مِتْرِكس رِمُوف غِسْوُرْك صو پْرَموشنز أند تْرَينِنغ باجِتس سْتَي فِير', 'guesswork (u صامت: غِس-وُرْك) = التخمين غير العلمي.', 'stay + صفة (stay fair).'],
  ],
  work_50: [
    ['Is formal onboarding really worth senior engineers’ time?', 'هل الإدماج الرسمي يستحق فعلاً وقت المهندسين الكبار؟', 'إِز فورمال أونبوردِنغ رِيلي وُرْث سِينيَر إِنجِنِيرز تايم؟', 'worth = يستحق (وُرث).', 'engineers’ ملكية جمع بالفاصلة بعد s.'],
    ['Always! When new hires feel guided early, loyalty and output climb rapidly', 'دائماً! عندما يشعر الموظف الجديد بالتوجيه مبكراً، يرتفع ولاؤه وإنتاجه بسرعة', 'أولْوِيز! وِين نْيو هايرز فِيل غايدِد إِرلي، لويَلتي أند آوتپُت كْلايم راپِدْلي', 'hires = موظفون جدد؛ u في guided صامتة؛ b في climb صامتة!', 'rapidly = بسرعة ملحوظة.'],
  ],
};

export const INTERVIEWS_DIALOGUES: Record<string, DialogueCompanion> = {
  interviews_01: [
    ['Welcome in! Take a seat — thank you for coming to meet with us today', 'أهلاً بك! تفضل بالجلوس — شكراً لقدومك للقائنا اليوم', 'وِلكَم إِن! تَيك أ سِيت — ثانك يو فور كَمِنغ تو مِيت وِذ أَس تودَي', 'meet with تعني يجتمع رسمياً مع طرف.', 'after for نضع verb-ing (coming).'],
    ['It is an honor to be here! I have followed your work for quite some time', 'إنه لشرف لي أن أكون هنا! لقد تابعت أعمالكم لفترة طويلة', 'إِتْس آن أونَر تو بي هِير! آي هاف فولود يور وُرْك فور كْوايت صَم تايم', 'h في honor صامتة لذلك استخدمنا an: آن أونَر!', 'quite some time = مدة ليست بالقصيرة.'],
  ],
  interviews_02: [
    ['We appreciate you taking the time for today’s first-round interview', 'نقدّر تخصيصك الوقت لمقابلة الجولة الأولى اليوم', 'وِي أپْرِيشيَيت يو تَيكِنغ ذا تايم فور تودَيز فِرست-راوند إِنتَرفْيو', 'appreciate يأخذ هنا مفعولاً ثم verb-ing.', 'first-round صفة مركبة.'],
    ['The pleasure is mine — I truly admire what your team has built recently', 'السرور لي أنا — أنا معجب حقاً بما بناه فريقكم مؤخراً', 'ذا پْلِجَر إِز ماين — آي تْرولي أدمايَر وات يور تِيم هاز بِلْت رِيسَنتْلي', 'pleasure تُلفظ پْلِ-جَر؛ built ماضي build (u صامتة)!', 'recently = مؤخراً.'],
  ],
  interviews_03: [
    ['Welcome! Before we review your resume, could you introduce yourself briefly?', 'أهلاً! قبل أن نراجع سيرتك الذاتية، هل تقدم نفسك باختصار؟', 'وِلكَم! بيفور وِي رِفْيو يور رِزُومَي، كُود يو إِنتْرَدْيوس يورْسِلف بْرِيفْلي؟', 'resume (سيرة ذاتية) تُنطق رِ-زُو-مَي بأسلوب فرنسي واضح.', 'briefly = بإيجاز.'],
    ['Certainly! My name is Ali, and I am a civil engineer specializing in site supervision', 'بالتأكيد! اسمي علي، وأنا مهندس مدني متخصص في الإشراف الميداني', 'سِرتِنْلي! ماي نَيم إِز علي، أند آي آم أ سِفِل إِنجِنِير سْپِشَلايزِنغ إِن سايت سُوپَرفِجَن', 'specialize in = يتخصص في.', 'supervision تُلفظ سوپر-فِ-جَن.'],
  ],
  interviews_04: [
    ['Could you tell me about your university education and academic focus?', 'هل يمكنك إخباري عن تعليمك الجامعي وتركيزك الأكاديمي؟', 'كُود يو تِل مي أباوت يور يونيفرسِتي إِجوكَيشن أند أكادِمِك فوكَس؟', 'education المقطع du يُلفظ "جو": إِ-جو-كَيشن!', 'tell + شخص + about.'],
    ['I graduated in 2023 with honors and completed specialized CAD certification', 'تخرجت عام 2023 بمرتبة الشرف وأكملت شهادة متخصصة في الأوتوكاد', 'آي غْراجوإيتِد إِن تْوِينتي تْوِينتي ثْرِي وِذ أونَرز أند كَمپْلِيتِد سْپِشَلايزْد كاد سِرتِفِكَيشن', 'honors بحرف h صامت.', 'in + سنة بدون يوم.'],
  ],
  interviews_05: [
    ['How many years have you worked directly in this specific industry?', 'كم سنة عملت بشكل مباشر في هذا المجال تحديداً؟', 'هاو مِني يِيرز هاف يو وُرْكْت دَيرِكْتلي إِن ذِس سْپِسِفِك إِندَسْتري؟', 'industry تعني قطاع العمل أو الصناعة.', 'how many + جمع دائماً.'],
    ['Three solid years — mostly leading daily client coordination and reporting', 'ثلاث سنوات متينة — معظمها في قيادة تنسيق العملاء وإعداد التقارير اليومية', 'ثْرِي صولِد يِيرز — موسْتْلي لِيدِنغ دَيلي كْلايَنت كوأوردِنَيشن أند رِپورتِنغ', 'coordination = التنسيق والترتيب.', 'mostly = في الغالب.'],
  ],
  interviews_06: [
    ['Our clients come from multiple regions — which languages are you fluent in?', 'عملاؤنا من مناطق متعددة — ما اللغات التي تتقنها بطلاقة؟', 'آور كْلايَنتْس كَم فْروم مَلتِپِل رِيجَنز — وِتْش لانغوِجِز آر يو فْلُوئِنت إِن؟', 'fluent in معناها طليق ومتقن للغة.', 'multiple = متعدد.'],
    ['I speak native Arabic and professional English comfortably every day', 'أتحدث العربية كلغة أم والإنجليزية المهنية بأريحية كل يوم', 'آي سْپِيك نَيتِف أرَبِك أند پْروفِشَنال إِنغلِش كَمفْتَبْلي إِفري دَي', 'native = لغة أم أصلية؛ comfortably = بِسلاسة وراحة.', 'أسماء اللغات بحرف كبير.'],
  ],
  interviews_07: [
    ['We use custom internal software here — how fast do you pick up new tools?', 'نستخدم برامج داخلية خاصة هنا — بأي سرعة تتقن الأدوات الجديدة؟', 'وِي يوز كَسْتَم إِنتِرنال سوفتوير هِير — هاو فاسْت دو يو پِك أپ نْيو تُولز؟', 'pick up هنا تعني يتعلم المهارة أو البرنامج سريعاً بالتطبيق!', 't في software واضحة.'],
    ['Very fast! I learned three analytics dashboards within my first month last job', 'بسرعة جداً! تعلمت ثلاث لوحات تحليلية خلال شهري الأول في وظيفتي السابقة', 'فِري فاسْت! آي لِرند ثْرِي أنالِتِكس داشبوردز وِذِن ماي فِرست مَنث لاست جوب', 'within = في غضون.', 'last job هنا بلا حرف جر بالمحادثة المختصرة أو in my last job.'],
  ],
  interviews_08: [
    ['This department gets super busy near quarter-end — how do you handle stress?', 'هذا القسم يصبح مزدحماً جداً قرب نهاية الربع — كيف تتعامل مع الضغط؟', 'ذِس دِپارتْمِنت غِتْس سُوپَر بِزي نِير كْوورْتَر-إِند — هاو دو يو هاندِل سْتْرِس؟', 'handle = يعالج / يتعامل مع.', 'gets + صفة (busy).'],
    ['I list urgent steps by impact first and stay calm until every item ships', 'أرتب الخطوات العاجلة حسب الأثر أولاً وأبقى هادئاً حتى يُنجز كل بند', 'آي لِست إِرجِنت سْتِپْس باي إِمپاكت فِرست أند سْتَي كام أنتِل إِفري آيتِم شِپْس', 'l في calm صامتة: كام! ships هنا بمعنى يُسلم بنجاح.', 'by impact = حسب الأولوية والأثر.'],
  ],
  interviews_09: [
    ['Do you prefer working purely solo or collaborating closely with teammates?', 'هل تفضل العمل منفرداً تماماً أم التعاون الوثيق مع أعضاء الفريق؟', 'دو يو پْرِفِر وُرْكِنغ پْيورْلي صولو أور كَلابُرَيتِنغ كْلوسْلي وِذ تِيمْمَيتْس؟', 'solo = منفرد وحده.', 'collaborate with = يتعاون مع.'],
    ['Definitely team collaboration! Different strengths together always beat working alone', 'بالتأكيد العمل الجماعي! القوى المختلفة معاً تتفوق دائماً على العمل الفردي', 'دِفِنَتْلي تِيم كَلابُرَيشن! دِفْرَنت سْتْرِنغثْس توغِذر أولْوِيز بِيت وُرْكِنغ ألون', 'beats بدون s لأن strengths جمع!', 'alone = وحيداً.'],
  ],
  interviews_10: [
    ['We hope to finalize our choice by next Thursday and start next month!', 'نأمل حسم اختيارنا بحلول الخميس القادم والبدء الشهر القادم!', 'وِي هوپ تو فاينَلايز آور تْشويس باي نِكست ثُرزدَي أند سْتارت نِكست مَنث!', 'finalize = يُتم ويختم القرار النهائي.', 'by قبل اليوم تعني في موعد أقصاه ذلك اليوم.'],
    ['Are you looking to fill this position right away or next quarter?', 'هل تسعون لشغل هذا المنصب فوراً أم الربع القادم؟', 'آر يو لُوكِنغ تو فِل ذِس پوزِشن رايت أواي أور نِكست كْوورْتَر؟', 'fill a position مصطلح توظيف شائع معناه تعيين الشخص المناسب.', 'right away = حالاً.'],
  ],
  interviews_11: [
    ['I’m a dedicated specialist with three years solving real client needs smoothly', 'أنا متخصص متفانٍ بخبرة ثلاث سنوات في حل احتياجات العملاء بسلاسة', 'آيم أ دِدِكَيتِد سْپِشَلِست وِذ ثْرِي يِيرز سولفِنغ رِيَل كْلايَنت نِيدز سْمُوذلي', 'dedicated = مخلص ومتفانٍ في عمله (دِ-دِ-كَيتِد).', 'تقديم مختصر وقوي يبدأ بدورك الحالي.'],
    ['Sure! I studied medical physics, worked in lab quality, and love helping teams grow', 'بكل تأكيد! درست الفيزياء الطبية، وعملت بجودة المختبرات، وأحب مساعدة الفرق للنمو', 'شُور! آي سْتادِيد مِيديكال فِزِكس، وُرْكْت إِن لاب كْوالِتي، أند لَف هِلپِنغ تِيمز غْرو', 'اربط بين دراستك وخبرتك وشغفك خلال أقل من دقيقة.', 'helping + مفعول + مصدر.'],
  ],
  interviews_12: [
    ['I admire your company’s practical products and transparent engineering culture', 'أعجب بمنتجات شركتكم العملية وثقافتها الهندسية الشفافة', 'آي أدمايَر يور كَمپَنيز پْراكتِكال پْرودَكتس أند تْرانسْپِيرَنت إِنجِنِيرِنغ كَلتْشَر', 'culture تُلفظ كَل-تْشَر.', 'company’s للملكية.'],
    ['Your rapid regional growth matches my passion for scaling impactful digital tools', 'نموكم الإقليمي السريع يتوافق مع شغفي بتطوير الأدوات الرقمية المؤثرة', 'يور راپِد رِيجُنال غْروث ماتْشِز ماي پاشِن فور سْكَيلِنغ إِمپاكتفُل دِجِتال تُولز', 'passion تُنطق پاشَن بالشين.', 'matches أخذت es لأن growth مفرد.'],
  ],
  interviews_13: [
    ['Clear communication and reliable follow-through are my strongest professional habits', 'التواصل الواضح والمتابعة الدقيقة الموثوقة هما أقوى عاداتي المهنية', 'كْلِير كَميونِكَيشن أند رِلايَبِل فولو-ثْرو آر ماي سْتْرونغِست پْروفِشَنال هابِتس', 'follow-through = إكمال المهمة حتى النهاية (gh صامتة!).', 'habit = عادة عملية.'],
    ['I simplify messy problems fast and keep teammates calm during sudden deadlines', 'أبسّط المشاكل المعقدة سريعاً وأحافظ على هدوء الزملاء أثناء المواعيد المفاجئة', 'آي سِمپْلِفاي مِسي پْروبْلِمز فاسْت أند كِيپ تِيمْمَيتْس كام دْيورِنغ صَدِن دِيدلاينز', 'calm ل صامتة؛ sudden = مفاجئ.', 'keep + شخص + صفة.'],
  ],
  interviews_14: [
    ['I used to spend too much time perfecting small details, so now I set strict timers', 'كنت أقضي وقتاً طويلاً في تلميع التفاصيل الصغيرة، لذا أضبط الآن مؤقتاً صارماً', 'آي يُوزْد تو سْپِند تُو مَتش تايم پِرفِكتِنغ سْمول دِيتَيلز، صو ناو آي سِت سْتْرِكْت تايمَرز', 'spend time + verb-ing (لا تستخدم to بعدها!).', 'قاعدة ذهبية لإجابة سؤال نقطة الضعف!'],
    ['Public speaking made me nervous early on, so I joined weekly workshops to master it', 'التحدث أمام الجمهور كان يوترني قديماً، لذا انضممت لورش أسبوعية لإتقانه', 'پَبْلِك سْپِيكِنغ مَيد مي نِرفَس إِرلي أون، صو آي جويند وِيكلي وُرْكشوپْس تو ماسْتَر إِت', 'master كفعل تعني يتقن تماماً.', 'made ماضي make.'],
  ],
  interviews_15: [
    ['What makes you confident you won’t miss critical details on big launches?', 'ما الذي يجعلك واثقاً أنك لن تفوت تفاصيل مهمة في الإطلاقات الكبرى؟', 'وات مَيكْس يو كُنفِدَنت يو وونت مِس كْرِتِكال دِيتَيلز أون بِغ لونتْشِز؟', 'won’t = will not.', 'on + launches.'],
    ['I keep written checklists for every stage and verify numbers twice before sending', 'أحتفظ بقوائم تحقق مكتوبة لكل مرحلة وأراجع الأرقام مرتين قبل الإرسال', 'آي كِيپ رِتِن تْشِكلِستس فور إِفري سْتَيج أند فِريفاي نَمبرز تْوايس بيفور سِندِنغ', 'w في written صامتة: رِتِن!', 'twice = مرتين.'],
  ],
  interviews_16: [
    ['How soon could you transition into this role if selected?', 'متى يمكنك الانتقال لهذا الدور الوظيفي إذا تم اختيارك؟', 'هاو سُون كُود يو تْرانسِجَن إِنتو ذِس رول إِف سِلِكتِد؟', 'transition تُنطق تْران-زِ-شَن أو جَن.', 'if selected اختصار لبلاغة المقابلات من if you are selected.'],
    ['I only need one short week to hand over notes neatly, then I’m ready!', 'أحتاج فقط لأسبوع قصير واحد لتسليم ملاحظاتي بأناقة، ثم أنا جاهز تماماً!', 'آي أونلي نِيد وَن شورت وِيك تو هاند أوفر نوتْس نِيتْلي، ذِن آيم رِيدي!', 'neatly = بنظام وترتيب.', 'hand over = تسليم العهدة.'],
  ],
  interviews_17: [
    ['I hope to grow into a senior team lead mentoring junior specialists here', 'أتمنى أن أنمو لأصبح قائد فريق أول يوجه الأخصائيين الجدد هنا', 'آي هوپ تو غْرو إِنتو أ سِينيَر تِيم لِيد مِنتورِنغ جُونيَر سْپِشَلِسْتس هِير', 'senior = ذو خبرة متقدمة؛ junior = مبتدئ.', 'hope to + مصدر.'],
    ['I want to master this field deeply and bring measurable value to your company', 'أريد إتقان هذا المجال بعمق وتقديم قيمة ملموسة لشركتكم طوال مسيرتي', 'آي وونت تو ماسْتَر ذِس فِيلد دِيپْلي أند بْرِنغ مِجَرَبِل فالْيو تو يور كَمپَني', 'measurable تُلفظ "مِ-جَ-رَ-بِل" (قابل للقياس)!', 'deeply = بعمق.'],
  ],
  interviews_18: [
    ['What were your main daily responsibilities in your previous position?', 'ما كانت مسؤولياتك اليومية الرئيسية في وظيفتك السابقة؟', 'وات وِر يور مَين دَيلي رِسپونسِبِلِتِيز إِن يور پْرِيفْيَس پوزِشن؟', 'responsibilities = المسؤوليات والمهام.', 'were لأن المبتدأ جمع.'],
    ['I also tracked vendor quotes and cut response delays nearly in half', 'كما تابعت عروض الموردين وخفضت تأخيرات الردود إلى النصف تقريباً', 'آي أولسو تْراكت فِندَر كْووتْس أند كَت رِسپونس دِلايز نِيرلي إِن هاف', 'qu في quotes تنطق كْو: كْووتْس؛ l في half صامتة.', 'cut ماضيها cut بدون تغيير.'],
  ],
  interviews_19: [
    ['I left peacefully because I achieved my goals there and seek larger challenges', 'تركت بسلام لأنني حققت أهدافي هناك وأبحث عن تحديات أكبر', 'آي لِفت پِيسفُلي بيكوز آي أتْشِيفد ماي غولز ذِير أند سِيك لارجَر تْشالِنجِز', 'seek معناها يبحث ويسعى بجد (تُنطق سِيك).', 'peacefully = بكل ودّ وسلام.'],
    ['Our branch closed regionally, and I’m excited to bring that experience here', 'أغلق فرعنا إقليمياً، وأنا متحمس لجلب تلك الخبرة إلى هنا', 'آور بْرانتْش كْلوزْد رِيجُنَلي، أند آيم إِكْسايتِد تو بْرِنغ ذات إِكْسْپِيريَنس هِير', 'excited + to + مصدر.', 'regionally = على مستوى الإقليم.'],
  ],
  interviews_20: [
    ['What kind of career path attracts you most to this particular job?', 'ما نوع المسار الوظيفي الذي يجذبك أكثر لهذه الوظيفة بالتحديد؟', 'وات كايند أوف كَرِير پاث أتْراكتْس يو موسْت تو ذِس پارتِكْيولَر جوب؟', 'attracts أخذت s لأن kind مفرد.', 'career path = المسار الوظيفي.'],
    ['I want to keep learning from experienced mentors while tackling complex projects', 'أريد مواصلة التعلم من مرشدين خبراء مع خوض مشاريع أكبر وأعقد', 'آي وونت تو كِيپ لِرنِنغ فْروم إِكْسْپِيريَنسْت مِنتورز وايل تاكْلِنغ كومپْلِكس پْروجِكتس', 'tackle معناها يتصدى لمهمة صعبة؛ keep + ing.', 'while + ing.'],
  ],
  interviews_21: [
    ['What happens on mornings when three urgent deadlines hit at the exact same hour?', 'ماذا تفعل في الصباح الذي تتزاحم فيه ثلاثة مواعيد تسليم في نفس الساعة؟', 'وات هاپِنز أون مورنِنغز وِين ثْرِي إِرجِنت دِيدلاينز هِت آت ذا إِغزاكت سَيم آور؟', 'h في hour صامتة؛ hit هنا بمعنى تقع معاً.', 'on + mornings هنا بالجمع للتكرار.'],
    ['I rank tasks by client impact, block distractions, and communicate realistic updates', 'أرتب المهام حسب الأثر على العميل، وأمنع المشتتات، وأبلغ بتحديثات واقعية', 'آي رانك تاسْكس باي كْلايَنت إِمپاكت، بْلوك دِستْراكْشنز، أند كَميونِكَيت رِيَلِستِك أپدَيتس', 'realistic = واقعي ومنطقي.', 'عطف ثلاثة أفعال بالمضارع للعادات الثابتة.'],
  ],
  interviews_22: [
    ['A typical day blends a quick morning stand-up, focused tasks, and client check-ins', 'اليوم المعتاد يمزج اجتماعاً صباحياً سريعاً، ومهاماً مركزة، ومتابعة للعملاء', 'أ تِپِكال دَي بْلِندز أ كْوِك مورنِنغ سْتاند-أپ، فوكَست تاسْكس، أند كْلايَنت تْشِيك-إِنز', 'blends = يمزج؛ focused = مركّز.', 'stand-up = اجتماع وقوف سريع من 10 دقائق.'],
    ['Mornings focus on strategy reviews, while afternoons are dedicated to hands-on team building', 'الصباح يركز على مراجعة الاستراتيجية، والمساء مخصص للعمل العملي مع الفريق', 'مورنِنغز فوكَس أون سْتْراتِجي رِفْيوز، وايل آفترنونز آر دِدِكَيتِد تو هاندز-أون تِيم بِلْدِنغ', 'hands-on = تطبيقي وعملي مباشرة.', 'dedicated to + اسم.'],
  ],
  interviews_23: [
    ['We have a balanced range for this role — I’m flexible and value growth opportunities most', 'لدينا نطاق عادل لهذا الدور — أنا مرن وأقدّر فرص النمو في المقام الأول', 'وِي هاف أ بالَنسْت رَينج فور ذِس رول — آيم فْلِكْسَبِل أند فالْيو غْروث أوپورتْيونِتِيز موسْت', 'range = مدى/نطاق مالي للراتب.', 'most هنا ظرف للتفضيل الأعلى.'],
    ['Based on market standards and my experience, I target something around the industry range', 'بناءً على معايير السوق وخبرتي، أستهدف رقماً ضمن نطاق القطاع المعتاد', 'بَيسْد أون ماركِت سْتاندَردز أند ماي إِكْسْپِيريَنس، آي تارغِت صَمثِنغ أراوند ذا إِندَسْتري رَينج', 'based on = استناداً إلى.', 'market standards = معايير السوق.'],
  ],
  interviews_24: [
    ['Are you holding out for a rigid salary figure or open to the total package?', 'هل تتمسك برقم راتب جامد أم منفتح للحزمة الشاملة من المزايا؟', 'آر يو هولدِنغ آوت فور أ رِجِد سالَري فِغَر أور أوپن تو ذا توتال پاكِج؟', 'package = حزمة الراتب + التأمين + المكافآت.', 'rigid = جامد غير مرن.'],
    ['I look closely at the full compensation package, learning path, and annual performance bonus', 'أنظر باهتمام للحزمة التعويضية الكاملة، ومسار التعلم، ومكافأة الأداء السنوية', 'آي لُوك كْلوسْلي آت ذا فُل كَمپِنسَيشن پاكِج، لِرنِنغ پاث، أند آنْيوال پَرفورمَنس بونَس', 'compensation = التعويض المادي والراتب.', 'closely = عن كثب.'],
  ],
  interviews_25: [
    ['Thank you for coming in today — we enjoyed learning about your projects!', 'شكراً لقدومك اليوم — استمتعنا جداً بالتعرف على مشاريعك!', 'ثانك يو فور كَمِنغ إِن تودَي — وِي إِنجويد لِرنِنغ أباوت يور پْروجِكتس!', 'enjoyed + ing!', 'coming in = الحضور للمكتب.'],
    ['I really enjoyed speaking with everyone here — looking forward to next steps!', 'استمتعت حقاً بالحديث مع الجميع هنا — وأتطلع بشغف للخطوات القادمة!', 'آي رِيلي إِنجويد سْپِيكِنغ وِذ إِفريوَن هِير — لُوكِنغ فورْوَرد تو نِكست سْتِپْس!', 'looking forward to + اسم أو ing (مهم جداً عدم وضع مصدر بدون ing)!', 'خاتمة ودية مثالية.'],
  ],
  interviews_26: [
    ['Could you give us a concrete story of solving a tricky workplace issue?', 'هل تعطينا قصة ملموسة عن حلك لمشكلة صعبة بالعمل؟', 'كُود يو غِف أَس أ كُنكْرِيت سْتوري أوف سولفِنغ أ تْرِكي وُرْكپْلَيس إِشُو؟', 'tricky = دقيق وصعب الحل؛ issue = إِشُو بالشين.', 'concrete هنا تعني ملموس وواقعي وليس إسمنت!'],
    ['Yes — last year shipping delays spiked twenty percent until I redesigned our pickup schedule', 'نعم — العام الماضي قفزت تأخيرات الشحن 20% حتى أعدتُ تصميم جدول الاستلام', 'يِس — لاست يِير شِپِنغ دِلايز سْپايكْت تْوِينتي پِرسِنت أنتِل آي رِيدِزايند آور پِكاپ سْكِجُوَل', 'spiked = ارتفعت فجأة؛ g في redesigned صامتة.', 'until تربط زمنين بالماضي.'],
  ],
  interviews_27: [
    ['Why do you want to join a cloud-first enterprise right now?', 'لماذا تريد الانضمام لشركة تعتمد السحابة أولاً الآن؟', 'واي دو يو وونت تو جوين أ كْلاود-فِرست إِنتَرپْرايز رايت ناو؟', 'join لا يأخذ to.', 'cloud-first صفة حديثة في قطاع التقنية.'],
    ['Because cloud scale lets small focused engineering teams serve millions reliably', 'لأن التوسع السحابي يتيح لفرق هندسية صغيرة مركزة خدمة الملايين بموثوقية', 'بيكوز كْلاود سْكَيل لِتْس سْمول فوكَست إِنجِنِيرِنغ تِيمز سِرف مِلْيَنز رِلايَبْلي', 'lets + مفعول + مصدر بدون to (lets teams serve).', 'reliably = بموثوقية.'],
  ],
  interviews_28: [
    ['Which specific skills on our job posting match your background strongest?', 'ما المهارات المحددة في إعلان وظيفتنا التي تطابق خلفيتك بأقوى شكل؟', 'وِتْش سْپِسِفِك سْكِلز أون آور جوب پوسْتِنغ ماتْش يور باكغراوند سْتْرونغِست؟', 'job posting = إعلان الوظيفة المنشور.', 'skills جمع أخذت match.'],
    ['Client training, bilingual technical docs, and fast QA troubleshooting match right down the list!', 'تدريب العملاء، الوثائق التقنية ثنائية اللغة، وحل الأعطال السريع تطابق القائمة حرفياً!', 'كْلايَنت تْرَينِنغ، بايلِنغوال تِكنِكال دوكس، أند فاسْت كْيو إي تْرابِلشُوتِنغ ماتْش رايت داون ذا لِست!', 'bilingual = ثنائي اللغة.', 'right down the list = بالكامل بنداً ببند.'],
  ],
  interviews_29: [
    ['Have you ever fixed a recurring manual hassle without being asked first?', 'هل سبق لك إصلاح إزعاج يدوي متكرر دون أن يُطلب منك ذلك أولاً؟', 'هاف يو إِفَر فِكْست أ رِكِرِنغ مانْيوال هاسِل وِذاوت بِيِنغ آسْكت فِرست؟', 'without being asked = مبني للمجهول (بدون أن يُطلب منك).', 'hassle = عناء ومشقة متكررة.'],
    ['Yes! Writing that small Python script gave the whole operations desk Friday mornings back', 'نعم! كتابة ذلك السكربت البسيط أعاد لفريق العمليات بأكمله صباح الجمعة مرتاحاً', 'يِس! رايتِنغ ذات سْمول پايْثون سْكْرِپت غَيف ذا هول أوپرَيشنز دِسْك فرايدَي مورنِنغز باك', 'w في writing و whole صامتان!', 'give X back = يُرجع الوقت أو الجهد لصاحبه.'],
  ],
  interviews_30: [
    ['How do we know whether a new hire fits smoothly during probation?', 'كيف نعرف ما إذا كان الموظف الجديد ينسجم بسلاسة خلال فترة التجربة؟', 'هاو دو وِي نو وِذر أ نْيو هايَر فِتْس سْمُوذلي دْيورِنغ پْروبَيشن؟', 'probation = فترة التجربة الأولى (عادة 90 يوماً).', 'whether تكتب w-h-e-t-h-e-r.'],
    ['Clear 30-60-90 day milestones help new hires deliver visible value quickly', 'محطات واضحة لأول 30 و60 و90 يوماً تساعد الجدد على تقديم قيمة ظاهرة سريعاً', 'كْلِير ثِرتي سِكْستي ناينتي دَي مايلْسْتونز هِلپ نْيو هايَرز دِلِفَر فِزَبِل فالْيو كْوِكْلي', 'milestones = مراحل إنجاز رئيسية.', 'help + مفعول + مصدر.'],
  ],
  interviews_31: [
    ['Tell me about a time you strongly disagreed with a colleague on a decision', 'أخبرني عن مرة اختلفت فيها بشدة مع زميل حول قرار عمل', 'تِل مي أباوت أ تايم يو سْتْرونغْلي دِسَأغْرِيد وِذ أ كولِيغ أون أ دِسِجَن', 'ue في colleague صامتة (كولِيغ)؛ disagree يأخذ with.', 'decision = دِسِجن.'],
    ['We kept ego out of the room, tested both prototypes cleanly, and picked what data proved best', 'أبعدنا الأنا جانباً، واختبرنا النموذجين بوضوح، واخترنا ما أثبتته البيانات كأفضل حل', 'وِي كِپْت إِيغو آوت أوف ذا رُوم، تِسْتِد بوث پْروتوتايپْس كْلِينلي، أند پِكت وات دَيتا پْروفد بِست', 'ego = الذات/الأنا؛ tested + picked ماضٍ بسيط.', 'what هنا تعني "الشيء الذي".'],
  ],
  interviews_32: [
    ['Give us an example of quantifiable impact from your recent role', 'أعطنا مثالاً على أثر قابل للقياس الرقمي من وظيفتك الأخيرة', 'غِف أَس آن إِكزامپِل أوف كْوانتِفايَبِل إِمپاكت فْروم يور رِيسَنت رول', 'quantifiable = يمكن قياسه بالأرقام والنسب.', 'an قبل example.'],
    ['And cutting ticket handoffs trimmed average support wait times by half', 'وتقليص نقل التذاكر خفّض متوسط وقت انتظار الدعم إلى النصف', 'أند كَتِنغ تِكِت هاندأوفز تْرِمد أفَرِج سَپورت وِيت تايمز باي هاف', 'trimmed = قلّص؛ l في half صامتة.', 'by half = بمقدار النصف.'],
  ],
  interviews_33: [
    ['Do you prefer strict supervision or collaborative project ownership?', 'هل تفضل الإشراف الصارم أم ملكية المشروع الجماعية؟', 'دو يو پْرِفِر سْتْرِكت سُوپَرفِجَن أور كَلابُرَتِف پْروجِكت أونَرشِپ؟', 'ownership = تحمل الملكية والمسؤولية.', 'prefer + اسم.'],
    ['I thrive when goals are crystal clear, whether owning tasks solo or co-building together', 'أبدع عندما تكون الأهداف واضحة تماماً، سواء بإنجاز مهامي وحدي أو البناء المشترك معاً', 'آي ثْرايف وِين غولز آر كْرِسْتَل كْلِير، وِذر أونِنغ تاسْكس صولو أور كو-بِلْدِنغ توغِذر', 'thrive = يزدهر ويتألق مهنياً (تبدأ بـ "ث": ثْرايف)!', 'co- بناء تعني المشاركة بالبناء.'],
  ],
  interviews_34: [
    ['We use Jira, Notion, and automated Slack alerts across engineering right now', 'نستخدم Jira و Notion وتنبيهات Slack الآلية في الهندسة حالياً', 'وِي يوز جِيرا، نوشن، أند أوتومَيتِد سْلاك ألِرتس أكروس إِنجِنِيرِنغ رايت ناو', 'across = عبر أنحاء القسم.', 'alerts = تنبيهات وإشعارات.'],
    ['Awesome! I already have hands-on experience with Notion docs and workflow triggers', 'ممتاز! لدي أصلاً خبرة عملية في وثائق Notion ومحفزات سير العمل', 'أوصَم! آي أولرِيدي هاف هاندز-أون إِكْسْپِيريَنس وِذ نوشن دوكس أند وُرْكفْلو تْرِغَرز', 'awesome تُنطق أو-صَم (غالبية الحروف الأخيرة صامتة)!', 'experience كخبرة عمل لا تُجمع بـ s.'],
  ],
  interviews_35: [
    ['How do you react when upper management unexpectedly changes the project direction?', 'كيف تتفاعل عندما تغير الإدارة العليا مسار المشروع فجأة؟', 'هاو دو يو رِياكت وِين أپَر مانِجمِنت أنإِكْسْپِكْتِدلي تْشَينجِز ذا پْروجِكت دَيرِكْشن؟', 'unexpectedly = بشكل غير متوقع.', 'react = يستجيب / يتفاعل.'],
    ['I pause to confirm the new success criteria, re-estimate time cleanly, and update everyone fast', 'أتوقف لتأكيد معايير النجاح الجديدة، وأعيد تقدير الوقت بدقة، وأحدّث الجميع سريعاً', 'آي پوز تو كَنفِرم ذا نْيو سَكسِس كْرايتِيريا، رِي-إِسْتِمَيت تايم كْلِينلي، أند أپدَيت إِفريوَن فاسْت', 'criteria جمع criterion وتُنطق كْراي-تِيريا!', 'pause to + مصدر.'],
  ],
  interviews_36: [
    ['We do one skills test, a team chat, and a final offer call within two weeks', 'نجري اختبار مهارات، ودردشة مع الفريق، ومكالمة عرض نهائية خلال أسبوعين', 'وِي دو وَن سْكِلز تِست، أ تِيم تْشات، أند أ فاينَل أوفر كول وِذِن تُو وِيكس', 'within = في غضون مدة أقصاها.', 'one + اسم مركب.'],
    ['Sounds very transparent and well-paced! Thank you for laying that out clearly', 'يبدو شفافاً ومنظماً جداً! شكراً لتوضيحكم ذلك بهذه الدقة', 'صاوندز فِري تْرانسْپِيرَنت أند وِل-پَيسْت! ثانك يو فور لَيِنغ ذات آوت كْلِيرلي', 'lay out = يشرح ويوضح الخطوات بوضوح.', 'well-paced = متزن التوقيت.'],
  ],
  interviews_37: [
    ['How are you tackling any remaining professional growth areas right now?', 'كيف تعالج أي مجالات تطوير مهني متبقية حالياً؟', 'هاو آر يو تاكْلِنغ إِني رِمَينِنغ پْروفِشَنال غْروث إِيرْياز رايت ناو؟', 'tackling = معالجة وتصدي لموضوع.', 'any + اسم جمع أو غير معدود في السؤال.'],
    ['I volunteer to present our bi-weekly team demos so speaking publicly now feels completely natural', 'أتطوع لتقديم عروض فريقنا كل أسبوعين حتى أصبح التحدث أمام الجمهور طبيعياً تماماً لي الآن', 'آي فولَنتِير تو پْرِزِنت آور باي-وِيكلي تِيم دِموز صو سْپِيكِنغ پَبْلِكلي ناو فِيلز كَمپْلِيتْلي ناتْشُرال', 'bi-weekly = كل أسبوعين (أو مرتين بالأسبوع حسب السياق).', 'demos = عروض تجريبية.'],
  ],
  interviews_38: [
    ['Executives make fast budget calls — how do you prep reports for leadership?', 'يتخذ التنفيذيون قرارات ميزانية سريعة — كيف تعد التقارير للإدارة؟', 'إِغزِكْيوتِفز مَيك فاسْت باجِت كولز — هاو دو يو پْرِپ رِپورتس فور لِيدَرشِپ؟', 'executives تُنطق إِغ-زِك-يو-تِفز.', 'make calls هنا معناه يتخذ قرارات!'],
    ['One clean executive summary page backed by verified raw figures attached underneath', 'صفحة ملخص تنفيذي نظيفة واحدة مدعومة بأرقام أولية موثقة ومرفقة بالأسفل', 'وَن كْلِين إِغزِكْيوتِف سَمَري پَيج باكت باي فِرِفايد رو فِغَرز أتاتْشْت أندَرنِيث', 'raw figures = بيانات خام غير محرفة.', 'underneath = بالأسفل تماماً.'],
  ],
  interviews_39: [
    ['Why does this specific senior role catch your eye?', 'لماذا يلفت هذا الدور المتقدم بالتحديد انتباهك؟', 'واي دَز ذِس سْپِسِفِك سِينيَر رول كاتْش يور آي؟', 'catch your eye تعبير جميل معناه "يلفت نظرك ويجذبك".', 'eye تُلفظ آي.'],
    ['Because scaling reliable cloud operations across regions matches where I want to spend the next decade', 'لأن توسيع عمليات السحابة الموثوقة إقليمياً يطابق المكان الذي أريد استثمار عقدي القادم فيه', 'بيكوز سْكَيلِنغ رِلايَبِل كْلاود أوپرَيشنز أكروس رِيجَنز ماتْشِز وِير آي وونت تو سْپِند ذا نِكست دِيكَيد', 'decade = عشر سنوات (عقد من الزمن) وتلفظ دِ-كَيد.', 'matches بالمفرد لأن scaling مفرد.'],
  ],
  interviews_40: [
    ['Wait — what happens if a launch breaks at ten PM on a Thursday?', 'انتظر — ماذا يحدث لو تعطل الإطلاق الساعة العاشرة ليلاً يوم الخميس؟', 'وِيت — وات هاپِنز إِف أ لونتْش بْرَيكس آت تِن پِي إِم أون أ ثُرزدَي؟', 'on + يوم week حتى مع كلمة a.', 'breaks بالمفرد.'],
    ['If production needs stability, I stay calm, roll back safely, and protect customer trust', 'إذا احتاج الإنتاج للثبات، أبقى هادئاً، وأتراجع للنسخة السليمة بأمان، وأحمي ثقة العميل', 'إِف پْرودَكْشن نِيدز سْتَبِلِتي، آي سْتَي كام، رول باك سَيفْلي، أند پْروتِكت كَسْتَمَر تْرَست', 'roll back = إرجاع النظام لآخر نسخة مستقرة فوراً.', 'l في calm صامتة.'],
  ],
  interviews_41: [
    ['How do you organize complex behavioral answers so interviewers follow easily?', 'كيف تنظم الإجابات السلوكية المعقدة حتى يتابع المحاورون بسهولة؟', 'هاو دو يو أورغَنايز كومپْلِكس بِهَيفْيُرال آنسَرز صو إِنتَرفْيوَرز فولو إِيزِلي؟', 'w في answers صامتة!', 'behavioral = سلوكية متعلقة بمواقف العمل السابقة.'],
    ['Setting the scene fast, stating my action clearly, and highlighting the measurable result', 'رسم المشهد سريعاً، ذكر خطوتي بوضوح، وإبراز النتيجة القابلة للقياس', 'سِتِنغ ذا سِين فاسْت، سْتَيتِنغ ماي آكْشن كْلِيرلي، أند هايلايتِنغ ذا مِجَرَبِل رِزَلت', 'c في scene صامتة: سِين!', 'setting, stating, highlighting متوازنة جميعها بصيغة الـ ing.'],
  ],
  interviews_42: [
    ['Tell me about your proudest project leadership achievement so far', 'حدثني عن أكثر إنجاز قيادي تفخر به في مشاريعك حتى الآن', 'تِل مي أباوت يور پْراودِسْت پْروجِكت لِيدَرشِپ أتْشِيفمِنت صو فار', 'achievement = إنجاز ملموس (تلفظ أ-تْشِيف-مِنت).', 'so far = حتى يومنا هذا.'],
    ['Aligning support, finance, and dev teams on one shared checklist cut weekly overtime sharply', 'توحيد الدعم والمالية والمطورين على قائمة تحقق واحدة قلّص العمل الإضافي الأسبوعي بحدة', 'ألاينِنغ سَپورت، فاينانس، أند دِف تِيمز أون وَن شِيرد تْشِكلِست كَت وِيكلي أوفَرتايم شارپْلي', 'g في aligning صامتة: أ-لاينِنغ!', 'cut ماضيها cut.'],
  ],
  interviews_43: [
    ['Junior engineers often feel overwhelmed early — what support system do you offer?', 'المهندسون المبتدئون غالباً ما يشعرون بالرهبة بالبداية — ما نظام الدعم لديكم؟', 'جُونيَر إِنجِنِيرز أوفِن فِيل أوفَروِلمد إِرلي — وات سَپورت سِسْتِم دو يو أوفر؟', 'overwhelmed = غارق ومنهك بالضغط؛ t في often خفيفة.', 'early = في بداية التحاقهم.'],
    ['We pair every newcomer with a dedicated senior buddy and fund annual learning credits', 'نربط كل موظف جديد بزميل خبير مخصص ونمول رصيد تعليم سنوي له', 'وِي پِير إِفري نْيوكَمَر وِذ أ دِدِكَيتِد سِينيَر بَدي أند فَنْد آنْيوال لِرنِنغ كْرِيدِتس', 'buddy = رفيق وزميل داعم.', 'every + اسم مفرد.'],
  ],
  interviews_44: [
    ['When budgets clash with executive wishes, what anchors your recommendation?', 'عندما تصطدم الميزانيات برغبات الإدارة، ما الذي يثبت توصيتك؟', 'وِين باجِتس كْلاش وِذ إِغزِكْيوتِف وِشِز، وات آنكَرز يور رِكَمِندَيشن؟', 'ch في anchor تُنطق "ك": آن-كَر (مرساة/أساس)!', 'clash with = يتصادم مع.'],
    ['Running clean A/B trials proved one path doubled sign-ups cleanly without extra ad spend', 'إجراء تجارب A/B دقيقة أثبت أن مساراً واحداً ضاعف التسجيلات نظيفاً دون إنفاق إعلاني إضافي', 'رَنِنغ كْلِين إي بِي تْرايَلز پْروفد وَن پاث دَبِلد ساين-أپس كْلِينلي وِذاوت إِكْسْترا آد سْپِند', 'trials = تجارب علمية/تجارية؛ spend هنا اسم للميزانية.', 'without + اسم.'],
  ],
  interviews_45: [
    ['Stakeholders often pull projects in three directions — how did you keep alignment?', 'غالباً ما يسحب أصحاب المصلحة المشاريع لثلاث جهات — كيف حافظت على التوافق؟', 'سْتَيكهولدَرز أوفِن پُل پْروجِكتس إِن ثْرِي دَيرِكْشنز — هاو دِد يو كِيپ ألاينْمِنت؟', 'g في alignment صامتة!', 'pull in directions = يشتت التوجه.'],
    ['Weekly demo check-ins kept everyone honest on trade-offs and delivered ahead of launch day', 'لقاءات العرض الأسبوعية أبقت الجميع صريحين حول البدائل وأنجزت قبل يوم الإطلاق', 'وِيكلي دِمو تْشِيك-إِنز كِپْت إِفريوَن أونِسْت أون تْرَيد-أوفز أند دِلِفَرد أهيد أوف لونتْش دَي', 'h في honest صامتة: أونِسْت!', 'trade-offs = الموازنة والتضحيات بين الخيارات.'],
  ],
  interviews_46: [
    ['This senior role owns architecture and roadmap — you will shape our technical direction directly', 'هذا الدور المتقدم يمتلك البنية وخارطة الطريق — ستصوغ توجهنا التقني مباشرة', 'ذِس سِينيَر رول أونز آركِتِكْتْشَر أند رودماپ — يو وِل شَيب آور تِكنِكال دَيرِكْشن دَيرِكْتلي', 'ch في architecture تُنطق "ك": آركِ-تِك-تْشَر!', 'owns = يمتلك ويدير بالكامل.'],
    ['Excellent — balancing autonomous execution with clear leadership check-ins fits how I thrive!', 'ممتاز — الموازنة بين التنفيذ المستقل والمتابعة الواضحة مع الإدارة يناسب أسلوب تألقي!', 'إِكْسِلَنت — بالَنسِنغ أوتونَمَس إِغزِكْيوشن وِذ كْلِير لِيدَرشِپ تْشِيك-إِنز فِتْس هاو آي ثْرايف!', 'autonomous = مستقل الذات بالقرار.', 'fits بالمفرد لأن balancing مفرد.'],
  ],
  interviews_47: [
    ['Tell me about rescuing a project that looked completely off track', 'حدّثني عن إنقاذك لمشروع بدا خارجاً عن مساره بالكامل', 'تِل مي أباوت رِسْكيوئِنغ أ پْروجِكت ذات لُوكْت كَمپْلِيتْلي أوف تْراك', 'rescue تعني ينقذ وتُنطق رِس-كْيو.', 'off track = حاد عن المسار الصحيح.'],
    ['Auditing wasted ad spend and rewriting onboarding raised conversion thirty-five percent cleanly', 'مراجعة الإنفاق الإعلاني المهدور وإعادة كتابة الإدماج رفعا التحويل 35% بسلاسة', 'أودِتِنغ وَيسْتِد آد سْپِند أند رِيرايتِنغ أونبوردِنغ رَيزْد كَنفِرْجَن ثِرتي-فايف پِرسِنت كْلِينلي', 'conversion = تحول الزائر إلى عميل يدفع.', 'wasted = مُهدر.'],
  ],
  interviews_48: [
    ['Anyone can code smoothly on calm days — what happens during real incidents?', 'الجميع يعمل بسلاسة في الأيام الهادئة — ماذا يحدث وقت الأزمات الحقيقية؟', 'إِنيوَن كان كود سْمُوذلي أون كام دَيز — وات هاپِنز دْيورِنغ رِيَل إِنسِدِنتس؟', 'incident = حادثة أو طارئ تقني؛ l في calm صامتة.', 'during + اسم الحدث.'],
    ['Keeping clients calmly briefed every thirty minutes retains trust even during tough outages', 'إبقاء العملاء مطلعين بهدوء كل 30 دقيقة يحفظ الثقة حتى خلال الأعطال القاسية', 'كِيپِنغ كْلايَنتْس كامْلي بْرِيفت إِفري ثِرتي مِنتْس رِتَينز تْرَست إِيفِن دْيورِنغ تَف آوتِجِز', 'gh في tough تُلفظ F: تَف! l في calmly صامتة!', 'retains = يحتفظ بـ.'],
  ],
  interviews_49: [
    ['Proactive problem ownership and crisp cross-team communication stand out immediately', 'تحمل ملكية المشكلة استباقياً والتواصل الواضح بين الفرق يبرزان فوراً', 'پْرواكْتِف پْروبْلِم أونَرشِپ أند كْرِسْپ كْروس-تِيم كَميونِكَيشن سْتاند آوت إِيمِيدْيَتْلي', 'crisp هنا تعني دقيق ومنعش وواضح.', 'stand out = يتميز ويبرز.'],
    ['Our A-players anticipate blockers days early and lift teammates quietly around them', 'نجومنا يستشرفون العقبات قبل أيام ويرفعون مستوى زملائهم بهدوء حولهم', 'آور إي-پْلَيَرز أنتِسِپَيت بْلوكَرْز دَيز إِرلي أند لِفت تِيمْمَيتْس كْوايَتْلي أراوند ذِم', 'anticipate = يتوقع قبل الحدوث.', 'around them = المحيطون بهم.'],
  ],
  interviews_50: [
    ['We will follow up early next week with our decision — thanks again for coming!', 'سنتواصل معك بداية الأسبوع القادم بقرارنا — شكراً مجدداً لحضورك!', 'وِي وِل فولو أپ إِرلي نِكست وِيك وِذ آور دِسِجَن — ثانكْس أغَين فور كَمِنغ!', 'follow up = يتابع النتيجة بعد اللقاء.', 'early next week لا يأخذ أداة تعريف.'],
    ['I truly appreciate your time and remain excited about making a real impact with you', 'أقدر وقتكم بصدق وما زلت متحمساً لصنع أثر حقيقي معكم', 'آي تْرولي أپْرِيشيَيت يور تايم أند رِمَين إِكْسايتِد أباوت مَيكِنغ أ رِيَل إِمپاكت وِذ يو', 'remain + صفة (excited).', 'about + verb-ing (making).'],
  ],
};

export const AIRPORTS_DIALOGUES: Record<string, DialogueCompanion> = {
  airports_01: [
    ['Take highway exit 9 — the international terminal is twenty minutes straight ahead', 'اسلك مخرج الطريق السريع 9 — الصالة الدولية بعد 20 دقيقة للأمام مباشرة', 'تَيك هايْوَي إِكْزِت ناين — ذا إِنتَرناشَنال تِرمِنَل إِز تْوِينتي مِنتْس سْتْرَيت أهيد', 'gh في highway و straight صامتان!', 'exit + رقم بدون أداة.'],
    ['Are you flying from Terminal 1 or Terminal 2?', 'هل تطير من صالة الركاب 1 أم صالة الركاب 2؟', 'آر يو فْلايِنغ فْروم تِرمِنَل وَن أور تِرمِنَل تُو؟', 'سؤال يطرحه سائق التاكسي فوراً عند قولك للمطار!', 'Terminal + رقم.'],
  ],
  airports_02: [
    ['Good morning! May I see your passport and booking confirmation, please?', 'صباح الخير! هل لي برؤية جواز سفرك وتأكيد الحجز من فضلك؟', 'غُود مورنِنغ! مَي آي سِي يور پاسپورت أند بُوكِنغ كَنفِرمَيشن، پْلِيز؟', 'May I ألطف صيغة إذن في المطارات.', 'confirmation = تأكيد التذكرة.'],
    ['Thank you! Keep your passport open to the photo page at security too', 'شكراً لك! أبقِ جوازك مفتوحاً على صفحة الصورة عند التفتيش الأمني أيضاً', 'ثانك يو! كِيپ يور پاسپورت أوپن تو ذا فوتو پَيج آت سِكْيورِتي تُو', 'keep + مفعول + صفة (open).', 'at security = عند نقطة الأمن.'],
  ],
  airports_03: [
    ['Walk past gate B and look for row six on your left — right under the blue screens', 'تجاوز البوابة B وابحث عن الصف السادس على يسارك — تحت الشاشات الزرقاء', 'ووك پاسْت غَيت بِي أند لُوك فور رو سِكْس أون يور لِفت — رايت أندَر ذا بْلُو سْكْرِينز', 'l في walk صامتة؛ row معناها صف المكاتب.', 'on your left = على يسارك.'],
    ['Bag drop for your airline is at counters twelve through eighteen straight ahead', 'تسليم الحقائب لشركة طيرانك في الكاونترات 12 إلى 18 للأمام مباشرة', 'باغ دْروپ فور يور إيرلاين إِز آت كاونتَرز تْوِلف ثْرو إِيتِين سْتْرَيت أهيد', 'bag drop = تسليم الحقائب المسجلة مسبقاً أونلاين.', 'through بمعنى "إلى غاية" شاملة.'],
  ],
  airports_04: [
    ['Thank you — please place your suitcase on the scale next to you', 'شكراً — من فضلك ضع حقيبتك على الميزان بجانبك', 'ثانك يو — پْلِيز پْلَيس يور سُوتْكَيس أون ذا سْكَيل نِكست تو يو', 'scale = ميزان الأمتعة؛ suitcase: سُوت-كَيس.', 'next to = بجانب.'],
    ['Perfect! Here is your boarding pass — boarding begins at nine-fifteen sharp', 'ممتاز! تفضل بطاقة الصعود — يبدأ الصعود في 9:15 تماماً', 'پِرفِكت! هِير إِز يور بوردِنغ پاس — بوردِنغ بِغِنز آت ناين-فِفتِين شارپ', 'boarding pass = بطاقة صعود الطائرة.', 'begins بالمضارع لجداول الرحلات الثابتة.'],
  ],
  airports_05: [
    ['Look on your boarding pass — it leaves from Gate B14 downstairs', 'انظر إلى بطاقة الصعود — تقلع من البوابة B14 في الطابق السفلي', 'لُوك أون يور بوردِنغ پاس — إِت لِيفز فْروم غَيت بِي فورتِين داونْسْتِيرز', 'downstairs = الطابق الأدنى، عكسها upstairs.', 'from + Gate + الرقم.'],
    ['Check the yellow Departures screen — gates sometimes switch twenty minutes out', 'تفقد شاشة المغادرون الصفراء — تتغير البوابات أحياناً قبل 20 دقيقة', 'تْشِيك ذا يِلو دِپارتْشَرز سْكْرِين — غَيتس صَمْتايمز سْوِتْش تْوِينتي مِنتْس آوت', 'departures = المغادرة (تُلفظ دِ-پارتْ-شَرز).', 'gates جمع بدون s في switch.'],
  ],
  airports_06: [
    ['How many bags are you checking into the cargo hold today?', 'كم حقيبة ستشحن في مخزن الطائرة اليوم؟', 'هاو مِني باغز آر يو تْشِيكِنغ إِنتو ذا كارغو هولد تودَي؟', 'checking in = شحن الحقيبة الكبيرة، carry-on = الحقيبة المحمولة معك.', 'many للجمع المعدود (bags).'],
    ['Just one big bag checked under the plane, plus this backpack inside the cabin', 'فقط حقيبة كبيرة واحدة مشحونة تحت الطائرة، مع حقيبة الظهر هذه داخل المقصورة', 'جَست وَن بِغ باغ تْشِيكت أندَر ذا پْلَين، پْلَس ذِس باكْپاك إِنْسايد ذا كابِن', 'plus = بالإضافة إلى.', 'cabin = مقصورة الركاب.'],
  ],
  airports_07: [
    ['What time does your flight take off today?', 'في أي ساعة تقلع رحلتك اليوم؟', 'وات تايم دَز يور فْلايت تَيك أوف تودَي؟', 'take off = تقلع الطائرة؛ land = تهبط.', 'gh في flight صامتة.'],
    ['Boarding opens at nine-twenty and takeoff is at ten AM sharp', 'يفتح الصعود في 9:20 والإقلاع في العاشرة صباحاً تماماً', 'بوردِنغ أوپِنز آت ناين-تْوِينتي أند تَيكوف إِز آت تِن إي إِم شارپ', 'takeoff كلمة واحدة عندما تأتي اسماً.', 'at قبل كل وقت محدد.'],
  ],
  airports_08: [
    ['Follow the green signs straight past passport control to reach the curb', 'اتبع اللافتات الخضراء مباشرة بعد الجوازات لتصل إلى رصيف التاكسي', 'فولو ذا غْرِين ساينْز سْتْرَيت پاسْت پاسپورت كَنتْرول تو رِيتْش ذا كِرب', 'g في signs صامتة؛ b في curb واضحة (رصيف السيارات بالمطار).', 'reach لا يأخذ to.'],
    ['Turn left after baggage claim — taxis and city trains wait right outside those doors', 'انعطف يساراً بعد استلام الحقائب — التكاسي وقطار المدينة تنتظر خارج تلك الأبواب مباشرة', 'تِرن لِفت آفتر باغِج كْلَيم — تاكْسِيز أند سِتي تْرَينز وِيت رايت آوتسايد ذوز دورز', 'wait بدون s لأن الفاعل جمع (تاكسي وقطارات).', 'those للجمع البعيد.'],
  ],
  airports_09: [
    ['Yes! Boarding starts smoothly on schedule at gate seven', 'نعم! يبدأ الصعود بسلاسة في الموعد المحدد عند البوابة السابعة', 'يِس! بوردِنغ سْتارتس سْمُوذلي أون سْكِجُوَل آت غَيت سِفِن', 'on schedule = طبقاً للجدول بدون أي تأخير.', 'at قبل Gate.'],
    ['Notice says a short twenty-minute delay because the incoming aircraft arrived late', 'التنبيه يذكر تأخيراً قصيراً لـ 20 دقيقة لأن الطائرة القادمة وصلت متأخرة', 'نوتِس سَيز أ شورت تْوِينتي-مِنت دِلاي بيكوز ذا إِنكَمِنغ إيركْرافت أرايفت لَيت', 'says تُلفظ "سِز" بالفتحة القصيرة!', 'aircraft مفردها وجمعها aircraft بلا s!'],
  ],
  airports_10: [
    ['Excuse me, where should passengers wait for the Istanbul flight?', 'لو سمحت، أين ينبغي أن ينتظر المسافرون لرحلة إسطنبول؟', 'إِكسكيوز مي، وِير شُود پَاسِنجَرز وِيت فور ذا إِسْتانبُول فْلايت؟', 'wait for = ينتظر شخصاً أو رحلة.', 'l في should صامتة.'],
    ['Grab a coffee near gate five — they will call zone one in fifteen minutes', 'خذ قهوة قرب البوابة 5 — سينادون المجموعة الأولى بعد 15 دقيقة', 'غْراب أ كوفي نِير غَيت فايف — ذَي وِل كول زون وَن إِن فِفتِين مِنتْس', 'zone / group = مجموعات الصعود المنظمة في الطابور.', 'in + مدة = بعد مرورها.'],
  ],
  airports_11: [
    ['Would you prefer a window seat or an aisle seat near the front?', 'هل تفضل مقعداً عند النافذة أم عند الممر قرب المقدمة؟', 'وُود يو پْرِفِر أ وِندو سِيت أور آن آيل سِيت نِير ذا فْرَنت؟', 's في aisle صامتة: آيل! لذلك أخذت an.', 'near the front = في الصفوف الأمامية.'],
    ['Window seat 14A is open — you will have a great view of the clouds!', 'المقعد 14A بجانب النافذة متاح — ستستمتع بإطلالة رائعة على الغيوم!', 'وِندو سِيت فورتِين إي إِز أوپِن — يو وِل هاف أ غْرَيت فْيو أوف ذا كْلاودز!', 'view تُلفظ فْيو.', '14A يقرأ الرقم ثم الحرف.'],
  ],
  airports_12: [
    ['Yes, step right up and lift your big bag onto the belt, please', 'نعم، تقدم هنا وارفع حقيبتك الكبيرة على السير، من فضلك', 'يِس، سْتِپ رايت أپ أند لِفت يور بِغ باغ أونتو ذا بِلت، پْلِيز', 'step up = تقدم للأمام.', 'onto = نحو أعلى السطح.'],
    ['This lane is only for Business Class — Economy bag drop is two counters left', 'هذا المسار لدرجة الأعمال فقط — شحن الدرجة السياحية بعد كاونترين لليسار', 'ذِس لَين إِز أونلي فور بِزنِس كْلاس — إِيكونُمي باغ دْروپ إِز تُو كاونتَرز لِفت', 'business بمقطعين: بِز-نِس!', 'two counters left = على بعد شباكين يساراً.'],
  ],
  airports_13: [
    ['It reads twenty-two point five kilos — half a kilo over our standard twenty limit!', 'يقرأ 22.5 كيلو — زائد بنصف كيلو عن الحد المعتاد عشرين!', 'إِت رِيدز تْوِينتي-تُو پوينت فايف كِيلوز — هاف أ كِيلو أوفر آور سْتاندَرد تْوِينتي لِمِت!', 'reads هنا للميزان تعني "يظهر الرقم"؛ l في half صامتة.', 'point = فاصلة عشرية في الأرقام الإنجليزية.'],
    ['You are totally safe — twenty-one kilos is well inside your twenty-three allowance!', 'أنت في السليم تماماً — 21 كيلو أقل بكثير من الحد المسموح 23!', 'يو آر توتَلي سَيف — تْوِينتي-وَن كِيلوز إِز وِل إِنْسايد يور تْوِينتي-ثْرِي ألاوِنس!', 'allowance = الوزن المجاني المسموح به.', '21 كيلو كوزن إجمالي يعامل معاملة الجمع في الأرقام المتعددة.'],
  ],
  airports_14: [
    ['It is twenty-five dollars per extra kilo at the counter — cheaper online beforehand!', '25 دولاراً للكيلو الزائد عند الكاونتر — وأرخص لو حُجز أونلاين مسبقاً!', 'إِتْس تْوِينتي-فايف دولَرز پِر إِكْسْترا كِيلو آت ذا كاونتَر — تْشِيپَر أونلاين بيفورهاند!', 'beforehand = مسبقاً قبل السفر.', 'ch في cheaper تُنطق "تْش".'],
    ['Flat fee of fifty dollars for an overweight bag up to thirty-two kilos total', 'رسم ثابت قدره 50 دولاراً للحقيبة الزائدة حتى إجمالي 32 كيلو', 'فْلات فْي أوف فِفتي دولَرز فور آن أوفَروَيت باغ أپ تو ثِرتي-تُو كِيلوز توتال', 'flat fee = سعر مقطوع ثابت.', 'gh في weight صامتة.'],
  ],
  airports_15: [
    ['At domestic lanes you can keep them on unless you wear heavy boots', 'في المسارات الداخلية يمكنك إبقاء الحذاء إلا إذا ارتديت جزمة ثقيلة', 'آت دَمِسْتِك لَينز يو كان كِيپ ذِم أون أنلِس يو وِير هِفي بُوتس', 'domestic = رحلات داخلية، international = رحلات دولية.', 'boots = حذاء طويل الساق.'],
    ['Yes, please put your shoes, belt, and jacket neatly into a grey plastic tray', 'نعم، ضع حذاءك وحزامك وسترتك بنظام في صينية بلاستيكية رمادية', 'يِس، پْلِيز پُت يور شُوز، بِلت، أند جاكِت نِيتْلي إِنتو أ غْرَي پْلاستِك تْرَي', 'tray = سلة/صينية الفحص بالأشعة.', 'neatly = بترتيب.'],
  ],
  airports_16: [
    ['Wait, should I leave my charger and laptop inside my backpack for X-ray?', 'انتظر، هل أترك شاحني واللابتوب داخل الحقيبة لجهاز الأشعة؟', 'وِيت، شُود آي لِيف ماي تْشارجَر أند لاپتوپ إِنْسايد ماي باكْپاك فور إِكْس-رَي؟', 'l في should صامتة.', 'inside + المكان.'],
    ['Put electronics in their own separate bin and keep liquids under 100ml in a clear zip bag', 'ضع الإلكترونيات في سلة مستقلة والسوائل تحت 100 مل في كيس شفاف بسحّاب', 'پُت إِلِكترونِكس إِن ذِير أون سِپَرِت بِن أند كِيپ لِكْوِدز أندَر وَن هَندْرِد مِل إِن أ كْلِير زِپ باغ', 'separate تُنطق سِ-پَ-رِت.', 'clear = شفاف هنا وليس واضحاً فقط.'],
  ],
  airports_17: [
    ['Walk straight down that escalator and follow the "All Passports" blue signs', 'انزل مباشرة عبر ذلك السلم الكهربائي واتبع لافتات "كل الجوازات" الزرقاء', 'ووك سْتْرَيت داون ذات إِسْكَلايتَر أند فولو ذا "أول پاسپورتس" بْلُو ساينْز', 'escalator = الدرج الكهربائي المتحرك؛ g في signs صامتة.', 'l في walk صامتة.'],
    ['International gates have automated e-gates right on the left for biometric passports', 'البوابات الدولية فيها بوابات إلكترونية آلية على اليسار للجوازات البيومترية', 'إِنتَرناشَنال غَيتس هاف أوتومَيتِد إِي-غَيتس رايت أون ذا لِفت فور بايومِتْرِك پاسپورتس', 'biometric = يحتوي شريحة البصمة والصورة.', 'automated = أوتوماتيكي ذكي.'],
  ],
  airports_18: [
    ['Good morning! What is the main purpose of your trip here today?', 'صباح الخير! ما الغرض الرئيسي من رحلتك هنا اليوم؟', 'غُود مورنِنغ! وات إِز ذا مَين پِرپَس أوف يور تْرِپ هِير تودَي؟', 'purpose = الغاية/الهدف (تُلفظ پِر-پَس).', 'سؤال ضابط الجوازات الرسمي الأول.'],
    ['I am attending a three-day medical physics conference and returning Sunday', 'أنا أحضر مؤتمراً للفيزياء الطبية لمدة ثلاثة أيام وسأعود الأحد', 'آي آم أتِندِنغ أ ثْرِي-دَي مِدِكال فِزِكس كونفْرَنس أند رِتِرنِنغ صَندَي', 'three-day بدون s كصفة!', 'conference = مؤتمر.'],
  ],
  airports_19: [
    ['How long do you plan to stay, and where will you be staying?', 'كم تنوي البقاء، وأين ستقيم؟', 'هاو لونغ دو يو پْلان تو سْتَي، أند وِير وِل يو بي سْتَيِنغ؟', 'will + be + ing للمستقبل المستمر المهذب في الأسئلة!', 'plan to + مصدر.'],
    ['Only ten days at the Hilton downtown — here is my return flight confirmation', 'فقط عشرة أيام في فندق هيلتون بوسط المدينة — تفضل تأكيد رحلة عودتي', 'أونلي تِن دَيز آت ذا هِلتون داونتاون — هِير إِز ماي رِتِرن فْلايت كَنفِرمَيشن', 'downtown لا تأخذ حرف الجر in أو to قبلها غالباً.', 'return flight = رحلة العودة.'],
  ],
  airports_20: [
    ['Take the express shuttle train right past duty-free — it is gate D19', 'اركب القطار السريع الداخلي بعد السوق الحرة مباشرة — إنها البوابة D19', 'تَيك ذا إِكْسْپْرِس شَتِل تْرَين رايت پاسْت دْيوتي-فْرِي — إِتْس غَيت دِي ناينتِين', 'shuttle train = قطار نقل الركاب بين صالات المطار.', 'take مع المواصلات دائماً.'],
    ['Just five minutes away! Turn right after passport control toward gates C1 through C12', 'على بعد خمس دقائق فقط! انعطف يميناً بعد الجوازات نحو البوابات C1 إلى C12', 'جَست فايف مِنتْس أواي! تِرن رايت آفتر پاسپورت كَنتْرول تَوورد غَيتس سِي وَن ثْرو سِي تْوِلف', 'toward تُلفظ تُ-وُورد (نحو/باتجاه).', 'minutes away = على بُعد كذا دقيقة مشياً.'],
  ],
  airports_21: [
    ['Wait, should we head straight to gate twelve now or grab water first?', 'انتظر، هل نتوجه للبوابة 12 الآن أم نشتري ماءً أولاً؟', 'وِيت، شُود وِي هِد سْتْرَيت تو غَيت تْوِلف ناو أور غْراب ووتر فِرست؟', 'head to = يتجه نحو.', 'l في should صامتة.'],
    ['Let’s go right now! They already announced final call for Group A!', 'لنتحرك الآن فوراً! أعلنوا للتو النداء الأخير للمجموعة A!', 'لِتْس غو رايت ناو! ذَي أولرِيدي أناونسْت فاينَل كول فور غْروپ إي!', 'final call = النداء الأخير قبل إغلاق البوابة!', 'already + ماضٍ بسيط.'],
  ],
  airports_22: [
    ['Walk thirty meters past security on your right — open twenty-four hours!', 'امشِ ثلاثين متراً بعد الأمن على يمينك — مفتوحة 24 ساعة!', 'ووك ثِرتي مِيتَرز پاسْت سِكْيورِتي أون يور رايت — أوپن تْوِينتي-فور آورز!', 'h في hours صامتة؛ l في walk صامتة.', 'on your right = على يمينك.'],
    ['Right in the center hall — look for perfumes, chocolates, and tax-free electronics', 'في الصالة الوسطى تماماً — ابحث عن العطور والشوكولاتة والإلكترونيات المعفاة', 'رايت إِن ذا سِنتَر هول — لُوك فور پَرفْيُومز، تْشوكْلِتْس، أند تاكس-فْرِي إِلِكترونِكس', 'chocolate تُلفظ "تْشوك-لِت" بمقطعين فقط، وليس تشوكو-ليت!', 'tax-free = معفى من الضريبة.'],
  ],
  airports_23: [
    ['Oh no! Do they know when the new departure gate opens?', 'يا إلهي! هل يعرفون متى تفتح بوابة المغادرة الجديدة؟', 'أوه نو! دو ذَي نو وِين ذا نْيو دِپارتْشَر غَيت أوپِنز؟', 'k في know صامتة!', 'opens بالمضارع البسيط للجدول الزمني.'],
    ['The airline gave every passenger a fifteen-dollar meal voucher while we wait!', 'أعطت شركة الطيران كل مسافر قسيمة طعام بـ 15 دولاراً أثناء انتظارنا!', 'ذا إيرلاين غَيف إِفري پاسِنجَر أ فِفتِين-دولَر مِيل فاوتْشَر وايل وِي وِيت!', 'voucher تُنطق فاوتْ-شَر؛ every + مفرد.', 'fifteen-dollar بدون s كصفة!'],
  ],
  airports_24: [
    ['Of course! Are you feeling chilly near the window seat?', 'بالتأكيد! هل تشعر بالبرد قرب مقعد النافذة؟', 'أوف كورس! آر يو فِيلِنغ تْشِلي نِير ذا وِندو سِيت؟', 'chilly = بارد قليلاً (تْشِلي).', 'نستخدم feel + صفة.'],
    ['Here you go — headphones work cleanly on the backrest screen movies too!', 'تفضل — السماعات تعمل بوضوح على أفلام شاشة المقعد أمامك أيضاً!', 'هِير يو غو — هِدفونز وُرْك كْلِينلي أون ذا باكْرِسْت سْكْرِين مُوفِيز تُو!', 'headphones تأخذ الفعل work بدون s لأنها جمع!', 'backrest = مسند ظهر المقعد الأمامي.'],
  ],
  airports_25: [
    ['Did the captain already illuminate the seatbelt light?', 'هل أضاء القبطان إشارة حزام الأمان بالفعل؟', 'دِد ذا كاپْتِن أولرِيدي إِلومِنَيت ذا سِيتبِلت لايت؟', 'illuminate تعني يُضيء (وتنطق إِ-لُو-مِ-نَيت).', 'gh في light صامتة.'],
    ['Yes — keep your tray table stowed and seat upright until we cruise smoothly', 'نعم — أبقِ طاولة الطعام مطوية والمقعد مستقيماً حتى نحلق بسلاسة', 'يِس — كِيپ يور تْرَي تَيبِل سْتود أند سِيت أپْرايت أنتِل وِي كْرُوز سْمُوذلي', 'stow = يطوي ويخزّن الطاولة بمكانها؛ gh في upright صامتة!', 'cruise = التحليق المستقر بالجو.'],
  ],
  airports_26: [
    ['Take the escalator downstairs after passport control — look for Carousel 5!', 'انزل بالسلم الكهربائي للأسفل بعد الجوازات — ابحث عن الحزام رقم 5!', 'تَيك ذا إِسْكَلايتَر داونْسْتِيرز آفتر پاسپورت كَنتْرول — لُوك فور كاروسِل فايف!', 'carousel = الحزام الدوار لاستلام الحقائب (كا-رو-سِل)!', 'downstairs بدون حرف الجر to.'],
    ['Right past those glass sliding doors — check screens above each belt for your flight', 'بعد تلك الأبواب الزجاجية المنزلقة مباشرة — تفقد الشاشات فوق كل حزام لرحلتك', 'رايت پاسْت ذوز غْلاس سْلايدِنغ دورز — تْشِيك سْكْرِينز أَبَف إِيتْش بِلت فور يور فْلايت', 'each + مفرد (each belt).', 'sliding = منزلق.'],
  ],
  airports_27: [
    ['Hold on — did you check the oversized luggage counter around the corner?', 'انتظر — هل تفقدت كاونتر الحقائب ذات الحجم الكبير عند الزاوية؟', 'هولد أون — دِد يو تْشِيك ذا أوفَرسايزْد لاغِج كاونتَر أراوند ذا كورنَر؟', 'oversized = كبير الحجم عن المعتاد كالعربات والآلات.', 'luggage غير معدود لا يُجمع.'],
    ['Wait — all bags finished unloading! Take your claim tag to the airline desk right now', 'انتظر — انتهى تفريغ كل الحقائب! خذ ملصق التذكرة لمكتب شركة الطيران حالاً', 'وِيت — أول باغز فِنِشْت أنلودِنغ! تَيك يور كْلَيم تاغ تو ذا إيرلاين دِسْك رايت ناو', 'finish + verb-ing (finished unloading)!', 'claim tag = إيصال الحقيبة المطبوع.'],
  ],
  airports_28: [
    ['Right next to carousel seven with the orange "Baggage Assistance" sign', 'بجانب الحزام رقم 7 مباشرة تحت اللافتة البرتقالية "مساعدة الأمتعة"', 'رايت نِكست تو كاروسِل سِفِن وِذ ذا أورِنج "باغِج أسِسْتَنس" ساين', 'g في sign صامتة؛ assistance = مساعدة.', 'carousel + رقم.'],
    ['Step inside that glass office behind belt 3 — file a delayed report before exiting!', 'ادخل ذلك المكتب الزجاجي خلف السير 3 — قدم بلاغ تأخر قبل الخروج!', 'سْتِپ إِنْسايد ذات غْلاس أوفِس بيهايند بِلت ثْرِي — فايل أ دِلَيد رِپورت بيفور إِكْزِتِنغ!', 'before + verb-ing (exiting).', 'file a report = يسجل محضراً أو بلاغاً رسمياً.'],
  ],
  airports_29: [
    ['Only normal clothes and two sealed gift boxes — no restricted items at all!', 'فقط ملابس عادية وعلبتا هدايا مغلقتان — لا أغراض مقيدة أبداً!', 'أونلي نورمال كْلوذز أند تُو سِيلد غِفت بوكْسِز — نو رِسْتْرِكْتِد آيتِمز آت أول!', 'clothes تُلفظ بالذال؛ sealed = مغلف بختم.', 'restricted = محظور أو مقيد.'],
    ['If you are carrying over ten thousand dollars in cash or commercial goods, declare here', 'إذا كنت تحمل أكثر من عشرة آلاف دولار نقداً أو بضائع تجارية، صرّح هنا', 'إِف يو آر كاريِنغ أوفر تِن ثاوزَند دولَرز إِن كاش أور كَمِرشَل غُودز، دِكلِير هِير', 'goods بالجمع تعني سلعاً وبضائع!', 'in cash = نقداً.'],
  ],
  airports_30: [
    ['Follow the blue taxi icons outside Arrival Door 4 — use official meters only!', 'اتبع رموز التاكسي الزرقاء خارج بوابة الوصول 4 — استخدم العدادات الرسمية فقط!', 'فولو ذا بْلُو تاكْسي آيكونز آوتسايد أرايفال دور فور — يوز أوفِشَل مِيتَرز أونلي!', 'official = رسمي؛ meter = عداد التاكسي.', 'arrival = الوصول، departure = المغادرة.'],
    ['Ride-share apps like Uber pick up upstairs at Level 2 curb — check the app map!', 'تطبيقات التوصيل مثل أوبر تركب منها بالطابق العلوي المستوى الثاني — راجع خريطة التطبيق!', 'رايد-شِير آپْس لايك أوبَر پِك أپ أپْسْتِيرز آت لِفِل تُو كِرب — تْشِيك ذا آپ ماپ!', 'upstairs = الطابق العلوي.', 'at + المستوى أو البوابة المرقمة.'],
  ],
  airports_31: [
    ['Your tag reads DXB final destination — they go straight onto your Istanbul plane automatically!', 'بطاقتك تقرأ دبي كوجهة نهائية — ستنتقل تلقائياً لطائرتك دون استلامها!', 'يور تاغ رِيدز دِي إِكْس بِي فاينَل دِسْتِنَيشن — ذَي غو سْتْرَيت أونتو يور إِسْتانبُول پْلَين أوتوماتِكلي!', 'destination = وجهة السفر النهائية.', 'onto = انتقالاً إلى داخل الطائرة الثانية.'],
    ['Because this is your first entry point into the country, collect bags, clear customs, then re-drop!', 'لأن هذه أول نقطة دخول للبلد، استلم حقائبك، مرّ من الجمارك، ثم أعد تسليمها!', 'بيكوز ذِس إِز يور فِرست إِنتري پوينت إِنتو ذا كَنتْري، كَلِكت باغز، كْلِير كَسْتَمز، ذِن رِي-دْروپ!', 'customs = الجمارك (كَس-تَمز).', 're-drop = يعيد وضع الحقيبة بسير الربط.'],
  ],
  airports_32: [
    ['Just ninety minutes — plenty of time for security, yet don’t linger at the shops!', 'تسعون دقيقة فقط — وقت كافٍ للأمن، لكن لا تتأخر عند المحلات!', 'جَست ناينتي مِنتْس — پْلِنتي أوف تايم فور سِكْيورِتي، يِت دونت لِنغَر آت ذا شوپْس!', 'linger = يطيل البقاء بلا داعٍ (تُنطق لِن-غَر).', 'plenty of = وفير وكافٍ.'],
    ['Three hours! Enough to enjoy a proper dinner and charge your phone cleanly', 'ثلاث ساعات! وقت كافٍ لتناول عشاء جيد وشحن هاتفك بالكامل', 'ثْرِي آورز! إِنَف تو إِنجوي أ پْروپَر دِنَر أند تْشارج يور فون كْلِينلي', 'h في hours صامتة؛ gh في enough تنطق F!', 'enough + to + مصدر.'],
  ],
  airports_33: [
    ['Don’t worry! Rush straight to our purple Transfer Desk — we’ll protect your seat on the next flight', 'لا تقلق! توجه فوراً لمكتب التحويل البنفسجي — سنحفظ مقعدك بالرحلة التالية', 'دونت وُري! رَش سْتْرَيت تو آور پِرپِل تْرانسفَر دِسْك — وِيل پْروتِكت يور سِيت أون ذا نِكست فْلايت', 'protect هنا تعني يضمن ويعوضك بدون رسوم إضافية!', 'on + the flight.'],
    ['Since both segments are on one single ticket, the airline rebooks you automatically at zero cost', 'بما أن المسارين على تذكرة واحدة، تعيد الشركة حجزك تلقائياً بدون أي رسوم!', 'سِنس بوث سِغْمِنتس آر أون وَن سِنغِل تِكِت، ذا إيرلاين رِيبُوكس يو أوتوماتِكلي آت زِيرو كوسْت', 'at zero cost = مجاناً بلا أي تكلفة.', 'since هنا تعني "بما أن / لأن".'],
  ],
  airports_34: [
    ['Yes — flight 612 departs at four-thirty PM and has two aisle seats wide open!', 'نعم — الرحلة 612 تغادر 4:30 مساءً ولديها مقعدا ممر شاغران تماماً!', 'يِس — فْلايت سِكْس وَن تُو دِپارتْس آت فور-ثِرتي پِي إِم أند هاز تُو آيل سِيتْس وايد أوپِن!', 'wide open تعني متاحة بلا قيود؛ s في aisle صامتة.', 'departs بالمضارع للجداول.'],
    ['I confirmed your seat on tonight’s flight — here is your updated boarding pass!', 'أكدتُ مقعدك على رحلة الليلة — تفضل بطاقة صعودك المحدثة!', 'آي كَنفِرمد يور سِيت أون تونايتس فْلايت — هِير إِز يور أپدَيتِد بوردِنغ پاس!', 'confirmed = أكدت؛ tonight’s للملكية.', 'updated صفة.'],
  ],
  airports_35: [
    ['Yes! Show your gold bank card at the Maple Lounge upstairs — hot buffet included!', 'نعم! أظهر بطاقتك البنكية الذهبية في صالة مابل بالأعلى — البوفيه الساخن مشمول!', 'يِس! شو يور غولد بانك كارد آت ذا مَيپِل لاونج أپْسْتِيرز — هوت بَفَي إِنكْلُودِد!', 't في buffet صامتة: بَ-فَي!', 'upstairs بدون to.'],
    ['Free entry comes with Business Class, or thirty-five dollars for a calm four-hour day pass', 'الدخول المجاني مع درجة الأعمال، أو 35 دولاراً لتذكرة يومية هادئة لـ 4 ساعات', 'فْرِي إِنتري كَمز وِذ بِزنِس كْلاس، أور ثِرتي-فايف دولَرز فور أ كام فور-آور دَي پاس', 'four-hour بدون s كصفة؛ l في calm صامتة!', 'comes with = يأتي مع.'],
  ],
  airports_36: [
    ['Sure! Type your six-letter booking reference or scan your passport barcode right here', 'أكيد! اكتب رمز الحجز ذا الحروف الستة أو امسح باركود جوازك هنا تماماً', 'شُور! تايپ يور سِكْس-لِتَر بُوكِنغ رِفْرَنس أور سْكان يور پاسپورت باركود رايت هِير', 'six-letter بدون s لأنها صفة.', 'booking reference = رقم/كود الحجز.'],
    ['That machine is out of paper — let me print it right here at desk four for you!', 'ذلك الجهاز نفد ورقه — دعني أطبعها هنا في المكتب 4 لأجلك!', 'ذات ماشِين إِز آوت أوف پَيپَر — لِت مي پْرِنت إِت رايت هِير آت دِسْك فور فور يو!', 'out of paper = نفد ورقه.', 'ch في machine تُنطق "ش".'],
  ],
  airports_37: [
    ['Hold onto that receipt carefully — never pack it inside checked luggage!', 'احتفظ بذلك الملصق بعناية — لا تضعه أبداً داخل الحقيبة المشحونة!', 'هولد أونتو ذات رِيسِيت كِيرفُلي — نِفَر پاك إِت إِنْسايد تْشِيكْت لاغِج!', 'p في receipt صامتة: رِيسِيت!', 'hold onto = يتمسك بشيء جيداً ولا يفقده.'],
    ['Thanks! Snap a clear photo of that tag number on your phone right now just in case', 'شكراً! التقط صورة واضحة لرقم الملصق بهاتفك الآن تحسباً لأي طارئ', 'ثانكْس! سْناپ أ كْلِير فوتو أوف ذات تاغ نَمبَر أون يور فون رايت ناو جَست إِن كَيس', 'just in case تعبير يومي عبقري معناه "تحسباً للاحتياط"!', 'snap a photo = يلتقط صورة سريعة.'],
  ],
  airports_38: [
    ['Why are we putting bright orange tags on this small wooden instrument case?', 'لماذا نضع ملصقات برتقالية ساطعة على حقيبة الآلة الخشبية الصغيرة هذه؟', 'واي آر وِي پُتِنغ بْرايت أورِنج تاغز أون ذِس سْمول وُودِن إِنْسْتْرومِنت كَيس؟', 'gh في bright صامتة.', 'wooden = مصنوع من الخشب.'],
    ['Ground crew handle marked boxes gently and load them separately above regular bags!', 'طاقم الأرض يتعامل مع الصناديق المعلّمة بلطف ويحمّلها منفصلة فوق الحقائب العادية!', 'غْراوند كْرو هاندِل ماركْت بوكْسِز جِنتْلي أند لود ذِم سِپَرَتْلي أبَف رِغيولَر باغز!', 'crew = طاقم العمل (جماعة فتأخذ الفعل handle بدون s).', 'above = فوق.'],
  ],
  airports_39: [
    ['Yes — since the overnight delay exceeds six hours, take this hotel and dinner voucher!', 'نعم — بما أن التأخير المبيت يتجاوز 6 ساعات، خذ قسيمة الفندق والعشاء هذه!', 'يِس — سِنس ذا أوفرنايت دِلاي إِكْسِيدز سِكْس آورز، تَيك ذِس هوتِل أند دِنَر فاوتْشَر!', 'exceeds = يتجاوز وتنطق إِك-سِيدز.', 'hotel and dinner اسم موصوف.'],
    ['Our free shuttle leaves from Exit 2 every fifteen minutes straight to the airport hotel', 'باصنا المجاني يغادر من المخرج 2 كل 15 دقيقة مباشرة لفندق المطار', 'آور فْرِي شَتِل لِيفز فْروم إِكْزِت تُو إِفري فِفتِين مِنتْس سْتْرَيت تو ذا إيرپورت هوتِل', 'every + جمع من الدقائق للوتيرة المنتظمة.', 'shuttle = باص توصيل مكوكي.'],
  ],
  airports_40: [
    ['Yes! Look for the priority purple sign at Security Lane 1 right next to the escalators', 'نعم! ابحث عن اللافتة البنفسجية للأولوية في مسار الأمن 1 بجانب السلالم', 'يِس! لُوك فور ذا پْرايورِتي پِرپِل ساين آت سِكْيورِتي لَين وَن رايت نِكست تو ذا إِسْكَلايتَرز', 'g في sign صامتة.', 'priority = أولوية المرور.'],
    ['You also get dedicated check-in counters and two complimentary checked suitcases!', 'تحصل أيضاً على مكاتب تسجيل مخصصة وحقيبتين مشحونتين مجانيتين!', 'يو أولسو غِت دِدِكَيتِد تْشِيك-إِن كاونتَرز أند تُو كومپْلِمِنتَري تْشِيكْت سُوتْكَيسِز!', 'complimentary (بـ i) = مجاني ضيافة!', 'check-in هنا صفة.'],
  ],
  airports_41: [
    ['Oh, why hasn’t the cabin crew asked everyone to unbuckle yet?', 'أوه، لماذا لم يطلب طاقم الطائرة من الجميع فك الحزام بعد؟', 'أوه، واي هازنت ذا كابِن كْرو آسْكْت إِفريوَن تو أنبَكِل يِت؟', 'unbuckle = يفك حزام الأمان، عكسها fasten / buckle!', 'yet في نهاية السؤال المنفي.'],
    ['Ground control is still clearing one heavy cargo jet ahead of us — ten minutes more!', 'برج المراقبة الأرضي ما زال يفسح المجال لطائرة شحن أمامنا — عشر دقائق إضافية!', 'غْراوند كَنتْرول إِز سْتِل كْلِيرِنغ وَن هِفي كارغو جِت أهيد أوف أَس — تِن مِنتْس مور!', 'jet = طائرة نفاثة.', 'ahead of us = أمامنا مباشرة.'],
  ],
  airports_42: [
    ['Cabin announcement: "Flight attendants, prepare doors for departure and cross-check!"', 'نداء المقصورة: "طاقم الضيافة، جهزوا الأبواب للمغادرة وقوموا بالفحص المتبادل!"', 'كابِن أناونْسْمِنت: "فْلايت أتِندَنتْس، پْرِپِير دورز فور دِپارتْشَر أند كْروس-تْشِيك!"', 'cross-check = فحص الطرفين للتأكد من أمان الأبواب.', 'نداء عالمي تسمعه قبل كل إقلاع.'],
    ['Wait — let me text my family "Just taking off, love you!" before turning off data!', 'انتظر — دعني أرسل لعائلتي "نقلع للتو، أحبكم!" قبل إغلاق البيانات!', 'وِيت — لِت مي تِكْست ماي فامِلي "جَست تَيكِنغ أوف، لَف يو!" بيفور تِرنِنغ أوف دَيتا!', 'before + verb-ing (turning).', 'taking off = لحظة الإقلاع.'],
  ],
  airports_43: [
    ['Yes, seat 4C in Business has one slot left — either fifteen thousand miles or two hundred cash!', 'نعم، المقعد 4C بالأعمال متبقي فيه مكان — إما 15 ألف ميل أو 200 نقداً!', 'يِس، سِيت فور سِي إِن بِزنِس هاز وَن سْلوت لِفت — آيذر فِفتِين ثاوزَند مايلز أور تُو هَندْرِد كاش!', 'thousand لا تأخذ s بعد رقم.', 'slot = مقعد/مكان شاغر.'],
    ['Check the airline app twenty-four hours prior — upgrades often drop fifty percent cheaper!', 'تفقد تطبيق الطيران قبل 24 ساعة — الترقيات غالباً تنخفض 50% أرخص!', 'تْشِيك ذا إيرلاين آپ تْوِينتي-فور آورز پْرايَر — أپْغْرَيدز أوفِن دْروپ فِفتي پِرسِنت تْشِيپَر!', 'prior = مسبقاً قبل الموعد (تُنطق پْرايَر).', 'cheaper مقارنة من cheap.'],
  ],
  airports_44: [
    ['Should I pack my passport and hotel printout deep inside my checked suitcase?', 'هل أضع جوازي وطباعة الفندق في قاع حقيبتي المشحونة؟', 'شُود آي پاك ماي پاسپورت أند هوتِل پْرِنتآوت دِيپ إِنْسايد ماي تْشِيكْت سُوتْكَيس؟', 'printout = ورقة مطبوعة؛ l في should صامتة.', 'deep inside = في العمق بالداخل.'],
    ['Never! Wear a slim neck pouch or front pocket until you step into your hotel room!', 'أبداً! ارتدِ جيب عنق رفيع أو جيباً أمامياً حتى تدخل غرفة فندقك!', 'نِفَر! وِير أ سْلِم نِك پَاوتْش أور فْرَنت پوكِت أنتِل يو سْتِپ إِنتو يور هوتِل روم!', 'until + مضارع بسيط للمستقبل.', 'slim pouch = حافظة وثائق خفيفة.'],
  ],
  airports_45: [
    ['Look at the storm radar outside — will the runway reopen soon?', 'انظر لرادار العاصفة بالخارج — هل سيعاد فتح المدرج قريباً؟', 'لُوك آت ذا سْتورم رَيدار آوتسايد — وِل ذا رَنْوَي رِيوپِن سُون؟', 'runway = مدرج إقلاع الطائرات.', 'reopen = يعيد الفتح.'],
    ['Two planes landed nearby safely, and replacement buses are already arranged for us', 'هبطت طائرتان بأمان في مطار قريب، وتم تجهيز باصات بديلة لنا بالفعل', 'تُو پْلَينز لاندِد نِيرباي سَيفْلي، أند رِپْلَيسْمِنت بَسِز آر أولرِيدي أرَينجْد فور أَس', 'nearby = قريب في الجوار.', 'are arranged = مبني للمجهول.'],
  ],
  airports_46: [
    ['Our flight just got canceled overnight — what are my passenger rights here?', 'أُلغيت رحلتنا للتو لليلة — ما حقوقي كمسافر هنا؟', 'آور فْلايت جَست غوت كانْسِلد أوفرنايت — وات آر ماي پاسِنجَر رايتس هِير؟', 'canceled أو cancelled كلاهما صحيح بالإملاء!', 'gh في rights صامتة.'],
    ['Request written delay confirmation at the gate — you qualify for both meals and cash refund', 'اطلب إثبات تأخير مكتوباً عند البوابة — تستحق وجبات واسترداداً مالياً معاً', 'رِكْوِست رِتِن دِلاي كَنفِرمَيشن آت ذا غَيت — يو كْوالِفاي فور بوث مِيلز أند كاش رِيفَند', 'w في written صامتة: رِتِن!', 'both A and B.'],
  ],
  airports_47: [
    ['Why did the pilot just ask everyone to rush back and buckle up tight?', 'لماذا طلب الطيار للتو من الجميع العودة سريعاً وربط الأحزمة بإحكام؟', 'واي دِد ذا پايْلَت جَست آسْك إِفريوَن تو رَش باك أند بَكِل أپ تايت؟', 'gh في tight صامتة؛ buckle up = يربط الحزام.', 'Did + مصدر (ask).'],
    ['Clear-air turbulence happens suddenly, so keeping seatbelts fastened lightly is always wise', 'المطبات في السماء الصافية تحدث فجأة، لذا إبقاء الحزام مربوطاً بخفة حكمة دائمة', 'كْلِير-إير تِربْيولَنس هاپِنز صَدِنْلي، صو كِيپِنغ سِيتبِلتْس فاسِند لايتْلي إِز أولْوِيز وايز', 't في fastened صامتة: فاسِند!', 'keeping + مفرد يأخذ is.'],
  ],
  airports_48: [
    ['We just touched down in Paris — where do transit passengers go next?', 'هبطنا للتو في باريس — أين يذهب مسافرو الترانزيت بعد ذلك؟', 'وِي جَست تَتْشْد داون إِن پارِس — وِير دو تْرانسِت پَاسِنجَرز غو نِكست؟', 'touch down = تلمس الطائرة الأرض عند الهبوط.', 'next هنا ظرف ترتيب.'],
    ['Follow purple "Connecting Flights" boards instead of walking out toward baggage claim', 'اتبع اللوحات البنفسجية "رحلات الربط" بدلاً من الخروج نحو استلام الحقائب', 'فولو پِرپِل "كَنِكْتِنغ فْلايتس" بوردز إِنْسْتِد أوف ووكِنغ آوت تَوورد باغِج كْلَيم', 'instead of + verb-ing (walking)!', 'connecting flights = رحلات الترانزيت.'],
  ],
  airports_49: [
    ['What happened at the arrival desk when the officer scanned your visa?', 'ماذا حدث عند مكتب الوصول عندما فحص الضابط تأشيرتك؟', 'وات هاپِند آت ذا أرايفال دِسْك وِين ذا أوفِسَر سْكاند يور فِيزا؟', 'scanned بمضاعفة n بالماضي.', 'happened ماضي happen.'],
    ['Everything cleared cleanly once he checked my return flight ticket and hotel booking', 'تم كل شيء بسلاسة بمجرد أن تفحص تذكرة عودتي وحجز الفندق', 'إِفريثِنغ كْلِيرد كْلِينلي وَنس هِي تْشِيكت ماي رِتِرن فْلايت تِكِت أند هوتِل بُوكِنغ', 'once = بمجرد أن.', 'everything مفرد.'],
  ],
  airports_50: [
    ['Why did our Friday departures queue take forty minutes longer than usual?', 'لماذا استغرق طابور مغادرات الجمعة أربعين دقيقة أطول من المعتاد؟', 'واي دِد آور فرايدَي دِپارتْشَرز كْيو تَيك فورتي مِنتْس لونغَر ذان يُوجوال؟', 'queue تُنطق "كْيو" فقط (كل الحروف الأربع الأخيرة صامتة: ueue)!', 'Did + مصدر (take).'],
    ['Three wide-body long-haul jets departed simultaneously at peak evening rush hour', 'ثلاث طائرات عريضة طويلة المدى أقلعت بالتزامن في ساعة ذروة المساء', 'ثْرِي وايد-بودي لونغ-هول جِتْس دِپارتِد سايمَلتَينْيَسْلي آت پِيك إيفنِنغ رَش آور', 'simultaneously = في اللحظة ذاتها (ساي-مَل-تَين-يَسْلي)!', 'rush hour = ساعة الزحام والذروة.'],
  ],
};

export const TRAVEL_DIALOGUES: Record<string, DialogueCompanion> = {
  travel_01: [
    ['Welcome to the Grand Hotel! May I have your booking name, please?', 'أهلاً بك في فندق غراند! هل لي باسم الحجز من فضلك؟', 'وِلكَم تو ذا غْراند هوتِل! مَي آي هاف يور بُوكِنغ نَيم، پْلِيز؟', 'booking name = الاسم المسجل عليه الحجز.', 'May I ألطف من Can I.'],
    ['Thank you! I found your confirmation right here — four nights, river view!', 'شكراً! وجدت تأكيدك هنا تماماً — أربع ليالٍ بإطلالة على النهر!', 'ثانك يو! آي فاوند يور كَنفِرمَيشن رايت هِير — فور نايتْس، رِفَر فْيو!', 'found ماضي find.', 'river view = مطل على النهر.'],
  ],
  travel_02: [
    ['How many nights will you be staying with us, sir or madam?', 'كم ليلة ستقيم معنا يا سيدي أو سيدتي؟', 'هاو مِني نايتْس وِل يو بي سْتَيِنغ وِذ أَس، سِر أور مادَم؟', 'how many + جمع دائماً.', 'will be + ing صيغة فندقية لطيفة.'],
    ['Actually, make that two nights with breakfast, please — double bed!', 'في الحقيقة، اجعلها ليلتين مع الفطور من فضلك — سرير مزدوج!', 'آكتْشوالي، مَيك ذات تُو نايتْس وِذ بْرِيكفَست، پْلِيز — دَبِل بِيد!', 'double bed = سرير كبير لشخصين، twin beds = سريران منفصلان.', 'make that عبارة طلب عملية.'],
  ],
  travel_03: [
    ['Which room number did reception assign you on arrival?', 'ما رقم الغرفة التي خصصها لك الاستقبال عند الوصول؟', 'وِتْش روم نَمبَر دِد رِسِپشَن أساين يو أون أرايفال؟', 'g في assign صامتة: أساين!', 'on arrival = فور الوصول.'],
    ['Room 408 on the fourth floor — please tap the card gently on the lock!', 'غرفة 408 في الطابق الرابع — يرجى تمرير البطاقة بلطف على القفل!', 'رُوم فور أو إيت أون ذا فورث فْلور — پْلِيز تاپ ذا كارد جِنتْلي أون ذا لوك!', 'on the fourth floor مع الطوابق دائماً.', 'gh في eight و fourth متباينان (fourth ث، eight صامتة)!'],
  ],
  travel_04: [
    ['Go straight past the coffee lounge — both elevators are right on your left!', 'امشِ مباشرة متجاوزاً مقهى الاستراحة — المصعدان على يسارك مباشرة!', 'غو سْتْرَيت پاسْت ذا كوفي لاونج — بوث إِلِفَيتَرز آر رايت أون يور لِفت!', 'lounge = صالة الجلوس (لاونج).', 'both + جمع.'],
    ['Right around the corner — use your key card inside to unlock floor four!', 'عند الزاوية مباشرة — مرر بطاقة غرفتك بالداخل لتفعيل الطابق الرابع!', 'رايت أراوند ذا كورنَر — يوز يور كِي كارد إِنْسايد تو أنلوك فْلور فور!', 'unlock = يفتح القفل الإلكتروني.', 'floor + رقم بدون the.'],
  ],
  travel_05: [
    ['No password needed — choose "HotelGuest" and enter your room number and surname!', 'لا توجد كلمة سر — اختر "HotelGuest" وأدخل رقم غرفتك واسم العائلة!', 'نو پاسوُرْد نِيدِد — تْشُوز هوتِل غِست أند إِنتَر يور روم نَمبَر أند سِرنَيم!', 'surname = اسم العائلة / اللقب (last name أيضاً).', 'needed هنا اختصار لحالة غير مطلوبة.'],
    ['It is written inside your key holder: "Welcome2026" — connects automatically!', 'إنها مكتوبة داخل غلاف البطاقة: "Welcome2026" — يتصل تلقائياً!', 'إِتْس رِتِن إِنْسايد يور كِي هولدَر: وِلكَم تْوِينتي تْوِينتي سِكْس — كَنِكْتس أوتوماتِكلي!', 'w في written صامتة.', 'connects بالمفرد.'],
  ],
  travel_06: [
    ['Yes! Hot buffet breakfast is served downstairs daily from six-thirty to ten', 'نعم! بوفيه الفطور الساخن يقدم بالأسفل يومياً من 6:30 إلى 10', 'يِس! هوت بَفَي بْرِيكفَست إِز سِرفْد داونْسْتِيرز دَيلي فْروم سِكْس-ثِرتي تو تِن', 't في buffet صامتة: بَفَي.', 'is served = مبني للمجهول للعادة الدائمة.'],
    ['Room only on this online booking, or you can add breakfast for ten dollars a day!', 'غرفة فقط في هذا الحجز الإلكتروني، أو يمكنك إضافة الفطور بـ 10 دولارات يومياً!', 'رُوم أونلي أون ذِس أونلاين بُوكِنغ، أور يو كان آد بْرِيكفَست فور تِن دولَرز أ دَي!', 'a day = في اليوم الواحد.', 'booking = حجز.'],
  ],
  travel_07: [
    ['Hop in! Do you have the hotel pin open on your phone map?', 'تفضل اركب! هل موقع الفندق مفتوح على خريطة هاتفك؟', 'هوپ إِن! دو يو هاف ذا هوتِل پِن أوپِن أون يور فون ماپ؟', 'hop in = اركب السيارة (عبارة شارع طبيعية جداً)!', 'on + map/phone.'],
    ['Yes sir, about fifteen minutes with light afternoon traffic — seatbelts on!', 'حاضر سيدي، حوالي 15 دقيقة مع زحام العصر الخفيف — اربطوا الأحزمة!', 'يِس سِر، أباوت فِفتِين مِنتْس وِذ لايت آفترنون تْرافِك — سِيتبِلتس أون!', 'light هنا مع الزحام تعني "خفيف/سالك" (gh صامتة)!', 'traffic اسم غير معدود دائماً فلا يأخذ s.'],
  ],
  travel_08: [
    ['Right across from the museum entrance? Shall I wait or drop you off here?', 'مقابل مدخل المتحف تماماً؟ هل أنتظر أم أنزلك هنا؟', 'رايت أكروس فْروم ذا مْيوزِيَم إِنتْرَنس؟ شال آي وِيت أور دْروپ يو أوف هِير؟', 'drop off = يوصل الشخص وينزله في المكان.', 'Shall I أسلوب مهذب لتقديم خدمة أو سؤال.'],
    ['Pulling over cleanly right by the curb — watch for bicycles as you step out!', 'أتوقف بأمان بجانب الرصيف — انتبه للدراجات أثناء نزولك!', 'پُلِنغ أوفَر كْلِينلي رايت باي ذا كِرب — ووتْش فور بايسِكِلز آز يو سْتِپ آوت!', 'pull over = يركن السيارة جانباً؛ watch for = احذر من.', 'bicycles تُنطق باي-سِ-كِلز.'],
  ],
  travel_09: [
    ['About three miles away — just twelve minutes by metro from this station!', 'على بعد حوالي ثلاثة أميال — فقط 12 دقيقة بالمترو من هذه المحطة!', 'أباوت ثْرِي مايلز أواي — جَست تْوِلف مِنتْس باي مِترو فْروم ذِس سْتَيشن!', 'by قبل وسيلة النقل بدون أداة: by metro / by bus / by taxi!', 'miles away = على بُعد أميال.'],
    ['You can walk along the riverfront in twenty pleasant minutes or grab Bus 7', 'يمكنك المشي على طول النهر خلال 20 دقيقة جميلة أو ركوب الباص 7', 'يو كان ووك ألونغ ذا رِفَرفْرَنت إِن تْوِينتي پْلِزَنت مِنتْس أور غْراب بَس سِفِن', 'pleasant تُلفظ "پْلِ-زَنت" (لطيف ومبهج)؛ l في walk صامتة.', 'Bus + رقم بلا the.'],
  ],
  travel_10: [
    ['Here is a free pocket city map — I circled the central square and metro stops!', 'تفضل خريطة جيب مجانية للمدينة — وضعت دائرة حول الساحة المركزية ومحطات المترو!', 'هِير إِز أ فْرِي پوكِت سِتي ماپ — آي سِركِلد ذا سِنتْرال سْكْوِير أند مِترو سْتوپْس!', 'square = ساحة/ميدان؛ circled = وضع دائرة حوله.', 'pocket map = خريطة صغيرة للطي.'],
    ['Ask the concierge desk too — they have walking maps with QR audio tour links!', 'اسأل مكتب الإرشاد الفندقي أيضاً — لديهم خرائط مشي بروابط جولة صوتية!', 'آسْك ذا كونسِيِرج دِسْك تُو — ذَي هاف ووكِنغ ماپْس وِذ كْيو آر أوديو تُور لِنكس!', 'concierge تُنطق كون-سِي-يِرج (موظف خدمات السياح بالفندق)!', 'l في walking صامتة.'],
  ],
  travel_11: [
    ['Check-in normally starts at two PM, yet Room 206 is clean so come right on up!', 'الدخول عادة يبدأ 2 ظهراً، لكن الغرفة 206 جاهزة لذا تفضل بالصعود فوراً!', 'تْشِيك-إِن نورمَلي سْتارتس آت تُو پِي إِم، يِت رُوم تُو أو سِكْس إِز كْلِين صو كَم رايت أون أپ!', 'come on up = اصعد تفضل.', 'normally = بالعادة.'],
    ['If your room isn’t ready yet, leave bags here free and explore the café next door!', 'إذا لم تجهز غرفتك بعد، اترك حقائبك مجاناً هنا واستكشف المقهى المجاور!', 'إِف يور روم إِزنت رِيدي يِت، لِيف باغز هِير فْرِي أند إِكْسْپْلور ذا كافَي نِكست دور!', 'next door = الباب الملاصق مباشرة.', 'café تُلفظ كا-فَي.'],
  ],
  travel_12: [
    ['Check-out is anytime before eleven AM tomorrow morning', 'تسجيل الخروج في أي وقت قبل الحادية عشرة صباح غد', 'تْشِيك-آوت إِز إِنيتايم بيفور إِلِفِن إي إِم تومورو مورنِنغ', 'anytime كلمة واحدة.', 'before + الساعة.'],
    ['Noon at twelve sharp — let us know by ten AM if you want a late check-out until two!', 'الظهر في الثانية عشرة تماماً — أخبرنا قبل العاشرة إن أردت خروجاً متأخراً للثانية!', 'نُون آت تْوِلف شارپ — لِت أَس نو باي تِن إي إِم إِف يو وونت أ لَيت تْشِيك-آوت أنتِل تُو!', 'k في know صامتة؛ by هنا تعني قبل حلول العاشرة.', 'late check-out خدمة فندقية شهيرة.'],
  ],
  travel_13: [
    ['Gladly! Here is your yellow luggage ticket — show it whenever you come pick them up', 'بكل سرور! تفضل تذكرة الحقائب الصفراء — أظهرها كلما عدت لاستلامها', 'غْلادْلي! هِير إِز يور يِلو لاغِج تِكِت — شو إِت وِنِفر يو كَم پِك ذِم أپ', 'whenever = متى شئت.', 'luggage غير معدود، لكن bags تأخذ them!'],
    ['Our bellman locks them safely in the back storage room free until midnight!', 'موظف الحقائب يقفلها بأمان في مخزن الخلفية مجاناً حتى منتصف الليل!', 'آور بِلمان لوكْس ذِم سَيفْلي إِن ذا باك سْتورِج رُوم فْرِي أنتِل مِدنايت!', 'bellman = حامل الحقائب بالفندق.', 'gh في midnight صامتة.'],
  ],
  travel_14: [
    ['Two blocks north behind that tall bank — look for the red "M" metro sign!', 'بعد مربعين سكنيين شمالاً خلف ذلك البنك الطويل — ابحث عن علامة M الحمراء!', 'تُو بْلوكس نورث بيهايند ذات تول بانك — لُوك فور ذا رِد إِم مِترو ساين!', 'blocks = تقاطعات ومربعات البنايات بالمدينة؛ g في sign صامتة.', 'tall للأبنية والأشجار والأشخاص، عكس high للجبال والأسعار!'],
    ['Cross at the zebra crossing right outside — the underground stairs are fifty paces away', 'اعبر عند ممر المشاة خارج الباب تماماً — سلالم النفق على بعد 50 خطوة', 'كْروس آت ذا زِيبْرا كْروسِنغ رايت آوتسايد — ذا أندَرغْراوند سْتِيرز آر فِفتي پَيسِز أواي', 'stairs دائماً جمع وتأخذ are!', 'zebra crossing = خطوط عبور المشاة المخططة.'],
  ],
  travel_15: [
    ['Two dollars fifty anywhere inside city zones — exact coins or tap your bank card!', 'دولاران ونصف لأي مكان داخل نطاق المدينة — عملات دقيقة أو تمرير بطاقتك!', 'تُو دولَرز فِفتي إِنيوِير إِنْسايد سِتي زونز — إِغزاكت كوينز أور تاپ يور بانك كارد!', 'coins = عملات معدنية.', 'anywhere = أي مكان.'],
    ['Three euros per single ride, or eight euros for an unlimited 24-hour day pass', 'ثلاثة يورو للرحلة الواحدة، أو 8 يورو لتذكرة يوم كامل مفتوحة لـ 24 ساعة', 'ثْرِي يُوروز پِر سِنغِل رايد، أور إيت يُوروز فور آن أنلِمِتِد تْوِينتي-فور آور دَي پاس', 'euro جمعها euros (يوروز) في المحادثة.', '24-hour بدون s كصفة!'],
  ],
  travel_16: [
    ['Right inside the arrivals hall kiosk — bring your passport to activate unlimited 4G!', 'في كشك صالة الوصول مباشرة — أحضر جوازك لتفعيل باقة 4G غير محدودة!', 'رايت إِنْسايد ذا أرايفالز هول كِيوسْك — بْرِنغ يور پاسپورت تو أكتِفَيت أنلِمِتِد فور جِي!', 'kiosk تُلفظ كِيوسك.', 'activate = يفعّل الشريحة.'],
    ['Or save waiting in line and grab a digital eSIM on your phone in two minutes!', 'أو وفّر الانتظار بالطابور واشترِ شريحة رقمية eSIM على هاتفك بدقيقتين!', 'أور سَيف وَيتِنغ إِن لاين أند غْراب أ دِجِتال إِي سِم أون يور فون إِن تُو مِنتْس!', 'in line = في الصف؛ eSIM = شريحة مدمجة بدون بلاستيك.', 'save + ing = يوفّر عناء كذا.'],
  ],
  travel_17: [
    ['No, it is completely free — please feel welcome to sit down!', 'لا، إنه فارغ تماماً — تفضل بالجلوس أهلاً بك!', 'نو، إِتْس كَمپْلِيتْلي فْرِي — پْلِيز فِيل وِلكَم تو سِت داون!', 'completely free = غير محجوز مطلقاً.', 'عبارة لطيفة جداً في القطارات والمقاهي.'],
    ['Sorry, my friend just stepped to the restroom and is coming right back!', 'آسف، صديقي ذهب للحمام للتو وعائد فوراً!', 'صوري، ماي فْرِند جَست سْتِپْت تو ذا رِسْتروم أند إِز كَمِنغ رايت باك!', 'restroom في أمريكا = الحمام في الأماكن العامة والمطاعم!', 'stepped to = ذهب لـ للحظات.'],
  ],
  travel_18: [
    ['Yes! Jump aboard — third stop right in front of the main museum gates!', 'نعم! تفضل بالركوب — المحطة الثالثة أمام بوابات المتحف الرئيسية مباشرة!', 'يِس! جَمپ أبورد — ثِرد سْتوپ رايت إِن فْرَنت أوف ذا مَين مْيوزِيَم غَيتس!', 'jump aboard = اركب الباص أو القطار.', 'in front of = أمام مباشرة.'],
    ['No, this is Route 12 heading east — hop across the street for Route 4!', 'لا، هذا الخط 12 متجه شرقاً — اعبر للجهة المقابلة للباص رقم 4!', 'نو، ذِس إِز رُوت تْوِلف هِدِنغ إِيسْت — هوپ أكروس ذا سْتْرِيت فور رُوت فور!', 'route تُنطق "رُوت" أو "راوت".', 'head east بدون حرف جر.'],
  ],
  travel_19: [
    ['Of course! Look here on the screen — walk two blocks straight, then turn right', 'بالتأكيد! انظر هنا على الشاشة — امشِ مربعين للأمام، ثم انعطف يميناً', 'أوف كورس! لُوك هِير أون ذا سْكْرِين — ووك تُو بْلوكس سْتْرَيت، ذِن تِرن رايت', 'gh في straight و right صامتتان!', 'l في walk صامتة.'],
    ['No problem — you are only five minutes away from your hotel! Follow the clock tower', 'لا مشكلة — أنت على بُعد خمس دقائق فقط من فندقك! اتبع برج الساعة', 'نو پْروبْلِم — يو آر أونلي فايف مِنتْس أواي فْروم يور هوتِل! فولو ذا كْلوك تاوَر', 'tower = برج.', 'five minutes away = مسافة خمس دقائق.'],
  ],
  travel_20: [
    ['Use official bank ATMs inside malls rather than airport desks — much better rates!', 'استخدم صرافات البنوك الرسمية داخل المولات بدلاً من مكاتب المطار — أسعار أفضل بكثير!', 'يوز أوفِشَل بانك إي تِي إِمز إِنْسايد مولز راذر ذان إيرپورت دِسْكس — مَتش بِتر رَيتس!', 'rate = سعر الصرف هنا.', 'rather than = بدلاً من.'],
    ['Skip street sellers! Check licensed downtown exchange counters with zero hidden commission', 'تجنب باعة الشارع! راجع مكاتب الصرافة المرخصة وسط البلد بلا عمولة مخفية', 'سْكِپ سْتْرِيت سِلَرز! تْشِيك لايسِنسْت داونتاون إِكْسْتْشَينج كاونتَرز وِذ زِيرو هِدِن كَمِشَن', 'c في licensed س، والـ ss في commission ش!', 'commission = عمولة التحويل.'],
  ],
  travel_21: [
    ['Certainly! A licensed blue cab will pull right up to the lobby door in three minutes', 'بالتأكيد! سيارة أجرة زرقاء مرخصة ستقف أمام باب البهو خلال 3 دقائق', 'سِرتِنْلي! أ لايسِنسْت بْلُو كاب وِل پُل رايت أپ تو ذا لوبي دور إِن ثْرِي مِنتْس', 'cab = تاكسي في أمريكا؛ pull up = تتوقف أمام الباب.', 'minutes جمع.'],
    ['Right away! Do you prefer a standard sedan or a larger van for your suitcases?', 'حالاً! هل تفضل سيارة عادية أم فان أكبر لحقائب سفركم؟', 'رايت أواي! دو يو پْرِفِر أ سْتاندَرد سِدان أور أ لارجَر فان فور يور سُوتْكَيسِز؟', 'sedan = سيارة ركاب صالون.', 'for + السبب/المتاع.'],
  ],
  travel_22: [
    ['Right away! Housekeeping is on the fourth floor and will bring fresh towels within five minutes', 'حالاً! خدمة الغرف في الطابق الرابع وستحضر مناشف نظيفة خلال 5 دقائق', 'رايت أواي! هاوسْكِيپِنغ إِز أون ذا فورث فْلور أند وِل بْرِنغ فْرِيش تاوِلز وِذِن فايف مِنتْس', 'housekeeping اسم يعامل مفرداً هنا.', 'within = في غضون.'],
    ['Should they also replenish complimentary bottled water and coffee pods while up there?', 'هل يعيدون أيضاً تعبئة زجاجات الماء المجانية وكبسولات القهوة أثناء وجودهم؟', 'شُود ذَي أولسو رِپْلِنِش كومپْلِمِنتَري بوتِلد ووتر أند كوفي پودز وايل أپ ذِير؟', 'replenish = يعيد ملء المخزون المستهلك.', 'l في should صامتة.'],
  ],
  travel_23: [
    ['I apologize right away — sending maintenance upstairs now, or we can upgrade your room!', 'أعتذر فوراً — أرسل الصيانة للأعلى الآن، أو يمكننا ترقية غرفتك!', 'آي أپولوجايز رايت أواي — سِندِنغ مَينتِنَنس أپْسْتِيرز ناو، أور وِي كان أپْغْرَيد يور روم!', 'maintenance تُنطق مَين-تِ-نَنس.', 'upstairs = للطابق الأعلى.'],
    ['Quick tip first: check if the balcony sliding door is clicked shut — AC pauses automatically when open!', 'معلومة سريعة أولاً: تحقق أن باب الشرفة مغلق بإحكام — فالتكييف يتوقف تلقائياً إذا فُتح!', 'كْوِك تِپ فِرست: تْشِيك إِف ذا بالكُني سْلايدِنغ دور إِز كْلِكْت شَت — إي سِي پوزِز أوتوماتِكلي وِين أوپِن!', 'clicked shut = مقفل ومطبق بإحكام.', 'AC = التكييف.'],
  ],
  travel_24: [
    ['Don’t miss the Old Bazaar, the historic stone bridge, and sunset tea by the river!', 'لا تفوت السوق القديم والجسر الحجري التاريخي وشاي الغروب بجانب النهر!', 'دونت مِس ذا أولد بازار، ذا هِسْتورِك سْتون بْرِج، أند صَنسِت تِي باي ذا رِفَر!', 'sunset = غروب الشمس؛ sunrise = شروقها.', 'd في bridge صامت تقريباً قبل g.'],
    ['Start early at the botanical garden before the heat rises, then visit local craft shops', 'ابدأ باكراً بالحديقة النباتية قبل اشتداد الحر، ثم زر محلات الحرف اليدوية المحلية', 'سْتارت إِرلي آت ذا بوتانِكال غاردِن بيفور ذا هِيت رايزِز، ذِن فِزِت لوكال كْرافت شوپْس', 'craft shops = متاجر الحرف التراثية.', 'before + مضارع بسيط.'],
  ],
  travel_25: [
    ['Happy to! Stand by the fountain with everyone together and say "Cheese"!', 'بكل سرور! قفوا بجانب النافورة معاً جميعاً وابتسموا!', 'هاپي تو! سْتاند باي ذا فاونْتِن وِذ إِفريوَن توغِذر أند سَي "تْشِيز"!', 'fountain = نافورة المياه العامة.', 'by هنا بمعنى بجوار.'],
    ['Sure! Want both vertical phone shots for Instagram and wide landscape angles?', 'أكيد! هل تريدون صوراً طولية لإنستغرام وزوايا أفقية عريضة معاً؟', 'شُور! وونت بوث فِرتِكال فون شوتْس فور إِنسْتاغْرام أند وايد لاندْسْكَيب آنغِلز؟', 'vertical = عمودي، landscape = أفقي عريض.', 'shots = لقطات تصوير.'],
  ],
  travel_26: [
    ['Yes, very safe and lively until midnight — main avenues stay brightly lit and patrolled', 'نعم، آمنة جداً ونشطة حتى منتصف الليل — الشوارع الرئيسية تظل مضاءة ومراقبة جيداً', 'يِس، فِري سَيف أند لايفْلي أنتِل مِدنايت — مَين أفِنْيوز سْتَي بْرايتْلي لِت أند پَتْرولد', 'lively = نابض بالحياة (تُنطق لايف-لي)؛ gh في brightly صامتة!', 'lit تصريف ثالث كصفة بمعنى مُضاء.'],
    ['Main squares are super safe, though take a taxi back if exploring quiet back alleys after eleven', 'الساحات الرئيسية آمنة جداً، لكن خذ تاكسي بالعودة إن استكشفت الأزقة الهادئة بعد الحادية عشرة', 'مَين سْكْوِيرز آر سُوپَر سَيف، ذو تَيك أ تاكْسي باك إِف إِكسپلورِنغ كْوايَت باك أليز آفتر إِلِفِن', 'alleys = أزقة ضيقة؛ though = لكن.', 'if + verb-ing مختصر.'],
  ],
  travel_27: [
    ['Fifteen euros for adults, eight euros for students with valid college ID cards!', '15 يورو للبالغين، و 8 يورو للطلبة ببطاقة جامعية سارية المفعول!', 'فِفتِين يُوروز فور أدَلتس، إيت يُوروز فور سْتْيودَنتس وِذ فالِد كولِج آي دِي كاردز!', 'valid = سارية الصلاحية.', 'adults = البالغين.'],
    ['Admission is actually free on Sunday mornings — skip-the-line audio guides cost five dollars', 'الدخول مجاني فعلياً صباح الأحد — وأجهزة الإرشاد الصوتي السريع تكلف 5 دولارات', 'أدمِشَن إِز آكتْشوالي فْرِي أون صَندَي مورنِنغز — سْكِپ-ذا-لاين أوديو غايدز كوسْت فايف دولَرز', 'admission = رسوم الدخول؛ u في guide صامتة.', 'cost بدون s للجمع.'],
  ],
  travel_28: [
    ['Yes — Tariq leads our Arabic heritage walking tour every morning at ten sharp!', 'نعم — طارق يقود جولتنا التراثية العربية سيراً على الأقدام كل صباح العاشرة تماماً!', 'يِس — طارِق لِيدز آور أرَبِك هِرِتِج ووكِنغ تُور إِفري مورنِنغ آت تِن شارپ!', 'heritage = تراث؛ l في walking صامتة.', 'leads بالمفرد.'],
    ['We can reserve a private Arabic-speaking guide for your family with custom hotel pickup!', 'يمكننا حجز مرشد خاص ناطق بالعربية لعائلتكم مع توصيل خاص من الفندق!', 'وِي كان رِزِرف أ پْرايفِت أرَبِك-سْپِيكِنغ غايد فور يور فامِلي وِذ كَسْتَم هوتِل پِكاپ!', 'private = خاص غير مشترك مع سياح غرباء.', 'custom = مخصص حسب رغبتكم.'],
  ],
  travel_29: [
    ['Checking availability now — great news, Room 408 stays yours at the same nightly rate!', 'أتأكد من التوفر الآن — خبر رائع، الغرفة 408 تبقى لك بنفس السعر الليلي!', 'تْشِيكِنغ أفايلَبِلِتي ناو — غْرَيت نْيوز، رُوم فور أو إيت سْتَيز يورز آت ذا سَيم نايتْلي رَيت!', 'yours ضمير ملكية مستقل؛ news مفردة.', 'nightly rate = سعر الليلة الواحدة.'],
    ['We are full Saturday night in standard rooms, though a quiet junior suite is open at a small discount!', 'نحن ممتلئون ليلة السبت بالغرف العادية، لكن جناحاً صغيراً هادئاً متاح بخصم بسيط!', 'وِي آر فُل ساتَردَي نايت إِن سْتاندَرد رُومز، ذو أ كْوايَت جُونيَر سْوِيت إِز أوپِن آت أ سْمول دِسكاونت!', 'مهم جداً: suite (جناح فندقي) تُنطق "سْوِيت" تماماً مثل sweet (حلو) وليس سُوت!', 'at + السعر أو الخصم.'],
  ],
  travel_30: [
    ['It was genuinely an honor hosting your family! Safe travels home and visit again anytime', 'كان شرفاً حقيقياً استضافة عائلتكم! رحلة عودة سالمة وزورونا مجدداً بأي وقت', 'إِت واز جِنْيوإِنْلي آن أونَر هوسْتِنغ يور فامِلي! سَيف تْرافِلز هوم أند فِزِت أغَين إِنيتايم', 'h في honor صامتة؛ genuinely = بصدق.', 'Safe travels عبارة توديع أصيلة للمسافر.'],
    ['Thank you for choosing us! If you leave a quick Google review, it means the world to our staff!', 'شكراً لاختياركم لنا! إذا تركتم تقييماً سريعاً على جوجل، فهذا يعني الكثير لطاقمنا!', 'ثانك يو فور تْشُوزِنغ أَس! إِف يو لِيف أ كْوِك غُوغِل رِفْيو، إِت مِينز ذا وُرد تو آور سْتاف!', 'mean the world = يهمنا كثيراً ويسعدنا جداً!', 'after for نضع ing.'],
  ],
  travel_31: [
    ['Our corner rooms overlook the sparkling bay while studio units face quiet palm courtyards', 'غرفنا بالزاوية تطل على الخليج المتلألئ بينما تواجه الأجنحة أفنية النخيل الهادئة', 'آور كورنَر رُومز أوفرلُوك ذا سْپاركْلِنغ بَي وايل سْتْيوديو يُونِتس فَيس كْوايَت پام كورتْياردز', 'l في palm صامتة تماماً! قل "پام"!', 'overlook / face مترادفان للإطلالة.'],
    ['Fourth-floor oceanfront suites include private balconies watching sunrise directly over the water', 'أجنحة الطابق الرابع المواجهة للبحر تشمل شرفات خاصة لمشاهدة الشروق فوق الماء مباشرة', 'فورث-فْلور أوشَنفرَنت سْوِيتْس إِنكْلُود پْرايفِت بالكُنِيز ووتْشِنغ صَنرايز دَيرِكْتلي أوفر ذا ووتر', 'suite = سْوِيت؛ ocean = أوشن.', 'fourth-floor صفة بلا s.'],
  ],
  travel_32: [
    ['How do smart backpackers stretch their travel money across two full weeks abroad?', 'كيف يمدد المسافرون الأذكياء ميزانيتهم عبر أسبوعين كاملين بالخارج؟', 'هاو دو سْمارت باكپاكَرز سْتْرِتْش ذِير تْرافِل مَني أكروس تُو فُل وِيكس أبرود؟', 'backpackers = رحالة بحقيبة الظهر.', 'stretch money = يدبّر المصاريف بذكاء.'],
    ['Choosing clean central hostels with free breakfast leaves room for museum tickets and tours', 'اختيار نُزل وسط مدينة نظيفة مع فطور مجاني يترك مجالاً لتذاكر المتاحف والجولات', 'تْشُوزِنغ كْلِين سِنتْرال هوسْتِلز وِذ فْرِي بْرِيكفَست لِيفز رُوم فور مْيوزِيَم تِكِتس أند تُورز', 'room هنا اسم غير معدود معناه "متسع أو فائض في الميزانية"!', 'leaves بالمفرد لأن Choosing مفرد.'],
  ],
  travel_33: [
    ['Yes — hand me your blue garage stub and I’ll stamp free three-hour guest parking right now!', 'نعم — ناولني ورقة المرآب الزرقاء وسأختم موقفاً مجانياً لثلاث ساعات للضيوف حالاً!', 'يِس — هاند مي يور بْلُو غَراج سْتَاب أند آيل سْتامپ فْرِي ثْرِي-آور غِست پاركِنغ رايت ناو!', 'stub = كعب التذكرة الورقية؛ stamp = يختم.', 'three-hour صفة بلا s.'],
    ['Restaurant guests get fifty percent validation when spending over twenty-five euros downstairs', 'ضيوف المطعم يحصلون على تخفيض موقف 50% عند الإنفاق فوق 25 يورو بالأسفل', 'رِسْتورانت غِسْتس غِت فِفتي پِرسِنت فالِدَيشن وِين سْپِندِنغ أوفر تْوِينتي-فايف يُوروز داونْسْتِيرز', 'restaurant تُلفظ بمقطعين ونصف: رِس-تْرو-نت!', 'when + verb-ing مختصرة.'],
  ],
  travel_34: [
    ['Yes, a two-hundred-dollar refundable hold goes on your card and drops automatically at checkout!', 'نعم، حجز مؤقت مسترد بمئتي دولار يُسجل على بطاقتك ويُلغى تلقائياً عند الخروج!', 'يِس، أ تُو-هَندْرِد-دولَر رِيفَندَبِل هولد غوز أون يور كارد أند دْروپْس أوتوماتِكلي آت تْشِيك آوت!', 'hold = تعليق مؤقت للمبلغ لا سحب فعلي!', 'drops = ينفك التجميد تلقائياً.'],
    ['Wait — can I pay that deposit in cash and take it right back in cash on departure?', 'انتظر — هل يمكنني دفع ذلك التأمين نقداً واستلامه فوراً نقداً عند المغادرة؟', 'وِيت — كان آي پَي ذات دِپوزِت إِن كاش أند تَيك إِت رايت باك إِن كاش أون دِپارتْشَر؟', 'on departure = عند المغادرة.', 'in cash = نقداً.'],
  ],
  travel_35: [
    ['Sure! Would you prefer an automatic hatchback with built-in Apple CarPlay?', 'أكيد! هل تفضل سيارة هاتشباك أوتوماتيك مع نظام Apple CarPlay مدمج؟', 'شُور! وُود يو پْرِفِر آن أوتوماتِك هاتْشباك وِذ بِلْت-إِن آپِل كارپْلَي؟', 'built-in = مدمج من المصنع (u صامت: بِلْت).', 'an قبل automatic.'],
    ['Remember to photograph every bumper scratch on your phone before driving off our lot!', 'تذكر تصوير كل خدش في الصدام بهاتفك قبل الخروج من مرآبنا!', 'رِمِمبَر تو فوتوغراف إِفري بامپَر سْكْراتْش أون يور فون بيفور دْرايفِنغ أوف آور لوت!', 'lot = ساحة تأجير السيارات.', 'before + verb-ing.'],
  ],
  travel_36: [
    ['Smart thinking — cellular signal drops completely past the second mountain tunnel!', 'تفكير ذكي — إشارة الشبكة تنقطع تماماً بعد النفق الجبلي الثاني!', 'سْمارت ثِنكِنغ — سِلْيولَر سِغْنال دْروپْس كَمپْلِيتْلي پاسْت ذا سِكند ماونتِن تَنَل!', 'tunnel = نفق؛ cellular = شبكة الجوال.', 'drops بالمفرد.'],
    ['Download the entire region map on Wi-Fi back at the hotel while charging a power bank too', 'حمّل خريطة المنطقة كاملة على الواي فاي بالفندق مع شحن شاحن متنقل أيضاً', 'داونلود ذا إِنتاير رِيجَن ماپ أون واي فاي باك آت ذا هوتِل وايل تْشارجِنغ أ پاوَر بانك تُو', 'power bank = بطارية الشحن الاحتياطية.', 'entire = بالكامل.'],
  ],
  travel_37: [
    ['For visitors outside Europe, carry both your national license and your official IDP booklet!', 'للزوار من خارج أوروبا، احمل رخصتك الوطنية وكتيب الرخصة الدولية IDP معاً!', 'فور فِزِتَرز آوتسايد يُورَپ، كاري بوث يور ناشَنال لايسِنس أند يور أوفِشَل آي دِي پِي بُوكْلِت!', 'Europe تُنطق يُو-رَپ.', 'IDP = International Driving Permit.'],
    ['Rental counters ask to inspect the physical card — phone photos alone won’t unlock the keys!', 'مكاتب التأجير تطلب فحص البطاقة الأصلية المطبوعة — صور الجوال وحدها لا تسلم المفاتيح!', 'رِنتال كاونتَرز آسْك تو إِنْسْپِكت ذا فِزِكال كارد — فون فوتوز ألون وونت أنلوك ذا كِيز!', 'physical = ورقي/بلاستيكي حقيقي.', 'won’t = will not.'],
  ],
  travel_38: [
    ['Look right outside stop seven next to the fountain — buses arrive every fifteen minutes!', 'انظر تماماً خارج المحطة 7 بجانب النافورة — الباصات تصل كل 15 دقيقة!', 'لُوك رايت آوتسايد سْتوپ سِفِن نِكست تو ذا فاونْتِن — بَسِز أرايف إِفري فِفتِين مِنتْس!', 'buses أو busses وتُنطق بَ-سِز.', 'every + الجمع للمواعيد المتكررة.'],
    ['Your two-day ticket includes headphones in eight languages plus a sunset river boat ride!', 'تذكرتك ليومين تشمل سماعات بثماني لغات مع جولة قارب نهري وقت الغروب!', 'يور تُو-دَي تِكِت إِنكْلُودز هِدفونز إِن إيت لانغوِجِز پْلَس أ صَنسِت رِفَر بوت رايد!', 'boat ride = نزهة بالقارب.', 'two-day بلا s كصفة.'],
  ],
  travel_39: [
    ['Wait — why is the check-out invoice forty dollars higher than my booking app price?', 'انتظر — لماذا فاتورة الخروج أعلى بـ 40 دولاراً من سعر تطبيق الحجز؟', 'وِيت — واي إِز ذا تْشِيك-آوت إِنفويس فورتي دولَرز هايَر ذان ماي بُوكِنغ آپ پْرايس؟', 'higher مقارنة من high (gh صامتة!).', 'than أداه المقارنة.'],
    ['None here — city tax and pool towels are already included in your transparent rate!', 'لا شيء هنا — ضريبة المدينة ومناشف المسبح مشمولة أصلاً في سعرك الشفاف!', 'نَن هِير — سِتي تاكس أند پُول تاوِلز آر أولرِيدي إِنكْلُودِد إِن يور تْرانسْپِيرَنت رَيت!', 'none = لا شيء على الإطلاق.', 'transparent = واضح وشفاف.'],
  ],
  travel_40: [
    ['Wait — did you notify your home bank before flying internationally tonight?', 'انتظر — هل أبلغت بنكك المحلي قبل السفر الدولي الليلة؟', 'وِيت — دِد يو نوتِفاي يور هوم بانك بيفور فْلايِنغ إِنتَرناشَنَلي تونايت؟', 'notify = يخطر/يُبلغ رسمياً.', 'before + verb-ing.'],
    ['Always carry one backup Visa and fifty euros cash just in case a machine loses signal!', 'احمل دائماً بطاقة فيزا احتياطية و50 يورو نقداً تحسباً لانقطاع إشارة الجهاز!', 'أولْوِيز كاري وَن باكاپ فِيزا أند فِفتي يُوروز كاش جَست إِن كَيس أ ماشِين لُوزِز سِغْنال!', 'just in case = تحسباً للطوارئ.', 'loses بمفرد (s بالآخر).'],
  ],
  travel_41: [
    ['Skip the crowded souvenir strip — where do locals shop for real spices and snacks?', 'دعنا من شارع الهدايا المزدحم — من أين يشتري السكان البهارات والوجبات الحقيقية؟', 'سْكِپ ذا كْراودِد سُوفَنِير سْتْرِپ — وِير دو لوكالز شوپ فور رِيَل سْپايسِز أند سْناكس؟', 'souvenir تُنطق سُو-فَ-نِير (تذكار سفر).', 'shop for = يتسوق بحثاً عن.'],
    ['Walk three streets behind the cathedral Saturday morning — everything is fresher and half price!', 'امشِ ثلاثة شوارع خلف الكاتدرائية صباح السبت — كل شيء أطزج وبنصف السعر!', 'ووك ثْرِي سْتْرِيتس بيهايند ذا كَثِيدْرال ساتَردَي مورنِنغ — إِفريثِنغ إِز فْرِشَر أند هاف پْرايس!', 'cathedral = كاتدرائية تاريخية؛ l في walk و half صامتة!', 'fresher = أكثر طزاجة.'],
  ],
  travel_42: [
    ['What happens if someone’s passport gets stolen inside a crowded metro car?', 'ماذا يفعل المرء إذا سُرق جواز سفره داخل عربة مترو مزدحمة؟', 'وات هاپِنز إِف صَموَنز پاسپورت غِتْس سْتولِن إِنْسايد أ كْراودِد مِترو كار؟', 'gets stolen = يُسرق (مبني للمجهول غير رسمي).', 'someone’s للملكية.'],
    ['File a local police report first, then our concierge drives you straight to your embassy desk', 'قدم بلاغ شرطة محلياً أولاً، ثم يوصلك موظفنا مباشرة لمكتب سفارتك', 'فايل أ لوكال پُولِيس رِپورت فِرست، ذِن آور كونسِيِرج دْرايفز يو سْتْرَيت تو يور إِمبَسي دِسْك', 'file a report = يسجل محضراً؛ drives بالجمع لا بل مفرد.', 'police تُلفظ پَ-لِيس.'],
  ],
  travel_43: [
    ['How do experienced travelers find truly authentic restaurants in tourist towns?', 'كيف يجد المسافرون ذوو الخبرة مطاعم أصيلة حقاً في المدن السياحية؟', 'هاو دو إِكْسْپِيريَنسْت تْرافِلَرز فايند تْرولي أوثِنتِك رِسْتورانتْس إِن تُورِسْت تاونز؟', 'authentic = أصيل ونقي بدون تصنّع؛ th فيها "ث".', 'towns = بلدات/مدن.'],
    ['Look for short menus written only in the local language and crowded with neighborhood families!', 'ابحث عن قوائم قصيرة مكتوبة باللغة المحلية فقط ومزدحمة بعائلات الحي!', 'لُوك فور شورت مِنْيوز رِتِن أونلي إِن ذا لوكال لانغوِج أند كْراودِد وِذ نَيبَرهُود فامِلِيز!', 'w في written صامتة؛ gh في neighborhood صامتة!', 'crowded with = مكتظ بـ.'],
  ],
  travel_44: [
    ['Sure! Hold it against the black reader square above the handle until it turns green', 'بالتأكيد! قرّبها من القارئ الأسود فوق المقبض حتى تضيء باللون الأخضر', 'شُور! هولد إِت أغَينست ذا بْلاك رِيدَر سْكْوِير أبَف ذا هاندِل أنتِل إِت تِرنز غْرِين', 'turns + لون = يتغير لونه إلى كذا!', 'until + مضارع بسيط.'],
    ['Gym is open twenty-four hours, and the rooftop pool stays heated until nine-thirty PM', 'النادي مفتوح 24 ساعة، ومسبح السطح يبقى مدفأً حتى 9:30 مساءً', 'جِم إِز أوپن تْوِينتي-فور آورز، أند ذا رُوفتوپ پُول سْتَيز هِيتِد أنتِل ناين-ثِرتي پِي إِم', 'heated = مدفأ.', 'stays + صفة.'],
  ],
  travel_45: [
    ['Why shouldn’t tourists cram ten museums into two days?', 'لماذا لا ينبغي للسياح حشر عشرة متاحف في يومين؟', 'واي شُودنت تُورِسْتس كْرام تِن مْيوزِيَمز إِنتو تُو دَيز؟', 'cram = يحشو؛ l في shouldn’t صامتة.', 'museums مْيو-زِيَمز.'],
    ['Leaving slow afternoons free for local cafés turns a rushed checklist into real memories!', 'ترك فترات بعد الظهيرة هادئة لمقاهي الحي يحول قائمة السفر المستعجلة لذكريات حقيقية!', 'لِيفِنغ سْلو آفترنونز فْرِي فور لوكال كافَيز تِرنز أ رَشْت تْشِكلِست إِنتو رِيَل مِمورِيز!', 'memories جمع memory.', 'turn A into B = يحوّل إلى.'],
  ],
  travel_46: [
    ['Do standard city bank cards already cover hospital flights abroad?', 'هل بطاقات البنوك العادية تغطي أصلاً الإخلاء الطبي الجوي بالخارج؟', 'دو سْتاندَرد سِتي بانك كاردز أولرِيدي كَفَر هوسپِتال فْلايتْس أبرود؟', 'cover = يغطي تأمينياً.', 'abroad = خارج البلد بدون to.'],
    ['Always read the fine print — cheap mountain sports often require a dedicated rider!', 'اقرأ البنود الدقيقة دائماً — الرياضات الجبلية الرخيصة غالباً تتطلب ملحقاً تأمينياً مخصصاً!', 'أولْوِيز رِيد ذا فاين پْرِنت — تْشِيپ ماونتِن سْپورتس أوفِن رِكْوايَر أ دِدِكَيتِد رايدَر!', 'fine print = الشروط الصغيرة الدقيقة بأسفل العقد!', 'rider في التأمين تعني ملحق تغطية إضافي.'],
  ],
  travel_47: [
    ['We flew straight into a 3,500-meter mountain town — why do I feel dizzy today?', 'طرنا مباشرة لبلدة جبلية بارتفاع 3500 متر — لماذا أشعر بدوار اليوم؟', 'وِي فْلُو سْتْرَيت إِنتو أ ثْرِي ثاوزَند فايف هَندْرِد مِيتَر ماونتِن تاون — واي دو آي فِيل دِزي تودَي؟', 'flew ماضي fly وتُنطق فْلُو.', 'dizzy = مصاب بدوار.'],
    ['Rest day one, sip extra water steadily, and climb high gradually tomorrow morning', 'استرح في اليوم الأول، واشرب ماءً إضافياً بانتظام، واصعد للمرتفعات تدريجياً صباح الغد', 'رِسْت دَي وَن، سِپ إِكْسْترا ووتر سْتِدِلي، أند كْلايم هاي غْراجوالي تومورو مورنِنغ', 'b في climb صامتة: كْلايم! sip = يرتشف ببطء.', 'gradually = بتدرج.'],
  ],
  travel_48: [
    ['Why did the exact same island room cost half as much back in March?', 'لماذا كانت نفس غرفة الجزيرة تماماً بنصف السعر في شهر مارس؟', 'واي دِد ذا إِغزاكت سَيم آيلَند روم كوسْت هاف آز مَتش باك إِن مارتْش؟', 's في island صامتة: آي-لَند! l في half صامتة.', 'cost نفس الشكل بالماضي والمصدر.'],
    ['Booking shoulder-season dates saves forty percent while keeping sunshine and quiet beaches!', 'الحجز في المواسم الانتقالية يوفر 40% مع بقاء الشمس والشواطئ الهادئة!', 'بُوكِنغ شولدَر-سِيزِن دَيتس سَيفز فورتي پِرسِنت وايل كِيپِنغ صَنشاين أند كْوايَت بِيتْشِز!', 'shoulder season = الموسم المعتدل بين الذروة والركود.', 'saves مفرد لأن booking مفرد.'],
  ],
  travel_49: [
    ['Any local etiquette tips before visiting families and markets in another country?', 'هل من نصائح آداب محلية قبل زيارة العائلات والأسواق في بلد آخر؟', 'إِني لوكال إِتِيكِت تِپْس بيفور فِزِتِنغ فامِلِيز أند ماركِتس إِن أناذَر كَنتْري؟', 'etiquette تُلفظ إِ-تِ-كِت.', 'before + verb-ing.'],
    ['Learn "hello," "please," and "thank you" in their language — smiles open doors everywhere!', 'تعلّم "مرحباً" و"من فضلك" و"شكراً" بلغتهم — الابتسامات تفتح كل الأبواب في كل مكان!', 'لِرن هَلو، پْلِيز، أند ثانك يو إِن ذِير لانغوِج — سْمايلز أوپِن دورز إِفريوِير!', 'language تُلفظ لانغوِج.', 'everywhere = في جميع الأماكن.'],
  ],
  travel_50: [
    ['Check the cancellation line carefully before clicking confirm on your room!', 'راجع سطر الإلغاء بدقة قبل الضغط على تأكيد حجز غرفتك!', 'تْشِيك ذا كانسِلَيشن لاين كِيرفُلي بيفور كْلِكِنغ كَنفِرم أون يور روم!', 'before + verb-ing (clicking).', 'line = بند/سطر بالصفحة.'],
    ['Thank goodness I set a calendar alert two days prior — we moved flights penalty-free!', 'شكراً لله أنني ضبطت تنبيهاً بالتقويم قبل يومين — غيرنا الرحلات بلا أي غرامة!', 'ثانك غُودنِس آي سِت أ كالِندَر ألِرت تُو دَيز پْرايَر — وِي مُوفد فْلايتس پِنَلتي-فْرِي!', 'penalty-free = معفى من غرامة التغيير.', 'thank goodness عبارة شارع شائعة للتنفس بارتياح.'],
  ],
};
