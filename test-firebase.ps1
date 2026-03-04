Write-Host "Starting Firebase test script..."

$files = @("assets/js/firebase-config.js","assets/js/firebase-auth.js","assets/js/firebase-plots.js","assets/js/firebase-pump.js","assets/js/firebase-fertilizers.js","assets/js/firebase-analytics.js","index.html","pages/Home.html","pages/admin.html")

foreach ($f in $files) {
    if (Test-Path $f) { Write-Host "FOUND: $f" } else { Write-Host "MISSING: $f" }
}

if (Select-String -Path "assets/js/firebase-config.js" -Pattern "smartfarm-a185e" -Quiet) { Write-Host "Project ID found" } else { Write-Host "Project ID not found" }

Write-Host "Done." 
        Write-Host ""
