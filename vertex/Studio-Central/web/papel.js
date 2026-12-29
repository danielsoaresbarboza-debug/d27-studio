/* Papel: tudo o que a equipe produziu aparece em folha branca, editável. O resto da tela é o aplicativo. */
(() => {
'use strict';
const K = window.D27Central, $ = (s, r = document) => r.querySelector(s);
const hora = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
/** Da folha de volta para o texto marcado que a equipe lê. */
function marcado(no) {
  const den = (x) => [...x.childNodes].map(li).join('');
  const li = (x) => { if (x.nodeType === 3) return x.data.replace(/\u00a0/g, ' ').replace(/\s*\n\s*/g, ' '); if (x.nodeType !== 1) return ''; const t = x.tagName, d = den(x), c = d.trim(), abraca = (m) => (c ? d.replace(c, () => m + c + m) : d);
    if (t === 'BR') return '\n'; if (t === 'B' || t === 'STRONG') return abraca('**'); if (t === 'I' || t === 'EM') return abraca('*'); if (t === 'CODE') return abraca('`'); if (t === 'MARK') return abraca('==');
    if (x.dataset.u) return `[${d}](${x.dataset.u})`; if (x.dataset.ir) return `[${d}](<${x.dataset.ir}>)`; return d; };
  const bloco = (x) => { if (x.nodeType === 3) return li(x).trim(); if (x.nodeType !== 1) return ''; const t = x.tagName; let m;
    if ((m = /^H(\d)$/.exec(t))) return den(x).trim() ? '#'.repeat(+(x.dataset.n || Math.max(1, m[1] - 2))) + ' ' + den(x).trim() : ''; if (t === 'HR') return '---'; if (t === 'PRE') return '```\n' + x.textContent + '\n```';
    if (t === 'UL' || t === 'OL') return [...x.children].map((y, i) => '  '.repeat(Math.round((parseFloat(y.style.marginLeft) || 0) / 18)) + (t === 'OL' ? i + 1 + '. ' : '- ') + den(y).trim().replace(/^☐ /, '[ ] ').replace(/^☑ /, '[x] ')).join('\n');
    if (t === 'BLOCKQUOTE') return den(x).trim().split('\n').map((l) => '> ' + l).join('\n'); if (x.querySelector('table') || t === 'TABLE') return [...x.querySelectorAll('tr')].map((r, i) => { const c = [...r.children].map((y) => li(y).trim()); return `| ${c.join(' | ')} |` + (i ? '' : `\n|${c.map(() => ' --- ').join('|')}|`); }).join('\n');
    if ((t === 'DIV' || t === 'ARTICLE') && [...x.children].some((y) => /^(P|DIV|UL|OL|H\d|PRE|BLOCKQUOTE|HR)$/.test(y.tagName))) return [...x.childNodes].map(bloco).filter(Boolean).join('\n\n');
    return den(x).trim(); };
  return [...no.childNodes].map(bloco).filter(Boolean).join('\n\n');
}
/* ---------- aparência da folha: vale para todos os textos ---------- */
const OP = { tema: [['noite', 'Noturna'], ['sepia', 'Sépia'], ['clara', 'Clara']], linhas: [['justo', 'Justo'], ['normal', 'Normal'], ['solto', 'Solto']], fonte: [['app', 'Moderna'], ['livro', 'Livro'], ['maquina', 'Máquina']] }, NOMES = { tema: 'Folha', linhas: 'Entre linhas', fonte: 'Letra' }, PADRAO = { tema: 'noite', linhas: 'normal', fonte: 'app', corpo: 17 };
let ap = { ...PADRAO }, aberta = false; try { ap = { ...PADRAO, ...JSON.parse(localStorage.getItem('d27-folha') || '{}') }; } catch { /* sem guardado */ }
const veste = () => { const h = document.documentElement; for (const k of Object.keys(OP)) h.dataset['f' + k[0].toUpperCase() + k.slice(1)] = ap[k]; h.style.setProperty('--corpo', ap.corpo + 'px'); }; veste();
const ajustes = () => `<div class="ap" ${aberta ? '' : 'hidden'}>${Object.entries(OP).map(([k, l]) => `<div><span>${NOMES[k]}</span>${l.map(([v, t]) => `<button type="button" data-ap="${k}" data-v="${v}" aria-pressed="${ap[k] === v}">${t}</button>`).join('')}</div>`).join('')}<div><span>Tamanho</span><button type="button" data-ap="corpo" data-v="-1" aria-label="Diminuir a letra">A−</button><button type="button" data-ap="corpo" data-v="1" aria-label="Aumentar a letra">A+</button></div></div>`;
const aparencia = () => `<span class="ap-solto"><button type="button" class="d-bt" data-ap-abre aria-expanded="${aberta}">Aparência</button>${ajustes()}</span>`;
/* ---------- barra de texto ---------- */
const sv = (x) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x}</svg>`;
const CORES = [['', 'Cor normal'], ['#e8a33d', 'Âmbar'], ['#e2725b', 'Coral'], ['#4fae8b', 'Verde'], ['#4d9de0', 'Azul'], ['#a985e0', 'Lilás']], MARCAS = [['', 'Sem marca'], ['#e8a33d55', 'Marca âmbar'], ['#4fae8b55', 'Marca verde'], ['#4d9de055', 'Marca azul'], ['#e2725b55', 'Marca coral']];
const bt = (c, t, x) => `<button type="button" data-fmt="${c}" title="${t}" aria-label="${t}">${x}</button>`, paleta = (c, n, ic, l) => `<details class="pal"><summary title="${n}" aria-label="${n}">${ic}</summary><div>${l.map(([v, t]) => `<button type="button" data-fmt="${c}" data-v="${v}" title="${t}" aria-label="${t}" class="${v ? '' : 'sem'}" style="--c:${v || 'transparent'}"></button>`).join('')}</div></details>`;
const barraT = () => `<div class="fmt" role="toolbar" aria-label="Formato do texto">${bt('bold', 'Negrito', '<b>N</b>')}${bt('italic', 'Itálico', '<i>I</i>')}${bt('underline', 'Sublinhado', '<u>S</u>')}<s></s>${bt('h3', 'Título', 'Título')}${bt('p', 'Texto comum', 'Texto')}<s></s>${paleta('foreColor', 'Cor da letra', '<span class="ic-cor">A</span>', CORES)}${paleta('hiliteColor', 'Marca-texto', sv('<path d="m9 14 7.500-8.500 3 2.700L12 16.500H9zM5 20h14"/>'), MARCAS)}<s></s>${bt('insertUnorderedList', 'Lista', sv('<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>'))}${bt('undo', 'Desfazer', sv('<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>'))}${bt('redo', 'Refazer', sv('<path d="m16 5 4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3"/>'))}<button type="button" class="ap-b" data-ap-abre aria-expanded="${aberta}">Aparência</button></div>${ajustes()}`;
/** Só passam marcas de texto e cores. Nada de script, imagem ou endereço. */
function limpaHtml(h) {
  const d = new DOMParser().parseFromString(h, 'text/html'), BOAS = /^(P|DIV|BR|B|STRONG|I|EM|U|S|MARK|CODE|PRE|SPAN|FONT|UL|OL|LI|H[1-6]|HR|BLOCKQUOTE|TABLE|TBODY|THEAD|TR|TD|TH|BUTTON)$/;
  for (const x of [...d.body.querySelectorAll('*')]) { if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|MATH|TEMPLATE)$/i.test(x.tagName)) { x.remove(); continue; } if (!BOAS.test(x.tagName)) { x.replaceWith(...x.childNodes); continue; } const cor = x.style.color || (x.tagName === 'FONT' && x.getAttribute('color')) || '', fu = x.style.backgroundColor, ml = x.style.marginLeft, cl = x.className === 'lk' || x.className === 'tb' || x.className === 'd-tabela' ? x.className : '', { u, ir, n } = x.dataset; for (const a of [...x.attributes]) x.removeAttribute(a.name); if (cor) x.style.color = cor; if (fu) x.style.backgroundColor = fu; if (ml && x.tagName === 'LI') x.style.marginLeft = ml; if (cl) x.className = cl; if (u) x.dataset.u = u; if (ir) x.dataset.ir = ir; if (n) x.dataset.n = n; }
  return d.body.innerHTML;
}
function papel(m) {
  const html = K.mais.limpo(m.texto), ab = html.indexOf('>') + 1, fe = html.indexOf('</article>'), resto = html.slice(fe + 10);
  if (/^\s*[\[{]/.test(m.texto)) return `<div class="papel"><div class="papel-b"><span>Dados da entrega</span></div><article class="doc priv"><pre>${K.e(m.texto)}</pre></article></div>`;
  return `<div class="papel" data-papel="${K.e(m.id)}" data-base="${K.e(m.base || '')}"><div class="papel-b"><span class="papel-s" role="status">${m.editado ? `Editado por você em ${hora(m.editado)}` : 'Clique no texto para mudar'}</span>${m.editado ? '<button class="papel-v" data-papel-volta>Voltar ao original</button>' : ''}</div><div class="folha-p">${barraT()}<article class="doc priv" contenteditable="true" spellcheck="true" lang="pt-BR" role="textbox" aria-multiline="true" aria-label="Texto da entrega, editável">${m.html ? limpaHtml(m.html) : html.slice(ab, fe)}</article></div></div>${resto}`;
}
let tempo = 0; const diz = (f, t) => { const s = $('.papel-s', f); if (s) s.textContent = t; };
async function guarda(f, corpo) {
  const a = $('article', f); if (!a.dataset.sujo && corpo === undefined) return; clearTimeout(tempo); const t = corpo === null ? null : marcado(a); if (t === '') { diz(f, 'O texto não pode ficar vazio'); return; } delete a.dataset.sujo; diz(f, 'Salvando');
  try { const r = await (await fetch('/acao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'edita-entrega', id: f.dataset.papel, base: f.dataset.base, texto: t, html: t === null ? '' : limpaHtml(a.innerHTML) }) })).json(); if (!r.ok) throw Error(r.texto); diz(f, 'Salvo'); setTimeout(K.puxa, corpo === null ? 50 : 1500); } catch (x) { a.dataset.sujo = 1; diz(f, x.message && !/fetch/i.test(x.message) ? x.message : 'Não salvou. Tento de novo quando você mexer.'); }
}
document.addEventListener('input', (v) => { const a = v.target.closest?.('.papel article'); if (!a) return; a.dataset.sujo = 1; diz(a.closest('.papel'), 'Editando'); clearTimeout(tempo); tempo = setTimeout(() => guarda(a.closest('.papel')), 1200); });
document.addEventListener('focusout', (v) => { const a = v.target.closest?.('.papel article'); if (a) guarda(a.closest('.papel')); });
document.addEventListener('focusin', (v) => { if (v.target.closest?.('.papel article')) try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch { /* navegador antigo */ } });
document.addEventListener('paste', (v) => { if (!v.target.closest?.('.papel article')) return; v.preventDefault(); document.execCommand('insertText', false, v.clipboardData.getData('text/plain')); });
document.addEventListener('click', (v) => { const b = v.target.closest?.('[data-papel-volta]'); if (b) { delete $('article', b.closest('.papel')).dataset.sujo; guarda(b.closest('.papel'), null); } });
const mexeu = (a) => { a.dataset.sujo = 1; diz(a.closest('.papel'), 'Editando'); clearTimeout(tempo); tempo = setTimeout(() => guarda(a.closest('.papel')), 1200); };
const acende = () => { for (const f of document.querySelectorAll('.papel')) if (f.contains(document.activeElement)) for (const b of f.querySelectorAll('[data-fmt=bold],[data-fmt=italic],[data-fmt=underline],[data-fmt=insertUnorderedList]')) { try { b.setAttribute('aria-pressed', document.queryCommandState(b.dataset.fmt)); } catch { /* sem estado */ } } };
document.addEventListener('selectionchange', acende);
document.addEventListener('mousedown', (v) => { if (v.target.closest?.('.fmt')) v.preventDefault(); }); // a seleção do texto continua viva
document.addEventListener('click', (v) => {
  const b = v.target.closest?.('[data-fmt]'), x = v.target.closest?.('[data-ap]'), o = v.target.closest?.('[data-ap-abre]');
  for (const d of document.querySelectorAll('.pal[open]')) if (!d.contains(v.target) || b) d.open = false;
  if (b) { const a = $('article', b.closest('.papel')), c = b.dataset.fmt, cor = /Color$/.test(c); if (document.activeElement !== a) a.focus(); document.execCommand('styleWithCSS', false, cor);
    if (c === 'h3' || c === 'p') document.execCommand('formatBlock', false, c); else if (cor) document.execCommand(c, false, b.dataset.v || (c === 'foreColor' ? getComputedStyle(a).color : 'transparent')); else document.execCommand(c); mexeu(a); acende(); return; }
  if (o) { aberta = !aberta; const z = o.closest('.folha-p,.ap-solto'); $('.ap', z).hidden = !aberta; o.setAttribute('aria-expanded', aberta); return; }
  if (x) { const k = x.dataset.ap; ap[k] = k === 'corpo' ? Math.min(24, Math.max(14, ap.corpo + +x.dataset.v)) : x.dataset.v; try { localStorage.setItem('d27-folha', JSON.stringify(ap)); } catch { /* segue só nesta sessão */ } veste(); for (const y of document.querySelectorAll(`[data-ap="${k}"]`)) if (k !== 'corpo') y.setAttribute('aria-pressed', y.dataset.v === ap[k]); }
});
K.papel = papel; K.aparencia = aparencia; K.limpaHtml = limpaHtml; K.marcado = marcado; K.editando = () => !!document.querySelector('.papel article[data-sujo],.papel article:focus');
})();
