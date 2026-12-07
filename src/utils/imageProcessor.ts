export interface ProcessedImage {
  dataUrl: string;
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  width: number;
  height: number;
  fileName: string;
}

const SUPPORTED_INPUT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_DIMENSION = 1600;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image file.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data.'));
      }
    };
    reader.onerror = () => reject(new Error('Unable to read the selected file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Prepares an uploaded or camera-captured image in browser memory only.
 * Large smartphone photos are resized on an offscreen canvas so mobile uploads
 * stay fast and remain safely within Netlify Function payload limits.
 */
export async function prepareImageForUpload(file: File): Promise<ProcessedImage> {
  const normalizedType = file.type.toLowerCase();
  if (!SUPPORTED_INPUT_TYPES.has(normalizedType)) {
    throw new Error('Unsupported file format. Please choose a JPEG, PNG, or WebP image.');
  }

  const originalDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(originalDataUrl);

  const longestSide = Math.max(img.naturalWidth, img.naturalHeight);
  const needsResize = longestSide > MAX_DIMENSION || file.size > 3_500_000;

  if (!needsResize) {
    const commaIdx = originalDataUrl.indexOf(',');
    return {
      dataUrl: originalDataUrl,
      base64: commaIdx !== -1 ? originalDataUrl.slice(commaIdx + 1) : originalDataUrl,
      mimeType: normalizedType as 'image/jpeg' | 'image/png' | 'image/webp',
      width: img.naturalWidth,
      height: img.naturalHeight,
      fileName: file.name,
    };
  }

  const scale = longestSide > MAX_DIMENSION ? MAX_DIMENSION / longestSide : 1;
  const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
  const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image preparation.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const outputMime = normalizedType === 'image/png' && file.size <= 2_000_000 ? 'image/png' : 'image/jpeg';
  const compressedDataUrl = canvas.toDataURL(outputMime, 0.88);
  const commaIdx = compressedDataUrl.indexOf(',');

  return {
    dataUrl: compressedDataUrl,
    base64: commaIdx !== -1 ? compressedDataUrl.slice(commaIdx + 1) : compressedDataUrl,
    mimeType: outputMime,
    width: targetWidth,
    height: targetHeight,
    fileName: file.name,
  };
}

/**
 * Rotates an in-memory image 90 degrees clockwise (helpful for sideways mobile photos).
 */
export async function rotateImage90Degrees(image: ProcessedImage): Promise<ProcessedImage> {
  const img = await loadImageElement(image.dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalHeight;
  canvas.height = img.naturalWidth;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image rotation.');
  }

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  const rotatedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
  const commaIdx = rotatedDataUrl.indexOf(',');

  return {
    dataUrl: rotatedDataUrl,
    base64: commaIdx !== -1 ? rotatedDataUrl.slice(commaIdx + 1) : rotatedDataUrl,
    mimeType: 'image/jpeg',
    width: canvas.width,
    height: canvas.height,
    fileName: image.fileName,
  };
}
