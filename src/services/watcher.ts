import fs from 'node:fs/promises';
import path from 'node:path';
import chokidar from 'chokidar';
import pLimit from 'p-limit';
import { AppConfig } from '../config/default-config.js';
import { ImageProcessor } from './image-processor.js';
import { logInfo, logSuccess } from '../utils/logger.js';

export class WatcherService {
  private processor: ImageProcessor;
  private limit: ReturnType<typeof pLimit>;

  constructor(private config: AppConfig) {
    this.processor = new ImageProcessor(config);
    this.limit = pLimit(config.maxConcurrency);
  }

  private async ensureDirectoriesExist(): Promise<void> {
    await fs.mkdir(path.resolve(this.config.inputDir), { recursive: true });
    await fs.mkdir(path.resolve(this.config.outputDir), { recursive: true });
  }

  async startWatching(): Promise<void> {
    await this.ensureDirectoriesExist();

    const inputPath = path.resolve(this.config.inputDir);
    logInfo(`Iniciando watcher na pasta: ${inputPath}`);
    logInfo(`Imagens otimizadas serão salvas em: ${path.resolve(this.config.outputDir)}`);
    logInfo(`Aguardando novas imagens... (Pressione Ctrl+C para encerrar)\n`);

    const watcher = chokidar.watch(inputPath, {
      ignored: /(^|[\/\\])\../, // ignora arquivos ocultos/dotfiles
      persistent: true,
      ignoreInitial: false,
      awaitWriteFinish: {
        stabilityThreshold: 300,
        pollInterval: 100
      }
    });

    watcher.on('add', (filePath) => this.handleFile(filePath, inputPath));
    watcher.on('change', (filePath) => this.handleFile(filePath, inputPath));
  }

  async processAllOnce(): Promise<void> {
    await this.ensureDirectoriesExist();
    const inputPath = path.resolve(this.config.inputDir);
    logInfo(`Iniciando modo de processamento em lote da pasta: ${inputPath}...`);

    const files = await this.getAllFiles(inputPath);
    if (files.length === 0) {
      logInfo(`Nenhuma imagem encontrada na pasta de entrada (${this.config.inputDir}).`);
      return;
    }

    const tasks = files.map((filePath) =>
      this.limit(() => {
        const relativePath = path.relative(inputPath, filePath);
        return this.processor.processFile(filePath, relativePath);
      })
    );

    await Promise.all(tasks);
    logSuccess(`\nProcessamento em lote finalizado! ${files.length} arquivo(s) verificado(s).`);
  }

  private handleFile(filePath: string, inputPath: string): void {
    const relativePath = path.relative(inputPath, filePath);
    const ext = path.extname(filePath).toLowerCase();

    if (!this.config.supportedExtensions.includes(ext)) {
      return;
    }

    this.limit(async () => {
      await this.processor.processFile(filePath, relativePath);
    });
  }

  private async getAllFiles(dir: string): Promise<string[]> {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const files: string[] = [];

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const subFiles = await this.getAllFiles(fullPath);
        files.push(...subFiles);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (this.config.supportedExtensions.includes(ext)) {
          files.push(fullPath);
        }
      }
    }

    return files;
  }
}
