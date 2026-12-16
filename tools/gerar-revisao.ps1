# Gera um HTML unico e autossuficiente para apreciacao e decisao das opcoes do site.
# Uso (na pasta do projeto):  powershell -ExecutionPolicy Bypass -File tools\gerar-revisao.ps1
# Saida: revisao\Revisao-Site-Tecnet.html  (pode ser enviado por e-mail/WhatsApp/drive, sem login)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Read-Text($rel) { [IO.File]::ReadAllText((Join-Path $root $rel), [Text.Encoding]::UTF8) }

$html     = Read-Text 'index.html'
$css      = Read-Text 'css\styles.css'
$js       = Read-Text 'js\main.js'
$favicon  = Read-Text 'assets\favicon.svg'
$template = Read-Text 'tools\revisao-template.html'

if ($js.Contains('</script') -or $css.Contains('</style')) { throw 'CSS/JS contem tag de fechamento que quebraria o HTML embutido.' }

$favData = 'data:image/svg+xml;base64,' + [Convert]::ToBase64String($utf8.GetBytes($favicon))

# Pagina do site com CSS, JS e favicon embutidos
function Build-Page([string]$page) {
  $page = $page.Replace('<link rel="stylesheet" href="css/styles.css" />', "<style>`n$css`n</style>")
  $page = $page.Replace('<script src="js/main.js"></script>', "<script>`n$js`n</script>")
  $page = $page.Replace('href="assets/favicon.svg"', "href=`"$favData`"")
  # Logos dos produtos embutidos, para o arquivo unico nao depender da pasta assets
  foreach ($logo in Get-ChildItem (Join-Path $root 'assets\logos') -Filter *.svg) {
    $logoData = 'data:image/svg+xml;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($logo.FullName))
    $page = $page.Replace("src=`"assets/logos/$($logo.Name)`"", "src=`"$logoData`"")
  }
  return $page
}

# Variantes: quais secoes ficam claras (.section--light)
function Add-Light([string]$page, [string[]]$tags) {
  foreach ($t in $tags) {
    $new = $t.Replace('class="section ', 'class="section section--light ')
    if (-not $page.Contains($t)) { throw "Secao nao encontrada: $t" }
    $page = $page.Replace($t, $new)
  }
  return $page
}
$about    = '<section class="section about" id="sobre">'
$sol      = '<section class="section solutions" id="solucoes">'
$serv     = '<section class="section services" id="servicos">'
$contact  = '<section class="section contact" id="contato">'

$opcoes = [ordered]@{
  escuro    = Build-Page $html
  alternado = Build-Page (Add-Light $html @($about, $contact))
  claro     = Build-Page (Add-Light $html @($about, $sol, $serv, $contact))
}

# JSON (o serializador do PowerShell escapa < e > como < / >, seguro dentro de <script>)
$json = $opcoes | ConvertTo-Json -Compress
if ($json.Contains('</')) { throw 'JSON contem "</" sem escape.' }

$data = (Get-Date).ToString('dd/MM/yyyy')
$out = $template.Replace('__OPCOES_JSON__', $json).Replace('__DATA__', $data).Replace('__FAVICON__', $favData)

$outDir = Join-Path $root 'revisao'
New-Item -ItemType Directory -Force $outDir | Out-Null
$outFile = Join-Path $outDir 'Revisao-Site-Tecnet.html'
[IO.File]::WriteAllText($outFile, $out, $utf8)
"Gerado: $outFile ({0:N0} KB)" -f ((Get-Item $outFile).Length / 1KB)
