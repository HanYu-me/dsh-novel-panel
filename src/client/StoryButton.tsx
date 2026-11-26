/**
 * The book button beside the conversation composer:
 * - Registers this conversation's composer actions so the story panel can
 *   insert draft instructions into the input box;
 * - Opens the 「故事」 tab in the right sidebar when clicked.
 * @module dsh-novel-panel/client/StoryButton
 */
import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import { registerComposer, type ComposerActions } from './compose'
import { BookIcon } from './icons'

/** Open the 「故事」 tab of the on-screen conversation (wired by the plugin entry). */
export const pane = { open: (): void => {} }

type UseInput = (<S>(select: (state: { draft: string }) => S) => S | undefined) | undefined

export function StoryButton({ sessionId, inputActions, useInput }: { sessionId: string; inputActions?: ComposerActions; useInput?: UseInput }) {
  const draft = useRef('')
  draft.current = (typeof useInput === 'function' ? useInput((input) => input.draft) : undefined) ?? ''

  useEffect(() => {
    if (inputActions === undefined || typeof inputActions.setDraft !== 'function') return undefined
    return registerComposer(sessionId, {
      setDraft: (text) => inputActions.setDraft(text),
      draft: () => draft.current,
    })
  }, [sessionId, inputActions])

  // The composer is registered in every conversation; the button shows only where there is a novel.
  const [shown, setShown] = useState(false)
  useEffect(() => {
    let alive = true
    const check = (): void => {
      void api
        .probe(sessionId)
        .then((found) => {
          if (alive) setShown(found.novel)
        })
        .catch(() => undefined)
    }
    check()
    window.addEventListener('focus', check)
    return () => {
      alive = false
      window.removeEventListener('focus', check)
    }
  }, [sessionId])
  if (!shown) return null

  return (
    <button
      type="button"
      className="np-composer-btn"
      aria-label="故事面板"
      title="故事面板"
      onClick={() => pane.open()}
    >
      <BookIcon size={17} />
    </button>
  )
}
