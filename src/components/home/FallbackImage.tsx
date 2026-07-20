'use client'

import Image, { type ImageProps } from 'next/image'
import { useEffect, useState } from 'react'

type FallbackImageProps = ImageProps & {
  fallbackSrc: ImageProps['src']
}

export default function FallbackImage({
  src,
  fallbackSrc,
  onError,
  unoptimized,
  ...rest
}: FallbackImageProps) {
  const [currentSrc, setCurrentSrc] = useState<ImageProps['src']>(src)

  useEffect(() => {
    setCurrentSrc(src)
  }, [src])

  const isRemote = typeof currentSrc === 'string'

  return (
    <Image
      {...rest}
      src={currentSrc}
      unoptimized={isRemote ? true : unoptimized}
      onError={event => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc)
        }
        onError?.(event)
      }}
    />
  )
}
