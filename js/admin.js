/**
 * Rana Raga Miyasiya - Admin Archive Hub Controller
 * Supports: Single & Collage Order Roster with Custom Fields,
 * Student-Grouped Photo Uploads & Catalog Management,
 * Performance CRUD (EN/SI + Cover), Default Single & Collage Pricing,
 * and Customizable Checkout Fields & Order Completion Messages.
 */

(function(global) {
  'use strict';

  class AdminController {
    constructor() {
      this.store = (global.RRM && global.RRM.store) || global.store;
      this.WatermarkEngine = (global.RRM && global.RRM.WatermarkEngine) || global.WatermarkEngine;
      this.user = null;
      this.orders = [];
      this.photos = [];
      this.performances = [];
      this.printSizes = [];
      this.collageSizes = [];
      this.storeSettings = {};
      this.stagedUploads = [];

      this.init();
    }

    async init() {
      if (!this.store) return;
      this.user = this.store.getAdminUser();
      this.checkAuth();
      this.bindGlobalEvents();
    }

    escapeAttr(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    checkAuth() {
      const loginView = document.getElementById('admin-login-view');
      const dashView = document.getElementById('admin-dashboard-view');
      const logoutBtn = document.getElementById('admin-logout-btn');

      if (this.user) {
        if (loginView) loginView.style.display = 'none';
        if (dashView) dashView.style.display = 'block';
        if (logoutBtn) logoutBtn.style.display = 'inline-flex';
        this.loadDashboardData();
      } else {
        if (loginView) loginView.style.display = 'block';
        if (dashView) dashView.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'none';
      }
    }

    async loadDashboardData() {
      this.orders = await this.store.getOrders();
      this.photos = await this.store.getPhotos();
      this.performances = await this.store.getPerformances();
      this.printSizes = await this.store.getPrintSizes();
      this.collageSizes = await this.store.getCollageSizes();
      this.storeSettings = await this.store.getStoreSettings();

      this.renderStats();
      this.renderRoster();
      this.populatePerformanceDropdowns();
      this.renderManagePhotosGrid();
      this.renderPerformancesTable();
      this.renderPricingTable();
      this.renderCollagePricingTable();
      this.renderStoreSettings();
    }

    // ==========================================
    // TAB 1: Order Roster
    // ==========================================
    renderStats() {
      const totalOrders = this.orders.length;
      const totalRev = this.orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const readyCount = this.orders.filter(o => o.status === 'Ready for Collection').length;
      const paidCount = this.orders.filter(o => o.status === 'Collected & Paid').length;

      document.getElementById('stat-total-orders').textContent = totalOrders;
      document.getElementById('stat-total-revenue').textContent = `Rs. ${totalRev.toLocaleString()}`;
      document.getElementById('stat-ready-orders').textContent = readyCount;
      document.getElementById('stat-paid-orders').textContent = paidCount;
      document.getElementById('tab-orders-count').textContent = totalOrders;
    }

    resolveItemImage(item) {
      if (item.photoThumb) return item.photoThumb;
      const match = this.photos.find(p => p.code === item.photoCode || p.id === item.photoId);
      return match ? match.watermarkedUrl : '';
    }

    buildOrderThumbsHtml(order) {
      return (order.items || []).map(i => {
        if (i.isCollage && Array.isArray(i.collagePhotos)) {
          const thumbs = i.collagePhotos.map(cp => `
            <div class="roster-photo-thumb-wrap" data-action="zoom-image" data-img="${cp.photoThumb}" title="${cp.photoCode}">
              <img src="${cp.photoThumb}" alt="${cp.photoCode}" />
            </div>
          `).join('');
          return `
            <div style="background: var(--accent-soft); border: 1px solid rgba(178,40,61,0.35); border-radius: 6px; padding: 6px; margin: 2px 0; width: 100%;">
              <div style="font-size: 0.72rem; font-weight: 700; color: var(--text); margin-bottom: 4px;">
                COLLAGE • ${i.sizeName} (${i.collagePhotos.length} photos)
              </div>
              <div class="ordered-photos-strip">${thumbs}</div>
              <div class="mono-code" style="font-size: 0.68rem; color: var(--text-secondary); margin-top: 4px;">${i.photoTitle}</div>
              ${i.editorNote ? `<div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 2px;">Note: ${i.editorNote}</div>` : ''}
            </div>
          `;
        }

        const imgUrl = this.resolveItemImage(i);
        return `
          <div style="display: inline-flex; align-items: center; gap: 6px; background: var(--bg-subtle); border: 1px solid var(--border); border-radius: 4px; padding: 4px 6px; margin: 2px 0;">
            <div class="roster-photo-thumb-wrap" data-action="zoom-image" data-img="${imgUrl}" title="Click to zoom photo">
              <img src="${imgUrl}" alt="${i.photoCode}" />
              <span class="thumb-qty-tag">x${i.qty}</span>
            </div>
            <div style="font-size: 0.75rem; line-height: 1.25;">
              <span class="mono-code" style="color: var(--text); font-weight: 700;">${i.photoCode}</span>
              <div style="color: var(--text-muted); font-size: 0.7rem;">${i.sizeName}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    renderRoster() {
      const tbody = document.getElementById('roster-table-body');
      const mobileContainer = document.getElementById('roster-mobile-cards');
      if (!tbody && !mobileContainer) return;

      const searchTerm = (document.getElementById('roster-search-input')?.value || '').trim().toLowerCase();
      const statusFilter = document.getElementById('roster-status-filter')?.value || 'ALL';

      let filtered = this.orders;
      if (statusFilter !== 'ALL') {
        filtered = filtered.filter(o => o.status === statusFilter);
      }
      if (searchTerm) {
        filtered = filtered.filter(o =>
          (o.orderCode && o.orderCode.toLowerCase().includes(searchTerm)) ||
          (o.studentName && o.studentName.toLowerCase().includes(searchTerm)) ||
          (o.admissionNo && o.admissionNo.toLowerCase().includes(searchTerm)) ||
          (o.parentName && o.parentName.toLowerCase().includes(searchTerm)) ||
          (o.gradeClass && o.gradeClass.toLowerCase().includes(searchTerm)) ||
          (o.deviceInfo?.ipAddress && o.deviceInfo.ipAddress.toLowerCase().includes(searchTerm)) ||
          (o.deviceInfo?.deviceId && o.deviceInfo.deviceId.toLowerCase().includes(searchTerm)) ||
          (o.deviceInfo?.deviceSummary && o.deviceInfo.deviceSummary.toLowerCase().includes(searchTerm))
        );
      }

      if (filtered.length === 0) {
        if (tbody) tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">No orders found.</td></tr>`;
        if (mobileContainer) mobileContainer.innerHTML = `<div class="mobile-admin-card" style="text-align: center; color: var(--text-muted); padding: 2rem 1rem;">No orders found.</div>`;
        return;
      }

      if (tbody) {
        tbody.innerHTML = filtered.map(order => {
          const thumbsHtml = this.buildOrderThumbsHtml(order);
          const cleanPhone = (order.parentPhone || '').replace(/[^0-9]/g, '');
          const dev = order.deviceInfo || {};
          const devIp = dev.ipAddress ? this.escapeAttr(dev.ipAddress) : '—';
          const devId = dev.deviceId ? this.escapeAttr(dev.deviceId) : '';

          return `
            <tr>
              <td>
                <div class="mono-code" style="color: var(--accent); font-weight: 700; font-size: 0.9rem;">${order.orderCode}</div>
                <div style="font-size: 0.72rem; color: var(--text-muted);">${new Date(order.createdAt).toLocaleDateString()}</div>
                ${dev.ipAddress || dev.deviceId ? `<div class="mono-code" style="font-size: 0.68rem; color: var(--text-muted); margin-top: 2px;">${devIp}${devId ? ` • ${devId}` : ''}</div>` : ''}
              </td>
              <td>
                <div style="font-weight: 600; color: var(--text);">${order.studentName || '-'}</div>
                <div style="font-size: 0.78rem; color: var(--text-secondary);">Adm: ${order.admissionNo || '-'} • ${order.gradeClass || '-'}</div>
              </td>
              <td>
                <div>${order.parentName || '-'}</div>
                <a href="https://wa.me/${cleanPhone}" target="_blank" rel="noopener noreferrer" style="font-size: 0.78rem; color: var(--success); text-decoration: none;">
                  WhatsApp: ${order.parentPhone || '-'}
                </a>
              </td>
              <td style="max-width: 340px;">
                <div class="ordered-photos-strip">${thumbsHtml}</div>
              </td>
              <td><strong style="color: var(--text); font-size: 0.95rem;">Rs. ${(order.totalAmount || 0).toLocaleString()}</strong></td>
              <td>
                <select class="field-input" style="font-size: 0.8rem; padding: 4px 8px; width: 160px;" data-action="update-status" data-code="${order.orderCode}">
                  <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                  <option value="Printing" ${order.status === 'Printing' ? 'selected' : ''}>Printing at Lab</option>
                  <option value="Ready for Collection" ${order.status === 'Ready for Collection' ? 'selected' : ''}>Ready for Collection</option>
                  <option value="Collected & Paid" ${order.status === 'Collected & Paid' ? 'selected' : ''}>Collected & Paid</option>
                </select>
              </td>
              <td><button class="btn btn-ghost btn-sm" data-action="view-order-details" data-code="${order.orderCode}">Inspect</button></td>
            </tr>
          `;
        }).join('');
      }

      if (mobileContainer) {
        mobileContainer.innerHTML = filtered.map(order => {
          const thumbsHtml = this.buildOrderThumbsHtml(order);
          const cleanPhone = (order.parentPhone || '').replace(/[^0-9]/g, '');
          const dev = order.deviceInfo || {};
          const devIp = dev.ipAddress ? this.escapeAttr(dev.ipAddress) : '';
          const devId = dev.deviceId ? this.escapeAttr(dev.deviceId) : '';

          return `
            <div class="mobile-admin-card">
              <div class="mobile-card-row">
                <div>
                  <span class="mono-code" style="color: var(--accent); font-weight: 700; font-size: 0.92rem;">${order.orderCode}</span>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">${new Date(order.createdAt).toLocaleDateString()}${devIp ? ` • <span class="mono-code">${devIp}</span>` : ''}${devId ? ` • <span class="mono-code">${devId}</span>` : ''}</div>
                </div>
                <select class="field-input" style="font-size: 0.78rem; padding: 5px 8px; width: auto; max-width: 165px;" data-action="update-status" data-code="${order.orderCode}">
                  <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                  <option value="Printing" ${order.status === 'Printing' ? 'selected' : ''}>Printing at Lab</option>
                  <option value="Ready for Collection" ${order.status === 'Ready for Collection' ? 'selected' : ''}>Ready for Collection</option>
                  <option value="Collected & Paid" ${order.status === 'Collected & Paid' ? 'selected' : ''}>Collected & Paid</option>
                </select>
              </div>
              <div style="border-top: 1px solid var(--border); padding-top: 8px;">
                <div style="font-weight: 600; color: var(--text); font-size: 0.9rem;">${order.studentName || '-'}</div>
                <div style="font-size: 0.78rem; color: var(--text-secondary);">Adm: ${order.admissionNo || '-'} • ${order.gradeClass || '-'}</div>
                <div style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 2px;">
                  Parent: ${order.parentName || '-'} — <a href="https://wa.me/${cleanPhone}" target="_blank" rel="noopener noreferrer" style="color: var(--success); font-weight: 500; text-decoration: none;">${order.parentPhone || '-'}</a>
                </div>
              </div>
              <div class="ordered-photos-strip">${thumbsHtml}</div>
              <div class="mobile-card-row" style="border-top: 1px solid var(--border); padding-top: 8px;">
                <span style="font-weight: 700; font-size: 0.95rem; color: var(--text);">Rs. ${(order.totalAmount || 0).toLocaleString()}</span>
                <button class="btn btn-ghost btn-sm" data-action="view-order-details" data-code="${order.orderCode}">Inspect Order</button>
              </div>
            </div>
          `;
        }).join('');
      }

      document.querySelectorAll('#tab-roster [data-action="update-status"]').forEach(select => {
        select.addEventListener('change', async (e) => {
          await this.store.updateOrderStatus(select.getAttribute('data-code'), e.target.value);
          this.orders = await this.store.getOrders();
          this.renderStats();
          this.renderRoster();
        });
      });

      document.querySelectorAll('#tab-roster [data-action="zoom-image"]').forEach(thumb => {
        thumb.addEventListener('click', (e) => {
          e.stopPropagation();
          this.openImageLightbox(thumb.getAttribute('data-img'));
        });
      });

      document.querySelectorAll('#tab-roster [data-action="view-order-details"]').forEach(btn => {
        btn.addEventListener('click', () => this.openOrderDetailModal(btn.getAttribute('data-code')));
      });
    }

    openImageLightbox(imgUrl) {
      if (!imgUrl) return;
      document.getElementById('image-zoom-target').src = imgUrl;
      document.getElementById('image-zoom-lightbox')?.classList.add('active');
    }

    closeImageLightbox() {
      document.getElementById('image-zoom-lightbox')?.classList.remove('active');
    }

    openOrderDetailModal(orderCode) {
      const order = this.orders.find(o => o.orderCode === orderCode);
      if (!order) return;

      document.getElementById('detail-modal-code').textContent = `Order Ref: ${order.orderCode}`;
      document.getElementById('detail-modal-status').textContent = order.status;
      document.getElementById('detail-student-name').textContent = order.studentName || '-';
      document.getElementById('detail-admission-no').textContent = order.admissionNo || '-';
      document.getElementById('detail-grade-class').textContent = order.gradeClass || '-';
      document.getElementById('detail-parent-phone').textContent = `${order.parentName || '-'} (${order.parentPhone || '-'})`;

      let notesText = order.specialNotes || 'None';
      if (order.customFields && Object.keys(order.customFields).length > 0) {
        const extra = Object.entries(order.customFields).map(([k, v]) => `${k}: ${v}`).join(' | ');
        notesText = notesText === 'None' ? extra : `${notesText} | ${extra}`;
      }
      document.getElementById('detail-special-notes').textContent = notesText;
      document.getElementById('detail-total-amount').textContent = `Rs. ${(order.totalAmount || 0).toLocaleString()}`;

      const waBtn = document.getElementById('detail-whatsapp-btn');
      if (waBtn) {
        const cleanPhone = (order.parentPhone || '').replace(/[^0-9]/g, '');
        waBtn.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hello ${order.parentName || ''}, regarding your photo order ${order.orderCode}.`)}`;
      }

      const photosList = document.getElementById('detail-photos-list');
      if (photosList) {
        photosList.innerHTML = (order.items || []).map(item => {
          if (item.isCollage && Array.isArray(item.collagePhotos)) {
            const pics = item.collagePhotos.map(cp => `
              <div style="display: flex; flex-direction: column; align-items: center; width: 72px; gap: 3px;">
                <img src="${cp.photoThumb}" style="width: 72px; height: 56px; object-fit: cover; border-radius: 4px; cursor: pointer; border: 1px solid var(--border-strong);" data-action="zoom-image" data-img="${cp.photoThumb}" />
                <span class="mono-code" style="font-size: 0.65rem; color: var(--text-secondary);">${cp.photoCode}</span>
              </div>
            `).join('');

            return `
              <div style="background: var(--accent-soft); border: 1px solid rgba(178,40,61,0.4); border-radius: var(--radius-sm); padding: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <div>
                    <strong style="color: var(--text); font-size: 0.92rem;">CUSTOM COLLAGE (${item.collagePhotos.length} photos)</strong>
                    <div style="font-size: 0.8rem; color: var(--text-secondary);">Size: <strong>${item.sizeName}</strong></div>
                  </div>
                  <div style="font-weight: 700; font-size: 0.95rem;">Rs. ${(item.price * item.qty).toLocaleString()}</div>
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">${pics}</div>
                ${item.editorNote ? `<div style="margin-top: 8px; font-size: 0.78rem; color: var(--text-secondary);"><strong>Editor Note:</strong> ${item.editorNote}</div>` : ''}
              </div>
            `;
          }

          const imgUrl = this.resolveItemImage(item);
          return `
            <div style="display: flex; gap: 12px; background: var(--bg-subtle); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px; align-items: center;">
              <img src="${imgUrl}" style="width: 72px; height: 72px; object-fit: cover; border-radius: 4px; cursor: pointer;" data-action="zoom-image" data-img="${imgUrl}" />
              <div style="flex-grow: 1; min-width: 0;">
                <div class="mono-code" style="color: var(--accent); font-weight: 700; font-size: 0.88rem;">${item.photoCode}</div>
                <div style="font-weight: 600; color: var(--text); font-size: 0.86rem;">${item.photoTitle || 'Concert Photo'}</div>
                <div style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 2px;">
                  <span>${item.sizeName}</span> • <span style="white-space: nowrap;">Qty: <strong>${item.qty}</strong></span>
                </div>
              </div>
              <div style="font-size: 0.92rem; font-weight: 700; color: var(--text); white-space: nowrap;">Rs. ${(item.price * item.qty).toLocaleString()}</div>
            </div>
          `;
        }).join('');

        photosList.querySelectorAll('[data-action="zoom-image"]').forEach(img => {
          img.addEventListener('click', () => this.openImageLightbox(img.getAttribute('data-img')));
        });
      }

      this.renderOrderDeviceAudit(order);

      document.getElementById('order-detail-modal')?.classList.add('active');
    }

    renderOrderDeviceAudit(order) {
      this.activeAuditOrder = order;
      const gridEl = document.getElementById('detail-device-audit-grid');
      const repeatBadge = document.getElementById('detail-audit-repeat-badge');
      const copyBtn = document.getElementById('detail-copy-audit-btn');
      if (copyBtn) copyBtn.textContent = 'Copy Debug Info';
      if (!gridEl) return;

      const d = order.deviceInfo;
      if (!d || typeof d !== 'object') {
        if (repeatBadge) repeatBadge.style.display = 'none';
        gridEl.innerHTML = `<div style="color: var(--text-muted);">No device telemetry recorded for this order (placed before diagnostics update).</div>`;
        return;
      }

      const ipMatches = d.ipAddress && !d.ipAddress.startsWith('Unavailable') && !d.ipAddress.startsWith('Offline')
        ? this.orders.filter(o => o.deviceInfo?.ipAddress === d.ipAddress).length
        : 0;
      const devMatches = d.deviceId
        ? this.orders.filter(o => o.deviceInfo?.deviceId === d.deviceId).length
        : 0;

      if (repeatBadge) {
        if (ipMatches > 1 || devMatches > 1) {
          const flags = [];
          if (devMatches > 1) flags.push(`${devMatches} orders from this Device ID`);
          if (ipMatches > 1) flags.push(`${ipMatches} orders from this IP`);
          repeatBadge.textContent = flags.join(' • ');
          repeatBadge.style.display = 'inline-block';
        } else {
          repeatBadge.style.display = 'none';
        }
      }

      const ipDisplay = d.ipAddress
        ? `${this.escapeAttr(d.ipAddress)}${d.remotePort ? `:${this.escapeAttr(d.remotePort)}` : ''} (${this.escapeAttr(d.ipSource || 'Unknown')})`
        : 'Unavailable';

      gridEl.innerHTML = `
        <div class="form-row-2col" style="gap: 6px 12px; margin-bottom: 8px;">
          <div><strong>IP Address:</strong> <span class="mono-code" style="color: var(--text);">${ipDisplay}</span></div>
          <div><strong>Device ID:</strong> <span class="mono-code" style="color: var(--text);">${this.escapeAttr(d.deviceId || 'N/A')}</span></div>
          <div><strong>Device / Browser:</strong> <span style="color: var(--text);">${this.escapeAttr(d.deviceSummary || '-')}</span></div>
          <div><strong>OS Platform:</strong> <span>${this.escapeAttr(d.platform || '-')}</span></div>
          <div><strong>Screen / Viewport:</strong> <span>${this.escapeAttr(d.screen || '-')} • VP ${this.escapeAttr(d.viewport || '-')}</span></div>
          <div><strong>Language:</strong> <span>${this.escapeAttr(d.language || '-')}</span></div>
          <div><strong>Timezone:</strong> <span>${this.escapeAttr(d.timezone || '-')}</span></div>
          <div><strong>Hardware / Net:</strong> <span>${this.escapeAttr(d.hardware || '-')} • ${this.escapeAttr(d.network || '-')}</span></div>
          <div><strong>Captured At:</strong> <span>${this.escapeAttr(d.capturedAt ? new Date(d.capturedAt).toLocaleString() : '-')}</span></div>
          <div><strong>Referrer:</strong> <span>${this.escapeAttr(d.referrer || 'Direct')}</span></div>
        </div>
        <div style="font-size: 0.72rem; margin-bottom: 4px; word-break: break-all;">
          <strong>Page URL:</strong> <span class="mono-code">${this.escapeAttr(d.originUrl || '-')}</span>
        </div>
        <div style="font-size: 0.71rem; color: var(--text-muted); background: var(--bg); border: 1px solid var(--border); border-radius: 4px; padding: 6px 8px; word-break: break-word; font-family: monospace;">
          <strong>UA:</strong> ${this.escapeAttr(d.userAgent || '-')}
        </div>
      `;
    }

    closeOrderDetailModal() {
      document.getElementById('order-detail-modal')?.classList.remove('active');
    }

    exportOrdersToCSV() {
      if (this.orders.length === 0) {
        alert('No orders available to export.');
        return;
      }

      const headers = ['Order Code', 'Student Name', 'Admission No', 'Grade/Class', 'Parent Name', 'Parent Phone', 'Ordered Items', 'Total (LKR)', 'Status', 'Notes & Custom Fields', 'IP Address', 'Device ID', 'Device Summary', 'User Agent', 'Order Date'];
      const rows = this.orders.map(o => {
        const itemsStr = (o.items || [])
          .map(i => i.isCollage ? `COLLAGE [${i.sizeName}]: ${i.photoTitle} x${i.qty}` : `${i.photoCode} [${i.sizeName}] x${i.qty}`)
          .join('; ');
        const extra = o.customFields ? Object.entries(o.customFields).map(([k, v]) => `${k}: ${v}`).join('; ') : '';
        const notes = [o.specialNotes, extra].filter(Boolean).join(' | ');
        const dev = o.deviceInfo || {};

        return [
          `"${o.orderCode}"`,
          `"${(o.studentName || '').replace(/"/g, '""')}"`,
          `"${o.admissionNo || ''}"`,
          `"${o.gradeClass || ''}"`,
          `"${(o.parentName || '').replace(/"/g, '""')}"`,
          `"${o.parentPhone || ''}"`,
          `"${itemsStr.replace(/"/g, '""')}"`,
          o.totalAmount || 0,
          `"${o.status || 'Pending'}"`,
          `"${notes.replace(/"/g, '""')}"`,
          `"${(dev.ipAddress || '').replace(/"/g, '""')}"`,
          `"${(dev.deviceId || '').replace(/"/g, '""')}"`,
          `"${(dev.deviceSummary || '').replace(/"/g, '""')}"`,
          `"${(dev.userAgent || '').replace(/"/g, '""')}"`,
          `"${new Date(o.createdAt).toLocaleString()}"`
        ].join(',');
      });

      const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RRM_Orders_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    // ==========================================
    // TAB 2: Student-Grouped Photo Upload & Manager
    // ==========================================
    populatePerformanceDropdowns() {
      const opts = this.performances.map(p => `<option value="${this.escapeAttr(p.id)}">${this.escapeAttr(p.title)}</option>`).join('');
      const uploadSel = document.getElementById('upload-perf-select');
      if (uploadSel) uploadSel.innerHTML = opts;
      const editPhotoSel = document.getElementById('edit-photo-perf');
      if (editPhotoSel) editPhotoSel.innerHTML = opts;
      const manageFilter = document.getElementById('manage-photos-perf-filter');
      if (manageFilter) {
        const prev = manageFilter.value;
        manageFilter.innerHTML = `<option value="ALL">All Performances</option>` + opts;
        if (prev) manageFilter.value = prev;
      }
    }

    async handleFilesSelection(files) {
      if (!files || files.length === 0) return;

      const perfId = document.getElementById('upload-perf-select')?.value;
      const uploadMode = document.getElementById('upload-mode-select')?.value || 'single_student';
      const studentLabel = document.getElementById('upload-student-label')?.value.trim() || `Student ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      const prefix = document.getElementById('upload-code-prefix')?.value.trim() || 'RRM-';

      const stagingSec = document.getElementById('upload-staging-section');
      const previewsGrid = document.getElementById('upload-previews-grid');
      const stagingCount = document.getElementById('staging-count');

      if (stagingSec) stagingSec.style.display = 'block';
      if (previewsGrid) previewsGrid.innerHTML = `<p style="color: var(--text-secondary);">Watermarking ${files.length} photos...</p>`;

      this.stagedUploads = [];
      const sharedStudentId = `stu-${Date.now()}`;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const photoIndex = String(i + 1).padStart(3, '0');
        const photoCode = `${prefix}${photoIndex}`;
        const title = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        const sid = uploadMode === 'single_student' ? sharedStudentId : `stu-${Date.now()}-${i}`;

        try {
          const processed = await this.WatermarkEngine.processAndWatermark(file, photoCode, { maxDimension: 1200, quality: 0.82 });
          this.stagedUploads.push({
            studentId: sid,
            studentLabel: uploadMode === 'single_student' ? studentLabel : title,
            code: photoCode,
            title: title || `Photo ${photoCode}`,
            performanceId: perfId,
            watermarkedUrl: processed.dataUrl,
            originalSizeKb: Math.round(file.size / 1024),
            optimizedSizeKb: Math.round(processed.sizeBytes / 1024)
          });
        } catch (err) {
          console.error('Watermark failed:', file.name, err);
        }
      }

      if (stagingCount) stagingCount.textContent = this.stagedUploads.length;
      if (previewsGrid) {
        previewsGrid.innerHTML = this.stagedUploads.map(item => `
          <div class="staged-card">
            <img src="${item.watermarkedUrl}" class="staged-thumb" alt="${item.code}" />
            <div class="staged-info">
              <strong class="mono-code" style="color: var(--accent);">${item.code}</strong>
              <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text);">${item.title}</span>
              <span style="color: var(--text-muted); font-size: 0.7rem;">Group: ${item.studentId}</span>
            </div>
          </div>
        `).join('');
      }
    }

    async commitStagedPhotos() {
      if (this.stagedUploads.length === 0) return;

      const commitBtn = document.getElementById('commit-upload-btn');
      if (commitBtn) { commitBtn.disabled = true; commitBtn.textContent = 'Saving...'; }

      try {
        for (const item of this.stagedUploads) {
          await this.store.savePhoto({
            studentId: item.studentId,
            studentLabel: item.studentLabel,
            code: item.code,
            title: item.title,
            performanceId: item.performanceId,
            watermarkedUrl: item.watermarkedUrl
          });
        }

        alert(`Saved ${this.stagedUploads.length} watermarked photos to catalog!`);
        this.stagedUploads = [];
        document.getElementById('upload-staging-section').style.display = 'none';
        await this.loadDashboardData();
      } catch (err) {
        alert('Error saving photos: ' + err.message);
      } finally {
        if (commitBtn) { commitBtn.disabled = false; commitBtn.textContent = 'Save All to Catalog'; }
      }
    }

    renderManagePhotosGrid() {
      const grid = document.getElementById('manage-photos-grid');
      if (!grid) return;

      const filterPerfId = document.getElementById('manage-photos-perf-filter')?.value || 'ALL';
      const list = filterPerfId === 'ALL' ? this.photos : this.photos.filter(p => p.performanceId === filterPerfId);

      if (list.length === 0) {
        grid.innerHTML = `<p style="color: var(--text-muted); font-size: 0.85rem;">No photos in this performance.</p>`;
        return;
      }

      grid.innerHTML = list.map(photo => {
        const perf = this.performances.find(p => p.id === photo.performanceId);
        return `
          <div class="staged-card">
            <img src="${photo.watermarkedUrl}" class="staged-thumb" style="cursor: pointer;" data-action="zoom-catalog-photo" data-img="${photo.watermarkedUrl}" alt="${photo.code}" />
            <div class="staged-info">
              <strong class="mono-code" style="color: var(--accent);">${photo.code}</strong>
              <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text); font-weight: 500;">${photo.title}</span>
              <span style="font-size: 0.68rem; color: var(--text-muted);">${perf ? perf.title : 'Unassigned'} • ${photo.studentId || photo.id}</span>
              <div style="display: flex; gap: 6px; margin-top: 6px;">
                <button class="btn btn-ghost btn-sm" style="flex: 1; padding: 4px 6px;" data-action="edit-photo" data-id="${photo.id}">Edit</button>
                <button class="btn btn-ghost btn-sm" style="color: var(--danger); padding: 4px 8px;" data-action="delete-photo" data-id="${photo.id}">✕</button>
              </div>
            </div>
          </div>
        `;
      }).join('');

      grid.querySelectorAll('[data-action="zoom-catalog-photo"]').forEach(img => {
        img.addEventListener('click', () => this.openImageLightbox(img.getAttribute('data-img')));
      });
      grid.querySelectorAll('[data-action="edit-photo"]').forEach(btn => {
        btn.addEventListener('click', () => this.openEditPhotoModal(btn.getAttribute('data-id')));
      });
      grid.querySelectorAll('[data-action="delete-photo"]').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Remove this photo from the catalog?')) {
            await this.store.deletePhoto(btn.getAttribute('data-id'));
            await this.loadDashboardData();
          }
        });
      });
    }

    openEditPhotoModal(photoId) {
      const photo = this.photos.find(p => p.id === photoId);
      if (!photo) return;
      document.getElementById('edit-photo-id').value = photo.id;
      document.getElementById('edit-photo-code').value = photo.code || '';
      document.getElementById('edit-photo-title').value = photo.title || '';
      document.getElementById('edit-photo-perf').value = photo.performanceId || '';
      document.getElementById('edit-photo-student-id').value = photo.studentId || photo.id;
      document.getElementById('edit-photo-modal')?.classList.add('active');
    }

    // ==========================================
    // TAB 3: Performances CRUD
    // ==========================================
    renderPerformancesTable() {
      const tbody = document.getElementById('performances-table-body');
      const mobileContainer = document.getElementById('performances-mobile-cards');

      if (tbody) {
        tbody.innerHTML = this.performances.map(perf => {
          const perfPhotos = this.photos.filter(p => p.performanceId === perf.id);
          const studentCount = new Set(perfPhotos.map(p => p.studentId || p.id)).size;
          return `
            <tr>
              <td style="width: 70px;"><img src="${perf.coverUrl}" style="width: 60px; height: 42px; object-fit: cover; border-radius: 4px;" /></td>
              <td>
                <strong style="color: var(--text);">${perf.title}</strong>
                ${perf.titleSi ? `<div style="font-size: 0.76rem; color: var(--text-secondary);">${perf.titleSi}</div>` : ''}
              </td>
              <td><span class="badge">${perf.category || 'Concert'}</span></td>
              <td><strong style="color: var(--accent);">${studentCount} students</strong> (${perfPhotos.length} photos)</td>
              <td style="max-width: 220px; font-size: 0.78rem; color: var(--text-secondary);">${perf.description || '-'}</td>
              <td>
                <div style="display: flex; gap: 6px;">
                  <button class="btn btn-ghost btn-sm" data-action="edit-perf" data-id="${perf.id}">Edit</button>
                  <button class="btn btn-ghost btn-sm" style="color: var(--danger);" data-action="delete-perf" data-id="${perf.id}">Delete</button>
                </div>
              </td>
            </tr>
          `;
        }).join('');
      }

      if (mobileContainer) {
        mobileContainer.innerHTML = this.performances.map(perf => {
          const perfPhotos = this.photos.filter(p => p.performanceId === perf.id);
          const studentCount = new Set(perfPhotos.map(p => p.studentId || p.id)).size;
          return `
            <div class="mobile-admin-card">
              <div style="display: flex; gap: 10px; align-items: center;">
                <img src="${perf.coverUrl}" style="width: 64px; height: 48px; object-fit: cover; border-radius: 4px; flex-shrink: 0;" />
                <div style="flex: 1; min-width: 0;">
                  <div style="font-weight: 600; color: var(--text); font-size: 0.9rem;">${perf.title}</div>
                  ${perf.titleSi ? `<div style="font-size: 0.76rem; color: var(--text-secondary);">${perf.titleSi}</div>` : ''}
                  <div style="font-size: 0.76rem; color: var(--accent); font-weight: 600; margin-top: 2px;">${studentCount} students • ${perfPhotos.length} photos</div>
                </div>
              </div>
              <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border); padding-top: 8px;">
                <button class="btn btn-ghost btn-sm" data-action="edit-perf" data-id="${perf.id}">Edit</button>
                <button class="btn btn-ghost btn-sm" style="color: var(--danger);" data-action="delete-perf" data-id="${perf.id}">Delete</button>
              </div>
            </div>
          `;
        }).join('');
      }

      document.querySelectorAll('#tab-performances [data-action="edit-perf"]').forEach(btn => {
        btn.addEventListener('click', () => this.openPerformanceModal(btn.getAttribute('data-id')));
      });
      document.querySelectorAll('#tab-performances [data-action="delete-perf"]').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Delete this performance category?')) {
            await this.store.deletePerformance(btn.getAttribute('data-id'));
            await this.loadDashboardData();
          }
        });
      });
    }

    openPerformanceModal(perfId = null) {
      const perf = perfId ? this.performances.find(p => p.id === perfId) : null;
      document.getElementById('perf-modal-heading').textContent = perf ? 'Edit Performance' : 'Add Performance';
      document.getElementById('perf-input-id').value = perf ? perf.id : '';
      document.getElementById('perf-input-title').value = perf ? perf.title : '';
      document.getElementById('perf-input-title-si').value = perf ? (perf.titleSi || '') : '';
      document.getElementById('perf-input-category').value = perf ? (perf.category || '') : '';
      document.getElementById('perf-input-desc').value = perf ? (perf.description || '') : '';
      document.getElementById('perf-input-cover').value = '';
      document.getElementById('perf-modal')?.classList.add('active');
    }

    // ==========================================
    // TAB 4A: Single Print Sizes (with Default Selector)
    // ==========================================
    renderPricingTable() {
      const tbody = document.getElementById('pricing-table-body');
      const mobileContainer = document.getElementById('pricing-mobile-cards');

      if (tbody) {
        tbody.innerHTML = this.printSizes.map((size, index) => `
          <tr>
            <td style="width: 70px; text-align: center;">
              <input type="radio" name="defaultSingleSize" ${size.isDefault ? 'checked' : ''} data-default-single="${index}" title="Use as default price approximation" />
            </td>
            <td><input type="text" class="field-input" value="${this.escapeAttr(size.name)}" data-idx="${index}" data-field="name" /></td>
            <td><input type="text" class="field-input" value="${this.escapeAttr(size.dims)}" data-idx="${index}" data-field="dims" /></td>
            <td style="width: 140px;"><input type="number" class="field-input" value="${this.escapeAttr(size.price)}" data-idx="${index}" data-field="price" /></td>
            <td style="width: 70px;"><button class="btn btn-ghost btn-sm" style="color: var(--danger);" data-action="delete-size-row" data-idx="${index}">✕</button></td>
          </tr>
        `).join('');
      }

      if (mobileContainer) {
        mobileContainer.innerHTML = this.printSizes.map((size, index) => `
          <div class="mobile-admin-card">
            <div class="mobile-card-row">
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 600; cursor: pointer;">
                <input type="radio" name="defaultSingleSizeMobile" ${size.isDefault ? 'checked' : ''} data-default-single="${index}" />
                <span>Default Price</span>
              </label>
              <button class="btn btn-ghost btn-sm" style="color: var(--danger);" data-action="delete-size-row" data-idx="${index}">Remove</button>
            </div>
            <div class="form-field-group" style="margin-bottom: 0.4rem;">
              <label class="field-label">Print Size Name</label>
              <input type="text" class="field-input" value="${this.escapeAttr(size.name)}" data-idx="${index}" data-field="name" />
            </div>
            <div class="form-field-group" style="margin-bottom: 0.4rem;">
              <label class="field-label">Details</label>
              <input type="text" class="field-input" value="${this.escapeAttr(size.dims)}" data-idx="${index}" data-field="dims" />
            </div>
            <div class="form-field-group" style="margin-bottom: 0;">
              <label class="field-label">Price in LKR (Rs.)</label>
              <input type="number" class="field-input" value="${this.escapeAttr(size.price)}" data-idx="${index}" data-field="price" />
            </div>
          </div>
        `).join('');
      }

      document.querySelectorAll('[data-default-single]').forEach(radio => {
        radio.addEventListener('change', () => {
          const idx = parseInt(radio.getAttribute('data-default-single'), 10);
          this.printSizes.forEach((s, i) => { s.isDefault = (i === idx); });
          this.renderPricingTable();
        });
      });

      document.querySelectorAll('#pricing-table-body input[type="text"], #pricing-table-body input[type="number"], #pricing-mobile-cards input[type="text"], #pricing-mobile-cards input[type="number"]').forEach(input => {
        input.addEventListener('input', (e) => {
          const idx = parseInt(input.getAttribute('data-idx'), 10);
          const field = input.getAttribute('data-field');
          this.printSizes[idx][field] = field === 'price' ? parseInt(e.target.value || '0', 10) : e.target.value;
        });
      });

      document.querySelectorAll('[data-action="delete-size-row"]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.printSizes.splice(parseInt(btn.getAttribute('data-idx'), 10), 1);
          this.renderPricingTable();
        });
      });
    }

    // ==========================================
    // TAB 4B: Collage Packages (with Default Selector)
    // ==========================================
    renderCollagePricingTable() {
      const tbody = document.getElementById('collage-pricing-table-body');
      const mobileContainer = document.getElementById('collage-pricing-mobile-cards');

      if (tbody) {
        tbody.innerHTML = this.collageSizes.map((col, index) => `
          <tr>
            <td style="width: 70px; text-align: center;">
              <input type="radio" name="defaultCollageSize" ${col.isDefault ? 'checked' : ''} data-default-collage="${index}" title="Use as default collage price" />
            </td>
            <td><input type="text" class="field-input" value="${this.escapeAttr(col.name)}" data-cidx="${index}" data-cfield="name" /></td>
            <td style="width: 85px;"><input type="number" class="field-input" value="${this.escapeAttr(col.minPhotos || 2)}" data-cidx="${index}" data-cfield="minPhotos" /></td>
            <td style="width: 85px;"><input type="number" class="field-input" value="${this.escapeAttr(col.maxPhotos || 10)}" data-cidx="${index}" data-cfield="maxPhotos" /></td>
            <td><input type="text" class="field-input" value="${this.escapeAttr(col.dims)}" data-cidx="${index}" data-cfield="dims" /></td>
            <td style="width: 115px;"><input type="number" class="field-input" value="${this.escapeAttr(col.price)}" data-cidx="${index}" data-cfield="price" /></td>
            <td style="width: 65px;"><button class="btn btn-ghost btn-sm" style="color: var(--danger);" data-action="delete-collage-row" data-cidx="${index}">✕</button></td>
          </tr>
        `).join('');
      }

      if (mobileContainer) {
        mobileContainer.innerHTML = this.collageSizes.map((col, index) => `
          <div class="mobile-admin-card">
            <div class="mobile-card-row">
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 600; cursor: pointer;">
                <input type="radio" name="defaultCollageSizeMobile" ${col.isDefault ? 'checked' : ''} data-default-collage="${index}" />
                <span>Default Collage</span>
              </label>
              <button class="btn btn-ghost btn-sm" style="color: var(--danger);" data-action="delete-collage-row" data-cidx="${index}">Remove</button>
            </div>
            <div class="form-field-group" style="margin-bottom: 0.4rem;">
              <label class="field-label">Collage Package Name</label>
              <input type="text" class="field-input" value="${this.escapeAttr(col.name)}" data-cidx="${index}" data-cfield="name" />
            </div>
            <div class="form-row-2col" style="gap: 8px; margin-bottom: 0.4rem;">
              <div class="form-field-group" style="margin-bottom: 0;">
                <label class="field-label">Min Photos</label>
                <input type="number" class="field-input" value="${this.escapeAttr(col.minPhotos || 2)}" data-cidx="${index}" data-cfield="minPhotos" />
              </div>
              <div class="form-field-group" style="margin-bottom: 0;">
                <label class="field-label">Max Photos</label>
                <input type="number" class="field-input" value="${this.escapeAttr(col.maxPhotos || 10)}" data-cidx="${index}" data-cfield="maxPhotos" />
              </div>
            </div>
            <div class="form-field-group" style="margin-bottom: 0.4rem;">
              <label class="field-label">Details</label>
              <input type="text" class="field-input" value="${this.escapeAttr(col.dims)}" data-cidx="${index}" data-cfield="dims" />
            </div>
            <div class="form-field-group" style="margin-bottom: 0;">
              <label class="field-label">Price in LKR (Rs.)</label>
              <input type="number" class="field-input" value="${this.escapeAttr(col.price)}" data-cidx="${index}" data-cfield="price" />
            </div>
          </div>
        `).join('');
      }

      document.querySelectorAll('[data-default-collage]').forEach(radio => {
        radio.addEventListener('change', () => {
          const idx = parseInt(radio.getAttribute('data-default-collage'), 10);
          this.collageSizes.forEach((c, i) => { c.isDefault = (i === idx); });
          this.renderCollagePricingTable();
        });
      });

      document.querySelectorAll('#collage-pricing-table-body input[type="text"], #collage-pricing-table-body input[type="number"], #collage-pricing-mobile-cards input[type="text"], #collage-pricing-mobile-cards input[type="number"]').forEach(input => {
        input.addEventListener('input', (e) => {
          const idx = parseInt(input.getAttribute('data-cidx'), 10);
          const field = input.getAttribute('data-cfield');
          if (field === 'price' || field === 'minPhotos' || field === 'maxPhotos') {
            this.collageSizes[idx][field] = parseInt(e.target.value || '0', 10);
          } else {
            this.collageSizes[idx][field] = e.target.value;
          }
        });
      });

      document.querySelectorAll('[data-action="delete-collage-row"]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.collageSizes.splice(parseInt(btn.getAttribute('data-cidx'), 10), 1);
          this.renderCollagePricingTable();
        });
      });
    }

    // ==========================================
    // TAB 5: Order Form Fields & Completion Message Settings
    // ==========================================
    renderStoreSettings() {
      const s = this.storeSettings || {};
      const waInput = document.getElementById('setting-whatsapp-number');
      const tEn = document.getElementById('setting-comp-title-en');
      const tSi = document.getElementById('setting-comp-title-si');
      const mEn = document.getElementById('setting-comp-msg-en');
      const mSi = document.getElementById('setting-comp-msg-si');

      if (waInput) waInput.value = s.whatsappNumber || '94770000000';
      if (tEn) tEn.value = s.completionTitleEn || 'Order Confirmed';
      if (tSi) tSi.value = s.completionTitleSi || 'ඇණවුම සාර්ථකයි';
      if (mEn) mEn.value = s.completionMessageEn || '';
      if (mSi) mSi.value = s.completionMessageSi || '';

      this.renderCheckoutFieldsConfig();
    }

    renderCheckoutFieldsConfig() {
      const container = document.getElementById('checkout-fields-list');
      if (!container) return;

      const fields = this.storeSettings.checkoutFields || [];
      container.innerHTML = fields.map((f, idx) => `
        <div class="mobile-admin-card" style="background: var(--bg-subtle);">
          <div class="mobile-card-row" style="flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 600; cursor: pointer;">
                <input type="checkbox" ${f.enabled !== false ? 'checked' : ''} data-fidx="${idx}" data-ffield="enabled" />
                <span>Show Field</span>
              </label>
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; cursor: pointer;">
                <input type="checkbox" ${f.required ? 'checked' : ''} data-fidx="${idx}" data-ffield="required" />
                <span>Required</span>
              </label>
            </div>
            ${!f.isSystem ? `<button class="btn btn-ghost btn-sm" style="color: var(--danger);" data-action="delete-checkout-field" data-fidx="${idx}">Remove</button>` : `<span class="badge">Default Field</span>`}
          </div>

          <div class="form-row-2col" style="gap: 8px;">
            <div class="form-field-group" style="margin-bottom: 0;">
              <label class="field-label">Label (English)</label>
              <input type="text" class="field-input" value="${this.escapeAttr(f.labelEn)}" data-fidx="${idx}" data-ffield="labelEn" />
            </div>
            <div class="form-field-group" style="margin-bottom: 0;">
              <label class="field-label">Label (Sinhala)</label>
              <input type="text" class="field-input" value="${this.escapeAttr(f.labelSi)}" data-fidx="${idx}" data-ffield="labelSi" />
            </div>
          </div>
        </div>
      `).join('');

      container.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('change', () => {
          const idx = parseInt(inp.getAttribute('data-fidx'), 10);
          const field = inp.getAttribute('data-ffield');
          if (inp.type === 'checkbox') {
            this.storeSettings.checkoutFields[idx][field] = inp.checked;
          } else {
            this.storeSettings.checkoutFields[idx][field] = inp.value;
          }
        });
      });

      container.querySelectorAll('[data-action="delete-checkout-field"]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.storeSettings.checkoutFields.splice(parseInt(btn.getAttribute('data-fidx'), 10), 1);
          this.renderCheckoutFieldsConfig();
        });
      });
    }

    // ==========================================
    // Global Event Listeners
    // ==========================================
    bindGlobalEvents() {
      const loginForm = document.getElementById('admin-login-form');
      if (loginForm) {
        loginForm.onsubmit = async (e) => {
          e.preventDefault();
          const res = await this.store.loginAdmin(
            document.getElementById('login-email')?.value.trim(),
            document.getElementById('login-password')?.value.trim()
          );
          if (res.success) {
            this.user = res.user;
            this.checkAuth();
          } else {
            alert(res.error || 'Authentication failed.');
          }
        };
      }

      document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
        this.store.logoutAdmin();
        this.user = null;
        this.checkAuth();
      });

      document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
          document.querySelectorAll('.admin-tab-pane').forEach(p => p.style.display = 'none');
          btn.classList.add('active');
          const target = document.getElementById(btn.getAttribute('data-tab'));
          if (target) target.style.display = 'block';
        });
      });

      document.getElementById('roster-search-input')?.addEventListener('input', () => this.renderRoster());
      document.getElementById('roster-status-filter')?.addEventListener('change', () => this.renderRoster());
      document.getElementById('export-csv-btn')?.addEventListener('click', () => this.exportOrdersToCSV());

      // Upload mode UI toggle
      document.getElementById('upload-mode-select')?.addEventListener('change', (e) => {
        const grp = document.getElementById('upload-student-label-group');
        if (grp) grp.style.display = e.target.value === 'single_student' ? 'block' : 'none';
      });

      // Upload dropzone
      const dropzone = document.getElementById('upload-dropzone');
      const fileInput = document.getElementById('upload-file-input');
      dropzone?.addEventListener('click', () => fileInput?.click());
      fileInput?.addEventListener('change', (e) => this.handleFilesSelection(e.target.files));
      dropzone?.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
      dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone?.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        this.handleFilesSelection(e.dataTransfer.files);
      });

      document.getElementById('commit-upload-btn')?.addEventListener('click', () => this.commitStagedPhotos());
      document.getElementById('manage-photos-perf-filter')?.addEventListener('change', () => this.renderManagePhotosGrid());

      document.getElementById('edit-photo-close')?.addEventListener('click', () => {
        document.getElementById('edit-photo-modal')?.classList.remove('active');
      });
      document.getElementById('edit-photo-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.store.savePhoto({
          id: document.getElementById('edit-photo-id').value,
          code: document.getElementById('edit-photo-code').value.trim(),
          title: document.getElementById('edit-photo-title').value.trim(),
          performanceId: document.getElementById('edit-photo-perf').value,
          studentId: document.getElementById('edit-photo-student-id').value.trim()
        });
        document.getElementById('edit-photo-modal')?.classList.remove('active');
        await this.loadDashboardData();
      });

      document.getElementById('image-zoom-close')?.addEventListener('click', () => this.closeImageLightbox());
      document.getElementById('image-zoom-lightbox')?.addEventListener('click', (e) => {
        if (e.target.id === 'image-zoom-lightbox') this.closeImageLightbox();
      });
      document.getElementById('order-detail-close')?.addEventListener('click', () => this.closeOrderDetailModal());
      document.getElementById('order-detail-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'order-detail-modal') this.closeOrderDetailModal();
      });
      document.getElementById('detail-copy-audit-btn')?.addEventListener('click', async () => {
        const o = this.activeAuditOrder;
        if (!o) return;
        const payload = JSON.stringify({
          orderCode: o.orderCode,
          createdAt: o.createdAt,
          studentName: o.studentName,
          admissionNo: o.admissionNo,
          parentPhone: o.parentPhone,
          deviceInfo: o.deviceInfo || null
        }, null, 2);
        try {
          await navigator.clipboard.writeText(payload);
          const btn = document.getElementById('detail-copy-audit-btn');
          if (btn) btn.textContent = 'Copied!';
        } catch (err) {
          prompt('Copy order debug JSON:', payload);
        }
      });

      // Performance Modal
      document.getElementById('add-perf-btn')?.addEventListener('click', () => this.openPerformanceModal(null));
      document.getElementById('perf-modal-close')?.addEventListener('click', () => {
        document.getElementById('perf-modal')?.classList.remove('active');
      });
      document.getElementById('perf-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const existingId = document.getElementById('perf-input-id').value;
        const existingPerf = existingId ? this.performances.find(p => p.id === existingId) : null;

        const title = document.getElementById('perf-input-title').value.trim();
        const titleSi = document.getElementById('perf-input-title-si').value.trim();
        const category = document.getElementById('perf-input-category').value.trim();
        const description = document.getElementById('perf-input-desc').value.trim();
        const coverFile = document.getElementById('perf-input-cover')?.files?.[0];
        if (!title) return;

        let coverUrl = existingPerf ? existingPerf.coverUrl : '';
        if (coverFile) {
          const processed = await this.WatermarkEngine.processAndWatermark(coverFile, 'COVER', { maxDimension: 800, quality: 0.78, opacity: 0.15 });
          coverUrl = processed.dataUrl;
        } else if (!coverUrl) {
          const safeTitle = this.escapeAttr(title);
          coverUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="100%" height="100%" fill="#181216"/><text x="300" y="210" fill="#f0eee9" font-family="Georgia, serif" font-size="26" font-weight="bold" text-anchor="middle">${safeTitle}</text></svg>`);
        }

        await this.store.savePerformance({
          id: existingId || undefined,
          title,
          titleSi: titleSi || title,
          category: category || 'Concert Item',
          description,
          coverUrl,
          photoCount: existingPerf ? (existingPerf.photoCount || 0) : 0
        });

        document.getElementById('perf-modal')?.classList.remove('active');
        await this.loadDashboardData();
      });

      // Pricing Saves
      document.getElementById('add-size-row-btn')?.addEventListener('click', () => {
        this.printSizes.push({ id: 'size-' + Date.now(), name: 'Custom Size', dims: 'Print details', price: 500, isDefault: false });
        this.renderPricingTable();
      });
      document.getElementById('save-pricing-btn')?.addEventListener('click', async () => {
        await this.store.savePrintSizes(this.printSizes);
        alert('Single print prices saved!');
      });

      document.getElementById('add-collage-row-btn')?.addEventListener('click', () => {
        this.collageSizes.push({ id: 'col-' + Date.now(), name: 'Custom Collage', minPhotos: 2, maxPhotos: 6, dims: '2–6 photos • Edited by club', price: 1200, isDefault: false });
        this.renderCollagePricingTable();
      });
      document.getElementById('save-collage-pricing-btn')?.addEventListener('click', async () => {
        await this.store.saveCollageSizes(this.collageSizes);
        alert('Collage prices saved!');
      });

      // Tab 5: Order Form & Completion Message Settings
      document.getElementById('add-checkout-field-btn')?.addEventListener('click', () => {
        if (!Array.isArray(this.storeSettings.checkoutFields)) {
          this.storeSettings.checkoutFields = [];
        }
        this.storeSettings.checkoutFields.push({
          id: 'custom_' + Date.now(),
          labelEn: 'Custom Field',
          labelSi: 'අමතර තොරතුර',
          placeholderEn: '',
          placeholderSi: '',
          type: 'text',
          enabled: true,
          required: false,
          isSystem: false
        });
        this.renderCheckoutFieldsConfig();
      });

      document.getElementById('save-store-settings-btn')?.addEventListener('click', async () => {
        this.storeSettings.whatsappNumber = document.getElementById('setting-whatsapp-number')?.value.trim() || '94770000000';
        this.storeSettings.completionTitleEn = document.getElementById('setting-comp-title-en')?.value.trim() || 'Order Confirmed';
        this.storeSettings.completionTitleSi = document.getElementById('setting-comp-title-si')?.value.trim() || 'ඇණවුම සාර්ථකයි';
        this.storeSettings.completionMessageEn = document.getElementById('setting-comp-msg-en')?.value.trim() || '';
        this.storeSettings.completionMessageSi = document.getElementById('setting-comp-msg-si')?.value.trim() || '';
        await this.store.saveStoreSettings(this.storeSettings);
        alert('Order form & completion message settings saved!');
      });
    }
  }

  function startAdmin() {
    global.rrmAdmin = new AdminController();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startAdmin);
  } else {
    startAdmin();
  }
})(typeof window !== 'undefined' ? window : globalThis);
