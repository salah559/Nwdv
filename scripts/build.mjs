import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const ROOT_FILES = [
  'index.html',
  'services.html',
  'service.html',
  'work.html',
  'case-study.html',
  'about.html',
  'process.html',
  'insights.html',
  'post.html',
  'calculator.html',
  'faq.html',
  'contact.html',
  'start-project.html',
  'admin.html',
  'admin-login.html',
  'robots.txt',
  'sitemap.xml'
];

async function copyFile(src, dest) {
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.copyFile(src, dest);
}

async function copyDir(src, dest) {
  await fs.cp(src, dest, { recursive: true });
}

async function build() {
  await fs.rm(DIST, { recursive: true, force: true });
  await fs.mkdir(DIST, { recursive: true });

  for (const file of ROOT_FILES) {
    await copyFile(path.join(ROOT, file), path.join(DIST, file));
  }

  await copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));

  // Vendor assets referenced by index.html (Three.js) and calculator.html (PDF export)
  const threeDir = path.join(ROOT, 'node_modules', 'three');
  const distThree = path.join(DIST, 'vendor', 'three');
  await copyFile(path.join(threeDir, 'build', 'three.module.js'), path.join(distThree, 'build', 'three.module.js'));
  await copyFile(path.join(threeDir, 'build', 'three.core.js'), path.join(distThree, 'build', 'three.core.js'));
  await copyDir(path.join(threeDir, 'examples', 'jsm'), path.join(distThree, 'examples', 'jsm'));

  await copyFile(
    path.join(ROOT, 'node_modules', 'jspdf', 'dist', 'jspdf.umd.min.js'),
    path.join(DIST, 'vendor', 'jspdf', 'jspdf.umd.min.js')
  );
  await copyFile(
    path.join(ROOT, 'node_modules', 'html2canvas', 'dist', 'html2canvas.min.js'),
    path.join(DIST, 'vendor', 'html2canvas', 'html2canvas.min.js')
  );

  console.log(`Built ${ROOT_FILES.length} HTML/root files + assets + vendor bundles into dist/`);
}

build().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
