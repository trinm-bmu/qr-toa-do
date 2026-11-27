(() => {
  "use strict";

  const form = document.querySelector("#qr-form");
  const place = document.querySelector("#place");
  const latitude = document.querySelector("#latitude");
  const longitude = document.querySelector("#longitude");
  const payload = document.querySelector("#payload");
  const status = document.querySelector("#result-status");
  const qrWrap = document.querySelector("#qr-wrap");
  const qrNode = document.querySelector("#qrcode");
  const actions = document.querySelector(".actions");
  const payloadBlock = document.querySelector(".payload-block");
  const downloadButton = document.querySelector("#download");
  const copyButton = document.querySelector("#copy");

  const fields = {
    place: { input: place, error: document.querySelector("#place-error") },
    latitude: { input: latitude, error: document.querySelector("#latitude-error") },
    longitude: { input: longitude, error: document.querySelector("#longitude-error") }
  };

  function normalizedCoordinate(value) {
    return value.trim().replace(",", ".");
  }

  function errorFor(name) {
    const value = fields[name].input.value.trim();
    if (!value) return name === "place" ? "Nhập tên địa điểm." : "Nhập tọa độ.";
    if (name === "place") return value.includes("$") ? "Tên địa điểm không được chứa ký tự $." : "";
    const number = Number(normalizedCoordinate(value));
    if (!Number.isFinite(number)) return "Tọa độ phải là một số hợp lệ.";
    if (name === "latitude" && (number < -90 || number > 90)) return "Vĩ độ phải từ -90 đến 90.";
    if (name === "longitude" && (number < -180 || number > 180)) return "Kinh độ phải từ -180 đến 180.";
    return "";
  }

  function showError(name, message) {
    const { input, error } = fields[name];
    error.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validate() {
    let firstInvalid = null;
    Object.keys(fields).forEach((name) => {
      const message = errorFor(name);
      showError(name, message);
      if (message && !firstInvalid) firstInvalid = fields[name].input;
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  function buildPayload() {
    return `${place.value.trim()}-$${normalizedCoordinate(latitude.value)}$${normalizedCoordinate(longitude.value)}`;
  }

  function createQr() {
    if (!validate()) {
      status.textContent = "Kiểm tra lại các trường được đánh dấu.";
      return;
    }
    const text = buildPayload();
    qrNode.replaceChildren();
    new QRCode(qrNode, { text, width: 256, height: 256, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
    payload.textContent = text;
    qrWrap.hidden = false;
    payloadBlock.hidden = false;
    actions.hidden = false;
    status.textContent = "Đã tạo QR. Kiểm tra chuỗi trước khi tải.";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    createQr();
  });

  Object.entries(fields).forEach(([name, { input }]) => {
    input.addEventListener("blur", () => showError(name, errorFor(name)));
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") showError(name, errorFor(name));
    });
  });

  downloadButton.addEventListener("click", () => {
    const canvas = qrNode.querySelector("canvas");
    const image = qrNode.querySelector("img");
    const link = document.createElement("a");
    link.download = "qr-toa-do.png";
    link.href = canvas ? canvas.toDataURL("image/png") : image.src;
    link.click();
    status.textContent = "Đã tải ảnh QR.";
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(payload.textContent);
      status.textContent = "Đã sao chép chuỗi.";
    } catch {
      const fallback = document.createElement("textarea");
      fallback.value = payload.textContent;
      fallback.setAttribute("readonly", "");
      fallback.style.position = "fixed";
      fallback.style.opacity = "0";
      document.body.append(fallback);
      fallback.select();
      const copied = document.execCommand("copy");
      fallback.remove();
      status.textContent = copied ? "Đã sao chép chuỗi." : "Không thể sao chép tự động. Hãy chọn chuỗi và sao chép thủ công.";
    }
  });

  console.assert(normalizedCoordinate(" 12,5 ") === "12.5", "Coordinate normalization failed");
  createQr();
})();
