// The house pictures of the places that hold nothing yet, drawn in GlimStone's style.
import crop from './art/empty-crop.svg?raw'
import history from './art/empty-history.svg?raw'
import importing from './art/empty-import.svg?raw'
import preview from './art/empty-preview.svg?raw'
import queue from './art/empty-queue.svg?raw'

export const EMPTY_ART = { crop, history, import: importing, preview, queue }

export type EmptyKind = keyof typeof EMPTY_ART
