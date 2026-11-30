# Web mô phỏng tủ thuốc trợ năng mini

## Chạy local

Cần Node.js 22 trở lên. Chạy `npm install`, tiếp theo `npm run dev`; mở URL do Vite in ra. Build bằng `npm run build`, xem bản build bằng `npm run preview`.

## Khảo sát

Google Form của nhóm được nhúng trong trang và có nút mở riêng: https://forms.gle/1BHgMcELq83Tbtrt6. Trang không tự lưu câu trả lời; quyền truy cập và thu thập thông tin tùy cài đặt của biểu mẫu.

## GitHub Pages

Mã nguồn được đưa lên repository. Workflow GitHub Actions build và triển khai thư mục `dist`; trong Settings → Pages chọn Source là GitHub Actions. Asset dùng đường dẫn tương đối để chạy dưới đường dẫn repository. Chỉ tạo QR sau khi kiểm tra URL đã hoạt động.

## Giới hạn

Mô hình tủ được dựng bằng Three.js để minh họa, không phải bản vẽ cơ khí hay thiết bị y tế. Mở ngăn chỉ là sự kiện mô phỏng và không chứng minh đã uống. Không có thông báo hay kết nối phần cứng thực.

## Cấu trúc mô phỏng 3D

`src/room-scene.js` tạo phòng ngủ; `src/cabinet-model.js` tạo tủ, camera, chuyển cảnh và xử lý tương tác; `src/main.js` kết nối trạng thái với giao diện. Camera đưa cùng một model tủ từ khung cảnh phòng đến góc cận cảnh. Logo sử dụng file từ trang chính thức của Trường ĐH Khoa học tự nhiên: https://hcmus.edu.vn/he-thong-nhan-dien-thuong-hieu/.
