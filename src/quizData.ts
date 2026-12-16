import type { Lang } from './tutorScience';

export interface QuizHotspot {
  id: string;
  xPercent: number;
  yPercent: number;
  labelAr: string;
  labelEn: string;
  detailAr: string;
  detailEn: string;
  mapsToOptionIndex?: number;
}

export interface QuizQuestionSpec {
  index: number;
  id: string;
  topicAr: string;
  topicEn: string;
  promptAr: string;
  promptEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIndex: number;
  imageFile: string;
  hasGeneratedWebp: boolean;
  svgDiagram?: 'bronsted' | 'strong-acid';
  overlayBadges: { ar: string; en: string }[];
  altAr: string;
  altEn: string;
  hintAr: string;
  hintEn: string;
  explainAr: string;
  explainEn: string;
  hintAudioClip: 'hint-ph' | 'hint-titrate';
  hotspots?: QuizHotspot[];
  reviewPageIndex?: number;
  reviewConceptAr?: string;
  reviewConceptEn?: string;
}

// Preserves the exact 8 questions, learning objectives, and answer keys (index 0 in original qs).
export const QUIZ_QUESTIONS: QuizQuestionSpec[] = [
  {
    index: 0,
    id: 'q1-ph-3',
    topicAr: 'مقياس الرقم الهيدروجيني',
    topicEn: 'The pH Scale',
    promptAr: 'اقرأ شاشة جهاز القياس المغمور في الكأس: المحلول الذي رقمه الهيدروجيني 3 هو:',
    promptEn: 'Read the pH meter immersed in the beaker: a solution with pH = 3 is:',
    optionsAr: ['حمضي', 'قاعدي', 'متعادل'],
    optionsEn: ['Acidic', 'Basic', 'Neutral'],
    correctIndex: 0,
    imageFile: 'images/quizzes/q1-ph-meter.webp',
    hasGeneratedWebp: true,
    overlayBadges: [
      { ar: 'قراءة المسبار: pH = 3.0', en: 'Probe Reading: pH = 3.0' },
      { ar: 'درجة الحرارة: 25°م', en: 'Temp: 25°C' },
    ],
    altAr: 'نموذج ثلاثي الأبعاد لكأس زجاجية تحتوي على محلول شفاف ومسبار رقمي مغمور يعرض القراءة pH = 3.0 عند 25 درجة مئوية دون كشف نوع المحلول.',
    altEn: '3D studio render of a clear glass beaker holding solution with a digital pH probe reading pH = 3.0 at 25°C.',
    hintAr: 'قارن القراءة 3 بالعدد 7 على مقياس الرقم الهيدروجيني (0 إلى 14).',
    hintEn: 'Compare the reading 3 with 7 on the 0–14 pH scale.',
    explainAr: 'القيم الأقل من 7 عند 25°م تدل على محلول حمضي يزيد فيه تركيز أيونات الهيدرونيوم [H₃O⁺].',
    explainEn: 'Values below 7 at 25°C indicate an acidic solution with higher hydronium [H₃O⁺] concentration.',
    hintAudioClip: 'hint-ph',
  },
  {
    index: 1,
    id: 'q2-neutralization-products',
    topicAr: 'تفاعلات التعادل',
    topicEn: 'Neutralization Reactions',
    promptAr: 'يوضّح الشكل خلط محلول حمضي مع محلول قاعدي في الدورق الوسطي؛ في التعادل يتكون عادة:',
    promptEn: 'The setup shows mixing an acid and a base in the central flask; neutralization usually produces:',
    optionsAr: ['ملح وماء', 'أكسجين فقط', 'فلز فقط'],
    optionsEn: ['Salt and water', 'Oxygen only', 'Metal only'],
    correctIndex: 0,
    imageFile: 'images/quizzes/q2-neutralization.webp',
    hasGeneratedWebp: true,
    overlayBadges: [
      { ar: 'المتفاعلات: حمض + قاعدة', en: 'Reactants: Acid + Base' },
      { ar: 'النواتج في الدورق: ؟ + ؟', en: 'Products in flask: ? + ?' },
    ],
    altAr: 'نموذج ثلاثي الأبعاد لدورقين يسكبان محلولًا حمضيًا ومحلولًا قاعديًا معًا داخل دورق مخروطي مركزي لتفاعل التعادل.',
    altEn: '3D studio render of two flasks pouring an acid and a base together into a central conical flask.',
    hintAr: 'فكّر فيما يتكوّن عند اتحاد H⁺ (أو H₃O⁺) من الحمض مع OH⁻ من القاعدة، مع بقاء الأيونات المرافقة.',
    hintEn: 'Think of what forms when H⁺ from the acid meets OH⁻ from the base, alongside the remaining ions.',
    explainAr: 'يتفاعل الحمض مع القاعدة (مثل HCl + NaOH) لإنتاج ملح مذاب (NaCl) وماء (H₂O).',
    explainEn: 'An acid reacts with a base (such as HCl + NaOH) to yield a salt (NaCl) and water (H₂O).',
    hintAudioClip: 'hint-ph',
  },
  {
    index: 2,
    id: 'q3-phenolphthalein-base',
    topicAr: 'الكواشف الكيميائية',
    topicEn: 'Chemical Indicators',
    promptAr: 'تُظهر الصورة محلولًا قاعديًا قبل سقوط قطرة كاشف الفينولفثالين؛ ماذا سيصبح لون المحلول عند إضافة الكاشف؟',
    promptEn: 'The image shows a basic solution before the phenolphthalein drop falls in; what color will it turn?',
    optionsAr: ['ورديًا', 'أسود', 'أصفر'],
    optionsEn: ['Pink', 'Black', 'Yellow'],
    correctIndex: 0,
    imageFile: 'images/quizzes/q3-phenolphthalein.webp',
    hasGeneratedWebp: true,
    overlayBadges: [
      { ar: 'العينة: محلول قاعدي (قبل الإضافة)', en: 'Sample: Basic solution (before drop)' },
      { ar: 'الكاشف في القطّارة: فينولفثالين', en: 'Dropper: Phenolphthalein' },
    ],
    altAr: 'نموذج ثلاثي الأبعاد لقطّارة كاشف الفينولفثالين معلّقة فوق كأس تحتوي على محلول قاعدي شفاف قبل تغيّر اللون.',
    altEn: '3D render of a glass dropper with phenolphthalein poised above a clear basic solution in a beaker before any color change.',
    hintAr: 'الفينولفثالين يبقى عديم اللون في الحمض والماء المتعادل، لكنه يغيّر لونه بوضوح فوق pH 8.2.',
    hintEn: 'Phenolphthalein stays colorless in acidic/neutral solutions, but changes distinctly above pH 8.2.',
    explainAr: 'يتحول كاشف الفينولفثالين إلى اللون الوردي في المحاليل القاعدية (ضمن مجال تحوّل 8.2 – 10).',
    explainEn: 'Phenolphthalein turns pink in basic media (transition range pH 8.2 – 10).',
    hintAudioClip: 'hint-ph',
  },
  {
    index: 3,
    id: 'q4-bronsted-acid',
    topicAr: 'نظريات الحموض والقواعد',
    topicEn: 'Acid-Base Theories',
    promptAr: 'تأمّل انتقال الجسيم H⁺ في النموذج الجزيئي: الحمض وفق نموذج برونستد–لوري هو:',
    promptEn: 'Observe the H⁺ particle transfer in the molecular model: a Brønsted–Lowry acid is:',
    optionsAr: ['مانح بروتون', 'مستقبل بروتون', 'مانح إلكترون'],
    optionsEn: ['Proton donor', 'Proton acceptor', 'Electron donor'],
    correctIndex: 0,
    imageFile: 'images/quizzes/q4-bronsted-lowry.webp',
    hasGeneratedWebp: false,
    svgDiagram: 'bronsted',
    overlayBadges: [
      { ar: 'التفاعل: HCl + H₂O ⇌ Cl⁻ + H₃O⁺', en: 'Reaction: HCl + H₂O ⇌ Cl⁻ + H₃O⁺' },
      { ar: 'الجسيم المنتقل: بروتون H⁺', en: 'Transferred particle: H⁺ proton' },
    ],
    altAr: 'رسم علمي ثلاثي الأبعاد يوضّح انتقال البروتون H⁺ من جزيء الحمض HCl إلى جزيء الماء H₂O لتكوين أيون الهيدرونيوم.',
    altEn: '3D-style molecular diagram illustrating a proton H⁺ moving from HCl to H₂O to form hydronium.',
    hintAr: 'لاحظ السهم الخارج من جزيء الحمض HCl: هل يعطي البروتون H⁺ أم يأخذه؟',
    hintEn: 'Follow the arrow leaving HCl: does the acid give away H⁺ or receive it?',
    explainAr: 'بحسب نظرية برونستد–لوري، الحمض مادة تمنح بروتونًا (H⁺)، والقاعدة مادة تستقبل بروتونًا.',
    explainEn: 'In Brønsted–Lowry theory, an acid is a proton (H⁺) donor and a base is a proton acceptor.',
    hintAudioClip: 'hint-ph',
  },
  {
    index: 4,
    id: 'q5-pure-water-ph',
    topicAr: 'التأين الذاتي للماء',
    topicEn: 'Water Autoionization',
    promptAr: 'تُظهر الصورة كأس ماء نقي مقطّر عند 25°م؛ ما قيمة الرقم الهيدروجيني (pH) له؟',
    promptEn: 'The image shows pure distilled water at 25°C; what is its pH value?',
    optionsAr: ['7', '1', '13'],
    optionsEn: ['7', '1', '13'],
    correctIndex: 0,
    imageFile: 'images/quizzes/q5-pure-water.webp',
    hasGeneratedWebp: true,
    overlayBadges: [
      { ar: 'العينة: ماء نقي (H₂O)', en: 'Sample: Pure Water (H₂O)' },
      { ar: 'الحرارة: 25°م · [H₃O⁺] = [OH⁻]', en: 'Temp: 25°C · [H₃O⁺] = [OH⁻]' },
    ],
    altAr: 'نموذج ثلاثي الأبعاد لكأس زجاجية من الماء النقي الشفاف بجانب مقياس حرارة يشير إلى 25 درجة مئوية.',
    altEn: '3D render of a beaker of pure transparent water next to a laboratory thermometer indicating 25°C.',
    hintAr: 'في الماء النقي تتساوى تراكيز [H₃O⁺] و[OH⁻] عند 10⁻⁷ مول/لتر في الدرجة 25°م.',
    hintEn: 'In pure water at 25°C, both [H₃O⁺] and [OH⁻] equal 10⁻⁷ mol/L.',
    explainAr: 'الماء النقي متعادل تمامًا عند 25°م، ويكون رقمه الهيدروجيني pH = 7.',
    explainEn: 'Pure water is strictly neutral at 25°C with pH = 7.',
    hintAudioClip: 'hint-ph',
  },
  {
    index: 5,
    id: 'q6-strong-acid',
    topicAr: 'الحموض القوية والضعيفة',
    topicEn: 'Strong vs. Weak Acids',
    promptAr: 'قارن الجسيمات في النموذج الجزيئي لمحلول HCl المائي: الحمض القوي هو الذي:',
    promptEn: 'Inspect the particles in the aqueous HCl model: a strong acid is one that:',
    optionsAr: ['يتأين بدرجة كبيرة', 'لا يتأين', 'هو دائماً مركز'],
    optionsEn: ['Ionizes extensively', 'Does not ionize', 'Is always concentrated'],
    correctIndex: 0,
    imageFile: 'images/quizzes/q6-strong-acid-ionization.webp',
    hasGeneratedWebp: false,
    svgDiagram: 'strong-acid',
    overlayBadges: [
      { ar: 'محلول مائي: HCl → H₃O⁺ + Cl⁻', en: 'Aqueous solution: HCl → H₃O⁺ + Cl⁻' },
      { ar: 'جميع الجزيئات مفككة إلى أيونات', en: 'Molecules dissociated into ions' },
    ],
    altAr: 'رسم علمي يظهر تفكك جزيئات حمض الهيدروكلوريك بالكامل في الماء إلى أيونات الهيدرونيوم الموجبة وأيونات الكلوريد السالبة.',
    altEn: 'Diagram showing HCl molecules almost completely dissociated in water into H₃O⁺ and Cl⁻ ions.',
    hintAr: 'فرّق بين القوة (مدى التأين) والتركيز (كمية المذاب)؛ هل تظهر جزيئات غير متفككة في الصورة؟',
    hintEn: 'Distinguish strength (extent of ionization) from concentration; are undissociated molecules left?',
    explainAr: 'الحمض القوي يتأين بدرجة كبيرة (شبه كلي) في الماء سواء أكان محلوله مركزًا أم مخففًا.',
    explainEn: 'A strong acid ionizes extensively in water regardless of whether its solution is dilute or concentrated.',
    hintAudioClip: 'hint-ph',
  },
  {
    index: 6,
    id: 'q7-titration-burette',
    topicAr: 'المعايرة الحمضية القاعدية',
    topicEn: 'Acid-Base Titration',
    promptAr: 'تأمّل الجهاز المثبّت على الحامل فوق الدورق المخروطي (ويمكنك النقر على السحاحة في الصورة): تُستخدم السحاحة في:',
    promptEn: 'Examine the apparatus on the stand (or tap the burette on the image): a burette is used in:',
    optionsAr: ['المعايرة', 'الترشيح', 'التبخير'],
    optionsEn: ['Titration', 'Filtration', 'Evaporation'],
    correctIndex: 0,
    imageFile: 'images/quizzes/q7-titration-burette.webp',
    hasGeneratedWebp: true,
    overlayBadges: [
      { ar: 'أداة مخبرية مدرّجة بصمام قطرات', en: 'Graduated tube with drop stopcock' },
      { ar: 'اضغط على الأجزاء لاستكشافها', en: 'Tap hotspots to inspect parts' },
    ],
    altAr: 'نموذج ثلاثي الأبعاد لسحاحة زجاجية طويلة مدرّجة ذات صمام تقطير مثبّتة بحامل معدني فوق دورق مخروطي.',
    altEn: '3D studio render of a tall graduated glass burette with stopcock valve mounted on a stand above a conical flask.',
    hintAr: 'تُضيف السحاحة حجمًا دقيقًا ومقاسًا من محلول قياسي قطرةً بقطرة إلى محلول مجهول التركيز.',
    hintEn: 'A burette delivers precise measured drops of standard solution into an unknown solution.',
    explainAr: 'تُستخدم السحاحة في عملية المعايرة لقياس حجم المحلول القياسي المضاف بدقة حتى نقطة التكافؤ.',
    explainEn: 'A burette is used in titration to deliver and measure exact volumes of standard solution to equivalence.',
    hintAudioClip: 'hint-titrate',
    hotspots: [
      {
        id: 'burette-part',
        xPercent: 50,
        yPercent: 34,
        labelAr: 'السحاحة المدرّجة والصمام',
        labelEn: 'Graduated Burette & Valve',
        detailAr: 'تُستخدم لإضافة محلول قياسي بدقة في المعايرة — انقر لاختيار «المعايرة».',
        detailEn: 'Delivers precise volumes in titration — click to select "Titration".',
        mapsToOptionIndex: 0,
      },
      {
        id: 'flask-part',
        xPercent: 50,
        yPercent: 75,
        labelAr: 'الدورق المخروطي',
        labelEn: 'Conical Flask',
        detailAr: 'يحتوي على المحلول المجهول المراد تحديد تركيزه أثناء المعايرة.',
        detailEn: 'Holds the unknown solution being analyzed during titration.',
      },
    ],
  },
  {
    index: 7,
    id: 'q8-ph-11-base',
    topicAr: 'تفسير قراءة pH',
    topicEn: 'Interpreting pH Readings',
    promptAr: 'يعرض جهاز القياس المتصل بالكأس القيمة pH = 11؛ الرقم الهيدروجيني 11 يدل على:',
    promptEn: 'The pH meter connected to the beaker displays pH = 11; a pH of 11 indicates:',
    optionsAr: ['قاعدة', 'حمض', 'ماء نقي'],
    optionsEn: ['Base', 'Acid', 'Pure water'],
    correctIndex: 0,
    imageFile: 'images/quizzes/q8-ph-11-solution.webp',
    hasGeneratedWebp: true,
    overlayBadges: [
      { ar: 'قراءة الجهاز: pH = 11.0', en: 'Meter Reading: pH = 11.0' },
      { ar: 'درجة الحرارة: 25°م', en: 'Temp: 25°C' },
    ],
    altAr: 'نموذج ثلاثي الأبعاد لكأس تحتوي على محلول صافٍ موصولة بمسبار وجهاز قياس رقمي يعرض القراءة pH = 11.0.',
    altEn: '3D studio render of a clear beaker with an immersed sensor connected to a digital meter showing pH = 11.0.',
    hintAr: 'هل القيمة 11 أكبر من 7 أم أصغر من 7 على مقياس الرقم الهيدروجيني؟',
    hintEn: 'Is 11 greater than or less than 7 on the pH scale?',
    explainAr: 'القيم الأكبر من 7 (من 7 إلى 14) تدل على محلول قاعدي يغلب فيه تركيز أيونات الهيدروكسيد [OH⁻].',
    explainEn: 'Values above 7 (up to 14) indicate a basic solution where hydroxide [OH⁻] ions predominate.',
    hintAudioClip: 'hint-ph',
  },
];

export function getQuizImageUrl(imageFile: string): string {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${imageFile.replace(/^\/+/, '')}`;
}

export function calculateQuizPercentage(answers: Record<number, number>, questions = QUIZ_QUESTIONS): number {
  if (questions.length === 0) return 0;
  let correct = 0;
  questions.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) correct++;
  });
  return Math.round((correct / questions.length) * 100);
}

export function getQuestionPrompt(q: QuizQuestionSpec, lang: Lang): string {
  return lang === 'ar' ? q.promptAr : q.promptEn;
}

export const LESSON_FOCUS_QUIZZES: Record<number, QuizQuestionSpec[]> = {
  // Lesson 0: Intro Acids & Bases (classification)
  0: [
    QUIZ_QUESTIONS[0],
    QUIZ_QUESTIONS[4],
    QUIZ_QUESTIONS[7],
  ],
  // Lesson 1: Acid-Base Theories
  1: [
    QUIZ_QUESTIONS[3],
    {
      index: 1,
      id: 'focus-l2-ammonia',
      topicAr: 'نظريات الحموض والقواعد',
      topicEn: 'Acid-Base Theories',
      promptAr: 'لماذا تُصنَّف الأمونيا (NH₃) قاعدةً عند تفاعلها مع الماء وفق نظرية برونستد–لوري؟',
      promptEn: 'Why is ammonia (NH₃) classified as a Brønsted–Lowry base in water?',
      optionsAr: [
        'لأنها تستقبل بروتونًا (H⁺) من الماء لتكوّن NH₄⁺',
        'لأنها تحتوي على مجموعة OH⁻ في صيغتها الأصلية',
        'لأنها تمنح إلكترونًا منفردًا وتكوّن غاز الهيدروجين',
      ],
      optionsEn: [
        'It accepts a proton (H⁺) from water to form NH₄⁺',
        'It contains OH⁻ inside its formula',
        'It releases hydrogen gas directly',
      ],
      correctIndex: 0,
      imageFile: 'images/quizzes/q4-bronsted-lowry.webp',
      hasGeneratedWebp: false,
      svgDiagram: 'bronsted',
      overlayBadges: [
        { ar: 'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻', en: 'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻' },
        { ar: 'نموذج برونستد–لوري', en: 'Brønsted–Lowry Model' },
      ],
      altAr: 'نموذج جزيئي يوضح انتقال البروتون H⁺ في تفاعل حمض وقاعدة برونستد ولوري.',
      altEn: 'Molecular model showing H⁺ proton transfer in a Brønsted–Lowry acid-base reaction.',
      hintAr: 'تتبّع تغيّر صيغة NH₃ إلى NH₄⁺؛ هل اكتسبت بروتونًا H⁺ أم فقدته؟',
      hintEn: 'Track how NH₃ changes to NH₄⁺: did it gain or lose H⁺?',
      explainAr: 'تكتسب NH₃ بروتونًا من الماء فتعمل كمستقبل للبروتون (قاعدة برونستد–لوري).',
      explainEn: 'NH₃ gains a proton from water, acting as a Brønsted–Lowry proton acceptor.',
      hintAudioClip: 'hint-ph',
    },
  ],
  // Lesson 2: pH Scale (3 targeted questions: pH reading, classification/water neutrality, ion concentration)
  2: [
    {
      ...QUIZ_QUESTIONS[0],
      reviewPageIndex: 0,
      reviewConceptAr: 'تصنيف المحاليل وفق قيمة pH',
      reviewConceptEn: 'Classifying solutions by pH',
    },
    {
      ...QUIZ_QUESTIONS[4],
      reviewPageIndex: 1,
      reviewConceptAr: 'العلاقة اللوغاريتمية وتوازن [H₃O⁺] و[OH⁻]',
      reviewConceptEn: 'Logarithmic pH & ion balance',
    },
    {
      index: 2,
      id: 'focus-l3-ion-concentration',
      topicAr: 'الرقم الهيدروجيني وتركيز الأيونات',
      topicEn: 'pH & Ion Concentration',
      promptAr: 'عند 25°م، إذا كان محلول HCl رقمه الهيدروجيني pH = 2.0، فما قيمة تركيز أيونات الهيدرونيوم [H₃O⁺] فيه؟',
      promptEn: 'At 25°C, if an HCl solution has pH = 2.0, what is its hydronium concentration [H₃O⁺]?',
      optionsAr: [
        '10⁻² مول/لتر (0.01 M)، وهي أكبر بـ 10 أضعاف من محلول pH = 3.0',
        '2.0 مول/لتر، وهي أقل من محلول pH = 3.0',
        '10⁻¹² مول/لتر، لأن الأيونات القاعدية هي السائدة',
      ],
      optionsEn: [
        '10⁻² mol/L (0.01 M), which is 10× higher than pH = 3.0',
        '2.0 mol/L, which is lower than pH = 3.0',
        '10⁻¹² mol/L, because hydroxide ions predominate',
      ],
      correctIndex: 0,
      imageFile: 'images/quizzes/q1-ph-meter.webp',
      hasGeneratedWebp: true,
      overlayBadges: [
        { ar: 'pH = −log₁₀[H₃O⁺]', en: 'pH = −log₁₀[H₃O⁺]' },
        { ar: 'المقارنة: pH = 2 مقابل 3', en: 'Compare: pH = 2 vs. 3' },
      ],
      altAr: 'مسبار رقمي داخل كأس محلول لحساب تركيز أيونات الهيدرونيوم من قيمة pH.',
      altEn: 'Digital pH probe inside a beaker used to calculate [H₃O⁺] ion concentration from pH.',
      hintAr: 'استخدم العلاقة العكسية [H₃O⁺] = 10⁻ᵖᴴ وتذكّر أن كل وحدة pH تعادل 10 أضعاف.',
      hintEn: 'Use [H₃O⁺] = 10⁻ᵖᴴ and remember each 1-unit pH drop means 10× higher [H₃O⁺].',
      explainAr: 'من العلاقة [H₃O⁺] = 10⁻ᵖᴴ نجد أن pH = 2 تعني 10⁻² = 0.01 M، وتزيد 10 أضعاف عن pH = 3 (10⁻³ M).',
      explainEn: 'Since [H₃O⁺] = 10⁻ᵖᴴ, pH = 2 equals 10⁻² M (0.01 M), ten times higher than pH = 3 (10⁻³ M).',
      hintAudioClip: 'hint-ph',
      reviewPageIndex: 2,
      reviewConceptAr: 'سلم الرقم الهيدروجيني والتدرّج العشري',
      reviewConceptEn: 'Decimal pH scale & ion concentration',
    },
  ],
  // Lesson 3: Strong vs. Weak Acids & Bases (strength vs concentration)
  3: [
    QUIZ_QUESTIONS[5],
    {
      index: 1,
      id: 'focus-l4-dilute-strong',
      topicAr: 'القوة والتركيز',
      topicEn: 'Strength vs. Concentration',
      promptAr: 'أي محلول يمتلك درجة تأيّن أعلى (تتأين جزيئاته بالكامل تقريبًا إلى أيونات)؟',
      promptEn: 'Which solution shows higher ionization (almost complete dissociation into ions)?',
      optionsAr: [
        'حمض الهيدروكلوريك HCl بتركيز 0.01 مول/لتر (حمض قوي مخفف)',
        'حمض الأسيتيك CH₃COOH بتركيز 1.0 مول/لتر (حمض ضعيف مركز)',
        'كلاهما لا يتأين مطلقًا في الماء',
      ],
      optionsEn: [
        '0.01 M hydrochloric acid HCl (dilute strong acid)',
        '1.0 M acetic acid CH₃COOH (concentrated weak acid)',
        'Neither ionizes in water',
      ],
      correctIndex: 0,
      imageFile: 'images/quizzes/q6-strong-acid-ionization.webp',
      hasGeneratedWebp: false,
      svgDiagram: 'strong-acid',
      overlayBadges: [
        { ar: 'القوة ≠ التركيز', en: 'Strength ≠ Concentration' },
        { ar: 'HCl → H₃O⁺ + Cl⁻', en: 'HCl → H₃O⁺ + Cl⁻' },
      ],
      altAr: 'رسم جزيئي يوضح تفكك حمض الهيدروكلوريك القوي إلى أيونات في الماء.',
      altEn: 'Molecular model showing strong HCl dissociated into ions in water.',
      hintAr: 'تذكّر: التخفيف لا يحوّل الحمض القوي إلى ضعيف، وزيادة التركيز لا تجعل الحمض الضعيف قويًا.',
      hintEn: 'Remember: dilution never changes strength, and high concentration does not make a weak acid strong.',
      explainAr: 'HCl حمض قوي يتأين بدرجة كبيرة حتى لو كان مخففًا، بينما CH₃COOH حمض ضعيف يتأين جزئيًا مهما ارتفع تركيزه.',
      explainEn: 'HCl ionizes extensively even when dilute, while acetic acid stays partially ionized even when concentrated.',
      hintAudioClip: 'hint-ph',
    },
  ],
  // Lesson 4: Chemical Indicators
  4: [
    QUIZ_QUESTIONS[2],
    {
      index: 1,
      id: 'focus-l5-litmus-acid',
      topicAr: 'الكواشف الكيميائية',
      topicEn: 'Chemical Indicators',
      promptAr: 'غُمِست ورقة تباع الشمس الزرقاء في كأس عصير الليمون؛ ما اللون الذي ستتحول إليه؟',
      promptEn: 'Blue litmus paper is dipped into lemon juice; what color will it turn?',
      optionsAr: ['أحمر', 'أزرق غامق', 'عديم اللون'],
      optionsEn: ['Red', 'Dark blue', 'Colorless'],
      correctIndex: 0,
      imageFile: 'images/quizzes/q1-ph-meter.webp',
      hasGeneratedWebp: true,
      overlayBadges: [
        { ar: 'العينة: وسط حمضي', en: 'Sample: Acidic medium' },
        { ar: 'الكاشف: تباع الشمس', en: 'Indicator: Litmus' },
      ],
      altAr: 'كأس يحتوي على محلول حمضي لاختبار تغيّر لون كاشف تباع الشمس.',
      altEn: 'Beaker holding an acidic solution for testing litmus indicator color change.',
      hintAr: 'ورق تباع الشمس يحمرّ في الوسط الحمضي ويزرقّ في القاعدي.',
      hintEn: 'Litmus turns red in acidic solutions and blue in basic solutions.',
      explainAr: 'في الأوساط الحمضية (مثل عصير الليمون) يتحوّل لون تباع الشمس إلى الأحمر.',
      explainEn: 'In acidic media such as lemon juice, litmus paper turns red.',
      hintAudioClip: 'hint-ph',
    },
  ],
  // Lesson 5: Neutralization Reactions (3 targeted questions including equal volumes & different concentrations)
  5: [
    {
      ...QUIZ_QUESTIONS[1],
      reviewPageIndex: 1,
      reviewConceptAr: 'معادلة التعادل ونواتج التفاعل',
      reviewConceptEn: 'Neutralization equation & products',
    },
    {
      index: 1,
      id: 'focus-l6-excess-acid',
      topicAr: 'تفاعلات التعادل والفائض',
      topicEn: 'Neutralization & Excess Moles',
      promptAr: 'عند خلط 30 مل من HCl (0.1 M) مع 20 مل من NaOH (0.1 M) عند 25°م، كيف يصبح الوسط الناتج؟',
      promptEn: 'When 30 mL of 0.1 M HCl is mixed with 20 mL of 0.1 M NaOH at 25°C, what is the resulting solution?',
      optionsAr: [
        'حمضي (pH < 7) لبقاء فائض من مولات الحمض',
        'متعادل تمامًا (pH = 7)',
        'قاعدي (pH > 7) لبقاء فائض من القاعدة',
      ],
      optionsEn: [
        'Acidic (pH < 7) due to excess acid moles',
        'Strictly neutral (pH = 7)',
        'Basic (pH > 7) due to excess base',
      ],
      correctIndex: 0,
      imageFile: 'images/quizzes/q2-neutralization.webp',
      hasGeneratedWebp: true,
      overlayBadges: [
        { ar: '30 مل HCl + 20 مل NaOH', en: '30 mL HCl + 20 mL NaOH' },
        { ar: 'التركيز متساوٍ (0.1 M)', en: 'Equal concentration (0.1 M)' },
      ],
      altAr: 'دورقان يسكبان حمضًا وقاعدة في كأس التعادل.',
      altEn: 'Two flasks pouring acid and base into the neutralization beaker.',
      hintAr: 'احسب مولات الحمض مقابل مولات القاعدة: أيهما أكبر؟',
      hintEn: 'Compare acid moles vs. base moles: which reactant is in excess?',
      explainAr: 'مولات HCl (0.003 مول) أكبر من مولات NaOH (0.002 مول)، فيتبقى 0.001 مول حمض فائض ويكون المحلول حمضيًا.',
      explainEn: 'HCl moles (0.003 mol) exceed NaOH moles (0.002 mol), leaving excess acid so pH < 7.',
      hintAudioClip: 'hint-ph',
      reviewPageIndex: 3,
      reviewConceptAr: 'مثال حساب المولات المتبقية',
      reviewConceptEn: 'Calculating excess moles',
    },
    {
      index: 2,
      id: 'focus-l6-equal-vol-diff-conc',
      topicAr: 'أثر التركيز عند تساوي الحجوم',
      topicEn: 'Equal Volumes, Different Concentrations',
      promptAr: 'إذا خلطنا حجمين متساويين: 25 مل من HCl (0.20 M) مع 25 مل من NaOH (0.10 M)، ما طبيعة المحلول الناتج؟',
      promptEn: 'If we mix equal volumes: 25 mL of 0.20 M HCl with 25 mL of 0.10 M NaOH, what is the resulting mixture?',
      optionsAr: [
        'حمضي، لأن n(H⁺) = 0.0050 مول أكبر من n(OH⁻) = 0.0025 مول',
        'متعادل دائمًا (pH = 7.0) لمجرد تساوي الحجمين (25 مل و25 مل)',
        'قاعدي، لأن NaOH قاعدة أقوى من HCl',
      ],
      optionsEn: [
        'Acidic, because n(H⁺) = 0.0050 mol exceeds n(OH⁻) = 0.0025 mol',
        'Always neutral (pH = 7.0) solely because volumes are equal (25 mL each)',
        'Basic, because NaOH is stronger than HCl',
      ],
      correctIndex: 0,
      imageFile: 'images/quizzes/q2-neutralization.webp',
      hasGeneratedWebp: true,
      overlayBadges: [
        { ar: '25 مل HCl (0.20 M) + 25 مل NaOH (0.10 M)', en: '25 mL HCl (0.20 M) + 25 mL NaOH (0.10 M)' },
        { ar: 'n = C × V', en: 'n = C × V' },
      ],
      altAr: 'كأسا تعادل بحجمين متساويين وتراكيز مختلفة من الحمض والقاعدة.',
      altEn: 'Neutralization flasks mixing equal volumes of different acid and base molarities.',
      hintAr: 'تساوي الحجمين لا يكفي للتعادل! اضرب التركيز في الحجم باللتر (n = C × V) لكل منهما.',
      hintEn: 'Equal volumes alone do not neutralize! Multiply concentration by volume (n = C × V) for each.',
      explainAr: 'التعادل يعتمد على عدد المولات (n = C × V). هنا مولات الحمض ضعف مولات القاعدة فيتبقى فائض حمضي (pH ≈ 1.30).',
      explainEn: 'Neutralization depends on moles (n = C × V). Acid has twice the moles of base, leaving excess H⁺ (pH ≈ 1.30).',
      hintAudioClip: 'hint-ph',
      reviewPageIndex: 1,
      reviewConceptAr: 'شرط تساوي المولات وليس الحجوم',
      reviewConceptEn: 'Why moles (not just volumes) determine neutrality',
    },
  ],
  // Lesson 6: Acid-Base Titration (3 targeted questions: curve reading, CaVa=CbVb calculation, equivalence vs endpoint)
  6: [
    {
      index: 0,
      id: 'focus-l7-curve-reading',
      topicAr: 'قراءة منحنى المعايرة',
      topicEn: 'Reading a Titration Curve',
      promptAr: 'عند قراءة منحنى معايرة حمض قوي HCl بقاعدة قوية NaOH، كيف نحدّد موقع نقطة التكافؤ من الرسم البياني؟',
      promptEn: 'When reading a strong HCl + strong NaOH titration curve, how do you locate the equivalence point on the graph?',
      optionsAr: [
        'عند منتصف القفزة العمودية الحادة للرقم الهيدروجيني (حيث pH = 7.0 عند 25°م)',
        'عند بداية المنحنى قبل إضافة أي قطرة من القاعدة (V = 0 مل)',
        'عند الجزء الأفقي العلوي بعد امتلاء السحاحة بالكامل',
      ],
      optionsEn: [
        'At the midpoint of the steep vertical pH jump (at pH = 7.0 at 25°C)',
        'At the very start before any base is added (V = 0 mL)',
        'Along the top flat plateau long after equivalence',
      ],
      correctIndex: 0,
      imageFile: 'images/quizzes/q7-titration-burette.webp',
      hasGeneratedWebp: true,
      overlayBadges: [
        { ar: 'منحنى M-S المميّز', en: 'Steep S-curve jump' },
        { ar: 'تغيّر مفاجئ في pH', en: 'Sharp pH inflection' },
      ],
      altAr: 'سحاحة معايرة فوق دورق مخروطي لقراءة منحنى المعايرة.',
      altEn: 'Titration burette over flask for reading a titration curve.',
      hintAr: 'لاحظ الجزء الذي يتغير فيه الرقم الهيدروجيني قفزةً سريعة من ~3 إلى ~11 مقابل قطرات قليلة.',
      hintEn: 'Look for the narrow volume region where pH shoots sharply upward from ~3 to ~11.',
      explainAr: 'تمثل القفزة العمودية الحادة تحوّل المحلول من فائض حمضي إلى فائض قاعدي، وتقع نقطة التكافؤ في منتصفها تمامًا.',
      explainEn: 'The steep vertical jump marks the switch from excess acid to excess base; equivalence sits right at its midpoint.',
      hintAudioClip: 'hint-titrate',
      reviewPageIndex: 2,
      reviewConceptAr: 'قراءة منحنى المعايرة والقفزة الحادة',
      reviewConceptEn: 'Reading the titration curve steep jump',
    },
    {
      index: 1,
      id: 'focus-l7-equivalence-calc',
      topicAr: 'حساب حجم التكافؤ',
      topicEn: 'Calculating Equivalence Volume',
      promptAr: 'في معايرة 25 مل من HCl تركيزه 0.10 M بقاعدة NaOH تركيزها 0.10 M، ما حجم NaOH اللازم للوصول إلى نقطة التكافؤ؟',
      promptEn: 'In titrating 25 mL of 0.10 M HCl with 0.10 M NaOH, what NaOH volume reaches equivalence?',
      optionsAr: ['25 مل عند pH = 7.0', '12.5 مل عند pH = 3.0', '50 مل عند pH = 12.0'],
      optionsEn: ['25 mL at pH = 7.0', '12.5 mL at pH = 3.0', '50 mL at pH = 12.0'],
      correctIndex: 0,
      imageFile: 'images/quizzes/q7-titration-burette.webp',
      hasGeneratedWebp: true,
      overlayBadges: [
        { ar: 'Vₐ = 25 مل · Cₐ = 0.10 M', en: 'Vₐ = 25 mL · Cₐ = 0.10 M' },
        { ar: 'Cᵦ = 0.10 M · نسبة 1:1', en: 'Cᵦ = 0.10 M · 1:1 ratio' },
      ],
      altAr: 'سحاحة معايرة فوق دورق مخروطي.',
      altEn: 'Titration burette mounted above a conical flask.',
      hintAr: 'طبّق العلاقة CₐVₐ = CᵦVᵦ مع تساوي التركيزين عند 25°م.',
      hintEn: 'Apply CₐVₐ = CᵦVᵦ with equal concentrations at 25°C.',
      explainAr: 'عند تساوي التركيزين ونسبة التفاعل 1:1 يتساوى الحجمان (25 مل)، وتقع نقطة التكافؤ للحمض القوي والقاعدة القوية عند pH = 7.0.',
      explainEn: 'With equal concentrations in a 1:1 reaction, equivalence occurs at 25 mL and pH = 7.0.',
      hintAudioClip: 'hint-titrate',
      reviewPageIndex: 3,
      reviewConceptAr: 'تطبيق قانون المعايرة CₐVₐ = CᵦVᵦ',
      reviewConceptEn: 'Applying CₐVₐ = CᵦVᵦ',
    },
    {
      index: 2,
      id: 'focus-l7-equiv-vs-endpoint',
      topicAr: 'نقطة التكافؤ مقابل نقطة النهاية',
      topicEn: 'Equivalence Point vs. Endpoint',
      promptAr: 'ما الفرق العلمي الدقيق بين نقطة التكافؤ ونقطة النهاية في عملية المعايرة؟',
      promptEn: 'What is the accurate scientific distinction between the equivalence point and the endpoint in titration?',
      optionsAr: [
        'نقطة التكافؤ لحظة تساوي المولات المتفاعلة نظريًا، بينما نقطة النهاية لحظة تغيّر لون الكاشف عمليًا',
        'نقطة التكافؤ هي لحظة تغيّر لون الكاشف، بينما نقطة النهاية هي توقّف السحاحة عند 50 مل',
        'المصطلحان متطابقان تمامًا ولا يحدث بينهما أي فرق',
      ],
      optionsEn: [
        'Equivalence is stoichiometric mole equality; endpoint is the observed indicator color change',
        'Equivalence is the indicator color change; endpoint is emptying the 50 mL burette',
        'Both terms are identical with zero practical difference',
      ],
      correctIndex: 0,
      imageFile: 'images/quizzes/q3-phenolphthalein.webp',
      hasGeneratedWebp: true,
      overlayBadges: [
        { ar: 'التكافؤ: n(H⁺) = n(OH⁻)', en: 'Equivalence: n(H⁺) = n(OH⁻)' },
        { ar: 'النهاية: تغيّر لون الكاشف', en: 'Endpoint: Indicator color shift' },
      ],
      altAr: 'قطّارة كاشف فوق دورق المعايرة لتوضيح الفرق بين نقطة التكافؤ ونقطة النهاية.',
      altEn: 'Indicator dropper above a flask illustrating equivalence point vs. endpoint.',
      hintAr: 'تذكّر: نقطة التكافؤ ترتبط بحسابات المعادلة الموزونة، بينما نقطة النهاية يراها المجرب بعينه عبر الكاشف.',
      hintEn: 'Equivalence comes from stoichiometry (balanced equation), while endpoint is what you visually observe from the indicator.',
      explainAr: 'نقطة التكافؤ تحددها النسبة المولية في المعادلة الموزونة، أما نقطة النهاية فهي اللحظة العملية التي يتبدّل فيها لون الكاشف، ولذلك نختار كاشفًا يتغير لونه ضمن القفزة الحادة.',
      explainEn: 'Equivalence is determined by balanced mole stoichiometry; endpoint is the experimental indicator color change chosen to sit inside the steep curve jump.',
      hintAudioClip: 'hint-titrate',
      reviewPageIndex: 1,
      reviewConceptAr: 'مقارنة نقطة التكافؤ ونقطة النهاية',
      reviewConceptEn: 'Equivalence Point vs. Endpoint',
    },
  ],
  // Lesson 7: Everyday Applications (UAE environment)
  7: [
    {
      index: 0,
      id: 'focus-l8-uae-water',
      topicAr: 'تطبيقات الرقم الهيدروجيني في الإمارات',
      topicEn: 'UAE Environmental pH Applications',
      promptAr: 'سجّل فني مختبر في محطة تحلية مياه قراءة pH = 7.4 لمياه الشرب، وقراءة pH = 4.4 لعينة مطر في منطقة صناعية. ما التفسير الصحيح؟',
      promptEn: 'A lab technician measures pH = 7.4 for desalinated drinking water and pH = 4.4 for rainfall near an industrial site. What is the correct interpretation?',
      optionsAr: [
        'مياه الشرب ضمن المدى الآمن (6.5–8.5)، بينما عينة المطر تمثّل مطرًا حمضيًا',
        'مياه الشرب شديدة الحموضة، والمطر متعادل تمامًا',
        'كلا العينتين قاعديتان وتناسبان الزراعة مباشرة',
      ],
      optionsEn: [
        'Drinking water is within the safe 6.5–8.5 range, whereas the rain sample is acid rain',
        'Drinking water is strongly acidic and rain is neutral',
        'Both samples are strongly basic',
      ],
      correctIndex: 0,
      imageFile: 'images/quizzes/q5-pure-water.webp',
      hasGeneratedWebp: true,
      overlayBadges: [
        { ar: 'مياه الشرب: pH = 7.4', en: 'Drinking water: pH = 7.4' },
        { ar: 'عينة المطر: pH = 4.4', en: 'Rain sample: pH = 4.4' },
      ],
      altAr: 'كأس عينة مياه نقية بجانب مقياس حرارة للرصد البيئي.',
      altEn: 'Beaker of water sample next to thermometer for environmental pH monitoring.',
      hintAr: 'قارن القيمتين بمجال مياه الشرب الآمن (6.5–8.5) وبحد المطر الحمضي (أقل من 5.0).',
      hintEn: 'Compare against the safe drinking range (6.5–8.5) and acid rain threshold (< 5.0).',
      explainAr: 'قراءة 7.4 تقع ضمن المجال المعياري لمياه الشرب، بينما انخفاض pH المطر إلى 4.4 (دون 5.0) يشير إلى مطر حمضي يؤثر في التربة والمنشآت.',
      explainEn: 'pH 7.4 meets safe drinking standards, while rainwater at pH 4.4 (< 5.0) indicates acid rain.',
      hintAudioClip: 'hint-ph',
    },
    QUIZ_QUESTIONS[7],
  ],
};

