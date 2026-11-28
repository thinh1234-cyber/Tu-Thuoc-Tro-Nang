# Web mô phỏng tủ thuốc trợ năng mini

## Chạy local

Cần Node.js tương thích Vite 7. Trong thư mục `web-demo`, chạy `npm install`, sau đó `npm run dev`, mở URL được in trong terminal. Build bằng `npm run build`; thư mục `dist` là website tĩnh với đường dẫn asset tương đối cho GitHub Pages. Để xem bản build, chạy `npm run preview`.

## Khảo sát

Tạo Google Form theo `HUONG_DAN_GOOGLE_FORM.md`, lấy link trả lời công khai và điền vào `GOOGLE_FORM_URL` trong `src/config.js`. Link `docs.google.com/forms/d/e/.../viewform` sẽ được nhúng và có nút mở tab mới. Link rút gọn `forms.gle` sẽ hiển thị nút mở tab mới. Build lại sau khi sửa. Trang mặc định không gửi hoặc lưu câu trả lời.

## GitHub Pages

Đẩy source vào repository của nhóm. Dùng GitHub Actions build bằng `npm ci` và `npm run build`, sau đó xuất bản `dist`. Với tính năng deploy từ branch, xuất bản nội dung `dist` đã build theo cơ chế của repository. Không commit `node_modules`. Kiểm tra URL thật và reload dưới `/ten-repository/` trước khi tạo QR; đường dẫn asset được build tương đối. Chưa có repository và chưa triển khai.

## Giới hạn

Khối tủ được dựng trực tiếp bằng Three.js, là mô hình demo và không phải bản vẽ cơ khí. Mở ngăn chỉ là sự kiện mô phỏng, không chứng minh đã uống. Không gửi tin thực, không tích hợp phần cứng. Google Form chưa được tạo hoặc kết nối.
