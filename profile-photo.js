(function () {
  const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const maxFileSize = 5 * 1024 * 1024;
  const maxDataUrlLength = 700000;

  window.prepareProfilePhoto = function (file) {
    if (!file || !allowedTypes.has(file.type)) {
      return Promise.reject(new Error('Choose a JPG, PNG, or WebP image.'));
    }
    if (file.size > maxFileSize) {
      return Promise.reject(new Error('Choose an image smaller than 5 MB.'));
    }

    return new Promise(function (resolve, reject) {
      const source = URL.createObjectURL(file);
      const image = new Image();
      image.onload = function () {
        URL.revokeObjectURL(source);
        if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth > 12000 || image.naturalHeight > 12000) {
          reject(new Error('That image could not be resized. Choose another photo.'));
          return;
        }

        const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Your browser could not prepare this photo.'));
          return;
        }

        let dataUrl;
        try {
          context.fillStyle = '#fff';
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        } catch {
          reject(new Error('Your browser could not prepare this photo.'));
          return;
        }
        canvas.width = 0;
        canvas.height = 0;
        if (dataUrl.length > maxDataUrlLength) {
          reject(new Error('That photo is too large after resizing. Choose another image.'));
          return;
        }
        resolve(dataUrl);
      };
      image.onerror = function () {
        URL.revokeObjectURL(source);
        reject(new Error('That image could not be opened. Choose another photo.'));
      };
      image.src = source;
    });
  };
})();
