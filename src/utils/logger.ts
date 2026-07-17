import pc from 'picocolors';

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function logConversion(
  relativePath: string,
  originalBytes: number,
  outputBytes: number,
  timeMs: number,
  variantInfo = ''
): void {
  const diffBytes = originalBytes - outputBytes;
  const percentSaved = originalBytes > 0 ? ((diffBytes / originalBytes) * 100).toFixed(1) : '0';
  
  const savedStr = diffBytes >= 0 
    ? pc.green(`-${percentSaved}% (${formatBytes(diffBytes)})`)
    : pc.red(`+${Math.abs(Number(percentSaved))}% (${formatBytes(Math.abs(diffBytes))})`);

  const tag = variantInfo ? pc.cyan(`[${variantInfo}]`) : pc.bold(pc.blue('[WEBP]'));

  console.log(
    `${pc.green('✔')} ${tag} ${pc.bold(relativePath)}: ` +
    `${pc.dim(formatBytes(originalBytes))} ➔ ${pc.bold(formatBytes(outputBytes))} ` +
    `| ${savedStr} | ${pc.yellow(`${timeMs}ms`)}`
  );
}

export function logCopy(relativePath: string, bytes: number): void {
  console.log(
    `${pc.green('✔')} ${pc.magenta('[SVG COPY]')} ${pc.bold(relativePath)} (${formatBytes(bytes)})`
  );
}

export function logError(relativePath: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`${pc.red('✖ [ERRO]')} Falha ao processar ${pc.bold(relativePath)}: ${message}`);
}

export function logInfo(message: string): void {
  console.log(`${pc.cyan('ℹ')} ${message}`);
}

export function logSuccess(message: string): void {
  console.log(`${pc.green('✔')} ${message}`);
}
