#!/bin/bash
#
# Duri Studio 홈페이지 (duristudio.co.kr) 배포 스크립트
#   1) 금고(secret.duristudio.co.kr)에서 운영 env 내려받기 — 실패하면 중단
#   2) 로컬 빌드 (Next.js standalone)
#   3) 빌드 결과 + .env.production 을 웹서버로 전송
#   4) 서버에서 압축 해제, .env.production 권한 600, pm2 무중단 재시작
#
# 실행: 저장소 루트에서  bash send.sh
#   - 금고: 로그인 안 돼 있으면 이메일·마스터 비밀번호, 잠겨 있으면 마스터 비밀번호를 물어봄.
#     한 번 열면 24시간 동안 다시 묻지 않음 (즉시 잠금: node scripts/bw-session.mjs lock)
#   - 서버 접속은 SSH 키 (비밀번호 없음)

#==========================================
# 서버 정보 (웹서버 — DB 서버 49.247.204.29 아님)
#==========================================
SERVER_IP="49.247.203.53"
SERVER_USER="root"
#==========================================

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

PM2_NAME="duri-homepage"
PORT=3002
# 배포 후 헬스체크 (서버 내부 127.0.0.1:$PORT 와 외부 도메인 둘 다 200 이어야 성공)
HEALTH_PATH="/"
PUBLIC_URL="https://duristudio.co.kr/"
DEPLOY_PATH="/opt/duri-homepage"
LOCAL_PATH="$(cd "$(dirname "$0")" && pwd)"
ARCHIVE_NAME="duri-homepage-build.tar.gz"

cd "$LOCAL_PATH" || exit 1

# 압축 파일·임시 폴더에 운영 env 가 들어가므로 어떤 경우에도 정리
cleanup() { rm -rf "$LOCAL_PATH/deploy_temp" "$LOCAL_PATH/$ARCHIVE_NAME"; }
fail() { echo -e "${RED}❌ $1${NC}"; exit 1; }

# 동시 실행 방지 — 같은 폴더에서 빌드 두 개가 겹치면 .next 가 깨지고 반쪽짜리가 배포된다
LOCK="$LOCAL_PATH/.deploy.lock"
if ! mkdir "$LOCK" 2>/dev/null; then
    fail "이미 이 폴더에서 배포가 진행 중입니다. (진행 중인 배포가 없다면 $LOCK 폴더를 지우고 다시 실행)"
fi
trap 'cleanup; rmdir "$LOCK" 2>/dev/null' EXIT

echo -e "${GREEN}=====================================${NC}"
echo -e "${GREEN}   Duri Studio 홈페이지 자동 배포 스크립트${NC}"
echo -e "${GREEN}=====================================${NC}"
echo ""
echo "서버 IP: $SERVER_IP"
echo "서버 ID: $SERVER_USER"

#------------------------------------------
# 1. 금고 연결 (필수)
#------------------------------------------
echo ""
echo -e "${YELLOW}🔐 금고 연결 확인 중...${NC}"
command -v bw > /dev/null 2>&1 || fail "bw CLI 가 없습니다. (npm i -g @bitwarden/cli)"

# 로그인 안 됨 → 이메일·마스터 비밀번호 / 잠김 → 마스터 비밀번호 / 24시간 내 재실행 → 묻지 않음
# (세션은 Windows 계정 암호화로 24시간 보관 — 즉시 잠금: node scripts/bw-session.mjs lock)
BW_SESSION="$(node scripts/bw-session.mjs)" || fail "금고 로그인/잠금 해제 실패 — 배포를 중단합니다."
[ -z "$BW_SESSION" ] && fail "금고 세션을 얻지 못했습니다 — 배포를 중단합니다."
export BW_SESSION

# 실제로 열렸는지 최종 확인
BW_STATUS=$(bw status 2>/dev/null | sed -n 's/.*"status":"\([a-z]*\)".*/\1/p')
[ "$BW_STATUS" = "unlocked" ] || fail "금고 연결 확인 실패 (상태: ${BW_STATUS:-알 수 없음}) — 배포를 중단합니다."
echo -e "${GREEN}✅ 금고 연결 확인${NC}"

node scripts/env.mjs pull production --strict || fail "금고에서 운영 env 를 가져오지 못했습니다 — 배포를 중단합니다."
[ -s .env.production ] || fail ".env.production 이 비어 있습니다."
echo -e "${GREEN}✅ 금고 → .env.production 최신화 완료${NC}"

#------------------------------------------
# 2. SSH 키 접속 확인
#------------------------------------------
echo ""
echo -e "${YELLOW}🔑 SSH 연결 확인 중...${NC}"
if ! ssh -o BatchMode=yes -o ConnectTimeout=5 "$SERVER_USER@$SERVER_IP" "echo SSH OK" > /dev/null 2>&1; then
    echo -e "${RED}❌ SSH Key 접속이 안 됩니다.${NC}"
    echo "먼저 아래 명령으로 접속이 되는지 확인하세요:"
    echo "ssh $SERVER_USER@$SERVER_IP"
    exit 1
fi
echo -e "${GREEN}✅ SSH 연결 확인 완료${NC}"

#------------------------------------------
# 3. 로컬 빌드 (prebuild 가 금고 env 를 한 번 더 확인 — BW_SESSION 으로 재입력 없음)
#------------------------------------------
echo ""
echo -e "${YELLOW}🔨 로컬에서 Next.js 빌드 중...${NC}"
rm -rf .next
npm run build || fail "로컬 빌드 실패"
[ -f "$LOCAL_PATH/.next/standalone/server.js" ] || fail "standalone 빌드 결과물이 없습니다. (next.config output: 'standalone' 확인)"
echo -e "${GREEN}✅ 로컬 빌드 완료${NC}"

#------------------------------------------
# 4. 압축 (빌드 결과 + 정적 파일 + .env.production)
#------------------------------------------
echo ""
echo -e "${YELLOW}📦 배포 파일 압축 중...${NC}"
cleanup
# 이전 deploy_temp 가 잠겨서 안 지워지면(Windows 파일 잠금) 섞인 채로 묶이므로 중단
[ -e deploy_temp ] && fail "deploy_temp 폴더를 지우지 못했습니다 (파일 잠김). 탐색기/에디터를 닫고 다시 실행하세요."
mkdir -p deploy_temp/.next
cp -R .next/standalone/. deploy_temp/ || fail "빌드 결과 복사 실패"
cp -R .next/static deploy_temp/.next/ || fail "정적 파일 복사 실패"
# 복사 누락 검증 — 모듈이 빠진 채 배포되면 서버가 'Cannot find module next' 로 죽는다
SRC_MODS=$(ls .next/standalone/node_modules | wc -l); DST_MODS=$(ls deploy_temp/node_modules 2>/dev/null | wc -l)
[ "$SRC_MODS" -eq "$DST_MODS" ] && [ -f deploy_temp/node_modules/next/package.json ] && [ -f deploy_temp/server.js ] \
    || fail "빌드 결과 복사 누락 (node_modules ${DST_MODS}/${SRC_MODS}) — 배포를 중단합니다."
if [ -d "public" ]; then
    mkdir -p deploy_temp/public
    # public/. 로 복사해야 .well-known 같은 dot 디렉터리까지 포함된다 (public/* 는 누락)
    cp -R public/. deploy_temp/public/ 2>/dev/null
    # 문의 첨부파일(public/uploads)은 서버에만 존재 — 로컬 것을 올리지 않는다
    rm -rf deploy_temp/public/uploads
fi
cp .env.production deploy_temp/.env.production

# sharp 는 서버에서 리눅스용으로 설치 (아래 6단계). Next 가 요구하는 버전(optionalDependencies)에 맞춘다.
SHARP_VERSION=$(node -p "require('next/package.json').optionalDependencies.sharp.replace(/^[^0-9]*/, '')" 2>/dev/null || echo "0.34.5")

tar -czf "$ARCHIVE_NAME" -C deploy_temp . || fail "압축 실패"
tar -tzf "$ARCHIVE_NAME" | grep -q "node_modules/next/package.json" || fail "압축 파일에 next 모듈이 없습니다 — 배포를 중단합니다."
echo -e "${GREEN}✅ 압축 완료${NC}"

#------------------------------------------
# 5. 전송
#------------------------------------------
echo ""
echo -e "${YELLOW}📤 서버로 파일 전송 중...${NC}"
ssh "$SERVER_USER@$SERVER_IP" "mkdir -p $DEPLOY_PATH"
scp "$ARCHIVE_NAME" "$SERVER_USER@$SERVER_IP:/tmp/$ARCHIVE_NAME" || fail "파일 전송 실패"
echo -e "${GREEN}✅ 파일 전송 완료${NC}"

#------------------------------------------
# 6. 서버 배포
#------------------------------------------
echo ""
echo -e "${YELLOW}🚀 서버에서 배포 진행 중...${NC}"
ssh "$SERVER_USER@$SERVER_IP" << ENDSSH
set -e

DEPLOY_PATH="$DEPLOY_PATH"
ARCHIVE_NAME="$ARCHIVE_NAME"

mkdir -p \$DEPLOY_PATH
cd \$DEPLOY_PATH

echo "🧹 기존 파일 정리 중..."
# logs 와 문의 첨부파일(public/uploads)은 유지
find . -mindepth 1 -maxdepth 1 ! -name "logs" ! -name "public" -exec rm -rf {} +
[ -d public ] && find public -mindepth 1 -maxdepth 1 ! -name "uploads" -exec rm -rf {} +

echo "📦 압축 해제 중..."
tar -xzf /tmp/\$ARCHIVE_NAME -C \$DEPLOY_PATH
rm -f /tmp/\$ARCHIVE_NAME

# Windows 빌드 결과에는 리눅스용 sharp(next/image 최적화)가 빠짐 → 서버에서 채워 넣기
if [ ! -d node_modules/@img/sharp-linux-x64 ]; then
    echo "🖼  리눅스용 sharp $SHARP_VERSION 설치 중..."
    rm -rf /tmp/duri-sharp
    npm install --silent --no-save --no-package-lock --no-audit --no-fund --prefix /tmp/duri-sharp sharp@$SHARP_VERSION
    cp -R /tmp/duri-sharp/node_modules/. node_modules/
    rm -rf /tmp/duri-sharp
fi
node -e "require('./node_modules/sharp')" && echo "✅ sharp 로드 확인"

echo "🔒 .env.production 권한 설정 (root 전용 600)..."
chown root:root .env.production
chmod 600 .env.production

if ! command -v pm2 > /dev/null 2>&1; then
    echo "📦 pm2 설치 중..."
    npm install -g pm2
fi

if pm2 describe $PM2_NAME > /dev/null 2>&1; then
    echo "🔄 무중단 재시작..."
    PORT=$PORT NODE_ENV=production pm2 reload $PM2_NAME --update-env
else
    echo "🚀 최초 앱 시작..."
    PORT=$PORT NODE_ENV=production pm2 start server.js \
        --name $PM2_NAME \
        --max-memory-restart 256M
fi

echo "🩺 헬스체크 (http://127.0.0.1:$PORT$HEALTH_PATH)..."
OK=""; CODE=""; BAD=""
for i in \$(seq 1 30); do
    CODE=\$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "http://127.0.0.1:$PORT$HEALTH_PATH" || true)
    if [ "\$CODE" = "200" ]; then OK=1; break; fi
    sleep 2
done
# 응답은 했어도 새 프로세스가 재시작 반복(errored)일 수 있으니 잠시 뒤 상태도 확인
if [ -n "\$OK" ]; then
    sleep 5
    BAD=\$(pm2 jlist 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const a=JSON.parse(s).filter(p=>p.name===process.argv[1]);console.log(a.length===0?"없음":a.filter(p=>p.pm2_env.status!=="online").length)})' "$PM2_NAME")
    [ "\$BAD" = "0" ] || OK=""
fi
if [ -z "\$OK" ]; then
    echo "❌ 헬스체크 실패 (HTTP \${CODE:-응답없음}, 비정상 프로세스: \${BAD:-?})"
    pm2 status $PM2_NAME --no-color | tail -6 || true
    echo "--- 최근 에러 로그 ---"
    tail -n 30 /root/.pm2/logs/$PM2_NAME-error*.log 2>/dev/null | cut -c1-200 || true
    exit 1
fi
echo "✅ 헬스체크 통과 (HTTP 200, 프로세스 정상)"

pm2 save

echo "✅ 배포 완료!"
pm2 status $PM2_NAME
ENDSSH

[ $? -ne 0 ] && fail "서버 배포 실패 — 위 로그를 확인하세요. (사이트가 내려가 있을 수 있음)"

# 외부(도메인 · nginx 경유) 확인
echo ""
echo -e "${YELLOW}🌐 외부 접속 확인: $PUBLIC_URL${NC}"
EXT=""
for i in 1 2 3 4 5; do
    EXT=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "$PUBLIC_URL" || true)
    [ "$EXT" = "200" ] && break
    sleep 3
done
[ "$EXT" = "200" ] || fail "외부 접속 확인 실패 (HTTP ${EXT:-응답없음}) — 사이트를 확인하세요: $PUBLIC_URL"
echo -e "${GREEN}✅ 외부 접속 정상 (HTTP 200)${NC}"

echo ""
echo -e "${GREEN}=====================================${NC}"
echo -e "${GREEN}   ✅ 배포가 완료되었습니다!${NC}"
echo -e "${GREEN}=====================================${NC}"
echo ""
echo -e "확인: https://duristudio.co.kr/"
echo ""
