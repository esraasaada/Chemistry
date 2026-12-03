import { describe, expect, it } from 'vitest';
import { getArabicVoices, pickArabicVoice, prepareArabicSpeech, splitSpeechChunks } from './tutorVoice';

describe('prepareArabicSpeech', () => {
  it('converts common chemical formulas and ions into Arabic names', () => {
    expect(prepareArabicSpeech('يتفاعل HCl مع NaOH')).toBe('يتفاعل حمض الهيدروكلوريك مع هيدروكسيد الصوديوم');
    expect(prepareArabicSpeech('يتكوّن H₃O⁺ وCl⁻ وOH⁻')).toBe('يتكوّن أيون الهيدرونيوم وأيون الكلوريد وأيون الهيدروكسيد');
  });

  it('reads neutralization equations naturally in Modern Standard Arabic', () => {
    const spoken = prepareArabicSpeech('HCl + NaOH → NaCl + H₂O');
    expect(spoken).toBe('حمض الهيدروكلوريك مع هيدروكسيد الصوديوم يُنتج كلوريد الصوديوم مع الماء');
  });

  it('avoids duplicate words when Arabic labels precede formulas', () => {
    expect(prepareArabicSpeech('حمض HCl المخفف')).toBe('حمض الهيدروكلوريك المخفف');
    expect(prepareArabicSpeech('الأمونيا NH₃ قاعدة')).toBe('الأمونيا قاعدة');
    expect(prepareArabicSpeech('الرقم الهيدروجيني pH')).toBe('الرقم الهيدروجيني');
  });

  it('converts pH, pOH, units, and temperatures cleanly', () => {
    const spoken = prepareArabicSpeech('عند 25°م، pH + pOH ≈ 14 بتركيز 0.1 مول/لتر وحجم 25 مل.');
    expect(spoken).toContain('25 درجة مئوية');
    expect(spoken).toContain('الرقم الهيدروجيني زائد الرقم الهيدروكسيلي يساوي تقريباً 14');
    expect(spoken).toContain('مول لكل لتر');
    expect(spoken).toContain('25 ملليلتر');
  });

  it('splits long explanations into natural chunks', () => {
    const chunks = splitSpeechChunks('الجملة الأولى قصيرة. الجملة الثانية واضحة؟ الجملة الثالثة مكتملة!');
    expect(chunks).toHaveLength(3);
  });

  it('selects an Arabic voice when available and returns undefined otherwise', () => {
    const enOnly = [{ lang: 'en-US', name: 'English', localService: true } as SpeechSynthesisVoice];
    expect(pickArabicVoice(enOnly)).toBeUndefined();

    const mixed = [
      { lang: 'en-US', name: 'English', localService: true } as SpeechSynthesisVoice,
      { lang: 'ar-EG', name: 'Arabic EG', localService: false } as SpeechSynthesisVoice,
      { lang: 'ar_SA', name: 'Maged', localService: true } as SpeechSynthesisVoice,
    ];
    expect(pickArabicVoice(mixed)?.lang).toBe('ar_SA');
    expect(getArabicVoices(mixed)).toHaveLength(2);
  });
});
