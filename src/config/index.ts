export function defaultConfig() {
  return {
    level: 'debug',
    npm: { allowLifecycleScripts: false },
    pnpm: { ignoreVersionRange: false },
    bun: { trustLifecycleScripts: false, ignoreVersionRange: false },
    pip: { breakSystemPackages: false },
    uv: { ignoreVersionRange: false },
    go: { autoToolchain: false },
    cargo: { useBinstall: false },
  }
}

export type Config = ReturnType<typeof defaultConfig>
