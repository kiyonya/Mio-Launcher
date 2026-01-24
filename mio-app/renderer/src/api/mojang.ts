import { MioRenderer } from '@renderer/type'
import axios from 'axios'

export async function getVersionManifest():Promise<MioRenderer.MojangVersionManifest> {
    const cache = sessionStorage.getItem('mojang:versionManifestCache')
    if(cache){
        return JSON.parse(cache) as MioRenderer.MojangVersionManifest
    }
    const req = await axios.get<MioRenderer.MojangVersionManifest>('https://piston-meta.mojang.com/mc/game/version_manifest.json',{
        responseType:'json'
    })
    sessionStorage.setItem('mojang:versionManifestCache',JSON.stringify(req.data))
    return req.data
}