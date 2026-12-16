---
trigger: glob
globs: src/modules/admin/**
description: Checklist quy chuẩn giao diện cho các trang danh sách và bảng quản trị (Admin UI)
---

# Checklist Quy Chuẩn Giao Diện Quản Trị (Admin UI)

Mỗi khi tạo mới hoặc chỉnh sửa một trang danh sách / bảng quản trị trong `src/modules/admin/`, bắt buộc đối chiếu đầy đủ các mục dưới đây để tránh lặp lại lỗi giao diện:

## 1. Cấu trúc tổng thể trang danh sách
- [ ] **Tách riêng khối Filter và khối Bảng danh sách**: Không gộp `FilterBar` và `Table` chung trong cùng một `<section>`. Mỗi khối đặt trong một `<section>` card riêng (`rounded-xl border border-slate-200 bg-white`, bảng thêm `overflow-hidden`), ngăn cách nhau bởi `space-y-4`.
- [ ] **Thẻ `<form>` của FilterBar**: Chỉ dùng padding (`px-4 py-3 sm:px-5`), **không** thêm `border-b` hay nền xám `bg-slate-50/60` vì khối lọc đã là card trắng độc lập.
- [ ] **Header nút thêm mới**: Căn phải bằng `flex flex-wrap items-center justify-end gap-3`.

## 2. Bố cục thanh lọc (FilterBar)
- [ ] **Thứ tự trường lọc**: Đặt toàn bộ các thẻ `<select>` lên đầu; ô nhập tìm kiếm (`input[type="search"]` kèm icon kính lúp trong `div.relative.w-full`) đặt ở **cuối** nhóm lọc, ngay trước nút **Tìm kiếm**.
- [ ] **Kích thước các ô lọc đều nhau**: Gom toàn bộ các `<select>` và ô tìm kiếm vào chung một CSS Grid (`grid flex-1 grid-cols-1 gap-2.5 ...`), đặt `w-full` và `h-9` cho từng ô. **Không** gán chiều rộng cố định khác nhau (`lg:w-44`, `lg:w-36`, `lg:w-40`, `sm:w-40`...) khiến ô dài ô ngắn.
- [ ] **Khoảng cách đồng đều**: Thống nhất `gap-2.5` cho khoảng cách giữa các cột, các hàng trong lưới lọc, và giữa lưới lọc với cụm nút hành động (`Tìm kiếm`, `Mở rộng`, `Thu gọn`...).

## 3. Hiển thị dữ liệu trong bảng (Table)
- [ ] **Không gắn icon trang trí cho danh mục**: Không hiển thị icon emoji/quân cờ cạnh tên danh mục ở bảng quản trị, form thêm/sửa hay menu điều hướng.
- [ ] **Ô số liệu bấm được (ví dụ: Tồn kho)**: **Không** dùng dạng chip/badge (`rounded-full border bg-...`). Hiển thị dạng text link màu xanh dương (`cursor-pointer text-sm font-medium text-blue-600 transition hover:text-blue-700 hover:underline`) kèm `title` để người dùng biết ngay có thể bấm vào cập nhật nhanh.
- [ ] **Cột Thao tác dùng nút icon**: Thay các nút chữ (`+ Con`, `Sửa`, `Xóa`...) bằng nút icon SVG vuông đồng nhất (`grid size-8 place-items-center rounded-lg border ...`), luôn có đủ `title` và `aria-label` để hỗ trợ hover tooltip và accessibility.
