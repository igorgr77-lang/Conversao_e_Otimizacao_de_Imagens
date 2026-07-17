# Especificação de Design: Conversor e Otimizador de Imagens WebP

## 1. Resumo de Entendimento (Understanding Summary)
* **Objetivo**: Aplicativo CLI/Watcher em Node.js/TypeScript que monitora uma pasta de entrada (`/input`) e converte/otimiza automaticamente imagens para `.webp` na pasta de saída (`/output`).
* **Casos de Uso**: Otimização rápida e automática de ativos visuais para desenvolvimento e publicação de web pages.
* **Plataforma**: Windows (rodando em terminal Node.js).
* **Organização de Pastas**: Modelo isolado de entrada (`/input`) e saída (`/output`), preservando subdiretórios se criados.
* **Geração Responsiva Inteligente**:
  * Imagens com largura igual ou superior a `1200px` geram automaticamente 3 variantes WebP (`full`, `1024w`, `640w`).
  * Imagens menores (logos, ícones, avatares) geram apenas 1 WebP otimizado sem upscale.
  * Otimização direta sem conversão para vetores `.svg`.
* **Recursos**: Remoção de metadados Exif, ajuste configurável de qualidade WebP (padrão 80%), suporte a múltiplos formatos de entrada (`PNG`, `JPG`, `JPEG`, `GIF`, `SVG`, `AVIF`).

---

## 2. Premissas (Assumptions)
1. Ambiente com Node.js 18+ instalado no Windows.
2. Utilização do pacote `sharp` para processamento de imagem de alto desempenho via C++/libvips.
3. Utilização do pacote `chokidar` para monitoramento resiliente de arquivos no sistema de arquivos do Windows.
4. Utilização do pacote `p-limit` para controle de concorrência e gerenciamento da fila de processamento.
5. Arquivo de configuração `config.json` para facilitar personalizações sem alterar o código.

---

## 3. Registro de Decisões (Decision Log)

| Decisão | Opção Escolhida | Alternativa Considerada | Rationale / Motivo |
| :--- | :--- | :--- | :--- |
| **Interface** | CLI / Watcher de Pasta | UI Web / App Electron | Automação sem atrito no fluxo de trabalho do desenvolvedor. |
| **Estrutura de Pastas** | `/input` e `/output` isoladas | Mesma pasta do original | Organização limpa dos ativos prontos para publicação web. |
| **Engine de Processamento** | Node.js + `sharp` | Python (Pillow) / ImageMagick | Máxima velocidade de conversão e integração com ecossistema JS/TS. |
| **Regra Responsiva** | Inteligente (baseada na largura) | Fixo (3 versões sempre) | Evita poluição e sobrecarga de arquivos em imagens originalmente pequenas. |

---

## 4. Arquitetura e Estrutura do Projeto

```text
Conversao_e_Otimizacao_de_Imagens/
├── input/                  # Pasta de entrada monitorada
├── output/                 # Pasta de saída dos arquivos WebP
├── src/
│   ├── config/
│   │   └── default-config.ts # Tipos e valores padrão
│   ├── services/
│   │   ├── image-processor.ts # Métodos do Sharp para WebP e tamanhos
│   │   └── watcher.ts        # Observador do Chokidar + Fila p-limit
│   ├── utils/
│   │   └── logger.ts         # Logs no terminal com ganho em KB
│   └── index.ts              # Ponto de entrada da CLI
├── config.json              # Configurações de qualidade e tamanhos
├── package.json
└── tsconfig.json
```

---

## 5. Fluxo de Dados e Tratamento de Exceções
* **Estabilização de Cópia**: O `chokidar` é configurado com `awaitWriteFinish` para aguardar a gravação completa no disco do Windows antes de acionar a conversão.
* **Erros de Leitura**: Erros em arquivos corrompidos ou formatos incompatíveis são capturados no bloco `try/catch`, gerando um log de aviso sem interromper a execução do aplicativo watcher.
