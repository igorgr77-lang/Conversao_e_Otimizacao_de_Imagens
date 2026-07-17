import fs from 'node:fs';
import path from 'node:path';

export interface AppConfig {
  inputDir: string;
  outputDir: string;
  quality: number;
  minWidthForResponsive: number;
  responsiveWidths: number[];
  maxConcurrency: number;
  supportedExtensions: string[];
}

export const defaultConfig: AppConfig = {
  inputDir: './input',
  outputDir: './output',
  quality: 80,
  minWidthForResponsive: 1200,
  responsiveWidths: [1024, 640],
  maxConcurrency: 4,
  supportedExtensions: ['.png', '.jpg', '.jpeg', '.webp', '.avif', '.tiff', '.gif', '.svg']
};

export function loadConfig(configPath = './config.json'): AppConfig {
  try {
    const absolutePath = path.resolve(process.cwd(), configPath);
    if (fs.existsSync(absolutePath)) {
      const fileData = fs.readFileSync(absolutePath, 'utf-8');
      const customConfig = JSON.parse(fileData);
      return {
        ...defaultConfig,
        ...customConfig,
        supportedExtensions: (customConfig.supportedExtensions || defaultConfig.supportedExtensions).map(
          (ext: string) => ext.toLowerCase().startsWith('.') ? ext.toLowerCase() : `.${ext.toLowerCase()}`
        )
      };
    }
  } catch (error) {
    console.warn(`[Config Warning] Erro ao carregar ${configPath}. Usando valores padrão.`, error);
  }
  return defaultConfig;
}
