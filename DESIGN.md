---
name: "QR Tọa Độ"
colors:
  primary: "#14532D"
  on-primary: "#FFFFFF"
  surface: "#FFFFFF"
  on-surface: "#17221B"
  canvas: "#F4F7F4"
  muted: "#53645A"
  border: "#B8C6BC"
  ring: "#0B6B35"
typography:
  display: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
  body: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
spacing:
  base: "4px"
  field-gap: "8px"
  section-gap: "24px"
rounded:
  small: "6px"
  medium: "10px"
  large: "16px"
components:
  button-primary: "{colors.primary}"
  button-primary-text: "{colors.on-primary}"
  input-background: "{colors.surface}"
  input-text: "{colors.on-surface}"
---

## Overview
Công cụ công khai cho người dùng Việt Nam cần thay tọa độ trong chuỗi và tạo QR ngay trên điện thoại. Giao diện phải sáng, rõ, nhanh. Hướng chính là minimalist operational, không dùng trang trí không phục vụ thao tác.

## Signature Element
Chuỗi QR hoàn chỉnh nằm ngay dưới bản xem trước, giúp người dùng đối chiếu chính xác dữ liệu trước khi tải.

## Colors
Nền xanh xám rất nhạt tạo cảm giác công cụ, xanh lá đậm chỉ dành cho hành động chính. Các cặp màu tuân thủ WCAG AA.

## Typography
Dùng system UI vì tải tức thì, hỗ trợ tiếng Việt tốt và quen thuộc trên mọi thiết bị. Tiêu đề đậm, nội dung tối thiểu 16px.

## Layout
Một cột trên điện thoại, hai vùng nhập và kết quả đặt cạnh nhau khi màn hình đủ rộng. Khung nội dung tối đa 920px. Khoảng cách theo bội số 4px.

## Elevation & Depth
Bề mặt phẳng, dùng viền để phân cấp. Chỉ khung công cụ có bóng nhẹ để tách khỏi nền.

## Shapes
Bo góc vừa phải: input 6px, nút 8px, khung 16px. Không dùng pill.

## Components
Input có label hiện rõ, lỗi gắn với trường tương ứng. Trường Google Maps URL có nút lấy tọa độ, chỉ chấp nhận tên miền Google Maps. Nút chính tạo QR; nút phụ tải PNG và sao chép chuỗi. Mọi control có trạng thái focus-visible.

## Motion & Interaction
ENERGY 1 / RHYTHM 1 / MOTION 1. Chỉ có hover, active và focus; tôn trọng prefers-reduced-motion.

## Do's and Don'ts
Giữ một tác vụ chính trên một màn hình. Không gradient, glow, badge, icon trang trí, số liệu hoặc lời chứng thực.

## Accessibility Constraints & Accepted Debt
Mọi vùng chạm tối thiểu 44px, dùng bàn phím được, lỗi không chỉ thể hiện bằng màu. Không có nợ accessibility được chấp nhận.

## Research Log
Không cần asset bên ngoài. Hướng giao diện do người dùng chọn: tối giản, sáng, dùng nhanh trên điện thoại.
