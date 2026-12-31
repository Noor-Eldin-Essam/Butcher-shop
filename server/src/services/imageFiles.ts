import sharp from 'sharp'
import { deleteImage } from '../repositories/images.ts'
import { BusinessError } from './errors.ts'

// More than the 50 megapixels of today's phones. A small file can hide a huge picture that would fill the memory
const MAX_PIXELS = 64_000_000

// sharp looks at the content, not at what the file claims to be. SVG and the rest are never even opened
sharp.block({ operation: ['VipsForeignLoad'] })
sharp.unblock({ operation: ['VipsForeignLoadJpeg', 'VipsForeignLoadPng', 'VipsForeignLoadWebp'] })

/** Small enough for a phone, the right way up, and without the location and other details that cameras add. */
export async function toWebp(file: Buffer, maxSide: number): Promise<Buffer> {
  try {
    return await sharp(file, { limitInputPixels: MAX_PIXELS, failOn: 'error' })
      .autoOrient()
      .resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
      .webp()
      .toBuffer()
  } catch {
    throw new BusinessError('invalid_image')
  }
}

/** For a file that has just been replaced. Everything is right already, so a failure only leaves a file nobody uses. */
export async function deleteOldImage(name: string): Promise<void> {
  try {
    await deleteImage(name)
  } catch (error) {
    console.error('Could not delete an old image:', error)
  }
}
