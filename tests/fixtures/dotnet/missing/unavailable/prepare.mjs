import { capture } from '../../../_shared/capture.mjs'
import { dotnet } from '../../../_shared/dotnet.mjs'

await capture(import.meta.url, dotnet)
