/* Projetos do Reactex: ficam só neste aparelho, dentro do navegador. O vídeo é guardado uma vez; depois só as escolhas mudam. */
(() => {
  let banco = null;
  const espera = (r) => new Promise((ok, no) => ((r.onsuccess = () => ok(r.result)), (r.onerror = () => no(r.error))));
  const abre = () =>
    (banco ||= new Promise((ok, no) => {
      const r = indexedDB.open('reactex', 1);
      r.onupgradeneeded = () => {
        r.result.createObjectStore('projetos', { keyPath: 'id' });
        r.result.createObjectStore('arquivos');
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ((banco = null), no(r.error));
    }));
  const feito = (t) => new Promise((ok, no) => ((t.oncomplete = () => ok()), (t.onabort = t.onerror = () => no(t.error || Error('Não deu para guardar.')))));

  const P = {
    async lista() {
      const b = await abre();
      return (await espera(b.transaction('projetos').objectStore('projetos').getAll())).sort((a, z) => z.quando - a.quando);
    },
    async guarda(p) {
      const b = await abre(), t = b.transaction('projetos', 'readwrite');
      t.objectStore('projetos').put(p);
      return feito(t);
    },
    /** Arquivo entra uma vez, com chave própria. */
    async poeArquivo(chave, arquivo) {
      const b = await abre(), t = b.transaction('arquivos', 'readwrite');
      t.objectStore('arquivos').put(arquivo, chave);
      return feito(t);
    },
    async pegaArquivo(chave) {
      const b = await abre();
      return espera(b.transaction('arquivos').objectStore('arquivos').get(chave));
    },
    /** Tira os arquivos do projeto que ele não usa mais. */
    async limpa(id, usados) {
      const b = await abre(), t = b.transaction('arquivos', 'readwrite'), s = t.objectStore('arquivos');
      for (const k of await espera(s.getAllKeys(IDBKeyRange.bound(id + '/', id + '/\uffff')))) usados.includes(k) || s.delete(k);
      return feito(t);
    },
    async apaga(id) {
      const b = await abre(), t = b.transaction(['projetos', 'arquivos'], 'readwrite');
      t.objectStore('projetos').delete(id);
      t.objectStore('arquivos').delete(IDBKeyRange.bound(id + '/', id + '/\uffff'));
      return feito(t);
    },
  };
  globalThis.RXProjetos = P;
})();
