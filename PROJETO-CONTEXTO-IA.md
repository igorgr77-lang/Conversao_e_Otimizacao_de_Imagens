# Contexto do Projeto: Otimizador e Conversor de Imagens WebP

> **Instruções para Agentes de IA / Assistentes**: Este documento contém a visão geral, arquitetura, regras de negócio e convenções do projeto. Leia este arquivo integralmente antes de realizar qualquer modificação ou evolução no código.

---

## 1. Visão Geral do Projeto

Este é um aplicativo CLI / Watcher de alta performance desenvolvido em **Node.js** e **TypeScript** para rodar localmente no Windows. Seu objetivo principal é otimizar e converter imagens de projetos web para o formato moderno `.webp` com suporte a resoluções responsivas automáticas.

* **Diretório Raiz**: `c:\Users\oigor\PROJETOS\Conversao_e_Otimizacao_de_Imagens`
* **Linguagem**: TypeScript (Strict Mode, ES2022 / NodeNext)
* **Runtime**: Node.js (executado via `tsx` em desenvolvimento)

---

## 2. Tecnologias & Dependências Principais

* **`sharp` (`^0.33.5`)**: Engine gráfica ultrarrápida baseada em C++ (libvips) para conversão para WebP, remoção de metadados EXIF e redimensionamento.
* **`chokidar` (`^4.0.3`)**: Monitoramento resiliente de arquivos em tempo real na pasta `/input`.
* **`p-limit` (`^6.2.0`)**: Controle de concorrência e gerenciamento da fila de tarefas assíncronas para não sobrecarregar a CPU.
* **`commander` (`^13.1.0`)**: Interface de linha de comando (CLI) com suporte a subcomandos (`watch` e `build`).
* **`picocolors` (`^1.1.1`)**: Formatação colorida de logs no terminal com indicação de bytes economizados e tempo em milissegundos.
* **`tsx` (`^4.19.2`)**: Executor TypeScript sem necessidade de etapa prévia de build manual.

---

## 3. Estrutura de Arquivos e Diretórios

```text
Conversao_e_Otimizacao_de_Imagens/
├── input/                  # Pasta de entrada monitorada (imagens originais)
├── output/                 # Pasta de saída dos arquivos WebP otimizados
├── src/
│   ├── config/
│   │   └── default-config.ts # Tipagem da AppConfig e carregador de config.json
│   ├── services/
│   │   ├── image-processor.ts # Lógica central de conversão Sharp e regras responsivas
│   │   └── watcher.ts        # Gerenciador do Chokidar + Fila p-limit
│   ├── utils/
│   │   └── logger.ts         # Métricas de conversão e estatísticas de tamanhos/KB
│   └── index.ts              # Ponto de entrada CLI (Commander)
├── config.json              # Configurações do usuário (qualidade, breakpoints, etc)
├── package.json             # Scripts e dependências do Node
├── tsconfig.json            # Configuração do compilador TypeScript
├── DESIGN.md                # Especificação do design aprovado no brainstorm
└── PROJETO-CONTEXTO-IA.md   # Este arquivo de contexto para IAs
```

---

## 4. Regras de Negócio e Comportamento

1. **Geração Responsiva Inteligente**:
   * Se a imagem original tiver largura igual ou superior a `1200px` (definido em `minWidthForResponsive` no `config.json`):
     * Gera a versão principal otimizada: `nome.webp`
     * Gera automaticamente as resoluções responsivas: `nome-1024w.webp` e `nome-640w.webp`
   * Se a imagem for pequena (largura < `1200px`), como logos, ícones e avatares:
     * Gera **apenas 1 arquivo** `nome.webp` sem criar versões responsivas maiores ou realizar upscale.

2. **Tratamento de Arquivos SVG**:
   * Arquivos com extensão `.svg` são copiados diretamente para a pasta `/output` mantendo sua natureza vetorial intacta.

3. **Preservação de Estrutura de Pastas**:
   * Se arquivos forem colocados em subpastas dentro de `/input` (ex: `/input/banners/home.jpg`), o aplicativo recria a mesma estrutura em `/output` (ex: `/output/banners/home.webp`).

4. **Estabilidade no Windows (`awaitWriteFinish`)**:
   * O Chokidar utiliza `awaitWriteFinish` com `stabilityThreshold: 300ms` para garantir que a imagem sendo copiada/colada pelo Windows Explorer foi totalmente gravada em disco antes de o `sharp` tentar abri-la.

---

## 5. Arquivo de Configuração (`config.json`)

```json
{
  "inputDir": "./input",
  "outputDir": "./output",
  "quality": 80,
  "minWidthForResponsive": 1200,
  "responsiveWidths": [1024, 640],
  "maxConcurrency": 4,
  "supportedExtensions": [".png", ".jpg", ".jpeg", ".webp", ".avif", ".tiff", ".gif", ".svg"]
}
```

---

## 6. Comandos e Scripts Disponíveis

Como o ambiente é Windows, prefira executar os comandos via `cmd /c` se estiver rodando através de automações:

* **Iniciar Watcher (Tempo Real)**:
  ```cmd
  cmd /c npm run watch
  ```
* **Processamento em Lote (Uma única execução)**:
  ```cmd
  cmd /c npm run build:images
  ```
* **Validação de Tipagem TypeScript**:
  ```cmd
  cmd /c npm run typecheck
  ```

---

## 7. Como Dar Continuidade / Guias para a IA

Ao estender ou refatorar este projeto:

1. **Manter Tipagem Estrita**: Adicione novas configurações sempre na interface `AppConfig` em `src/config/default-config.ts`.
2. **Processamento Assíncrono Não Bloqueante**: Mantenha chamadas do `sharp` utilizando buffers ou promises (`.toBuffer()`, `fs.writeFile`) envolvidas pela fila `p-limit`.
3. **Novas Funcionalidades Sugeridas**:
   * Suporte a múltiplos formatos de saída (ex: gerar simultaneamente `.avif` e `.webp`).
   * Adição de opção de watermark / marca d'água em imagens do site.
   * Integração com botões do menu de contexto do Windows Explorer.
