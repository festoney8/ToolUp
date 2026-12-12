import { capture } from '../../../_shared/capture.mjs'
import { cargo } from '../../../_shared/cargo.mjs'

await capture(import.meta.url, cargo)
