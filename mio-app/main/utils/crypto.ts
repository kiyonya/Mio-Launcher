import crypto from 'crypto'

export function encryptStringAES(data: string, key: string, iv: string, algo: string = 'aes-128-ecb'): string {
    const bkey = Buffer.from(key, 'hex')
    const biv = Buffer.from(iv, 'hex')
    const chiper = crypto.createCipheriv(algo, bkey, biv)
    let encrypt = chiper.update(data, 'utf-8', 'hex')
    encrypt += chiper.final('hex')
    return encrypt
}
export function decryptStringAES(enc: string, key: string, iv: string, algo: string = 'aes-128-ecb'): string {
    const bkey = Buffer.from(key, 'hex')
    const biv = Buffer.from(iv, 'hex')
    const dechiper = crypto.createDecipheriv(algo, bkey, biv)
    let data = dechiper.update(enc, 'hex', 'utf-8')
    data += dechiper.final('hex')
    return data
}
export async function sha1OfBuffer(buffer: Buffer): Promise<string> {
    return crypto.createHash('sha1').update(buffer).digest('hex')
}
export async function sha1OfString(data: string): Promise<string> {
    return crypto.createHash('sha1').update(data, 'utf-8').digest('hex')
}