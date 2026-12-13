// Web sürümünü (dist) GitHub Pages'in yayınladığı gh-pages dalına gönderir.
// Dal her seferinde sıfırdan oluşturulur; böylece içinde yalnızca
// dist klasörünün içeriği bulunur.
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const dist = path.join(__dirname, '..', 'dist');

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist bulunamadı. Önce "npx expo export -p web" çalıştırın.');
  process.exit(1);
}

const remote = execSync('git remote get-url origin').toString().trim();
const hedef = fs.mkdtempSync(path.join(os.tmpdir(), 'fittrack-pages-'));

fs.cpSync(dist, hedef, { recursive: true });

// Expo dosya adlarında "_" kullanır; Jekyll bunları gizler.
fs.writeFileSync(path.join(hedef, '.nojekyll'), '');
// Sayfa yenilenince (ör. /kayit) uygulama yine açılsın.
fs.copyFileSync(path.join(hedef, 'index.html'), path.join(hedef, '404.html'));

const git = komut => execSync(`git ${komut}`, { cwd: hedef, stdio: 'inherit' });

git('init -q');
git('checkout -q -b gh-pages');
git('add -A');
git('commit -q -m "Web surumu yayinlandi"');
git(`push -q --force "${remote}" gh-pages`);

fs.rmSync(hedef, { recursive: true, force: true });
console.log('Yayınlandı: gh-pages dalı güncellendi.');
