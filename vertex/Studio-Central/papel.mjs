// Papel de parede no monitor certo. O Lively às vezes devolve a tela deslocada depois de recarregar:
// ela começa no canto do primeiro monitor e fica metade em cada um. Aqui o Vertex confere e põe no lugar.
import { spawn } from 'node:child_process'; import { writeFileSync, renameSync, mkdirSync } from 'node:fs'; import { join } from 'node:path';
const CS = `using System; using System.Collections.Generic; using System.Diagnostics; using System.Runtime.InteropServices; using System.Text;
public static class D27Papel {
  [StructLayout(LayoutKind.Sequential)] public struct R { public int L, T, D, B; }
  delegate bool W(IntPtr h, IntPtr p); delegate bool M(IntPtr m, IntPtr dc, ref R r, IntPtr p);
  [DllImport("user32.dll")] static extern bool EnumWindows(W f, IntPtr p);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr h, W f, IntPtr p);
  [DllImport("user32.dll")] static extern bool EnumDisplayMonitors(IntPtr dc, IntPtr c, M f, IntPtr p);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr h, uint f);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern int MapWindowPoints(IntPtr a, IntPtr b, ref R r, uint n);
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr d, int x, int y, int w, int a, uint f);
  [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr v);
  static string T(R r) { return r.L + "," + r.T + "," + (r.D - r.L) + "," + (r.B - r.T); }
  static bool Q(R a, R b) { return Math.Abs(a.L - b.L) < 4 && Math.Abs(a.T - b.T) < 4 && Math.Abs(a.D - b.D) < 4 && Math.Abs(a.B - b.B) < 4; }
  static bool S(R a, R b) { return Math.Abs((a.D - a.L) - (b.D - b.L)) < 4 && Math.Abs((a.B - a.T) - (b.B - b.T)) < 4; }
  public static string Confere(bool arruma) {
    try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch { }
    var telas = new List<R>(); EnumDisplayMonitors(IntPtr.Zero, IntPtr.Zero, delegate(IntPtr m, IntPtr dc, ref R r, IntPtr p) { telas.Add(r); return true; }, IntPtr.Zero);
    var pids = new HashSet<uint>(); foreach (var p in Process.GetProcesses()) if (p.ProcessName.StartsWith("Lively.Player", StringComparison.OrdinalIgnoreCase)) pids.Add((uint)p.Id);
    var js = new List<IntPtr>();
    W olha = delegate(IntPtr h, IntPtr p) { uint q; GetWindowThreadProcessId(h, out q); if (!pids.Contains(q) || !IsWindowVisible(h)) return true; uint q2; GetWindowThreadProcessId(GetAncestor(h, 1), out q2); if (!pids.Contains(q2) && !js.Contains(h)) js.Add(h); return true; };
    EnumWindows(delegate(IntPtr h, IntPtr p) { olha(h, p); EnumChildWindows(h, olha, p); return true; }, IntPtr.Zero);
    var s = new StringBuilder(); foreach (var t in telas) s.Append("tela " + T(t) + "\\n");
    foreach (var h in js) { R r; GetWindowRect(h, out r); if (r.D - r.L < 300 || r.B - r.T < 300) continue;
      bool ok = false; int alvo = -1, iguais = 0; for (int i = 0; i < telas.Count; i++) { if (Q(r, telas[i])) ok = true; if (S(r, telas[i])) { alvo = i; iguais++; } }
      if (ok) { s.Append("certo " + T(r) + "\\n"); continue; }
      if (iguais != 1) { s.Append("duvida " + T(r) + "\\n"); continue; }
      if (!arruma) { s.Append("fora " + T(r) + "\\n"); continue; }
      R c = telas[alvo]; IntPtr pai = GetAncestor(h, 1); if (pai != IntPtr.Zero) MapWindowPoints(IntPtr.Zero, pai, ref c, 2);
      SetWindowPos(h, IntPtr.Zero, c.L, c.T, c.D - c.L, c.B - c.T, 0x0014); System.Threading.Thread.Sleep(700);
      R n; GetWindowRect(h, out n); s.Append((Q(n, telas[alvo]) ? "movido " : "resistiu ") + T(r) + " > " + T(n) + "\\n"); }
    return s.ToString(); } }`;
const roda = (cmd, env = {}, ms = 40000) => new Promise((ok) => { let t = ''; const c = spawn('powershell.exe', ['-NoProfile', '-Command', cmd], { windowsHide: true, env: { ...process.env, ...env } }), m = setTimeout(() => c.kill(), ms); c.stdout.on('data', (x) => { t += x; }); c.stderr.on('data', (x) => { t += x; }); c.on('error', (e) => { clearTimeout(m); ok({ n: -1, t: e.message }); }); c.on('close', (n) => { clearTimeout(m); ok({ n, t: t.trim() }); }); });
/** Lê o que o Windows respondeu. */
export function resumo(t = '') { const l = String(t).split(/\r?\n/).map((x) => x.trim()).filter(Boolean), q = (k) => l.filter((x) => x.startsWith(k + ' ')).length, r = { telas: q('tela'), certos: q('certo'), movidos: q('movido'), falhas: q('resistiu') + q('fora') + q('duvida') }; r.texto = !r.telas ? 'não respondeu' : r.falhas ? 'fora do lugar' : r.movidos ? 'posto no monitor certo' : r.certos ? 'no lugar' : 'fechado'; return r; }
const mede = () => roda('Add-Type -TypeDefinition $env:D27_PAPEL; [D27Papel]::Confere($true)', { D27_PAPEL: CS });
const recarrega = () => roda("$p=(Get-Process Lively -ErrorAction SilentlyContinue | Select-Object -First 1).Path; if(-not $p){exit 3}; foreach($m in 1,2){ Start-Process -FilePath $p -ArgumentList 'setwp','--file','reload','--monitor',$m; Start-Sleep -Seconds 4 }");
/** Confere e põe no lugar. Só recarrega o Lively se mover não resolver. Uma conferência por vez. */
let indo = null;
export function confere(aqui, { med = mede, rec = recarrega, espera = 6000 } = {}) {
  return indo ||= (async () => { let a = await med(), r = resumo(a.t); const passos = [a.t]; if (r.falhas) { await rec(); await new Promise((x) => setTimeout(x, espera)); a = await med(); r = resumo(a.t); passos.push(a.t); }
    if (aqui) try { const d = join(aqui, 'atualizacoes'), f = join(d, 'papel.json'); mkdirSync(d, { recursive: true }); writeFileSync(f + '.tmp', JSON.stringify({ quando: new Date().toISOString(), ...r, passos }, null, 1)); renameSync(f + '.tmp', f); } catch { /* só registro */ } return r; })().finally(() => { indo = null; });
}
