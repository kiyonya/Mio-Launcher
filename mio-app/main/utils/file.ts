import path from "path"
import fs from 'fs'
export function existify(...args: string[]): string {
  const p = path.join(...args)
  if (!fs.existsSync(p)) {
    fs.mkdirSync(p, { recursive: true })
  }
  return p
}