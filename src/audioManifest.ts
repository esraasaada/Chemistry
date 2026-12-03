import type { Lang } from './tutorScience';

export interface AudioClipSpec {
  id: string;
  category: 'lab-step' | 'lab-encourage' | 'lab-hint' | 'lesson';
  context: string;
  arFile: string;
  enFile: string;
  arText: string;
  enText: string;
}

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

  // 8 Lesson Clips (Arabic & English)
  'lesson-0': {
    id: 'lesson-0',
    category: 'lesson',
    context: 'الدرس 1: مقدمة في الحموض والقواعد',
    arFile: 'audio/ar/lesson-0.mp3',
    enFile: 'audio/en/lesson-0.mp3',
    arText:
      'الدرس الأول: مقدمة في الحموض والقواعد. كيف يختلف عصير الليمون عن الصابون؟ صنّف الليمون والصابون والماء. الحمض يمنح أيونات الهيدروجين في الماء، والقاعدة تزيد أيونات الهيدروكسيد وفق نموذج أرهينيوس. لا تتذوق مواد المختبر مطلقاً.',
    enText:
      'Lesson one: Introduction to acids and bases. How does lemon juice differ from soap? An Arrhenius acid increases hydrogen or hydronium ions in water, while an Arrhenius base increases hydroxide ions. Never taste laboratory chemicals.',
  },
  'lesson-1': {
    id: 'lesson-1',
    category: 'lesson',
    context: 'الدرس 2: نظريات الحموض والقواعد',
    arFile: 'audio/ar/lesson-1.mp3',
    enFile: 'audio/en/lesson-1.mp3',
    arText:
      'الدرس الثاني: نظريات الحموض والقواعد. أرهينيوس يفسر المحاليل المائية؛ برونستد ولوري: الحمض مانح بروتون والقاعدة مستقبله؛ لويس: الحمض مستقبل زوج إلكتروني والقاعدة مانحه. مثال: يتفاعل حمض الهيدروكلوريك مع الماء مانحاً بروتوناً، بينما تستقبل الأمونيا بروتوناً وتعمل كقاعدة.',
    enText:
      'Lesson two: Acid and base theories. Arrhenius explains aqueous solutions. In Brønsted-Lowry theory, an acid donates a proton and a base accepts a proton. In Lewis theory, an acid accepts an electron pair and a base donates it.',
  },
  'lesson-2': {
    id: 'lesson-2',
    category: 'lesson',
    context: 'الدرس 3: الرقم الهيدروجيني',
    arFile: 'audio/ar/lesson-2.mp3',
    enFile: 'audio/en/lesson-2.mp3',
    arText:
      'الدرس الثالث: الرقم الهيدروجيني. الرقم الهيدروجيني هو سالب لوغاريتم نشاط أيونات الهيدرونيوم، ويُستخدم التركيز تقريباً في المحاليل المخففة. في الماء عند خمس وعشرين درجة مئوية يكون مجموع الرقم الهيدروجيني والرقم الهيدروكسيلي نحو أربعة عشر.',
    enText:
      'Lesson three: The pH scale. pH is the negative logarithm of hydronium ion activity, approximated by molar concentration in dilute solutions. At twenty-five degrees Celsius in water, pH plus pOH is approximately fourteen.',
  },
  'lesson-3': {
    id: 'lesson-3',
    category: 'lesson',
    context: 'الدرس 4: القوية والضعيفة',
    arFile: 'audio/ar/lesson-3.mp3',
    enFile: 'audio/en/lesson-3.mp3',
    arText:
      'الدرس الرابع: الحموض والقواعد القوية والضعيفة. القوة تعني مدى التأين، أما التركيز فهو مقدار المذاب في حجم المحلول. الحمض القوي مثل حمض الهيدروكلوريك يتأين بدرجة كبيرة حتى عند تخفيفه، بينما الحمض الضعيف يتأين جزئياً.',
    enText:
      'Lesson four: Strong and weak acids and bases. Strength describes the extent of ionization, whereas concentration describes how much solute is dissolved per volume. A dilute strong acid like hydrochloric acid remains strong.',
  },
  'lesson-4': {
    id: 'lesson-4',
    category: 'lesson',
    context: 'الدرس 5: الكواشف الكيميائية',
    arFile: 'audio/ar/lesson-4.mp3',
    enFile: 'audio/en/lesson-4.mp3',
    arText:
      'الدرس الخامس: الكواشف الكيميائية. تباع الشمس يحمر في الوسط الحمضي ويزرق في القاعدي. أما الفينولفثالين فيكون عديم اللون في الوسط الحمضي ويصبح وردياً في الوسط القاعدي.',
    enText:
      'Lesson five: Chemical indicators. Litmus turns red in acidic solutions and blue in basic solutions. Phenolphthalein stays colorless in acid and turns pink in base.',
  },
  'lesson-5': {
    id: 'lesson-5',
    category: 'lesson',
    context: 'الدرس 6: تفاعلات التعادل',
    arFile: 'audio/ar/lesson-5.mp3',
    enFile: 'audio/en/lesson-5.mp3',
    arText:
      'الدرس السادس: تفاعلات التعادل. في تفاعل حمض الهيدروكلوريك مع هيدروكسيد الصوديوم ينتج كلوريد الصوديوم والماء. وتتحدد حموضة أو قاعدية المزيج بالمولات المتبقية بعد التفاعل.',
    enText:
      'Lesson six: Neutralization reactions. When hydrochloric acid reacts with sodium hydroxide, sodium chloride and water form. The resulting pH depends on whichever reactant remains in excess.',
  },
  'lesson-6': {
    id: 'lesson-6',
    category: 'lesson',
    context: 'الدرس 7: المعايرة الحمضية القاعدية',
    arFile: 'audio/ar/lesson-6.mp3',
    enFile: 'audio/en/lesson-6.mp3',
    arText:
      'الدرس السابع: المعايرة الحمضية القاعدية. تحدد المعايرة تركيز محلول مجهول باستخدام محلول قياسي من السحاحة. وتعني نقطة التكافؤ تساوي المولات المتفاعلة وفق المعادلة الموزونة.',
    enText:
      'Lesson seven: Acid-base titration. Titration determines an unknown solution concentration using a standard solution from a burette. The equivalence point occurs when reacting moles match the balanced equation.',
  },
  'lesson-7': {
    id: 'lesson-7',
    category: 'lesson',
    context: 'الدرس 8: التطبيقات الحياتية',
    arFile: 'audio/ar/lesson-7.mp3',
    enFile: 'audio/en/lesson-7.mp3',
    arText:
      'الدرس الثامن: التطبيقات الحياتية. تُستخدم قياسات الرقم الهيدروجيني في مراقبة جودة المياه ومعالجة التربة والغذاء ودراسة أثر الأمطار الحمضية على البيئة.',
    enText:
      'Lesson eight: Everyday applications. pH measurements help monitor water quality, soil health, food safety, and the environmental impact of acid rain.',
  },
};

export function audioBaseUrl(): string {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  return base.endsWith('/') ? base : `${base}/`;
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

export function listAllAudioClips(): AudioClipSpec[] {
  return Object.values(AUDIO_CLIPS);
}
