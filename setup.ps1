$htmlFiles = Get-ChildItem -Filter *.html
foreach ($file in $htmlFiles) {
    Write-Host "Modifying $($file.Name)"
    $content = Get-Content $file.FullName -Raw
    
    # Remove old DEFAULT_PRODUCTS block
    $content = [regex]::Replace($content, '(?s)\s*const DEFAULT_PRODUCTS = \[.*?\];', '')
    
    # Remove old getProducts definition
    $content = [regex]::Replace($content, '(?s)\s*function getProducts\(\)\s*\{.*?return JSON\.parse\(r\);\s*\}', '')
    
    # Remove old saveProducts definition
    $content = [regex]::Replace($content, '(?s)\s*function saveProducts\(p\)\s*\{\s*try.*?\}\s*catch[^\}]+\}\s*\}', '')
    
    # Inject scripts before </head>
    $scriptTags = @"
  <script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>
  <script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-database.js"></script>
  <script src="firebase-db.js"></script>
"@
    if ($content -notmatch "firebase-db.js") {
        $content = $content -replace '</head>', "`n$scriptTags`n</head>"
    }
    
    Set-Content -Path $file.FullName -Value $content -Encoding UTF8
}
Write-Host "Done!"
