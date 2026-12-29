// Nomes da equipe no Vertex. O Studio continua com os nomes antigos; aqui cada um ganha o nome da espécie, com a mesma inicial.
export const NOVO = { 14: 'Hadra', 9: 'Edro', 15: 'Juno', 13: 'Torun', 1: 'Astra', 11: 'Lumo', 26: 'Ceres', 10: 'Orun', 29: 'Cora', 3: 'Lexo', 19: 'Larix', 2: 'Nira', 6: 'Miru', 4: 'Fenro', 20: 'Brumo', 21: 'Polux', 24: 'Razu', 28: 'Teron', 7: 'Rivi', 17: 'Safi', 22: 'Halu', 23: 'Luvia', 30: 'Vexo', 5: 'Bumi', 12: 'Dako', 16: 'Garok', 25: 'Akron', 27: 'Mirox', 31: 'Paxa', 33: 'Ixon', 8: 'Lia', 32: 'Íris' };
export const ANTIGO = { 14: 'Helena', 9: 'Eduardo', 15: 'Julia', 13: 'Tom', 1: 'Alice', 11: 'Lucas', 26: 'Clara', 10: 'Otávio', 3: 'Léo', 19: 'Lara', 2: 'Nina', 6: 'Mei', 4: 'Felipe', 20: 'Bruno', 21: 'Pedro', 24: 'Rafael', 28: 'Theo', 7: 'Rita', 17: 'Sofia', 22: 'Hugo', 23: 'Lívia', 30: 'Vitor', 5: 'Bia', 12: 'Davi', 16: 'Gustavo', 25: 'André', 27: 'Marcos', 31: 'Paula', 33: 'Igor' };
const raso = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase(), DE = Object.fromEntries(Object.entries(ANTIGO).map(([i, n]) => [n, NOVO[i]]));
/** Acha a pessoa pelo nome novo ou pelo antigo. */
export const achaPessoa = (l, n) => { n = raso(n); return n ? l.find((p) => raso(p.nome) === n) || l.find((p) => raso(p.antigo) === n) : undefined; };
/** Troca os nomes em um texto que o próprio programa escreveu. Não use em conteúdo do Daniel: ali "Pedro" pode ser outra pessoa. */
export const novoNome = (t) => (typeof t === 'string' ? t.replace(/(?<![\p{L}])\p{Lu}\p{L}+(?![\p{L}])/gu, (x) => DE[x] || x) : t);
export const eraNome = (n) => DE[n] || n;
export const TODOS = ['Jarvis', ...Object.values(NOVO)];
