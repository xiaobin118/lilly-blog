# Import one Markdown file or publish edits already in src/content/posts.
param(
  [Parameter(Position = 0)][string]$ArticlePath,
  [ValidatePattern('^[a-z0-9-]+$')][string]$Category,
  [string]$Title,
  [string]$Series,
  [string]$Date = (Get-Date -Format 'yyyy-MM-dd'),
  [switch]$CheckOnly
)

$ErrorActionPreference = 'Stop'
$posts = 'src/content/posts'
if ($ArticlePath) {
  $file = Get-Item -LiteralPath $ArticlePath
  if (!$Category -or $Category -cnotmatch '^[a-z0-9-]+$' -or $file.Name -cnotmatch '^[a-z0-9-]+\.md$') {
    throw 'Use .\UPDATE.ps1 example.md -Category cpp (lowercase ASCII slugs).'
  }
  $text = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8
  if ([string]::IsNullOrWhiteSpace($text)) { throw 'Empty post.' }
  if ($text -notmatch '\A---\s*\r?\n') {
    if ($text -match '\A# ([^\r\n]+)') {
      if (!$Title) { $Title = $Matches[1].Trim() }
      $text = $text -replace '\A# [^\r\n]+\s*', ''
    }
    if (!$Title) { $Title = $file.BaseName }
    $meta = @('---', "title: $(ConvertTo-Json $Title -Compress)", "date: $Date")
    if ($Series) { $meta += "series: $(ConvertTo-Json $Series -Compress)" }
    $text = ($meta + @('---', '', $text)) -join "`n"
  }
  $dir = Join-Path $PSScriptRoot "$posts/$Category"
  New-Item -ItemType Directory -Path $dir -Force | Out-Null
  [IO.File]::WriteAllText((Join-Path $dir $file.Name), $text, [Text.UTF8Encoding]::new($false))
}

Push-Location $PSScriptRoot
try {
  npm.cmd run build
  if ($LASTEXITCODE) { throw 'Build failed.' }
  if ($CheckOnly) { return }
  $branch = git branch --show-current
  if (!$branch) { throw 'Cannot publish from detached HEAD.' }
  $scope = if ($ArticlePath) { "$posts/$Category/$($file.Name)" } else { $posts }
  git add -- $scope
  if ($LASTEXITCODE) { throw 'Cannot stage content.' }
  git diff --cached --quiet -- $scope
  if ($LASTEXITCODE -eq 0) { Write-Host 'No content changes.'; return }
  git commit --only -m "post: update $scope" -- $scope
  if ($LASTEXITCODE) { throw 'Commit failed.' }
  git push origin $branch
  if ($LASTEXITCODE) { throw 'Push failed.' }
} finally {
  Pop-Location
}
