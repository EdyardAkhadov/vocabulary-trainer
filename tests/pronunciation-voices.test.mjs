import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveSpeechLocale, selectPronunciationVoice } from '../src/shared/speech/pronunciation.ts';

test('custom names and catalog tags resolve independently of the UI and stale English accents', () => {
  assert.equal(resolveSpeechLocale(null, '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430'), 'uk-UA');
  assert.equal(resolveSpeechLocale('de', null, 'en-US'), 'de-DE');
  assert.equal(resolveSpeechLocale('pt_BR'), 'pt-BR');
  assert.equal(resolveSpeechLocale(null, 'Unknown custom name', 'en-GB'), undefined);
});

test('prefer exact voices, allow same-language alternatives and reject wrong languages or explicit accents', () => {
  const pick = (tag, strict = false) => selectPronunciationVoice(['en-US','fr-CA','fr_FR','uk-UA'], v => v, tag, strict);
  assert.equal(pick('fr-FR'), 'fr_FR');
  assert.equal(pick('fr-BE'), 'fr-CA');
  assert.equal(pick('en-GB', true), undefined);
  assert.equal(pick('en-GB'), 'en-US');
  assert.equal(pick('ga-IE'), undefined);
  assert.equal(pick(undefined), undefined);
  assert.equal(selectPronunciationVoice([], v => v, 'uk-UA'), undefined);
});
