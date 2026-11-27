(() => {
  "use strict";

  const form = document.querySelector("#qr-form");
  const mapsUrl = document.querySelector("#maps-url");
  const mapsError = document.querySelector("#maps-error");
  const resolveMapButton = document.querySelector("#resolve-map");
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

  function coordinatesFromUrl(value) {
    const decoded = decodeURIComponent(value);
    const patterns = [
      /[?&]q=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
      /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
      /!3d(-?\d+(?:\.\d+)?).*?!4d(-?\d+(?:\.\d+)?)/
    ];
    for (const pattern of patterns) {
      const match = decoded.match(pattern);
      if (match) return [match[1], match[2]];
    }
    return null;
  }

  function validGoogleMapsUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && ["maps.app.goo.gl", "maps.google.com", "www.google.com"].includes(url.hostname);
    } catch {
      return false;
    }
  }

  async function resolveGoogleMapsUrl() {
    const value = mapsUrl.value.trim();
    mapsError.textContent = "";
    if (!validGoogleMapsUrl(value)) {
      mapsError.textContent = "Dán một link chia sẻ Google Maps hợp lệ.";
      mapsUrl.setAttribute("aria-invalid", "true");
      mapsUrl.focus();
      return;
    }

    resolveMapButton.setAttribute("aria-disabled", "true");
    resolveMapButton.textContent = "Đang lấy…";
    status.textContent = "Đang đọc tọa độ từ Google Maps.";
    try {
      let coordinates = coordinatesFromUrl(value);
      if (!coordinates) {
        const response = await fetch(`https://unshorten.me/json/${encodeURIComponent(value)}`);
        if (!response.ok) throw new Error("resolve_failed");
        const data = await response.json();
        coordinates = coordinatesFromUrl(data.resolved_url || "");
      }
      if (!coordinates) throw new Error("coordinates_missing");
      latitude.value = coordinates[0];
      longitude.value = coordinates[1];
      latitude.setAttribute("aria-invalid", "false");
      longitude.setAttribute("aria-invalid", "false");
      mapsUrl.setAttribute("aria-invalid", "false");
      createQr();
      status.textContent = "Đã lấy tọa độ và tạo QR.";
    } catch {
      mapsError.textContent = "Không đọc được tọa độ từ link này. Hãy thử lại hoặc nhập thủ công.";
      mapsUrl.setAttribute("aria-invalid", "true");
      status.textContent = "Không thể lấy tọa độ từ Google Maps.";
    } finally {
      resolveMapButton.removeAttribute("aria-disabled");
      resolveMapButton.textContent = "Lấy tọa độ";
    }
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

  resolveMapButton.addEventListener("click", () => {
    if (resolveMapButton.getAttribute("aria-disabled") !== "true") resolveGoogleMapsUrl();
  });

  mapsUrl.addEventListener("input", () => {
    mapsError.textContent = "";
    mapsUrl.setAttribute("aria-invalid", "false");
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
