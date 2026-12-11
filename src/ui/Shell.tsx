import type { ReactNode } from 'react'
import { useUiStore } from '../state/uiStore'
import { HUD } from './HUD'
import { LevelSelect } from './LevelSelect'
import { Onboarding } from './Onboarding'
import { SettingsSheet } from './SettingsSheet'
import { WinModal } from './WinModal'

type ShellProps = {
  children: ReactNode
}

/** App chrome: level select / play HUD / modals. */
export function Shell({ children }: ShellProps) {
  const screen = useUiStore((s) => s.screen)

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {screen === 'play' && children}
      {screen === 'play' && <HUD />}
      {screen === 'play' && <WinModal />}
      {screen === 'select' && <LevelSelect />}
      <SettingsSheet />
      <Onboarding />
    </div>
  )
}
