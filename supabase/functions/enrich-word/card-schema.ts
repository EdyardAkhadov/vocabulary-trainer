export const cardSchema = {
  type: 'object', additionalProperties: false,
  properties: {
    baseForm: { type: 'string' },
    nounType: { type: 'string', enum: ['singular-countable', 'uncountable', 'plural', 'proper', 'none'] },
    verbForm: { type: 'string', enum: ['infinitive', 'modal', 'none'] },
    initialSound: { type: 'string', enum: ['vowel', 'consonant', 'none'] },
    senses: { type: 'array', items: { type: 'object', additionalProperties: false, properties: { translation: { type: 'string' }, description: { type: 'string' } }, required: ['translation', 'description'] } },
    availableParts: { type: 'array', items: { type: 'string', enum: ['noun', 'verb'] } },
    learningText: { type: 'string' },
    translation: { type: 'string' },
    meaning: { type: 'string' },
    partOfSpeech: { type: 'string', enum: ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'article', 'numeral', 'phrase', 'phrasal verb', 'idiom', 'other'] },
    transcription: { type: 'string' },
    example: { type: 'string' },
    exampleTranslation: { type: 'string' },
    languageDetails: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        properties: {
          label: { type: 'string' },
          value: { type: 'string' },
        },
        required: ['label', 'value'],
      },
    },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    notes: { type: 'string' },
  },
  required: ['senses', 'baseForm', 'nounType', 'verbForm', 'initialSound', 'availableParts', 'learningText', 'translation', 'meaning', 'partOfSpeech', 'transcription', 'example', 'exampleTranslation', 'languageDetails', 'confidence', 'notes'],
};
