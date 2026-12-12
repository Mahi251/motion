import { ImageBitmapLoader, Loader, Texture, TextureLoader } from 'three'

/**
 * Loads a texture through createImageBitmap so the image is decoded off the main thread. TextureLoader passes an
 * <img> to WebGL, which the browser decodes synchronously at upload time and blocks the page. Matches the
 * browser exclusions GLTFLoader applies and falls back to TextureLoader there.
 */
const agent = typeof navigator === 'undefined' ? '' : navigator.userAgent
const safari = /^((?!chrome|android).)*safari/i.test(agent) ? Number(agent.match(/Version\/(\d+)/)?.[1] ?? 0) : -1
const firefox = agent.includes('Firefox') ? Number(agent.match(/Firefox\/(\d+)/)?.[1] ?? 0) : -1
export const bitmapsSupported = typeof createImageBitmap !== 'undefined' && !(safari >= 0 && safari < 17) && !(firefox >= 0 && firefox < 98)

export class BitmapTextureLoader extends Loader<Texture> {
  load(url: string, onLoad: (texture: Texture) => void, onProgress?: (event: ProgressEvent) => void, onError?: (error: unknown) => void) {
    if (!bitmapsSupported) return new TextureLoader(this.manager).load(url, onLoad, onProgress, onError)
    const loader = new ImageBitmapLoader(this.manager)
    loader.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' })
    loader.setCrossOrigin(this.crossOrigin)
    loader.load(url, bitmap => {
      const texture = new Texture(bitmap)
      texture.flipY = false // already flipped while decoding
      texture.needsUpdate = true
      onLoad(texture)
    }, onProgress, onError)
    return new Texture()
  }
}
