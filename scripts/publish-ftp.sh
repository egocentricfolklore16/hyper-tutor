#!/usr/bin/env bash
# Publishes dist/ to Hostinger over encrypted FTP.
# - Stops before changing anything unless the FTP account opens in the folder
#   that already holds the landing page.
# - Uploads only files that changed since the last publish, index.html last.
# - Deletes only files that an earlier publish uploaded, so .htaccess rules,
#   the app and anything else in the folder stay as they are.
set -euo pipefail

record=.landing-page-files.txt # on the server: hash and name of every published file
port=${FTP_PORT:-21}

fail() { echo "::error::$1"; exit 1; }

for name in FTP_SERVER FTP_USERNAME FTP_PASSWORD; do
  [ -n "${!name:-}" ] || fail "The secret HOSTINGER_$name is missing. Add it under Settings > Secrets and variables > Actions, then run this workflow again."
done
case "$FTP_SERVER" in
  *[!A-Za-z0-9.-]*) fail "HOSTINGER_FTP_SERVER must be only the FTP IP from Hostinger, such as 123.45.67.89, without ftp://, a port or spaces." ;;
esac

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
# Hostinger's FTP address is an IP, and its certificate names *.hstgr.io. Connecting to that name at our address lets curl
# check that the server is Hostinger's before it sends the login.
ip=$(getent ahostsv4 "$FTP_SERVER" | awk 'NR == 1 { print $1 }' || true)
[ -n "$ip" ] || fail "The FTP address couldn't be found."
host=publish.hstgr.io
url="ftp://$host:$port"

quote() { local v=${1//\\/\\\\}; printf '%s' "${v//\"/\\\"}"; }

# Runs curl with the login, plus any extra settings from stdin. The login never
# appears in the process list. --ssl-reqd refuses to send it unencrypted.
ftp() {
  { printf 'user = "%s:%s"\n' "$(quote "$FTP_USERNAME")" "$(quote "$FTP_PASSWORD")"; cat; } |
    curl --silent --show-error --fail-early --ssl-reqd --resolve "$host:$port:$ip" --connect-timeout 30 --max-time 600 \
      --retry 3 --retry-all-errors --config - "$@"
}

ftp "$url/index.html" -o "$work/live.html" </dev/null ||
  fail "Couldn't read index.html over FTP. Check the three HOSTINGER_FTP_ secrets, and that the FTP account's directory is public_html."
grep -qF '<link rel="canonical" href="https://hypertutor.com.ng/"' "$work/live.html" ||
  fail "The FTP account opens in a folder that doesn't hold the landing page. Nothing was uploaded."
if [ "${CHECK_ONLY:-}" = 1 ]; then echo "The FTP login works and the folder holds the landing page. Nothing was changed."; exit 0; fi

(cd dist && find . -type f -printf '%P\0' | sort -z | xargs -0 sha256sum) >"$work/new"
line='^[0-9a-f]{64}  [A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*$'
if grep -qvE "$line" "$work/new" || ! grep -q '  index\.html$' "$work/new"; then
  fail "dist/ has no index.html, or a file name with unexpected characters. Nothing was uploaded."
fi

# Without a readable record (the first publish), everything is uploaded and nothing is deleted.
if ! ftp --retry 0 "$url/$record" -o "$work/old" </dev/null 2>/dev/null || grep -qvE "$line" "$work/old"; then
  echo "No record of an earlier publish: uploading everything, deleting nothing."
  : >"$work/old"
fi

comm -23 <(sort "$work/new") <(sort "$work/old") | cut -c67- | sort >"$work/changed"
comm -13 <(cut -c67- "$work/new" | sort) <(cut -c67- "$work/old" | sort) | grep -vE '(^|/)\.\.?(/|$)' >"$work/gone" || true

if [ -s "$work/changed" ]; then
  # index.html goes last, so the page never points to files that aren't there yet.
  { grep -vx 'index\.html' "$work/changed" || true; grep -x 'index\.html' "$work/changed" || true; } |
    while read -r file; do printf 'upload-file = "dist/%s"\nurl = "%s/%s"\n' "$file" "$url" "$file"; done >"$work/uploads"
  ftp --ftp-create-dirs <"$work/uploads" || fail "An upload failed. Run this workflow again."
fi

# Delete what is no longer used, then save the new record. "*" ignores a file that is already gone.
sed 's/.*/quote = "*DELE &"/' "$work/gone" | ftp -T "$work/new" "$url/$record" || fail "Couldn't save the publish record. Run this workflow again."

ftp "$url/index.html" -o "$work/after.html" </dev/null && cmp -s "$work/after.html" dist/index.html ||
  fail "The page on the server doesn't match the one that was built. Run this workflow again."
echo "Published: $(wc -l <"$work/changed") uploaded, $(wc -l <"$work/gone") deleted."
