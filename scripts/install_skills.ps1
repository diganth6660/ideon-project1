$zipUrl = "https://github.com/InsForge/insforge-skills/archive/refs/heads/main.zip"
$zipFile = Join-Path $env:TEMP "insforge-skills.zip"
$extractPath = Join-Path $env:TEMP "insforge-skills-extracted"
$targetDir = "C:\Users\Diganth H\.gemini\config\skills"

Write-Host "Downloading $zipUrl..."
Invoke-WebRequest -Uri $zipUrl -OutFile $zipFile

if (Test-Path $extractPath) {
    Remove-Item -Path $extractPath -Recurse -Force
}

Write-Host "Extracting skills..."
Expand-Archive -Path $zipFile -DestinationPath $extractPath -Force

$skillsDir = Join-Path $extractPath "insforge-skills-main\skills"
Get-ChildItem -Path $skillsDir | ForEach-Object {
    $dest = Join-Path $targetDir $_.Name
    if (Test-Path $dest) {
        Remove-Item -Path $dest -Recurse -Force
    }
    Copy-Item -Path $_.FullName -Destination $dest -Recurse -Force
    Write-Host "Successfully installed skill: $($_.Name) into $dest"
}

Write-Host "All InsForge skills installed successfully!"
