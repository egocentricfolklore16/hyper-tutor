#!/usr/bin/env bash
# Stops the upload unless the FTP account opens in the folder that already holds
# the landing page, so a wrong account can't overwrite the app or another site.
set -euo pipefail

for name in FTP_SERVER FTP_USERNAME FTP_PASSWORD; do
  if [ -z "${!name:-}" ]; then
    echo "::error::The secret HOSTINGER_$name is missing. Add it under Settings > Secrets and variables > Actions, then run this workflow again."
    exit 1
  fi
done

case "$FTP_SERVER" in
  *[!A-Za-z0-9.-]*)
    echo "::error::HOSTINGER_FTP_SERVER must be only the FTP IP from Hostinger, such as 123.45.67.89, without ftp://, a port or spaces."
    exit 1 ;;
esac

quote() { local v=${1//\\/\\\\}; printf '%s' "${v//\"/\\\"}"; }

# The login goes through stdin, so it never appears in the process list.
# --ssl-reqd refuses to send it unencrypted; --insecure is needed because
# Hostinger's FTP address is an IP, which its certificate doesn't name.
if ! page=$(printf 'user = "%s:%s"\n' "$(quote "$FTP_USERNAME")" "$(quote "$FTP_PASSWORD")" |
  curl --silent --show-error --max-time 60 --retry 2 --ssl-reqd --insecure --config - "ftp://${FTP_SERVER}/index.html"); then
  echo "::error::Couldn't read index.html over FTP. Check the three HOSTINGER_FTP_ secrets, and that the FTP account's directory is public_html."
  exit 1
fi

if ! grep -qF '<link rel="canonical" href="https://hypertutor.com.ng/"' <<<"$page"; then
  echo "::error::The FTP account opens in a folder that doesn't hold the landing page. Nothing was uploaded."
  exit 1
fi
echo "The FTP account opens in the landing page's folder."
