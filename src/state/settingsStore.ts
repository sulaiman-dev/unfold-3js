import { create } from 'zustand'
import { readSave, writeSave } from '../lib/storage'

type SettingsState = {
  sfx: boolean
  reducedMotion: boolean
  onboardingDone: boolean
  hydrateFromStorage: () => void
  setSfx: (sfx: boolean) => void
  setReducedMotion: (reducedMotion: boolean) => void
  completeOnboarding: () => void
  resetOnboarding: () => void
}

function persistSettings(partial: {
  sfx: boolean
  reducedMotion: boolean
  onboardingDone: boolean
}) {
  const save = readSave()
  writeSave({
    ...save,
    settings: partial,
  })
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  sfx: true,
  reducedMotion: false,
  onboardingDone: false,

  hydrateFromStorage: () => {
    const save = readSave()
    set({
      sfx: save.settings.sfx,
      reducedMotion: save.settings.reducedMotion,
      onboardingDone: save.settings.onboardingDone,
    })
  },

  setSfx: (sfx) => {
    set({ sfx })
    const { reducedMotion, onboardingDone } = get()
    persistSettings({ sfx, reducedMotion, onboardingDone })
  },

  setReducedMotion: (reducedMotion) => {
    set({ reducedMotion })
    const { sfx, onboardingDone } = get()
    persistSettings({ sfx, reducedMotion, onboardingDone })
  },

  completeOnboarding: () => {
    set({ onboardingDone: true })
    const { sfx, reducedMotion } = get()
    persistSettings({ sfx, reducedMotion, onboardingDone: true })
  },

  resetOnboarding: () => {
    set({ onboardingDone: false })
    const { sfx, reducedMotion } = get()
    persistSettings({ sfx, reducedMotion, onboardingDone: false })
  },
}))
