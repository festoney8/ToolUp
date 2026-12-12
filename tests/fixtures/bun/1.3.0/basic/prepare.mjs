import { capture } from '../../../_shared/capture.mjs'
import { javascript } from '../../../_shared/javascript.mjs'

await capture(import.meta.url, javascript)
