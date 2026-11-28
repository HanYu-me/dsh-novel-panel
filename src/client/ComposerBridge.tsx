/**
 * The composer bridge: an invisible entry in the conversation composer slot.
 * It draws nothing — the input box stays clean — and only registers this
 * conversation's composer actions, so the story panel can put draft
 * instructions into the input box (「放进对话框」). The 「故事」 tab itself is
 * opened from the right sidebar's tab list.
 * @module dsh-novel-panel/client/ComposerBridge
 */
import { useEffect, useRef } from 'react'
import { registerComposer, type ComposerActions } from './compose'

type UseInput = (<S>(select: (state: { draft: string }) => S) => S | undefined) | undefined

export function ComposerBridge({ sessionId, inputActions, useInput }: { sessionId: string; inputActions?: ComposerActions; useInput?: UseInput }): null {
  const draft = useRef('')
  draft.current = (typeof useInput === 'function' ? useInput((input) => input.draft) : undefined) ?? ''

  useEffect(() => {
    if (inputActions === undefined || typeof inputActions.setDraft !== 'function') return undefined
    return registerComposer(sessionId, {
      setDraft: (text) => inputActions.setDraft(text),
      draft: () => draft.current,
    })
  }, [sessionId, inputActions])

  return null
}
