'use strict';
const { contextBridge, ipcRenderer: i } = require('electron');
const VAI = ['arrasta', 'solta', 'clique', 'menu', 'vivo', 'para', 'manda', 'fecha', 'central', 'pronto', 'fala-fim', 'interrompe', 'fase', 'erro', 'toca', 'vertex', 'windows', 'mudo', 'som', 'le'], VEM = ['estado', 'dados', 'audio', 'corta', 'config', 'balao', 'escuta', 'foco', 'flutua', 'olho'];
contextBridge.exposeInMainWorld('J', { vai: (k, x) => VAI.includes(k) && i.send(k, x), previa: (wav) => i.invoke('previa', wav), ouve: (x) => i.invoke('ouve', x), vem: (k, f) => VEM.includes(k) && i.on(k, (_e, x) => f(x)) });
