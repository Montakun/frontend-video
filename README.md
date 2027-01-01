# Montaku Video (frontend)

Editor video chạy trên trình duyệt. Người dùng nhập prompt, AI sinh clip 5–8 giây, clip vào thư viện rồi được kéo lên timeline nhiều track để cắt, ghép, thêm chữ, nhạc và xuất MP4. Timeline JSON là nguồn sự thật: preview, export, undo/redo và lưu project đều đọc từ đó.

Trạng thái: **mới có khung editor** (layout tối "Bàn dựng mực", xem `DESIGN.md`). Tính năng làm từ Sprint 7 (08/03/2027).

Stack: Next.js 16, Zustand, Tailwind 4, design system "Phiếu". Phần server (job gen video, quota, budget, lưu project) nằm ở [Montakun/backend](https://github.com/Montakun/backend). Trình duyệt gọi `/api/*` trên site này, và Next chuyển tiếp sang backend (`rewrites` trong `next.config.ts`).

## Chạy local

Cần Node 22.12+ (CI dùng Node 24) và pnpm 10.

1. Chạy backend trước, trong repo `backend`:
   ```bash
   pnpm install && pnpm dev
   ```
2. Ở repo này:
   ```bash
   pnpm install
   ```
   ```bash
   pnpm dev
   ```
   Mở http://localhost:3001.

## Lệnh

| Lệnh          | Việc                                                                   |
| ------------- | ---------------------------------------------------------------------- |
| `pnpm check`  | Prettier → ESLint → typecheck → test → build, giống hệt CI             |
| `pnpm test`   | Unit test của `src` và `packages/*` (timeline, core, ui)               |
| `pnpm format` | Prettier ghi lại file (hook pre-commit cũng tự chạy cho file đã stage) |

## Cấu trúc

```
src/app/            editor (khung)
packages/timeline   schema Timeline JSON + công thức split/trim/fade: bản chép từ backend src/shared/timeline
packages/core       luật thuần: bản chép từ backend src/shared/core
packages/ui         design system "Phiếu": bản chép từ frontend-prompts
packages/config     tsconfig và ESLint dùng chung
```

**Code dùng chung:** bản gốc của `timeline` và `core` nằm ở backend, bản gốc của `ui` nằm ở frontend-prompts. Khi sửa bản gốc, chép sang đây trong cùng đợt.

## Nhánh, CI/CD và deploy

- **`main` được khoá.** Không ai đẩy thẳng vào `main`. Mọi thay đổi đi qua Pull Request, CI phải xanh, và chỉ chủ dự án (@jeikai) được merge.
- **Mỗi lần push lên bất kỳ nhánh nào** và mỗi PR vào `main`: Prettier → ESLint → typecheck → test → build.
- **Deploy production:** merge PR vào `main`, rồi gắn tag lên commit đó:
  ```bash
  git checkout main && git pull
  ```
  ```bash
  git tag v0.1.0 && git push origin v0.1.0
  ```
  CI chạy lại các bước kiểm tra, rồi deploy lên Vercel. Tag không nằm trên `main` thì CI không deploy.
- **Cài đặt một lần cho deploy:** tạo project Vercel cho repo này, đặt env theo `.env.example`, rồi thêm ba secret vào GitHub (Settings → Secrets and variables → Actions): `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. File `vercel.json` tắt tự deploy theo git.
- **Lỗi trên trình duyệt** gửi về PostHog (`src/lib/errors.ts`), chung project với frontend-prompts và mang `section: video`. Không gửi email, địa chỉ trang hay thông tin trình duyệt; tôn trọng Do Not Track. IP bị bỏ nhờ mục "Discard client IP data" của project PostHog, mục này phải luôn bật. Chỉ bản deploy có key. Muốn lỗi hiện đúng file và tên hàm thì thêm secret `POSTHOG_API_KEY` (key cá nhân `phx_…`, chỉ cần quyền `error_tracking:write`) và variable `POSTHOG_PROJECT_ID` vào GitHub.
