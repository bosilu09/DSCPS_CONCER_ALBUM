/**
 * Rana Raga Miyasiya - Public Storefront Controller
 * Features: Main Performances Directory, 1-Cover-Per-Student View, Student Multi-Photo Selector,
 * Subtle Corner Collage Tip, Live Price Approximation "Order Now" Bar,
 * Collapsed Advanced Options, and Admin-Customizable Checkout Fields & Completion Message.
 */

(function(global) {
  'use strict';

  class AppController {
    constructor() {
      this.store = (global.RRM && global.RRM.store) || global.store;
      this.WatermarkEngine = (global.RRM && global.RRM.WatermarkEngine) || global.WatermarkEngine;
      this.i18n = (global.RRM && global.RRM.i18n);

      this.performances = [];
      this.photos = [];
      this.printSizes = [];
      this.collageSizes = [];
      this.storeSettings = {};

      this.activePerformanceId = null;
      this.activeStudentId = null;

      // Active photo selection before Checkout
      this.selectedPhotos = this.loadJson('rrm_active_sel', []);
      this.isCollageMode = this.selectedPhotos.length >= 2;
      this.userOverrodeCollageMode = false;
      this.collageHintDismissed = false;
      this.selectedPrintSize = null;
      this.selectedCollageSize = null;
      this.singleCopyQty = 1;
      this.cachedNetworkInfo = null;

      this.init();
    }

    loadJson(key, fallback) {
      try {
        const d = localStorage.getItem(key);
        return d ? JSON.parse(d) : fallback;
      } catch (e) {
        return fallback;
      }
    }

    async init() {
      if (!this.store) return;

      if (this.WatermarkEngine && this.WatermarkEngine.initProtectionDeterrents) {
        this.WatermarkEngine.initProtectionDeterrents();
      }

      this.performances = await this.store.getPerformances();
      this.photos = await this.store.getPhotos();
      this.printSizes = await this.store.getPrintSizes();
      this.collageSizes = await this.store.getCollageSizes();
      this.storeSettings = await this.store.getStoreSettings();

      this.resetSelectedSizeDefaults();

      this.applyTranslations();
      this.checkLanguageGate();
      this.renderPerformances();
      this.updateBottomOrderBar();
      this.bindEvents();
      this.prefetchNetworkInfo();
    }

    resetSelectedSizeDefaults() {
      if (this.printSizes.length > 0) {
        this.selectedPrintSize = this.printSizes.find(s => s.isDefault) || this.printSizes[0];
      }
      if (this.collageSizes.length > 0) {
        this.selectedCollageSize = this.collageSizes.find(c => c.isDefault) || this.collageSizes[0];
      }
      this.singleCopyQty = 1;
    }

    // ==========================================
    // Bilingual Support (SI / EN)
    // ==========================================
    t(key) {
      return this.i18n ? this.i18n.t(key) : key;
    }

    getLang() {
      return this.i18n ? this.i18n.getLang() : 'en';
    }

    getPerfTitle(perf) {
      if (!perf) return '';
      return (this.getLang() === 'si' && perf.titleSi) ? perf.titleSi : perf.title;
    }

    checkLanguageGate() {
      const chosen = localStorage.getItem('rrm_lang_chosen');
      const gate = document.getElementById('lang-gate-modal');
      if (!chosen && gate) {
        gate.classList.add('active');
        document.body.classList.add('modal-open');
      }
    }

    selectLanguage(lang) {
      if (this.i18n) {
        this.i18n.setLang(lang);
      }
      document.getElementById('lang-gate-modal')?.classList.remove('active');
      document.body.classList.remove('modal-open');

      this.applyTranslations();
      this.renderPerformances();
      if (this.activePerformanceId) {
        this.renderPerformanceStudents();
      }
      if (this.activeStudentId) {
        this.renderStudentPhotosModal();
      }
      this.updateBottomOrderBar();
    }

    applyTranslations() {
      if (!this.i18n) return;
      const lang = this.getLang();
      document.documentElement.lang = lang;

      document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = this.t(el.getAttribute('data-i18n'));
      });

      document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.setAttribute('placeholder', this.t(el.getAttribute('data-i18n-placeholder')));
      });

      const switchBtn = document.getElementById('lang-switch-btn');
      if (switchBtn) {
        switchBtn.textContent = lang === 'si' ? 'EN' : 'SI';
      }
    }

    // ==========================================
    // VIEW 1: Performances Main Tab (2-Column 4:3 Cards, Text Above Image)
    // ==========================================
    getPerfDesc(perf) {
      if (!perf) return '';
      const lang = this.getLang();
      if (lang === 'si' && perf.descriptionSi) return perf.descriptionSi;
      return perf.description || perf.category || '';
    }

    renderPerformances() {
      const grid = document.getElementById('performances-grid');
      if (!grid) return;

      grid.innerHTML = this.performances.map(perf => {
        const perfPhotos = this.photos.filter(p => p.performanceId === perf.id);
        const studentCount = new Set(perfPhotos.map(p => p.studentId || p.id)).size;
        const title = this.getPerfTitle(perf);
        const desc = this.getPerfDesc(perf);
        const unit = studentCount === 1 ? this.t('studentCountUnit') : this.t('studentsCountUnit');

        return `
          <div class="perf-tile" data-perf-id="${perf.id}">
            <div class="perf-tile-header">
              <div class="perf-tile-top-row">
                <div class="perf-tile-title" title="${title}">${title}</div>
                <span class="perf-tile-count">${studentCount} ${unit}</span>
              </div>
              ${desc ? `<div class="perf-tile-desc" title="${desc}">${desc}</div>` : ''}
            </div>
            <div class="perf-tile-media">
              <img src="${perf.coverUrl}" alt="${title}" class="perf-tile-img" loading="lazy" />
              <div class="click-shield-layer"></div>
            </div>
          </div>
        `;
      }).join('');

      grid.querySelectorAll('.perf-tile').forEach(tile => {
        tile.addEventListener('click', () => {
          this.openPerformance(tile.getAttribute('data-perf-id'));
        });
      });
    }

    openPerformance(perfId) {
      this.activePerformanceId = perfId;
      document.getElementById('view-performances').style.display = 'none';
      document.getElementById('view-performance-students').style.display = 'block';
      this.renderPerformanceStudents();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    backToPerformances() {
      this.activePerformanceId = null;
      document.getElementById('view-performance-students').style.display = 'none';
      document.getElementById('view-performances').style.display = 'block';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ==========================================
    // VIEW 2: 1 Representative Photo per Student
    // ==========================================
    getStudentGroupsForActivePerf() {
      const perfPhotos = this.photos.filter(p => p.performanceId === this.activePerformanceId);
      const groupsMap = new Map();

      for (const p of perfPhotos) {
        const sid = p.studentId || p.id;
        if (!groupsMap.has(sid)) {
          groupsMap.set(sid, {
            studentId: sid,
            studentLabel: p.studentLabel || p.title || sid,
            coverPhoto: p,
            photos: []
          });
        }
        groupsMap.get(sid).photos.push(p);
      }
      return Array.from(groupsMap.values());
    }

    renderPerformanceStudents() {
      const perf = this.performances.find(p => p.id === this.activePerformanceId);
      const titleEl = document.getElementById('active-perf-title');
      const countEl = document.getElementById('active-perf-student-count');
      const grid = document.getElementById('students-grid');
      if (!grid) return;

      const groups = this.getStudentGroupsForActivePerf();
      if (titleEl) titleEl.textContent = perf ? this.getPerfTitle(perf) : '';
      if (countEl) {
        const unit = groups.length === 1 ? this.t('studentCountUnit') : this.t('studentsCountUnit');
        countEl.textContent = `${groups.length} ${unit}`;
      }

      if (groups.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 2.5rem 1rem; color: var(--text-muted); border: 1px dashed var(--border); border-radius: var(--radius-md);">
            No student photos uploaded in this performance yet.
          </div>
        `;
        return;
      }

      grid.innerHTML = groups.map(group => {
        const selectedInGroup = group.photos.filter(gp => this.selectedPhotos.some(sp => sp.id === gp.id)).length;
        const poseCount = group.photos.length;
        const poseBadge = poseCount > 1
          ? `<span class="student-pose-badge">${poseCount} ${this.t('photosCountUnit')}</span>`
          : '';
        const selBadge = selectedInGroup > 0
          ? `<span class="student-selected-badge">✓ ${selectedInGroup}</span>`
          : '';

        return `
          <div class="student-cover-card ${selectedInGroup > 0 ? 'has-selected' : ''}" data-student-id="${group.studentId}">
            <img src="${group.coverPhoto.watermarkedUrl}" alt="Student" class="photo-img" loading="lazy" />
            <div class="click-shield-layer"></div>
            ${selBadge}
            ${poseBadge}
          </div>
        `;
      }).join('');

      grid.querySelectorAll('.student-cover-card').forEach(card => {
        card.addEventListener('click', () => {
          this.openStudentModal(card.getAttribute('data-student-id'));
        });
      });
    }

    // ==========================================
    // VIEW 3: Student Photos Modal (Pick 1 or More)
    // ==========================================
    openStudentModal(studentId) {
      this.activeStudentId = studentId;
      this.renderStudentPhotosModal();
      document.getElementById('student-photos-modal')?.classList.add('active');
      document.body.classList.add('modal-open');
    }

    closeStudentModal() {
      document.getElementById('student-photos-modal')?.classList.remove('active');
      document.body.classList.remove('modal-open');
      this.activeStudentId = null;
    }

    renderStudentPhotosModal() {
      const groups = this.getStudentGroupsForActivePerf();
      const group = groups.find(g => g.studentId === this.activeStudentId);
      const grid = document.getElementById('student-modal-grid');
      if (!group || !grid) return;

      grid.innerHTML = group.photos.map(photo => {
        const isSel = this.selectedPhotos.some(sp => sp.id === photo.id);
        return `
          <div class="photo-item-card ${isSel ? 'collage-selected' : ''}" data-photo-id="${photo.id}">
            <div class="photo-preview-box">
              <img src="${photo.watermarkedUrl}" alt="${photo.code}" class="photo-img" />
              <div class="click-shield-layer"></div>
              <div class="collage-check-pill">${isSel ? '✓' : '+'}</div>
            </div>
            <div class="photo-card-caption">
              <div class="photo-caption-left">
                <span class="photo-code-label">${photo.code}</span>
                <div class="photo-title-text">${photo.title}</div>
              </div>
              <span class="photo-price-hint">${isSel ? this.t('selectedBadge') : ''}</span>
            </div>
          </div>
        `;
      }).join('');

      grid.querySelectorAll('.photo-item-card').forEach(card => {
        card.addEventListener('click', () => {
          this.togglePhotoSelection(card.getAttribute('data-photo-id'));
        });
      });

      this.updateStudentModalOrderBtn();
    }

    togglePhotoSelection(photoId) {
      const photo = this.photos.find(p => p.id === photoId);
      if (!photo) return;

      const idx = this.selectedPhotos.findIndex(sp => sp.id === photoId);
      if (idx >= 0) {
        this.selectedPhotos.splice(idx, 1);
      } else {
        this.selectedPhotos.push({
          id: photo.id,
          code: photo.code,
          title: photo.title,
          watermarkedUrl: photo.watermarkedUrl,
          performanceId: photo.performanceId
        });
      }

      if (this.selectedPhotos.length >= 2) {
        if (!this.userOverrodeCollageMode) {
          this.isCollageMode = true;
        }
      } else {
        this.isCollageMode = false;
        this.userOverrodeCollageMode = false;
      }

      localStorage.setItem('rrm_active_sel', JSON.stringify(this.selectedPhotos));
      this.renderStudentPhotosModal();
      this.renderPerformanceStudents();
      this.updateBottomOrderBar();
    }

    clearSelection() {
      this.selectedPhotos = [];
      this.isCollageMode = false;
      this.userOverrodeCollageMode = false;
      localStorage.setItem('rrm_active_sel', JSON.stringify([]));
      this.renderPerformanceStudents();
      this.updateBottomOrderBar();
    }

    // ==========================================
    // Bottom Live Approximation Bar & Corner Collage Hint
    // ==========================================
    getMatchingCollagePackage(count) {
      if (this.collageSizes.length === 0) return null;
      // Prefer Admin default if count fits; otherwise find fitting tier
      const def = this.collageSizes.find(c => c.isDefault) || this.collageSizes[0];
      if (count >= (def.minPhotos || 2) && count <= (def.maxPhotos || 99)) {
        return def;
      }
      const fitting = this.collageSizes.find(c => count >= (c.minPhotos || 2) && count <= (c.maxPhotos || 99));
      return fitting || def;
    }

    calculateApproxTotal() {
      const count = this.selectedPhotos.length;
      if (count === 0) return 0;

      if (this.isCollageMode) {
        const col = this.selectedCollageSize || this.getMatchingCollagePackage(count);
        return col ? (col.price || 0) : 0;
      }

      const single = this.selectedPrintSize || this.printSizes.find(s => s.isDefault) || this.printSizes[0];
      const unitPrice = single ? (single.price || 250) : 250;
      return count * unitPrice * (this.singleCopyQty || 1);
    }

    updateStudentModalOrderBtn() {
      const orderBtn = document.getElementById('student-modal-done-btn');
      if (!orderBtn) return;

      const count = this.selectedPhotos.length;
      if (count === 0) {
        orderBtn.disabled = true;
        orderBtn.textContent = this.t('selectPhotoFirstBtn');
      } else {
        orderBtn.disabled = false;
        const approx = this.calculateApproxTotal();
        const modeTag = this.isCollageMode ? ` (${this.t('collageToggleLabel')})` : '';
        orderBtn.textContent = `${this.t('orderNowBtn')}${modeTag} • Rs. ${approx.toLocaleString()}`;
      }
    }

    updateBottomOrderBar() {
      const bar = document.getElementById('selection-order-bar');
      const countEl = document.getElementById('bottom-sel-count');
      const priceEl = document.getElementById('bottom-approx-price');
      const collageBtn = document.getElementById('bottom-collage-btn');
      const hintToast = document.getElementById('collage-hint-toast');

      const count = this.selectedPhotos.length;

      if (count === 0) {
        bar?.classList.remove('visible');
        hintToast?.classList.remove('visible');
        document.body.classList.remove('has-bottom-bar');
        this.updateStudentModalOrderBtn();
        return;
      }

      bar?.classList.add('visible');
      document.body.classList.add('has-bottom-bar');

      if (countEl) countEl.textContent = count;

      // Subtle corner popup when exactly 1 photo is selected
      if (hintToast) {
        if (count === 1 && !this.isCollageMode && !this.collageHintDismissed) {
          hintToast.classList.add('visible');
        } else {
          hintToast.classList.remove('visible');
        }
      }

      // Auto-select fitting collage size if switching into collage mode
      if (this.isCollageMode) {
        this.selectedCollageSize = this.getMatchingCollagePackage(count);
      }

      if (collageBtn) {
        if (this.isCollageMode) {
          collageBtn.classList.remove('btn-ghost');
          collageBtn.classList.add('btn-contrast');
          collageBtn.innerHTML = `<span>✓ ${this.t('collageToggleLabel')}</span>`;
        } else {
          collageBtn.classList.add('btn-ghost');
          collageBtn.classList.remove('btn-contrast');
          collageBtn.innerHTML = `<span>${this.t('collageToggleLabel')}</span>`;
        }
      }

      const approx = this.calculateApproxTotal();
      if (priceEl) {
        priceEl.textContent = `Rs. ${approx.toLocaleString()}`;
      }
      this.updateStudentModalOrderBtn();
    }

    toggleCollageMode() {
      if (this.selectedPhotos.length < 2) {
        this.WatermarkEngine?.showSecurityWarning?.(this.getLang() === 'si'
          ? 'Collage සඳහා අවම වශයෙන් ඡායාරූප 2ක් තෝරන්න.'
          : 'Select at least 2 photos to make a Collage.');
        return;
      }
      this.userOverrodeCollageMode = true;
      this.isCollageMode = !this.isCollageMode;
      this.collageHintDismissed = true;
      this.updateBottomOrderBar();
    }

    // ==========================================
    // Simple Checkout Modal + Collapsed Advanced Options
    // ==========================================
    openCheckoutModal() {
      if (this.selectedPhotos.length === 0) return;

      this.closeStudentModal();

      // Always keep Advanced Options collapsed on open for simplicity
      document.getElementById('advanced-options-body')?.classList.remove('open');
      const chev = document.getElementById('advanced-options-chevron');
      if (chev) chev.textContent = '▾';

      const advTile = document.getElementById('advanced-options-tile');
      if (advTile) {
        advTile.style.display = 'block';
      }

      this.resetSelectedSizeDefaults();
      if (this.isCollageMode) {
        this.selectedCollageSize = this.getMatchingCollagePackage(this.selectedPhotos.length);
      }

      this.renderCheckoutSummary();
      this.renderDynamicCheckoutFields();

      document.getElementById('checkout-modal')?.classList.add('active');
      document.body.classList.add('modal-open');
    }

    closeCheckoutModal() {
      document.getElementById('checkout-modal')?.classList.remove('active');
      document.body.classList.remove('modal-open');
    }

    renderCheckoutSummary() {
      const strip = document.getElementById('checkout-photos-strip');
      const modeLabel = document.getElementById('checkout-mode-summary');
      const itemsLabel = document.getElementById('checkout-items-summary');
      const totalEl = document.getElementById('checkout-total-amount');

      // Direct selection summary
      if (strip) {
        strip.innerHTML = this.selectedPhotos.map(p => `
          <div class="collage-chip-item">
            <img src="${p.watermarkedUrl}" class="collage-chip-img" alt="${p.code}" />
            <span class="collage-chip-code">${p.code}</span>
          </div>
        `).join('');
      }

      const count = this.selectedPhotos.length;
      const total = this.calculateApproxTotal();

      if (this.isCollageMode) {
        const colName = this.selectedCollageSize ? this.selectedCollageSize.name : 'Collage';
        if (modeLabel) modeLabel.textContent = `${this.t('defaultCollageLabel')}: ${colName}`;
        if (itemsLabel) itemsLabel.textContent = `${count} ${this.t('photosCountUnit')}`;
      } else {
        const sizeName = this.selectedPrintSize ? this.selectedPrintSize.name : '4R';
        if (modeLabel) modeLabel.textContent = `${this.t('defaultSingleLabel')}: ${sizeName}`;
        if (itemsLabel) itemsLabel.textContent = `${count} × ${this.singleCopyQty} ${this.t('photosCountUnit')}`;
      }

      if (totalEl) totalEl.textContent = `Rs. ${total.toLocaleString()}`;
      this.renderAdvancedOptionsContent();
    }

    renderAdvancedOptionsContent() {
      const btnSingle = document.getElementById('adv-btn-single');
      const btnCollage = document.getElementById('adv-btn-collage');
      const sizeHeading = document.getElementById('adv-size-heading');
      const picker = document.getElementById('adv-sizes-picker');
      const qtyRow = document.getElementById('adv-qty-row');
      const noteRow = document.getElementById('adv-collage-note-row');
      const warnEl = document.getElementById('adv-collage-warn');
      const submitBtn = document.getElementById('submit-order-btn');

      if (this.isCollageMode) {
        btnSingle?.classList.remove('btn-contrast');
        btnCollage?.classList.add('btn-contrast');
        if (sizeHeading) sizeHeading.textContent = this.t('chooseCollageSizeLabel');
        if (qtyRow) qtyRow.style.display = 'none';
        if (noteRow) noteRow.style.display = 'block';

        if (picker) {
          picker.innerHTML = this.collageSizes.map(c => `
            <div class="print-option-card ${this.selectedCollageSize?.id === c.id ? 'selected' : ''}" data-adv-col="${c.id}">
              <div class="opt-name">${c.name}</div>
              <div class="opt-spec">${c.dims || `${c.minPhotos}–${c.maxPhotos} photos`}</div>
              <div class="opt-price">Rs. ${(c.price || 0).toLocaleString()}</div>
            </div>
          `).join('');

          picker.querySelectorAll('[data-adv-col]').forEach(card => {
            card.addEventListener('click', () => {
              this.selectedCollageSize = this.collageSizes.find(x => x.id === card.getAttribute('data-adv-col'));
              this.renderCheckoutSummary();
            });
          });
        }

        // Validate collage count limits
        const count = this.selectedPhotos.length;
        let err = '';
        if (count < 2) {
          err = this.getLang() === 'si' ? 'Collage සඳහා අවම ඡායාරූප 2ක් අවශ්‍යයි.' : 'Select at least 2 photos for a collage.';
        } else if (this.selectedCollageSize) {
          const minP = parseInt(this.selectedCollageSize.minPhotos || 2, 10);
          const maxP = parseInt(this.selectedCollageSize.maxPhotos || 99, 10);
          if (count < minP || count > maxP) {
            err = this.getLang() === 'si'
              ? `මෙම Collage ප්‍රමාණයට ඡායාරූප ${minP}–${maxP} ක් අවශ්‍යයි (දැනට ${count}).`
              : `This collage size fits ${minP}–${maxP} photos (you selected ${count}).`;
          }
        }

        if (warnEl) {
          warnEl.textContent = err;
          warnEl.style.display = err ? 'block' : 'none';
        }
        if (submitBtn) submitBtn.disabled = Boolean(err);
      } else {
        btnSingle?.classList.add('btn-contrast');
        btnCollage?.classList.remove('btn-contrast');
        if (sizeHeading) sizeHeading.textContent = this.t('choosePrintSizeLabel');
        if (qtyRow) qtyRow.style.display = 'flex';
        if (noteRow) noteRow.style.display = 'none';
        if (warnEl) warnEl.style.display = 'none';
        if (submitBtn) submitBtn.disabled = false;

        if (picker) {
          picker.innerHTML = this.printSizes.map(s => `
            <div class="print-option-card ${this.selectedPrintSize?.id === s.id ? 'selected' : ''}" data-adv-print="${s.id}">
              <div class="opt-name">${s.name}</div>
              <div class="opt-spec">${s.dims}</div>
              <div class="opt-price">Rs. ${(s.price || 0).toLocaleString()}</div>
            </div>
          `).join('');

          picker.querySelectorAll('[data-adv-print]').forEach(card => {
            card.addEventListener('click', () => {
              this.selectedPrintSize = this.printSizes.find(x => x.id === card.getAttribute('data-adv-print'));
              this.renderCheckoutSummary();
            });
          });
        }
      }
    }

    renderDynamicCheckoutFields() {
      const container = document.getElementById('dynamic-checkout-fields');
      if (!container) return;

      const fields = (this.storeSettings.checkoutFields || []).filter(f => f.enabled !== false);
      const lang = this.getLang();

      container.innerHTML = fields.map(f => {
        const label = lang === 'si' ? (f.labelSi || f.labelEn) : f.labelEn;
        const placeholder = lang === 'si' ? (f.placeholderSi || f.placeholderEn || '') : (f.placeholderEn || '');
        const reqStar = f.required ? `<span class="req">*</span>` : '';
        return `
          <div class="form-field-group">
            <label class="field-label" for="dyn-field-${f.id}">${label} ${reqStar}</label>
            <input type="${f.type || 'text'}" id="dyn-field-${f.id}" data-field-id="${f.id}" class="field-input" placeholder="${placeholder}" ${f.required ? 'required' : ''} />
          </div>
        `;
      }).join('');
    }

    buildItemsFromActiveSelection() {
      if (this.isCollageMode) {
        const col = this.selectedCollageSize || this.getMatchingCollagePackage(this.selectedPhotos.length);
        const note = (document.getElementById('adv-collage-note')?.value || '').trim();
        const codesStr = this.selectedPhotos.map(p => p.code).join(', ');
        return [{
          id: 'cart-col-' + Date.now(),
          isCollage: true,
          photoId: 'collage',
          photoCode: `Collage (${this.selectedPhotos.length})`,
          photoTitle: codesStr,
          photoThumb: this.selectedPhotos[0].watermarkedUrl,
          collagePhotos: this.selectedPhotos.map(p => ({
            photoId: p.id,
            photoCode: p.code,
            photoTitle: p.title,
            photoThumb: p.watermarkedUrl
          })),
          editorNote: note,
          sizeId: col.id,
          sizeName: col.name,
          price: col.price,
          qty: 1
        }];
      }

      const printSize = this.selectedPrintSize || this.printSizes.find(s => s.isDefault) || this.printSizes[0];
      const qty = this.singleCopyQty || 1;
      return this.selectedPhotos.map(p => ({
        id: 'cart-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        isCollage: false,
        photoId: p.id,
        photoCode: p.code,
        photoTitle: p.title,
        photoThumb: p.watermarkedUrl,
        sizeId: printSize.id,
        sizeName: printSize.name,
        price: printSize.price,
        qty
      }));
    }

    // ==========================================
    // Client IP & Device Diagnostics (Admin Anti-Abuse / Debug)
    // ==========================================
    getPersistentDeviceId() {
      try {
        let id = localStorage.getItem('rrm_device_id');
        if (!id) {
          id = 'DEV-' + Math.random().toString(36).substring(2, 8).toUpperCase();
          localStorage.setItem('rrm_device_id', id);
        }
        return id;
      } catch (e) {
        return 'DEV-SESSION';
      }
    }

    async prefetchNetworkInfo() {
      if (this.cachedNetworkInfo) return this.cachedNetworkInfo;
      const proto = typeof window !== 'undefined' ? window.location.protocol : '';
      if (!proto.startsWith('http')) {
        this.cachedNetworkInfo = { ipAddress: 'Offline (file://)', ipSource: 'Offline' };
        return this.cachedNetworkInfo;
      }

      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 1200);
        const res = await fetch('/api/client-info', { cache: 'no-store', signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data && data.ipAddress) {
            this.cachedNetworkInfo = {
              ipAddress: data.ipAddress,
              ipSource: data.source || 'Server',
              remotePort: data.remotePort || null,
              acceptLanguage: data.acceptLanguage || ''
            };
            return this.cachedNetworkInfo;
          }
        }
      } catch (e) {
        // Silent fallback if static host does not provide /api/client-info
      }

      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 1400);
        const res = await fetch('https://api64.ipify.org?format=json', { signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data && data.ip) {
            this.cachedNetworkInfo = { ipAddress: data.ip, ipSource: 'Public API' };
            return this.cachedNetworkInfo;
          }
        }
      } catch (e) {
        // Offline / Social-media-only plan fallback
      }

      this.cachedNetworkInfo = { ipAddress: 'Unavailable (Offline / Static)', ipSource: 'Unavailable' };
      return this.cachedNetworkInfo;
    }

    parseDeviceSummary(ua) {
      const s = ua || '';
      let os = 'Unknown OS';
      if (/Android\s*([0-9.]*)/i.test(s)) {
        const m = s.match(/Android\s*([0-9.]*)/i);
        os = `Android${m && m[1] ? ' ' + m[1] : ''}`;
      } else if (/iPhone|iPad|iPod/i.test(s)) {
        const dev = /iPad/i.test(s) ? 'iPadOS' : 'iOS';
        const m = s.match(/OS\s*([0-9_]+)/i);
        os = `${dev}${m && m[1] ? ' ' + m[1].replace(/_/g, '.') : ''}`;
      } else if (/Windows NT 10\.0/i.test(s)) {
        os = 'Windows 10/11';
      } else if (/Windows/i.test(s)) {
        os = 'Windows';
      } else if (/Mac OS X/i.test(s)) {
        os = 'macOS';
      } else if (/Linux/i.test(s)) {
        os = 'Linux';
      }

      let browser = 'Browser';
      if (/Edg\//i.test(s)) browser = 'Edge';
      else if (/OPR\//i.test(s) || /Opera/i.test(s)) browser = 'Opera';
      else if (/SamsungBrowser/i.test(s)) browser = 'Samsung Internet';
      else if (/CriOS|Chrome\//i.test(s)) browser = 'Chrome';
      else if (/FxiOS|Firefox\//i.test(s)) browser = 'Firefox';
      else if (/Safari\//i.test(s)) browser = 'Safari';

      const formFactor = /Mobi|Android|iPhone|iPod/i.test(s) ? 'Mobile' : (/iPad|Tablet/i.test(s) ? 'Tablet' : 'Desktop');
      return `${os} • ${browser} (${formFactor})`;
    }

    async collectDeviceInfo() {
      const net = await this.prefetchNetworkInfo();
      const ua = navigator.userAgent || '';
      const navConn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

      let tz = 'Unknown';
      try {
        tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
      } catch (e) {}

      const offsetMin = -new Date().getTimezoneOffset();
      const sign = offsetMin >= 0 ? '+' : '-';
      const absH = String(Math.floor(Math.abs(offsetMin) / 60)).padStart(2, '0');
      const absM = String(Math.abs(offsetMin) % 60).padStart(2, '0');

      const cores = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} cores` : null;
      const ram = navigator.deviceMemory ? `${navigator.deviceMemory} GB RAM` : null;
      const touch = `Touch: ${navigator.maxTouchPoints || 0}`;
      const hardware = [cores, ram, touch].filter(Boolean).join(', ');

      let networkDesc = 'Not exposed';
      if (navConn) {
        const parts = [];
        if (navConn.effectiveType) parts.push(navConn.effectiveType.toUpperCase());
        if (typeof navConn.downlink === 'number') parts.push(`${navConn.downlink} Mbps`);
        if (navConn.saveData) parts.push('DataSaver');
        if (parts.length > 0) networkDesc = parts.join(' • ');
      } else if (typeof navigator.onLine === 'boolean') {
        networkDesc = navigator.onLine ? 'Online' : 'Offline';
      }

      return {
        ipAddress: net.ipAddress || 'Unavailable',
        ipSource: net.ipSource || 'Unknown',
        remotePort: net.remotePort || null,
        deviceId: this.getPersistentDeviceId(),
        deviceSummary: this.parseDeviceSummary(ua),
        platform: (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || 'Unknown',
        screen: typeof screen !== 'undefined' ? `${screen.width}x${screen.height} @${window.devicePixelRatio || 1}x` : 'Unknown',
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        language: `${navigator.language || 'en'} (Site: ${this.getLang().toUpperCase()})`,
        timezone: `${tz} (UTC${sign}${absH}:${absM})`,
        hardware,
        network: networkDesc,
        originUrl: window.location.href,
        referrer: document.referrer || 'Direct',
        userAgent: ua,
        capturedAt: new Date().toISOString()
      };
    }

    async handleOrderSubmit(e) {
      e.preventDefault();

      const fields = (this.storeSettings.checkoutFields || []).filter(f => f.enabled !== false);
      const customFields = {};
      const orderPayload = {
        parentName: '',
        parentPhone: '',
        studentName: '',
        admissionNo: '',
        gradeClass: '',
        specialNotes: '',
        customFields: {}
      };

      for (const f of fields) {
        const input = document.getElementById(`dyn-field-${f.id}`);
        const val = input ? input.value.trim() : '';
        if (f.required && !val) {
          alert(`Please fill in ${f.labelEn}`);
          return;
        }
        if (['parentName', 'parentPhone', 'studentName', 'admissionNo', 'gradeClass', 'specialNotes'].includes(f.id)) {
          orderPayload[f.id] = val;
        } else if (val) {
          const label = this.getLang() === 'si' ? (f.labelSi || f.labelEn) : f.labelEn;
          customFields[label] = val;
        }
      }
      orderPayload.customFields = customFields;

      const orderItems = this.buildItemsFromActiveSelection();
      const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
      orderPayload.items = orderItems;
      orderPayload.totalAmount = subtotal;
      orderPayload.paymentMethod = 'Cash on School Collection';

      const submitBtn = document.getElementById('submit-order-btn');
      if (submitBtn) submitBtn.disabled = true;

      try {
        orderPayload.deviceInfo = await this.collectDeviceInfo();
        const order = await this.store.createOrder(orderPayload);
        this.clearSelection();
        this.closeCheckoutModal();
        this.openOrderConfirmation(order);
      } catch (err) {
        alert('Failed to submit order. Please try again.');
        console.error(err);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    // ==========================================
    // Confirmation Modal (Uses Admin Customized Message)
    // ==========================================
    openOrderConfirmation(order) {
      const modal = document.getElementById('confirmation-modal');
      if (!modal) return;

      const lang = this.getLang();
      const customTitle = lang === 'si'
        ? (this.storeSettings.completionTitleSi || 'ඇණවුම සාර්ථකයි')
        : (this.storeSettings.completionTitleEn || 'Order Confirmed');
      const customMsg = lang === 'si'
        ? (this.storeSettings.completionMessageSi || 'මුදල් ගෙවා ඡායාරූප ලබාගැනීමට පාසල් ඡායාරූප කවුන්ටරය වෙත මෙම ඇණවුම් අංකය ඉදිරිපත් කරන්න.')
        : (this.storeSettings.completionMessageEn || 'Show this order code at the school photo counter to pay cash and collect your prints.');

      document.getElementById('conf-custom-title').textContent = customTitle;
      document.getElementById('conf-custom-message').textContent = customMsg;
      document.getElementById('conf-order-code').textContent = order.orderCode;
      document.getElementById('conf-total-payable').textContent = `Rs. ${order.totalAmount.toLocaleString()}`;

      const metaBox = document.getElementById('conf-customer-meta');
      if (metaBox) {
        const lines = [];
        if (order.studentName) lines.push(`<p><strong>${this.t('studentLabel')}:</strong> ${order.studentName}${order.admissionNo ? ` (${order.admissionNo})` : ''}</p>`);
        if (order.gradeClass) lines.push(`<p><strong>${this.t('classLabel')}:</strong> ${order.gradeClass}</p>`);
        if (order.customFields) {
          for (const [k, v] of Object.entries(order.customFields)) {
            lines.push(`<p><strong>${k}:</strong> ${v}</p>`);
          }
        }
        metaBox.innerHTML = lines.join('');
      }

      const itemsList = document.getElementById('conf-items-list');
      if (itemsList) {
        itemsList.innerHTML = order.items.map(i => `
          <li style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 4px 0; font-size: 0.8rem; border-bottom: 1px dashed var(--border);">
            <span style="min-width: 0;">${i.isCollage ? `Collage [${i.photoTitle}]` : i.photoCode} (${i.sizeName}) x ${i.qty}</span>
            <span style="font-weight: 600; white-space: nowrap; flex-shrink: 0;">Rs. ${(i.price * i.qty).toLocaleString()}</span>
          </li>
        `).join('');
      }

      const waBtn = document.getElementById('send-whatsapp-order-btn');
      if (waBtn) {
        const clubPhone = (this.storeSettings.whatsappNumber || '94770000000').replace(/[^0-9]/g, '');
        const waText = this.buildWhatsAppOrderMessage(order);
        waBtn.href = `https://wa.me/${clubPhone}?text=${encodeURIComponent(waText)}`;
      }

      modal.classList.add('active');
      document.body.classList.add('modal-open');
    }

    buildWhatsAppOrderMessage(order) {
      const itemsText = order.items
        .map(i => i.isCollage
          ? `- COLLAGE (${i.sizeName}): ${i.photoTitle}${i.editorNote ? ` [Note: ${i.editorNote}]` : ''} | Qty: ${i.qty} | Rs. ${(i.price * i.qty).toLocaleString()}`
          : `- ${i.photoCode} | ${i.sizeName} | Qty: ${i.qty} | Rs. ${(i.price * i.qty).toLocaleString()}`)
        .join('\n');

      const extra = order.customFields
        ? Object.entries(order.customFields).map(([k, v]) => `${k}: ${v}`).join('\n')
        : '';

      return `*RANA RAGA MIYASIYA - PHOTO ORDER*\n` +
        `Order Code: ${order.orderCode}\n` +
        (order.studentName ? `Student: ${order.studentName}\n` : '') +
        (order.admissionNo ? `Admission No: ${order.admissionNo}\n` : '') +
        (order.gradeClass ? `Class: ${order.gradeClass}\n` : '') +
        (order.parentName ? `Parent: ${order.parentName} (${order.parentPhone})\n` : '') +
        (extra ? `${extra}\n` : '') +
        `---------------------------------\n` +
        `Selected Prints:\n${itemsText}\n` +
        `---------------------------------\n` +
        `Total Cash Payable at School: Rs. ${order.totalAmount.toLocaleString()}`;
    }

    // ==========================================
    // Public Order Tracker
    // ==========================================
    async handleTrackOrder(e) {
      e.preventDefault();
      const query = document.getElementById('tracker-input')?.value.trim();
      const resultBox = document.getElementById('tracker-result-box');
      if (!query || !resultBox) return;

      resultBox.innerHTML = `<p style="color: var(--text-secondary); font-size: 0.85rem;">${this.t('trackerSearching')}</p>`;
      resultBox.style.display = 'block';

      const results = await this.store.findOrdersByQuery(query);
      if (results.length === 0) {
        resultBox.innerHTML = `<div style="color: var(--danger); padding: 0.85rem; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); font-size: 0.85rem;">${this.t('trackerNone')}</div>`;
        return;
      }

      resultBox.innerHTML = results.map(order => {
        let statusClass = 'status-pending';
        if (order.status === 'Printing') statusClass = 'status-printing';
        if (order.status === 'Ready for Collection') statusClass = 'status-ready';
        if (order.status === 'Collected & Paid') statusClass = 'status-collected';
        const statusLabel = this.i18n ? this.i18n.translateStatus(order.status) : (order.status || 'Pending');

        return `
          <div style="background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 1rem; margin-bottom: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <span class="mono-code" style="font-size: 0.95rem; font-weight: 700; color: var(--text);">${order.orderCode}</span>
              <span class="badge-status ${statusClass}">${statusLabel}</span>
            </div>
            ${order.studentName ? `<p style="font-size: 0.84rem; margin-bottom: 2px;"><strong>${this.t('studentLabel')}:</strong> ${order.studentName} (${order.admissionNo || '-'}, ${order.gradeClass || '-'})</p>` : ''}
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 4px;">
              ${order.items.map(i => i.isCollage ? `Collage [${i.photoTitle}] (${i.sizeName})` : `${i.photoCode} (${i.sizeName})`).join(', ')}
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border); padding-top: 6px; margin-top: 8px; font-size: 0.88rem;">
              <span style="color: var(--text-secondary);">${this.t('payableLabel')}</span>
              <span style="font-weight: 700;">Rs. ${order.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        `;
      }).join('');
    }

    // ==========================================
    // Event Bindings
    // ==========================================
    bindEvents() {
      // Language
      document.getElementById('pick-lang-si')?.addEventListener('click', () => this.selectLanguage('si'));
      document.getElementById('pick-lang-en')?.addEventListener('click', () => this.selectLanguage('en'));
      document.getElementById('lang-switch-btn')?.addEventListener('click', () => {
        this.selectLanguage(this.getLang() === 'si' ? 'en' : 'si');
      });

      // Performances Back Navigation
      document.getElementById('back-to-perfs-btn')?.addEventListener('click', () => this.backToPerformances());
      document.getElementById('brand-home-link')?.addEventListener('click', (e) => {
        if (this.activePerformanceId) {
          e.preventDefault();
          this.backToPerformances();
        }
      });

      // Student Modal
      document.getElementById('student-modal-close')?.addEventListener('click', () => this.closeStudentModal());
      document.getElementById('student-modal-keep-btn')?.addEventListener('click', () => this.closeStudentModal());
      document.getElementById('student-modal-done-btn')?.addEventListener('click', () => this.openCheckoutModal());
      document.getElementById('student-photos-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'student-photos-modal') this.closeStudentModal();
      });

      // Bottom Action Bar & Subtle Corner Hint
      document.getElementById('clear-selection-btn')?.addEventListener('click', () => this.clearSelection());
      document.getElementById('bottom-collage-btn')?.addEventListener('click', () => this.toggleCollageMode());
      document.getElementById('bottom-order-now-btn')?.addEventListener('click', () => this.openCheckoutModal());
      document.getElementById('collage-hint-dismiss')?.addEventListener('click', () => {
        this.collageHintDismissed = true;
        document.getElementById('collage-hint-toast')?.classList.remove('visible');
      });

      // Advanced Options Toggle inside Checkout
      document.getElementById('advanced-options-toggle-btn')?.addEventListener('click', () => {
        const body = document.getElementById('advanced-options-body');
        const chev = document.getElementById('advanced-options-chevron');
        const isOpen = body?.classList.toggle('open');
        if (chev) chev.textContent = isOpen ? '▴' : '▾';
      });

      document.getElementById('adv-btn-single')?.addEventListener('click', () => {
        this.userOverrodeCollageMode = true;
        this.isCollageMode = false;
        this.renderCheckoutSummary();
        this.updateBottomOrderBar();
      });
      document.getElementById('adv-btn-collage')?.addEventListener('click', () => {
        if (this.selectedPhotos.length < 2) {
          alert(this.getLang() === 'si' ? 'Collage සඳහා අවම ඡායාරූප 2ක් තෝරන්න.' : 'Select at least 2 photos for a Collage.');
          return;
        }
        this.userOverrodeCollageMode = true;
        this.isCollageMode = true;
        this.selectedCollageSize = this.getMatchingCollagePackage(this.selectedPhotos.length);
        this.renderCheckoutSummary();
        this.updateBottomOrderBar();
      });

      document.getElementById('adv-qty-minus')?.addEventListener('click', () => {
        if (this.singleCopyQty > 1) {
          this.singleCopyQty -= 1;
          document.getElementById('adv-photo-qty').value = this.singleCopyQty;
          this.renderCheckoutSummary();
        }
      });
      document.getElementById('adv-qty-plus')?.addEventListener('click', () => {
        if (this.singleCopyQty < 20) {
          this.singleCopyQty += 1;
          document.getElementById('adv-photo-qty').value = this.singleCopyQty;
          this.renderCheckoutSummary();
        }
      });
      // Checkout Modal
      document.getElementById('checkout-modal-close')?.addEventListener('click', () => this.closeCheckoutModal());
      document.getElementById('checkout-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'checkout-modal') this.closeCheckoutModal();
      });

      document.getElementById('checkout-form')?.addEventListener('submit', (e) => this.handleOrderSubmit(e));
      document.getElementById('conf-modal-close')?.addEventListener('click', () => {
        document.getElementById('confirmation-modal')?.classList.remove('active');
        document.body.classList.remove('modal-open');
      });

      document.getElementById('order-tracker-form')?.addEventListener('submit', (e) => this.handleTrackOrder(e));
    }
  }

  function startApp() {
    global.rrmApp = new AppController();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
  } else {
    startApp();
  }
})(typeof window !== 'undefined' ? window : globalThis);
