import { APIModLoaderNS } from "@renderer/type";
import ModrinthAPI from '@core/community/modrinth'
import axios from "axios";

export default class APIModLoader {

    public static async getFabricOfVersion(versionId: string) {
        const req = await axios.get<APIModLoaderNS.FabricList>(`https://meta.fabricmc.net/v2/versions/loader/${versionId}`, {
            responseType: 'json'
        })
        return req.data
    }

    public static async getForgeOfVersion(versionId: string) {
        const req = await axios.get<APIModLoaderNS.ForgeList>(`https://bmclapi2.bangbang93.com/forge/minecraft/${versionId}`, {
            responseType: 'json'
        })
        return req.data
    }

    public static async getNeoforgeOfVersion(versionId: string) {
        const req = await axios.get<APIModLoaderNS.NeoforgeList>(`https://bmclapi2.bangbang93.com/neoforge/list/${versionId}`,
            {
                responseType: 'json'
            }
        )
        return req.data
    }

    public static async getFabricAPIOfVersion(versionId:string){
        const all = await ModrinthAPI.Common.getProjectVersions('fabric-api')
        const matches = all.filter(i=>i.game_versions.includes(versionId))
        return matches
    }
}

