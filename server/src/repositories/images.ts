import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// In Docker this is a volume, so the images outlive the container
const directory = process.env.UPLOADS_DIR ?? 'uploads'

/** Names come from services/productImages.ts, never from a request: nothing here checks them. */
export async function saveImage(name: string, content: Buffer): Promise<void> {
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, name), content, { flag: 'wx' })
}

/** Null when there is no such image. */
export async function readImage(name: string): Promise<Buffer | null> {
  try {
    return await readFile(join(directory, name))
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return null
    throw error
  }
}

export async function deleteImage(name: string): Promise<void> {
  await rm(join(directory, name), { force: true })
}
