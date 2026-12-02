// Image utilities for local profile photo handling with robust auto-compression

export const validateAndProcessImage = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error('No file selected. Please choose an image file.'));
    }

    // Accept common image formats: JPEG, PNG, WEBP, GIF, SVG
    const validMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/svg+xml'
    ];

    const hasValidType = validMimeTypes.includes(file.type) ||
      /\.(jpe?g|png|webp|gif|svg)$/i.test(file.name);

    if (!hasValidType) {
      return reject(new Error('Unsupported file format. Please upload a JPEG, PNG, or WebP picture.'));
    }

    // High ceiling for camera / raw phone photos (up to 25MB)
    const MAX_INPUT_SIZE = 25 * 1024 * 1024;
    if (file.size > MAX_INPUT_SIZE) {
      return reject(new Error('File exceeds 25MB. Please choose a smaller image.'));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read the image file from your device.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('The image file could not be decoded. It may be corrupted.'));
      img.onload = () => {
        try {
          // Dynamic compression & square crop for profile photos
          // Scale down to max 360x360 to keep browser storage lightweight and instant
          const targetDimension = 360;
          const canvas = document.createElement('canvas');
          canvas.width = targetDimension;
          canvas.height = targetDimension;
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            return reject(new Error('Browser canvas rendering context is unavailable.'));
          }

          // Enable high-quality image smoothing
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          // Center-crop to square
          const minDim = Math.min(img.width, img.height);
          const startX = (img.width - minDim) / 2;
          const startY = (img.height - minDim) / 2;

          ctx.drawImage(
            img,
            startX,
            startY,
            minDim,
            minDim,
            0,
            0,
            targetDimension,
            targetDimension
          );

          // Compress to JPEG with 0.84 quality (typically produces 20-35KB Base64 data)
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.84);
          resolve(compressedDataUrl);
        } catch (err) {
          reject(new Error('Error optimizing image: ' + (err.message || 'Unknown canvas error')));
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};
