import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { AppConfig } from '../config/default-config.js';
import { logConversion, logCopy, logError } from '../utils/logger.js';

export class ImageProcessor {
  constructor(private config: AppConfig) {}

  async processFile(absoluteInputPath: string, relativePath: string): Promise<void> {
    const startTime = Date.now();
    const ext = path.extname(absoluteInputPath).toLowerCase();

    if (!this.config.supportedExtensions.includes(ext)) {
      return;
    }

    const outputSubDir = path.dirname(relativePath);
    const absoluteOutputDir = path.join(path.resolve(this.config.outputDir), outputSubDir);
    await fs.mkdir(absoluteOutputDir, { recursive: true });

    const inputStats = await fs.stat(absoluteInputPath);
    const originalBytes = inputStats.size;

    // Se for arquivo SVG, apenas copia preservando a estrutura
    if (ext === '.svg') {
      const outputFilePath = path.join(absoluteOutputDir, path.basename(relativePath));
      await fs.copyFile(absoluteInputPath, outputFilePath);
      logCopy(relativePath, originalBytes);
      return;
    }

    const filenameWithoutExt = path.basename(relativePath, ext);

    try {
      const image = sharp(absoluteInputPath);
      const metadata = await image.metadata();
      const width = metadata.width || 0;

      // 1. Converte imagem principal para WebP (Full / Original)
      const mainOutputPath = path.join(absoluteOutputDir, `${filenameWithoutExt}.webp`);
      const mainWebpBuffer = await sharp(absoluteInputPath)
        .rotate() // Mantém orientação EXIF correta
        .webp({ quality: this.config.quality })
        .toBuffer();

      await fs.writeFile(mainOutputPath, mainWebpBuffer);
      const elapsedTime = Date.now() - startTime;
      logConversion(relativePath, originalBytes, mainWebpBuffer.length, elapsedTime, 'FULL WEBP');

      // 2. Geração Responsiva Inteligente (apenas se largura original >= minWidthForResponsive)
      if (width >= this.config.minWidthForResponsive) {
        for (const targetWidth of this.config.responsiveWidths) {
          if (width > targetWidth) {
            const respStartTime = Date.now();
            const respOutputPath = path.join(absoluteOutputDir, `${filenameWithoutExt}-${targetWidth}w.webp`);
            
            const respWebpBuffer = await sharp(absoluteInputPath)
              .rotate()
              .resize({ width: targetWidth, withoutEnlargement: true })
              .webp({ quality: this.config.quality })
              .toBuffer();

            await fs.writeFile(respOutputPath, respWebpBuffer);
            const respElapsedTime = Date.now() - respStartTime;
            logConversion(
              `${filenameWithoutExt}-${targetWidth}w.webp`,
              originalBytes,
              respWebpBuffer.length,
              respElapsedTime,
              `${targetWidth}W`
            );
          }
        }
      }
    } catch (error) {
      logError(relativePath, error);
    }
  }
}
