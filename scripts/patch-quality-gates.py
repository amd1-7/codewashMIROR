import sys

def patcher(chemin, ancien, nouveau):
    s = open(chemin, encoding='utf-8').read()
    if s.count(ancien) != 1:
        sys.exit("Bloc introuvable dans " + chemin + ", rien n'a été modifié")
    return s.replace(ancien, nouveau)

v = patcher('vite.config.js',
  "      exclude: ['src/**/*.test.{js,jsx,ts,tsx}', 'src/main.jsx', 'src/test/**'],\n",
  "      exclude: ['src/**/*.test.{js,jsx,ts,tsx}', 'src/main.jsx', 'src/test/**'],\n"
  "      thresholds: {\n        lines: 61,\n        statements: 60,\n        branches: 56,\n        functions: 51,\n      },\n")
c = patcher('.github/workflows/ci.yml',
  "      # 6. Le jeu doit se construire\n",
  "      # 5b. Analyse statique : code mort (knip) et duplication (jscpd)\n      - name: Analyse statique (code mort et duplication)\n        run: npm run analyse\n\n      # 6. Le jeu doit se construire\n")
open('vite.config.js', 'w', encoding='utf-8').write(v)
open('.github/workflows/ci.yml', 'w', encoding='utf-8').write(c)
print('vite.config.js et ci.yml modifiés')
