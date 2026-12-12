import { capture } from '../../../_shared/capture.mjs'
import { go } from '../../../_shared/go.mjs'

await capture(import.meta.url, go)
