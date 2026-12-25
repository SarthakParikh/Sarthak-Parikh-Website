import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import initialCatalogJson from '@/data/lmsCatalog.json';
import { Lesson, LmsCatalog, Track } from '@/types/lms';
import { slugify } from '@/utils/youtube';

const CATALOG_STORAGE_KEY = 'learn_sarthakparikh_catalog_v1';
const PROGRESS_STORAGE_KEY = 'learn_sarthakparikh_progress_v1';

const REPO_CATALOG = initialCatalogJson as LmsCatalog;

interface LmsContextValue {
  catalog: LmsCatalog;
  repoCatalog: LmsCatalog;
  hasUnsavedRepoChanges: boolean;
  completedLessonIds: string[];
  toggleLessonCompleted: (lessonId: string) => void;
  addTrack: (track: Omit<Track, 'id' | 'slug' | 'order'>) => Track;
  updateTrack: (id: string, updates: Partial<Omit<Track, 'id'>>) => void;
  deleteTrack: (id: string) => void;
  moveTrack: (id: string, direction: 'up' | 'down') => void;
  addLesson: (lesson: Omit<Lesson, 'id' | 'slug' | 'order' | 'publishedAt' | 'updatedAt'>) => Lesson;
  updateLesson: (id: string, updates: Partial<Omit<Lesson, 'id'>>) => void;
  deleteLesson: (id: string) => void;
  duplicateLesson: (id: string) => Lesson | null;
  moveLesson: (id: string, direction: 'up' | 'down') => void;
  toggleLessonStatus: (id: string) => void;
  importCatalog: (next: LmsCatalog) => { ok: boolean; error?: string };
  resetCatalogToRepo: () => void;
  exportCatalogJson: () => string;
}

const LmsContext = createContext<LmsContextValue | null>(null);

function normalizeOrders(catalog: LmsCatalog): LmsCatalog {
  const sortedTracks = [...catalog.tracks]
    .sort((a, b) => a.order - b.order)
    .map((track, idx) => ({ ...track, order: idx }));

  const lessonsByTrack = new Map<string, Lesson[]>();
  for (const lesson of catalog.lessons) {
    const arr = lessonsByTrack.get(lesson.trackId) ?? [];
    arr.push(lesson);
    lessonsByTrack.set(lesson.trackId, arr);
  }

  const normalizedLessons: Lesson[] = [];
  for (const track of sortedTracks) {
    const group = (lessonsByTrack.get(track.id) ?? []).sort((a, b) => a.order - b.order);
    group.forEach((lesson, idx) => {
      normalizedLessons.push({ ...lesson, order: idx });
    });
  }

  // Keep any orphaned lessons safely attached to first track if any exist
  const validTrackIds = new Set(sortedTracks.map((t) => t.id));
  const fallbackTrackId = sortedTracks[0]?.id;
  if (fallbackTrackId) {
    for (const lesson of catalog.lessons) {
      if (!validTrackIds.has(lesson.trackId)) {
        normalizedLessons.push({
          ...lesson,
          trackId: fallbackTrackId,
          order: normalizedLessons.filter((l) => l.trackId === fallbackTrackId).length,
        });
      }
    }
  }

  return {
    ...catalog,
    tracks: sortedTracks,
    lessons: normalizedLessons,
  };
}

function loadInitialCatalog(): LmsCatalog {
  try {
    const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LmsCatalog;
      if (parsed && Array.isArray(parsed.tracks) && Array.isArray(parsed.lessons)) {
        return normalizeOrders(parsed);
      }
    }
  } catch {
    // Fallback to repository catalog JSON
  }
  return normalizeOrders(REPO_CATALOG);
}

function loadInitialProgress(): string[] {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string');
      }
    }
  } catch {
    // Ignore storage read error
  }
  return [];
}

export function LmsProvider({ children }: { children: React.ReactNode }) {
  const [catalog, setCatalog] = useState<LmsCatalog>(loadInitialCatalog);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(loadInitialProgress);

  useEffect(() => {
    try {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(catalog));
    } catch {
      // Storage quota fallback
    }
  }, [catalog]);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(completedLessonIds));
    } catch {
      // Storage quota fallback
    }
  }, [completedLessonIds]);

  const hasUnsavedRepoChanges = useMemo(() => {
    const currentStripped = JSON.stringify({
      tracks: catalog.tracks,
      lessons: catalog.lessons,
    });
    const repoNormalized = normalizeOrders(REPO_CATALOG);
    const repoStripped = JSON.stringify({
      tracks: repoNormalized.tracks,
      lessons: repoNormalized.lessons,
    });
    return currentStripped !== repoStripped;
  }, [catalog]);

  const touchCatalog = (updater: (prev: LmsCatalog) => LmsCatalog) => {
    setCatalog((prev) =>
      normalizeOrders({
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      })
    );
  };

  const toggleLessonCompleted = (lessonId: string) => {
    setCompletedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  const addTrack = (input: Omit<Track, 'id' | 'slug' | 'order'>): Track => {
    const baseSlug = slugify(input.title) || 'track';
    const newTrack: Track = {
      ...input,
      id: `track-${baseSlug}-${Date.now().toString(36)}`,
      slug: baseSlug,
      order: catalog.tracks.length,
    };
    touchCatalog((prev) => ({
      ...prev,
      tracks: [...prev.tracks, newTrack],
    }));
    return newTrack;
  };

  const updateTrack = (id: string, updates: Partial<Omit<Track, 'id'>>) => {
    touchCatalog((prev) => ({
      ...prev,
      tracks: prev.tracks.map((track) =>
        track.id === id
          ? {
              ...track,
              ...updates,
              slug: updates.title ? slugify(updates.title) || track.slug : track.slug,
            }
          : track
      ),
    }));
  };

  const deleteTrack = (id: string) => {
    touchCatalog((prev) => {
      const remainingTracks = prev.tracks.filter((t) => t.id !== id);
      const remainingLessons = prev.lessons.filter((l) => l.trackId !== id);
      return {
        ...prev,
        tracks: remainingTracks,
        lessons: remainingLessons,
      };
    });
  };

  const moveTrack = (id: string, direction: 'up' | 'down') => {
    touchCatalog((prev) => {
      const ordered = [...prev.tracks].sort((a, b) => a.order - b.order);
      const idx = ordered.findIndex((t) => t.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= ordered.length) return prev;
      const swapped = [...ordered];
      [swapped[idx], swapped[targetIdx]] = [swapped[targetIdx], swapped[idx]];
      return {
        ...prev,
        tracks: swapped.map((t, i) => ({ ...t, order: i })),
      };
    });
  };

  const addLesson = (
    input: Omit<Lesson, 'id' | 'slug' | 'order' | 'publishedAt' | 'updatedAt'>
  ): Lesson => {
    const today = new Date().toISOString().slice(0, 10);
    const baseSlug = slugify(input.title) || 'lesson';
    const trackLessonCount = catalog.lessons.filter((l) => l.trackId === input.trackId).length;
    const newLesson: Lesson = {
      ...input,
      id: `lesson-${baseSlug}-${Date.now().toString(36)}`,
      slug: `${baseSlug}-${Date.now().toString(36).slice(-3)}`,
      order: trackLessonCount,
      publishedAt: today,
      updatedAt: today,
    };
    touchCatalog((prev) => ({
      ...prev,
      lessons: [...prev.lessons, newLesson],
    }));
    return newLesson;
  };

  const updateLesson = (id: string, updates: Partial<Omit<Lesson, 'id'>>) => {
    const today = new Date().toISOString().slice(0, 10);
    touchCatalog((prev) => {
      const existing = prev.lessons.find((l) => l.id === id);
      if (!existing) return prev;
      const movingTrack = updates.trackId && updates.trackId !== existing.trackId;
      const targetOrder = movingTrack
        ? prev.lessons.filter((l) => l.trackId === updates.trackId).length
        : existing.order;

      return {
        ...prev,
        lessons: prev.lessons.map((lesson) =>
          lesson.id === id
            ? {
                ...lesson,
                ...updates,
                order: updates.order ?? targetOrder,
                updatedAt: today,
              }
            : lesson
        ),
      };
    });
  };

  const deleteLesson = (id: string) => {
    touchCatalog((prev) => ({
      ...prev,
      lessons: prev.lessons.filter((l) => l.id !== id),
    }));
  };

  const duplicateLesson = (id: string): Lesson | null => {
    const original = catalog.lessons.find((l) => l.id === id);
    if (!original) return null;
    const today = new Date().toISOString().slice(0, 10);
    const copy: Lesson = {
      ...original,
      id: `lesson-${slugify(original.title)}-copy-${Date.now().toString(36)}`,
      slug: `${original.slug}-copy-${Date.now().toString(36).slice(-3)}`,
      title: `${original.title} (Copy)`,
      status: 'draft',
      order: original.order + 0.5,
      publishedAt: today,
      updatedAt: today,
    };
    touchCatalog((prev) => ({
      ...prev,
      lessons: [...prev.lessons, copy],
    }));
    return copy;
  };

  const moveLesson = (id: string, direction: 'up' | 'down') => {
    touchCatalog((prev) => {
      const target = prev.lessons.find((l) => l.id === id);
      if (!target) return prev;

      const siblings = prev.lessons
        .filter((l) => l.trackId === target.trackId)
        .sort((a, b) => a.order - b.order);
      const idx = siblings.findIndex((l) => l.id === id);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx === -1 || swapIdx < 0 || swapIdx >= siblings.length) return prev;

      const reorderedSiblings = [...siblings];
      [reorderedSiblings[idx], reorderedSiblings[swapIdx]] = [
        reorderedSiblings[swapIdx],
        reorderedSiblings[idx],
      ];

      const orderMap = new Map<string, number>();
      reorderedSiblings.forEach((l, i) => orderMap.set(l.id, i));

      return {
        ...prev,
        lessons: prev.lessons.map((l) =>
          orderMap.has(l.id) ? { ...l, order: orderMap.get(l.id)! } : l
        ),
      };
    });
  };

  const toggleLessonStatus = (id: string) => {
    const target = catalog.lessons.find((l) => l.id === id);
    if (!target) return;
    updateLesson(id, {
      status: target.status === 'published' ? 'draft' : 'published',
    });
  };

  const importCatalog = (next: LmsCatalog): { ok: boolean; error?: string } => {
    if (!next || !Array.isArray(next.tracks) || !Array.isArray(next.lessons)) {
      return { ok: false, error: 'Invalid catalog JSON: expected tracks[] and lessons[] arrays.' };
    }
    setCatalog(normalizeOrders({ ...next, updatedAt: new Date().toISOString() }));
    return { ok: true };
  };

  const resetCatalogToRepo = () => {
    localStorage.removeItem(CATALOG_STORAGE_KEY);
    setCatalog(normalizeOrders(REPO_CATALOG));
  };

  const exportCatalogJson = () => JSON.stringify(catalog, null, 2);

  return (
    <LmsContext.Provider
      value={{
        catalog,
        repoCatalog: REPO_CATALOG,
        hasUnsavedRepoChanges,
        completedLessonIds,
        toggleLessonCompleted,
        addTrack,
        updateTrack,
        deleteTrack,
        moveTrack,
        addLesson,
        updateLesson,
        deleteLesson,
        duplicateLesson,
        moveLesson,
        toggleLessonStatus,
        importCatalog,
        resetCatalogToRepo,
        exportCatalogJson,
      }}
    >
      {children}
    </LmsContext.Provider>
  );
}

export function useLms() {
  const ctx = useContext(LmsContext);
  if (!ctx) {
    throw new Error('useLms must be used inside LmsProvider');
  }
  return ctx;
}
