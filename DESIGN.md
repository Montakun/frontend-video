# DESIGN.md · Montaku Video editor (A "Bàn dựng mực" + phiếu ma)

Phúc chốt ngày 04/12/2026: khung concept A (4 vùng, vỏ tối) cộng ý "Generate at playhead" của concept C. So sánh và căn cứ: `2026-12-04-concepts.md`. Brand gốc: `../montaku-prompts/DESIGN.md` (concept "Phiếu"); file này chỉ ghi phần riêng của editor.

- Canvas: https://claude.ai/artifact/E7FaZUYGvtxa3xauftNwVu (trang "Chốt" là bản chính)

## 0. Nguyên tắc

- Editor là màn **làm việc** (Impeccable: Operate). Bố cục, điều hướng, nút là những thứ người dùng CapCut đã quen. Thương hiệu chỉ góp: chữ, màu, mật độ và **một chiêu đặc trưng: phiếu gen**.
- Vỏ tối trung tính ấm quanh preview để không lệch màu khi dựng. Không giấy kẻ dòng, không hạt giấy trong editor.
- Song ngữ giống Prompts: tiếng Anh mặc định, tiếng Việt viết lại tự nhiên; nút đổi "English · Tiếng Việt" trên header. Chữ "in" trên mộc và cuống giữ tiếng Việt ở cả hai bản: XONG, LỖI, ĐANG IN.
- Chữ cọ Shantell Sans tối đa một câu mỗi màn, chỉ ở chỗ gợi ý/trạng thái trống.

## 1. Bố cục 1440×900

| Vùng | Kích thước | Nội dung |
|---|---|---|
| Header | cao 52 | Mộc + "montaku video", tên dự án + tỉ lệ + thời lượng, trạng thái lưu, Undo/Redo, đổi ngôn ngữ, tem Credit, nút "Export MP4" (son) |
| Trái | rộng 336 | Tab Generate · Library · Uploads · Text · Audio. Tab Generate: ô prompt, chip 8 s / 9:16 / 720p / model / + Image, nút "Generate clip" kèm giá, rồi danh sách phiếu của phiên |
| Giữa | còn lại | Preview 9:16 hoặc 16:9 trên nền #141310, thanh phát: timecode mono, Play, Fit % |
| Phải | rộng 296 | Inspector của mục đang chọn (text / clip / audio). Không có gì chọn: thuộc tính dự án |
| Timeline | cao 280 | Thanh công cụ 40 (Split, Delete, Add text, Snap, zoom), thước 26, track T1 Text 44, V1 Video 80, A1 Music 48; cột nhãn rộng 120; playhead son-bright |

Dưới 1280 px: inspector thành ngăn trượt; dưới 1024 px: hiện thông báo "Best on a laptop or larger" (editor không làm mobile ở MVP).

## 2. Màu vỏ (thêm vào tokens Phiếu)

| Token | Hex | Dùng |
|---|---|---|
| shell-0 | #141310 | nền preview, nền app |
| shell-1 | #1B1A17 | header, panel |
| shell-2 | #262420 | ô nhập, mặt phiếu |
| shell-3 | #2E2B26 | hover, nền clip chờ ảnh |
| shell-line | #36322B | đường chia vùng |
| shell-line-strong | #4A443B | viền ô nhập, chip |
| on-shell | #F4ECDD | chữ chính (14,8:1 trên shell-1) |
| on-shell-muted | #B3A893 | chữ phụ (7,4:1 trên shell-1) |
| focus-on-shell | #8FB0E8 | viền focus, chọn, tiến độ (7,9:1) |
| playhead | #F2542D | playhead, mộc XONG trên nền tối |
| track-audio | #123F42 / sóng #7CC2C7 | clip âm thanh |
| track-text | #3A352D | clip chữ |
| state-failed | #8A2E12 | cuống phiếu lỗi (chữ trắng 8,5:1) |

Giữ nguyên từ Phiếu: son #C93A14 (nút chính, cuống clip video), tem #1D3E7A (tem Credit, cuống RUNNING), paper #F4ECDD (nút Generate nền giấy chữ mực).

## 3. Chữ

- Be Vietnam Pro 400–700 cho toàn bộ giao diện; thang 12 / 13 / 14 / 15 / 18.
- IBM Plex Mono cho timecode, số sê-ri, thông số, giá Credit, nhãn cuống. Số dạng tabular.
- Không dùng Bricolage trong editor.

## 4. Phiếu gen (chiêu đặc trưng)

Mỗi lần bấm Generate tạo một phiếu Nº liên tục với số sê-ri của Prompts.

| Trạng thái | Cuống | Nội dung |
|---|---|---|
| Queued | #5B5348, chữ QUEUED | "Nº · 6 s · 2nd in line", nút Cancel (hoàn Credit) |
| Running | tem, chữ RUNNING | hàng 8 lỗ đục tô dần màu focus-on-shell = %, "~40 s left" |
| Done | son, chữ VIDEO | ảnh đầu clip, mộc **XONG** đóng xuống một lần (1100 ms), kéo được vào timeline |
| Failed | state-failed, chữ FAILED | nói lỗi + "16 credits returned", "Try again" / "Edit prompt" |

**Phiếu ma trên timeline** (Generate at playhead): nút phụ cạnh "Generate clip". Phiếu xuất hiện ngay tại playhead trên V1, viền gạch tem, cuống "ĐANG IN", nền tô dần theo %. Xong thì phiếu ma thành clip thật tại chỗ, không cần kéo. Clip phía sau tự dịch (ripple) và có thể Undo.

## 5. Credit

- Tem xanh trên header, chỉ chủ tài khoản thấy. Credit chỉ dùng trong Montaku, không đổi ra tiền.
- Mọi nút gen ghi giá trước ("costs 16 credits"). Giá tham khảo hiển thị: 480p draft 1 credit/giây, 720p 2 credit/giây (số thật lấy từ backend).
- Lỗi provider hoặc huỷ khi đang chờ thì hoàn Credit và ghi rõ trên phiếu.
- Không đủ Credit: nút gen chuyển thành "Not enough credits", hiện dòng "You have 6, this needs 16" và 2 lối: hạ xuống 480p draft, hoặc "Earn credits on Prompts".

## 6. Trạng thái bắt buộc

Trống (dự án mới), đang gen (phiếu + phiếu ma), lỗi gen, export đang chạy (hộp thoại không chặn ở góc preview: % + "Keep editing, we will tell you when it is ready"), export xong, hết Credit, mất mạng ("Offline. Your edits are saved on this device.").

## 7. Chuyển động (Emil)

- 150–220 ms, `cubic-bezier(.23,1,.32,1)`. Nút ấn 0.97.
- Không animate thao tác bàn phím: S tách, Delete xoá, Space phát, Cmd/Ctrl+Z.
- Một khoảnh khắc có diễn: mộc XONG đóng xuống khi clip gen xong. `prefers-reduced-motion`: mộc hiện rồi mờ, không thu phóng.

## 8. Phím tắt và tiếp cận

Space phát/dừng, S tách, Delete xoá, ←/→ một frame, Shift+←/→ một giây, Cmd/Ctrl+Z / Shift+Z. Mọi thao tác kéo có lối khác (nút "Add to timeline" trên phiếu, ô nhập start/duration trong inspector). Focus 2 px focus-on-shell. Vùng chạm tối thiểu 32 px trong thanh công cụ dày, 44 px ở nút chính.
