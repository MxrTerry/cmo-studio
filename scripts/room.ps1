# engine modules -> one plain script, so the mixing room opens with a double click (no server)
$root=Split-Path $PSScriptRoot; $e="$root\engine"; $o=New-Object Text.StringBuilder
[void]$o.Append("// Generated from engine/*.js for library/index.html. Do not edit: change the engine files, then run scripts/room.ps1.`nglobalThis.CMO_ENGINE = {};`n")
foreach($n in 'world','footage','edit','fx','masks','powers','core','kit','plan','scenes'){
  $s=[IO.File]::ReadAllText("$e\$n.js").Replace("`r",''); $names=@([regex]::Matches($s,'(?m)^export (?:const|(?:async )?function|class) (\w+)')|%{$_.Groups[1].Value})
  $s=[regex]::Replace($s,"(?m)^import \{([^}]+)\} from '\./(\w+)\.js';",{param($m) "const {$($m.Groups[1].Value)} = CMO_ENGINE.$($m.Groups[2].Value);"})
  $s=[regex]::Replace($s,"(?m)^import (\w+) from '\./(\w+)\.js';",{param($m) "const $($m.Groups[1].Value) = CMO_ENGINE.$($m.Groups[2].Value).default;"})
  $s=[regex]::Replace($s,'(?m)^export default ','const default_ = '); $s=[regex]::Replace($s,'(?m)^export ','')
  if($s -match '(?m)^const default_'){ $names+='default: default_' }
  [void]$o.Append("(() => {`n$s`nCMO_ENGINE.$n = { $($names -join ', ') };`n})();`n")
}
[IO.File]::WriteAllText("$root\library\engine.bundle.js",$o.ToString(),(New-Object Text.UTF8Encoding $false)); "bundle $([int]($o.Length/1KB)) KB"