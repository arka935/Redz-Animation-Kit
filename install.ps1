param(
    [string]$Target = "all"
)

$ErrorActionPreference = "Stop"
$KitDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$LegacySkills = "using-redz-animation-kit buat-video-ai storyboard-director ai-audio-studio remotion-motion-graphics hyperframes-html-video reels-explainer-styles cartoon-3d-shorts code-cartoon-canvas anime-action-sakuga blender-3d-python p5js-creative-coding motion-canvas-ts vocaloid-lyric-mv viral-video-remixer manim-math-explainer svg-lottie-kinetic audio-sfx-sync mp4-export-qc".Split(" ")

function Install-SingleSkill($Dest) {
    New-Item -ItemType Directory -Force -Path $Dest | Out-Null
    foreach ($old in $LegacySkills) {
        $oldPath = Join-Path $Dest $old
        if (Test-Path $oldPath) { Remove-Item -Recurse -Force $oldPath }
    }
    $TargetSkill = Join-Path $Dest "redz-animation-kit"
    if (Test-Path $TargetSkill) { Remove-Item -Recurse -Force $TargetSkill }
    Copy-Item -Recurse -Force (Join-Path $KitDir "skills\redz-animation-kit") $TargetSkill
    Write-Host "[redz-animation-kit] Installed single-menu skill (/redz-animation-kit) -> $TargetSkill"
}

switch ($Target) {
    "claude"      { Install-SingleSkill "$env:USERPROFILE\.claude\skills" }
    "cursor"      { Install-SingleSkill "$env:USERPROFILE\.cursor\skills" }
    "codex"       { Install-SingleSkill "$env:USERPROFILE\.codex\skills" }
    "gemini"      { Install-SingleSkill "$env:USERPROFILE\.gemini\skills" }
    "antigravity" { Install-SingleSkill "$env:USERPROFILE\.antigravity\skills" }
    "project"     { Install-SingleSkill ".\.agents\skills" }
    "all" {
        Install-SingleSkill "$env:USERPROFILE\.agents\skills"
        Install-SingleSkill "$env:USERPROFILE\.claude\skills"
        Install-SingleSkill "$env:USERPROFILE\.cursor\skills"
        Install-SingleSkill "$env:USERPROFILE\.codex\skills"
        Install-SingleSkill "$env:USERPROFILE\.gemini\skills"
    }
    default { Install-SingleSkill $Target }
}

python "$KitDir\skills\redz-animation-kit\scripts\doctor.py"
