$ErrorActionPreference = 'Stop'
$source = 'leonidasmap.elf'
$target = 'leonidasmap-zh-CN.elf'
$expected = '1285e5b7b4e091bfd07fa875f878ef336c983c31ee924e2d5c0f176f421d70b9'
function Get-LocalDigest($file) {
    return [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([IO.File]::ReadAllBytes((Resolve-Path $file)))).Replace('-', '')
}
if ((Get-LocalDigest $source) -ne '15f6074c7b3668deed9a783407072ff2fa529ddf449c65d6c1e54714aeb3aa69') {
    throw 'Expected unmodified LeonidasMap v0.9.45.'
}
$bytes = [IO.File]::ReadAllBytes((Resolve-Path $source))
function Set-PageResource($file, $offset, $capacity) {
    $data = [IO.File]::ReadAllBytes((Resolve-Path $file))
    if ($data.Length -gt $capacity) { throw 'Resource too large' }
    [Array]::Copy($data, 0, $bytes, $offset, $data.Length)
    for ($i = $data.Length; $i -lt $capacity; $i++) { $bytes[$offset+$i] = 32 }
}
Set-PageResource 'zh/app.min.js' 193824 91886
Set-PageResource 'zh/index.min.html' 322032 10998
$digest = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($bytes)).Replace('-', '')
if ($digest -ne $expected) { throw 'Output checksum mismatch' }
if (Test-Path $target) {
    if ((Get-LocalDigest $target) -ne $expected) { throw 'Output file already exists with different content.' }
} else {
    [IO.File]::WriteAllBytes((Join-Path $PWD $target), $bytes)
}
Write-Output "Verified $target SHA256 $digest"
