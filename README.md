# 🖼️ Conversor e Otimizador Inteligente de Imagens WebP

Aplicação CLI e **Watcher em tempo real** desenvolvida em **Node.js** e **TypeScript** para otimizar e converter automaticamente imagens para `.webp` com suporte a **resoluções responsivas inteligentes** para web pages.

---

## ⚡ Principais Funcionalidades

* 🚀 **Watcher em Tempo Real**: Arraste imagens para a pasta `input/` e elas serão convertidas instantaneamente para a pasta `output/`.
* 💡 **Geração Responsiva Inteligente**:
  * Imagens com largura $\ge$ `1200px` geram automaticamente 3 resoluções (`hero.webp`, `hero-1024w.webp` e `hero-640w.webp`) perfeitas para uso com atributos `srcset` ou elementos `<picture>`.
  * Imagens pequenas (logos, ícones, avatares) geram apenas **1 arquivo** WebP otimizado sem poluir suas pastas.
* 📦 **Preservação de Subpastas**: Mantém intacta a estrutura de diretórios inserida na pasta de entrada (ex: `input/banners/home.jpg` ➔ `output/banners/home.webp`).
* 🎨 **Suporte Vetorial**: Arquivos `.svg` são copiados mantendo seu formato vetorial limpo.
* 🔒 **Privacidade & Peso**: Remoção automática de metadados EXIF (dados de câmera, localização GPS, etc.).
* 📈 **Métricas no Terminal**: Exibe o ganho de redução em KB e porcentagem economizada para cada imagem processada.

---

## 📋 Pré-requisitos

Para rodar este aplicativo, você precisará ter o **Node.js** (versão 18 ou superior) instalado em sua máquina.

### Como instalar o Node.js no Windows pelo Terminal:
Abra o Prompt de Comando ou PowerShell e execute:
```powershell
winget install OpenJS.NodeJS.LTS
```
> *Após o término da instalação, feche o terminal e abra um novo.*

---

## 🛠️ Passo a Passo de Instalação

1. **Clonar este repositório**:
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd Conversao_e_Otimizacao_de_Imagens
   ```

2. **Instalar as dependências do projeto**:
   ```bash
   npm install
   ```

---

## 🖥️ Como Usar

### Modo 1: Watcher em Tempo Real (Recomendado para o dia a dia)
Fica escutando a pasta `input/` e converte qualquer nova imagem assim que for colada ou salva nela:

```bash
npm run watch
```
> *Para encerrar o monitoramento, pressione `Ctrl + C` no terminal.*

### Modo 2: Processamento em Lote Único
Processa todas as imagens presentes na pasta `input/` de uma só vez e finaliza a execução:

```bash
npm run build:images
```

---

## ⚙️ Personalização (`config.json`)

Você pode ajustar os parâmetros do aplicativo editando o arquivo `config.json` na raiz do projeto:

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

* **`quality`**: Nível de qualidade WebP (0 a 100). O valor `80` oferece o melhor equilíbrio entre peso e qualidade visual.
* **`minWidthForResponsive`**: Largura mínima em pixels para ativar a geração das versões responsivas.
* **`responsiveWidths`**: Lista de larguras para gerar as versões responsivas (ex: `1024w`, `640w`).
* **`maxConcurrency`**: Quantidade máxima de conversões paralelas simultâneas (evita travar o processador).

---

## ❓ Solução de Problemas (Troubleshooting)

### Erro de Política de Execução no PowerShell Windows
Se você receber o erro *"a execução de scripts foi desabilitada neste sistema"*, execute os comandos precedidos por `cmd /c`:
```cmd
cmd /c npm run watch
```

---

## 📄 Licença

Este projeto está sob a licença ISC. Fique à vontade para utilizá-lo e adaptá-lo nos seus projetos!
