import type { Dispatch, SetStateAction } from 'react'
import type { ConsentData } from './ads'
import type { AppState } from './storage'

export type Screen = 'landing' | 'wizard' | 'score' | 'roles' | 'plan' | 'tracker' | 'simulator' | 'interview' | 'downloads'
export type ModalKind = 'pro' | 'share' | 'method' | 'privacy' | 'terms' | 'reset' | 'history' | 'install' | 'account'

export type ViewProps = {
  state: AppState
  setState: Dispatch<SetStateAction<AppState>>
  navigate: (screen: Screen) => void
  openModal: (kind: ModalKind) => void
  notify: (message: string) => void
  consent: ConsentData | undefined
}
