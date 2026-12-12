import { npm } from './npm'
import { pnpm } from './pnpm'
import { bun } from './bun'
import { pip } from './pip'
import { pipx } from './pipx'
import { uv } from './uv'
import { go } from './go'
import { cargo } from './cargo'
import { dotnet } from './dotnet'
import type { Context, Manager } from './types'

export function managers(ctx: Context): Manager[] {
  return [npm(ctx), pnpm(ctx), bun(ctx), pip(ctx), pipx(ctx), uv(ctx), go(ctx), cargo(ctx), dotnet(ctx)]
}
