import { useCallback } from 'react'

type FileImageProps = { file: File; alt: string; onBroken: () => void }

/** Shows a picture from the device, before it is uploaded. `onBroken`: the file is not really a picture. */
export function FileImage({ file, alt, onBroken }: FileImageProps) {
  const showFile = useCallback(
    (image: HTMLImageElement) => {
      const url = URL.createObjectURL(file)
      image.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )

  return <img ref={showFile} alt={alt} onError={onBroken} />
}
