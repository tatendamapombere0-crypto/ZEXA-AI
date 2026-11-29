import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { KnowledgeChunk } from '../types';
import { KnowledgeStore } from '../lib/knowledgeStore';
import { StorageManager } from '../lib/storage';
import { StudyDiagram, DiagramId } from './StudyDiagrams';
import { MarkdownArticle } from './MarkdownArticle';
import { formatMathNotation } from '../lib/mathFormatter';
import { SbpBuilderWorkspace } from './SbpBuilderWorkspace';

interface StudyPackViewProps {
  contentLevel: string;
  country?: string;
  onAskZexa?: (question: string) => void;
  onRevisionUpdated?: () => void;
}

export const StudyPackView: React.FC<StudyPackViewProps> = ({
  contentLevel,
  country = 'Zimbabwe',
  onAskZexa,
  onRevisionUpdated
}) => {
  const isZim = StorageManager.isZimbabweAccount(country);
  const isBw = StorageManager.isBotswanaAccount(country);
  const isZa = StorageManager.isSouthAfricaAccount(country);
  const isNg = StorageManager.isNigeriaAccount(country);
  const isKe = StorageManager.isKenyaAccount(country);
  const isZm = StorageManager.isZambiaAccount(country);
  const hasPack = StorageManager.hasCountryCurriculumPack(country);

  const [workspaceMode, setWorkspaceMode] = useState<'notes' | 'sbp'>('notes');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [topics, setTopics] = useState<KnowledgeChunk[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<KnowledgeChunk | null>(null);
  const [loading, setLoading] = useState(true);
  const [hydratedContentMap, setHydratedContentMap] = useState<Record<string, string>>({});
  const [hydratingTopicId, setHydratingTopicId] = useState<string | null>(null);
  const hydratedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if ((!isZim || contentLevel === 'Tertiary') && workspaceMode === 'sbp') {
      setWorkspaceMode('notes');
    }
  }, [isZim, contentLevel, workspaceMode]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setLoading(true);
      setSelectedTopic(null);
      const subList = await KnowledgeStore.getSubjects(contentLevel, country);
      if (cancelled) return;
      setSubjects(subList);
      if (subList.length > 0) {
        setSelectedSubject(subList[0]);
      } else {
        setSelectedSubject(null);
        setTopics([]);
      }
      setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [contentLevel, country]);

  useEffect(() => {
    let cancelled = false;
    async function loadSubjectTopics() {
      if (!selectedSubject) return;
      setLoading(true);
      const chunkList = await KnowledgeStore.getTopics(contentLevel, selectedSubject, country);
      if (cancelled) return;
      setTopics(chunkList);
      setLoading(false);
    }
    loadSubjectTopics();
    return () => {
      cancelled = true;
    };
  }, [selectedSubject, contentLevel, country]);

  useEffect(() => {
    let cancelled = false;
    async function hydrateSelectedTopic() {
      if (!selectedTopic || !selectedTopic.assetFile || typeof selectedTopic.assetIdx !== 'number') {
        setHydratingTopicId((prev) => (prev === null ? prev : null));
        return;
      }
      const cacheKey = `${country}:${selectedTopic.id}`;
      if (hydratedIdsRef.current.has(cacheKey)) {
        setHydratingTopicId((prev) => (prev === null ? prev : null));
        return;
      }
      setHydratingTopicId(selectedTopic.id);
      const loaded = await KnowledgeStore.loadAssetFileContent(
        selectedTopic.assetFile,
        selectedTopic.assetIdx,
        selectedTopic.content
      );
      if (cancelled) return;
      const sanitizedLoaded = KnowledgeStore.sanitizeChunkForCountry(
        { ...selectedTopic, content: loaded || selectedTopic.content },
        isZim,
        isBw,
        isZa,
        isNg,
        isKe,
        isZm
      ).content;
      hydratedIdsRef.current.add(cacheKey);
      setHydratedContentMap((prev) => ({
        ...prev,
        [selectedTopic.id]: sanitizedLoaded
      }));
      setHydratingTopicId(null);
    }
    hydrateSelectedTopic();
    return () => {
      cancelled = true;
    };
  }, [selectedTopic, country, isZim, isBw, isZa, isNg, isKe, isZm]);

  const currentTopicIndex = selectedTopic
    ? topics.findIndex((t) => t.id === selectedTopic.id)
    : -1;
  const prevTopic = currentTopicIndex > 0 ? topics[currentTopicIndex - 1] : null;
  const nextTopic =
    currentTopicIndex >= 0 && currentTopicIndex < topics.length - 1
      ? topics[currentTopicIndex + 1]
      : null;

  if (!hasPack) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 pb-28 animate-fadeIn">
        <div className="p-10 rounded-2xl bg-slate-900/60 border border-white/[0.08] min-h-[220px] flex flex-col items-center justify-center text-center space-y-2">
          <BookOpen className="w-6 h-6 text-slate-400" />
          <p className="text-sm font-medium text-slate-400">
            No study notes available for {country} yet.
          </p>
        </div>
      </div>
    );
  }

  const isZimSbpLevel = isZim && contentLevel !== 'Tertiary';
  const isSbpView = isZimSbpLevel && !selectedTopic && workspaceMode === 'sbp';

  return (
    <div className={`${isSbpView ? 'max-w-6xl' : 'max-w-4xl'} mx-auto px-4 py-5 pb-28 animate-fadeIn`}>
      {isZimSbpLevel && !selectedTopic && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Study Pack Mode"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0e1628] border border-white/[0.08]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={workspaceMode === 'notes'}
              onClick={() => setWorkspaceMode('notes')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                workspaceMode === 'notes'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/35'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Syllabus Notes
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workspaceMode === 'sbp'}
              onClick={() => setWorkspaceMode('sbp')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                workspaceMode === 'sbp'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/35'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              HBC Ready Projects
            </button>
          </div>
          <span className="text-xs text-slate-400">
            ZIMSEC Heritage-Based Curriculum · 20% SBP + 80% Exam
          </span>
        </div>
      )}

      {isSbpView ? (
        <SbpBuilderWorkspace
          contentLevel={contentLevel}
          country={country}
          onAskZexa={onAskZexa}
          onRevisionUpdated={onRevisionUpdated}
        />
      ) : selectedTopic ? (
        <div className="space-y-4">
          {/* Minimal Back & Topic Counter Bar */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelectedTopic(null)}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-300 hover:text-cyan-300 transition-colors py-1.5 px-2 -ml-2 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{selectedTopic.subject}</span>
            </button>

            {currentTopicIndex >= 0 && (
              <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                {currentTopicIndex + 1} / {topics.length}
              </span>
            )}
          </div>

          {/* Clean Topic Notes + Combined Diagram Section */}
          <article className="rounded-2xl bg-slate-900/70 border border-white/[0.08] p-5 sm:p-7">
            <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight pb-4 mb-5 border-b border-white/[0.08]">
              {formatMathNotation(selectedTopic.topic)}
            </h2>

            <div>
              {hydratingTopicId === selectedTopic.id && !hydratedContentMap[selectedTopic.id] ? (
                <div className="space-y-3">
                  <p className="text-xs font-mono text-cyan-400">Loading full notes...</p>
                  <MarkdownArticle content={selectedTopic.content} />
                </div>
              ) : (
                <MarkdownArticle
                  content={hydratedContentMap[selectedTopic.id] || selectedTopic.content}
                />
              )}
            </div>

            {selectedTopic.hasVisual && selectedTopic.diagramId && (
              <section
                aria-label="Topic diagram"
                className="mt-7 pt-6 border-t border-white/[0.08] space-y-3"
              >
                <h3 className="text-sm font-bold text-slate-200 tracking-tight">
                  Diagram
                </h3>
                <StudyDiagram
                  diagramId={selectedTopic.diagramId as DiagramId}
                  caption={selectedTopic.visualCaption || selectedTopic.summary}
                  isZim={isZim}
                />
              </section>
            )}

            {/* Simple Previous / Next Navigation */}
            <div className="mt-7 pt-5 border-t border-white/[0.08] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => prevTopic && setSelectedTopic(prevTopic)}
                disabled={!prevTopic}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] disabled:opacity-35 disabled:pointer-events-none text-xs sm:text-sm font-semibold text-slate-200 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() => nextTopic && setSelectedTopic(nextTopic)}
                disabled={!nextTopic}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] disabled:opacity-35 disabled:pointer-events-none text-xs sm:text-sm font-semibold text-slate-200 transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Subject Tabs */}
          <div
            role="tablist"
            aria-label="Subjects"
            className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1"
          >
            {subjects.map((subj) => (
              <button
                key={subj}
                type="button"
                role="tab"
                aria-selected={selectedSubject === subj}
                onClick={() => setSelectedSubject(subj)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${
                  selectedSubject === subj
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                    : 'bg-white/[0.03] text-slate-400 hover:text-slate-200 border border-white/[0.06]'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          {/* Clean Notes List for Selected Subject */}
          {loading ? (
            <div className="py-14 text-center text-xs font-mono text-cyan-400">
              Loading notes...
            </div>
          ) : topics.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-slate-900/60 border border-white/[0.08] text-slate-400 text-sm">
              No notes available for {selectedSubject || 'this subject'}.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {topics.map((topic, index) => (
                <button
                  key={`${topic.id}_${index}`}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className="text-left rounded-2xl bg-slate-900/65 hover:bg-slate-900/90 border border-white/[0.08] hover:border-cyan-500/40 p-4 sm:p-5 transition-colors flex flex-col justify-between gap-2 group"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-white text-sm sm:text-base group-hover:text-cyan-200 transition-colors line-clamp-2">
                      {formatMathNotation(topic.topic)}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {formatMathNotation((topic.summary || topic.content).replace(/[#*`>]+/g, '').replace(/\s+/g, ' ').trim())}
                    </p>
                  </div>
                  {topic.hasVisual && topic.diagramId && (
                    <span className="text-[11px] font-medium text-cyan-400/90">
                      Includes diagram
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
