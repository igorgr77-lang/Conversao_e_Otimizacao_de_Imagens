import { Command } from 'commander';
import { loadConfig } from './config/default-config.js';
import { WatcherService } from './services/watcher.js';

const program = new Command();

program
  .name('webp-optimizer')
  .description('Ferramenta CLI com Watcher para conversão e otimização inteligente de imagens em WebP.')
  .version('1.0.0');

program
  .command('watch')
  .description('Monitora em tempo real a pasta de entrada para otimizar e converter novas imagens')
  .option('-c, --config <path>', 'Caminho do arquivo de configuração', './config.json')
  .action(async (options) => {
    const config = loadConfig(options.config);
    const watcherService = new WatcherService(config);
    await watcherService.startWatching();
  });

program
  .command('build')
  .description('Processa todas as imagens da pasta de entrada em lote e finaliza a execução')
  .option('-c, --config <path>', 'Caminho do arquivo de configuração', './config.json')
  .action(async (options) => {
    const config = loadConfig(options.config);
    const watcherService = new WatcherService(config);
    await watcherService.processAllOnce();
  });

program.parse(process.argv);

if (!process.argv.slice(2).length) {
  program.outputHelp();
}
