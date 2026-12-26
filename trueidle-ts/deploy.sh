#!/usr/bin/env bash
set -euo pipefail

REPO="fahimdhas-wq/legend-of-true-idle"
BRANCH="master"
DIST="dist"
BASE_URL="https://api.github.com/repos/${REPO}/contents"

# Get the PAT from git credential
TOKEN=$(printf "protocol=https\nhost=github.com\npath=%s" "$REPO" | git credential fill 2>/dev/null | grep "^password=" | cut -d= -f2)

if [ -z "$TOKEN" ]; then
  echo "ERROR: Could not get GitHub token from git credential."
  exit 1
fi

echo "Deploying to ${REPO} on branch ${BRANCH}..."

# Clean old bundle files from the public repo
echo "Cleaning old bundle files..."
OLD_ASSETS=$(curl -s -H "Authorization: token ${TOKEN}" -H "Accept: application/vnd.github.v3+json" \
  "${BASE_URL}/assets?ref=${BRANCH}" 2>/dev/null | grep -o '"name": "[^"]*"' | cut -d'"' -f4 || true)

for oldFile in ${OLD_ASSETS}; do
  if [[ "$oldFile" == index-*.js ]]; then
    oldBlob=$(curl -s -H "Authorization: token ${TOKEN}" -H "Accept: application/vnd.github.v3+json" \
      "${BASE_URL}/assets/${oldFile}?ref=${BRANCH}" 2>/dev/null | grep -o '"sha": "[^"]*"' | head -1 | cut -d'"' -f4)
    if [ -n "$oldBlob" ]; then
      echo "Deleting old bundle: ${oldFile}"
      curl -s -X DELETE -H "Authorization: token ${TOKEN}" -H "Accept: application/vnd.github.v3+json" \
        "${BASE_URL}/assets/${oldFile}?ref=${BRANCH}" > /dev/null || true
    fi
  fi
done

# Upload each file from dist
find "${DIST}" -type f | sort | while IFS= read -r filePath; do
  cleanPath="${filePath#${DIST}/}"
  fileName="$cleanPath"
  
  echo "Uploading: ${fileName}"
  
  # Base64 encode to a temp file to avoid argument list issues
  B64_FILE=$(mktemp)
  base64 "$filePath" > "$B64_FILE" 2>/dev/null || openssl base64 -in "$filePath" -out "$B64_FILE" 2>/dev/null || {
    # Fallback: use python
    python3 -c "import base64,sys; print(base64.b64encode(open(sys.argv[1],'rb').read()).decode())" "$filePath" > "$B64_FILE"
  }
  # Remove newlines from base64
  B64_CONTENT=$(tr -d '\n\r' < "$B64_FILE")
  rm -f "$B64_FILE"
  
  # Check if file exists
  EXISTING=$(curl -s -H "Authorization: token ${TOKEN}" -H "Accept: application/vnd.github.v3+json" \
    "${BASE_URL}/${fileName}?ref=${BRANCH}" 2>/dev/null || echo "")
  
  # Build JSON payload in a temp file
  PAYLOAD_FILE=$(mktemp)
  
  if echo "$EXISTING" | grep -q '"message": "Not Found"'; then
    # Create new file
    cat > "$PAYLOAD_FILE" <<ENDJSON
{"path": "${fileName}", "message": "Deploy build: ${fileName}", "content": "${B64_CONTENT}", "branch": "${BRANCH}"}
ENDJSON
    curl -s -X PUT -H "Authorization: token ${TOKEN}" -H "Accept: application/vnd.github.v3+json" \
      -H "Content-Type: application/json" \
      --data-binary "@${PAYLOAD_FILE}" \
      "${BASE_URL}/${fileName}" > /dev/null
    echo "  Created: ${fileName}"
  else
    EXISTING_SHA=$(echo "$EXISTING" | grep -o '"sha": "[^"]*"' | head -1 | cut -d'"' -f4)
    if [ -n "$EXISTING_SHA" ]; then
      cat > "$PAYLOAD_FILE" <<ENDJSON
{"path": "${fileName}", "message": "Deploy build: ${fileName}", "content": "${B64_CONTENT}", "sha": "${EXISTING_SHA}", "branch": "${BRANCH}"}
ENDJSON
      curl -s -X PUT -H "Authorization: token ${TOKEN}" -H "Accept: application/vnd.github.v3+json" \
        -H "Content-Type: application/json" \
        --data-binary "@${PAYLOAD_FILE}" \
        "${BASE_URL}/${fileName}" > /dev/null
      echo "  Updated: ${fileName}"
    fi
  fi
  rm -f "$PAYLOAD_FILE"
done

echo ""
echo "Deploy complete."
echo "Live URL: https://fahimdhas-wq.github.io/legend-of-true-idle/"
