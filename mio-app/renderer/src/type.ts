export interface SaveInfo {
  name: string
  latestPlay: number
  createTime: number
  icon: string | null
  size: number
}

export interface ModInfo {
  name: string
  modId: string
  version: string
  description: string
  authors: string[]
  dependencies: string[]
  displayName: string
  icon: Buffer | null
  loader: string
  license: string
}

export interface InstanceInfo {
  icon: string | null
  name: string
  path: string
  modsCount: number
  screenshotsCount: number
  modLoader?: Record<string, string> | null
  ok?: boolean
  canInstallMod: boolean
  installTime: number
  background: string | null
  latestRun: number
  playTime: number
  saves: SaveInfo[]
  pathMD5: string
  minecraftPath: string
  versionIsolation: boolean
  version: string
  moments: string[]
  pathes: Partial<Record<'mods' | 'version' | 'screenshots' | 'saves', string>>
}

export namespace MioRenderer {

  export interface PlayerSkin {
    id: string
    state: 'ACTIVE' | 'INACTIVE'
    url: string
    textureKey: string
    variant: string
  }

  export interface PlayerCape {
    id: string
    state: 'ACTIVE' | 'INACTIVE'
    url: string
    alias: string
  }

  export interface PlayerProfile {
    id: string
    name: string
    skins: PlayerSkin[]
    capes: PlayerCape[]
    profileActions: Record<string, unknown>
  }

  export interface AuthorizationResultWithEncrypt {
    refreshOauthTokenEncFile: string
    mojangAccessToken: string
    mojangAccessTokenExpires: number
    mojangAccessTokenRefreshTime: number
    playerProfile: PlayerProfile
    uuid: string
    genuine?: boolean
    finishedISOTime?: string
    userHead?: string
  }

  export interface ModInfo {
    name: string
    modId: string
    version: string
    description: string
    authors: string[]
    dependencies: string[]
    displayName: string
    icon: Buffer | null
    loader: string
    license: string
    path: string
    sha1: string
    isActive: boolean
    fileName: string
  }

  export interface ScreenshotInfo {
    path: string
    name: string
    size: number
    thumbnail?: string
    createTime: number
    sha1?: string
  }

  export interface InstanceInfo {
    icon: string | null
    name: string
    path: string
    modsCount: number
    screenshotsCount: number
    modLoader?: Record<string, string> | null
    ok?: boolean
    canInstallMod: boolean
    installTime: number
    background: string | null
    latestRun: number
    playTime: number
    saves: SaveInfo[]
    pathMD5: string
    minecraftPath: string
    versionIsolation: boolean
    version: string
    moments: string[]
    pathes: Partial<Record<"mods" | "version" | "screenshots" | "saves" | 'shaders' | 'resourcepacks' | 'ysm' | 'kubejs' | 'logs' | 'config' | 'schematics' | 'xaeroworld' | 'xaeromini', string>>
  }

  export interface ResourcepackInfosWithThumbnail {
    description: string,
    name: string,
    path: string,
    icon: Buffer | null,
    thumbnail: string | null
  }

  export interface SaveInfo {
    name: string
    latestPlay: number
    createTime: number
    icon: string | null
    size: number
    path: string
  }

  export interface ModInfoWithThumbnail extends ModInfo {
    iconThumbnail?: string
  }

  export interface MojangVersionManifest {
    latest: {
      release: string
      snapshot: string
    }
    versions: Array<MojangVersionIndex>
  }

  export interface MojangVersionIndex {
    id: string
    type: MojangVersionTypes
    url: string
    time: string
    releaseTime: string
  }

  export type MojangVersionTypes = 'release' | 'snapshot' | 'old_alpha' | 'old_beta'

  export type ModLoaderTypes =
    | 'forge'
    | 'neoforge'
    | 'fabric'
    | 'fabricapi'
    | 'optifine'
    | 'quilt'
    | 'cleanroom'
    | 'liteloader'

  export type ModloaderTypesList = ['forge', 'neoforge', 'fabric', 'fabricapi', 'optifine', 'quilt', 'cleanroom', 'liteloader']
}

export namespace APIModLoaderNS {

  export interface ForgeVersion {
    build: string
    files: {
      format: string
      hash: string
      category: string
    }[]
    mcversion: string
    modified: string
    version: string
  }

  export interface NeoforgeVersion {
    rawVersion: string
    installerPath: string
    mcversion: string
    version: string
  }

  export interface FabricVersion {
    loader: {
      version: string,
      stable: boolean,
    },
    intermediary: {
      version: string,
      stable: boolean
    }
  }

  export type ForgeList = Array<ForgeVersion>
  export type NeoforgeList = Array<NeoforgeVersion>
  export type FabricList = Array<FabricVersion>
}
