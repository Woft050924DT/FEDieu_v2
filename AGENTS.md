# AGENTS.md - FeDieu (Frontend)

Frontend Vue 3 + Vite + Tailwind CSS 4 cho ShopVui, gọi API của BeDieu.

## Agents / Skills của dự án
Dùng đúng vai trò theo yêu cầu của người dùng:
- `ba-analyst`: giải thích nghiệp vụ bằng ngôn ngữ đơn giản. Chỉ đọc. (`.agents/skills/ba-analyst/SKILL.md`)
- `code-developer`: viết mới, sửa lỗi, thay đổi code. Không commit, không push. (`.agents/skills/code-developer/SKILL.md`)
- `reviewer`: review tài liệu BA hoặc code. Chỉ đọc và đánh giá. (`.agents/skills/reviewer/SKILL.md`)

Khi người dùng nhắc tên một vai trò ở trên, đọc file SKILL.md tương ứng và làm theo đầy đủ trước khi trả lời.

## Cấu trúc thư mục
- `src/main.js`, `src/App.vue`: điểm khởi động ứng dụng.
- `src/router/index.js`: định tuyến (vue-router).
- `src/modules/<tên-module>/`: mỗi tính năng một module (`admin`, `auth`, `cart`, `products`, `store`, `landingPage`), bên trong chia `pages/`, `components/`, `api/`, `data/`, `layouts/`.
- `src/components/layout/`: thành phần bố cục dùng chung (header, menu danh mục).
- `src/services/apiClient.js`: hàm gọi API chung; trả về `{ data, error, status }`, không ném lỗi.
- `src/stores/`: state dùng chung (không dùng Pinia).
- `src/helpers/`: hàm tiện ích.

## Quy ước code
- Vue 3 Single File Component với `<script setup>`.
- ES Modules, không dùng dấu chấm phẩy, nháy đơn, thụt lề 2 khoảng trắng.
- Style bằng class Tailwind; hạn chế CSS riêng.
- Gọi API qua `src/services/apiClient.js`, đặt hàm API của từng module trong `src/modules/<module>/api/`.
- Thông báo hiển thị cho người dùng viết bằng tiếng Việt.
- Địa chỉ API lấy từ `VITE_API_BASE_URL` (mặc định `http://localhost:3000/api`).

## Lệnh
- Cài đặt: `npm install` (phải hỏi trước khi thêm thư viện mới).
- Chạy dev: `npm run dev`.
- Build (bắt buộc chạy để kiểm tra sau khi sửa code): `npm run build`.
- Test và lint: dự án CHƯA có. Không tự thêm thư viện khi chưa được đồng ý; báo rõ trong phần Verification là "chưa có lệnh test/lint", dùng `npm run build` làm bước kiểm tra.

## Không được làm
- Không sửa `.env`, `package-lock.json`, `node_modules/`, `dist/`.
- Không commit, không push.
- Không đưa secret, key, mật khẩu vào code.
