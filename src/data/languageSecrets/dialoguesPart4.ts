import { DialogueCompanion } from './dialogueHelper';

export const PATIENTS_DIALOGUES: Record<string, DialogueCompanion> = {
  patients_01: [
    ['Good morning! What brings you to the clinic today?', 'صباح الخير! ما الذي أتى بك إلى العيادة اليوم؟', 'غُود مورنِنغ! وات بْرِنغز يو تو ذا كْلِنِك تودَي؟', 'brings = يجلب/يأتي بـ؛ clinic = عيادة.', 'سؤال الطبيب الأول للمريض.'],
    ['How long have you felt weak and feverish — since yesterday?', 'منذ متى تشعر بالضعف والحمى — منذ أمس؟', 'هاو لونغ هاف يو فِلت وِيك أند فِيفَرِش — سِنس يِسْتَردَي؟', 'weak = ضعيف الجسم؛ since = منذ.', 'استفسار متابعة فوري.'],
  ],
  patients_02: [
    ['Where exactly does it hurt right now, sir?', 'أين يؤلمك تحديداً الآن يا سيدي؟', 'وِير إِغزاكتلي دَز إِت هِرت رايت ناو، سِر؟', 'exactly = بالضبط (تُنطق إِغزاكتلي).', 'فعل hurt مع المفرد في السؤال بدون s بعد does.'],
    ['My temples keep throbbing nonstop, and bright screen light makes it worse', 'صدغاي ينبضان بالألم بلا توقف، وضوء الشاشة الساطع يزيده سوءاً', 'ماي تِمپِلز كِيپ ثْروبِنغ نونسْتوپ، أند بْرايت سْكْرِين لايت مَيكس إِت وُرس', 'throbbing = نبض ألم مستمر؛ gh في bright صامتة.', 'وصف دقيق للصداع.'],
  ],
  patients_03: [
    ['Did your tummy upset start right after lunch or late last night?', 'هل بدأ اضطراب معدتك بعد الغداء مباشرة أم في وقت متأخر ليلة أمس؟', 'دِد يور تَمي أپسِت سْتارت رايت آفتر لَنتْش أور لَيت لاسْت نايت؟', 'tummy = كلمة لطيفة دارجة للبطن؛ gh في night صامتة.', 'did + مصدر = سؤال ماضٍ.'],
    ['I have sharp cramps above my belly button and feel cold chills too', 'لدي مغص حاد فوق السرة وأشعر بقشعريرة برد أيضاً', 'آي هاف شارپ كْرامپْس أبَف ماي بِلي بَتِن أند فِيل كولد تْشِلز تُو', 'cramps = تقلصات/مغص؛ chills = رجفة برد.', 'وصف أعراض البطن.'],
  ],
  patients_04: [
    ['Have you measured your fever at home using a thermometer yet?', 'هل قست حرارتك في البيت بميزان الحرارة بعد؟', 'هاف يو مِيجَرد يور فِيفَر آت هوم يوزِنغ أ ثِرمومِتَر يِت؟', 'thermometer = ميزان الحرارة الطبي.', 'yet في آخر السؤال التام.'],
    ['Yes, it reached thirty-nine degrees an hour ago and my muscles ache', 'نعم، وصلت إلى ٣٩ درجة قبل ساعة وعضلاتي تؤلمني', 'يِس، إِت رِيتْشْد ثِرتي-ناين دِغْرِيز آن آور أغو أند ماي مَسِلز إيك', 'c في muscles صامتة! ch في ache تُلفظ "ك": إيك.', 'تحديد درجة الحرارة للطبيب.'],
  ],
  patients_05: [
    ['Are you registered already, or do you need the walk-in urgent desk?', 'هل أنت مسجل مسبقاً أم تحتاج مكتب الطوارئ الفوري بدون حجز؟', 'آر يو رِجِسْتَرد أولرِيدي، أور دو يو نِيد ذا ووك-إِن إِرجِنت دِسْك؟', 'walk-in = زيارة فورية بدون موعد مسبق (L صامتة في walk).', 'استقبال العيادة.'],
    ['My symptoms worsened suddenly since noon — could a doctor see me today?', 'ساءت أعراضي فجأة منذ الظهر — هل يستطيع طبيب معاينتي اليوم؟', 'ماي سِمپْتَمز وُرسِند صَدِنلي سِنس نُون — كُود أ دوكتَر سِي مي تودَي؟', 'could ألطف صيغة لطلب الموعد العاجل.', 'تقديم الحالة للاستقبال.'],
  ],
  patients_06: [
    ['Can you swallow water comfortably, or does your neck ache too?', 'هل تستطيع بلع الماء براحة أم أن رقبتك تؤلمك أيضاً؟', 'كان يو سْوالو ووتر كَمفِرتَبْلي، أور دَز يور نِك إيك تُو؟', 'swallow = يبلع؛ comfort + bly بتخفيف الـ o.', 'فحص أعراض التهاب الحلق.'],
    ['Swallowing hurts badly and my voice sounded hoarse when I woke up', 'البلع يؤلمني بشدة وبدا صوتي مبحوحاً عندما استيقظت', 'سْوالوئِنغ هِرتْس بادلي أند ماي فويس صاوندِد هورس وِين آي ووك أپ', 'hoarse = صوت مبحوح.', 'Swallowing مصدر مفرد أخذ hurts.'],
  ],
  patients_07: [
    ['What keeps you awake when you lie down in bed?', 'ما الذي يبقيك مستيقظاً عندما تستلقي على السرير؟', 'وات كِيپْس يو أوَيك وِين يو لاي داون إِن بِد؟', 'lie down = يستلقي؛ awake = مستيقظ.', 'استفسار طبيب النوم.'],
    ['I wake up coughing after midnight and toss around until four in the morning', 'أستيقظ وأنا أسعل بعد منتصف الليل وأتقلب حتى الرابعة صباحاً', 'آي وِيك أپ كوفِنغ آفتر مِدنايت أند توس أراوند أنتِل فور إِن ذا مورنِنغ', 'gh في cough تُنطق F: كوفِنغ!', 'toss around = يتقلب أرقاً.'],
  ],
  patients_08: [
    ['Whoa, sit right down here! Did the room spin when you stood up?', 'تمهل، اجلس هنا فوراً! هل دارت الغرفة بك عندما وقفت؟', 'وُو، سِت رايت داون هِير! دِد ذا روم سْپِن وِين يو سْتُود أپ؟', 'spin = يدور بسرعة؛ stood ماضي stand.', 'استجابة سريعة للدوخة.'],
    ['Yes, my vision went dark for three seconds whenever I turned my head quickly', 'نعم، أظلمت رؤيتي لثلاث ثوانٍ كلما أدرت رأسي بسرعة', 'يِس، ماي فِجَن وِنت دارك فور ثْرِي سِكندز وِنِفر آي تِرند ماي هيد كْوِكْلي', 'whenever = كلما.', 'تفسير الدوار الانتيابي.'],
  ],
  patients_09: [
    ['Does standing feel better, or does bending forward trigger sharp pain too?', 'هل الوقوف أريح أم أن الانحناء للأمام يحفز ألماً حاداً أيضاً؟', 'دَز سْتاندِنغ فِيل بِتر، أور دَز بِندِنغ فوروُرد تْرِغَر شارپ پَين تُو؟', 'bend forward = ينحني للأمام.', 'سؤال تشخيصي لآلام الظهر.'],
    ['Sitting at my desk for twenty minutes makes my lower spine stiff and sore', 'الجلوس على مكتبي عشرين دقيقة يجعل أسفل عمودي الفقري متيبساً ومؤلماً', 'سِتِنغ آت ماي دِسْك فور تْوِينتي مِنتْس مَيكس ماي لووَر سْپاين سْتِف أند صور', 'spine = العمود الفقري؛ stiff = متيبس.', 'معلومة مهمة للطبيب.'],
  ],
  patients_10: [
    ['Hold steady — on a scale from one to ten, how strong is the pain right now?', 'اثبت — على مقياس من واحد لعشرة، ما شدة الألم الآن؟', 'هولد سْتِدي — أون أ سْكَيل فْروم وَن تو تِن، هاو سْتْرونغ إِز ذا پَين رايت ناو؟', 'scale = مقياس؛ steady = ثابت (تُنطق سْتِدي).', 'أشهر سؤال في غرف الطوارئ.'],
    ['Right now it feels like an eight out of ten around my right ankle — please hurry', 'الآن يشبه ٨ من ١٠ حول كاحلي الأيمن — من فضلك أسرع', 'رايت ناو إِت فِيلز لايك آن إَيت آوت أوف تِن أراوند ماي رايت أنكِل — پْلِيز هَري', 'out of ten = من عشرة.', 'تحديد درجة الألم بوضوح.'],
  ],
  patients_11: [
    ['Did any specific activity or lift start this ache yesterday?', 'هل بدأ أي نشاط معين أو حمل شيء ثقيل هذا الألم أمس؟', 'دِد إِني سْپِسِفِك أكتِفِتي أور لِفت سْتارت ذِس إيك يِسْتَردَي؟', 'specific = محدد؛ ache = ألم مستمر (كاف: إيك).', 'سؤال عن سبب الإصابة.'],
    ['At first it felt mild, yet by sunrise today I could barely stand up', 'في البداية بدا خفيفاً، لكن بحلول شروق اليوم لم أعد أقوى على الوقوف بالكاد', 'آت فِرست إِت فِلت مايلد، يِت باي صَنرايز تودَي آي كُود بِيرلي سْتاند أپ', 'barely = بالكاد/بصعوبة شديدة.', 'توضيح تطور الأعراض.'],
  ],
  patients_12: [
    ['Let me examine gently — point with one finger to the exact tender spot', 'دعني أفحص بلطف — أشر بإصبع واحد لموضع الألم الدقيق', 'لِت مي إِغزامِن جِنتْلي — پوينت وِذ وَن فِنغَر تو ذا إِغزاكت تِندَر سْپوت', 'tender = يؤلم عند اللمس؛ spot = نقطة/موضع.', 'توجيه الطبيب عند الفحص البدني.'],
    ['The soreness stays mostly along this rib rather than deep inside my chest', 'الألم يبقى غالباً على طول هذا الضلع وليس في عمق صدري', 'ذا صورنِس سْتَيز موسْتلي ألونغ ذِس رِب راذر ذان دِيپ إِنْسايد ماي تْشِسْت', 'rib = ضلع؛ rather than = بدلاً من.', 'تحديد مكان الألم.'],
  ],
  patients_13: [
    ['Is your cough dry and tickly, or are you bringing up phlegm?', 'هل سعالك جاف ومزعج أم تخرج معه بلغم؟', 'إِز يور كوف دْراي أند تِكْلي، أور آر يو بْرِنغِنغ أپ فْلِم؟', 'مهم: phlegm تُنطق "فْلِم" (حرف g صامت تماماً)!', 'تمييز نوع الكحة للطبيب.'],
    ['Mostly dry bursts at night — honey and warm water barely calmed my throat', 'نوبات جافة غالباً ليلاً — العسل والماء الدافئ بالكاد هدّآ حلقي', 'موسْتلي دْراي بِرسْتْس آت نايت — هَني أند وورم ووتر بِيرلي كامْد ماي ثْروت', 'l في calmed صامتة: كامْد!', 'وصف عملي للسعال.'],
  ],
  patients_14: [
    ['Have you ever had severe reactions to antibiotics or pain tablets?', 'هل سبق أن أصبت بردود فعل شديدة تجاه المضادات الحيوية أو مسكنات الألم؟', 'هاف يو إِفَر هاد سِفِير رِياكْشنز تو آنتيبايوتِكس أور پَين تابْلِتْس؟', 'reaction = رد فعل تحسسي.', 'فحص أمان المريض قبل وصف العلاج.'],
    ['Always note it in orange on my medical chart so nobody orders penicillin', 'دوّنها دائماً باللون البرتقالي في ملفي الطبي كي لا يطلب أحد بنسلين', 'أولْوِيز نوت إِت إِن أورِنج أون ماي مِدِكال تْشارت صو نوبَدي أوردَرز پِنِسِلِن', 'chart = سجل المريض؛ nobody فعلها مفرد (orders).', 'إجراء وقائي مهم.'],
  ],
  patients_15: [
    ['Let us take a chest X-ray first to check your lungs clearly before choosing pills', 'لنلتقط صورة أشعة للصدر أولاً لفحص رئتيك بوضوح قبل اختيار الحبوب', 'لِت أَس تَيك أ تْشِسْت إِكْس-رَي فِرست تو تْشِيك يور لَنغز كْلِيرلي بيفور تْشُوزِنغ پِلز', 'before + verb-ing.', 'إجابة الطبيب وتبرير الفحص.'],
    ['We will run a quick CBC blood panel right downstairs and review it in forty minutes', 'سنجري تحليل دم شامل سريع في الطابق السفلي ونراجعه خلال أربعين دقيقة', 'وِي وِل رَن أ كْوِك سِي بِي سِي بْلَد پانَل رايت داونْسْتِيرز أند رِفْيو إِت إِن فورتي مِنتْس', 'CBC = تعداد الدم الكامل (Complete Blood Count).', 'خطة تشخيص سريعة.'],
  ],
  patients_16: [
    ['Just one tablet after breakfast and one after dinner for seven days', 'حبة واحدة فقط بعد الفطور وواحدة بعد العشاء لسبعة أيام', 'جَست وَن تابْلِت آفتر بْرِيكفَست أند وَن آفتر دِنَر فور سِفِن دَيز', 'نستخدم for قبل المدة الزمنية الكاملة.', 'وصفة سهلة الحفظ.'],
    ['Never pass four tablets inside twenty-four hours, even when fever spikes', 'لا تتجاوز أبداً أربع حبات خلال ٢٤ ساعة، حتى عندما ترتفع الحرارة', 'نِفَر پاس فور تابْلِتْس إِنْسايد تْوِينتي-فور آورز، إِيفِن وِين فِيفَر سْپايكس', 'pass هنا بمعنى يتخطى الحد الأقصى للجرعة.', 'تحذير ضد زيادة المسكن.'],
  ],
  patients_17: [
    ['No — swallow it right after food so it never irritates your stomach lining', 'لا — ابلعه مباشرة بعد الطعام كي لا يهيّج بطانة معدتك أبداً', 'نو — سْوالو إِت رايت آفتر فُود صو إِت نِفَر إِرِتَيتْس يور سْتَمَك لاينِنغ', 'irritate = يهيّج أو يسبب التهاباً.', 'حماية المعدة من المسكنات.'],
    ['Yes, morning thyroid tablets absorb best thirty minutes before breakfast with water only', 'نعم، حبوب الغدة الدرقية الصباحية تُمتص أفضل قبل الفطور بثلاثين دقيقة بالماء فقط', 'يِس، مورنِنغ ثايرويد تابْلِتْس أبزورب بِست ثِرتي مِنتْس بيفور بْرِيكفَست وِذ ووتر أونلي', 'thyroid = الغدة الدرقية (بالثاء).', 'توقيت دقيق لبعض الحبوب.'],
  ],
  patients_18: [
    ['Has nausea caused actual vomiting, or just queasiness when smelling food?', 'هل سبب الغثيان قيئاً فعلياً أم مجرد انزعاج ولوعة عند شم الطعام؟', 'هاز نوشا كوزد آكتْشوال فومِتِنغ، أور جَست كْوِيزِنِس وِين سْمِلِنغ فُود؟', 'vomiting = تقيؤ؛ queasiness = لوعة خفيفة.', 'استيضاح طبيب الباطنية.'],
    ['Sipping cold ginger water slowly helps, yet solid breakfast turns my stomach right away', 'رشف ماء الزنجبيل البارد ببطء يساعد، لكن الفطور الصلب يقلب معدتي فوراً', 'سِپِنغ كولد جِنجَر ووتر سْلوْلي هِلپْس، يِت صولِد بْرِيكفَست تِرنز ماي سْتَمَك رايت أواي', 'turn my stomach تعبير دارج معناه يثير غثياني.', 'وصف تفاعلي للأعراض.'],
  ],
  patients_19: [
    ['Does clear fluid drip down too, or do you feel heavy pressure behind your cheeks?', 'هل ينزل سائل شفاف أيضاً أم تشعر بضغط ثقيل خلف خدّيك؟', 'دَز كْلِير فْلُوئِد دْرِپ داون تُو، أور دو يو فِيل هِفي پْرِشَر بيهايند يور تْشِيكْس؟', 'cheek = خدّ؛ pressure = ضغط بالجيوب الأنفية.', 'فحص أعراض الجيوب والزكام.'],
    ['Saline nasal spray clears both sides gently so I can finally breathe tonight', 'بخاخ الأنف الملحي يفتح الجانبين بلطف حتى أتنفس أخيراً الليلة', 'سَيلِين نَيزَل سْپْرَي كْلِيرز بوث سايدز جِنتْلي صو آي كان فاينَلي بْرِيذ تونايت', 'breathe بالـ e في النهاية فعل: بْرِيذ (يتنفس).', 'نصيحة آمنة لعلاج الاحتقان.'],
  ],
  patients_20: [
    ['Of course — stop by reception on your way out for your signed two-day rest note', 'بالطبع — مر بالاستقبال وأنت خارج لاستلام ورقة الراحة الموقعة ليومين', 'أوف كورس — سْتوپ باي رِسِپْشَن أون يور وِي آوت فور يور سايند تُو-دَي رِست نوت', 'stop by = يمر سريعاً على مكتب ما.', 'تسهيل إداري للمريض.'],
    ['Yes, the doctor signed three days off work electronically straight to your email', 'نعم، وقّع الطبيب إجازة ثلاثة أيام من العمل إلكترونياً مباشرة إلى بريدك', 'يِس، ذا دوكتَر سايند ثْرِي دَيز أوف وُرْك إِلِكْتْرونِكلي سْتْرَيت تو يور إيمَيل', 'days off = أيام إجازة مرضية.', 'تقرير إلكتروني سريع.'],
  ],
  patients_21: [
    ['Did you hear a crack when falling, or can you put slight weight on that foot?', 'هل سمعت صوت طقطقة عند السقوط أم تستطيع تحميل وزن خفيف على تلك القدم؟', 'دِد يو هِير أ كْراك وِين فولِنغ، أور كان يو پُت سْلايت وَيت أون ذات فُوت؟', 'weight تُنطق وَيت (gh صامتة).', 'سؤال فحص الكسور الأولي.'],
    ['It swelled up purple within ten minutes and I could not hop inside without help', 'تورم وأصبح بنفسجياً خلال عشر دقائق ولم أستطع القفز للداخل بدون مساعدة', 'إِت سْوِلد أپ پِرپِل وِذِن تِن مِنتْس أند آي كُود نوت هوپ إِنْسايد وِذاوت هِلپ', 'swell ماضيه الشاذ swelled (أو swollen كصفة).', 'توضيح خطورة الإصابة.'],
  ],
  patients_22: [
    ['Do you notice dizziness or ankle swelling along with breathlessness?', 'هل تلاحظ دوخة أو تورماً في الكاحلين بالتزامن مع ضيق التنفس؟', 'دو يو نوتِس دِزِنِس أور أنكِل سْوِلِنغ ألونغ وِذ بْرِثْلِسنِس؟', 'along with = مقترناً بـ.', 'فحص تكميلي لأمراض القلب والرئة.'],
    ['I have to stop halfway up to the second floor and rest against the handrail', 'أضطر للتوقف في منتصف الطريق للطابق الثاني والاستناد على الدرابزين', 'آي هاف تو سْتوپ هافْوَي أپ تو ذا سِكند فْلور أند رِست أغَينست ذا هاندرَيل', 'handrail = مسند الدرج الجانبي.', 'تعبير وصفي دقيق للجهد.'],
  ],
  patients_23: [
    ['Most patients feel fever dropping within forty-eight hours of their first dose', 'يشعر معظم المرضى بانخفاض الحرارة خلال ٤٨ ساعة من أول جرعة', 'موسْت پَيشَنتْس فِيل فِيفَر دْروپِنغ وِذِن فورتي-إَيت آورز أوف ذِير فِرست دوس', 'within = خلال مهلة.', 'إجابة تمنح الطمأنينة والوضوح.'],
    ['Swelling should calm down in three days; call us early if redness spreads further', 'ينبغي أن يهدأ التورم خلال ثلاثة أيام؛ اتصل بنا مبكراً إذا توسع الاحمرار أكثر', 'سْوِلِنغ شُود كام داون إِن ثْرِي دَيز؛ كول أَس إِرلي إِف رِيدنِس سْپْرِدز فِرذر', 'further = أبعد/بشكل أوسع.', 'متابعة مسار الشفاء.'],
  ],
  patients_24: [
    ['Have you been able to sip warm chicken broth or electrolyte drinks today?', 'هل تمكنت من رشف مرق دجاج دافئ أو مشروبات تعويض الأملاح اليوم؟', 'هاف يو بِن إَيبِل تو سِپ وورم تْشِكِن بْروث أور إِلِكْتْرولايت دْرِنكس تودَي؟', 'broth = مرق خفيف (ثاء)؛ sip = يرتشف ببطء.', 'فحص خطورة الجفاف عند المريض.'],
    ['Just plain toast and applesauce stayed down, though I feel dizzy standing long', 'فقط الخبز المحمص السادة ومهروس التفاح بقيا بمعدتي، لكني أدوخ عند الوقوف طويلاً', 'جَست پْلَين توسْت أند آبِلصوص سْتَيد داون، ذو آي فِيل دِزي سْتاندِنغ لونغ', 'stayed down = بقي في المعدة دون قيء.', 'وصف عملي بالعيادة.'],
  ],
  patients_25: [
    ['It feels like sharp stabbing spikes right inside my eardrum whenever I chew food', 'يبدو كوخزات طاعنة حادة داخل طبلة أذني تماماً كلما مضغت الطعام', 'إِت فِيلز لايك شارپ سْتابِنغ سْپايكس رايت إِنْسايد ماي إِيردْرَم وِنِفر آي تْشُو فُود', 'eardrum = طبلة الأذن؛ chew = يمضغ.', 'وصف دقيق للألم الحاد.'],
    ['It is more of a dull throbbing pressure — felt blocked ever since my flight landed', 'إنه أشبه بضغط نابض خفيف — أشعر بانسدادها منذ هبوط رحلتي الجوية', 'إِت إِز مور أوف أ دَل ثْروبِنغ پْرِشَر — فِلت بْلوكت إِفَر سِنس ماي فْلايت لاندِد', 'ever since = منذ تلك اللحظة تحديداً.', 'سبب شائع لألم الأذن بعد الطيران.'],
  ],
  patients_26: [
    ['Is your jaw swollen along the cheek, and does cold water set it off?', 'هل فكك متورم على طول الخد، وهل الماء البارد يثير الألم؟', 'إِز يور جو سْوولِن ألونغ ذا تْشِيك، أند دَز كولد ووتر سِت إِت أوف؟', 'jaw = الفك السفلي/العلوي؛ set off = يشعل/يثير الألم.', 'تشخيص ألم الضرس.'],
    ['Please ask if they offer emergency same-day slots because sleeping hurts badly', 'من فضلك اسأل إن كانوا يوفرون مواعيد طارئة بنفس اليوم لأن النوم يؤلم بشدة', 'پْلِيز آسْك إِف ذَي أوفر إِمِرجَنسِي سَيم-دَي سْلوتْس بيكوز سْلِيپِنغ هِرتْس بادلي', 'same-day = في ذات اليوم.', 'طلب عاجل بعيادة الأسنان.'],
  ],
  patients_27: [
    ['Hold off sharing towels until the doctor confirms whether it is viral or contact allergy', 'توقف عن مشاركة المناشف حتى يؤكد الطبيب إن كان فيروسياً أم حساسية تلامس', 'هولد أوف شِيرِنغ تاوِلز أنتِل ذا دوكتَر كَنفِرمز وِذر إِت إِز فايرَل أور كونتَكت ألِرجي', 'hold off + ing = يؤجل أو يمتنع مؤقتاً.', 'وقاية عائلية ذكية.'],
    ['Heat rash or detergent irritation cannot spread to anyone — let us double-check now', 'حساسية الحر أو تهيّج مسحوق الغسيل لا تنتقل لأي شخص — دعنا نفحص الآن للتأكد', 'هِيت راش أور دِتِرجَنت إِرِتَيشن كانوت سْپْرِد تو إِنيوَن — لِت أَس دَبِل-تْشِيك ناو', 'detergent = مسحوق غسيل؛ spread ماضيه ومصدره spread.', 'طمأنة مبنية على الفحص.'],
  ],
  patients_28: [
    ['Does squeezing your eyes shut and blinking restore focus for a second?', 'هل إغماض عينيك بقوة والرمش يعيد التركيز لثانية واحدة؟', 'دَز سْكْوِيزِنغ يور آيز شَت أند بْلِنكِنغ رِستور فوكَس فور أ سِكند؟', 'blink = يرمش؛ squeeze = يعصر/يغمض بقوة.', 'تمييز جفاف العين عن ضعف النظر.'],
    ['Street signs start looking haloed at night too, so maybe I need new lenses', 'لافتات الشوارع بدأت تبدو بهالات حولها ليلاً أيضاً، فربما أحتاج عدسات جديدة', 'سْتْرِيت ساينز سْتارت لُوكِنغ هَيلود آت نايت تُو، صو مَيبي آي نِيد نْيو لِنزِز', 'halo = هالة ضوئية حول المصابيح.', 'ملاحظة بصرية مهمة لطبيب العيون.'],
  ],
  patients_29: [
    ['Standard out-of-pocket GP visits are forty dollars including simple vitals screening', 'زيارة الطبيب العام المباشرة بدون تأمين ٤٠ دولاراً شاملة فحص العلامات الحيوية', 'سْتاندَرد آوت-أوف-پوكِت جِي پِي فِزِتْس آر فورتي دولارز إِنكْلُودِنغ سِمپِل فايتَلز سْكْرِينِنغ', 'out-of-pocket = دفع مباشر من جيب المريض بدون تأمين.', 'GP = طبيب عام.'],
    ['The flat self-pay fee is fifty dollars, though labs and X-rays bill separately', 'رسم الدفع الذاتي الثابت خمسون دولاراً، غير أن المختبر والأشعة يُحاسبان بشكل منفصل', 'ذا فْلات سِلف-پَي فْي إِز فِفتي دولارز، ذو لابز أند إِكْس-رَيز بِل سِپَرِتْلي', 'separately = بشكل منفصل (تُنطق سِ-پَ-رِتْلي).', 'شفافية واضحة للتكاليف.'],
  ],
  patients_30: [
    ['Tell me right away if any medication term sounds confusing so I translate simply', 'أخبرني فوراً إذا بدا أي مصطلح طبي محيّراً لأشرحه ببساطة', 'تِل مي رايت أواي إِف إِني مِدِكَيشن تِرم صاوندز كَنفْيوزِنغ صو آي تْرانسْلَيت سِمپْلي', 'right away = حالاً.', 'تعاون مثالي بين الطبيب والمريض.'],
    ['Could you write each daily pill step cleanly on this paper so I follow it at home?', 'هل يمكنك كتابة كل خطوة دواء يومية بوضوح على هذه الورقة لأتبعها في البيت؟', 'كُود يو رايت إِيتْش دَيلي پِل سْتِپ كْلِيرلي أون ذِس پَيپَر صو آي فولو إِت آت هوم؟', 'w في write صامتة؛ step = خطوة.', 'تجنب أخطاء الفهم اللغوي.'],
  ],
  patients_31: [
    ['Did any numbness or pins-and-needles tingle down into your toes too?', 'هل نزل أي خدر أو تنميل كوخز الإبر وصولاً إلى أصابع قدمك أيضاً؟', 'دِد إِني نَمنِس أور پِنز-أند-نِيدِلز تِنغِل داون إِنتو يور توز تُو؟', 'مهم: حرف b في numbness صامت تماماً! قل "نَمنِس" (خدر)! pins-and-needles = تنميل.', 'فحص ضغط الأعصاب كعرق النسا.'],
    ['Yes, bending to tie my shoes sends a hot zap down the back of my calf', 'نعم، الانحناء لربط حذائي يرسل صعقة ألم ساخنة أسفل خلف ساقي', 'يِس، بِندِنغ تو تاي ماي شُوز سِندز أ هوت زاپ داون ذا باك أوف ماي كاف', 'مهم جداً: حرف L في calf صامت تماماً! قل "كاف" (بطة الساق)!', 'وصف حسي ممتاز للطبيب.'],
  ],
  patients_32: [
    ['Good news — all bacterial swabs returned negative, so it is a mild viral bug', 'أخبار سارة — كل مسحات البكتيريا عادت سلبية، لذا فهي عدوى فيروسية خفيفة فقط', 'غُود نْيوز — أول باكتِيريال سْوابز رِتِرند نِغَتِف، صو إِت إِز أ مايلد فايرَل بَغ', 'bug بالعامية الطبية = فيروس/ميكروب عابر.', 'خبر مطمئن للمريض.'],
    ['One marker tested mildly elevated; let us re-run a confirmation test tomorrow morning', 'مؤشر واحد طلع مرتفعاً قليلاً؛ لنعد اختبار التأكيد غداً صباحاً', 'وَن ماركَر تِسْتِد مايلدْلي إِلِفَيتِد؛ لِت أَس رِي-رَن أ كَنفِرمَيشن تِست تومورو مورنِنغ', 'elevated = مرتفع عن الحد الطبيعي.', 'خطة متابعة متزنة.'],
  ],
  patients_33: [
    ['Does the joint feel warm or tight when you try bending it fully?', 'هل يبدو المفصل دافئاً أو مشدوداً عندما تحاول ثنيه بالكامل؟', 'دَز ذا جوينت فِيل وورم أور تايت وِين يو تْراي بِندِنغ إِت فُولي؟', 'joint = مفصل الركبة أو الكوع.', 'try + verb-ing = يجرب.'],
    ['Climbing down stairs feels puffy and stiff, though icing it for fifteen minutes helps', 'النزول على الدرج يبدو متورماً ومتصلباً، لكن وضع الثلج ١٥ دقيقة يخفف منه', 'كْلايمِنغ داون سْتِيرز فِيلز پَفي أند سْتِف، ذو آيسِنغ إِت فور فِفتِين مِنتْس هِلپْس', 'puffy = منتفخ/متورم؛ b في climbing صامتة.', 'عناية أولية بإصابات المفاصل.'],
  ],
  patients_34: [
    ['Sometimes yes — mild tension headaches happen during week one while your body adjusts', 'أحياناً نعم — صداع التوتر الخفيف يحدث في الأسبوع الأول بينما يتكيف جسمك', 'صَمْتايمز يِس — مايلد تِنْشن هِيدَيكْس هاپِن دْيورِنغ وِيك وَن وايل يور بودي أجَسْتْس', 'adjusts = يتأقلم/يتكيف.', 'إجابة صريحة وعلمية.'],
    ['Check the leaflet together right now — blurred eyesight requires switching brands early', 'لنراجع النشرة معاً الآن — تشوش البصر يستدعي تبديل الدواء مبكراً', 'تْشِيك ذا لِيفلِت توغِذر رايت ناو — بْلِرد آيسايت رِكْوايَرز سْوِتْشِنغ بْراندز إِرلي', 'leaflet = نشرة الدواء الداخلية.', 'أمان دوائي مسؤول.'],
  ],
  patients_35: [
    ['Avoid heavy greasy dinners for three days beforehand and stop eating after midnight prior', 'تجنب وجبات العشاء الدسمة لثلاثة أيام قبلها وتوقف عن الأكل بعد منتصف الليل مسبقاً', 'أفويد هِفي غْرِيسي دِنَرز فور ثْرِي دَيز بيفورهاند أند سْتوپ إِيتِنغ آفتر مِدنايت پْرايَر', 'greasy = دهني/دسم؛ prior = قبله مباشرة.', 'توجيهات ما قبل الجراحة.'],
    ['Switch to clear liquids twenty-four hours prior so your anesthesia goes smoothly', 'تحول للسوائل الصافية قبل ٢٤ ساعة حتى يمر تخديرك بسلاسة', 'سْوِتْش تو كْلِير لِكْوِدز تْوِينتي-فور آورز پْرايَر صو يور أنِسْثِيجا غوز سْمُوذلي', 'smoothly = بدون مضاعفات.', 'إعداد آمن للتخدير.'],
  ],
  patients_36: [
    ['How many weeks will I stay off my feet if we book the knee ligament fix?', 'كم أسبوعاً سأبقى بعيداً عن المشي إذا حجزنا عملية رباط الركبة؟', 'هاو مِني وِيكس وِل آي سْتَي أوف ماي فِيت إِف وِي بُوك ذا نِي لِغَمِنت فِكْس؟', 'k في knee صامتة: نِي! off my feet = بدون مشي.', 'تخطيط ما قبل العملية.'],
    ['I run a small shop alone — how soon can I drive safely and carry light boxes?', 'أدير متجراً صغيراً بمفردي — متى أستطيع القيادة بأمان وحمل صناديق خفيفة؟', 'آي رَن أ سْمول شوپ ألون — هاو سُون كان آي دْرايف سَيفْلي أند كَاري لايت بوكسِز؟', 'run كفعل تأتي بمعنى يدير عملاً أو متجراً!', 'مناقشة واقعية لوقت النقاهة.'],
  ],
  patients_37: [
    ['Yes — six weeks of targeted physical therapy and anti-inflammatory gels cure most mild tears', 'نعم — ستة أسابيع من العلاج الطبيعي الموجه والمراهم المضادة للالتهاب تعالج معظم التمزقات الخفيفة', 'يِس — سِكْس وِيكس أوف تارغِتِد فِزِكال ثِراپي أند آنتي-إِنفْلامَتُري جِلز كْيور موسْت مايلد تِيرز', 'tear كاسم لتمزق العضلة تُنطق "تَير"، وعكس دمعة (تِير)!', 'علاج محافظ قبل الجراحة.'],
    ['We can try an ultrasound-guided joint injection first and keep surgery strictly as plan B', 'نستطيع تجربة حقنة مفصل موجهة بالسونار أولاً ونبقي الجراحة كخطة بديلة تماماً', 'وِي كان تْراي آن ألتراساوند-غايدِد جوينت إِنجِكْشن فِرست أند كِيپ سِرجَري سْتْرِكْتلي آز پْلان بِي', 'ultrasound = السونار/الموجات فوق الصوتية.', 'plan B = خطة احتياطية ثانية.'],
  ],
  patients_38: [
    ['Are you logging your meter readings before breakfast or two hours after lunch?', 'هل تسجل قراءات الجهاز قبل الفطور أم بعد الغداء بساعتين؟', 'آر يو لوغِنغ يور مِيتَر رِيدِنغز بيفور بْرِيكفَست أور تُو آورز آفتر لَنتْش؟', 'logging = تدوين في سجل يومي.', 'تقييم قراءات السكري.'],
    ['Yesterday it hit two hundred twenty after juice, then dropped down to seventy by five PM', 'أمس وصلت ٢٢٠ بعد العصير، ثم هبطت إلى ٧٠ بحلول الخامسة مساءً', 'يِسْتَردَي إِت هِت تُو هَندْرِد تْوِينتي آفتر جُوس، ذِن دْروپْت داون تو سِفِنتي باي فايف پِي إم', 'dropped down = هبطت بسرعة.', 'تقديم سجل قراءات دقيق.'],
  ],
  patients_39: [
    ['What is causing this pressure around my chest — is it dangerous?', 'ما سبب هذا الضغط حول صدري — هل هو خطير؟', 'وات إِز كوزِنغ ذِس پْرِشَر أراوند ماي تْشِسْت — إِز إِت دَينجَرَس؟', 'dangerous = خطير (بالجيم المعطشة).', 'سؤال مباشر عند سماع مصطلحات صعبة.'],
    ['Draw me a quick stick sketch if needed — I learn much faster visually', 'ارسم لي تخطيطاً بسيطاً سريعاً إذا لزم الأمر — أفهم أسرع بالصور كثيراً', 'دْرو مي أ كْوِك سْتِك سْكِتْش إِف نِيدِد — آي لِرن مَتش فاسْتَر فِجوالي', 'sketch = رسم توضيحي سريع؛ t في sketch صامتة.', 'visually = بصرياً.'],
  ],
  patients_40: [
    ['Yes, fill out our blue release slip and we hand over a USB or secure link today', 'نعم، املأ استمارة التصريح الزرقاء ونسلمك فلاشاً أو رابطاً آمناً اليوم', 'يِس، فِل آوت آور بْلُو رِلِيس سْلِپ أند وِي هاند أوفر أ يُو إِس بِي أور سِكْيور لِنك تودَي', 'fill out = يملأ استمارة؛ release = إذن الإفراج عن الملف.', 'إجراء رسمي واضح.'],
    ['Log into our patient portal anytime — every CT scan and lab sheet downloads in PDF', 'ادخل لبوابة المرضى أي وقت — كل صورة مقطعية وورقة تحليل تتحمل بصيغة PDF', 'لوغ إِنتو آور پَيشَنت پورتَل إِنيتايم — إِفري سِي تِي سْكان أند لاب شِيت داونلودز إِن پِي دِي إِف', 'portal = منصة المريض الإلكترونية.', 'حل رقمي مريح.'],
  ],
  patients_41: [
    ['How many espressos do you drink daily, and does stress spike too?', 'كم كوب إسبريسو تشرب يومياً، وهل يرتفع التوتر أيضاً؟', 'هاو مِني إِسْپْرِيسوز دو يو دْرِنك دَيلي، أند دَز سْتْرِس سْپايك تُو؟', 'espresso بالسين (إِسْپْرِيسو) وليس إكس!', 'تقصي أسباب خفقان القلب.'],
    ['My chest feels like a fluttering bird for ten seconds, even while sitting calmly at night', 'أشعر بصدري كطائر يرفرف لعشر ثوانٍ، حتى أثناء الجلوس بهدوء ليلاً', 'ماي تْشِسْت فِيلز لايك أ فْلاتَرِنغ بِرد فور تِن سِكندز، إِيفِن وايل سِتِنغ كامْلي آت نايت', 'flutter = رفرفة/خفقان؛ l في calmly صامتة.', 'وصف ملموس للخفقان.'],
  ],
  patients_42: [
    ['Yes, Dr. Nadia runs Tuesday morning clinics — should I move your slot to nine?', 'نعم، الدكتورة نادية تدير عيادة صباح الثلاثاء — هل أنقل موعدك للتاسعة؟', 'يِس، دوكتَر نادْيا رَنز تْيوزدَي مورنِنغ كْلِنِكس — شُود آي مُوف يور سْلوت تو ناين؟', 'runs تعني تدير/تقود هنا.', 'استجابة محترمة جداً.'],
    ['Our female specialist is away until Friday; would you prefer waiting or keeping a nurse inside?', 'أخصائيتنا مجازة حتى الجمعة؛ هل تفضلين الانتظار أم وجود ممرضة في الغرفة؟', 'آور فِيمَيل سْپِشَلِست إِز أواي أنتِل فرايدَي؛ وُود يو پْرِفِر وَيتِنغ أور كِيپِنغ أ نِرس إِنْسايد؟', 'prefer يتبعها verb-ing (waiting).', 'احترام خصوصية المريضة.'],
  ],
  patients_43: [
    ['Expect numbness for about two hours — avoid hot drinks until feeling fully returns', 'توقع خَدَراً لقرابة ساعتين — تجنب المشروبات الساخنة حتى يعود الإحساس بالكامل', 'إِكْسْپِكت نَمنِس فور أباوت تُو آورز — أفويد هوت دْرِنكس أنتِل فِيلِنغ فُولي رِتِرنز', 'numbness b صامتة: نَمنِس.', 'حماية اللسان والشفتين من الحرق بعد بنج الأسنان.'],
    ['Take one mild tablet right before numbness fades so soreness never catches up', 'خذ حبة مسكن خفيفة قبيل زوال البنج حتى لا يفاجئك الألم', 'تَيك وَن مايلد تابْلِت رايت بيفور نَمنِس فَيدز صو صورنِس نِفَر كاتْشِز أپ', 'fade = يتلاشى تدريجياً.', 'نصيحة عملية للمريض.'],
  ],
  patients_44: [
    ['Take it as soon as you remember — unless your evening dose is less than four hours away', 'خذها فور تذكرك — ما لم تبقَ أقل من أربع ساعات على جرعة المساء', 'تَيك إِت آز سُون آز يو رِمِمبَر — أنْلِس يور إِيفنِنغ دوس إِز لِس ذان فور آورز أواي', 'as soon as = حالما/بمجرد أن.', 'قاعدة ذهبية لتعويض الجرعة الفائتة.'],
    ['Wait until tomorrow morning at eight and resume normally without taking two at once', 'انتظر حتى الثامنة صباح الغد واستأنف بشكل طبيعي دون أخذ حبتين معاً', 'وِيت أنتِل تومورو مورنِنغ آت إَيت أند رِزْيوم نورمَلي وِذاوت تَيكِنغ تُو آت وَنس', 'resume = يستأنف بانتظام (تُنطق رِ-زْيوم).', 'تجنب الجرعة المزدوجة.'],
  ],
  patients_45: [
    ['Are you comfortable scheduling the operation right next month as discussed?', 'هل أنت مرتاح لجدولة العملية الشهر القادم مباشرة كما ناقشنا؟', 'آر يو كَمفِرتَبِل سْكِجُولِنغ ذا أوپَرَيشن رايت نِكست مَنث آز دِسْكَسْد؟', 'discussed نهايتها t خفيفة: دِسْكَسْت.', 'قرار الجراحة المخطط له.'],
    ['Could we forward my MRI disc to a specialist downtown first just to feel completely certain?', 'هل يمكننا إرسال قرص الرنين المغناطيسي لأخصائي آخر بوسط المدينة أولاً كي نطمئن تماماً؟', 'كُود وِي فوروُرد ماي إِم آر آي دِسْك تو أ سْپِشَلِست داونتاون فِرست جَست تو فِيل كَمپْلِيتلي سِرتِن؟', 'MRI = أشعة الرنين المغناطيسي.', 'طلب رأي ثانٍ باحترام.'],
  ],
  patients_46: [
    ['Quite likely — tight deadlines and poor sleep commonly ignite classic migraine aura attacks', 'محتمل جداً — المهل الضاغطة وقلة النوم تشعل عادةً نوبات الشقيقة المصحوبة بهالة', 'كْوايت لايكلي — تايت دِيدلاينز أند پُور سْلِيپ كومَنلي إِغْنايت كْلاسِك مايغْرَين أورا أتاكس', 'ignite = يشعل/يوقد؛ quite بحرف i الطويلة: كْوايت.', 'ربط التوتر بالصداع النصفي.'],
    ['Keep a simple food-and-sleep migraine diary for two weeks so we pinpoint exact triggers cleanly', 'احتفظ بمفكرة بسيطة للطعام والنوم والصداع لأسبوعين كي نحدد المحفزات بدقة', 'كِيپ أ سِمپِل فُود-أند-سْلِيپ مايغْرَين دايَري فور تُو وِيكس صو وِي پِنپوينت إِغزاكت تْرِغَرز كْلِيرلي', 'diary = مفكرة يومية (عكس dairy ألبان!).', 'pinpoint = يحدد بالإصبع بدقة.'],
  ],
  patients_47: [
    ['When can I expect to walk without crutches and return gently to jogging?', 'متى أتوقع أن أمشي بدون عكازات وأعود بلطف للجري الخفيف؟', 'وِين كان آي إِكْسْپِكت تو ووك وِذاوت كْرَتْشِز أند رِتِرن جِنتْلي تو جوغِنغ؟', 'crutches = عكازات؛ l في walk صامتة.', 'التطلع للعودة للنشاط.'],
    ['Show me each monthly milestone — crutches, desk return, and full sports freedom', 'أرني كل محطة شهرية — العكازات، العودة للمكتب، وحرية الرياضة الكاملة', 'شو مي إِيتْش مَنثلي مايلْسْتون — كْرَتْشِز، دِسْك رِتِرن، أند فُل سْپورتْس فْرِيدَم', 'milestone = محطة تقدم واضحة.', 'خط زمني للتأهيل.'],
  ],
  patients_48: [
    ['Occasionally mild skin redness or temporary fatigue shows up months later, mostly treatable early', 'أحياناً يظهر احمرار خفيف بالجلد أو إرهاق مؤقت بعد أشهر، وغالباً يُعالج مبكراً', 'أوكَيجُنَلي مايلد سْكِن رِيدنِس أور تِمپُرَري فَتِيغ شوز أپ مَنثْس لَيتَر، موسْتلي تْرِيتَبِل إِرلي', 'fatigue = إرهاق/تعب (فَ-تِيغ، بدون لفظ ue)!', 'إجابة شفافة من الطبيب.'],
    ['We track heart and lung labs every six months afterward so subtle shifts never catch you off guard', 'نتابع تحاليل القلب والرئة كل ستة أشهر لاحقاً كي لا تفاجئك أي تغيرات دقيقة', 'وِي تْراك هارت أند لَنغ لابز إِفري سِكْس مَنثْس آفتَروُرد صو سَتِل شِفتْس نِفَر كاتْش يو أوف غارد', 'b في subtle صامتة: سَتِل؛ off guard = على حين غرة.', 'رعاية طويلة الأمد.'],
  ],
  patients_49: [
    ['Describe how your joints behaved since our Monday morning checkup!', 'صف لي كيف تصرفت مفاصلك منذ فحص صباح الإثنين!', 'دِسْكرايب هاو يور جوينتْس بِيهَيفْد سِنس آور مَندَي مورنِنغ تْشِيكاپ!', 'behave = يتصرف/يستجيب؛ checkup = فحص طبي.', 'متابعة مسار الأعراض.'],
    ['Do I need an adjustment to my baseline dose before traveling out of town this weekend?', 'هل أحتاج تعديلاً على جرعتي الأساسية قبل السفر خارج المدينة نهاية الأسبوع؟', 'دو آي نِيد آن أجَسْتْمِنت تو ماي بَيسْلاين دوس بيفور تْرافِلِنغ آوت أوف تاون ذِس وِيكإند؟', 'baseline = الجرعة المعتادة الأساسية.', 'استشارة وقائية قبل السفر.'],
  ],
  patients_50: [
    ['Yes, twelve outpatient rehab visits automatically pre-approve once the surgeon signs your form', 'نعم، تتم الموافقة المسبقة على ١٢ جلسة تأهيل خارجية فور توقيع الجراح استمارتك', 'يِس، تْوِلف آوتپَيشَنت رِيهاب فِزِتْس أوتوماتِكلي پْرِي-أپْروف وَنس ذا سِرجَن ساينز يور فورم', 'outpatient = مراجعة عيادات خارجية؛ rehab = تأهيل.', 'pre-approve = موافقة تأمين مسبقة.'],
    ['In-home physiotherapy is covered for two weeks first, then we transition you smoothly to the center', 'العلاج الطبيعي المنزلي مشمول لأسبوعين أولاً، ثم ننقلك بسلاسة إلى المركز', 'إِن-هوم فِزيوثِراپي إِز كَفَرد فور تُو وِيكس فِرست، ذِن وِي تْرانسِجَن يو سْمُوذلي تو ذا سِنتَر', 'physiotherapy = العلاج الطبيعي.', 'وضوح التغطية التأمينية.'],
  ],
};

export const BUSINESS_DIALOGUES: Record<string, DialogueCompanion> = {
  business_01: [
    ['Coffee was great — are you ready to dive into next quarter’s numbers?', 'كانت القهوة رائعة — هل أنت مستعد للغوص في أرقام الربع القادم؟', 'كوفي واز غْرَيت — آر يو رِيدي تو دايف إِنتو نِكست كْوورْتَرز نَمبرز؟', 'dive into = ينغمس/يبدأ بجدية في موضوع.', 'quarter = ربع السنة المالي.'],
    ['Please sit down — let us review distribution margins and store expansion right away', 'تفضل بالجلوس — لنراجع هوامش التوزيع وتوسع المتاجر فوراً', 'پْلِيز سِت داون — لِت أَس رِفْيو دِستْرِبْيوشن مارجِنز أند سْتور إِكْسْپانْشن رايت أواي', 'expansion = توسع تجاري.', 'بداية عملية للاجتماع.'],
  ],
  business_02: [
    ['We set aside twenty-five thousand dollars strictly for pilot tooling and ads', 'خصصنا خمسة وعشرين ألف دولار حصراً لأدوات التجربة والإعلانات', 'وِي سِت أسايد تْوِينتي-فايف ثاوزَند دولارز سْتْرِكْتلي فور پايْلَت تُولِنغ أند آدز', 'set aside = يدخر/يخصص مالاً لهدف محدد.', 'pilot = مشروع تجريبي أولي.'],
    ['The lean cap sits at ten thousand dollars this quarter unless revenue clears fifty thousand', 'الحد الأعلى للتكلفة المقتصد هو ١٠ آلاف دولار هذا الربع ما لم تتجاوز الإيرادات ٥٠ ألفاً', 'ذا لِين كاپ سِتْس آت تِن ثاوزَند دولارز ذِس كْوورْتَر أنْلِس رِفِنْيو كْلِيرز فِفتي ثاوزَند', 'lean = رشيق ومقتصد بالمصاريف؛ cap = سقف الإنفاق.', 'إدارة مالية منضبطة.'],
  ],
  business_03: [
    ['Did the regional supermarket chain confirm our holiday supply contract today?', 'هل أكدت سلسلة السوبرماركت الإقليمية عقد التوريد للموسم اليوم؟', 'دِد ذا رِيجُنال سُوپَرماركِت تْشَين كَنفِرم آور هولِدَي سَپْلاي كونتْراكت تودَي؟', 'chain هنا معناها سلسلة فروع تجارية.', 'استفسار فوري عن الصفقة.'],
    ['Yes — twelve thousand units locked for Q4 plus full renewal option next spring!', 'نعم — ثبتنا ١٢ ألف وحدة للربع الرابع مع خيار تجديد كامل الربيع القادم!', 'يِس — تْوِلف ثاوزَند يُونِتْس لوكْت فور كْيو فور پْلَس فُل رِنْيوال أوپْشن نِكست سْپْرِنغ!', 'Q4 = الربع الرابع من السنة (Quarter 4).', 'نجاح مبيعات B2B.'],
  ],
  business_04: [
    ['How did online orders perform compared to the third quarter?', 'كيف كان أداء الطلبات الإلكترونية مقارنة بالربع الثالث؟', 'هاو دِد أونلاين أوردَرز پَرفورم كَمپِيرد تو ذا ثِرد كْوورْتَر؟', 'compared to = مقارنة بـ.', 'تقييم الأداء التجاري.'],
    ['Repeating wholesale accounts pushed net earnings up eighteen percent year over year', 'حسابات الجملة المتكررة رفعت صافي الأرباح ١٨٪ مقارنة بالعام الماضي', 'رِپِيتِنغ هولسَيل أكاونتْس پُشْد نِت إِيرنِنغز أپ إيتِين پِرسِنت يِير أوفر يِير', 'year over year (YoY) = مقارنة سنوية بالسنة السابقة.', 'w في wholesale صامتة: هول-سَيل.'],
  ],
  business_05: [
    ['Should we stock twice as many units before next month’s expo?', 'هل نخزن ضعف الكمية قبل معرض الشهر القادم؟', 'شُود وِي سْتوك تْوايس آز مِني يُونِتْس بيفور نِكست مَنثْس إِكْسْپو؟', 'expo = معرض تجاري؛ twice as many = ضعف العدد.', 'تخطيط المخزون.'],
    ['Customer repeat purchases already doubled — shelf stock empties out every Friday!', 'إعادة الشراء من العملاء تضاعفت بالفعل — الرفوف تفرغ كل جمعة!', 'كَسْتَمَر رِپِيت پِرتْشِسِز أولرِيدي دَبِلد — شِلف سْتوك إِمپْتِيز آوت إِفري فرايدَي!', 'ch في purchase خفيفة مثل "ش/تْش": پِر-تْشِس.', 'دليل طلب حقيقي بالسوق.'],
  ],
  business_06: [
    ['Did the distributor request an itemized PDF before releasing Monday’s wire?', 'هل طلب الموزع فاتورة مفصلة بصيغة PDF قبل تحويل حوالة الإثنين؟', 'دِد ذا دِستْرِبْيوتَر رِكْوِست آن آيتِمايزد پِي دِي إِف بيفور رِلِيسِنغ مَندَيز وايَر؟', 'itemized = مفصلة بنداً ببند.', 'before + verb-ing.'],
    ['Sure — make sure our VAT number and IBAN sit cleanly at the bottom of the bill', 'أكيد — تأكد أن رقمنا الضريبي والآيبان واضحان أسفل الفاتورة', 'شُور — مَيك شُور آور فْي إي تِي نَمبَر أند آيبان سِت كْلِيرلي آت ذا بوتَم أوف ذا بِل', 'VAT = ضريبة القيمة المضافة؛ IBAN رقم الحساب الدولي.', 'متابعة قسم الحسابات.'],
  ],
  business_07: [
    ['Small family cafés needing fast daily pastry delivery without extra kitchen staff', 'المقاهي العائلية الصغيرة التي تحتاج توصيل معجنات يومياً سريعاً دون موظفي مطبخ إضافيين', 'سْمول فامِلي كافَيز نِيدِنغ فاسْت دَيلي پَيسْتْري دِلِفَري وِذاوت إِكْسْترا كِتْشِن سْتاف', 'pastry = مخبوزات وحلويات.', 'تحديد دقيق لشريحة العملاء.'],
    ['Busy working parents aged twenty-eight to forty-five buying healthy ready meals weekly', 'الأهالي العاملون المشغولون بين ٢٨ و ٤٥ عاماً يشترون وجبات جاهزة صحية أسبوعياً', 'بِزي وُرْكِنغ پِيرَنتْس إَيجْد تْوِينتي-إَيت تو فورتي-فايف بايِنغ هِلثي رِيدي مِيلز وِيكْلي', 'busy تُلفظ "بِزي" بالكسرة وليس بوزي!', 'تعريف واضح لشخصية المشتري.'],
  ],
  business_08: [
    ['Can self-funded cash cover three new city warehouses right away?', 'هل تستطيع السيولة الذاتية تغطية ثلاثة مستودعات جديدة بالمدينة فوراً؟', 'كان سِلف-فَندِد كاش كَفَر ثْرِي نْيو سِتي وِيرهاوسِز رايت أواي؟', 'self-funded = ممول ذاتياً بدون استثمار خارجي.', 'سؤال توسع مالي.'],
    ['Let us polish our pitch deck first before emailing seed funds next Tuesday', 'لنصقل عرضنا التقديمي أولاً قبل مراسلة صناديق التمويل الأولي الثلاثاء القادم', 'لِت أَس پولِش آور پِتْش دِيك فِرست بيفور إيمَيلِنغ سِيد فَندز نِكست تْيوزدَي', 'pitch deck = شرائح عرض المشروع للمستثمر.', 'استعداد جولة التمويل.'],
  ],
  business_09: [
    ['Are packaging boxes and online store checkout links completely tested?', 'هل صناديق التغليف وروابط الدفع بالمتجر الإلكتروني مختبرة بالكامل؟', 'آر پاكِجِنغ بوكسِز أند أونلاين سْتور تْشِيكآوت لِنكس كَمپْلِيتلي تِسْتِد؟', 'packaging = التغليف التجاري؛ checkout = إتمام الشراء.', 'فحص ما قبل الإطلاق.'],
    ['Our logo, slogan, and launch video go live at nine AM sharp tomorrow!', 'شعارنا والوصف وفيديو الإطلاق تُنشر مباشرة الساعة التاسعة صباحاً غداً!', 'آور لوغو، سْلوغَن، أند لونتْش فِديو غو لايف آت ناين إي إم شارپ تومورو!', 'slogan = الشعار اللفظي؛ go live = يدخل البث الحي.', 'إطلاق الهوية التجارية.'],
  ],
  business_10: [
    ['Why keep expensive packaging materials when cheaper plastic shrinks unit cost?', 'لماذا نحتفظ بمواد تغليف غالية بينما البلاستيك الأرخص يخفض تكلفة الوحدة؟', 'واي كِيپ إِكْسْپِنْسِف پاكِجِنغ مَتِيرْيالز وِين تْشِيپَر پْلاستِك شْرِنكس يُونِت كوسْت؟', 'shrinks = يقلص/ينكمش.', 'تساؤل شائع حول الجودة مقابل السعر.'],
    ['Bargain price wins only one sale, whereas durable craftsmanship turns buyers into advocates', 'السعر الرخيص يكسب بيعة واحدة فقط، بينما الحرفية المتقنة تحول المشترين إلى سفراء للعلامة', 'بارغِن پْرايس وِنز أونلي وَن سَيل، وِيرآز دْيورَبِل كْرافتْسْمَنشِپ تِرنز بايَرز إِنتو آدفُكِتْس', 'whereas = في حين أن؛ advocate = مدافع ومُروّج عن حب.', 'حكمة تجارية عميقة.'],
  ],
  business_11: [
    ['Roughly thirty-eight percent gross margin once shipping and customs clear', 'تقريباً ٣٨٪ هامش ربح إجمالي بعد تخليص الشحن والجمارك', 'رافْلي ثِرتي-إَيت پِرسِنت غْروس مارجِن وَنس شِپِنغ أند كَسْتَمز كْلِير', 'roughly تُنطق رافْلي (gh = F)! customs = الجمارك.', 'أرقام مالية دقيقة.'],
    ['After warehouse rent and ad spend, net profit settles near eighteen dollars per box', 'بعد إيجار المستودع وميزانية الإعلانات، يستقر الربح الصافي عند قرابة ١٨ دولاراً لكل صندوق', 'آفتر وِيرهاوس رِنت أند آد سْپِند، نِت پْروفِت سِتِلز نِير إيتِين دولارز پِر بوكس', 'net profit = صافي الربح؛ gross = إجمالي.', 'تمييز مهم بين الإجمالي والصافي.'],
  ],
  business_12: [
    ['Are creative videos and influencer kits approved before Tuesday’s ad kickoff?', 'هل الفيديوهات الإبداعية وحزم المؤثرين معتمدة قبل انطلاق الإعلان يوم الثلاثاء؟', 'آر كْرِيَيتِف فِديوز أند إِنفْلُوئِنسَر كِتْس أپْروفْد بيفور تْيوزدَيز آد كِكأوف؟', 'kickoff = ضربة البداية لانطلاق الحملة.', 'تحضير التسويق.'],
    ['Track cost per click closely for forty-eight hours so we cut weak creatives early', 'راقب تكلفة النقرة عن كثب لـ ٤٨ ساعة كي نوقف الإعلانات الضعيفة مبكراً', 'تْراك كوسْت پِر كْلِك كْلوسْلي فور فورتي-إَيت آورز صو وِي كَت وِيك كْرِيَيتِفز إِرلي', 'CPC = Cost Per Click (تكلفة النقرة).', 'توجيه تسويقي عملي.'],
  ],
  business_13: [
    ['What sparked your logistics platform idea last year?', 'ما الذي أشعل فكرة منصتكم اللوجستية العام الماضي؟', 'وات سْپاركت يور لوجِسْتِكس پْلاتفورم آيدِيا لاسْت يِير؟', 'spark = يشعل/يلهم؛ platform = منصة.', 'سؤال شائع لرواد الأعمال.'],
    ['Small grocers were wasting three hours daily chasing vans, so one app solved everything', 'كان أصحاب البقالات الصغيرة يهدرون ٣ ساعات يومياً يلاحقون الشاحنات، فحل تطبيق واحد المشكلة كلها', 'سْمول غْروسَرز وِر وَيسْتِنغ ثْرِي آورز دَيلي تْشَيسِنغ فانز، صو وَن آاپ سولفْد إِفريثِنغ', 'chase = يطارد/يلاحق.', 'قصة قيمة مضافة حقيقية.'],
  ],
  business_14: [
    ['Standard wholesale accounts pay thirty percent deposit upfront and balance net thirty', 'حسابات الجملة المعتادة تدفع ٣٠٪ عربوناً مقدماً والباقي خلال ٣٠ يوماً صافي', 'سْتاندَرد هولسَيل أكاونتْس پَي ثِرتي پِرسِنت دِپوزِت أپفْرَنت أند بالَنس نِت ثِرتي', 'deposit = دفعة مقدمة؛ net 30 = سداد خلال ٣٠ يوماً.', 'شروط دفع B2B قياسية.'],
    ['Full prepayment earns a four percent cash discount on pallets over five hundred boxes', 'الدفع المسبق الكامل يمنح خصماً نقدياً ٤٪ للكميات فوق ٥٠٠ صندوق', 'فُل پْرِيپَيمِنت إِيرنز أ فور پِرسِنت كاش دِسْكاونت أون پالِتْس أوفر فايف هَندْرِد بوكسِز', 'prepayment = دفع مقدم؛ pallet = منصة خشبية لشحن الكراتين.', 'حافز مالي ذكي.'],
  ],
  business_15: [
    ['Yes — commit to ten thousand units annually and unit cost drops twelve percent', 'نعم — التزم بعشرة آلاف وحدة سنوياً وتنخفض تكلفة الوحدة ١٢٪', 'يِس — كَمِت تو تِن ثاوزَند يُونِتْس آنْيوالي أند يُونِت كوسْت دْروپْس تْوِلف پِرسِنت', 'commit to = يلتزم بـ.', 'تفاوض مربح للطرفين.'],
    ['Keep our standard rate on quarter one, then unlock volume rebates starting July', 'أبقِ السعر المعتاد في الربع الأول، ثم فعّل خصومات الحجم ابتداءً من يوليو', 'كِيپ آور سْتاندَرد رَيت أون كْوورْتَر وَن، ذِن أنْلوك فوليوم رِيبَيتْس سْتارتِنغ جولاي', 'rebate = خصم استرجاعي بعد تحقيق الكمية.', 'صياغة احترافية للصفقة.'],
  ],
  business_16: [
    ['Did our storefront relaunch bring measurable sales growth this quarter?', 'هل حققت إعادة إطلاق متجرنا نمواً ملموساً في المبيعات هذا الربع؟', 'دِد آور سْتورفْرَنت رِيلونتْش بْرِنغ مِجَرَبِل سَيلز غْروث ذِس كْوورْتَر؟', 'measurable = قابل للقياس بالأرقام.', 'مراجعة الأداء الربعي.'],
    ['Online baskets led the gain while store foot traffic also jumped fourteen percent', 'السلات الإلكترونية قادت الزيادة بينما ارتفعت زيارات المتجر الفعلي ١٤٪ أيضاً', 'أونلاين باسْكِتْس لِد ذا غَين وايل سْتور فُوت تْرافِك أولصو جَمپْت فورتِين پِرسِنت', 'foot traffic = حركة الزبائن بالمتجر؛ led ماضي lead.', 'تقرير مبيعات دقيق.'],
  ],
  business_17: [
    ['Should we triple paid ad spending right away or polish customer experience first?', 'هل نضاعف إنفاق الإعلانات المدفوعة ثلاث مرات فوراً أم نحسن تجربة العميل أولاً؟', 'شُود وِي تْرِپِل پَيد آد سْپِندِنغ رايت أواي أور پولِش كَسْتَمَر إِكْسْپِيريَنس فِرست؟', 'triple = يضاعف ٣ مرات.', 'مقارنة قنوات النمو.'],
    ['Happy shoppers bring three organic friends every month at zero extra ad cost!', 'المتسوقون السعداء يجلبون ثلاثة أصدقاء مجاناً كل شهر بدون أي تكلفة إعلانية إضافية!', 'هاپي شوپَرز بْرِنغ ثْرِي أورغانِك فْرِندز إِفري مَنث آت زِيرو إِكْسْترا آد كوسْت!', 'organic = نمو طبيعي غير مدفوع.', 'قوة التوصية الشفهية.'],
  ],
  business_18: [
    ['Why do cash reserves look tighter despite steady store receipts?', 'لماذا تبدو السيولة أضيق رغم ثبات إيصالات المتجر؟', 'واي دو كاش رِزِرفز لُوك تايتَر دِسْپايت سْتِيدي سْتور رِيسِيتْس؟', 'despite = بالرغم من؛ p في receipts صامتة.', 'تحليل التكاليف.'],
    ['Let us trim unused software subscriptions and move storage out of pricey downtown lots', 'لنقلص اشتراكات البرامج غير المستخدمة وننقل التخزين خارج المواقع باهظة الثمن بوسط المدينة', 'لِت أَس تْرِم أنيوزد سوفتوير سَبْسْكْرِپْشنز أند مُوف سْتورِج آوت أوف پْرايسي داونتاون لوتْس', 'trim = يشذب/يقلص الزائد؛ pricey = غالي الثمن.', 'توفير فوري في النفقات.'],
  ],
  business_19: [
    ['FastPack leads on same-day delivery, though their returns process frustrates small shops', 'فاست باك تتصدر التوصيل بنفس اليوم، لكن إجراءات الإرجاع لديها تزعج المتاجر الصغيرة', 'فاسْتْپاك لِيدز أون سَيم-دَي دِلِفَري، ذو ذِير رِتِرنز پْروسِس فْرَسْتْرَيتس سْمول شوپْس', 'frustrate = يحبط/يزعج العميل.', 'تحليل نقاط ضعف المنافس.'],
    ['No single giant holds more than fifteen percent, so reliability gives us clear room to win', 'لا يملك عملاق واحد أكثر من ١٥٪، لذا تمنحنا الموثوقية مساحة واضحة للفوز', 'نو سِنغِل جايَنت هولدز مور ذان فِفتِين پِرسِنت، صو رِلايَبِلِتي غِفز أَس كْلِير رُوم تو وِن', 'giant = شركة عملاقة؛ room هنا تعني مجال/فرصة.', 'تقييم حصة السوق.'],
  ],
  business_20: [
    ['First-time buyers often hesitate to pay full price upfront for an unfamiliar new brand', 'المشترون الجدد يترددون غالباً في دفع السعر كاملاً مقدماً لعلامة جديدة غير مألوفة', 'فِرست-تايم بايَرز أوفِن هِزِتَيت تو پَي فُل پْرايس أپفْرَنت فور آن أنفَمِلْيَر نْيو بْراند', 'unfamiliar = غير مألوف.', 'معالجة مخاوف المشتري.'],
    ['Offering hassle-free returns removes hesitation and boosts first-order conversions sharply', 'تقديم إرجاع بدون تعقيد يزيل التردد ويرفع تحول الزوار لأول طلب بشكل حاد', 'أوفَرِنغ هاسِل-فْرِي رِتِرنز رِمُوفز هِزِتَيشن أند بُوسْتْس فِرست-أوردَر كَنفِرجَنز شارپْلي', 'hassle-free = سلس بدون أي متاعب أو إزعاج.', 'ثقة فورية للمتجر.'],
  ],
  business_21: [
    ['Yes — receivables from last month cleared today, leaving comfortable runway ahead', 'نعم — مستحقات الشهر الماضي تصفّت اليوم، مما يترك مهلة سيولة مريحة أمامنا', 'يِس — رِسِيفَبِلز فْروم لاسْت مَنث كْلِيرد تودَي، لِيفِنغ كَمفِرتَبِل رَنوَي أهيد', 'receivables = أموال لنا عند العملاء؛ runway = مدة السيولة.', 'تطمين مالي واضح.'],
    ['Collections arrive next Thursday, so ask our packaging mill for a ten-day grace window', 'التحصيلات تصل الخميس القادم، لذا اطلب من مصنع التغليف مهلة سماح عشرة أيام', 'كَلِكشنز أرايف نِكست ثُرزدَي، صو آسْك آور پاكِجِنغ مِل فور أ تِن-دَي غْرَيس وِندو', 'collections = تحصيلات المبالغ.', 'إدارة تدفق نقدي ذكية.'],
  ],
  business_22: [
    ['Should sales bonus targets reward raw volume alone each month?', 'هل ينبغي أن تكافئ أهداف المبيعات عدد المشترين الجدد فقط كل شهر؟', 'شُود سَيلز بونَس تارغِتْس رِوورد رو فوليوم ألون إِيتْش مَنث؟', 'reward = يكافئ؛ raw volume = كمية مجردة.', 'تصميم حوافز المبيعات.'],
    ['Keeping an existing client costs one-fifth of chasing a brand-new cold lead', 'الاحتفاظ بعميل حالي يكلف خُمس تكلفة مطاردة عميل بارد جديد كلياً', 'كِيپِنغ آن إِغْزِسْتِنغ كْلايَنت كوسْتْس وَن-فِفث أوف تْشَيسِنغ أ بْراند-نْيو كولد لِيد', 'cold lead = عميل محتمل لا يعرفك بعد.', 'حقيقة تسويقية راسخة.'],
  ],
  business_23: [
    ['Should we spend six months coding twenty advanced dashboards before launching publicly?', 'هل نقضي ستة أشهر في برمجة عشرين لوحة متقدمة قبل الإطلاق للعامة؟', 'شُود وِي سْپِند سِكْس مَنثْس كودِنغ تْوِينتي أدفانسْد داشْبوردز بيفور لونتْشِنغ پَبْلِكلي؟', 'spend + وقت + verb-ing.', 'فلسفة الشركات الناشئة.'],
    ['Ship one core working feature this Friday and learn straight from paying early adopters!', 'أطلق ميزة أساسية واحدة تعمل هذه الجمعة وتعلم مباشرة من أوائل المشتركين الدافعين!', 'شِپ وَن كور وُرْكِنغ فِيتْشَر ذِس فرايدَي أند لِرن سْتْرَيت فْروم پَيِنغ إِرلي أدوبْتَرز!', 'ship هنا بلغة التقنية والأعمال تعني ينشر/يطلق للناس!', 'أسلوب أسرع وأقل خسارة.'],
  ],
  business_24: [
    ['How do we cover southern cities fast without opening expensive branch offices right now?', 'كيف نغطي المدن الجنوبية سريعاً دون فتح فروع باهظة التكلفة حالياً؟', 'هاو دو وِي كَفَر صَذِرن سِتِيز فاسْت وِذاوت أوپنِنغ إِكْسْپِنْسِف بْرانتْش أوفِسِز رايت ناو؟', 'southern تُلفظ "صَ-ذِرن" (الـ th ذال).', 'خطة التوسع الإقليمي.'],
    ['Sharing existing warehouse fleets lets us reach eighty outlets inside just two weeks', 'مشاركة أساطيل المستودعات القائمة تتيح لنا الوصول إلى ٨٠ منفذاً خلال أسبوعين فقط', 'شِيرِنغ إِغْزِسْتِنغ وِيرهاوس فْلِيتْس لِتْس أَس رِيتْش إَيتي آوتلِتْس إِنْسايد جَست تُو وِيكس', 'fleet = أسطول شاحنات؛ outlet = منفذ بيع.', 'شراكة توزيع ذكية.'],
  ],
  business_25: [
    ['Conservative sales show a healthy twenty-eight percent return after covering ad spend', 'المبيعات المتحفظة تُظهر عائداً صحياً بنسبة ٢٨٪ بعد تغطية مصاريف الإعلان', 'كَنسِرفَتِف سَيلز شو أ هِلثي تْوِينتي-إَيت پِرسِنت رِتِرن آفتر كَفَرِنغ آد سْپِند', 'conservative = تقدير متحفظ حذر.', 'رد واقعي للمستثمر.'],
    ['Payback finishes around month nine if wholesale renewals stay steady above eighty percent', 'يسترد رأس المال قرابة الشهر التاسع إذا بقيت تجديدات الجملة ثابتة فوق ٨٠٪', 'پَيباك فِنِشِز أراوند مَنث ناين إِف هولسَيل رِنْيوالز سْتَي سْتِيدي أبَف إَيتي پِرسِنت', 'above = فوق مستوى معين.', 'وضوح مالي موثوق.'],
  ],
  business_26: [
    ['My college friend trusts me — do we really need lawyers drafting four-page agreements?', 'صديقي في الجامعة يثق بي — هل نحتاج حقاً لمحامين يصيغون اتفاقات من أربع صفحات؟', 'ماي كولِج فْرِند تْرَسْتْس مي — دو وِي رِيَلي نِيد لويَرز دْرافتِنغ فور-پَيج أغْرِيمِنتْس؟', 'drafting = صياغة المسودة القانونية.', 'خطأ يقع فيه الشركاء الأصدقاء.'],
    ['Clear written roles, exit rules, and equity splits keep lifelong friendships safe too!', 'تحديد الأدوار وقواعد التخارج وتوزيع الحصص كتابةً يحمي الصداقة مدى الحياة أيضاً!', 'كْلِير رِتِن رولز، إِكْزِت رُولز، أند إِكْوِتي سْپْلِتْس كِيپ لايفْلونغ فْرِندشِپْس سَيف تُو!', 'equity = حصص الملكية؛ exit = التخارج.', 'وقاية للمشروع والصداقة معاً.'],
  ],
  business_27: [
    ['Why did several popular electronics go out of stock before Black Friday?', 'لماذا نفدت عدة إلكترونيات رائجة من المخزون قبل الجمعة البيضاء؟', 'واي دِد سِفرَل پوپْيولَر إِلِكْتْرونِكس غو آوت أوف سْتوك بيفور بْلاك فرايدَي؟', 'go out of stock = ينفد من المستودع.', 'استفسار عن أزمة التوريد.'],
    ['Booking ocean containers six weeks earlier prevents port bottlenecks next season', 'حجز الحاويات البحرية قبل بستة أسابيع يمنع اختناقات الموانئ الموسم القادم', 'بُوكِنغ أوشَن كَنتَينَرز سِكْس وِيكس إِرليَر پْرِفِنتْس پورت بوتِلنِكس نِكست سِيزِن', 'ocean تُلفظ أوشَن (شين)؛ container = حاوية شحن.', 'درس عملي في إدارة التوريد.'],
  ],
  business_28: [
    ['We deliver broken replacements inside two hours automatically — zero support tickets needed!', 'نوصل البديل للقطع التالفة خلال ساعتين تلقائياً — بدون الحاجة لرفع تذاكر دعم!', 'وِي دِلِفَر بْروكِن رِپْلَيسْمِنتْس إِنْسايد تُو آورز أوتوماتِكلي — زِيرو سَپورت تِكِتْس نِيدِد!', 'replacements = قطع بديلة.', 'ميزة تنافسية واضحة ومقنعة.'],
    ['Unlike bloated generic suites, local clinics get setup done in ten minutes flat', 'بخلاف الأنظمة العامة المعقدة، تجهز العيادات المحلية الإعداد خلال عشر دقائق بالضبط', 'أنلايك بْلوتِد جِنِرِك سْوِيتْس، لوكال كْلِنِكس غِت سِتاپ دَن إِن تِن مِنتْس فْلات', 'in 10 minutes flat = في عشر دقائق بالضبط لا أكثر.', 'تحديد نقطة التفوق بدقة.'],
  ],
  business_29: [
    ['Plenty of people click our ads — why are completed checkouts still low?', 'كثيرون يضغطون على إعلاناتنا — لماذا ما زالت عمليات الشراء المكتملة منخفضة؟', 'پْلِنتي أوف پِيپِل كْلِك آور آدز — واي آر كَمپْلِيتِد تْشِيكآوتْس سْتِل لو؟', 'plenty of = كثير من.', 'تشخيص مشكلة التحويل.'],
    ['Sixty percent exit right at shipping calculation — flat five-dollar shipping lifts sales immediately', 'ستون بالمئة يخرجون عند حساب الشحن — توحيد الشحن بـ ٥ دولارات يرفع المبيعات فوراً', 'سِكستي پِرسِنت إِكْزِت رايت آت شِپِنغ كالكْيولَيشن — فْلات فايف-دولار شِپِنغ لِفتْس سَيلز إِيمِيدْيَتْلي', 'flat rate = سعر موحد ثابت.', 'تحليل عملي لقمع المبيعات.'],
  ],
  business_30: [
    ['Why prefer steady monthly memberships instead of chasing giant seasonal one-off sales?', 'لماذا نفضل العضويات الشهرية الثابتة بدلاً من ملاحقة مبيعات موسمية ضخمة متفرقة؟', 'واي پْرِفِر سْتِيدي مَنثلي مِمبَرشِپْس إِنْسْتِد أوف تْشَيسِنغ جايَنت سِيزُنال وَن-أوف سَيلز؟', 'one-off = لمرة واحدة فقط.', 'نموذج العمل المتكرر.'],
    ['Knowing next month’s baseline income lets us hire calmly and negotiate supplier rates strongly', 'معرفة الدخل الأساسي للشهر القادم تتيح لنا التوظيف بهدوء والتفاوض بقوة مع الموردين', 'نوأِنغ نِكست مَنثْس بَيسْلاين إِنكَم لِتْس أَس هايَر كامْلي أند نِغوشِيَيت سَپْلايَر رَيتْس سْتْرونغلي', 'Knowing كاسم مصدر يعامل كمفرد (lets).', 'قوة الاستقرار المالي.'],
  ],
  business_31: [
    ['How did the early investor meetings go across downtown offices today?', 'كيف سارت اجتماعات المستثمرين الأولية في مكاتب وسط المدينة اليوم؟', 'هاو دِد ذا إِرلي إِنفِسْتَر مِيتِنغز غو أكروس داونتاون أوفِسِز تودَي؟', 'did + فاعل + مصدر = سؤال ماضٍ.', 'متابعة جولة الاستثمار.'],
    ['Two partners asked for term sheets tomorrow after seeing our ninety-day client retention curve!', 'طلب شريكان مسودة الشروط غداً بعد رؤية منحنى احتفاظنا بالعملاء لـ ٩٠ يوماً!', 'تُو پارتنَرز آسْكت فور تِرم شِيتْس تومورو آفتر سِيِنغ آور ناينتي-دَي كْلايَنت رِتِنْشن كِرف!', 'term sheet = ورقة الشروط المبدئية للاستثمار.', 'تقدم إيجابي ممتاز.'],
  ],
  business_32: [
    ['Our summer drinks peak in July, then store sales drop sharply every December!', 'مشروباتنا الصيفية تبلغ ذروتها في يوليو، ثم تنخفض المبيعات بشدة كل ديسمبر!', 'آور صَمَر دْرِنكس پِيك إِن جولاي، ذِن سْتور سَيلز دْروپ شارپْلي إِفري دِسِمبَر!', 'peak كفعل تعني يبلغ الذروة.', 'وصف تذبذب الدخل الموسمي.'],
    ['Adding warm corporate catering and winter gift boxes smooths cash flow all twelve months', 'إضافة ضيافة الشركات الدافئة وصناديق هدايا الشتاء تنعّم التدفق النقدي طوال ١٢ شهراً', 'آدِنغ وورم كورپُرِت كَيتَرِنغ أند وِنتَر غِفت بوكسِز سْمُوذز كاش فْلو أول تْوِلف مَنثْس', 'catering = خدمات تموين الضيافة.', 'تنويع ذكي لتقليل المخاطرة.'],
  ],
  business_33: [
    ['Add clear training videos, self-serve billing guides, and instant smart reply shortcuts first', 'أضف فيديوهات تدريب واضحة وأدلة فواتير ذاتية واختصارات رد ذكية فورية أولاً', 'آد كْلِير تْرَينِنغ فِديوز، سِلف-سِرف بِلِنغ غايدز، أند إِنسْتَنت سْمارت رِپْلاي شورتْكَتْس فِرست', 'self-serve = خدمة ذاتية للعميل.', 'نمو مستدام بدون اختناق الدعم.'],
    ['Expand in staged regional waves rather than dumping ten thousand raw sign-ups overnight', 'توسع على موجات إقليمية متدرجة بدلاً من إدخال عشرة آلاف مشترك خام بين ليلة وضحاها', 'إِكْسْپاند إِن سْتَيجْد رِيجُنال وَيفز راذر ذان دَمپِنغ تِن ثاوزَند رو ساين-أپس أوفرنايت', 'staged = مرحلي متدرج؛ overnight = بين عشية وضحاها.', 'توازن الجودة والنمو.'],
  ],
  business_34: [
    ['Should we celebrate high product margins right away without checking Google/social ad bills?', 'هل نحتفل بهوامش المنتج المرتفعة فوراً دون مراجعة فواتير إعلانات التواصل؟', 'شُود وِي سِلِبْرَيت هاي پْروودَكت مارجِنز رايت أواي وِذاوت تْشِيكِنغ غُوغِل/سوشَل آد بِلز؟', 'ad bills = فواتير الحملات الإعلانية.', 'الفرق بين هامش المنتج وصافي الربح بعد التسويق.'],
    ['Make sure average repeat buyers stick at least four months so lifetime profit cleanly beats CAC', 'تأكد أن المشترين المتكررين يستمرون ٤ أشهر على الأقل كي يتفوق الربح الدائم على تكلفة الاستحواذ', 'مَيك شُور أفَرِج رِپِيت بايَرز سْتِك آت لِيست فور مَنثْس صو لايفْتايم پْروفِت كْلِيرلي بِيتْس سِي إي سِي', 'CAC = Customer Acquisition Cost.', 'معادلة البقاء لأي تجارة إلكترونية.'],
  ],
  business_35: [
    ['They want exclusive regional rights for five years without committing to minimum sales', 'يريدون حقوقاً إقليمية حصرية لخمس سنوات دون الالتزام بحد أدنى للمبيعات', 'ذَي وونت إِكْسْكْلُوسِف رِيجُنال رايتْس فور فايف يِيرز وِذاوت كَمِتِنغ تو مِنِمَم سَيلز', 'without + verb-ing (double t in committing).', 'خطر شائع في عقود التوزيع.'],
    ['Good call — never lock out future city partners unless guaranteed minimums protect upside', 'قرار صائب — لا تغلق الباب أمام شركاء مستقبليين ما لم تحمِ المبيعات المضمونة نمونا', 'غُود كول — نِفَر لوك آوت فْيوتْشَر سِتي پارتنَرز أنْلِس غارَنتِيد مِنِمَمز پْروتِكت أپسايد', 'good call تعبير عملي معناه حكم صائب.', 'unless = ما لم.'],
  ],
  business_36: [
    ['Our average cart sits stuck around twenty-two dollars — how do we raise revenue without buying ads?', 'متوسط سلتنا عالق عند ٢٢ دولاراً — كيف نرفع الإيراد دون شراء إعلانات جديدة؟', 'آور أفَرِج كارت سِتْس سْتَك أراوند تْوِينتي-تُو دولارز — هاو دو وِي رَيز رِفِنْيو وِذاوت بايِنغ آدز؟', 'cart = سلة التسوق الإلكترونية.', 'رفع قيمة الطلب (AOV).'],
    ['Offer a starter kit adding the charger and carry pouch for fifteen percent off bundled', 'اعرض حزمة بداية تضيف الشاحن والحقيبة بخصم ١٥٪ عند الجمع', 'أوفر أ سْتارتَر كِت آدِنغ ذا تْشارجَر أند كَاري پاوتْش فور فِفتِين پِرسِنت أوف بَندِلد', 'starter kit = باقة متكاملة للمبتدئين.', 'استراتيجية رفع السلة المجربة.'],
  ],
  business_37: [
    ['Yes — eighty-four shoppers placed paid refundable pre-orders within the first week!', 'نعم — حجز ٨٤ متسوقاً طلبات مسبقة مدفوعة قابلة للاسترداد خلال الأسبوع الأول!', 'يِس — إَيتي-فور شوپَرز پْلَيسْد پَيد رِفَندَبِل پْرِي-أوردَرز وِذِن ذا فِرست وِيك!', 'pre-order = طلب مسبق قبل الإنتاج الكبير.', 'أقوى دليل نية شراء.'],
    ['Not yet — let us run a smoke-test landing page first before wiring factory deposits', 'ليس بعد — لنطلق صفحة هبوط اختبارية أولاً قبل تحويل عربون المصنع', 'نوت يِت — لِت أَس رَن أ سْموك-تِست لاندِنغ پَيج فِرست بيفور وايرِنغ فاكتُري دِپوزِتْس', 'smoke test = اختبار رغبة السوق الفعلي بتكلفة بسيطة.', 'وقاية من المخزون الراكد.'],
  ],
  business_38: [
    ['One freight ship broke down this week — should we go silent until containers dock?', 'تعطلت سفينة شحن هذا الأسبوع — هل نصمت حتى ترسو الحاويات؟', 'وَن فْرَيت شِپ بْروك داون ذِس وِيك — شُود وِي غو سايلَنت أنتِل كَنتَينَرز دوك؟', 'freight = شحن ثقيل (تُنطق فْرَيت)؛ dock = ترسو السفينة.', 'سؤال إدارة الأزمات.'],
    ['Email buyers honestly right now with live tracking plus a small gift voucher for waiting', 'راسل المشترين بصدق الآن مع رابط تتبع حي وقسيمة هدية صغيرة مقابل الانتظار', 'إيمَيل بايَرز أونِسْتلي رايت ناو وِذ لايف تْراكِنغ پْلَس أ سْمول غِفت فاوتْشَر فور وَيتِنغ', 'h في honestly صامتة: أونِسْتلي!', 'الشفافية تحول الأزمة لولاء.'],
  ],
  business_39: [
    ['Why study top global e-commerce stores closely when our local market is smaller?', 'لماذا ندرس كبار متاجر التجارة العالمية عن كثب بينما سوقنا المحلي أصغر؟', 'واي سْتَدي توپ غْلوبال إِي-كومِرس سْتورز كْلوسْلي وِين آور لوكال ماركِت إِز سْمولَر؟', 'e-commerce = التجارة الإلكترونية.', 'قيمة المقارنة المعيارية.'],
    ['Cutting dispatch time from forty-eight hours to same-day packing immediately boosted reorders', 'تقليص وقت التجهيز من ٤٨ ساعة إلى التغليف بنفس اليوم رفع إعادة الطلب فوراً', 'كَتِنغ دِسْپاتْش تايم فْروم فورتي-إَيت آورز تو سَيم-دَي پاكِنغ إِيمِيدْيَتْلي بُوسْتِد رِيأوردَرز', 'dispatch = شحن/إرسال الطرود.', 'التنفيذ السريع يصنع الفارق.'],
  ],
  business_40: [
    ['A rival just slashed prices thirty percent to steal clients — should we drop ours lower?', 'منافس خفض أسعاره للتو ٣٠٪ لخطف العملاء — هل نخفض أسعارنا أقل منه؟', 'أ رايفَل جَست سْلاشْد پْرايسِز ثِرتي پِرسِنت تو سْتِيل كْلايَنتْس — شُود وِي دْروپ آورز لووَر؟', 'rival = منافس تجاري؛ steal = يسرق/يخطف.', 'قرار تسعير استراتيجي.'],
    ['Price wars leave nobody standing — double down on speed, warranty, and local support instead!', 'حروب الأسعار لا تبقي أحداً واقفاً — ضاعف التركيز على السرعة والضمان والدعم المحلي بدلاً منها!', 'پْرايس وورز لِيف نوبَدي سْتاندِنغ — دَبِل داون أون سْپِيد، وورَنتي، أند لوكال سَپورت إِنْسْتِد!', 'double down on = يضاعف استثماره وجهده في ميزة.', 'قاعدة بقاء تجارية.'],
  ],
  business_41: [
    ['How did we lower next-day parcel costs across northern cities this autumn?', 'كيف خفضنا تكاليف شحن الطرود لليوم التالي في المدن الشمالية هذا الخريف؟', 'هاو دِد وِي لووَر نِكست-دَي پارسِل كوسْتْس أكروس نورذِرن سِتِيز ذِس أوتَم؟', 'parcel = طرد بريدي؛ northern تُنطق نور-ذِرن.', 'مراجعة كفاءة اللوجستيات.'],
    ['One regional hub fed by full truckloads cut half-empty van trips by sixty percent', 'مركز إقليمي واحد تغذيه شاحنات كاملة خفّض رحلات الفانات نصف الفارغة بنسبة ٦٠٪', 'وَن رِيجُنال هَب فِد باي فُل تْراكلودز كَت هاف-إِمپتي فان تْرِپْس باي سِكستي پِرسِنت', 'hub = مركز توزيع محوري.', 'توحيد المستودعات.'],
  ],
  business_42: [
    ['Why do large corporate accounts need a dedicated contact rather than random call tickets?', 'لماذا تحتاج حسابات الشركات الكبرى جهة اتصال مخصصة بدلاً من تذاكر الاتصال العشوائية؟', 'واي دو لارج كورپُرِت أكاونتْس نِيد أ دِدِكَيتِد كونتَكت راذر ذان راندَم كول تِكِتْس؟', 'dedicated = مخصص لخدمة عميل بعينه.', 'أسلوب مبيعات المؤسسات.'],
    ['One trusted manager learns their seasonal plans early and turns three-month trials into three-year contracts', 'مدير موثوق واحد يفهم خططهم الموسمية مبكراً ويحول التجارب لثلاثة أشهر إلى عقود ثلاث سنوات', 'وَن تْرَسْتِد مانِجَر لِرنز ذِير سِيزُنال پْلانز إِرلي أند تِرنز ثْرِي-مَنث تْرايالز إِنتو ثْرِي-يِير كونتْراكتْس', 'trial = فترة تجربة.', 'قيمة العلاقات التجارية.'],
  ],
  business_43: [
    ['Yes — gentle automated alerts three days prior plus direct pay links halved late receivables', 'نعم — التذكيرات التلقائية اللطيفة قبل ثلاثة أيام مع روابط الدفع المباشر نصّفت المتأخرات', 'يِس — جِنتِل أوتومَيتِد ألِرتْس ثْرِي دَيز پْرايَر پْلَس دَيرِكت پَي لِنكس هافْد لَيت رِسِيفَبِلز', 'l في halved صامتة: هافْد (نَصَّف)!', 'حل عملي للتحصيل.'],
    ['We connected accounting directly so instant WhatsApp and email invoices go out cleanly', 'ربطنا نظام المحاسبة مباشرة كي تصدر فواتير واتساب والبريد الفورية بنظافة', 'وِي كَنِكْتِد أكاونتِنغ دَيرِكتلي صو إِنسْتَنت واتْساپ أند إيمَيل إِنفويسِز غو آوت كْلِيرلي', 'go out = تُرسل تلقائياً.', 'أتمتة المهام المالية.'],
  ],
  business_44: [
    ['Should a young startup spend fifty thousand dollars on billboards on month one?', 'هل تنفق شركة ناشئة في شهرها الأول خمسين ألف دولار على لوحات الطرق الإعلانية؟', 'شُود أ يَنغ سْتارتاپ سْپِند فِفتي ثاوزَند دولارز أون بِلبوردز أون مَنث وَن؟', 'billboard = لوحة إعلانات طرق كبيرة.', 'درس قاسٍ لرواد الأعمال.'],
    ['Wait until customers renew enthusiastically without hand-holding — then pour fuel on paid growth', 'انتظر حتى يجدد العملاء بحماس دون ملاحقة — ثم اسكب الوقود على النمو الإعلاني المدفوع', 'وِيت أنتِل كَسْتَمَرز رِنْيو إِنثوزياسْتِكلي وِذاوت هاند-هولدِنغ — ذِن پُور فْيول أون پَيد غْروث', 'hand-holding = إقناع يدوي مستمر لكل عميل.', 'توقيت الصرف الإعلاني.'],
  ],
  business_45: [
    ['Why invest in buying upstream packaging factories instead of buying cheap from outside?', 'لماذا نستثمر في امتلاك مصانع التغليف بدلاً من الشراء الرخيص من الخارج؟', 'واي إِنفِست إِن بايِنغ أپسْتْرِيم پاكِجِنغ فاكتُريز إِنْسْتِد أوف بايِنغ تْشِيپ فْروم آوتسايد؟', 'upstream = مراحل التصنيع والمواد الأولية السابقة.', 'استراتيجية التكامل الرأسي.'],
    ['Owning supply inputs locks in delivery speed and shuts down middleman markups permanently', 'امتلاك مدخلات التوريد يثبت سرعة التسليم ويلغي هوامش الوسطاء إلى الأبد', 'أونِنغ سَپْلاي إِنپُتْس لوكْس إِن دِلِفَري سْپِيد أند شَتْس داون مِدِلمان ماركاپْس پِرمَنَنتلي', 'markup = هامش ربح يضيفه الوسيط.', 'قوة تنافسية عميقة.'],
  ],
  business_46: [
    ['Should co-founders receive one hundred percent of company stock outright on day one?', 'هل ينبغي أن يحصل المؤسسون المشاركون على ١٠٠٪ من أسهم الشركة فوراً في اليوم الأول؟', 'شُود كو-فاوندَرز رِسِيف وَن هَندْرِد پِرسِنت أوف كَمپَني سْتوك آوترايت أون دَي وَن؟', 'stock / equity = حصص أسهم الشركة؛ outright = فوراً بالكامل.', 'معيار تأسيس الشركات الناشئة.'],
    ['A standard one-year cliff ensures nobody walks away at month three holding big shares', 'فترة الاختبار الأولى لمدة سنة تضمن ألا ينسحب أحد بالشهر الثالث محتفظاً بحصة ضخمة', 'أ سْتاندَرد وَن-يِير كْلِف إِنشُورز نوبَدي ووكْس أواي آت مَنث ثْرِي هولدِنغ بِغ شِيرز', 'cliff في التمويل = عام كامل قبل استحقاق أول دفعة أسهم.', 'حماية عدالة المؤسسين.'],
  ],
  business_47: [
    ['Why did our buyout talks pause suddenly right before final contract signing?', 'لماذا توقفت محادثات الاستحواذ فجأة قبيل توقيع العقد النهائي؟', 'واي دِد آور بايآوت توكس پوز صَدِنلي رايت بيفور فاينال كونتْراكت ساينِنغ؟', 'buyout = استحواذ كامل على شركة.', 'صفقات الاندماج والاستحواذ.'],
    ['Hidden tax audits and unpaid warranty claims forced a twenty percent price drop before closing', 'مراجعات ضريبية مخفية ومطالبات ضمان غير مدفوعة فرضت خفض السعر ٢٠٪ قبل الإغلاق', 'هِدِن تاكس أودِتس أند أنپَيد وورَنتي كْلَيمز فورسْد أ تْوِينتي پِرسِنت پْرايس دْروپ بيفور كْلوزِنغ', 'closing = إتمام الصفقة نهائياً.', 'أهمية الفحص القانوني والمالي.'],
  ],
  business_48: [
    ['Can sudden foreign currency swings wipe out an exporter’s hard-earned factory margin?', 'هل تستطيع تقلبات العملات الأجنبية المفاجئة محو هامش ربح مصنع مصدر؟', 'كان صَدِن فورِن كِرَنسِي سْوِنغز وايب آوت آن إِكْسْپورتَرز هارد-إِيرند فاكتُري مارجِن؟', 'wipe out = يمحو/يدمر بالكامل؛ swings = تقلبات.', 'إدارة مخاطر العملة.'],
    ['Locking forward exchange contracts months ahead guarantees predictable local profit at delivery', 'تثبيت عقود الصرف الآجلة قبل أشهر يضمن ربحاً محلياً متوقعاً عند التسليم', 'لوكِنغ فوروُرد إِكْسْتْشَينج كونتْراكتْس مَنثْس أهيد غارَنتِيز پْرِدِكْتَبِل لوكال پْروفِت آت دِلِفَري', 'forward contract = عقد تحويل عملة آجل بسعر محدد.', 'أمان التصدير الدولي.'],
  ],
  business_49: [
    ['How did our B2B revenue grow sixty percent this year with the exact same sales staff?', 'كيف نمت إيراداتنا التجارية ٦٠٪ هذا العام بنفس طاقم المبيعات تماماً؟', 'هاو دِد آور بِي تو بِي رِفِنْيو غْرو سِكستي پِرسِنت ذِس يِير وِذ ذا إِغزاكت سَيم سَيلز سْتاف؟', 'B2B = تعاملات بين الشركات (Business-to-Business).', 'استثمار العملاء الحاليين.'],
    ['Pitching annual support plans to existing hardware buyers closed twice as fast as cold outreach', 'عرض خطط الدعم السنوية على مشتري الأجهزة الحاليين أغلق الصفقات بسرعة مضاعفة عن التواصل البارد', 'پِتْشِنغ آنْيوال سَپورت پْلانز تو إِغْزِسْتِنغ هاردوير بايَرز كْلوزد تْوايس آز فاسْت آز كولد آوتْرِيتْش', 'hardware = أجهزة ومعدات؛ outreach = تواصل مبيعات.', 'كفاءة التوسع الداخلي.'],
  ],
  business_50: [
    ['Why do outside board directors insist on clean quarterly reviews even in private startups?', 'لماذا يصر أعضاء المجلس المستقلون على مراجعات فصلية نظيفة حتى في الشركات الناشئة الخاصة؟', 'واي دو آوتسايد بورد دَيرِكتَرز إِنسِست أون كْلِين كْوورْتَرلي رِفْيوز إِيفِن إِن پْرايفِت سْتارتاپْس؟', 'insist يأخذ حرف الجر on.', 'حوكمة الشركات الناضجة.'],
    ['Clean books and transparent risk checks keep banks, investors, and founders aligned smoothly', 'الدفاتر النظيفة وفحوصات المخاطر الشفافة تبقي البنوك والمستثمرين والمؤسسين متوافقين بسلاسة', 'كْلِين بُوكْس أند تْرانسْپِيرَنت رِسْك تْشِكس كِيپ بانكس، إِنفِسْتَرز، أند فاوندَرز ألايند سْمُوذلي', 'books في المالية تعني الدفاتر والسجلات المحاسبية!', 'ثقة المؤسسات الكبرى.'],
  ],
};

export const RESTAURANTS_DIALOGUES: Record<string, DialogueCompanion> = {
  restaurants_01: [
    ['Good evening! Welcome to Cedar Grill — how many people tonight?', 'مساء الخير! أهلاً بكم في مطعم الأرز — كم شخصاً الليلة؟', 'غُود إِيفنِنغ! وِلكَم تو سِيدَر غْرِل — هاو مِني پِيپِل تونايت؟', 'How many people أسهل سؤال من المضيف عند الباب.', 'تحية استقبال المطاعم.'],
    ['We would prefer a quiet corner inside away from the door, please', 'نفضل زاوية هادئة في الداخل بعيداً عن الباب، من فضلك', 'وِي وُود پْرِفِر أ كْوايَت كورنَر إِنْسايد أواي فْروم ذا دور، پْلِيز', 'prefer = يفضل؛ quiet = هادئ.', 'تحديد تفضيل الجلوس.'],
  ],
  restaurants_02: [
    ['Certainly! Here are both food and drink menus — shall I bring water too?', 'بالتأكيد! تفضل قائمة الطعام وقائمة المشروبات — هل أحضر ماءً أيضاً؟', 'سِرتِنلي! هِير آر بوث فُود أند دْرِنك مِنْيوز — شال آي بْرِنغ ووتر تُو؟', 'menus جمع منيو؛ shall هنا للعرض المهذب (هل أحضر؟).', 'استجابة النادل السريعة.'],
    ['Just scan the small barcode at the corner of your table, or I can bring a printed book', 'فقط امسح الرمز الصغير في زاوية طاولتك، أو يمكنني إحضار قائمة مطبوعة', 'جَست سْكان ذا سْمول باركود آت ذا كورنَر أوف يور تَيبِل، أور آي كان بْرِنغ أ پْرِنتِد بُوك', 'barcode / QR code = رمز القائمة الرقمي الحديث.', 'واقعي جداً في المطاعم الحديثة.'],
  ],
  restaurants_03: [
    ['Have you decided yet, or would you like two more minutes?', 'هل قررتم بعد، أم تودون دقيقتين إضافيتين؟', 'هاف يو دِسايدِد يِت، أور وُود يو لايك تُو مور مِنتْس؟', 'decided = قرر.', 'سؤال النادل المتكرر بأدب.'],
    ['Make that steamed rice with grilled chicken breast and garlic sauce on the side!', 'اجعله أرزاً مطهواً بالبخار مع صدر دجاج مشوي وصلصة ثوم جانبية!', 'مَيك ذات سْتِيمد رايس وِذ غْرِلد تْشِكِن بْرِست أند غارلِك صوص أون ذا سايد!', 'Make that عبارة مطاعم شهيرة تعني أريد تحديداً كذا.', 'اختيار مخصص لطلبك.'],
  ],
  restaurants_04: [
    ['How do you take your morning Turkish or American coffee today?', 'كيف تفضل قهوتك الصباحية اليوم؟', 'هاو دو يو تَيك يور مورنِنغ تِركِش أور أمِرِكَن كوفي تودَي؟', 'How do you take your coffee? = كيف تشرب قهوتك (بسكر أم سادة)؟', 'تعبير طبيعي في الكافيهات.'],
    ['Black medium roast please — actually add just a splash of warm milk', 'سوداء بتحميص وسط من فضلك — في الحقيقة أضف رشة بسيطة من الحليب الدافئ فقط', 'بْلاك مِيديَم روسْت پْلِيز — آكتْشوالي آد جَست أ سْپْلاش أوف وورم مِلك', 'splash = قطرة/كمية صغيرة جداً من الحليب.', 'وصف تفضيل القهوة.'],
  ],
  restaurants_05: [
    ['How is everything tasting on this first round?', 'كيف يبدو مذاق كل شيء في هذا الطلب الأول؟', 'هاو إِز إِفريثِنغ تَيسْتِنغ أون ذِس فِرست راوند؟', 'tasting = مذاق الآن (في المطعم يقولها النادل للاطمئنان).', 'تفقّد النادل للطاولة.'],
    ['That spiced marinade and warm bread just melt together — ten out of ten!', 'تلك التتبيلة المتبلة والخبز الدافئ يذوبان معاً ببساطة — عشرة من عشرة!', 'ذات سْپَايسْد مارِنَيد أند وورم بْرِد جَست مِلت توغِذر — تِن آوت أوف تِن!', 'marinade = تتبيلة الشواء؛ melt = يذوب.', 'ثناء جميل على الطعام.'],
  ],
  restaurants_06: [
    ['Sparkling water, or chilled tap water with fresh lemon?', 'مياه غازية فوارة، أم مياه شرب مبردة مع ليمون طازج؟', 'سْپاركْلِنغ ووتر، أور تْشِلد تاپ ووتر وِذ فْرِيش لِمَن؟', 'chilled = مبرد؛ lemon = ليمون أصفر.', 'خيارات الماء في المطاعم.'],
    ['No ice in mine please — just room-temperature bottled water', 'بدون ثلج في مائي من فضلك — فقط ماء معبأ بدرجة حرارة الغرفة', 'نو آيس إِن ماين پْلِيز — جَست رُوم-تِمپْرَتْشَر بوتِلد ووتر', 'mine ضمير ملكية (الخاص بي) بدون اسم بعده.', 'طلب متكرر لمن لا يحب البارد جداً.'],
  ],
  restaurants_07: [
    ['Did you save room for hot tea or dessert, or are we all set?', 'هل تركتم مكاناً للشاي الساخن أو الحلوى، أم نختتم الحساب؟', 'دِد يو سَيف رُوم فور هوت تِي أور دِزِرت، أور آر وِي أول سِت؟', 'save room هنا تعني تترك مساحة في المعدة للتحلية!', 'all set = جاهزون للمغادرة.'],
    ['We are full, thank you! Would you bring the card machine right to the table?', 'شبعنا تماماً، شكراً لك! هل تحضر جهاز البطاقة إلى الطاولة مباشرة؟', 'وِي آر فُل، ثانك يو! وُود يو بْرِنغ ذا كارد ماشِين رايت تو ذا تَيبِل؟', 'card machine / terminal = جهاز الدفع بالبطاقة.', 'طلب ختام مهذب.'],
  ],
  restaurants_08: [
    ['Yes, all beef and chicken are certified halal — we also mark vegan items clearly', 'نعم، كل اللحم والدجاج حلال معتمد — ونضع علامة واضحة على الأطباق النباتية أيضاً', 'يِس، أول بِيف أند تْشِكِن آر سِرتِفايد حَلال — وِي أولصو مارك فْيغَن آيتِمز كْلِيرلي', 'vegan = نباتي صارم بدون بيض أو ألبان؛ vegetarian = نباتي.', 'إجابة مطمئنة.'],
    ['The lamb stew is halal, while the crispy vegetable pasta is completely meat-free', 'يخنة اللحم حلال، بينما معكرونة الخضار المقرمشة خالية من اللحوم تماماً', 'ذا لام سْتْيو إِز حَلال، وايل ذا كْرِسْپي فِجْتَبِل پاسْتا إِز كَمپْلِيتلي مِيت-فْرِي', 'b في lamb صامتة: لام! vegetable تلفظ بـ ٣ مقاطع فِج-تَ-بِل.', 'توضيح دقيق لقائمة الطعام.'],
  ],
  restaurants_09: [
    ['Anything else to adjust inside your sandwich — pickles or extra tomato?', 'هل هناك أي تعديل آخر داخل شطيرتك — مخللات أو طماطم إضافية؟', 'إِنيثِنغ إِلس تو أجَست إِنْسايد يور ساندْوِتْش — پِكِلز أور إِكْسْترا توماتو؟', 'd في sandwich خفيفة جداً؛ pickles = مخلل.', 'تخصيص الشطيرة.'],
    ['Raw rings hurt my stomach — swap them for roasted peppers if possible', 'الحلقات النيئة تؤذي معدتي — استبدلها بفلفل مشوي إن أمكن', 'رو رِنغز هِرت ماي سْتَمَك — سْواپ ذِم فور روسْتِد پِپَرز إِف پوسِبِل', 'raw = نيء غير مطهو؛ roasted = مشوي.', 'بديل لطيف.'],
  ],
  restaurants_10: [
    ['Should I serve the appetizers first, or bring everything piping hot together?', 'هل أقدم المقبلات أولاً، أم أحضر كل شيء ساخناً جداً معاً؟', 'شُود آي سِرف ذا أپِتايزَرز فِرست، أور بْرِنغ إِفريثِنغ پايپِنغ هوت توغِذر؟', 'piping hot = ساخن جداً يتصاعد منه البخار!', 'تنظيم توقيت التقديم.'],
    ['Serve the soup straight from the pot so it never cools down on the counter!', 'قدّم الحساء مباشرة من القدر كي لا يبرد على المنضدة أبداً!', 'سِرف ذا سُوپ سْتْرَيت فْروم ذا پوت صو إِت نِفَر كُولز داون أون ذا كاونتَر!', 'pot = قِدر/طنجرة؛ cool down = يبرد.', 'ضمان حرارة الطعام.'],
  ],
  restaurants_11: [
    ['Our slow-roasted herb lamb shank is flying out of the kitchen tonight!', 'موزة الغنم المشوية ببطء بالأعشاب تطير من المطبخ طلباً الليلة!', 'آور سْلو-روسْتِد هِرب لام شانك إِز فْلايِنغ آوت أوف ذا كِتْشِن تونايت!', 'flying out = الأكثر مبيعاً وإقبالاً اليوم.', 'ترشيح مشجع من النادل.'],
    ['Try the freshly grilled sea bass with lemon butter — caught right off the coast today', 'جرّب سمك القاروص المشوي طازجاً بزبدة الليمون — صيد اليوم من الساحل مباشرة', 'تْراي ذا فْرِيشْلي غْرِلد سِي باس وِذ لِمَن بَتر — كوت رايت أوف ذا كوسْت تودَي', 'sea bass = نوع سمك بحري لذيذ؛ gh في caught صامتة.', 'طبق بحري مميز.'],
  ],
  restaurants_12: [
    ['Would you like lemon vinaigrette or creamy ranch on your side salad?', 'هل تود تتبيلة الليمون أم صلصة الرانش الكريمية على السلطة الجانبية؟', 'وُود يو لايك لِمَن فِنِغْرِت أور كْرِيمي رانتْش أون يور سايد سالَد؟', 'vinaigrette = تتبيلة زيت وخل وليمون.', 'تجهيز تفاصيل الطبق.'],
    ['Could you glaze the salmon lightly with olive oil only instead of heavy cream?', 'هل يمكنك دهن السلمون خفيفاً بزيت الزيتون فقط بدلاً من الكريمة الثقيلة؟', 'كُود يو غْلَيز ذا سامون لايتْلي وِذ أولِف أويل أونلي إِنْسْتِد أوف هِفي كْرِيم؟', 'L في salmon صامتة: سا-مَن!', 'خيار صحي أخف.'],
  ],
  restaurants_13: [
    ['Yes, we pack hot platters in leak-proof boxes — ready in ten minutes flat', 'نعم، نعبئ الأطباق الساخنة في علب مانعة للتسرب — جاهز خلال عشر دقائق بالضبط', 'يِس، وِي پاك هوت پْلاتَرز إِن لِيك-پْروف بوكسِز — رِيدي إِن تِن مِنتْس فْلات', 'leak-proof = محكم ضد التسرب.', 'خدمة التيك أواي السريعة.'],
    ['Sure — do you want plastic cutlery and sauces packed inside the bag as well?', 'أكيد — هل تريد أدوات الأكل البلاستيكية والصلصات معبأة داخل الكيس أيضاً؟', 'شُور — دو يو وونت پْلاستِك كَتلَري أند صوصِز پاكْت إِنْسايد ذا باغ آز وِل؟', 'cutlery = شوك وسكاكين وملاعق؛ as well = أيضاً.', 'اهتمام بالتفاصيل.'],
  ],
  restaurants_14: [
    ['Completely free of both — our kitchen uses only olive oil and halal beef stock', 'خالٍ تماماً من كليهما — مطبخنا يستخدم زيت الزيتون ومرق اللحم الحلال فقط', 'كَمپْلِيتْلي فْرِي أوف بوث — آور كِتْشِن يوزِز أونلي أولِف أويل أند حَلال بِيف سْتوك', 'stock هنا تعني مرق اللحم للطبخ (غير الأسهم المالية!).', 'وضوح تام حول المكونات.'],
    ['Actually that pan glaze uses cooking wine — let our chef grill yours fresh without it!', 'في الحقيقة صلصة المقلاة تلك فيها نبيذ طبخ — دع طاهينا يشوي طبقك طازجاً بدونه!', 'آكتْشوالي ذات پان غْلَيز يوزِز كُوكِنغ واين — لِت آور شِف غْرِل يورز فْرِيش وِذاوت إِت!', 'yours = طبقك الخاص؛ ch في chef ش.', 'تجاوب ممتاز ومفيد.'],
  ],
  restaurants_15: [
    ['Right away! Should I bring soup spoons and clean side plates for sharing too?', 'حالاً! هل أحضر ملاعق شوربة وأطباقاً جانبية نظيفة للمشاركة أيضاً؟', 'رايت أواي! شُود آي بْرِنغ سُوپ سْپُونز أند كْلِين سايد پْلَيتْس فور شِيرِنغ تُو؟', 'side plates = صحون تقديم صغيرة.', 'خدمة طاولة مهذبة.'],
    ['Here are fresh cloth napkins, two spoons, and wet wipes — enjoy your meal!', 'تفضلوا مناديل قماشية نظيفة وملعقتين ومناديل مبللة — بالهناء والشفاء!', 'هِير آر فْرِيش كْلوث ناپْكِنز، تُو سْپُونز، أند وِت وايبز — إِنجوي يور مِيل!', 'wet wipes = مناديل معطرة لليدين.', 'تقديم لطيف.'],
  ],
  restaurants_16: [
    ['I have asthma and severe nut allergies — can you double-check the brownie mix?', 'لدي حساسية مكسرات شديدة — هل تتحقق مرتين من خليط البراونيز؟', 'آي هاف آزما أند سِفِير نَت ألِرجِيز — كان يو دَبِل-تْشِيك ذا بْراوني مِكْس؟', 'th في asthma صامتة: آزما!', 'إفصاح مهم في المطعم.'],
    ['Skip the walnut pesto pasta and choose our grilled herb chicken completely nut-free!', 'تجنب معكرونة بيستو الجوز واختر دجاج الأعشاب المشوي الخالي من المكسرات تماماً!', 'سْكِپ ذا وولنَت پِستو پاسْتا أند تْشُوز آور غْرِلد هِرب تْشِكِن كَمپْلِيتلي نَت-فْرِي!', 'nut-free = خالٍ تماماً من المكسرات.', 'سلامة غذائية.'],
  ],
  restaurants_17: [
    ['Our house curry carries a lively chili kick — want it mild or extra fiery?', 'كاري المطعم يحمل لسعة فلفل نشطة — هل تريده خفيفاً أم حاراً جداً؟', 'آور هاوس كَري كَارِيز أ لايفلي تْشِلي كِك — وونت إِت مايلد أور إِكْسْترا فايَري؟', 'fiery = حار ناري (تُنطق فايَ-ري).', 'درجات الحرارة في الطعام.'],
    ['Mild is creamy coconut with gentle warmth, and we bring chili flakes in a bowl', 'الخفيف غني بحليب جوز الهند مع دفء لطيف، ونحضر رقائق الشطة بطبق جانبي', 'مايلد إِز كْرِيمي كوكونَت وِذ جِنتِل وورمث، أند وِي بْرِنغ تْشِلي فْلَيكس إِن أ بول', 'coconut = جوز الهند؛ flakes = رقائق مجففة.', 'مرونة ترضي كل الأذواق.'],
  ],
  restaurants_18: [
    ['How do you like your ribeye steak cooked tonight, sir?', 'كيف تفضل طهي شريحة ستيك الضلع الليلة يا سيدي؟', 'هاو دو يو لايك يور رِبآي سْتَيك كُوكْت تونايت، سِر؟', 'ribeye = شريحة ستيك من الأضلاع؛ steak = سْتَيك.', 'سؤال قياسي لطلبات الستيك.'],
    ['Just lightly pink inside without burning the crust — well-rested before slicing, please!', 'وردي خفيف جداً بالداخل دون حرق القشرة — ومُراح جيداً قبل التقطيع، من فضلك!', 'جَست لايتْلي پِنك إِنْسايد وِذاوت بِرنِنغ ذا كْرَست — وِل-رِسْتِد بيفور سْلايسِنغ، پْلِيز!', 'crust = الطبقة الخارجية المحمرة.', 'طلب ذواقة الستيك.'],
  ],
  restaurants_19: [
    ['Oh, I am so sorry about that! Shall I bring a piping hot fresh bowl right now?', 'أوه، أنا آسف جداً لذلك! هل أحضر طبقاً طازجاً ساخناً فوراً الآن؟', 'أو، آي آم صو صوري أباوت ذات! شال آي بْرِنغ أ پايپِنغ هوت فْرِيش بول رايت ناو؟', 'piping hot = يغلي سخونةً.', 'تعامل راقٍ مع الشكوى.'],
    ['Yes please — microwave reheats ruin cream soups, so freshly warmed on the stove works best', 'نعم من فضلك — تسخين المايكرويف يفسد شوربة الكريمة، فالتسخين الطازج على النار أفضل', 'يِس پْلِيز — مايكرووَيف رِيهِيتْس رُوإِن كْرِيم سُوپْس، صو فْرِيشْلي وورمد أون ذا سْتوف وُرْكس بِست', 'stove = موقد/فرن الطبخ.', 'توجيه مهذب للمطبخ.'],
  ],
  restaurants_20: [
    ['Wait — did anyone at your table ask for fried calamari five minutes ago?', 'انتظر — هل طلب أحد على طاولتكم كاليماري مقلي قبل خمس دقائق؟', 'وِيت — دِد إِنيوَن آت يور تَيبِل آسْك فور فْرايد كالاماري فايف مِنتْس أغو؟', 'calamari = حبار مقلي؛ five minutes ago = قبل ٥ دقائق.', 'توضيح خطأ التوصيل بين الطاولات.'],
    ['Oh pardon me — Table Eight ordered this! Let me grab yours straight from the kitchen', 'أوه اعذرني — الطاولة ٨ طلبت هذا! دعني أحضر طلبكم فوراً من المطبخ', 'أو پاردِن مي — تَيبِل إَيت أوردَرد ذِس! لِت مي غْراب يورز سْتْرَيت فْروم ذا كِتْشِن', 'Pardon me = معذرة/أعتذر بلطف.', 'حل سريع ومبتسم.'],
  ],
  restaurants_21: [
    ['Of course! Do you want half on one card and half in cash, or two separate receipts?', 'بالتأكيد! هل تريدون النصف ببطاقة والنصف نقداً، أم إيصالين منفصلين؟', 'أوف كورس! دو يو وونت هاف أون وَن كارد أند هاف إِن كاش، أور تُو سِپَرِت رِيسِيتْس؟', 'l في half و p في receipts صامتان!', 'خيارات دفع واضحة.'],
    ['Sure — let me print two identical fifty-fifty slips so both phones tap easily', 'أكيد — سأطبع إيصالين متطابقين بنسبة ٥٠-٥٠ كي يدفع كل هاتف بسهولة', 'شُور — لِت مي پْرِنت تُو آيدِنتِكال فِفتي-فِفتي سْلِپْس صو بوث فونز تاپ إِيزِلي', 'tap = لمس البطاقة أو الجوال للدفع اللاتلامسي.', 'خدمة سريعة للأصدقاء.'],
  ],
  restaurants_22: [
    ['Yes, a ten percent service fee appears at the bottom — tipping extra is totally optional', 'نعم، رسم خدمة ١٠٪ يظهر في الأسفل — البقشيش الإضافي اختياري تماماً', 'يِس، أ تِن پِرسِنت سِرفِس فْي أپِيرز آت ذا بوتَم — تِپِنغ إِكْسْترا إِز توتَلي أوپْشَنال', 'tipping = دفع البقشيش؛ optional = اختياري.', 'توضيح شفاف للفاتورة.'],
    ['Not included on groups under six, so any gratuity left goes one hundred percent to servers', 'غير مشمول للمجموعات تحت ستة أشخاص، لذا أي إكرامية تذهب ١٠٠٪ للطاقم', 'نوت إِنكْلُودِد أون غْروپْس أندَر سِكْس، صو إِني غْراتْيوإِتي لِفت غوز وَن هَندْرِد پِرسِنت تو سِرفَرز', 'gratuity = كلمة رسمية للبقشيش/الإكرامية.', 'سياسة المطاعم.'],
  ],
  restaurants_23: [
    ['No problem at all — want house dressing on your salad or plain lemon and olive oil?', 'لا مشكلة إطلاقاً — هل تريد تتبيلة المطعم على سلطتك أم ليمون وزيت زيتون فقط؟', 'نو پْروبْلِم آت أول — وونت هاوس دْرِسِنغ أون يور سالَد أور پْلَين لِمَن أند أولِف أويل؟', 'olive oil = زيت زيتون.', 'استبدال سهل بدون كلفة غالباً.'],
    ['Sure! Fresh salad swaps free of charge, or sweet potato fries cost two dollars extra', 'أكيد! السلطة الطازجة تُستبدل مجاناً، أما بطاطا البطاطس الحلوة فتزيد دولارين فقط', 'شُور! فْرِيش سالَد سْواپْس فْرِي أوف تْشارج، أور سْوِيت پوتَيتو فْرايز كوسْت تُو دولارز إِكْسْترا', 'free of charge = مجاناً دون رسوم إضافية.', 'خيارات شفافة.'],
  ],
  restaurants_24: [
    ['Hello — did you book online earlier, or is this a walk-in dinner?', 'مرحباً — هل حجزتم إلكترونياً مسبقاً، أم عشاء بدون حجز؟', 'هَلو — دِد يو بُوك أونلاين إِرليَر، أور إِز ذِس أ ووك-إِن دِنَر؟', 'book هنا فعل بمعنى يحجز؛ walk-in = حضور مباشر.', 'استقبال مساء مزدحم.'],
    ['Welcome Sara! Your booth by the glass patio is wiped and ready — follow me', 'أهلاً سارة! طاولتكم بجانب الشرفة الزجاجية ممسوحة وجاهزة — تفضلوا معي', 'وِلكَم سارا! يور بُوث باي ذا غْلاس پاتْيو إِز وايپْت أند رِيدي — فولو مي', 'patio = فناء الجلوس الخارجي.', 'ترحيب سريع بالاسم.'],
  ],
  restaurants_25: [
    ['About fifteen minutes right now — leave your phone number and grab free mint tea while waiting', 'قرابة ١٥ دقيقة الآن — اترك رقمك وتفضل شاياً بالنعناع مجاناً أثناء الانتظار', 'أباوت فِفتِين مِنتْس رايت ناو — لِيف يور فون نَمبَر أند غْراب فْرِي مِنت تِي وايل وَيتِنغ', 'mint tea = شاي بالنعناع؛ while + ing.', 'ضيافة لطيفة في وقت الانتظار.'],
    ['Two garden tables are clearing right now — less than ten minutes, or indoor AC is open immediately', 'طاولتان في الحديقة تُخليان الآن — أقل من عشر دقائق، أو الصالة المكيفة متاحة فوراً', 'تُو غاردِن تَيبِلز آر كْلِيرِنغ رايت ناو — لِس ذان تِن مِنتْس، أور إِندور إِي سِي إِز أوپن إِيمِيدْيَتْلي', 'clearing = يجري تنظيفها وإخلاؤها.', 'تقديم بديل فوري.'],
  ],
  restaurants_26: [
    ['Certainly! We place bottles in a mug of warm water rather than microwaving so milk stays safe', 'بالتأكيد! نضع الرضاعات في كوب ماء دافئ بدلاً من المايكرويف كي يبقى الحليب آمناً', 'سِرتِنلي! وِي پْلَيس بوتِلز إِن أ مَغ أوف وورم ووتر راذر ذان مايكرووَيفِنغ صو مِلك سْتَيز سَيف', 'mug = كوب خزفي كبير.', 'عناية ذكية بأمان الطفل.'],
    ['Of course — I will bring a small kettle mug right here so you test the exact warmth yourself', 'بالطبع — سأحضر كوب ماء ساخن هنا لتفحصي درجة الدفء بنفسك', 'أوف كورس — آي وِل بْرِنغ أ سْمول كِتِل مَغ رايت هِير صو يو تِست ذا إِغزاكت وورمث يورسِلف', 'kettle = غلاية ماء.', 'خدمة مطمئنة للأهل.'],
  ],
  restaurants_27: [
    ['Would you prefer our cold glass carafe or fresh lime sparkling water instead?', 'هل تفضل إبريقنا الزجاجي المبرد أم ماءً فواراً بالليمون الحامض الطازج؟', 'وُود يو پْرِفِر آور كولد غْلاس كَراف أور فْرِيش لايم سْپاركْلِنغ ووتر إِنْسْتِد؟', 'carafe = دورق ماء؛ lime = ليمون أخضر.', 'سؤال النادل عن نوع الماء.'],
    ['With pleasure — our filtered pitcher refills freely all meal long!', 'بكل سرور — دورقنا المصفى يُعاد تعبئته مجاناً طوال الوجبة!', 'وِذ پْلِجَر — آور فِلتَرد پِتْشَر رِفِلز فْرِيلي أول مِيل لونغ!', 'pitcher = إبريق التقديم؛ with pleasure = بكل سرور.', 'رد ودي.'],
  ],
  restaurants_28: [
    ['Glad you enjoyed tonight! Did any dish stand out in particular?', 'سعيد باستمتاعكم الليلة! هل تميز طبق معين بشكل خاص؟', 'غْلاد يو إِنجويد تونايت! دِد إِني دِش سْتاند آوت إِن پارتِكْيولَر؟', 'stand out = يبرز/يتميز عن البقية.', 'استقبال تقييم الزبون.'],
    ['Thank you so much — I will walk right back and tell Chef Tariq personally!', 'شكراً جزيلاً — سأعود الآن وأخبر الشيف طارق شخصياً!', 'ثانك يو صو مَتش — آي وِل ووك رايت باك أند تِل شِف طارق پِرسَنَلي!', 'l في walk صامتة.', 'نقل الإطراء يصنع يوماً جميلاً للطاهي.'],
  ],
  restaurants_29: [
    ['Sure thing! Regular tall sixteen-ounce cup, light ice, and double shot okay?', 'أكيد! الكوب الوسط ١٦ أونصة، ثلج خفيف، وإسبريسو مزدوج مناسب؟', 'شُور ثِنغ! رِغْيولَر تول سِكستِين-آونس كَپ، لايت آيس، أند دَبِل شوت أوكَي؟', 'ounce = وحدة حجم الأكواب بالمقاهي العالمية.', 'أسلوب الباريستا اليومي.'],
    ['Right up — we also stock almond and coconut milk unsweetened if you ever want variety', 'حالاً — نوفر أيضاً حليب اللوز وجوز الهند غير المحلى إذا رغبت بالتنويع يوماً', 'رايت أپ — وِي أولصو سْتوك آمَند أند كوكونَت مِلك أنْسْوِيتِند إِف يو إِفَر وونت فِرايَتي', 'مهم جداً: حرف L في almond صامت تماماً! قل "آمَند"!', 'معلومة مفيدة لرواد المقاهي.'],
  ],
  restaurants_30: [
    ['Happy to! Shall I pack the leftover rice and grilled sauce in separate foil containers?', 'بسرور! هل أعبئ الأرز المتبقي والصلصة في علب قصدير منفصلة؟', 'هاپي تو! شال آي پاك ذا لِفتأوفر رايس أند غْرِلد صوص إِن سِپَرِت فويل كَنتَينَرز؟', 'foil = قصدير التغليف.', 'منع اختلاط الصلصة بالطعام للغد.'],
    ['Of course — I will pop those halves into compostable takeout boxes and label them cleanly', 'بالطبع — سأضع القطع المتبقية في علب تيك أواي صديقة للبيئة وأكتب عليها بوضوح', 'أوف كورس — آي وِل پوپ ذوز هافز إِنتو كَمپوسْتَبِل تَيكآوت بوكسِز أند لَيبِل ذِم كْلِيرلي', 'l في halves صامتة: هافز.', 'خدمة لطيفة ومرتبة.'],
  ],
  restaurants_31: [
    ['Let me run straight to the pass and ask our head chef right away!', 'دعني أركض مباشرة لمنضدة التقديم وأسأل الشيف الرئيسي حالاً!', 'لِت مي رَن سْتْرَيت تو ذا پاس أند آسْك آور هيد شِف رايت أواي!', 'the pass في المطاعم هو حاجز خروج الأطباق من المطبخ.', 'استجابة عاجلة للتأخير.'],
    ['Two minutes away — the kitchen grilled fresh steaks after catching one medium error; sorry for the wait!', 'دقيقتان فقط — شوى المطبخ شرائح طازجة بعد ملاحظة خطأ بالاستواء؛ نعتذر للانتظار!', 'تُو مِنتْس أواي — ذا كِتْشِن غْرِلد فْرِيش سْتَيكس آفتر كاتْشِنغ وَن مِيديَم إِرَر؛ صوري فور ذا وِيت!', 'after + verb-ing.', 'تفسير صادق يكسب احترام الزبون.'],
  ],
  restaurants_32: [
    ['Yes — dedicated gluten-free prep boards, green utensils, and separate grill grates!', 'نعم — ألواح تقطيع مخصصة خالية من الغلوتين، أدوات خضراء، وشواية منفصلة!', 'يِس — دِدِكَيتِد غْلُوتِن-فْرِي پْرِپ بوردز، غْرِين يُوتِنسِلز، أند سِپَرِت غْرِل غْرَيتْس!', 'utensils = أدوات المطبخ؛ grates = شبك الشواء.', 'التزام عالٍ لمرضى السيلياك.'],
    ['Pastas cook in their own clean water pot, though deep-fried fries share oil with breaded tenders', 'المعكرونة تُطهى بقدر ماء نظيف خاص، غير أن البطاطس المقلية تشترك بالزيت مع الدجاج المقرمش', 'پاسْتاز كُوك إِن ذِير أون كْلِين ووتر پوت، ذو دِيپ-فْرايد فْرايز شِير أويل وِذ بْرِدِد تِندَرز', 'breaded = مغطى بفتات الخبز (القمح).', 'إفصاح منقذ للمريض.'],
  ],
  restaurants_33: [
    ['Happy Birthday! Do you want four lit candles on top and our staff singing or kept quiet?', 'عيد ميلاد سعيد! هل تريدون أربع شموع مضاءة وغناء الطاقم أم تقديماً هادئاً؟', 'هاپي بِرثدَي! دو يو وونت فور لِت كاندِلز أون توپ أند آور سْتاف سِنغِنغ أور كِپْت كْوايَت؟', 'candles = شموع؛ lit = مشتعلة.', 'تخصيص مفاجأة عيد الميلاد.'],
    ['We will chill your cake safely and bring dessert forks right when you wave at us!', 'سنحفظ كعكتكم مبردة بأمان ونحضر شوك الحلوى فور إشارتكم لنا!', 'وِي وِل تْشِل يور كَيك سَيفْلي أند بْرِنغ دِزِرت فوركس رايت وِين يو وَيف آت أَس!', 'wave at = يلوّح بيده للنادل.', 'خدمة احتفالية رائعة.'],
  ],
  restaurants_34: [
    ['Delivered chilled off local boats this morning at six AM — never touched a freezer!', 'وصل مبرداً من قوارب الصيد المحلية السادسة صباح اليوم — لم يلمس الفريزر أبداً!', 'دِلِفَرد تْشِلد أوف لوكال بوتْس ذِس مورنِنغ آت سِكس إي إم — نِفَر تَتْشْد أ فْرِيزَر!', 'chilled = مبرد بالثلج المجروش بدون تجميد.', 'ضمان الطزاجة.'],
    ['Sea bass is fresh daily, whereas calamari rings come flash-frozen at sea to lock crispness', 'سمك القاروص طازج يومياً، بينما حلقات الكاليماري مجمدة صدمياً بالبحر لحفظ الطعم', 'سِي باس إِز فْرِيش دَيلي، وِيرآز كالاماري رِنغز كَم فْلاش-فْروزِن آت سِي تو لوك كْرِسْپْنِس', 'flash-frozen = تجميد سريع يحفظ الجودة.', 'إجابة صادقة وشفافة.'],
  ],
  restaurants_35: [
    ['My meat dish tastes wonderfully juicy, yet we noticed alcohol listed in this glaze!', 'طبق اللحم شهي وعصاري جداً، لكن لاحظنا وجود كحول مكتوب في هذا التلميع!', 'ماي مِيت دِش تَيسْتْس وُندَرفُلي جُوسِي، يِت وِي نوتِسْد ألكُهول لِسْتِد إِن ذِس غْلَيز!', 'juicy = طري وعصاري؛ alcohol ch = كاف.', 'طلب استبعاد أثناء التحضير.'],
    ['Got it — our chef uses pomegranate molasses and rosemary instead for deep flavor safely!', 'مفهوم — يستخدم طاهينا دبس الرمان وإكليل الجبل بدلاً منه لنكهة عميقة بأمان!', 'غوت إِت — آور شِف يوزِز پومِغْرانِت مَلاسِز أند روزْمَري إِنْسْتِد فور دِيپ فْلَيفَر سَيفْلي!', 'pomegranate = رمان؛ rosemary = إكليل الجبل.', 'بديل حلال لذيذ.'],
  ],
  restaurants_36: [
    ['My fault completely — I will have our grill chef sear a fresh hot cut in three minutes!', 'خطئي بالكامل — سأجعل شيف الشواء يشوي لك قطعة طازجة ساخنة خلال ثلاث دقائق!', 'ماي فولت كَمپْلِيتلي — آي وِل هاف آور غْرِل شِف سِير أ فْرِيش هوت كَت إِن ثْرِي مِنتْس!', 'fault = خطأ وتقصير.', 'تعامل محترف مع الستيك.'],
    ['Right away! Just a touch longer on high heat will give a warm pink medium-well center cleanly', 'حالاً! لمسة أطول على حرارة عالية ستعطي وسطاً وردياً دافئاً باستواء وسط مائل للنضج', 'رايت أواي! جَست أ تَتش لونغَر أون هاي هِيت وِل غِف أ وورم پِنك مِيديَم-وِل سِنتَر كْلِيرلي', 'a touch = لمسة/قليلاً فقط.', 'تعديل دقيق لدرجة الاستواء.'],
  ],
  restaurants_37: [
    ['Yes — five small plates highlighting local farm cheeses, charred figs, and spiced lamb', 'نعم — خمسة أطباق صغيرة تبرز أجبان المزرعة المحلية والتين المشوي ولحم الضأن المتبل', 'يِس — فايف سْمول پْلَيتْس هايلايتِنغ لوكال فارم تْشِيزِز، تْشارد فِغز، أند سْپَايسْد لام', 'fig = تين؛ charred = مشوي بنكهة الفحم الخفيفة.', 'قائمة تذوق موسمية.'],
    ['We do — everyone at the table picks either the harvest land flight or fresh coastal seafood course', 'نعم لدينا — يختار كل شخص على الطاولة مسار حصاد الأرض أو مسار المأكولات البحرية الساحلية', 'وِي دو — إِفريوَن آت ذا تَيبِل پِكْس إِيذر ذا هارفِست لاند فْلايت أور فْرِيش كوسْتَل سِيفُود كورس', 'harvest = موسم الحصاد؛ coastal = ساحلي.', 'تجربة طعام راقية.'],
  ],
  restaurants_38: [
    ['Fresh chamomile blossom, Moroccan mint, hibiscus, and crisp lemongrass ginger infusions!', 'أزهار البابونج الطازجة، النعناع المغربي، الكركديه، ومنقوع عشب الليمون بالزنجبيل!', 'فْرِيش كامُمايل بْلوسَم، مَروكَن مِنت، هايبِسْكَس، أند كْرِسْپ لِمَنغْراس جِنجَر إِنفْيوجَنز!', 'chamomile ch = كاف (كا-مُ-مايل)؛ hibiscus = كركديه.', 'خيارات مسائية بلا سهر.'],
    ['Zero caffeine tonight — try roasted barley tea or pure fresh ginger-lemon honey brew', 'صفر كافيين الليلة — جرّب شاي الشعير المحمص أو منقوع الزنجبيل بالليمون والعسل النقي', 'زِيرو كافَين تونايت — تْراي روسْتِد بارلي تِي أور پْيور فْرِيش جِنجَر-لِمَن هَني بْرو', 'barley = شعير؛ brew = مشروب منقوع ساخن.', 'خيار صحي ومهدئ.'],
  ],
  restaurants_39: [
    ['Of course! Wait just one second while we open the quiet glass sunroom corner right around back', 'بالطبع! انتظر ثانية واحدة ريثما نفتح زاوية الغرفة الزجاجية الهادئة بالخلف', 'أوف كورس! وِيت جَست وَن سِكند وايل وِي أوپن ذا كْوايَت غْلاس صَنروم كورنَر رايت أراوند باك', 'sunroom = صالة زجاجية مشمسة هادئة.', 'استجابة سريعة لطلب الهدوء.'],
    ['Happily — follow me over to the garden alcove where conversation stays crystal clear', 'بسعادة — اتبعني إلى ركن الحديقة المظلل حيث يبقى الحديث واضحاً تماماً', 'هاپِلي — فولو مي أوفر تو ذا غاردِن ألكوف وِير كَنفِرسَيشن سْتَيز كْرِسْتال كْلِير', 'alcove = ركن هادئ منعزل جزئياً.', 'تحسين تجربة الزبائن.'],
  ],
  restaurants_40: [
    ['Should I inform our chef about heavy milk cream and roasted garlic intolerance right away?', 'هل أخبر طاهينا بحساسية كريمة الحليب الثقيلة والثوم المشوي فوراً؟', 'شُود آي إِنفورم آور شِف أباوت هِفي مِلك كْرِيم أند روسْتِد غارلِك إِنتولَرَنس رايت أواي؟', 'intolerance = عدم تقبل المعدة لنوع طعام.', 'تعاون المطبخ لراحة الضيف.'],
    ['Yes please — grilled seabream over olive-herb veggies hits full flavor safely with zero garlic', 'نعم من فضلك — سمك الدنيس المشوي على خضار الزيتون والأعشاب يمنح نكهة كاملة بدون ثوم بأمان', 'يِس پْلِيز — غْرِلد سِيبْرِيم أوفر أولِف-هِرب فِجِيز هِتْس فُل فْلَيفَر سَيفْلي وِذ زِيرو غارلِك', 'veggies = خضروات باختصار لطيف (فِ-جِيز).', 'بديل لذيذ وآمن.'],
  ],
  restaurants_41: [
    ['Did you roast those Ethiopian beans right in the café this week?', 'هل حمّصتم هذه الحبوب الإثيوبية في المقهى نفسه هذا الأسبوع؟', 'دِد يو روسْت ذوز إِثيوپْيَن بِينز رايت إِن ذا كافَي ذِس وِيك؟', 'beans = حبوب القهوة؛ did + مصدر.', 'حديث عشاق القهوة المختصة.'],
    ['Thank you! Dialing the grind temperature precisely brought out dark cocoa notes cleanly', 'شكراً لك! ضبط حرارة الطحن بدقة أبرز إيحاءات الكاكاو الداكن بنظافة', 'ثانك يو! دايَلِنغ ذا غْرايند تِمپْرَتْشَر پْرِسايسلي بْروت آوت دارك كوكو نوتْس كْلِيرلي', 'cocoa = كاكاو (كوكو)؛ notes = إيحاءات النكهة.', 'حوار باريستا محترف.'],
  ],
  restaurants_42: [
    ['Yes, hot eggs, fresh pastries, and fruit stations keep refilling until two PM every weekend!', 'نعم، محطات البيض الساخن والمعجنات الطازجة والفواكه تُجدد باستمرار حتى الثانية ظهراً كل عطلة أسبوع!', 'يِس، هوت إِغز، فْرِيش پَيسْتْريز، أند فْرُوت سْتَيشنز كِيپ رِفِلِنغ أنتِل تُو پِي إم إِفري وِيكإند!', 'refill = يعيد التعبئة باستمرار.', 'مواعيد البوفيه.'],
    ['Last seating for weekend brunch enters at one-thirty PM, and hot dishes remain out till three', 'آخر دخول لبوفيه نهاية الأسبوع الساعة الواحدة والنصف ظهراً، والأطباق الساخنة تبقى للثالثة', 'لاسْت سِيتِنغ فور وِيكإند بْرَنتْش إِنتَرز آت وَن-ثِرتي پِي إم، أند هوت دِشِز رِمَين آوت تِل ثْرِي', 'till = until (حتى).', 'معلومة واضحة للتخطيط.'],
  ],
  restaurants_43: [
    ['These spicy grilled ribs look giant — I could never finish the whole plate right now!', 'هذه الأضلاع المشوية تبدو عملاقة — لن أستطيع أبداً إنهاء الطبق كله الآن!', 'ذِيز سْپَايسِي غْرِلد رِبز لُوك جايَنت — آي كُود نِفَر فِنِش ذا هول پْلَيت رايت ناو!', 'whole w صامتة: هول.', 'فكرة ذكية لتجهيز النصف السفري مبكراً.'],
    ['Smart move — keeping half warm in a takeaway box right away leaves crisp leftovers for lunch tomorrow!', 'خطوة ذكية — حفظ النصف ساخناً في علبة سفري فوراً يترك طعاماً مقرمشاً لذيذاً لغداء الغد!', 'سْمارت مُوف — كِيپِنغ هاف وورم إِن أ تَيكأواي بوكس رايت أواي لِيفز كْرِسْپ لِفتأوفرز فور لَنتْش تومورو!', 'Keeping مفرد يأخذ leaves.', 'تقليل هدر الطعام بأناقة.'],
  ],
  restaurants_44: [
    ['Yes, dressings arrive in crisp small glass jars right beside your salad bowl', 'نعم، تصل التتبيلات في مرطبانات زجاجية صغيرة بجانب طبق سلطتك تماماً', 'يِس، دْرِسِنغز أرايف إِن كْرِسْپ سْمول غْلاس جارز رايت بِسايد يور سالَد بول', 'jar = برطمان/وعاء صغير؛ bowl تُنطق بَوْل.', 'تجنب ذبول الخس بالصلصة.'],
    ['Always! Putting olive-lemon dressing separately prevents warm croutons from going soggy fast', 'دائماً! وضع صلصة الزيت والليمون منفصلة يمنع الخبز المحمص من التشبع والرطوبة سريعاً', 'أولْوِيز! پُتِنغ أولِف-لِمَن دْرِسِنغ سِپَرِتْلي پْرِفِنتْس وورم كْروتونز فْروم غوئِنغ صوغي فاسْت', 'soggy = رطب ولين أكثر من اللازم.', 'سر من أسرار طلب السلطات.'],
  ],
  restaurants_45: [
    ['How did the kitchen get lamb fall-off-the-bone tender without drying out the edges?', 'كيف جعل المطبخ لحم الضأن ينفصل عن العظم طراوةً دون جفاف الأطراف؟', 'هاو دِد ذا كِتْشِن غِت لام فول-أوف-ذا-بون تِندَر وِذاوت دْرايِنغ آوت ذا إِجِز؟', 'tender = طري يذوب بالفم؛ b في lamb صامتة.', 'سؤال شغوف عن سر الطبخة.'],
    ['Sealing the roast with aromatics and simmering six hours over low ember heat works magic', 'إغلاق اللحم بالأعشاب العطرية والطبخ الهادئ ست ساعات على جمر خفيف يصنع السحر', 'سِيلِنغ ذا روسْت وِذ أروماتِكس أند سِمَرِنغ سِكْس آورز أوفر لو إِمبَر هِيت وُرْكس ماجِك', 'simmer = يطهى على نار هادئة جداً دون غليان عنيف.', 'ثقافة الطهي الراقي.'],
  ],
  restaurants_46: [
    ['Can a tasting restaurant pair unforgettable mocktails cleanly with rich five-course dinners?', 'هل يستطيع مطعم تذوق مواءمة مشروبات غير كحولية لا تُنسى مع عشاء فاخر من خمسة أطباق؟', 'كان أ تَيسْتِنغ رِسْتُرانت پِير أنفَرغِتَبِل موكتَيلز كْلِيرلي وِذ رِتْش فايف-كورس دِنَرز؟', 'mocktail = كوكتيل فواكه وأعشاب خالٍ من الكحول تماماً.', 'اتجاه الضيافة الحديثة.'],
    ['Smoked cardamom pear fizz beside lamb and crisp rosemary citrus cleared our palates wonderfully', 'فوار الكمثرى بالهيل المدخن مع اللحم وحمضيات إكليل الجبل أنعشا ذائقتنا بروعة', 'سْموكْت كاردَمَم پِير فِز بِسايد لام أند كْرِسْپ روزْمَري سِتْرَس كْلِيرد آور پالِتْس وُندَرفُلي', 'palate = حاسة التذوق؛ cardamom = هيل/هال.', 'تجربة ذواقة عالمية.'],
  ],
  restaurants_47: [
    ['How can celiac or severe peanut guests dine out relaxed at upscale busy bistros?', 'كيف يستطيع ضيوف حساسية الغلوتين أو الفول السوداني تناول العشاء باطمئنان بالمطاعم المزدحمة؟', 'هاو كان سِيلياك أور سِفِير پِينَت غِسْتْس داين آوت رِلاكْسْد آت أپسْكَيل بِزي بِيستْروز؟', 'u في guests صامتة: غِسْتْس!', 'أهمية أمان المطابخ.'],
    ['Color-coded utensils, toasted clean ovens, and honest server check-ins turn worry into pure joy', 'الأدوات المرمزة بالألوان والأفران المعزولة وتدقيق النادل الصادق تحول القلق إلى متعة خالصة', 'كَلَر-كودِد يُوتِنسِلز، توسْتِد كْلِين أفِنز، أند أونِسْت سِرفَر تْشِيك-إِنز تِرن وُري إِنتو پْيور جوي', 'h في honest صامتة: أونِسْت.', 'ثقة عالية بالخدمة.'],
  ],
  restaurants_48: [
    ['Why did this clear bone soup feel ten times richer than quick bouillon cubes?', 'لماذا بدا هذا المرق الصافي أغنى بعشر مرات من مكعبات المرق الجاهزة السريعة؟', 'واي دِد ذِس كْلِير بون سُوپ فِيل تِن تايمز رِتْشَر ذان كْوِك بُويون كْيوبز؟', 'bouillon تُلفظ بُو-يون (مرق مكثف).', 'أسرار المرق الأصيل.'],
    ['Simmering marrow bones, charred onions, and a final splash of pomegranate reduction unlocks pure depth', 'غلي عظام النخاع والبصل المشوي ولمسة نهائية من دبس الرمان يطلق عمق النكهة النقي', 'سِمَرِنغ مارو بونز، تْشارد أنيَنز، أند أ فاينال سْپْلاش أوف پومِغْرانِت رِدَكْشن أنْلوكس پْيور دِپث', 'marrow = نخاع العظم المغذي؛ onion = أنيَن.', 'علم المذاق والطهي.'],
  ],
  restaurants_49: [
    ['How do fine restaurants serve ten friends piping hot dishes at the exact same moment?', 'كيف تقدم المطاعم الراقية لعشرة أصدقاء أطباقاً ساخنة بالضبط في اللحظة نفسها؟', 'هاو دو فاين رِسْتُرانتْس سِرف تِن فْرِندز پايپِنغ هوت دِشِز آت ذا إِغزاكت سَيم مومِنت؟', 'piping hot = ساخنة جداً.', 'تنظيم المطبخ الكبير.'],
    ['A synchronized tasting menu lets four servers drop all ten plates together effortlessly', 'قائمة التذوق المتزامنة تتيح لأربعة نُدُل وضع جميع الأطباق العشرة معاً بسلاسة تامة', 'أ سِنكرَنايزد تَيسْتِنغ مِنيو لِتْس فور سِرفَرز دْروپ أول تِن پْلَيتْس توغِذر إِفَرتْلِسْلي', 'synchronized = متزامن بالتوقيت الدقيق.', 'انسيابية الخدمة الراقية.'],
  ],
  restaurants_50: [
    ['Was dessert worth saving room for after such a hearty main course?', 'هل استحقت التحلية ترك مساحة لها بعد طبق رئيسي دسم كهذا؟', 'واز دِزِرت وُرْث سَيفِنغ رُوم فور آفتر صَتش أ هارتي مَين كورس؟', 'hearty = مشبع وغني.', 'سؤال شائع نهاية العشاء.'],
    ['Crisp buttery crust, tart lemon curd, and toasted meringue — finest finale in town!', 'عجينة مقرمشة بالزبدة وكريمة ليمون لاذعة وميرانغ محمص — أروع ختام في المدينة!', 'كْرِسْپ بَتَري كْرَست، تارت لِمَن كِرد، أند توسْتِد مَرَانغ — فاينِسْت فِنالي إِن تاون!', 'finale = الختام (تُنطق فِ-نا-لي).', 'تقدير فن الحلويات.'],
  ],
};
