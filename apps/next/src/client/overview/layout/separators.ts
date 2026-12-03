import { noBreak } from '../../../lib/format'

const SEPARATOR = ' · '
const HELD = `${noBreak(' ·')} `

export const joinParts = (...parts: string[]) => parts.join(HELD)
export const holdSeparators = (text: string) => joinParts(...text.split(SEPARATOR))
