import { capture } from '../../../_shared/capture.mjs'
import { python } from '../../../_shared/python.mjs'

await capture(import.meta.url, python)
