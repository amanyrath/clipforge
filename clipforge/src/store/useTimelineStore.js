import { create } from 'zustand';

/**
 * Timeline store for managing application state
 * @type {import('zustand').UseBoundStore<import('zustand').StoreApi<import('../types/index').TimelineState>>}
 */
const useTimelineStore = create((set) => ({
  // State
  mediaLibrary: [],
  timeline: [],
  playheadPosition: 0,
  isPlaying: false,
  zoomLevel: 1,
  selectedClipId: null,

  // Actions
  addToMediaLibrary: (clip) => set((state) => ({
    mediaLibrary: [...state.mediaLibrary, clip]
  })),

  removeFromMediaLibrary: (clipId) => set((state) => ({
    mediaLibrary: state.mediaLibrary.filter(clip => clip.id !== clipId)
  })),

  addToTimeline: (clip) => set((state) => {
    // Calculate timeline start position (append to end)
    const lastClip = state.timeline[state.timeline.length - 1];
    const timelineStart = lastClip 
      ? lastClip.timelineStart + (lastClip.sourceDuration - lastClip.trimStart - lastClip.trimEnd)
      : 0;

    const timelineClip = {
      ...clip,
      timelineStart,
      trimStart: 0,
      trimEnd: 0
    };

    return {
      timeline: [...state.timeline, timelineClip]
    };
  }),

  removeFromTimeline: (clipId) => set((state) => ({
    timeline: state.timeline.filter(clip => clip.id !== clipId)
  })),

  updateClip: (clipId, updates) => set((state) => ({
    timeline: state.timeline.map(clip =>
      clip.id === clipId ? { ...clip, ...updates } : clip
    )
  })),

  updateClipTrim: (clipId, trimStart, trimEnd) => set((state) => ({
    timeline: state.timeline.map(clip => {
      if (clip.id !== clipId) return clip;
      
      return {
        ...clip,
        trimStart: Math.max(0, trimStart),
        trimEnd: Math.max(0, trimEnd)
      };
    })
  })),

  setPlayhead: (position) => set({ playheadPosition: Math.max(0, position) }),

  setPlaying: (isPlaying) => set({ isPlaying }),

  setZoomLevel: (level) => set({ zoomLevel: level }),

  setSelectedClip: (clipId) => set({ selectedClipId: clipId }),

  splitClip: (clipId, splitTime) => set((state) => {
    const clipIndex = state.timeline.findIndex(c => c.id === clipId);
    if (clipIndex === -1) return state;

    const clip = state.timeline[clipIndex];
    const effectiveDuration = clip.sourceDuration - clip.trimStart - clip.trimEnd;

    if (splitTime <= 0.1 || splitTime >= effectiveDuration - 0.1) {
      return state; // Too close to edges
    }

    // Create two new clips
    const leftClip = {
      ...clip,
      id: `clip_${Date.now()}_left`,
      trimEnd: clip.trimEnd + (effectiveDuration - splitTime)
    };

    const rightClip = {
      ...clip,
      id: `clip_${Date.now()}_right`,
      timelineStart: clip.timelineStart + splitTime,
      trimStart: clip.trimStart + splitTime
    };

    const newTimeline = [...state.timeline];
    newTimeline.splice(clipIndex, 1, leftClip, rightClip);

    return { timeline: newTimeline };
  }),

  reorderClips: (fromIndex, toIndex) => set((state) => {
    const newTimeline = [...state.timeline];
    const [removed] = newTimeline.splice(fromIndex, 1);
    newTimeline.splice(toIndex, 0, removed);

    // Recalculate timeline positions
    let currentPosition = 0;
    const updatedTimeline = newTimeline.map(clip => {
      const updatedClip = { ...clip, timelineStart: currentPosition };
      const effectiveDuration = clip.sourceDuration - clip.trimStart - clip.trimEnd;
      currentPosition += effectiveDuration;
      return updatedClip;
    });

    return { timeline: updatedTimeline };
  }),

  resetStore: () => set({
    mediaLibrary: [],
    timeline: [],
    playheadPosition: 0,
    isPlaying: false,
    zoomLevel: 1,
    selectedClipId: null
  })
}));

export default useTimelineStore;

