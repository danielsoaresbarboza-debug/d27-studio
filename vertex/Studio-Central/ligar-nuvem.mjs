// Daniel roda com dois cliques. Pergunta o login, e guarda só a sessão, cifrada pelo Windows. A senha não é gravada.
import { createInterface } from 'node:readline'; import { fileURLToPath } from 'node:url'; import { join } from 'node:path'; import { criarNuvem, PROJETO, CHAVE_PUBLICA } from './nuvem.mjs';
const A = fileURLToPath(new URL('.', import.meta.url)), N = criarNuvem({ config: join(A, 'minhas-nuvem.json'), sessao: join(A, 'minhas-nuvem.dpapi') });
if (process.argv[2] === 'desligar') { N.desliga(); console.log('Nuvem desligada neste PC.'); process.exit(0); }
const pergunta = (q, oculto) => new Promise((ok) => { const r = createInterface({ input: process.stdin, output: process.stdout, terminal: true }); r.question(q, (x) => { r.close(); if (oculto) console.log(); ok(x.trim()); }); if (oculto) r._writeToOutput = () => {}; });
console.log('Projeto: ' + PROJETO + '\n'); const chave = CHAVE_PUBLICA, email = await pergunta('E-mail do usuario criado no Supabase: '), senha = await pergunta('Senha (nao aparece enquanto digita): ', true);
try { await N.liga({ chave, email, senha }); console.log('\nPronto. Feche e abra a Central.'); } catch (e) { console.log('\nNao ligou: ' + e.message); process.exit(1); }
