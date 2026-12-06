import { describe, expect, it } from 'vitest';
import {
  AUDIO_CLIPS,
  LESSON_AUDIO,
  getAudioClipText,
  getAudioClipUrl,
  getLessonAudioText,
  getLessonAudioUrl,
  listAllAudioClips,
} from './audioManifest';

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

    expect(LESSON_AUDIO).toHaveLength(8);
    expect(LESSON_AUDIO.map(l => l.arFile)).toEqual([
      'audio/lessons/intro-acids-bases-ar.mp3',
      'audio/lessons/acid-base-theories-ar.mp3',
      'audio/lessons/ph-scale-ar.mp3',
      'audio/lessons/strong-and-weak-ar.mp3',
      'audio/lessons/chemical-indicators-ar.mp3',
      'audio/lessons/neutralization-reactions-ar.mp3',
      'audio/lessons/acid-base-titration-ar.mp3',
      'audio/lessons/everyday-applications-ar.mp3',
    ]);

    for (const lesson of LESSON_AUDIO) {
      const id = `lesson-${lesson.index}`;
      expect(AUDIO_CLIPS[id]).toBeDefined();
      expect(AUDIO_CLIPS[id].arFile).toBe(`audio/lessons/${lesson.slug}-ar.mp3`);
      expect(AUDIO_CLIPS[id].enFile).toBe(`audio/lessons/${lesson.slug}-en.mp3`);
      expect(getLessonAudioText(lesson.index, 'ar').length).toBeGreaterThan(40);
      expect(getLessonAudioText(lesson.index, 'en').length).toBeGreaterThan(40);
      expect(getLessonAudioUrl(lesson.index, 'ar').endsWith(`/audio/lessons/${lesson.slug}-ar.mp3`)).toBe(true);
      expect(getLessonAudioUrl(lesson.index, 'en').endsWith(`/audio/lessons/${lesson.slug}-en.mp3`)).toBe(true);
    }
  });

  it('generates valid relative audio paths matching all 18 lab clips and manifest entries', () => {
    const labIds = [
      'lab-measure-step-1',
      'lab-measure-step-2',
      'lab-measure-step-3',
      'lab-neutral-step-1',
      'lab-neutral-step-2',
      'lab-neutral-step-3',
      'lab-titrate-step-1',
      'lab-titrate-step-2',
      'lab-titrate-step-3',
      'encourage-measure-probe',
      'encourage-color-change',
      'encourage-neutral-mix',
      'encourage-titrate-drop',
      'encourage-titrate-eq',
      'encourage-correct',
      'encourage-complete',
      'hint-ph',
      'hint-titrate',
    ];
    for (const id of labIds) {
      expect(AUDIO_CLIPS[id]).toBeDefined();
      expect(getAudioClipUrl(id, 'ar').endsWith(`/audio/ar/${id}.mp3`)).toBe(true);
      expect(getAudioClipUrl(id, 'en').endsWith(`/audio/en/${id}.mp3`)).toBe(true);
    }
  });
});
