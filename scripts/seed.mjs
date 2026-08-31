// Skrypt startowy — jednorazowo wgrywa 228 koszulek z
// src/data/seed-jerseys.json oraz lokalny folder ze zdjęciami do Supabase.
//
// Użycie:
//   1) Pobierz z Google Drive folder "Koszulki piłkarskie - zdjęcia"
//      (prawy klik → Pobierz) i rozpakuj go lokalnie, np. do ./photos
//   2) Skopiuj .env.example do .env.seed i uzupełnij:
//        SUPABASE_URL=...
//        SUPABASE_SERVICE_ROLE_KEY=...   (Project Settings → API — NIE anon key)
//   3) npm install
//   4) node scripts/seed.mjs ./photos
//
// Skrypt jest idempotentny w sensie upsert: można go uruchomić ponownie
// bez tworzenia duplikatów (nadpisze wiersze o tych samych id).

import { createClient } from '@supabase/supabase-js'
import sharp from 'sharp'
import { readdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import 'dotenv/config'

const photosDir = process.argv[2]
if (!photosDir || !existsSync(photosDir)) {
  console.error('Podaj ścieżkę do folderu ze zdjęciami, np: node scripts/seed.mjs ./photos')
  process.exit(1)
}

const SUPABASE_URL = process.env.SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Brakuje SUPABASE_URL lub SUPABASE_SERVICE_ROLE_KEY w .env.seed (lub .env).')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY)

const jerseys = JSON.parse(
  await readFile(new URL('../src/data/seed-jerseys.json', import.meta.url), 'utf-8')
)

const filesInDir = await readdir(photosDir)

function findPhoto(folderName, suffix) {
  // Szuka pliku "<folder> (1).jpg" / "(2)" niezależnie od rozszerzenia i wielkości liter.
  const re = new RegExp(`^${escapeRegex(folderName)} \\(${suffix}\\)\\.[a-zA-Z]+$`)
  return filesInDir.find((f) => re.test(f))
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function compressAndUpload(localFile, storagePath) {
  const buf = await readFile(path.join(photosDir, localFile))
  const jpeg = await sharp(buf)
    .rotate() // respektuj EXIF orientation
    .resize({ width: 1000, withoutEnlargement: true })
    .jpeg({ quality: 82 })
    .toBuffer()

  const { error } = await supabase.storage
    .from('jersey-photos')
    .upload(storagePath, jpeg, { contentType: 'image/jpeg', upsert: true })
  if (error) throw new Error(`Upload ${storagePath}: ${error.message}`)

  const { data } = supabase.storage.from('jersey-photos').getPublicUrl(storagePath)
  return data.publicUrl
}

let ok = 0
let missingPhotos = []

for (const j of jerseys) {
  const frontFile = findPhoto(j.photo_folder, 1)
  const backFile = findPhoto(j.photo_folder, 2)

  if (!frontFile) missingPhotos.push(`${j.id} (${j.photo_folder}) — brak zdjęcia przodu`)
  if (!backFile) missingPhotos.push(`${j.id} (${j.photo_folder}) — brak zdjęcia tyłu`)

  const row = { ...j }

  try {
    if (frontFile) {
      row.photo_front_url = await compressAndUpload(frontFile, `${j.id}/front.jpg`)
    }
    if (backFile) {
      row.photo_back_url = await compressAndUpload(backFile, `${j.id}/back.jpg`)
    }

    const { error } = await supabase.from('jerseys').upsert(row, { onConflict: 'id' })
    if (error) throw new Error(error.message)

    ok++
    process.stdout.write(`\r${ok}/${jerseys.length} zapisanych…`)
  } catch (e) {
    console.error(`\n${j.id}: ${e.message}`)
  }
}

console.log(`\n\nGotowe. Zapisano ${ok}/${jerseys.length} koszulek.`)
if (missingPhotos.length) {
  console.log(`\nBrakujące zdjęcia (${missingPhotos.length}):`)
  missingPhotos.forEach((m) => console.log(' - ' + m))
}
