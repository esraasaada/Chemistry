import { describe, expect, it } from 'vitest';
import { AUDIO_CLIPS, getAudioClipText, getAudioClipUrl, listAllAudioClips } from './audioManifest';

describe('audioManifest', () => {
  it('defines all 26 bilingual clips for lessons, lab steps, encouragement, and hints', () => {
    const clips = listAllAudioClips();
    expect(clips.length).toBe(26);

    for (const mode of ['measure', 'neutral', 'titrate']) {
      for (const step of [1, 2, 3]) {
        const id = `lab-${mode}-step-${step}`;
        expect(AUDIO_CLIPS[id]).toBeDefined();
        expect(getAudioClipText(id, 'ar').length).toBeGreaterThan(10);
        expect(getAudioClipText(id, 'en').length).toBeGreaterThan(10);
      }
    }

    for (let i = 0; i < 8; i++) {
      const id = `lesson-${i}`;
      expect(AUDIO_CLIPS[id]).toBeDefined();
      expect(AUDIO_CLIPS[id].arFile).toBe(`audio/ar/${id}.mp3`);
      expect(AUDIO_CLIPS[id].enFile).toBe(`audio/en/${id}.mp3`);
    }
  });

  it('generates valid relative audio paths matching manifest entries', () => {
    const arUrl = getAudioClipUrl('lab-measure-step-1', 'ar');
    const enUrl = getAudioClipUrl('lab-measure-step-1', 'en');
    expect(arUrl.endsWith('/audio/ar/lab-measure-step-1.mp3')).toBe(true);
    expect(enUrl.endsWith('/audio/en/lab-measure-step-1.mp3')).toBe(true);
  });
});
