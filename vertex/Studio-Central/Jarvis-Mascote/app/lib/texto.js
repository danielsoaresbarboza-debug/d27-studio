'use strict';
/** Prepara o texto para a voz: sem marcação, links nem símbolos que ficam estranhos lidos em voz alta. */
const limpa = (t) => String(t || '').replace(/```[\s\S]*?(```|$)/g, ' ').replace(/https?:\/\/\S+/g, 'o link').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, '').replace(/[*_#`>|~]+/g, '').replace(/\p{Extended_Pictographic}/gu, '').replace(/\bD27\b/g, 'D vinte e sete').replace(/\bIAs\b/g, 'i ás').replace(/\bIA\b/g, 'i á')
  .replace(/[“”"]/g, '').replace(/\s*[–—]\s*/g, ', ').replace(/[ \t]+/g, ' ').trim();
/** Frases completas a partir de "de". Devolve as frases e até onde já leu. */
function frases(t, de, fim) {
  const l = []; let i = de; const re = /[.!?…]+["”')]*(?=\s)|\n+/g; re.lastIndex = de; let m;
  while ((m = re.exec(t))) { const at = m.index + m[0].length, f = t.slice(i, at); if (/\b(?:Sr|Sra|Dr|Dra|ex|etc|nº|art)\.$/i.test(f.trim()) || /(?:^|\s)\d+\.$/.test(f)) continue; if (f.trim().length < 12 && !fim && !/\n/.test(m[0])) continue; if (f.trim()) l.push(f.trim()); i = at; }
  if (fim && t.slice(i).trim()) { l.push(t.slice(i).trim()); i = t.length; }
  return { l, ate: i };
}
/** O primeiro trecho sai logo, em uma vírgula ou depois de algumas palavras, para ele começar a falar antes da frase acabar. */
function comeco(t, fim) {
  const m = /[,;:.!?…](?=\s)/g; let x; while ((x = m.exec(t))) { const at = x.index + 1; if (at >= 14 && !/\d[.,]$/.test(t.slice(0, at)) && !/\b(?:Sr|Sra|Dr|Dra|ex|etc)\.$/i.test(t.slice(0, at))) return at; if (at > 60) break; }
  if (!fim && t.length > 64) { const e = t.lastIndexOf(' ', 58); if (e > 30) return e; } return 0;
}
/** A frase parece terminada? Se parou em "e", "que", "para"... ele ainda está pensando. */
const terminou = (t) => { const s = String(t || '').trim(); return !!s && !/(?:,|\.\.\.|…|-)$/.test(s) && !/(?:^|\s)(?:e|que|mas|ou|se|porque|por|para|pra|pro|de|do|da|dos|das|com|sem|em|no|na|o|a|os|as|um|uma|então|tipo|meu|minha|esse|essa|quando|como|é|eu|ah|hum|é que)[.!]?$/i.test(s); };
/** O Whisper inventa estas frases quando só ouve silêncio ou ruído. */
const fantasma = (t) => { const s = String(t || '').trim(); return !/[\p{L}\d]/u.test(s) || /amara\.org|legendas? (?:pela|por|em)|inscreva-se no canal|obrigad[oa] por assistir|transcrição e legendas|^[\s([♪]*(?:música|aplausos|risos|silêncio)[\s)\].!♪]*$/i.test(s); };
const tchau = (t) => /^(?:ok[, ]+)?(?:(?:pode )?(?:encerrar|encerra|parar|para|desligar|desliga)(?: (?:a )?(?:conversa|voz|microfone))?|tchau|até (?:mais|logo|depois))(?:[, ]+jarvis)?[.! ]*$/i.test(String(t || '').trim());
module.exports = { limpa, frases, comeco, terminou, fantasma, tchau };
