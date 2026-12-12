# ADDON

외식업 개인 사업자를 위한 메뉴 개발 · 식자재 유통 플랫폼 (프론트엔드 우선 개발 단계)

## 구조
```
apps/web          Next.js 16 (App Router) · TypeScript · Tailwind v4 · shadcn/ui
packages/domain   도메인 타입 · 원가 계산 공식 (web / 향후 NestJS 공용)
```
- 데이터는 `apps/web/src/mocks` 의 **샘플 데이터**이며 `apps/web/src/lib/api` 를 통해서만 접근합니다.
- 백엔드(NestJS) · DB(PostgreSQL/Prisma)는 이후 단계에서 추가합니다.

## 실행
```bash
npm install
npm test                     # 도메인 · Mock 정합성 · 화면 상호작용 테스트
npm run dev                  # 개발 서버 (0.0.0.0:3000)
npm run build && npm start   # 프로덕션 (PORT 환경변수, 없으면 3000)
```
Node.js 22.x 기준입니다.

## 배포 (Railway)
- Root Directory: **비워 둠** (저장소 루트). `apps/web` 이 `packages/domain` 을 함께 쓰므로 하위 폴더로 지정하면 빌드가 실패합니다.
- Build Command: `npm run build` · Start Command: `npm run start`
- 환경변수: 필요 없음. `PORT` 는 Railway 가 자동으로 넣습니다.
