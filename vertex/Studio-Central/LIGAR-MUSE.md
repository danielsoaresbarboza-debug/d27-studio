# Muse automático

Sem isto o Muse já funciona na Central com copiar e colar. Estes passos deixam a ida e a volta automáticas, com o kit oficial da Meta: https://github.com/facebookincubator/muse-gadget-sdk (pasta `linux`).

1. **Antes:** o Muse precisa estar ligado ao Instagram certo.
2. **WSL:** no PowerShell como administrador, `wsl --install`. Reinicie. Use essa distribuição só para o Muse.
3. **Token:** crie um em gadgets.muse.ai. Não cole em conversa.
4. **Kit:** dentro do Linux, clone o repositório e rode `bash install.sh --no-pair` na pasta `linux`, com uma conta sem `sudo` (`--run-as`).
5. **Isolamento:** em `/etc/wsl.conf`, ponha `[automount]` e `enabled=false`. Assim o Muse não vê os arquivos do Windows.
6. **Pareamento:** precisa de um Linux com Bluetooth, uma única vez. O WSL normalmente não enxerga o Bluetooth do PC. O guia `docs/raspberry-pi-2-headless.md` mostra como parear em outra máquina e copiar o estado. No celular: Configurações > Devices > Developer mode > Allow community devices.
7. **Conferir:** `musegadget send-user-msg --wait 60 "oi"` deve imprimir a resposta. Na Central: Gestão > Conferir.

O kit permite que o Muse rode comandos e leia arquivos no Linux onde está. Não testado neste PC.
