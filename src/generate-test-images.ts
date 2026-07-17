import sharp from 'sharp';
import fs from 'node:fs/promises';

async function main() {
  await fs.mkdir('input', { recursive: true });
  
  // Imagem grande (2000x1200) -> deve gerar 3 versões (full, 1024w, 640w)
  await sharp({
    create: {
      width: 2000,
      height: 1200,
      channels: 4,
      background: { r: 41, g: 128, b: 185, alpha: 1 }
    }
  })
  .png()
  .toFile('input/banner-hero.png');

  // Imagem pequena (400x400) -> deve gerar apenas 1 versão WebP
  await sharp({
    create: {
      width: 400,
      height: 400,
      channels: 4,
      background: { r: 230, g: 126, b: 34, alpha: 1 }
    }
  })
  .png()
  .toFile('input/logo.png');

  console.log('✔ Imagens de teste criadas em /input!');
}

main().catch(console.error);
