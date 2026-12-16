export type SolutionClass = 'حمضي' | 'متعادل' | 'قاعدي';
export type IndicatorKind = 'litmus' | 'phenolphthalein' | 'universal';

export interface GameMeta {
  index: number;
  id: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  metaText: string;
  metaTextEn: string;
  imageFile: string;
  imageAlt: string;
  imageAltEn: string;
  stepsCount: number;
}

export const GAMES_META: GameMeta[] = [
  {
    index: 0,
    id: 'ph-challenge',
    title: 'تحدي الرقم الهيدروجيني',
    titleEn: 'pH Scale Challenge',
    subtitle: 'حرّك مسبار القياس على المقياس الملون وحدّد قيمة pH لكل مادة.',
    subtitleEn: 'Slide the probe across the colored pH scale and identify the pH of each substance.',
    metaText: '5 جولات · 50 نقطة',
    metaTextEn: '5 Rounds · 50 pts',
    imageFile: 'images/games/ph-challenge.webp',
    imageAlt: 'طالبة بزي المختبر تشير إلى مقياس الرقم الهيدروجيني الملون من 0 إلى 14 بجانب جهاز القياس',
    imageAltEn: 'Student in a lab coat pointing to the 0–14 colored pH scale beside a digital pH meter',
    stepsCount: 5,
  },
  {
    index: 1,
    id: 'solution-sorting',
    title: 'تصنيف المحاليل',
    titleEn: 'Solution Sorting',
    subtitle: 'اسحب بطاقات المواد أو انقر السلة المناسبة لتصنيفها إلى حمضي أو متعادل أو قاعدي.',
    subtitleEn: 'Drag substance cards or tap the matching basket to sort them into acidic, neutral, or basic.',
    metaText: '6 بطاقات · 60 نقطة',
    metaTextEn: '6 Cards · 60 pts',
    imageFile: 'images/games/solution-sorting.webp',
    imageAlt: 'طالب بزي المختبر يصنّف بطاقات الليمون والصابون والخل والماء في ثلاث سلال ملونة',
    imageAltEn: 'Student in a lab coat sorting lemon, soap, vinegar, and water cards into three colored baskets',
    stepsCount: 6,
  },
  {
    index: 2,
    id: 'concept-matching',
    title: 'مطابقة المفاهيم',
    titleEn: 'Concept Matching',
    subtitle: 'اختر بطاقة المصطلح وبطاقة التفسير المطابقة لها لتكوين أزواج علمية صحيحة.',
    subtitleEn: 'Match each chemistry term card with its scientific explanation to build correct pairs.',
    metaText: '5 أزواج · 50 نقطة',
    metaTextEn: '5 Pairs · 50 pts',
    imageFile: 'images/games/concept-matching.webp',
    imageAlt: 'طالبة بزي المختبر تطابق بطاقتي مفهوم وتفاعل كيميائي على طاولة المختبر',
    imageAltEn: 'Student in a lab coat pairing concept and chemical reaction cards on the lab bench',
    stepsCount: 5,
  },
  {
    index: 3,
    id: 'neutralization-equations',
    title: 'معادلات التعادل',
    titleEn: 'Neutralization Equations',
    subtitle: 'ركّب معادلة التعادل من القطع الكيميائية وشاهد تكوّن الملح والماء.',
    subtitleEn: 'Assemble neutralization equations from formula tiles and watch salt and water form.',
    metaText: '4 معادلات · 40 نقطة',
    metaTextEn: '4 Equations · 40 pts',
    imageFile: 'images/games/neutralization-equations.webp',
    imageAlt: 'طالبان بزي المختبر يمزجان حمضًا وقاعدة في دورق لتكوين بلورات الملح وقطرات الماء',
    imageAltEn: 'Two students in lab coats mixing acid and base in a flask to form salt crystals and water drops',
    stepsCount: 4,
  },
  {
    index: 4,
    id: 'escape-room',
    title: 'غرفة الهروب',
    titleEn: 'Chemistry Escape Room',
    subtitle: 'فكّ الأقفال الأربعة لفتح باب المختبر باستخدام أدلة الرقم الهيدروجيني والمعايرة.',
    subtitleEn: 'Unlock all four digital locks to open the lab door using pH and titration clues.',
    metaText: '4 أقفال · 40 نقطة',
    metaTextEn: '4 Locks · 40 pts',
    imageFile: 'images/games/escape-room.webp',
    imageAlt: 'طالب بزي المختبر يحمل عدسة مكبرة ومفتاحًا أمام باب مختبر مغلق بأقفال',
    imageAltEn: 'Student in a lab coat holding a magnifying glass and key in front of a locked laboratory door',
    stepsCount: 4,
  },
  {
    index: 5,
    id: 'lab-indicators',
    title: 'تحدي المختبر',
    titleEn: 'Lab Indicators Challenge',
    subtitle: 'أضف قطرة الكاشف بالقطّارة إلى المحلول المجهول، ولاحظ تغيّر اللون ثم استنتج طبيعته.',
    subtitleEn: 'Add an indicator drop with the dropper to the unknown sample, observe the color shift, and classify it.',
    metaText: '5 عينات · 50 نقطة',
    metaTextEn: '5 Samples · 50 pts',
    imageFile: 'images/games/lab-indicators.webp',
    imageAlt: 'طالبة بزي المختبر تضيف قطرة كاشف بالقطّارة داخل كأس زجاجي بجانب أوراق تباع الشمس',
    imageAltEn: 'Student in a lab coat adding an indicator drop into a beaker beside litmus paper strips',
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
  sampleEn: string;
  formula: string;
  formulaEn: string;
  clue: string;
  clueEn: string;
  targetPh: number;
  tolerance: number;
  hint: string;
  hintEn: string;
  explain: string;
  explainEn: string;
}

export const PH_ROUNDS: PhRound[] = [
  {
    id: 'lemon',
    sample: 'عصير الليمون الطبيعي',
    sampleEn: 'Fresh Lemon Juice',
    formula: 'حمض الستريك',
    formulaEn: 'Citric Acid',
    clue: 'طعم حامضي واضح ويحمر ورق تباع الشمس.',
    clueEn: 'Has a sour taste and turns blue litmus paper red.',
    targetPh: 2,
    tolerance: 1,
    hint: 'عصير الليمون حمض متوسط القوة؛ اختر قيمة أقل بكثير من 7 (قريبة من 2).',
    hintEn: 'Lemon juice is moderately acidic; choose a value well below 7 (around 2).',
    explain: 'عصير الليمون محلول حمضي، ورقمه الهيدروجيني يقارب 2.',
    explainEn: 'Lemon juice is an acidic solution with a pH near 2.',
  },
  {
    id: 'water',
    sample: 'ماء نقي مقطّر عند 25°م',
    sampleEn: 'Pure Distilled Water at 25 °C',
    formula: 'H₂O',
    formulaEn: 'H₂O',
    clue: 'تتساوى فيه تراكيز أيونات الهيدرونيوم [H₃O⁺] والهيدروكسيد [OH⁻].',
    clueEn: 'Hydronium [H₃O⁺] and hydroxide [OH⁻] ion concentrations are equal.',
    targetPh: 7,
    tolerance: 0,
    hint: 'عند التعادل التام في الماء النقي عند 25°م، أين يقع الرقم الهيدروجيني في المنتصف؟',
    hintEn: 'For pure neutral water at 25 °C, where does pH sit right in the middle?',
    explain: 'الماء النقي متعادل تمامًا عند 25°م وقيمته 7.',
    explainEn: 'Pure water is strictly neutral at 25 °C with pH = 7.',
  },
  {
    id: 'ammonia',
    sample: 'محلول الأمونيا المنزلي المخفف',
    sampleEn: 'Dilute Household Ammonia',
    formula: 'NH₃(aq)',
    formulaEn: 'NH₃(aq)',
    clue: 'قاعدة ضعيفة تستقبل بروتونًا من الماء وتزرق ورق تباع الشمس.',
    clueEn: 'A weak base that accepts a proton from water and turns red litmus paper blue.',
    targetPh: 11,
    tolerance: 1,
    hint: 'الأمونيا قاعدة؛ انتقل إلى يمين السبعة في المنطقة القاعدية (حوالى 10–12).',
    hintEn: 'Ammonia is basic; move above 7 into the alkaline region (around 10–12).',
    explain: 'محلول الأمونيا قاعدي، ويزيد فيه تركيز OH⁻ ليصل pH إلى نحو 11.',
    explainEn: 'Ammonia solution is basic, raising [OH⁻] so pH reaches roughly 11.',
  },
  {
    id: 'hcl-001',
    sample: 'حمض الهيدروكلوريك المخفف (0.01 مول/لتر)',
    sampleEn: 'Dilute Hydrochloric Acid (0.01 mol/L)',
    formula: 'HCl',
    formulaEn: 'HCl',
    clue: 'حمض قوي متأين كليًا؛ احسب −log₁₀(0.01).',
    clueEn: 'A completely ionized strong acid; calculate −log₁₀(0.01).',
    targetPh: 2,
    tolerance: 0,
    hint: '0.01 يساوي 10⁻²، وسالب لوغاريتم 10⁻² يساوي 2.',
    hintEn: '0.01 equals 10⁻², and −log₁₀(10⁻²) equals 2.',
    explain: 'بما أن HCl حمض قوي بتركيز 10⁻² مول/لتر، فإن pH = 2.',
    explainEn: 'Since HCl is a strong acid at 10⁻² mol/L, pH = 2.',
  },
  {
    id: 'naoh-001',
    sample: 'هيدروكسيد الصوديوم (0.01 مول/لتر)',
    sampleEn: 'Sodium Hydroxide (0.01 mol/L)',
    formula: 'NaOH',
    formulaEn: 'NaOH',
    clue: 'قاعدة قوية؛ [OH⁻] = 0.01 مول/لتر، وتذكّر أن pH + pOH = 14.',
    clueEn: 'A strong base with [OH⁻] = 0.01 mol/L; recall pH + pOH = 14.',
    targetPh: 12,
    tolerance: 0,
    hint: 'pOH = 2 لأن [OH⁻] = 10⁻²، إذن pH = 14 − 2.',
    hintEn: 'pOH = 2 because [OH⁻] = 10⁻², so pH = 14 − 2.',
    explain: 'عند pOH = 2 يكون الرقم الهيدروجيني pH = 12 في المنطقة القاعدية القوية.',
    explainEn: 'When pOH = 2, the pH is 12 in the strongly basic region.',
  },
];

// 2. Solution Sorting
export interface SortCardItem {
  id: string;
  name: string;
  nameEn: string;
  formula: string;
  formulaEn: string;
  visualEmoji: string;
  category: SolutionClass;
  hint: string;
  hintEn: string;
  reason: string;
  reasonEn: string;
}

export const SORT_CARDS: SortCardItem[] = [
  {
    id: 'lemon-sort',
    name: 'عصير الليمون',
    nameEn: 'Lemon Juice',
    formula: 'حمض الستريك',
    formulaEn: 'Citric Acid',
    visualEmoji: '🍋',
    category: 'حمضي',
    hint: 'الحمضيات غنية بالأحماض العضوية وقيمتها أقل من 7.',
    hintEn: 'Citrus fruits are rich in organic acids with pH below 7.',
    reason: 'يحتوي على حمض الستريك الذي يزيد أيونات الهيدرونيوم في الماء.',
    reasonEn: 'Contains citric acid, which increases hydronium ions in water.',
  },
  {
    id: 'soap-sort',
    name: 'محلول الصابون',
    nameEn: 'Soap Solution',
    formula: 'وسط قاعدي',
    formulaEn: 'Alkaline Medium',
    visualEmoji: '🧼',
    category: 'قاعدي',
    hint: 'ملمس الصابون الزلق وخصائصه التنظيفية من علامات القواعد.',
    hintEn: 'Soaps feel slippery and have basic cleaning properties.',
    reason: 'محلول الصابون قاعدي (pH > 7) ويزرق ورق تباع الشمس.',
    reasonEn: 'Soap solution is basic (pH > 7) and turns litmus blue.',
  },
  {
    id: 'water-sort',
    name: 'ماء نقي مقطّر',
    nameEn: 'Pure Distilled Water',
    formula: 'H₂O',
    formulaEn: 'H₂O',
    visualEmoji: '💧',
    category: 'متعادل',
    hint: 'في الماء المقطّر النقي تتساوى أيونات H₃O⁺ و OH⁻.',
    hintEn: 'In pure distilled water, H₃O⁺ and OH⁻ ions are equal.',
    reason: 'الماء النقي متعادل تمامًا عند 25°م (pH = 7).',
    reasonEn: 'Pure water is completely neutral at 25 °C (pH = 7).',
  },
  {
    id: 'hcl-sort',
    name: 'حمض الهيدروكلوريك',
    nameEn: 'Hydrochloric Acid',
    formula: 'HCl',
    formulaEn: 'HCl',
    visualEmoji: '⚗️',
    category: 'حمضي',
    hint: 'HCl يمنح بروتونات H⁺ بكفاءة عالية في الماء.',
    hintEn: 'HCl donates H⁺ protons completely in water.',
    reason: 'حمض قوي يتأين كليًا منتجًا أيونات الهيدرونيوم H₃O⁺.',
    reasonEn: 'A strong acid that ionizes completely to yield H₃O⁺ ions.',
  },
  {
    id: 'baking-soda-sort',
    name: 'محلول بيكربونات الصوديوم',
    nameEn: 'Baking Soda Solution',
    formula: 'NaHCO₃',
    formulaEn: 'NaHCO₃',
    visualEmoji: '🧂',
    category: 'قاعدي',
    hint: 'تُستخدم بيكربونات الصوديوم لمعادلة الحموض لأنها تميل للقاعدية.',
    hintEn: 'Sodium bicarbonate neutralizes acids because it is mildly basic.',
    reason: 'محلولها المائي قاعدي ضعيف ورقمه الهيدروجيني أعلى من 7.',
    reasonEn: 'Its aqueous solution is weakly basic with a pH above 7.',
  },
  {
    id: 'vinegar-sort',
    name: 'الخل المنزلي',
    nameEn: 'Household Vinegar',
    formula: 'CH₃COOH',
    formulaEn: 'CH₃COOH',
    visualEmoji: '🍶',
    category: 'حمضي',
    hint: 'الخل يحتوي على حمض الأسيتيك المخفف.',
    hintEn: 'Vinegar contains dilute acetic acid.',
    reason: 'حمض الأسيتيك يمنح بروتونات جزئيًا فيكون الوسط حمضيًا (pH ≈ 3).',
    reasonEn: 'Acetic acid partially donates protons, making the solution acidic (pH ≈ 3).',
  },
];

// 3. Concept Matching
export interface MatchPair {
  id: string;
  term: string;
  termEn: string;
  definition: string;
  definitionEn: string;
  hint: string;
  hintEn: string;
}

export const MATCH_PAIRS: MatchPair[] = [
  {
    id: 'arrhenius-acid',
    term: 'حمض أرهينيوس',
    termEn: 'Arrhenius Acid',
    definition: 'يزيد تركيز أيونات الهيدرونيوم H₃O⁺ في الماء',
    definitionEn: 'Increases hydronium ion H₃O⁺ concentration in water',
    hint: 'ركّز على ما يزيده الحمض في المحلول المائي عند أرهينيوس.',
    hintEn: 'Focus on which ion an Arrhenius acid increases in aqueous solution.',
  },
  {
    id: 'bronsted-base',
    term: 'قاعدة برونستد–لوري',
    termEn: 'Brønsted–Lowry Base',
    definition: 'مادة مستقبِلة للبروتون H⁺ أثناء التفاعل',
    definitionEn: 'A species that accepts a proton H⁺ during a reaction',
    hint: 'الحمض عند برونستد–لوري يمنح البروتون، فماذا تفعل القاعدة؟',
    hintEn: 'A Brønsted–Lowry acid donates a proton—what does the base do?',
  },
  {
    id: 'neutral-ph',
    term: 'محلول متعادل (pH = 7)',
    termEn: 'Neutral Solution (pH = 7)',
    definition: 'يتساوى فيه تركيز [H₃O⁺] مع تركيز [OH⁻] عند 25°م',
    definitionEn: 'Has equal [H₃O⁺] and [OH⁻] concentrations at 25 °C',
    hint: 'التعادل يعني تساوي الأيونين الموجب والهيدروكسيد عند 25°م.',
    hintEn: 'Neutrality means hydronium and hydroxide concentrations match at 25 °C.',
  },
  {
    id: 'phenolphthalein',
    term: 'كاشف الفينولفثالين',
    termEn: 'Phenolphthalein Indicator',
    definition: 'عديم اللون في الحمض ويتحوّل إلى الوردي في القاعدة',
    definitionEn: 'Colorless in acid and turns bright pink in basic solution',
    hint: 'ابحث عن الكاشف المعروف باللون الوردي في الوسط القاعدي.',
    hintEn: 'Look for the indicator famous for turning pink in basic media.',
  },
  {
    id: 'neutralization',
    term: 'تفاعل التعادل',
    termEn: 'Neutralization Reaction',
    definition: 'تفاعل حمض مع قاعدة لإنتاج ملح وماء',
    definitionEn: 'Reaction of an acid with a base to produce salt and water',
    hint: 'ماذا ينتج عند اتحاد HCl مع NaOH؟',
    hintEn: 'What forms when HCl reacts with NaOH?',
  },
];

export const MATCH_PAIRS_THEORIES: MatchPair[] = [
  {
    id: 'theory-arrhenius-acid',
    term: 'أرهينيوس (HCl في الماء)',
    termEn: 'Arrhenius (HCl in Water)',
    definition: 'يزيد تركيز أيونات الهيدروجين H⁺ أو الهيدرونيوم في الماء',
    definitionEn: 'Increases H⁺ or H₃O⁺ ion concentration when dissolved in water',
    hint: 'نموذج أرهينيوس يشترط محلولًا مائيًا وتفككًا إلى H⁺ أو OH⁻.',
    hintEn: 'Arrhenius requires an aqueous solution producing H⁺ or OH⁻.',
  },
  {
    id: 'theory-arrhenius-base',
    term: 'أرهينيوس (NaOH في الماء)',
    termEn: 'Arrhenius (NaOH in Water)',
    definition: 'يزيد تركيز أيونات الهيدروكسيد OH⁻ عند ذوبانه في الماء',
    definitionEn: 'Increases hydroxide OH⁻ ion concentration upon dissolving in water',
    hint: 'NaOH يحتوي على OH⁻ ويطلقها مباشرة في المحلول المائي.',
    hintEn: 'NaOH contains OH⁻ and releases it directly into water.',
  },
  {
    id: 'theory-bronsted-acid',
    term: 'حمض برونستد–لوري (HCl + H₂O)',
    termEn: 'Brønsted–Lowry Acid (HCl + H₂O)',
    definition: 'مادة تمنح بروتونًا H⁺ أثناء التفاعل الكيميائي',
    definitionEn: 'A substance that donates a proton H⁺ during a reaction',
    hint: 'في التفاعل مع الماء، يمنح HCl بروتونًا H⁺ لجزيء الماء.',
    hintEn: 'When reacting with water, HCl donates a proton H⁺ to H₂O.',
  },
  {
    id: 'theory-bronsted-base',
    term: 'قاعدة برونستد–لوري (الأمونيا NH₃)',
    termEn: 'Brønsted–Lowry Base (NH₃)',
    definition: 'مادة تستقبل بروتونًا H⁺ لتكوّن أيون الأمونيوم NH₄⁺',
    definitionEn: 'A substance that accepts a proton H⁺ to form NH₄⁺',
    hint: 'تفسّر هذه النظرية سلوك الأمونيا القاعدي رغم غياب OH⁻ في صيغتها.',
    hintEn: 'This model explains why ammonia acts as a base without containing OH⁻.',
  },
  {
    id: 'theory-lewis-pair',
    term: 'حمض وقاعدة لويس (BF₃ + NH₃)',
    termEn: 'Lewis Acid & Base (BF₃ + NH₃)',
    definition: 'الحمض مستقبل لزوج إلكتروني والقاعدة مانحة لزوج إلكتروني',
    definitionEn: 'Acid accepts an electron pair while the base donates an electron pair',
    hint: 'نموذج لويس يشمل تفاعلات لا تتضمن انتقال بروتون H⁺.',
    hintEn: 'Lewis theory covers reactions that involve no H⁺ proton transfer.',
  },
];

// 4. Neutralization Equations Builder
export interface EquationRound {
  id: string;
  prompt: string;
  promptEn: string;
  target: [string, string, string, string]; // [acid, base, salt, water]
  tiles: string[];
  hint: string;
  hintEn: string;
  summary: string;
  summaryEn: string;
}

export const EQUATION_ROUNDS: EquationRound[] = [
  {
    id: 'eq-hcl-naoh',
    prompt: 'كوّن معادلة تعادل حمض الهيدروكلوريك مع هيدروكسيد الصوديوم:',
    promptEn: 'Build the neutralization equation for hydrochloric acid and sodium hydroxide:',
    target: ['HCl', 'NaOH', 'NaCl', 'H₂O'],
    tiles: ['HCl', 'NaOH', 'NaCl', 'H₂O', 'KOH', 'KCl'],
    hint: 'الحمض هو HCl والقاعدة هي NaOH؛ يتّحد Na⁺ مع Cl⁻ لتكوين ملح الطعام NaCl وماء.',
    hintEn: 'The acid is HCl and base is NaOH; Na⁺ pairs with Cl⁻ to form table salt NaCl plus H₂O.',
    summary: 'HCl + NaOH → NaCl + H₂O (كلوريد الصوديوم والماء)',
    summaryEn: 'HCl + NaOH → NaCl + H₂O (Sodium Chloride & Water)',
  },
  {
    id: 'eq-hno3-koh',
    prompt: 'كوّن معادلة تعادل حمض النيتريك مع هيدروكسيد البوتاسيوم:',
    promptEn: 'Build the neutralization equation for nitric acid and potassium hydroxide:',
    target: ['HNO₃', 'KOH', 'KNO₃', 'H₂O'],
    tiles: ['HNO₃', 'KOH', 'KNO₃', 'H₂O', 'NaNO₃', 'NaOH'],
    hint: 'اختر HNO₃ مع KOH؛ يتكوّن الملح من K⁺ مع NO₃⁻ وهو نترات البوتاسيوم KNO₃.',
    hintEn: 'Pair HNO₃ with KOH; K⁺ combines with NO₃⁻ to form potassium nitrate KNO₃.',
    summary: 'HNO₃ + KOH → KNO₃ + H₂O (نترات البوتاسيوم والماء)',
    summaryEn: 'HNO₃ + KOH → KNO₃ + H₂O (Potassium Nitrate & Water)',
  },
  {
    id: 'eq-hcl-koh',
    prompt: 'كوّن معادلة تعادل حمض الهيدروكلوريك مع هيدروكسيد البوتاسيوم:',
    promptEn: 'Build the neutralization equation for hydrochloric acid and potassium hydroxide:',
    target: ['HCl', 'KOH', 'KCl', 'H₂O'],
    tiles: ['HCl', 'KOH', 'KCl', 'H₂O', 'NaCl', 'HNO₃'],
    hint: 'الأيون الموجب من KOH هو K⁺ والأيون السالب من HCl هو Cl⁻، فينتج KCl.',
    hintEn: 'The cation from KOH is K⁺ and the anion from HCl is Cl⁻, yielding KCl.',
    summary: 'HCl + KOH → KCl + H₂O (كلوريد البوتاسيوم والماء)',
    summaryEn: 'HCl + KOH → KCl + H₂O (Potassium Chloride & Water)',
  },
  {
    id: 'eq-hno3-naoh',
    prompt: 'كوّن معادلة تعادل حمض النيتريك مع هيدروكسيد الصوديوم:',
    promptEn: 'Build the neutralization equation for nitric acid and sodium hydroxide:',
    target: ['HNO₃', 'NaOH', 'NaNO₃', 'H₂O'],
    tiles: ['HNO₃', 'NaOH', 'NaNO₃', 'H₂O', 'KNO₃', 'HCl'],
    hint: 'يتّحد Na⁺ من القاعدة مع NO₃⁻ من الحمض لتكوين نترات الصوديوم NaNO₃.',
    hintEn: 'Na⁺ from the base pairs with NO₃⁻ from the acid to form sodium nitrate NaNO₃.',
    summary: 'HNO₃ + NaOH → NaNO₃ + H₂O (نترات الصوديوم والماء)',
    summaryEn: 'HNO₃ + NaOH → NaNO₃ + H₂O (Sodium Nitrate & Water)',
  },
];

// 5. Chemistry Escape Room (4 sequential locks)
export interface EscapeLock {
  id: string;
  lockTitle: string;
  lockTitleEn: string;
  clue: string;
  clueEn: string;
  options: string[];
  optionsEn: string[];
  correctIndex: number;
  hint: string;
  hintEn: string;
  hintClip: 'hint-ph' | 'hint-titrate';
  unlockedNote: string;
  unlockedNoteEn: string;
}

export const ESCAPE_LOCKS: EscapeLock[] = [
  {
    id: 'lock-1',
    lockTitle: 'القفل الأول: لغز المسبار الرقمي',
    lockTitleEn: 'Lock 1: The Digital Probe Mystery',
    clue: 'قاس الطالب محلولًا مجهولًا فظهر على شاشة المسبار الرقم pH = 1.4. ما نوع المحلول؟',
    clueEn: 'A student measures an unknown solution and the probe reads pH = 1.4. What type of solution is it?',
    options: ['محلول حمضي قوي', 'ماء نقي متعادل', 'محلول قاعدي قوي'],
    optionsEn: ['Strongly acidic solution', 'Pure neutral water', 'Strongly basic solution'],
    correctIndex: 0,
    hint: 'قارن 1.4 بالعدد 7؛ القيم القريبة من 0–2 تدل على حموضة عالية.',
    hintEn: 'Compare 1.4 with 7; values near 0–2 indicate high acidity.',
    hintClip: 'hint-ph',
    unlockedNote: 'فُتح القفل الأول! القراءة 1.4 تعني تركيزًا مرتفعًا لأيونات H₃O⁺.',
    unlockedNoteEn: 'Lock 1 opened! A pH of 1.4 means a high concentration of H₃O⁺ ions.',
  },
  {
    id: 'lock-2',
    lockTitle: 'القفل الثاني: شفرة الكاشف الوردي',
    lockTitleEn: 'Lock 2: The Pink Indicator Code',
    clue: 'أُضيفت قطرتان من الفينولفثالين إلى قارورة المختبر فتحوّل لونها فورًا إلى الوردي الزاهي. ما طبيعتها؟',
    clueEn: 'Two drops of phenolphthalein turn a flask bright pink immediately. What is its nature?',
    options: ['حمض مخفف', 'قاعدة (pH أكبر من 8.2)', 'محلول متعادل'],
    optionsEn: ['Dilute acid', 'Base (pH above 8.2)', 'Neutral solution'],
    correctIndex: 1,
    hint: 'تذكّر مجال تحول الفينولفثالين: عديم اللون في الحمض والمتعادل، ووردي في القاعدة.',
    hintEn: 'Recall phenolphthalein’s range: colorless in acidic/neutral media, pink in basic media.',
    hintClip: 'hint-ph',
    unlockedNote: 'فُتح القفل الثاني! الفينولفثالين وردي فقط في الوسط القاعدي.',
    unlockedNoteEn: 'Lock 2 opened! Phenolphthalein turns pink only in basic solutions.',
  },
  {
    id: 'lock-3',
    lockTitle: 'القفل الثالث: حساب نقطة التكافؤ',
    lockTitleEn: 'Lock 3: Equivalence Point Calculation',
    clue: 'لمعايرة 25 مل من HCl بتركيز 0.1 مول/لتر باستخدام NaOH بتركيز 0.1 مول/لتر، كم مل من القاعدة يلزم للوصول للتكافؤ؟',
    clueEn: 'To titrate 25 mL of 0.1 mol/L HCl using 0.1 mol/L NaOH, how many mL of base are needed for equivalence?',
    options: ['12.5 مل', '25 مل', '50 مل'],
    optionsEn: ['12.5 mL', '25 mL', '50 mL'],
    correctIndex: 1,
    hint: 'بما أن التركيزين متساويان (0.1 = 0.1) والنسبة 1:1، فإن حجم القاعدة يساوي حجم الحمض.',
    hintEn: 'Since both molarities are equal (0.1 M) in a 1:1 ratio, base volume equals acid volume.',
    hintClip: 'hint-titrate',
    unlockedNote: 'فُتح القفل الثالث! تساوت مولات الحمض والقاعدة عند 25 مل.',
    unlockedNoteEn: 'Lock 3 opened! Moles of acid and base match at 25 mL.',
  },
  {
    id: 'lock-4',
    lockTitle: 'القفل الرابع: مفتاح الخروج الأخير',
    lockTitleEn: 'Lock 4: The Final Exit Key',
    clue: 'عند نقطة التكافؤ لتفاعل HCl مع NaOH عند 25°م، ما قيمة pH التي تفتح باب المختبر؟',
    clueEn: 'At the equivalence point of HCl with NaOH at 25 °C, what pH unlocks the lab door?',
    options: ['7.0 (متعادل تمامًا)', '3.0 (حمضي)', '11.0 (قاعدي)'],
    optionsEn: ['7.0 (Completely neutral)', '3.0 (Acidic)', '11.0 (Basic)'],
    correctIndex: 0,
    hint: 'عند تساوي مولات حمض قوي وقاعدة قوية عند 25°م يتكوّن ملح متعادل وماء.',
    hintEn: 'When strong acid and strong base moles match at 25 °C, neutral salt and water form.',
    hintClip: 'hint-titrate',
    unlockedNote: 'انفتح باب المختبر بالكامل! أنجزت جميع الألغاز بنجاح.',
    unlockedNoteEn: 'The laboratory door unlocked! You solved all four puzzles.',
  },
];

// 6. Lab Indicators & Dropper Challenge
export interface IndicatorRound {
  id: string;
  sampleLabel: string;
  sampleLabelEn: string;
  ph: number;
  recommendedIndicator: IndicatorKind;
  expectedClass: SolutionClass;
  hint: string;
  hintEn: string;
  explain: string;
  explainEn: string;
}

export const INDICATOR_ROUNDS: IndicatorRound[] = [
  {
    id: 'ind-acid',
    sampleLabel: 'عينة مجهولة (A)',
    sampleLabelEn: 'Unknown Sample (A)',
    ph: 1.8,
    recommendedIndicator: 'litmus',
    expectedClass: 'حمضي',
    hint: 'لاحظ لون الكاشف بعد إضافة القطرة: الأحمر في تباع الشمس أو في الكاشف العام يعني وسطًا حمضيًا.',
    hintEn: 'Check the color after adding a drop: red in litmus or universal indicator signals acidity.',
    explain: 'العينة A حمضية (pH = 1.8)؛ تحمّر تباع الشمس وتبقى عديمة اللون في الفينولفثالين.',
    explainEn: 'Sample A is acidic (pH = 1.8); it turns litmus red and keeps phenolphthalein colorless.',
  },
  {
    id: 'ind-base',
    sampleLabel: 'عينة مجهولة (B)',
    sampleLabelEn: 'Unknown Sample (B)',
    ph: 11.5,
    recommendedIndicator: 'phenolphthalein',
    expectedClass: 'قاعدي',
    hint: 'هل تحوّل الفينولفثالين إلى الوردي أم ازرقّ تباع الشمس؟ هذه علامة القاعدة.',
    hintEn: 'Did phenolphthalein turn pink or did litmus turn blue? That signals a base.',
    explain: 'العينة B قاعدية (pH = 11.5)؛ يتحول الفينولفثالين فيها إلى اللون الوردي ويزرقّ تباع الشمس.',
    explainEn: 'Sample B is basic (pH = 11.5); phenolphthalein turns pink and litmus turns blue.',
  },
  {
    id: 'ind-neutral',
    sampleLabel: 'عينة مجهولة (C)',
    sampleLabelEn: 'Unknown Sample (C)',
    ph: 7.0,
    recommendedIndicator: 'universal',
    expectedClass: 'متعادل',
    hint: 'جرّب الكاشف العام! اللون الأخضر مع بقاء الفينولفثالين عديم اللون يدل على التعادل.',
    hintEn: 'Try the universal indicator! Green with colorless phenolphthalein indicates neutrality.',
    explain: 'العينة C متعادلة (pH = 7.0)؛ يعطي الكاشف العام لونًا أخضر واضحًا.',
    explainEn: 'Sample C is neutral (pH = 7.0); universal indicator displays a clear green hue.',
  },
  {
    id: 'ind-vinegar',
    sampleLabel: 'عينة مجهولة (D)',
    sampleLabelEn: 'Unknown Sample (D)',
    ph: 3.4,
    recommendedIndicator: 'universal',
    expectedClass: 'حمضي',
    hint: 'في الكاشف العام، اللون البرتقالي/الأحمر وفي تباع الشمس اللون الأحمر يعني حمضًا.',
    hintEn: 'Orange/red in universal indicator and red in litmus indicate an acidic solution.',
    explain: 'العينة D حمضية ضعيفة/متوسطة (pH = 3.4)؛ يميل الكاشف العام للبرتقالي.',
    explainEn: 'Sample D is moderately acidic (pH = 3.4); universal indicator turns orange.',
  },
  {
    id: 'ind-alkali',
    sampleLabel: 'عينة مجهولة (E)',
    sampleLabelEn: 'Unknown Sample (E)',
    ph: 9.6,
    recommendedIndicator: 'phenolphthalein',
    expectedClass: 'قاعدي',
    hint: 'الوردي في الفينولفثالين والأزرق في تباع الشمس والكاشف العام يعني قاعدة.',
    hintEn: 'Pink in phenolphthalein and blue in litmus or universal indicator indicate a base.',
    explain: 'العينة E قاعدية (pH = 9.6)؛ تجاوزت مجال تحول الفينولفثالين فأصبحت وردية.',
    explainEn: 'Sample E is basic (pH = 9.6); above phenolphthalein’s transition point it turns pink.',
  },
];
