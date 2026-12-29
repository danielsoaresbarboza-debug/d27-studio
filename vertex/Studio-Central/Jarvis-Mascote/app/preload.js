'use strict';
const { contextBridge, ipcRenderer: i } = require('electron');
const VAI = ['arrasta', 'solta', 'clique', 'menu', 'vivo', 'para', 'manda', 'fecha', 'central', 'pronto', 'fala-fim', 'interrompe', 'fase', 'erro', 'toca', 'vertex', 'windows'], VEM = ['estado', 'dados', 'audio', 'corta', 'config', 'balao', 'escuta', 'foco', 'flutua'];
contextBridge.exposeInMainWorld('J', { vai: (k, x) => VAI.includes(k) && i.send(k, x), ouve: (wav) => i.invoke('ouve', wav), vem: (k, f) => VEM.includes(k) && i.on(k, (_e, x) => f(x)) });
