$ErrorActionPreference = 'Stop'
$email = Read-Host 'Admin email'
$securePassword = Read-Host 'Enter a six-digit numeric password (input stays hidden)' -AsSecureString
$passwordPointer = [IntPtr]::Zero

try {
  $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
  $env:ADMIN_EMAIL = $email
  $env:ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  if ($env:ADMIN_PASSWORD -notmatch '^\d{6}$') { throw 'Use exactly six digits for the password.' }
  npm.cmd run admin:setup
  $setupExitCode = $LASTEXITCODE
} finally {
  Remove-Item Env:ADMIN_EMAIL -ErrorAction SilentlyContinue
  Remove-Item Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
  if ($passwordPointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  }
  $securePassword.Dispose()
}
if ($setupExitCode -ne 0) { exit $setupExitCode }
