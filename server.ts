import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

type TeacherAiTask =
  | 'questions'
  | 'worksheet'
  | 'differentiated'
  | 'remedial'
  | 'feedback'
  | 'common-errors'
  | 'class-summary';

const ALLOWED_TASKS: ReadonlySet<TeacherAiTask> = new Set([
  'questions',
  'worksheet',
  'differentiated',
  'remedial',
  'feedback',
  'common-errors',
  'class-summary',
]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeShortText(raw: unknown, maxLen = 240): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/gemini/status', (_req, res) => {
    const configured = Boolean(process.env.GEMINI_API_KEY?.trim());
    res.json({ available: configured });
  });

  app.post('/api/gemini/teacher-assist', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        available: false,
        error: 'GEMINI_API_KEY_NOT_CONFIGURED',
        message: 'خدمة التوليد عبر Gemini غير مضبوطة على الخادم حالياً (GEMINI_API_KEY غير متوفر).',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const taskType = body?.taskType as TeacherAiTask;
    if (!ALLOWED_TASKS.has(taskType)) {
      res.status(400).json({ error: 'INVALID_TASK', message: 'نوع الأداة المطلوبة غير صالح.' });
      return;
    }

    const lang = body?.lang === 'en' ? 'en' : 'ar';
    const lessonTitle = sanitizeShortText(body?.lessonTitle, 140) || 'الحموض والقواعد';
    const dokLevel =
      body?.dokLevel === 'DOK 1' || body?.dokLevel === 'DOK 2' || body?.dokLevel === 'DOK 3'
        ? body.dokLevel
        : 'DOK 2';
    const count = Math.max(1, Math.min(5, Number(body?.count) || 3));
    const anonymousSummary = sanitizeShortText(body?.anonymousSummary, 400);
    const notes = sanitizeShortText(body?.notes, 280);

    const systemInstruction =
      lang === 'ar'
        ? 'أنت خبير مناهج كيمياء للمرحلة الثانوية تساعد المعلم عمر فرج الله في إعداد محتوى علمي دقيق حول الحموض والقواعد. أجب بالعربية الفصحى الواضحة بصيغة JSON مطابقة للمخطط فقط، دون تضمين أي بيانات شخصية للطلبة.'
        : 'You are an expert high-school chemistry curriculum designer assisting teacher Omar Farajallah on Acids & Bases. Return clear educational JSON matching the schema without any student personal data.';

    const prompt = [
      `Task: ${taskType}`,
      `Lesson/Topic: ${lessonTitle}`,
      `DOK Level: ${dokLevel}`,
      `Items requested: ${count}`,
      anonymousSummary ? `Aggregate class metrics (anonymized, no PII): ${anonymousSummary}` : '',
      notes ? `Teacher guidance: ${notes}` : '',
      taskType === 'questions'
        ? 'Generate multiple-choice or concept questions with 4 options, exact correctIndex (0-3), scientific explanation, and DOK classification. Mark reviewRequired=true.'
        : taskType === 'worksheet'
          ? 'Generate a structured classroom worksheet with title, learning goal, and numbered items for student practice.'
          : taskType === 'differentiated'
            ? 'Generate differentiated learning activities tailored specifically to the requested DOK level without exposing DOK tier numbers inside student-facing instructions.'
            : taskType === 'remedial'
              ? 'Propose targeted remedial and enrichment learning activities addressing common chemistry misconceptions.'
              : taskType === 'feedback'
                ? 'Draft constructive, encouraging individualized teacher feedback templates aligned to the metric trend.'
                : taskType === 'common-errors'
                  ? 'Identify likely student misconceptions and common errors in this topic with quick diagnostic checks.'
                  : 'Summarize overall class performance trends and suggest a concrete instructional action plan.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    dokLevel: { type: Type.STRING },
                    activityText: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        available: true,
        reviewRequired: true,
        result: parsed,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gemini request failed';
      res.status(502).json({
        available: true,
        error: 'GEMINI_UPSTREAM_ERROR',
        message: `تعذر إتمام التوليد من Gemini: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use('/Chemistry', express.static(distDir));
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Acid-Base World server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
