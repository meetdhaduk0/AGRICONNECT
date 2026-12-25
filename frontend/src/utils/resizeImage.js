// frontend/src/utils/resizeImage.js
// Makes a phone photo small enough to save (longest side 800 px, JPG)
const MAX_LENGTH = 290000; // the backend allows 300000 characters per photo

export default async function resizeImage(file) {
  if (!file.type.startsWith('image/')) throw new Error(`${file.name} is not an image.`);

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error(`${file.name} could not be opened. Try a JPG or PNG.`);
    });

    const scale = Math.min(1, 800 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Lower the quality until the photo is small enough
    for (const quality of [0.8, 0.65, 0.5, 0.35, 0.2]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      if (data.length <= MAX_LENGTH) return data;
    }
    throw new Error(`${file.name} is too detailed to save. Try another photo.`);
  } finally {
    URL.revokeObjectURL(url);
  }
}