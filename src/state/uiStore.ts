import { create } from 'zustand'

export type AppScreen = 'select' | 'play' | 'predict'

type UiState = {
  screen: AppScreen
  settingsOpen: boolean
  onboardingVisible: boolean
  setScreen: (screen: AppScreen) => void
  openSettings: () => void
  closeSettings: () => void
  setOnboardingVisible: (visible: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  screen: 'select',
  settingsOpen: false,
  onboardingVisible: false,
  setScreen: (screen) => set({ screen }),
  openSettings: () => set({ settingsOpen: true }),
  closeSettings: () => set({ settingsOpen: false }),
  setOnboardingVisible: (visible) => set({ onboardingVisible: visible }),
}))
