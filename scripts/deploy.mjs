// Публікація сайту на GitHub Pages без GitHub Actions:
// збирає проєкт і відправляє папку dist у гілку gh-pages.
// Запуск: npm run deploy
import { execSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'

const run = (cmd, cwd = '.') => execSync(cmd, { cwd, stdio: 'inherit' })
const out = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim()

const remote = out('git remote get-url origin')

run('npm run build')
writeFileSync('dist/.nojekyll', '') // щоб GitHub Pages не обробляв файли через Jekyll

if (!existsSync('dist/.git')) run('git init -q -b gh-pages', 'dist')
run('git add -A', 'dist')
try {
  run(`git commit -q -m "Deploy ${new Date().toISOString()}"`, 'dist')
} catch {
  console.log('Змін немає — публікую поточну версію')
}
run(`git push -f ${remote} gh-pages`, 'dist')

console.log('\nГотово! Сайт оновиться за 1–2 хвилини: https://getik124.github.io/lr2/')
