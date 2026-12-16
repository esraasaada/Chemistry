import type { Lang } from './tutorScience';

export interface LessonAudioSpec {
  index: number;
  slug: string;
  arTitle: string;
  enTitle: string;
  arFile: string;
  enFile: string;
  arText: string;
  enText: string;
}

export const LESSON_AUDIO: LessonAudioSpec[] = [
  {
    index: 0,
    slug: 'intro-acids-bases',
    arTitle: 'مقدمة في الحموض والقواعد',
    enTitle: 'Introduction to Acids and Bases',
    arFile: 'audio/lessons/intro-acids-bases-ar.mp3',
    enFile: 'audio/lessons/intro-acids-bases-en.mp3',
    arText:
      'أهلًا بكم في الدرس الأول: مقدمة في الحموض والقواعد. كيف يختلف عصير الليمون عن الصابون؟ عصير الليمون مثال على المحاليل الحمضية، بينما يمثّل محلول الصابون أو بيكربونات الصوديوم وسطًا قاعديًا، أما الماء النقي فمتعادل. وفق نموذج أرهينيوس، يزيد الحمض تركيز أيونات الهيدروجين أو الهيدرونيوم في الماء، وتزيد القاعدة تركيز أيونات الهيدروكسيد. وتذكّر دائمًا قاعدة السلامة الأولى: لا تتذوق مواد المختبر مطلقًا، واستكشف المواد المنزلية بحذر.',
    enText:
      'Welcome to Lesson One: Introduction to Acids and Bases. How does lemon juice differ from soap? Lemon juice is a classic example of an acid, while soap or sodium bicarbonate solution is basic, and pure water is neutral. According to the Arrhenius model, an acid increases hydrogen or hydronium ions in water, whereas a base increases hydroxide ions. Always remember the first safety rule: never taste laboratory chemicals, and handle household substances carefully.',
  },
  {
    index: 1,
    slug: 'acid-base-theories',
    arTitle: 'نظريات الحموض والقواعد',
    enTitle: 'Acid-Base Theories',
    arFile: 'audio/lessons/acid-base-theories-ar.mp3',
    enFile: 'audio/lessons/acid-base-theories-en.mp3',
    arText:
      'مرحبًا بكم في الدرس الثاني: نظريات الحموض والقواعد. يفسّر نموذج أرهينيوس سلوك الحموض والقواعد في المحاليل المائية؛ فمثلاً يتفكك هيدروكسيد الصوديوم مُنتِجًا أيونات الهيدروكسيد. لكن هل تعمل كل القواعد بوجود أيونات الهيدروكسيد؟ تجيب نظرية برونستد ولوري بأن الحمض مانح للبروتون والقاعدة مستقبِلة للبروتون؛ ففي تفاعل حمض الهيدروكلوريك مع الماء يمنح الحمض بروتونًا ليكوّن أيون الهيدرونيوم، بينما تستقبل الأمونيا بروتونًا من الماء وتعمل كقاعدة دون أن تحتوي على الهيدروكسيد. أما نظرية لويس فتوسّع المفهوم: الحمض مستقبل لزوج إلكتروني، والقاعدة مانحة لزوج إلكتروني.',
    enText:
      'Welcome to Lesson Two: Acid-Base Theories. The Arrhenius model explains aqueous solutions, such as sodium hydroxide releasing hydroxide ions. Yet do all bases require hydroxide? Brønsted–Lowry theory explains that an acid is a proton donor and a base is a proton acceptor. When hydrochloric acid reacts with water, it donates a proton to form hydronium ions, whereas ammonia accepts a proton from water and acts as a base. Lewis theory broadens this further: an acid accepts an electron pair, and a base donates an electron pair.',
  },
  {
    index: 2,
    slug: 'ph-scale',
    arTitle: 'الرقم الهيدروجيني',
    enTitle: 'The pH Scale',
    arFile: 'audio/lessons/ph-scale-ar.mp3',
    enFile: 'audio/lessons/ph-scale-en.mp3',
    arText:
      'في الدرس الثالث نتعرّف إلى الرقم الهيدروجيني، وهو سالب لوغاريتم نشاط أيونات الهيدرونيوم، ونقرّبه بالتركيز المولاري في المحاليل المخففة. في الماء عند خمس وعشرين درجة مئوية يكون مجموع الرقم الهيدروجيني والرقم الهيدروكسيلي نحو أربعة عشر؛ القيمة الأقل من سبعة حمضية، والأكبر من سبعة قاعدية، والسبعة متعادلة. وعند تخفيف حمض قوي يقل تركيز أيونات الهيدرونيوم فترتفع قيمة الرقم الهيدروجيني. فمثلاً محلول حمض قوي تركيزه واحد من مئة مول لكل لتر يساوي رقمه الهيدروجيني اثنين. جرّب قياس ذلك في المختبر الافتراضي.',
    enText:
      'In Lesson Three we explore the pH scale. pH is defined as the negative base-ten logarithm of hydronium ion activity, approximated by molar concentration in dilute solutions. In water at twenty-five degrees Celsius, pH plus pOH is approximately fourteen; values below seven are acidic, above seven are basic, and seven is neutral. Diluting a strong acid lowers hydronium concentration and raises pH. For example, a zero point zero one molar strong acid solution has a pH of two. Try measuring it in the virtual lab.',
  },
  {
    index: 3,
    slug: 'strong-and-weak',
    arTitle: 'القوية والضعيفة',
    enTitle: 'Strong and Weak Acids and Bases',
    arFile: 'audio/lessons/strong-and-weak-ar.mp3',
    enFile: 'audio/lessons/strong-and-weak-en.mp3',
    arText:
      'أهلًا بكم في الدرس الرابع: الحموض والقواعد القوية والضعيفة. نميّز هنا بين مصطلحين مهمين: القوة وتعني مدى التأين في الماء، والتركيز ويعني مقدار المذاب في حجم المحلول. فهل الحمض المخفف بالضرورة ضعيف؟ لا؛ لأن حمض الهيدروكلوريك المخفف يظل حمضًا قويًا يتأين بدرجة كبيرة، بينما حمض الأسيتيك يبقى حمضًا ضعيفًا يتأين جزئيًا حتى لو زاد تركيزه. قارن نسبة الأيونات في محاكاة الجسيمات لتثبيت الفرق بين القوة والتركيز.',
    enText:
      'Welcome to Lesson Four: Strong and Weak Acids and Bases. It is essential to distinguish strength from concentration. Strength describes the extent of ionization in water, whereas concentration describes the amount of solute dissolved per volume. Is a dilute acid necessarily weak? No: dilute hydrochloric acid remains a strong acid that ionizes extensively, while acetic acid stays a weak acid that ionizes only partially even at higher concentrations.',
  },
  {
    index: 4,
    slug: 'chemical-indicators',
    arTitle: 'الكواشف الكيميائية',
    enTitle: 'Chemical Indicators',
    arFile: 'audio/lessons/chemical-indicators-ar.mp3',
    enFile: 'audio/lessons/chemical-indicators-en.mp3',
    arText:
      'في الدرس الخامس نستكشف الكواشف الكيميائية، وهي مواد يتغيّر لونها تبعًا لحموضة الوسط أو قاعديته فتساعدنا على تمييز المحاليل المجهولة. فورق تباع الشمس يحمر في الوسط الحمضي ويزرق في الوسط القاعدي. أما كاشف الفينولفثالين فيكون عديم اللون في الوسط الحمضي والمتعادل، ويصبح ورديًا في الوسط القاعدي ضمن مجال يقارب ثمانية فاصل اثنين إلى عشرة. اختر كاشفًا مناسبًا داخل المختبر لتحديد نقطة نهاية المعايرة.',
    enText:
      'In Lesson Five we study chemical indicators, substances that change color depending on whether a solution is acidic or basic. Litmus turns red in acidic solutions and blue in basic solutions. Phenolphthalein remains colorless in acidic and neutral media, and turns pink in basic solutions over a transition range of about pH eight point two to ten. Choose an appropriate indicator inside the laboratory to detect a titration endpoint.',
  },
  {
    index: 5,
    slug: 'neutralization-reactions',
    arTitle: 'تفاعلات التعادل',
    enTitle: 'Neutralization Reactions',
    arFile: 'audio/lessons/neutralization-reactions-ar.mp3',
    enFile: 'audio/lessons/neutralization-reactions-en.mp3',
    arText:
      'أهلًا بكم في الدرس السادس: تفاعلات التعادل. عندما يتفاعل حمض قوي مثل حمض الهيدروكلوريك مع قاعدة قوية مثل هيدروكسيد الصوديوم، تتفاعل أيونات الهيدرونيوم مع أيونات الهيدروكسيد لتكوين الماء وملح كلوريد الصوديوم. وهل خلط أي حجمين يعطي تعادلًا؟ ليس دائمًا؛ إذ تتحدد حموضة المزيج أو قاعديته بالمولات المتبقية بعد التفاعل. عند تساوي مولات الحمض والقاعدة القويين عند خمس وعشرين درجة مئوية يكون الرقم الهيدروجيني سبعة، وإذا زاد الحمض انخفض عن سبعة. جرّب تغيير التركيز والحجم في مختبر التعادل.',
    enText:
      'Welcome to Lesson Six: Neutralization Reactions. When a strong acid like hydrochloric acid reacts with a strong base like sodium hydroxide, hydronium ions combine with hydroxide ions to produce sodium chloride and water. Does mixing any two volumes yield neutrality? Not always; the resulting pH depends on which reactant remains in excess. Equal moles of a strong acid and strong base at twenty-five degrees Celsius give a pH of seven, whereas excess acid lowers the pH below seven.',
  },
  {
    index: 6,
    slug: 'acid-base-titration',
    arTitle: 'المعايرة الحمضية القاعدية',
    enTitle: 'Acid-Base Titration',
    arFile: 'audio/lessons/acid-base-titration-ar.mp3',
    enFile: 'audio/lessons/acid-base-titration-en.mp3',
    arText:
      'في الدرس السابع نتعلّم المعايرة الحمضية القاعدية، وهي تقنية دقيقة لتحديد تركيز محلول مجهول بإضافة محلول قياسي معلوم التركيز تدريجيًا من السحاحة. وتعني نقطة التكافؤ تساوي المولات المتفاعلة وفق المعادلة الكيميائية الموزونة؛ ففي معايرة بنسبة واحد إلى واحد نستخدم العلاقة: تركيز الحمض ضرب حجمه يساوي تركيز القاعدة ضرب حجمها. استخدم السحاحة الافتراضية وتابع القفزة الحادة في منحنى المعايرة قرب نقطة التكافؤ.',
    enText:
      "In Lesson Seven we cover Acid-Base Titration, an accurate method for finding an unknown solution's concentration by gradually adding a standard solution from a burette. At the equivalence point, the reacting moles satisfy the balanced equation; for a one-to-one reaction, acid concentration times acid volume equals base concentration times base volume. Use the virtual burette and observe the steep jump in the titration curve near equivalence.",
  },
  {
    index: 7,
    slug: 'everyday-applications',
    arTitle: 'التطبيقات الحياتية',
    enTitle: 'Everyday Applications',
    arFile: 'audio/lessons/everyday-applications-ar.mp3',
    enFile: 'audio/lessons/everyday-applications-en.mp3',
    arText:
      'أهلًا بكم في الدرس الثامن: التطبيقات الحياتية للحموض والقواعد. لا تبقى مفاهيم الرقم الهيدروجيني داخل المختبر، بل نستخدمها يوميًا في مراقبة جودة المياه، وفحص التربة الزراعية، وسلامة الغذاء. كما تساعد قياسات الرقم الهيدروجيني في دراسة جودة المياه والبيئة في دولة الإمارات وفهم أثر الأمطار الحمضية على الأنظمة البيئية والمباني. استكشف محاكاة المطر الحمضي واقترح خطة عملية لمراقبة جودة المياه.',
    enText:
      'Welcome to Lesson Eight: Everyday Applications of Acids and Bases. Concepts of pH extend far beyond the laboratory into water quality monitoring, agricultural soil care, and food safety. pH measurements also help assess water and environmental quality in the United Arab Emirates and understand how acid rain affects ecosystems and materials. Explore the acid rain simulation and design a plan for monitoring water quality.',
  },
];

export interface AudioClipSpec {
  id: string;
  category: 'lab-step' | 'lab-encourage' | 'lab-hint' | 'lesson';
  context: string;
  arFile: string;
  enFile: string;
  arText: string;
  enText: string;
}

const LESSON_CLIP_ENTRIES: Record<string, AudioClipSpec> = Object.fromEntries(
  LESSON_AUDIO.map(lesson => [
    `lesson-${lesson.index}`,
    {
      id: `lesson-${lesson.index}`,
      category: 'lesson',
      context: `الدرس ${lesson.index + 1}: ${lesson.arTitle}`,
      arFile: lesson.arFile,
      enFile: lesson.enFile,
      arText: lesson.arText,
      enText: lesson.enText,
    },
  ]),
);

export const AUDIO_CLIPS: Record<string, AudioClipSpec> = {
  // Prototype & generalized Lab Step Instructions
  'lab-measure-step-1': {
    id: 'lab-measure-step-1',
    category: 'lab-step',
    context: 'مختبر قياس الحموضة — الخطوة 1 (اختيار المحلول والفرضية)',
    arFile: 'audio/ar/lab-measure-step-1.mp3',
    enFile: 'audio/en/lab-measure-step-1.mp3',
    arText:
      'الخطوة الأولى: اختر المحلول من القائمة، مثل حمض الهيدروكلوريك أو هيدروكسيد الصوديوم أو الماء النقي، ثم اضبط التركيز والحجم واكتب فرضيتك قبل القياس.',
    enText:
      'Step one: Select a solution from the list, such as hydrochloric acid, sodium hydroxide, or pure water, then set its concentration and volume and write your hypothesis before measuring.',
  },
  'lab-measure-step-2': {
    id: 'lab-measure-step-2',
    category: 'lab-step',
    context: 'مختبر قياس الحموضة — الخطوة 2 (إدخال المسبار)',
    arFile: 'audio/ar/lab-measure-step-2.mp3',
    enFile: 'audio/en/lab-measure-step-2.mp3',
    arText:
      'الخطوة الثانية: انقر على جهاز القياس أو زر إدخال المسبار لغمر المسبار داخل الكأس وقراءة الرقم الهيدروجيني.',
    enText:
      'Step two: Click the pH meter or the Insert Probe button to immerse the probe into the beaker and read the pH value.',
  },
  'lab-measure-step-3': {
    id: 'lab-measure-step-3',
    category: 'lab-step',
    context: 'مختبر قياس الحموضة — الخطوة 3 (الملاحظة والتصنيف)',
    arFile: 'audio/ar/lab-measure-step-3.mp3',
    enFile: 'audio/en/lab-measure-step-3.mp3',
    arText:
      'الخطوة الثالثة: سجّل ملاحظاتك واستنتاجك في دفتر الطالب، ثم اختر التصنيف الصحيح للمحلول واحفظ التقرير.',
    enText:
      'Step three: Record your observations and conclusion in the student notebook, then select the correct solution classification and save your report.',
  },

  'lab-neutral-step-1': {
    id: 'lab-neutral-step-1',
    category: 'lab-step',
    context: 'مختبر التعادل — الخطوة 1 (تحضير الحمض والقاعدة)',
    arFile: 'audio/ar/lab-neutral-step-1.mp3',
    enFile: 'audio/en/lab-neutral-step-1.mp3',
    arText:
      'الخطوة الأولى: اختر الحمض القوي والقاعدة القوية وحدد التركيز والحجم لكل منهما، ثم اكتب توقعك لطبيعة المزيج الناتج.',
    enText:
      'Step one: Choose the strong acid and strong base, set the concentration and volume for each, and write your prediction for the resulting mixture.',
  },
  'lab-neutral-step-2': {
    id: 'lab-neutral-step-2',
    category: 'lab-step',
    context: 'مختبر التعادل — الخطوة 2 (خلط المحلولين)',
    arFile: 'audio/ar/lab-neutral-step-2.mp3',
    enFile: 'audio/en/lab-neutral-step-2.mp3',
    arText:
      'الخطوة الثانية: اضغط على كأس الخلط أو زر خلط المحلولين لمزج الحمض والقاعدة، ثم أدخل المسبار لقياس الرقم الهيدروجيني.',
    enText:
      'Step two: Click the mixing beaker or the Mix Solutions button to combine the acid and base, then insert the probe to measure the pH.',
  },
  'lab-neutral-step-3': {
    id: 'lab-neutral-step-3',
    category: 'lab-step',
    context: 'مختبر التعادل — الخطوة 3 (تحليل الفائض)',
    arFile: 'audio/ar/lab-neutral-step-3.mp3',
    enFile: 'audio/en/lab-neutral-step-3.mp3',
    arText:
      'الخطوة الثالثة: قارن مولات الحمض والقاعدة والفائض الستوكيومتري بقيمة الرقم الهيدروجيني، وأكمل الدفتر وسؤال التحقق.',
    enText:
      'Step three: Compare the moles of acid and base and the stoichiometric excess with the pH reading, then complete the notebook and assessment question.',
  },

  'lab-titrate-step-1': {
    id: 'lab-titrate-step-1',
    category: 'lab-step',
    context: 'مختبر المعايرة — الخطوة 1 (إعداد السحاحة والمحلول)',
    arFile: 'audio/ar/lab-titrate-step-1.mp3',
    enFile: 'audio/en/lab-titrate-step-1.mp3',
    arText:
      'الخطوة الأولى: اضبط تركيز الحمض وحجمه وتركيز القاعدة في السحاحة، واكتب توقعك لحجم التكافؤ، ثم أدخل المسبار لتسجيل القراءة الابتدائية.',
    enText:
      'Step one: Set the acid concentration and volume and the base concentration in the burette, write your equivalence volume prediction, then insert the probe to record the initial reading.',
  },
  'lab-titrate-step-2': {
    id: 'lab-titrate-step-2',
    category: 'lab-step',
    context: 'مختبر المعايرة — الخطوة 2 (إضافة القطرات وعبور التكافؤ)',
    arFile: 'audio/ar/lab-titrate-step-2.mp3',
    enFile: 'audio/en/lab-titrate-step-2.mp3',
    arText:
      'الخطوة الثانية: افتح صمام السحاحة لإضافة قطرة بمقدار خمسة من مئة ملليلتر أو استخدم إضافة واحد ملليلتر، وتابع المنحنى حتى تعبر نقطة التكافؤ.',
    enText:
      'Step two: Open the burette valve to add zero point zero five milliliter drops or one milliliter increments, and watch the curve until you cross the equivalence point.',
  },
  'lab-titrate-step-3': {
    id: 'lab-titrate-step-3',
    category: 'lab-step',
    context: 'مختبر المعايرة — الخطوة 3 (تحليل المنحنى والحفظ)',
    arFile: 'audio/ar/lab-titrate-step-3.mp3',
    enFile: 'audio/en/lab-titrate-step-3.mp3',
    arText:
      'الخطوة الثالثة: راجع جدول القراءات وحجم التكافؤ النظري، ثم دوّن ملاحظاتك واستنتاجك وأجب عن سؤال التقويم لحفظ التقرير.',
    enText:
      'Step three: Review the readings table and theoretical equivalence volume, then record your notes and conclusion and answer the assessment question to save your report.',
  },

  // Encouragement clips
  'encourage-measure-probe': {
    id: 'encourage-measure-probe',
    category: 'lab-encourage',
    context: 'تشجيع عند غمر المسبار بنجاح',
    arFile: 'audio/ar/encourage-measure-probe.mp3',
    enFile: 'audio/en/encourage-measure-probe.mp3',
    arText: 'أحسنت! أدخلت المسبار وسجّلت قراءة الرقم الهيدروجيني بدقة. لاحظ موقع القيمة على المقياس.',
    enText: 'Great job! You inserted the probe and recorded the pH reading accurately. Notice its position on the scale.',
  },
  'encourage-color-change': {
    id: 'encourage-color-change',
    category: 'lab-encourage',
    context: 'تشجيع عند ملاحظة تغيّر اللون التوضيحي',
    arFile: 'audio/ar/encourage-color-change.mp3',
    enFile: 'audio/en/encourage-color-change.mp3',
    arText: 'أحسنت! سجّلت تغيّر اللون بدقة؛ يساعدنا هذا التمثيل على ربط اللون بدرجة الحموضة أو القاعدية.',
    enText: 'Great job! You recorded the color change accurately. This visual cue helps link color to acidity or basicity.',
  },
  'encourage-neutral-mix': {
    id: 'encourage-neutral-mix',
    category: 'lab-encourage',
    context: 'تشجيع عند خلط الحمض والقاعدة',
    arFile: 'audio/ar/encourage-neutral-mix.mp3',
    enFile: 'audio/en/encourage-neutral-mix.mp3',
    arText: 'عمل رائع! خلطت الحمض والقاعدة بنجاح. أدخل المسبار الآن لقياس الرقم الهيدروجيني للمزيج.',
    enText: 'Nice work! You mixed the acid and base. Now insert the probe to measure the mixture pH.',
  },
  'encourage-titrate-drop': {
    id: 'encourage-titrate-drop',
    category: 'lab-encourage',
    context: 'تشجيع أثناء إضافة قطرات المعايرة',
    arFile: 'audio/ar/encourage-titrate-drop.mp3',
    enFile: 'audio/en/encourage-titrate-drop.mp3',
    arText: 'خطوة ممتازة! تم تسجيل القراءة في جدول المعايرة، تابع الإضافة بدقة نحو نقطة التكافؤ.',
    enText: 'Excellent step! Your reading is logged in the titration table. Continue adding carefully toward equivalence.',
  },
  'encourage-titrate-eq': {
    id: 'encourage-titrate-eq',
    category: 'lab-encourage',
    context: 'تشجيع عند بلوغ أو عبور نقطة التكافؤ',
    arFile: 'audio/ar/encourage-titrate-eq.mp3',
    enFile: 'audio/en/encourage-titrate-eq.mp3',
    arText: 'ممتاز! وصلت إلى نقطة التكافؤ وعبرت الجزء الحاد من المنحنى بدقة عالية.',
    enText: 'Awesome! You reached and crossed the equivalence point accurately along the steep curve.',
  },
  'encourage-correct': {
    id: 'encourage-correct',
    category: 'lab-encourage',
    context: 'تشجيع عند الإجابة الصحيحة في المختبر',
    arFile: 'audio/ar/encourage-correct.mp3',
    enFile: 'audio/en/encourage-correct.mp3',
    arText: 'إجابة صحيحة! أحسنت ربط القياس العلمي بتصنيف المحلول وتركيز الأيونات.',
    enText: 'Correct answer! Well done connecting the measurement to solution classification and ion concentrations.',
  },
  'encourage-complete': {
    id: 'encourage-complete',
    category: 'lab-encourage',
    context: 'تهنئة عند إتمام التجربة وحفظها',
    arFile: 'audio/ar/encourage-complete.mp3',
    enFile: 'audio/en/encourage-complete.mp3',
    arText: 'تهانينا! أكملت التجربة بنجاح وحصلت على شارة الإنجاز في المختبر.',
    enText: 'Congratulations! You completed the experiment successfully and earned your laboratory achievement badge.',
  },

  // Non-spoiler Hint clips on wrong answers
  'hint-ph': {
    id: 'hint-ph',
    category: 'lab-hint',
    context: 'تلميح عند خطأ التصنيف في القياس أو التعادل',
    arFile: 'audio/ar/hint-ph.mp3',
    enFile: 'audio/en/hint-ph.mp3',
    arText: 'تلميح للمحاولة التالية: قارن قراءة الرقم الهيدروجيني بالعدد سبعة، وراجع أي أيون يزيد تركيزه في النتائج.',
    enText: 'Hint for your next try: Compare the pH reading with seven, and check which ion has the higher concentration in the results.',
  },
  'hint-titrate': {
    id: 'hint-titrate',
    category: 'lab-hint',
    context: 'تلميح عند خطأ التصنيف في المعايرة',
    arFile: 'audio/ar/hint-titrate.mp3',
    enFile: 'audio/en/hint-titrate.mp3',
    arText: 'تلميح للمحاولة التالية: عند تكافؤ حمض قوي وقاعدة قوية تستهلك المولات تماماً في الماء عند خمس وعشرين درجة مئوية.',
    enText: 'Hint for your next try: At the equivalence of a strong acid and strong base, both react completely in water at twenty-five degrees Celsius.',
  },

  ...LESSON_CLIP_ENTRIES,
};

export function audioBaseUrl(): string {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  return base.endsWith('/') ? base : `${base}/`;
}

export function getLessonAudioSpec(lessonIndex: number): LessonAudioSpec | undefined {
  return LESSON_AUDIO[lessonIndex];
}

export function getLessonAudioUrl(lessonIndex: number, lang: Lang): string {
  const spec = LESSON_AUDIO[lessonIndex];
  const rel = spec
    ? lang === 'ar'
      ? spec.arFile
      : spec.enFile
    : `audio/lessons/lesson-${lessonIndex}-${lang}.mp3`;
  return `${audioBaseUrl()}${rel.replace(/^\/+/, '')}`;
}

export function getLessonAudioText(lessonIndex: number, lang: Lang): string {
  const spec = LESSON_AUDIO[lessonIndex];
  if (!spec) return '';
  return lang === 'ar' ? spec.arText : spec.enText;
}

export function getAudioClipUrl(clipId: string, lang: Lang): string {
  const spec = AUDIO_CLIPS[clipId];
  const rel = spec ? (lang === 'ar' ? spec.arFile : spec.enFile) : `audio/${lang}/${clipId}.mp3`;
  return `${audioBaseUrl()}${rel.replace(/^\/+/, '')}`;
}

export function getAudioClipText(clipId: string, lang: Lang): string {
  const spec = AUDIO_CLIPS[clipId];
  if (!spec) return '';
  return lang === 'ar' ? spec.arText : spec.enText;
}

export function getWelcomeAudioUrl(lang: Lang): string {
  return `${audioBaseUrl()}${lang === 'ar' ? 'welcome-ar.mp3' : 'welcome-en.mp3'}`;
}

export function getWelcomeAudioText(lang: Lang): string {
  return lang === 'ar'
    ? 'أهلًا بكم يا أبطال الكيمياء! في «عالم الحموض والقواعد»، ستجرّبون بأنفسكم وتكتشفون كيف تساعدنا الكيمياء على فهم ما يحدث حولنا.'
    : 'Welcome, chemistry champions! In World of Acids & Bases, you will experiment hands-on and discover how chemistry explains the world around us.';
}

export function listAllAudioClips(): AudioClipSpec[] {
  return Object.values(AUDIO_CLIPS);
}
