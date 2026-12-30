// Copia o Python do navegador para o build de demonstração (servido pelo próprio site).
import { cp, mkdir } from 'node:fs/promises'

const origem = new URL('../node_modules/pyodide/', import.meta.url)
const destino = new URL('../dist/pyodide/', import.meta.url)
const arquivos = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'pyodide-lock.json', 'python_stdlib.zip']

await mkdir(destino, { recursive: true })
await Promise.all(arquivos.map((a) => cp(new URL(a, origem), new URL(a, destino))))
console.log(`Pyodide copiado: ${arquivos.length} arquivos em dist/pyodide`)
