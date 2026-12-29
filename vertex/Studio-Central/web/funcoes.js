// O que cada pessoa faz, em um ícone e duas palavras. O rosto fica pequeno, ao lado. Só tela.
(() => {
'use strict';
const F = {
  1: ['Pesquisa', 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3 20 20M8 10.5h5M10.5 8v5'],
  11: ['Desempenho', 'M4 20h16M7 20v-6M12 20V6M17 20v-9'],
  26: ['Escolhe vídeos', 'M4 5h16v14H4zM8 5v14M16 5v14M4 9.5h4M4 14.5h4M16 9.5h4M16 14.5h4'],
  10: ['Acervo', 'M4 4h16v5H4zM5.5 9v11h13V9M10 13h4'],
  14: ['Posicionamento', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z'],
  9: ['Inventário', 'M9 6h11M9 12h11M9 18h11M4 6l1 1 1.8-2M4 12l1 1 1.8-2M4 18l1 1 1.8-2'],
  15: ['Calendário', 'M4 6h16v14H4zM4 10.5h16M8.5 3.5V8M15.5 3.5V8M8 14.5h3'],
  13: ['Produtos', 'M4 12.5V4h8.5L20 11.5 11.5 20zM8.5 8.5v.01'],
  8: ['Agenda e atas', 'M8 4h8v3H8zM8 5.5H5.5V21h13V5.5H16M8.5 12h7M8.5 16h5'],
  29: ['Texto final', 'M4 20l1-4L16 5l3 3L8 19zM13.5 7.5l3 3M13 20h7'],
  3: ['Carrossel X', 'M4 5h11v11H4zM9 20h11V9M7 9h5M7 12h3'],
  19: ['Sobre pessoas', 'M4 4h16v16H4zM12 8a2.3 2.3 0 1 0 0 4.6A2.3 2.3 0 0 0 12 8zM7.5 17.5c.7-2.3 2.4-3.2 4.5-3.2s3.8.9 4.5 3.2'],
  2: ['Carrossel curto', 'M3.5 6h7.5v12H3.5zM14 6h6.5v12H14z'],
  6: ['Legendas', 'M4 6h16M4 10.5h16M4 15h9M16 14l-1 6M19.5 14l-1 6M14.5 16h6M14 18.5h6'],
  4: ['Reels', 'M7 3h10v18H7zM10.5 9v6l4.5-3z'],
  20: ['Roteiros', 'M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 14h7M9 17h4'],
  21: ['Transcreve', 'M3 10v4M6 7v10M9 9.5v5M12 6v12M16 9h5M16 12.5h5M16 16h3'],
  24: ['Análises', 'M3.5 4h17v12H13l-4 4v-4H3.5zM10 7.5v5l4-2.5z'],
  28: ['Reels do dia', 'M7 3h10v18H7zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 10.5V12l1 .8'],
  7: ['Arte final', 'M12 3.5a8.5 8.5 0 1 0 0 17c1.5 0 1.8-1 1.3-2-.6-1.3.2-2.5 1.7-2.5h2.3c1.9 0 3.2-1.5 3.2-3.8 0-4.8-3.8-8.7-8.5-8.7zM8 11v.01M11 7.5v.01M15.5 8.5v.01'],
  17: ['Imagem única', 'M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 8.5v.01'],
  22: ['Revisa design', 'M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6zM9.5 12l1.8 1.8L14.8 10.3'],
  23: ['Suas fotos', 'M3.5 7.5h4L9 5h6l1.5 2.5h4V19h-17zM12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z'],
  30: ['Cria imagens', 'M4 20 14.5 9.5M12.5 7.5l4 4M17 3v4M15 5h4M20 10v3M18.5 11.5h3M7.5 5v3M6 6.5h3'],
  5: ['Stories', 'M12 3.5a8.5 8.5 0 0 1 8.5 8.5M20 15a8.5 8.5 0 0 1-16 0M3.5 12A8.5 8.5 0 0 1 9 4M12 8.5v7M8.5 12h7'],
  12: ['Comentários', 'M3.5 4h12v9H9l-3.5 3v-3h-2zM18 9h2.5v8.5h-2v3l-3.5-3h-5V16'],
  16: ['Aplicativo', 'M8 8l-4.5 4L8 16M16 8l4.5 4-4.5 4M13.5 5l-3 14'],
  25: ['Integrações', 'M6 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM18 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM12 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8.5 6h7M7.2 8.2l3.6 7.5M16.8 8.2l-3.6 7.5'],
  27: ['Cuida dos chats', 'M4 4h16v10h-8l-4 4v-4H4zM8 8h8M8 10.8h5'],
  34: ['Referências', 'M6 4h10l3 3v13H6zM16 4v3h3M9.5 11.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0zM8.8 17.5c.6-1.700 1.700-2.500 3.200-2.500s2.600.8 3.200 2.500'],
  33: ['Telas', 'M4 4.5h16v11H4zM9 19.5h6M12 15.5v4M7.5 8h5M7.5 11h3M15 8v4'],
  32: ['Entrevista', 'M12 3.5a3 3 0 0 0-3 3V11a3 3 0 0 0 6 0V6.5a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v3.5M9 20.5h6'],
  31: ['Migração', 'M4 5h6v6H4zM14 13h6v6h-6zM13.5 8H17v2.5M10.5 16H7v-2.5M15.5 9.2 17 10.7l1.5-1.5M8.5 14.8 7 13.3l-1.5 1.5'],
};
window.D27Funcao = {
  nome: (p) => F[p.id]?.[0] || p.papel, tem: (id) => !!F[id],
  svg: (id, t = 20) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${F[id]?.[1] || 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5 20c1-4 3.5-6 7-6s6 2 7 6'}"/></svg>`,
};
})();
