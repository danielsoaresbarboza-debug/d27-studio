Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -AssemblyName System.Windows.Forms
$screen=[Windows.Forms.Screen]::AllScreens|Where-Object {$_.Bounds.Height -gt $_.Bounds.Width}|Select-Object -First 1
if(!$screen){return}
$a=$screen.WorkingArea
for($n=0;$n -lt 12;$n++){
 Start-Sleep -Milliseconds 400
 $w=[Windows.Automation.AutomationElement]::RootElement.FindAll([Windows.Automation.TreeScope]::Children,[Windows.Automation.Condition]::TrueCondition)|Where-Object {$_.Current.Name -eq 'D27 Central - Caio e Lia' -and !$_.Current.BoundingRectangle.IsEmpty}|Select-Object -First 1
 if($w){
  $t=$w.GetCurrentPattern([Windows.Automation.TransformPattern]::Pattern)
  if($t.Current.CanResize){$t.Resize($a.Width,$a.Height)}
  if($t.Current.CanMove){$t.Move($a.X,$a.Y)}
  break
 }
}

