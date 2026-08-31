// Kompresuje zdjęcie w przeglądarce przed wysyłką, żeby nie ładować
// wielomegabajtowych oryginałów z telefonu na serwer. Skaluje do
// maksymalnej szerokości i zapisuje jako JPEG o zadanej jakości.
export function compressImage(file, { maxWidth = 1000, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)

      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url)
          if (blob) resolve(blob)
          else reject(new Error('Nie udało się przetworzyć zdjęcia.'))
        },
        'image/jpeg',
        quality
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Nie udało się wczytać zdjęcia.'))
    }

    img.src = url
  })
}
