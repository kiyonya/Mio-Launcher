
export function getSkinHead(skinURL: string, drawOverlay: boolean = true):Promise<string> {
    return new Promise((resolve, reject) => {
        const skinImg: HTMLImageElement = new Image()
        skinImg.src = skinURL
        skinImg.crossOrigin = 'anonymous'
        const canvas: HTMLCanvasElement = document.createElement('canvas')
        canvas.width = canvas.height = 256
        const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
        ctx.imageSmoothingEnabled = false

        skinImg.onload = () => {
            if (drawOverlay) {
                ctx.drawImage(skinImg, 8, 8, 8, 8, 16, 16, 224, 224)
                const overlayCanvas = document.createElement('canvas')
                overlayCanvas.width = overlayCanvas.height = canvas.height
                const overlay = overlayCanvas.getContext('2d') as CanvasRenderingContext2D
                overlay.imageSmoothingEnabled = false
                overlay.shadowOffsetX = -3
                overlay.shadowOffsetY = 0
                overlay.shadowBlur = 4
                overlay.shadowColor = 'rgba(0,0,0,0.5)'
                overlay.drawImage(skinImg, 40, 8, 8, 8, 0, 0, 256, 256)
                ctx.drawImage(overlayCanvas, 0, 0, 256, 256, 0, 0, 256, 256)
            }
            else {
                ctx.drawImage(skinImg, 8, 8, 8, 8, 16, 16, 256, 256)
            }
            canvas.toBlob(blob => {
                if (blob) {
                    resolve(
                        URL.createObjectURL(new Blob([blob], { type: 'image/png' }))
                    )
                } else reject(null)
            })
        }
    })
}