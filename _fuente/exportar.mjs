import {copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, statSync} from 'node:fs';
import {dirname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const argument = process.argv[2];
if (!argument) throw new Error('Uso: node _fuente/exportar.mjs <carpeta nueva>');
const target = resolve(argument);
if (existsSync(target)) throw new Error('La carpeta de salida debe ser nueva.');

execFileSync(process.execPath, [resolve(root, '_fuente/generar.mjs'), '--verificar'], {stdio: 'inherit'});
const programs = JSON.parse(readFileSync(resolve(root, '_fuente/cursos.json'), 'utf8'));
const files = new Set([
  'index.html', 'escuelas.html', 'experiencia.html', 'kubiq-progress.html', 'privacidad.html', 'acceso-estudiantes.html', 'reservas.html',
  'sitemap.xml', 'robots.txt', 'llms.txt', 'llms-full.txt',
  ...programs.map(program => `programas/${program.id}/index.html`),
]);
const assetPattern = /(?:imagenes|scripts)\/[a-z\d_./%-]+\.(?:css|gif|ico|jpe?g|js|png|svg|webp|woff2?)\b/gi;

for (const relative of files) {
  if (!/\.(?:html|js|css)$/i.test(relative)) continue;
  const content = readFileSync(resolve(root, relative), 'utf8');
  for (const [asset] of content.matchAll(assetPattern)) {
    if (asset.split('/').includes('..')) throw new Error(`Recurso público fuera de su carpeta: ${asset}`);
    files.add(asset);
  }
}

const publicRoot = realpathSync(root) + sep;
for (const relative of files) {
  const source = resolve(root, relative);
  if (!existsSync(source) || !realpathSync(source).startsWith(publicRoot) || !statSync(source).isFile()) {
    throw new Error(`Archivo público inexistente o fuera del sitio: ${relative}`);
  }
}

for (const relative of files) {
  const destination = resolve(target, relative);
  mkdirSync(dirname(destination), {recursive: true});
  copyFileSync(resolve(root, relative), destination);
}
console.log(`Exportación verificada: ${files.size} archivos en ${target}`);
