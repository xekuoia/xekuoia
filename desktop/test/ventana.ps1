# Installs with the window, as a person would: it checks that there is progress, clicks "Abrir xekuoia" with the mouse and checks that it opens.
# The pictures of each screen go to the log as text (SHOT name base64), to be able to look at them.
param([string]$exe)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class W {
  public delegate bool P(IntPtr h, IntPtr l);
  [StructLayout(LayoutKind.Sequential)] public struct R { public int L, T, Rr, B; }
  [DllImport("user32.dll")] static extern bool EnumWindows(P p, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr h, P p, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr SendMessage(IntPtr h, int m, IntPtr w, StringBuilder l);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint f, int x, int y, uint d, IntPtr e);
  public static string Class(IntPtr h) { var s = new StringBuilder(200); GetClassName(h, s, 200); return s.ToString(); }
  public static string Text(IntPtr h) { var s = new StringBuilder(500); SendMessage(h, 0x0D, (IntPtr)500, s); return s.ToString(); }
  public static List<IntPtr> Tops(uint pid) { var o = new List<IntPtr>(); EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p); if (p == pid && IsWindowVisible(h)) o.Add(h); return true; }, IntPtr.Zero); return o; }
  public static List<IntPtr> Kids(IntPtr t) { var o = new List<IntPtr>(); EnumChildWindows(t, (h, l) => { o.Add(h); return true; }, IntPtr.Zero); return o; }
}
'@
function Shot($h, $name) {
  $r = New-Object W+R; [W]::GetWindowRect($h, [ref]$r) | Out-Null
  $b = New-Object System.Drawing.Bitmap ($r.Rr - $r.L), ($r.B - $r.T); $g = [System.Drawing.Graphics]::FromImage($b); $g.CopyFromScreen($r.L, $r.T, 0, 0, $b.Size)
  $m = New-Object System.IO.MemoryStream; $c = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
  $q = New-Object System.Drawing.Imaging.EncoderParameters 1; $q.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 88L
  $b.Save($m, $c, $q); $t = [Convert]::ToBase64String($m.ToArray()); for ($i = 0; $i -lt $t.Length; $i += 3000) { "SHOT $name " + $t.Substring($i, [Math]::Min(3000, $t.Length - $i)) }
}
$p = Start-Process $exe '/lang=3082' -PassThru; $bar = 0; $done = $false; $end = (Get-Date).AddSeconds(150)
while (!$done -and (Get-Date) -lt $end -and !$p.HasExited) {
  foreach ($t in [W]::Tops($p.Id)) {
    $kids = [W]::Kids($t); $seen = @($kids | Where-Object { [W]::IsWindowVisible($_) })
    if ($seen | Where-Object { [W]::Class($_) -eq 'msctls_progress32' }) { $bar++; if ($bar -in 4, 40) { Shot $t "progreso$bar" } }
    $open = $seen | Where-Object { [W]::Class($_) -eq 'Static' -and [W]::Text($_) -eq 'Abrir xekuoia' } | Select-Object -First 1
    if ($open) {
      Start-Sleep 1; Shot $t 'final'; $seen | ForEach-Object { "$([W]::Class($_)): $([W]::Text($_))" }
      $r = New-Object W+R; [W]::GetWindowRect($open, [ref]$r) | Out-Null; [W]::SetForegroundWindow($t) | Out-Null
      [W]::SetCursorPos([int](($r.L + $r.Rr) / 2), [int](($r.T + $r.B) / 2)) | Out-Null; [W]::mouse_event(2, 0, 0, 0, 0); [W]::mouse_event(4, 0, 0, 0, 0); $done = $true; break
    }
  }
  Start-Sleep -Milliseconds 100
}
if (!$done) { foreach ($t in [W]::Tops($p.Id)) { Shot $t 'trabado'; [W]::Kids($t) | ForEach-Object { "$([W]::Class($_)) $([W]::IsWindowVisible($_)): $([W]::Text($_))" } } }
"progreso: $bar  final: $done  salida: $($p.HasExited)"
if (!$bar -or !$done) { throw 'el instalador no mostro el progreso o el aviso final' }
if (!$p.WaitForExit(20000)) { throw 'el instalador no se cerro' }
Start-Sleep 6; $run = @(Get-Process xekuoia -ErrorAction SilentlyContinue); "procesos de xekuoia: $($run.Count)"
if (!$run.Count) { throw 'xekuoia no se abrio al terminar' }
$run | Stop-Process -Force; Start-Sleep 2
