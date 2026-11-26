/**
 * Browser half of the Novel Panel plugin:
 * - Right-sidebar tab 「故事」 (`novel-panel`)
 * - Book button in `conversation.input.right` to register the composer and open the tab.
 * @module dsh-novel-panel/client
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import { BookIcon } from './icons'
import { Panel } from './Panel'
import { pane, StoryButton } from './StoryButton'
import { ensureStyles } from './styles'

export const TAB_KIND = 'novel-panel'
const TAB_ID = 'dsh-novel-panel:story'

export const inject: string[] = []

interface SlotsFace {
  inject(name: string, callback: () => unknown): unknown
  register(spec: Record<string, unknown>, component: unknown): () => void
}

interface TabsFace {
  register(definition: Record<string, unknown>): () => void
}

interface RightFace {
  openTab?(kind: string, options?: { revealIfOpened?: boolean }): void
}

function report(step: string, error: unknown): () => void {
  try {
    console.warn(`[dsh-novel-panel] ${step} failed; that part stays off.`, error)
  } catch {
    // A throwing console must not fail the boot.
  }
  return () => {}
}

/** Apply the browser half. */
export function apply(ctx: ClientContext): void {
  try {
    ensureStyles()
  } catch (error) {
    report('stylesheet', error)
  }

  ctx.inject(['slots', 'sidebarRightTabs', 'sidebarRight'], (inner: ClientContext) => {
    const slots = (inner as unknown as { slots?: SlotsFace }).slots
    const tabs = inner.get('sidebarRightTabs' as never) as unknown as TabsFace | undefined
    const right = inner.get('sidebarRight' as never) as unknown as RightFace | undefined
    if (slots === undefined || tabs === undefined) return
    pane.open = () => {
      try {
        right?.openTab?.(TAB_KIND, { revealIfOpened: true })
      } catch (error) {
        report('open the tab', error)
      }
    }
    inner.effect(() => {
      let disposeType: (() => void) | undefined
      let disposeBody: (() => void) | undefined
      try {
        disposeType = tabs.register({
          id: TAB_ID,
          kind: TAB_KIND,
          keepMounted: true,
          priority: 'extension',
          title: () => '故事',
          guide: [
            {
              id: TAB_KIND,
              order: 65,
              title: () => '故事',
              description: () => '小说进度：人物、关系、时间线、伏笔和要你拍板的事',
              icon: (props: { size?: number }) => <BookIcon size={props.size ?? 16} />,
            },
          ],
        })
        disposeBody = slots.inject('sidebar.right.pane.tab', () =>
          slots.register(
            { name: 'sidebar.right.pane.tab', key: TAB_ID, inject: (sessionId: string) => ({ sessionId }) },
            (props: { sessionId?: string }) => <Panel sessionId={props.sessionId} />,
          ),
        ) as () => void
      } catch (error) {
        disposeBody?.()
        disposeType?.()
        return report('right sidebar tab', error)
      }
      return () => {
        pane.open = () => {}
        try {
          disposeBody?.()
        } finally {
          disposeType?.()
        }
      }
    }, 'dsh-novel-panel: right tab')
  })

  ctx.inject(['slots'], (inner: ClientContext) => {
    const slots = (inner as unknown as { slots?: SlotsFace }).slots
    if (slots === undefined) return
    inner.effect(() => {
      try {
        return slots.inject('conversation.input.right', () => {
          try {
            return slots.register(
              { name: 'conversation.input.right', id: 'dsh-novel-panel', order: 45, inject: (sessionId: string) => ({ boundSessionId: sessionId }) },
              (props: {
                boundSessionId?: string
                sessionId?: string
                inputActions?: { setDraft(text: string): void }
                useInput?: <S>(select: (state: { draft: string }) => S) => S | undefined
              }) => {
                const sessionId = props.boundSessionId ?? props.sessionId
                return sessionId !== undefined && sessionId !== '' ? (
                  <StoryButton key={sessionId} sessionId={sessionId} inputActions={props.inputActions} useInput={props.useInput} />
                ) : null
              },
            )
          } catch (error) {
            return report('composer button registration', error)
          }
        }) as () => void
      } catch (error) {
        return report('composer button', error)
      }
    }, 'dsh-novel-panel: composer button')
  })
}
