/**
 * Inline SVG icons (stroke = currentColor).
 * @module dsh-novel-panel/client/icons
 */
import type { ReactElement } from 'react'

function svg(size: number, children: ReactElement | ReactElement[], strokeWidth = 1.8): ReactElement {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

export const BookIcon = ({ size = 16 }: { size?: number }) =>
  svg(size, [
    <path key="a" d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />,
    <path key="b" d="M8 7h8" />,
  ])

export const EditIcon = ({ size = 13 }: { size?: number }) =>
  svg(size, [
    <path key="a" d="M12 20h9" />,
    <path key="b" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />,
  ])

export const PlusIcon = ({ size = 13 }: { size?: number }) =>
  svg(size, [
    <path key="a" d="M12 5v14" />,
    <path key="b" d="M5 12h14" />,
  ])

export const RefreshIcon = ({ size = 13 }: { size?: number }) =>
  svg(size, [
    <path key="a" d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />,
    <path key="b" d="M3 3v5h5" />,
    <path key="c" d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />,
    <path key="d" d="M16 16h5v5" />,
  ])

export const StopIcon = ({ size = 13 }: { size?: number }) =>
  svg(size, <path d="M7 7h10v10H7z" />)

export const ChevronIcon = ({ size = 13, up = false }: { size?: number; up?: boolean }) =>
  svg(size, <path d={up ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'} />)

export const FolderIcon = ({ size = 14 }: { size?: number }) =>
  svg(
    size,
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />,
  )
