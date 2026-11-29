import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const pasta = new URL('../public/', import.meta.url)
const origem = fileURLToPath(new URL('./icone.svg', import.meta.url))
await mkdir(pasta, { recursive: true })

for (const [tamanho, arquivo] of [[192, 'icone-192.png'], [512, 'icone-512.png'], [180, 'apple-touch-icon.png']]) {
  await sharp(origem).resize(tamanho, tamanho).png().toFile(fileURLToPath(new URL(arquivo, pasta)))
}
