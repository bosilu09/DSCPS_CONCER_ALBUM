/**
 * Rana Raga Miyasiya - Watermarking & Anti-Download Protection Engine
 * 100% Client-Side Canvas Processing - Universal file:/// and http(s) support
 */

(function(global) {
  'use strict';

  class WatermarkEngine {
    /**
     * Downscales an image and stamps diagonal watermark + photo code badge
     */
    static async processAndWatermark(imageSource, photoCode, options = {}) {
      const {
        maxDimension = 1200,      // Keep max width/height to 1200px for speed & tiny file size (~80-120KB)
        quality = 0.82,            // JPEG compression quality
        watermarkText = 'RANA RAGA MIYASIYA',
        clubText = 'DSCPS PHOTOGRAPHIC CLUB - SAMPLE PREVIEW',
        opacity = 0.32
      } = options;

      const img = await this.loadImage(imageSource);

      // Calculate scaled dimensions
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      // Enable high quality image smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 1. Draw base photo
      ctx.drawImage(img, 0, 0, width, height);

      // 2. Burn Diagonal Repeat Watermarks
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate((-30 * Math.PI) / 180);

      const stepX = Math.max(260, width / 3);
      const stepY = Math.max(160, height / 4);
      const range = Math.max(width, height) * 1.5;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let x = -range; x <= range; x += stepX) {
        for (let y = -range; y <= range; y += stepY) {
          // Subtle dark shadow for readability over bright photos
          ctx.font = `800 ${Math.max(18, Math.round(width * 0.024))}px system-ui, sans-serif`;
          ctx.fillStyle = `rgba(0, 0, 0, ${opacity * 1.2})`;
          ctx.fillText(watermarkText, x + 2, y + 2);

          // Foreground gold-tinted white watermark
          ctx.fillStyle = `rgba(255, 248, 220, ${opacity})`;
          ctx.fillText(watermarkText, x, y);

          // Subtext (Club Name)
          ctx.font = `600 ${Math.max(10, Math.round(width * 0.013))}px system-ui, sans-serif`;
          ctx.fillStyle = `rgba(212, 175, 55, ${opacity * 1.1})`;
          ctx.fillText(clubText, x, y + 18);
        }
      }
      ctx.restore();

      // 3. Burn Permanent Corner Badge with Photo Code
      const badgeText = `CODE: ${photoCode}`;
      const badgePaddingX = 14;
      const badgePaddingY = 8;
      const fontSize = Math.max(14, Math.round(width * 0.02));
      
      ctx.font = `bold ${fontSize}px 'Courier New', monospace`;
      const textWidth = ctx.measureText(badgeText).width;
      const badgeWidth = textWidth + badgePaddingX * 2;
      const badgeHeight = fontSize + badgePaddingY * 2;
      const badgeX = 16;
      const badgeY = height - badgeHeight - 16;

      // Badge background box
      ctx.fillStyle = 'rgba(11, 12, 16, 0.85)';
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)';
      ctx.lineWidth = 2;
      
      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, 6);
      ctx.fill();
      ctx.stroke();

      // Badge text
      ctx.fillStyle = '#E5C158';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, badgeX + badgePaddingX, badgeY + badgeHeight / 2);

      // 4. Export compressed Blob and Data URL
      return new Promise((resolve) => {
        canvas.toBlob(
          (blob) => {
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            resolve({
              blob,
              dataUrl,
              width,
              height,
              sizeBytes: blob ? blob.size : 0
            });
          },
          'image/jpeg',
          quality
        );
      });
    }

    /**
     * Helper to load an image source into an HTMLImageElement
     */
    static loadImage(src) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = (err) => reject(new Error('Failed to load image for watermarking'));

        if (src instanceof File || src instanceof Blob) {
          img.src = URL.createObjectURL(src);
        } else if (typeof src === 'string') {
          img.src = src;
        } else {
          reject(new Error('Invalid image source'));
        }
      });
    }

    /**
     * Initializes client-side anti-screenshot & anti-download protection listeners
     */
    static initProtectionDeterrents() {
      // 1. Disable right-click context menu on images and protected elements
      document.addEventListener('contextmenu', (e) => {
        if (
          e.target.tagName === 'IMG' ||
          e.target.classList.contains('protected-image') ||
          e.target.closest('.photo-shield-wrapper') ||
          e.target.closest('.photo-img-container')
        ) {
          e.preventDefault();
          WatermarkEngine.showSecurityWarning('Right-click image saving is disabled to protect student concert photos.');
        }
      });

      // 2. Disable image drag-and-drop
      document.addEventListener('dragstart', (e) => {
        if (e.target.tagName === 'IMG') {
          e.preventDefault();
        }
      });

      // 3. Monitor PrintScreen & Keyboard shortcuts (Ctrl+S, Ctrl+P)
      document.addEventListener('keydown', (e) => {
        if (e.key === 'PrintScreen') {
          WatermarkEngine.showSecurityWarning('Screenshots are discouraged. Please order an official glossy print to support the event!');
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
          e.preventDefault();
          WatermarkEngine.showSecurityWarning('Saving page or photos is restricted.');
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
          e.preventDefault();
          WatermarkEngine.showSecurityWarning('Direct browser printing is restricted. Please place an official order.');
        }
      });
    }

    /**
     * Displays temporary toast notification
     */
    static showSecurityWarning(message) {
      let toast = document.getElementById('security-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'security-toast';
        toast.className = 'security-toast';
        document.body.appendChild(toast);
      }
      toast.innerHTML = `<span>🛡️</span> <span>${message}</span>`;
      toast.classList.add('active');

      if (WatermarkEngine._toastTimeout) {
        clearTimeout(WatermarkEngine._toastTimeout);
      }
      WatermarkEngine._toastTimeout = setTimeout(() => {
        toast.classList.remove('active');
      }, 3500);
    }
  }

  // Export to global scope
  global.RRM = global.RRM || {};
  global.RRM.WatermarkEngine = WatermarkEngine;
  global.WatermarkEngine = WatermarkEngine;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { WatermarkEngine };
  }
})(typeof window !== 'undefined' ? window : globalThis);
