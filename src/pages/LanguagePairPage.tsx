import { getPairTestCopy } from '@/shared/i18n/pair-tests';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getLanguagePair, type LanguagePair } from '@/entities/language-pair/api';
import { getPairColorStyles } from '@/entities/language-pair/colors';
import { getLanguages, type Language } from '@/entities/language/api';
import { deleteTopic, getTopics, type Topic } from '@/entities/topic/api';
import { CreateTopicForm } from '@/features/topic/create/CreateTopicForm';
import { EditTopicForm } from '@/features/topic/edit/EditTopicForm';
import { getLanguageName } from '@/shared/i18n/language-names';
import { cn } from '@/lib/utils';
import { TopicList } from '@/widgets/topics/TopicList';

export function LanguagePairPage() {
  const { pairId } = useParams();
  const { language: appLanguage, t } = useAppLanguage();

  const [languagePair, setLanguagePair] = useState<LanguagePair | null>(null);
  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editFormAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!editingTopic) return;
    const frame = window.requestAnimationFrame(() => {
      editFormAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [editingTopic]);

  useEffect(() => {
    if (!pairId) {
      return;
    }

    const currentPairId = pairId;

    async function loadData() {
      try {
        const [pair, languagesData, topicsData] = await Promise.all([
          getLanguagePair(currentPairId),
          getLanguages(),
          getTopics(currentPairId),
        ]);

        setLanguagePair(pair);
        setLanguages(languagesData);
        setTopics(topicsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : t.errors.loadPair);
      }
    }

    void loadData();
  }, [pairId, t.errors.loadPair]);

  if (!pairId) {
    return (
      <main className="bg-background py-6 sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link to="/app/library" className="text-sm text-muted-foreground hover:text-foreground">
            ← {t.common.back}
          </Link>
          <p className="mt-6 text-destructive">{t.languagePairs.notFound}</p>
        </div>
      </main>
    );
  }

  if (error && !languagePair) {
    return (
      <main className="bg-background py-6 sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link to="/app/library" className="text-sm text-muted-foreground hover:text-foreground">
            ← {t.common.back}
          </Link>
          <p className="mt-6 text-destructive">{error}</p>
        </div>
      </main>
    );
  }

  if (!languagePair || !languages || !topics) {
    return (
      <main className="bg-background py-6 sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">{t.common.loading}</div>
      </main>
    );
  }

  const sourceLanguage = languages.find(
    (language) => language.id === languagePair.source_language_id,
  );
  const targetLanguage = languages.find(
    (language) => language.id === languagePair.target_language_id,
  );

  const sourceLanguageName =
    languagePair.source_language_custom?.trim() ||
    (sourceLanguage
      ? getLanguageName(sourceLanguage.code, appLanguage, sourceLanguage.name)
      : t.common.unknown);
  const targetLanguageName =
    languagePair.target_language_custom?.trim() ||
    (targetLanguage
      ? getLanguageName(targetLanguage.code, appLanguage, targetLanguage.name)
      : t.common.unknown);

  const pairColor = getPairColorStyles(languagePair);
  const hasTopics = topics.length > 0;
  const showCreateForm = !hasTopics || isCreateFormOpen;

  function handleTopicCreated(topic: Topic) {
    setTopics((current) => (current ? [...current, topic] : [topic]));
    setIsCreateFormOpen(false);
  }

  function handleTopicUpdated(updatedTopic: Topic) {
    setTopics((current) =>
      current
        ? current.map((topic) => (topic.id === updatedTopic.id ? updatedTopic : topic))
        : [updatedTopic],
    );
    setEditingTopic(null);
  }

  async function handleTopicDelete(topic: Topic) {
    const confirmed = window.confirm(
      `${t.confirmations.deleteTopicTitle}\n\n${topic.name}\n\n${t.confirmations.deleteTopic}`,
    );

    if (!confirmed) {
      return;
    }

    setError(null);

    try {
      await deleteTopic(topic.id);
      setTopics((current) =>
        current ? current.filter((currentTopic) => currentTopic.id !== topic.id) : [],
      );

      if (editingTopic?.id === topic.id) {
        setEditingTopic(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.deleteTopic);
    }
  }

  return (
    <main className={cn('flex-1 py-6 sm:py-8', pairColor.pageBackground)}>
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <Link
          to="/app/library"
          className="inline-flex min-h-11 items-center text-sm font-medium text-brand hover:text-brand/80"
        >
          ← {t.common.back}
        </Link>

        <div className="mt-3 sm:mt-6">
          <h1
            className={cn(
              'wrap-break-word text-2xl font-bold tracking-tight sm:text-3xl',
              pairColor.text,
            )}
          >
            {languagePair.name}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {sourceLanguageName} {' → '} {targetLanguageName}
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={`/app/pair/${pairId}/test`}
            className="mb-3 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-center font-semibold text-brand-foreground"
          >
            {getPairTestCopy(appLanguage).title}
          </Link>
          <Link
            to={`/app/pair/${pairId}/dictionary`}
            className={cn(
              'inline-flex min-h-11 w-full items-center justify-center rounded-lg border px-4 text-sm font-semibold transition-colors hover:opacity-80 sm:w-auto',
              pairColor.badge,
            )}
          >
            {t.vocabulary.openDictionary}
          </Link>
        </div>

        {showCreateForm && (
          <div className="mt-6 sm:mt-8">
            <CreateTopicForm
              languagePairId={pairId}
              pairColorKey={languagePair.color_key}
              onCreated={handleTopicCreated}
              onError={setError}
              onCancel={hasTopics ? () => setIsCreateFormOpen(false) : undefined}
            />
          </div>
        )}

        {editingTopic && (
          <div ref={editFormAnchorRef} className="scroll-mt-20">
            <EditTopicForm
              key={editingTopic.id}
              topic={editingTopic}
              pairColorKey={languagePair.color_key}
              onUpdated={handleTopicUpdated}
              onCancel={() => setEditingTopic(null)}
              onError={setError}
            />
          </div>
        )}

        {hasTopics && (
          <TopicList
            topics={topics}
            pairColorKey={languagePair.color_key}
            onAdd={
              !isCreateFormOpen
                ? () => {
                    setEditingTopic(null);
                    setIsCreateFormOpen(true);
                  }
                : undefined
            }
            onEdit={(topic) => {
              setIsCreateFormOpen(false);
              setEditingTopic(topic);
            }}
            onDelete={handleTopicDelete}
          />
        )}
      </div>
    </main>
  );
}
