import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env';
import { IAIVerification } from '../models/Deed';

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Environment: ['tree', 'plant', 'sapling', 'water', 'garden', 'green', 'eco', 'environment', 'recycle'],
  Cleanliness: ['clean', 'beach', 'river', 'trash', 'waste', 'garbage', 'litter', 'campus', 'sweep'],
  Education: ['teach', 'student', 'child', 'children', 'book', 'school', 'tutor', 'class', 'study'],
  'Elderly Care': ['elderly', 'senior', 'old', 'grandparent', 'help', 'care', 'wheelchair', 'home'],
  'Health & Blood Donation': ['blood', 'donate', 'donation', 'hospital', 'health', 'medical', 'camp', 'doctor'],
  'Food Distribution': ['food', 'meal', 'donate', 'distribute', 'hungry', 'pack', 'lunch', 'dinner', 'drive'],
  'Emergency Support': ['emergency', 'rescue', 'aid', 'help', 'relief', 'urgent', 'first aid'],
  Community: ['volunteer', 'community', 'help', 'support', 'service', 'group', 'drive'],
};

function heuristicScreening(title: string, description: string, category: string): IAIVerification {
  const text = `${title} ${description}`.toLowerCase();
  const keywords = CATEGORY_KEYWORDS[category] || CATEGORY_KEYWORDS.Community;
  const matched = keywords.filter((kw) => text.includes(kw));
  const detailScore = Math.min(1, description.trim().split(/\s+/).length / 18);
  const relevanceRatio = Math.min(1, matched.length / 2);

  const isRelevant = matched.length >= 1 || detailScore >= 0.6;
  const isSuspicious = /test|fake|meme|selfie|random|asdf/.test(text) || description.trim().length < 12;
  const confidence = Number(Math.max(0.35, Math.min(0.92, 0.45 + relevanceRatio * 0.25 + detailScore * 0.22 - (isSuspicious ? 0.3 : 0))).toFixed(2));
  const fakeProbability = Number(Math.max(0.06, Math.min(0.88, isSuspicious ? 0.72 : 1 - confidence * 0.85)).toFixed(2));

  return {
    provider: 'local-fallback',
    isRelevant,
    hasVisualEvidence: !isSuspicious,
    isSuspicious,
    confidence,
    fakeProbability,
    caption: `Submitted image proof for "${title}" (${category}). Set GEMINI_API_KEY in environment variables for live vision captioning.`,
    summary: isSuspicious
      ? 'Flagged for admin review due to brief or suspicious description (local screening fallback).'
      : `Initial text/metadata screening passed (${matched.length} category keyword match${matched.length === 1 ? '' : 'es'}). Human review recommended for high-value awards.`,
    checkedAt: new Date(),
  };
}

export async function analyzeDeedWithAI(params: {
  buffer: Buffer;
  mimeType: string;
  title: string;
  description: string;
  category: string;
}): Promise<IAIVerification> {
  if (!env.GEMINI_API_KEY) {
    return heuristicScreening(params.title, params.description, params.category);
  }

  try {
    const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: env.GEMINI_MODEL });

    const prompt = [
      'You are an initial AI screening assistant for GoodDeeds+, a student social impact platform.',
      'Analyze the attached photo alongside the claimed good deed below.',
      'Important: AI screening is an initial filter, NOT absolute proof.',
      `Title: ${params.title}`,
      `Category: ${params.category}`,
      `Description: ${params.description}`,
      'Return ONLY a valid JSON object with these exact keys:',
      '{',
      '  "isRelevant": boolean,',
      '  "hasVisualEvidence": boolean,',
      '  "isSuspicious": boolean,',
      '  "confidence": number (0 to 1),',
      '  "fakeProbability": number (0 to 1),',
      '  "caption": string (one concise sentence describing what is visible in the image),',
      '  "summary": string (one concise screening recommendation sentence)',
      '}',
    ].join('\n');

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: params.buffer.toString('base64'),
          mimeType: params.mimeType,
        },
      },
    ]);

    const raw = result.response.text().trim();
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      provider: 'gemini',
      isRelevant: Boolean(parsed.isRelevant),
      hasVisualEvidence: Boolean(parsed.hasVisualEvidence),
      isSuspicious: Boolean(parsed.isSuspicious),
      confidence: Number(Math.max(0, Math.min(1, Number(parsed.confidence ?? 0.5))).toFixed(2)),
      fakeProbability: Number(Math.max(0, Math.min(1, Number(parsed.fakeProbability ?? 0.5))).toFixed(2)),
      caption: String(parsed.caption || 'AI vision caption generated.'),
      summary: String(parsed.summary || 'Gemini initial screening completed.'),
      checkedAt: new Date(),
    };
  } catch (err) {
    console.warn('[Gemini] Falling back to local screening:', (err as Error).message);
    return heuristicScreening(params.title, params.description, params.category);
  }
}

export function determineInitialStatus(verification: IAIVerification): 'approved' | 'pending' | 'rejected' {
  if (verification.isSuspicious && verification.fakeProbability >= 0.75) {
    return 'pending';
  }
  if (verification.isRelevant && verification.hasVisualEvidence && !verification.isSuspicious && verification.confidence >= 0.78 && verification.fakeProbability <= 0.28) {
    return 'approved';
  }
  return 'pending';
}
