import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type RequestBody = {
  sourceText?: string;
  sourceLanguage?: string;
  targetLanguage?: string;
  contextText?: string | null;
  pronunciationLocale?: string | null;
  regenerate?: boolean;
};

type LanguageDetail = {
  label: string;
  value: string;
};

type Suggestion = {
  learningText: string;
  translation: string;
  meaning: string;
  partOfSpeech: string;
  transcription: string;
  example: string;
  exampleTranslation: string;
  languageDetails: LanguageDetail[];
  confidence: 'high' | 'medium' | 'low';
  notes: string;
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function clean(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function cleanLanguageDetails(value: unknown): LanguageDetail[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .flatMap((item) => {
      if (!item || typeof item !== 'object') {
        return [];
      }

      const record = item as Record<string, unknown>;
      const label = clean(record.label, 80);
      const detailValue = clean(record.value, 220);

      if (!label || !detailValue) {
        return [];
      }

      return [{ label, value: detailValue }];
    })
    .slice(0, 6);
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
  const geminiModel = Deno.env.get('GEMINI_MODEL') || 'gemini-3.5-flash-lite';
  const authorization = request.headers.get('Authorization');

  if (!supabaseUrl || !supabaseAnonKey || !authorization) {
    return jsonResponse({ error: 'Not authenticated' }, 401);
  }

  if (!geminiApiKey) {
    return jsonResponse({ code: 'not_configured', error: 'Gemini is not configured' }, 503);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false },
  });

  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return jsonResponse({ error: 'Not authenticated' }, 401);
  }

  let body: RequestBody;

  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const sourceText = clean(body.sourceText, 180);
  const sourceLanguage = clean(body.sourceLanguage, 80);
  const targetLanguage = clean(body.targetLanguage, 80);
  const contextText = clean(body.contextText, 800);
  const pronunciationLocale = body.pronunciationLocale === 'en-GB' || body.pronunciationLocale === 'en-US'
    ? body.pronunciationLocale
    : null;
  const regenerate = body.regenerate === true;

  if (!sourceText || !sourceLanguage || !targetLanguage) {
    return jsonResponse({ error: 'Word and language pair are required' }, 400);
  }

  const { data: quotaRows, error: quotaError } = await supabase.rpc('consume_ai_quota', {
    p_max_requests: 60,
  });

  if (quotaError) {
    console.error('AI quota error', quotaError);
    return jsonResponse({ error: 'Could not check AI quota' }, 500);
  }

  const quota = Array.isArray(quotaRows) ? quotaRows[0] : quotaRows;

  if (!quota?.allowed) {
    return jsonResponse({ code: 'quota', error: 'Daily AI limit reached' }, 429);
  }

  const prompt = [
    'You are a precise vocabulary assistant for a language-learning app.',
    `The user is learning: ${sourceLanguage}.`,
    `Their reference/translation language is: ${targetLanguage}.`,
    `Learning word or phrase: ${sourceText}`,
    contextText ? `Real context supplied by the user: ${contextText}` : 'No real context was supplied.',
    '',
    'Infer the intended sense from the real context when one exists.',
    regenerate
      ? 'This is a regeneration request. Produce a fresh alternative response. Keep factual translation accuracy, but deliberately vary the learner-friendly meaning wording and use a clearly different natural example sentence when possible.'
      : 'This is the first suggestion for this word.',
    'First determine partOfSpeech for the intended sense. Then produce learningText: the clean dictionary-style form that should be saved as the learning item.',
    `learningText must stay in ${sourceLanguage}; never translate it. Preserve the user's spelling and capitalization unless a small correction is clearly needed.`,
    'When the learning language uses articles and an article is useful for memorizing a noun, include the correct article in learningText. Do this only after deciding that the item is a noun.',
    'For English: prefix a or an only for a singular countable common noun or noun phrase. Choose a/an by pronunciation, not spelling (for example, an hour but a university). Do not add an article to verbs, adjectives, adverbs, proper nouns, plural nouns, uncountable nouns, phrasal verbs, idioms, or complete phrases. Keep an already correct article and correct an incorrect one.',
    'For other article-using languages, include the conventional gender/number article when it is genuinely useful in a dictionary learning item. Do not force an article in languages or constructions where it is unnatural.',
    `translation: a concise natural translation into ${targetLanguage}.`,
    `meaning: a short learner-friendly explanation of this sense in ${sourceLanguage}, the language the user is learning. Explain it simply in the learning language; do not translate the explanation into ${targetLanguage}.`,
    'partOfSpeech: return exactly one of these canonical English labels: noun, verb, adjective, adverb, pronoun, preposition, conjunction, interjection, article, numeral, phrase, phrasal verb, idiom, other.',
    pronunciationLocale === 'en-GB'
      ? 'transcription: a concise standard British English IPA transcription. Use a modern non-rhotic British pronunciation and include IPA slashes. If reliable IPA is not available, return an empty string.'
      : pronunciationLocale === 'en-US'
        ? 'transcription: a concise standard General American English IPA transcription. Use a rhotic American pronunciation and include IPA slashes. If reliable IPA is not available, return an empty string.'
        : `transcription: a concise standard IPA transcription for the learning word or phrase in ${sourceLanguage}. Include IPA slashes, for example /ˈæp.əl/. If reliable IPA is not available, return an empty string.`,
    `example: one short natural example sentence in ${sourceLanguage} using the same sense. This is a generated learning example, not the user's encounter context.`,
    `exampleTranslation: a natural translation of that example into ${targetLanguage}.`,
    `languageDetails: return 0 to 4 short, reliable, genuinely useful language-specific facts for this exact word or phrase. Each item has {label, value}. Write BOTH label and value in ${sourceLanguage}. Do not repeat translation, meaning, part of speech, transcription, or the example. Only include facts that matter for this word. Examples of useful facts: German noun article/gender and plural; English irregular past/past participle or irregular plural/countability; Romance noun gender; Slavic noun gender or verb aspect; Japanese reading; Chinese measure word; Irish noun gender/genitive; Arabic root or irregular plural. Do not invent facts and do not output full conjugation tables. Return an empty array when there is nothing useful to add.`,
    'confidence: high, medium, or low.',
    `notes: a brief note in ${targetLanguage} only when the word is ambiguous, register-sensitive, irregular, or the context matters. Otherwise return an empty string.`,
    'Do not include markdown. Return only the JSON required by the response schema.',
  ].join('\n');

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: regenerate ? 0.7 : 0.2,
          maxOutputTokens: 950,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              learningText: { type: 'STRING' },
              translation: { type: 'STRING' },
              meaning: { type: 'STRING' },
              partOfSpeech: { type: 'STRING', enum: ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'article', 'numeral', 'phrase', 'phrasal verb', 'idiom', 'other'] },
              transcription: { type: 'STRING' },
              example: { type: 'STRING' },
              exampleTranslation: { type: 'STRING' },
              languageDetails: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    label: { type: 'STRING' },
                    value: { type: 'STRING' },
                  },
                  required: ['label', 'value'],
                },
              },
              confidence: { type: 'STRING', enum: ['high', 'medium', 'low'] },
              notes: { type: 'STRING' },
            },
            required: ['learningText', 'translation', 'meaning', 'partOfSpeech', 'transcription', 'example', 'exampleTranslation', 'languageDetails', 'confidence', 'notes'],
          },
        },
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Gemini error', response.status, errorText);
    return jsonResponse({ error: 'AI provider request failed' }, 502);
  }

  const gemini = await response.json();
  const text = gemini?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (typeof text !== 'string') {
    return jsonResponse({ error: 'AI provider returned no suggestion' }, 502);
  }

  let rawSuggestion: unknown;

  try {
    rawSuggestion = JSON.parse(text);
  } catch {
    return jsonResponse({ error: 'AI provider returned invalid JSON' }, 502);
  }

  if (!rawSuggestion || typeof rawSuggestion !== 'object') {
    return jsonResponse({ error: 'AI provider returned an invalid suggestion' }, 502);
  }

  const raw = rawSuggestion as Record<string, unknown>;
  const rawConfidence = clean(raw.confidence, 16);
  const confidence: Suggestion['confidence'] = rawConfidence === 'high' || rawConfidence === 'medium'
    ? rawConfidence
    : 'low';

  const suggestion: Suggestion = {
    learningText: clean(raw.learningText, 180) || sourceText,
    translation: clean(raw.translation, 300),
    meaning: clean(raw.meaning, 600),
    partOfSpeech: clean(raw.partOfSpeech, 40),
    transcription: clean(raw.transcription, 160),
    example: clean(raw.example, 700),
    exampleTranslation: clean(raw.exampleTranslation, 700),
    languageDetails: cleanLanguageDetails(raw.languageDetails),
    confidence,
    notes: clean(raw.notes, 500),
  };

  if (!suggestion.translation) {
    return jsonResponse({ error: 'AI provider returned an empty translation' }, 502);
  }

  return jsonResponse({ suggestion, remaining: quota.remaining });
});
