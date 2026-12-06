export type SolutionClass = 'حمضي' | 'متعادل' | 'قاعدي';
export type IndicatorKind = 'litmus' | 'phenolphthalein' | 'universal';

export interface GameMeta {
  index: number;
  id: string;
  title: string;
  subtitle: string;
  metaText: string;
  imageFile: string;
  imageAlt: string;
  stepsCount: number;
}

export const GAMES_META: GameMeta[] = [
  {
    index: 0,
    id: 'ph-challenge',
    title: 'تحدي الرقم الهيدروجيني',
    subtitle: 'حرّك مسبار القياس على المقياس الملون وحدّد قيمة pH لكل مادة.',
    metaText: '5 جولات · 50 نقطة',
    imageFile: 'images/games/ph-challenge.webp',
    imageAlt: 'طالبة بزي المختبر تشير إلى مقياس الرقم الهيدروجيني الملون من 0 إلى 14 بجانب جهاز القياس',
    stepsCount: 5,
  },
  {
    index: 1,
    id: 'solution-sorting',
    title: 'تصنيف المحاليل',
    subtitle: 'اسحب بطاقات المواد أو انقر السلة المناسبة لتصنيفها إلى حمضي أو متعادل أو قاعدي.',
    metaText: '6 بطاقات · 60 نقطة',
    imageFile: 'images/games/solution-sorting.webp',
    imageAlt: 'طالب بزي المختبر يصنّف بطاقات الليمون والصابون والخل والماء في ثلاث سلال ملونة',
    stepsCount: 6,
  },
  {
    index: 2,
    id: 'concept-matching',
    title: 'مطابقة المفاهيم',
    subtitle: 'اختر بطاقة المصطلح وبطاقة التفسير المطابقة لها لتكوين أزواج علمية صحيحة.',
    metaText: '5 أزواج · 50 نقطة',
    imageFile: 'images/games/concept-matching.webp',
    imageAlt: 'طالبة بزي المختبر تطابق بطاقتي مفهوم وتفاعل كيميائي على طاولة المختبر',
    stepsCount: 5,
  },
  {
    index: 3,
    id: 'neutralization-equations',
    title: 'معادلات التعادل',
    subtitle: 'ركّب معادلة التعادل من القطع الكيميائية وشاهد تكوّن الملح والماء.',
    metaText: '4 معادلات · 40 نقطة',
    imageFile: 'images/games/neutralization-equations.webp',
    imageAlt: 'طالبان بزي المختبر يمزجان حمضًا وقاعدة في دورق لتكوين بلورات الملح وقطرات الماء',
    stepsCount: 4,
  },
  {
    index: 4,
    id: 'escape-room',
    title: 'غرفة الهروب',
    subtitle: 'فكّ الأقفال الأربعة لفتح باب المختبر باستخدام أدلة الرقم الهيدروجيني والمعايرة.',
    metaText: '4 أقفال · 40 نقطة',
    imageFile: 'images/games/escape-room.webp',
    imageAlt: 'طالب بزي المختبر يحمل عدسة مكبرة ومفتاحًا أمام باب مختبر مغلق بأقفال',
    stepsCount: 4,
  },
  {
    index: 5,
    id: 'lab-indicators',
    title: 'تحدي المختبر',
    subtitle: 'أضف قطرة الكاشف بالقطّارة إلى المحلول المجهول، ولاحظ تغيّر اللون ثم استنتج طبيعته.',
    metaText: '5 عينات · 50 نقطة',
    imageFile: 'images/games/lab-indicators.webp',
    imageAlt: 'طالبة بزي المختبر تضيف قطرة كاشف بالقطّارة داخل كأس زجاجي بجانب أوراق تباع الشمس',
    stepsCount: 5,
  },
];

export function getGameImageUrl(imageFile: string): string {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${imageFile.replace(/^\/+/, '')}`;
}

// 1. pH Challenge
export interface PhRound {
  id: string;
  sample: string;
  formula: string;
  clue: string;
  targetPh: number;
  tolerance: number;
  hint: string;
  explain: string;
}

export const PH_ROUNDS: PhRound[] = [
  {
    id: 'lemon',
    sample: 'عصير الليمون الطبيعي',
    formula: 'حمض الستريك',
    clue: 'طعم حامضي واضح ويحمر ورق تباع الشمس.',
    targetPh: 2,
    tolerance: 1,
    hint: 'عصير الليمون حمض متوسط القوة؛ اختر قيمة أقل بكثير من 7 (قريبة من 2).',
    explain: 'عصير الليمون محلول حمضي، ورقمه الهيدروجيني يقارب 2.',
  },
  {
    id: 'water',
    sample: 'ماء نقي مقطّر عند 25°م',
    formula: 'H₂O',
    clue: 'تتساوى فيه تراكيز أيونات الهيدرونيوم [H₃O⁺] والهيدروكسيد [OH⁻].',
    targetPh: 7,
    tolerance: 0,
    hint: 'عند التعادل التام في الماء النقي عند 25°م، أين يقع الرقم الهيدروجيني في المنتصف؟',
    explain: 'الماء النقي متعادل تمامًا عند 25°م وقيمته 7.',
  },
  {
    id: 'ammonia',
    sample: 'محلول الأمونيا المنزلي المخفف',
    formula: 'NH₃(aq)',
    clue: 'قاعدة ضعيفة تستقبل بروتونًا من الماء وتزرق ورق تباع الشمس.',
    targetPh: 11,
    tolerance: 1,
    hint: 'الأمونيا قاعدة؛ انتقل إلى يمين السبعة في المنطقة القاعدية (حوالى 10–12).',
    explain: 'محلول الأمونيا قاعدي، ويزيد فيه تركيز OH⁻ ليصل pH إلى نحو 11.',
  },
  {
    id: 'hcl-001',
    sample: 'حمض الهيدروكلوريك المخفف (0.01 مول/لتر)',
    formula: 'HCl',
    clue: 'حمض قوي متأين كليًا؛ احسب −log₁₀(0.01).',
    targetPh: 2,
    tolerance: 0,
    hint: '0.01 يساوي 10⁻²، وسالب لوغاريتم 10⁻² يساوي 2.',
    explain: 'بما أن HCl حمض قوي بتركيز 10⁻² مول/لتر، فإن pH = 2.',
  },
  {
    id: 'naoh-001',
    sample: 'هيدروكسيد الصوديوم (0.01 مول/لتر)',
    formula: 'NaOH',
    clue: 'قاعدة قوية؛ [OH⁻] = 0.01 مول/لتر، وتذكّر أن pH + pOH = 14.',
    targetPh: 12,
    tolerance: 0,
    hint: 'pOH = 2 لأن [OH⁻] = 10⁻²، إذن pH = 14 − 2.',
    explain: 'عند pOH = 2 يكون الرقم الهيدروجيني pH = 12 في المنطقة القاعدية القوية.',
  },
];

// 2. Solution Sorting
export interface SortCardItem {
  id: string;
  name: string;
  formula: string;
  visualEmoji: string;
  category: SolutionClass;
  hint: string;
  reason: string;
}

export const SORT_CARDS: SortCardItem[] = [
  {
    id: 'lemon-sort',
    name: 'عصير الليمون',
    formula: 'حمض الستريك',
    visualEmoji: '🍋',
    category: 'حمضي',
    hint: 'الحمضيات غنية بالأحماض العضوية وقيمتها أقل من 7.',
    reason: 'يحتوي على حمض الستريك الذي يزيد أيونات الهيدرونيوم في الماء.',
  },
  {
    id: 'soap-sort',
    name: 'محلول الصابون',
    formula: 'وسط قاعدي',
    visualEmoji: '🧼',
    category: 'قاعدي',
    hint: 'ملمس الصابون الزلق وخصائصه التنظيفية من علامات القواعد.',
    reason: 'محلول الصابون قاعدي (pH > 7) ويزرق ورق تباع الشمس.',
  },
  {
    id: 'water-sort',
    name: 'ماء نقي مقطّر',
    formula: 'H₂O',
    visualEmoji: '💧',
    category: 'متعادل',
    hint: 'في الماء المقطّر النقي تتساوى أيونات H₃O⁺ و OH⁻.',
    reason: 'الماء النقي متعادل تمامًا عند 25°م (pH = 7).',
  },
  {
    id: 'hcl-sort',
    name: 'حمض الهيدروكلوريك',
    formula: 'HCl',
    visualEmoji: '⚗️',
    category: 'حمضي',
    hint: 'HCl يمنح بروتونات H⁺ بكفاءة عالية في الماء.',
    reason: 'حمض قوي يتأين كليًا منتجًا أيونات الهيدرونيوم H₃O⁺.',
  },
  {
    id: 'baking-soda-sort',
    name: 'محلول بيكربونات الصوديوم',
    formula: 'NaHCO₃',
    visualEmoji: '🧂',
    category: 'قاعدي',
    hint: 'تُستخدم بيكربونات الصوديوم لمعادلة الحموض لأنها تميل للقاعدية.',
    reason: 'محلولها المائي قاعدي ضعيف ورقمه الهيدروجيني أعلى من 7.',
  },
  {
    id: 'vinegar-sort',
    name: 'الخل المنزلي',
    formula: 'CH₃COOH',
    visualEmoji: '🍶',
    category: 'حمضي',
    hint: 'الخل يحتوي على حمض الأسيتيك المخفف.',
    reason: 'حمض الأسيتيك يمنح بروتونات جزئيًا فيكون الوسط حمضيًا (pH ≈ 3).',
  },
];

// 3. Concept Matching
export interface MatchPair {
  id: string;
  term: string;
  definition: string;
  hint: string;
}

export const MATCH_PAIRS: MatchPair[] = [
  {
    id: 'arrhenius-acid',
    term: 'حمض أرهينيوس',
    definition: 'يزيد تركيز أيونات الهيدرونيوم H₃O⁺ في الماء',
    hint: 'ركّز على ما يزيده الحمض في المحلول المائي عند أرهينيوس.',
  },
  {
    id: 'bronsted-base',
    term: 'قاعدة برونستد–لوري',
    definition: 'مادة مستقبِلة للبروتون H⁺ أثناء التفاعل',
    hint: 'الحمض عند برونستد–لوري يمنح البروتون، فماذا تفعل القاعدة؟',
  },
  {
    id: 'neutral-ph',
    term: 'محلول متعادل (pH = 7)',
    definition: 'يتساوى فيه تركيز [H₃O⁺] مع تركيز [OH⁻] عند 25°م',
    hint: 'التعادل يعني تساوي الأيونين الموجب والهيدروكسيد عند 25°م.',
  },
  {
    id: 'phenolphthalein',
    term: 'كاشف الفينولفثالين',
    definition: 'عديم اللون في الحمض ويتحوّل إلى الوردي في القاعدة',
    hint: 'ابحث عن الكاشف المعروف باللون الوردي في الوسط القاعدي.',
  },
  {
    id: 'neutralization',
    term: 'تفاعل التعادل',
    definition: 'تفاعل حمض مع قاعدة لإنتاج ملح وماء',
    hint: 'ماذا ينتج عند اتحاد HCl مع NaOH؟',
  },
];

export const MATCH_PAIRS_THEORIES: MatchPair[] = [
  {
    id: 'theory-arrhenius-acid',
    term: 'أرهينيوس (HCl في الماء)',
    definition: 'يزيد تركيز أيونات الهيدروجين H⁺ أو الهيدرونيوم في الماء',
    hint: 'نموذج أرهينيوس يشترط محلولًا مائيًا وتفككًا إلى H⁺ أو OH⁻.',
  },
  {
    id: 'theory-arrhenius-base',
    term: 'أرهينيوس (NaOH في الماء)',
    definition: 'يزيد تركيز أيونات الهيدروكسيد OH⁻ عند ذوبانه في الماء',
    hint: 'NaOH يحتوي على OH⁻ ويطلقها مباشرة في المحلول المائي.',
  },
  {
    id: 'theory-bronsted-acid',
    term: 'حمض برونستد–لوري (HCl + H₂O)',
    definition: 'مادة تمنح بروتونًا H⁺ أثناء التفاعل الكيميائي',
    hint: 'في التفاعل مع الماء، يمنح HCl بروتونًا H⁺ لجزيء الماء.',
  },
  {
    id: 'theory-bronsted-base',
    term: 'قاعدة برونستد–لوري (الأمونيا NH₃)',
    definition: 'مادة تستقبل بروتونًا H⁺ لتكوّن أيون الأمونيوم NH₄⁺',
    hint: 'تفسّر هذه النظرية سلوك الأمونيا القاعدي رغم غياب OH⁻ في صيغتها.',
  },
  {
    id: 'theory-lewis-pair',
    term: 'حمض وقاعدة لويس (BF₃ + NH₃)',
    definition: 'الحمض مستقبل لزوج إلكتروني والقاعدة مانحة لزوج إلكتروني',
    hint: 'نموذج لويس يشمل تفاعلات لا تتضمن انتقال بروتون H⁺.',
  },
];

// 4. Neutralization Equations Builder
export interface EquationRound {
  id: string;
  prompt: string;
  target: [string, string, string, string]; // [acid, base, salt, water]
  tiles: string[];
  hint: string;
  summary: string;
}

export const EQUATION_ROUNDS: EquationRound[] = [
  {
    id: 'eq-hcl-naoh',
    prompt: 'كوّن معادلة تعادل حمض الهيدروكلوريك مع هيدروكسيد الصوديوم:',
    target: ['HCl', 'NaOH', 'NaCl', 'H₂O'],
    tiles: ['HCl', 'NaOH', 'NaCl', 'H₂O', 'KOH', 'KCl'],
    hint: 'الحمض هو HCl والقاعدة هي NaOH؛ يتّحد Na⁺ مع Cl⁻ لتكوين ملح الطعام NaCl وماء.',
    summary: 'HCl + NaOH → NaCl + H₂O (كلوريد الصوديوم والماء)',
  },
  {
    id: 'eq-hno3-koh',
    prompt: 'كوّن معادلة تعادل حمض النيتريك مع هيدروكسيد البوتاسيوم:',
    target: ['HNO₃', 'KOH', 'KNO₃', 'H₂O'],
    tiles: ['HNO₃', 'KOH', 'KNO₃', 'H₂O', 'NaNO₃', 'NaOH'],
    hint: 'اختر HNO₃ مع KOH؛ يتكوّن الملح من K⁺ مع NO₃⁻ وهو نترات البوتاسيوم KNO₃.',
    summary: 'HNO₃ + KOH → KNO₃ + H₂O (نترات البوتاسيوم والماء)',
  },
  {
    id: 'eq-hcl-koh',
    prompt: 'كوّن معادلة تعادل حمض الهيدروكلوريك مع هيدروكسيد البوتاسيوم:',
    target: ['HCl', 'KOH', 'KCl', 'H₂O'],
    tiles: ['HCl', 'KOH', 'KCl', 'H₂O', 'NaCl', 'HNO₃'],
    hint: 'الأيون الموجب من KOH هو K⁺ والأيون السالب من HCl هو Cl⁻، فينتج KCl.',
    summary: 'HCl + KOH → KCl + H₂O (كلوريد البوتاسيوم والماء)',
  },
  {
    id: 'eq-hno3-naoh',
    prompt: 'كوّن معادلة تعادل حمض النيتريك مع هيدروكسيد الصوديوم:',
    target: ['HNO₃', 'NaOH', 'NaNO₃', 'H₂O'],
    tiles: ['HNO₃', 'NaOH', 'NaNO₃', 'H₂O', 'KNO₃', 'HCl'],
    hint: 'يتّحد Na⁺ من القاعدة مع NO₃⁻ من الحمض لتكوين نترات الصوديوم NaNO₃.',
    summary: 'HNO₃ + NaOH → NaNO₃ + H₂O (نترات الصوديوم والماء)',
  },
];

// 5. Chemistry Escape Room (4 sequential locks)
export interface EscapeLock {
  id: string;
  lockTitle: string;
  clue: string;
  options: string[];
  correctIndex: number;
  hint: string;
  hintClip: 'hint-ph' | 'hint-titrate';
  unlockedNote: string;
}

export const ESCAPE_LOCKS: EscapeLock[] = [
  {
    id: 'lock-1',
    lockTitle: 'القفل الأول: لغز المسبار الرقمي',
    clue: 'قاس الطالب محلولًا مجهولًا فظهر على شاشة المسبار الرقم pH = 1.4. ما نوع المحلول؟',
    options: ['محلول حمضي قوي', 'ماء نقي متعادل', 'محلول قاعدي قوي'],
    correctIndex: 0,
    hint: 'قارن 1.4 بالعدد 7؛ القيم القريبة من 0–2 تدل على حموضة عالية.',
    hintClip: 'hint-ph',
    unlockedNote: 'فُتح القفل الأول! القراءة 1.4 تعني تركيزًا مرتفعًا لأيونات H₃O⁺.',
  },
  {
    id: 'lock-2',
    lockTitle: 'القفل الثاني: شفرة الكاشف الوردي',
    clue: 'أُضيفت قطرتان من الفينولفثالين إلى قارورة المختبر فتحوّل لونها فورًا إلى الوردي الزاهي. ما طبيعتها؟',
    options: ['حمض مخفف', 'قاعدة (pH أكبر من 8.2)', 'محلول متعادل'],
    correctIndex: 1,
    hint: 'تذكّر مجال تحول الفينولفثالين: عديم اللون في الحمض والمتعادل، ووردي في القاعدة.',
    hintClip: 'hint-ph',
    unlockedNote: 'فُتح القفل الثاني! الفينولفثالين وردي فقط في الوسط القاعدي.',
  },
  {
    id: 'lock-3',
    lockTitle: 'القفل الثالث: حساب نقطة التكافؤ',
    clue: 'لمعايرة 25 مل من HCl بتركيز 0.1 مول/لتر باستخدام NaOH بتركيز 0.1 مول/لتر، كم مل من القاعدة يلزم للوصول للتكافؤ؟',
    options: ['12.5 مل', '25 مل', '50 مل'],
    correctIndex: 1,
    hint: 'بما أن التركيزين متساويان (0.1 = 0.1) والنسبة 1:1، فإن حجم القاعدة يساوي حجم الحمض.',
    hintClip: 'hint-titrate',
    unlockedNote: 'فُتح القفل الثالث! تساوت مولات الحمض والقاعدة عند 25 مل.',
  },
  {
    id: 'lock-4',
    lockTitle: 'القفل الرابع: مفتاح الخروج الأخير',
    clue: 'عند نقطة التكافؤ لتفاعل HCl مع NaOH عند 25°م، ما قيمة pH التي تفتح باب المختبر؟',
    options: ['7.0 (متعادل تمامًا)', '3.0 (حمضي)', '11.0 (قاعدي)'],
    correctIndex: 0,
    hint: 'عند تساوي مولات حمض قوي وقاعدة قوية عند 25°م يتكوّن ملح متعادل وماء.',
    hintClip: 'hint-titrate',
    unlockedNote: 'انفتح باب المختبر بالكامل! أنجزت جميع الألغاز بنجاح.',
  },
];

// 6. Lab Indicators & Dropper Challenge
export interface IndicatorRound {
  id: string;
  sampleLabel: string;
  ph: number;
  recommendedIndicator: IndicatorKind;
  expectedClass: SolutionClass;
  hint: string;
  explain: string;
}

export const INDICATOR_ROUNDS: IndicatorRound[] = [
  {
    id: 'ind-acid',
    sampleLabel: 'عينة مجهولة (A)',
    ph: 1.8,
    recommendedIndicator: 'litmus',
    expectedClass: 'حمضي',
    hint: 'لاحظ لون الكاشف بعد إضافة القطرة: الأحمر في تباع الشمس أو في الكاشف العام يعني وسطًا حمضيًا.',
    explain: 'العينة A حمضية (pH = 1.8)؛ تحمّر تباع الشمس وتبقى عديمة اللون في الفينولفثالين.',
  },
  {
    id: 'ind-base',
    sampleLabel: 'عينة مجهولة (B)',
    ph: 11.5,
    recommendedIndicator: 'phenolphthalein',
    expectedClass: 'قاعدي',
    hint: 'هل تحوّل الفينولفثالين إلى الوردي أم ازرقّ تباع الشمس؟ هذه علامة القاعدة.',
    explain: 'العينة B قاعدية (pH = 11.5)؛ يتحول الفينولفثالين فيها إلى اللون الوردي ويزرقّ تباع الشمس.',
  },
  {
    id: 'ind-neutral',
    sampleLabel: 'عينة مجهولة (C)',
    ph: 7.0,
    recommendedIndicator: 'universal',
    expectedClass: 'متعادل',
    hint: 'جرّب الكاشف العام! اللون الأخضر مع بقاء الفينولفثالين عديم اللون يدل على التعادل.',
    explain: 'العينة C متعادلة (pH = 7.0)؛ يعطي الكاشف العام لونًا أخضر واضحًا.',
  },
  {
    id: 'ind-vinegar',
    sampleLabel: 'عينة مجهولة (D)',
    ph: 3.4,
    recommendedIndicator: 'universal',
    expectedClass: 'حمضي',
    hint: 'في الكاشف العام، اللون البرتقالي/الأحمر وفي تباع الشمس اللون الأحمر يعني حمضًا.',
    explain: 'العينة D حمضية ضعيفة/متوسطة (pH = 3.4)؛ يميل الكاشف العام للبرتقالي.',
  },
  {
    id: 'ind-alkali',
    sampleLabel: 'عينة مجهولة (E)',
    ph: 9.6,
    recommendedIndicator: 'phenolphthalein',
    expectedClass: 'قاعدي',
    hint: 'الوردي في الفينولفثالين والأزرق في تباع الشمس والكاشف العام يعني قاعدة.',
    explain: 'العينة E قاعدية (pH = 9.6)؛ تجاوزت مجال تحول الفينولفثالين فأصبحت وردية.',
  },
];
