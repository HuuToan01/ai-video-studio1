const promptInput = document.getElementById("prompt");
const imageInput = document.getElementById("image");
const durationInput = document.getElementById("duration");
const generateBtn = document.getElementById("generate");
const statusBox = document.getElementById("status");
const preview = document.getElementById("preview");
const download = document.getElementById("download");

generateBtn.addEventListener("click", async () => {
    const prompt = promptInput.value.trim();
    const image = imageInput.files[0];

    if (!prompt) {
      alert("Hãy nhập mô tả video!");
      return;
    }

    if (image && image.size > 25 * 1024 * 1024) {
      alert("Ảnh không được vượt quá 25MB!");
      return;
    }

    if (image && !["image/jpeg", "image/png",
        "image/webp", "image/bmp"].includes(image.type)) {
      alert("Chỉ hỗ trợ JPG, PNG, WEBP hoặc BMP!");
      return;
    }

    const form = new FormData();
    form.append("prompt", prompt);
    form.append("duration", durationInput.value);

    if (image) {
      form.append("image", image);
    }

    generateBtn.disabled = true;
    statusBox.textContent = "⏳ AI đang tạo video...";
    preview.style.display = "none";
    download.hidden = true;

    try {
      const response = await fetch("/api/generate", {
          method: "POST",
          body: form
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Không tạo được video");
      }

      preview.src = data.videoUrl;
      preview.style.display = "block";

      download.href = data.videoUrl;
      download.hidden = false;

      statusBox.textContent = "✅ Tạo video thành công!";
    } catch (error) {
      statusBox.textContent = "❌ " + error.message;
    } finally {
      generateBtn.disabled = false;
    }
});

const modeSelect = document.getElementById("mode");
const imageLabel = imageInput.previousElementSibling;

function updateMode() {
  const isImage = modeSelect.value === "image";

  imageInput.style.display = isImage ? "block" : "none";
  imageLabel.style.display = isImage ? "block" : "none";
}

modeSelect.addEventListener("change", updateMode);
updateMode();

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];

    if (!file) return;

    const oldImage = document.getElementById("imagePreview");
    if (oldImage) oldImage.remove();

    const img = document.createElement("img");
    img.id = "imagePreview";
    img.src = URL.createObjectURL(file);
    img.style.width = "100%";
    img.style.marginTop = "15px";
    img.style.borderRadius = "12px";

    imageInput.after(img);
});
