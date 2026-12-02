import type { ReactElement } from 'react'
import './terminal-signs.css'

const SIGNS = {
  'departure-board': {
    path: 'M4.5 4h15A2.5 2.5 0 0 1 22 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5v-11A2.5 2.5 0 0 1 4.5 4ZM5.5 8v2.5H13V8Zm10 0v2.5h3V8Zm-10 5.5V16h7.5v-2.5Zm10 0V16h3v-2.5Z',
  },
  logbook: {
    path: 'M6 2h11.5A2.5 2.5 0 0 1 20 4.5v15a2.5 2.5 0 0 1-2.5 2.5H6a2 2 0 0 1-2-2v-2.5h3V15H4V9h3V6.5H4V4a2 2 0 0 1 2-2Zm4 6.5V11h6.5V8.5Zm0 5V16h5v-2.5Z',
  },
  'passport-stamp': {
    path: 'M8.5 2h7A2.5 2.5 0 0 1 18 4.5V5a2.5 2.5 0 0 1-2.5 2.5h-2l1 2.5H19a2 2 0 0 1 2 2v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a2 2 0 0 1 2-2h4.5l1-2.5h-2A2.5 2.5 0 0 1 6 5v-.5A2.5 2.5 0 0 1 8.5 2ZM6 19.5h12a1 1 0 0 1 1 1v.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-.5a1 1 0 0 1 1-1Z',
  },
  pencil: {
    path: 'M3.32 18.68 4.84 12.07 11.91 5 17 10.09 9.93 17.16ZM13.33 3.58l.53-.53a3.6 3.6 0 0 1 5.09 5.09l-.53.53ZM13 19.5h8a1 1 0 0 1 0 2h-8a1 1 0 0 1 0-2Z',
    compact:
      'M1.8 11 2.69 7.28 6.93 3.04 9.76 5.87 5.52 10.11ZM7.71 2.26l.46-.46A2 2 0 0 1 11 4.63l-.46.46ZM7.75 11.25h4.5a.625.625 0 0 1 0 1.25h-4.5a.625.625 0 0 1 0-1.25Z',
  },
  fingerpost: {
    path: 'M5.5 3.5H17l3.5 3.25L17 10h-4v2h5.5a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 1-1.5 1.5H13V21a1 1 0 0 1-2 0v-2.5H7l-3.5-3.25L7 12h4v-2H5.5A1.5 1.5 0 0 1 4 8.5V5a1.5 1.5 0 0 1 1.5-1.5Z',
  },
  airliner: {
    path: 'M12 2c1.25 0 2 1.2 2 2.5V9l7.6 5a.9.9 0 0 1 .4.75V17l-8-2.75v3.25l3.25 2.3V22L12 20.75 6.75 22v-2.2L10 17.5v-3.25L2 17v-2.25c0-.3.15-.58.4-.75L10 9V4.5c0-1.3.75-2.5 2-2.5Z',
    compact:
      'M7 1.25c.75 0 1.25.65 1.25 1.5V5.3l4.75 3.15V10l-4.75-1.5v1.85l1.9 1.35V13L7 12.25 3.85 13v-1.3l1.9-1.35V8.5L1 10V8.45L5.75 5.3V2.75c0-.85.5-1.5 1.25-1.5Z',
  },
  railcar: {
    path: 'M9 2h6a4 4 0 0 1 4 4v9a3.5 3.5 0 0 1-2.1 3.2L19.5 22h-3l-1.85-2.75h-5.3L7.5 22h-3l2.6-3.8A3.5 3.5 0 0 1 5 15V6a4 4 0 0 1 4-4Zm0 4a1 1 0 0 0-1 1v3.5h8V7a1 1 0 0 0-1-1Zm1.25 8a1.25 1.25 0 1 0-2.5 0 1.25 1.25 0 0 0 2.5 0Zm6 0a1.25 1.25 0 1 0-2.5 0 1.25 1.25 0 0 0 2.5 0Z',
    compact:
      'M5.5 1h3A2.5 2.5 0 0 1 11 3.5V9a2 2 0 0 1-1.2 1.83L11.5 13H9.75L8.5 11.5h-3L4.25 13H2.5l1.7-2.17A2 2 0 0 1 3 9V3.5A2.5 2.5 0 0 1 5.5 1Zm0 2.5a1 1 0 0 0-1 1V7h5V4.5a1 1 0 0 0-1-1Z',
  },
  'road-car': {
    path: 'M7.5 5h9c1 0 1.85.6 2.2 1.5L20 10a3 3 0 0 1 2 2.8V18a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-1h-11v1a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-5.2A3 3 0 0 1 4 10l1.3-3.5A2.35 2.35 0 0 1 7.5 5Zm.3 2.5a.6.6 0 0 0-.56.39L6.4 10h11.2l-.84-2.11a.6.6 0 0 0-.56-.39Zm-.3 6A1.25 1.25 0 1 0 5 13.5a1.25 1.25 0 0 0 2.5 0Zm11.5 0a1.25 1.25 0 1 0-2.5 0 1.25 1.25 0 0 0 2.5 0Z',
    compact:
      'M4.5 3h5c.6 0 1.14.35 1.35.9l.73 1.95A2 2 0 0 1 13 7.75V11a.5.5 0 0 1-.5.5H11a.5.5 0 0 1-.5-.5v-.75h-7V11a.5.5 0 0 1-.5.5H1.5A.5.5 0 0 1 1 11V7.75a2 2 0 0 1 1.42-1.9l.73-1.95A1.45 1.45 0 0 1 4.5 3Zm0 1.5L4 6.25h6L9.5 4.5Z',
  },
  ferry: {
    path: 'M9 4h3v2.5h3.5a2 2 0 0 1 1.6.8l1.9 2.7h2.2a.8.8 0 0 1 .67 1.24l-4.07 6.4A3 3 0 0 1 15.27 19H6a2 2 0 0 1-1.8-1.1l-2.12-4.24A.8.8 0 0 1 2.8 12H5V9.5a3 3 0 0 1 3-3h1Zm-.5 5a1 1 0 0 0-1 1v2h8.8l-1.3-2.5a1 1 0 0 0-.9-.5Z',
  },
  'file-import': {
    path: 'M7.5 2h6.75L18 5.75v10.5h-12V3.5A1.5 1.5 0 0 1 7.5 2Zm3.25 4.5V11l-1.4-1.4-1.45 1.45L12 15l4.1-3.95-1.45-1.45-1.4 1.4V6.5ZM2 14h2v4.5h16V14h2v5.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z',
  },
} satisfies Record<string, { path: string; compact?: string }>

type SignProps = { size?: number }
export type SignIcon = (props: SignProps) => ReactElement

function Sign({ kind, size = 24 }: SignProps & { kind: keyof typeof SIGNS }) {
  const sign: { path: string; compact?: string } = SIGNS[kind]
  const compact = size <= 16 ? sign.compact : undefined

  return (
    <svg
      className="terminal-sign"
      data-sign={kind}
      viewBox={compact ? '0 0 14 14' : '0 0 24 24'}
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path fillRule="evenodd" d={compact ?? sign.path} />
    </svg>
  )
}

export const DepartureBoard: SignIcon = (props) => <Sign {...props} kind="departure-board" />
export const Logbook: SignIcon = (props) => <Sign {...props} kind="logbook" />
export const PassportStamp: SignIcon = (props) => <Sign {...props} kind="passport-stamp" />
export const Pencil: SignIcon = (props) => <Sign {...props} kind="pencil" />
export const Fingerpost: SignIcon = (props) => <Sign {...props} kind="fingerpost" />
export const AIRLINER_PATH = SIGNS.airliner.path
export const Airliner: SignIcon = (props) => <Sign {...props} kind="airliner" />
export const Railcar: SignIcon = (props) => <Sign {...props} kind="railcar" />
export const RoadCar: SignIcon = (props) => <Sign {...props} kind="road-car" />
export const Ferry: SignIcon = (props) => <Sign {...props} kind="ferry" />
export const FileImport: SignIcon = (props) => <Sign {...props} kind="file-import" />
