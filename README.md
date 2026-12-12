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
npm test            # 원가 계산 단위 테스트
npm run dev         # 개발 서버 (0.0.0.0:3000)
npm run build && npm start   # 프로덕션 (0.0.0.0:3000)
```
