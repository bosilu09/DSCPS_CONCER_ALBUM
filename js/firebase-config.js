/**
 * Rana Raga Miyasiya - Firebase Configuration & Hybrid Store
 * Universal file:/// and http(s) support.
 * 100% Free-Tier Compatible (Firebase Spark Plan & Vercel Free Hobby Tier).
 */

(function(global) {
  'use strict';

  const firebaseConfig = {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  };

  const CLUB_WHATSAPP_PHONE = "94770000000"; // Replace with Club WhatsApp number

  class DataStore {
    constructor() {
      this.isFirebaseReady = false;
      this.db = null;
      this.auth = null;
      this.storage = null;
      this.initStorage();
    }

    initStorage() {
      const hasConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
      if (hasConfig && window.firebase) {
        try {
          if (!window.firebase.apps.length) {
            window.firebase.initializeApp(firebaseConfig);
          }
          this.db = window.firebase.firestore();
          this.auth = window.firebase.auth();
          this.storage = window.firebase.storage();
          this.isFirebaseReady = true;
          console.log("🔥 Connected to live Firebase Firestore & Storage.");
        } catch (err) {
          console.warn("Firebase init failed, falling back to local store:", err);
          this.isFirebaseReady = false;
        }
      } else {
        this.isFirebaseReady = false;
      }

      const seedPerfs = (global.RRM && global.RRM.INITIAL_PERFORMANCES) || [];
      const seedPhotos = (global.RRM && global.RRM.INITIAL_PHOTOS) || [];
      const seedSizes = (global.RRM && global.RRM.DEFAULT_PRINT_SIZES) || [];
      const seedCollages = (global.RRM && global.RRM.DEFAULT_COLLAGE_SIZES) || [];
      const seedStoreSettings = (global.RRM && global.RRM.DEFAULT_STORE_SETTINGS) || {};

      const SEED_VER = '5';
      if (localStorage.getItem('rrm_seed_ver') !== SEED_VER) {
        localStorage.setItem('rrm_performances', JSON.stringify(seedPerfs));
        localStorage.setItem('rrm_photos', JSON.stringify(seedPhotos));
        localStorage.setItem('rrm_print_sizes', JSON.stringify(seedSizes));
        localStorage.setItem('rrm_collage_sizes', JSON.stringify(seedCollages));
        localStorage.setItem('rrm_store_settings', JSON.stringify(seedStoreSettings));
        localStorage.setItem('rrm_seed_ver', SEED_VER);
      }

      // Seed local cache if empty
      if (!localStorage.getItem('rrm_performances')) {
        localStorage.setItem('rrm_performances', JSON.stringify(seedPerfs));
      }
      if (!localStorage.getItem('rrm_photos')) {
        localStorage.setItem('rrm_photos', JSON.stringify(seedPhotos));
      }
      if (!localStorage.getItem('rrm_print_sizes')) {
        localStorage.setItem('rrm_print_sizes', JSON.stringify(seedSizes));
      }
      if (!localStorage.getItem('rrm_collage_sizes')) {
        localStorage.setItem('rrm_collage_sizes', JSON.stringify(seedCollages));
      }
      if (!localStorage.getItem('rrm_store_settings')) {
        localStorage.setItem('rrm_store_settings', JSON.stringify(seedStoreSettings));
      }
      if (!localStorage.getItem('rrm_orders')) {
        const seedPhotos = (global.RRM && global.RRM.INITIAL_PHOTOS) || [];
        const p1 = seedPhotos[0] || {};
        const p2 = seedPhotos[4] || {};
        const sampleOrders = [
          {
            orderCode: 'RRM-2026-1042',
            createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
            status: 'Pending',
            studentName: 'Kasun Janaka Perera',
            admissionNo: '18452',
            gradeClass: 'Grade 9-B',
            parentName: 'Nimal Perera',
            parentPhone: '0771234567',
            specialNotes: 'Please print in high-gloss finish if available.',
            totalAmount: 1000,
            paymentMethod: 'Cash on School Collection',
            deviceInfo: {
              ipAddress: '10.105.196.42',
              ipSource: 'LAN/Server',
              deviceId: 'DEV-4A9C12',
              deviceSummary: 'Android 14 • Chrome (Mobile)',
              platform: 'Linux armv8l',
              screen: '412x915 @2.6x',
              viewport: '412x780',
              language: 'si-LK (Site: SI)',
              timezone: 'Asia/Colombo (UTC+05:30)',
              hardware: '8 cores, 8 GB RAM, Touch: 5',
              network: '4G • 10 Mbps',
              originUrl: 'http://10.105.196.126:4173/index.html',
              referrer: 'Direct',
              userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
              capturedAt: new Date(Date.now() - 3600000 * 4).toISOString()
            },
            items: [
              {
                id: 'cart-1',
                photoId: p1.id || 'photo-ch-001',
                photoCode: p1.code || 'RRM-CH-001',
                photoTitle: p1.title || 'Lead Soprano Soloist',
                photoThumb: p1.watermarkedUrl || '',
                sizeName: '6R (6 x 8")',
                price: 400,
                qty: 1
              },
              {
                id: 'cart-2',
                photoId: p2.id || 'photo-td-011',
                photoCode: p2.code || 'RRM-TD-011',
                photoTitle: p2.title || 'Lead Ves Dancer Motion',
                photoThumb: p2.watermarkedUrl || '',
                sizeName: '8R (8 x 10")',
                price: 600,
                qty: 1
              }
            ]
          },
          {
            orderCode: 'RRM-2026-1088',
            createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
            status: 'Ready for Collection',
            studentName: 'Methmi Dilhara Silva',
            admissionNo: '19230',
            gradeClass: 'Grade 11-A',
            parentName: 'Chandani Silva',
            parentPhone: '0719876543',
            specialNotes: 'Student will collect during interval.',
            totalAmount: 1450,
            paymentMethod: 'Cash on School Collection',
            deviceInfo: {
              ipAddress: '10.105.196.88',
              ipSource: 'LAN/Server',
              deviceId: 'DEV-7E2B90',
              deviceSummary: 'iOS 17.5 • Safari (Mobile)',
              platform: 'iPhone',
              screen: '390x844 @3x',
              viewport: '390x664',
              language: 'en-GB (Site: EN)',
              timezone: 'Asia/Colombo (UTC+05:30)',
              hardware: 'Touch: 5',
              network: 'WIFI • Online',
              originUrl: 'http://10.105.196.126:4173/index.html',
              referrer: 'Direct',
              userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
              capturedAt: new Date(Date.now() - 3600000 * 24).toISOString()
            },
            items: [
              {
                id: 'cart-3',
                photoId: p2.id || 'photo-td-011',
                photoCode: p2.code || 'RRM-TD-011',
                photoTitle: p2.title || 'Lead Ves Dancer Motion',
                photoThumb: p2.watermarkedUrl || '',
                sizeName: '8 x 12" Glass Framed',
                price: 1450,
                qty: 1
              }
            ]
          }
        ];
        localStorage.setItem('rrm_orders', JSON.stringify(sampleOrders));
      } else {
        try {
          const existing = JSON.parse(localStorage.getItem('rrm_orders') || '[]');
          let changed = false;
          for (const o of existing) {
            if (!o.deviceInfo && o.orderCode === 'RRM-2026-1042') {
              o.deviceInfo = {
                ipAddress: '10.105.196.42',
                ipSource: 'LAN/Server',
                deviceId: 'DEV-4A9C12',
                deviceSummary: 'Android 14 • Chrome (Mobile)',
                platform: 'Linux armv8l',
                screen: '412x915 @2.6x',
                viewport: '412x780',
                language: 'si-LK (Site: SI)',
                timezone: 'Asia/Colombo (UTC+05:30)',
                hardware: '8 cores, 8 GB RAM, Touch: 5',
                network: '4G • 10 Mbps',
                originUrl: 'http://10.105.196.126:4173/index.html',
                referrer: 'Direct',
                userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
                capturedAt: o.createdAt
              };
              changed = true;
            } else if (!o.deviceInfo && o.orderCode === 'RRM-2026-1088') {
              o.deviceInfo = {
                ipAddress: '10.105.196.88',
                ipSource: 'LAN/Server',
                deviceId: 'DEV-7E2B90',
                deviceSummary: 'iOS 17.5 • Safari (Mobile)',
                platform: 'iPhone',
                screen: '390x844 @3x',
                viewport: '390x664',
                language: 'en-GB (Site: EN)',
                timezone: 'Asia/Colombo (UTC+05:30)',
                hardware: 'Touch: 5',
                network: 'WIFI • Online',
                originUrl: 'http://10.105.196.126:4173/index.html',
                referrer: 'Direct',
                userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
                capturedAt: o.createdAt
              };
              changed = true;
            }
          }
          if (changed) localStorage.setItem('rrm_orders', JSON.stringify(existing));
        } catch (e) {}
      }
    }

    // ==========================================
    // Performances
    // ==========================================
    async getPerformances() {
      if (this.isFirebaseReady) {
        try {
          const snap = await this.db.collection('performances').get();
          if (!snap.empty) {
            return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          }
        } catch (e) {
          console.warn("Firestore read failed, falling back to local:", e);
        }
      }
      const data = localStorage.getItem('rrm_performances');
      const seedPerfs = (global.RRM && global.RRM.INITIAL_PERFORMANCES) || [];
      return data ? JSON.parse(data) : seedPerfs;
    }

    async savePerformance(perf) {
      if (!perf.id) {
        perf.id = 'perf-' + Date.now();
      }
      if (this.isFirebaseReady) {
        try {
          await this.db.collection('performances').doc(perf.id).set(perf, { merge: true });
        } catch (e) {
          console.warn("Firestore save failed:", e);
        }
      }
      const list = await this.getPerformances();
      const idx = list.findIndex(p => p.id === perf.id);
      if (idx >= 0) {
        list[idx] = perf;
      } else {
        list.push(perf);
      }
      localStorage.setItem('rrm_performances', JSON.stringify(list));
      return perf;
    }

    async deletePerformance(perfId) {
      if (this.isFirebaseReady) {
        try {
          await this.db.collection('performances').doc(perfId).delete();
        } catch (e) {
          console.warn(e);
        }
      }
      let list = await this.getPerformances();
      list = list.filter(p => p.id !== perfId);
      localStorage.setItem('rrm_performances', JSON.stringify(list));
    }

    // ==========================================
    // Photos
    // ==========================================
    async getPhotos(performanceId = null) {
      let photos = [];
      if (this.isFirebaseReady) {
        try {
          let query = this.db.collection('photos');
          if (performanceId) {
            query = query.where('performanceId', '==', performanceId);
          }
          const snap = await query.get();
          if (!snap.empty) {
            photos = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            return photos;
          }
        } catch (e) {
          console.warn("Firestore photo query error:", e);
        }
      }
      const data = localStorage.getItem('rrm_photos');
      const seedPhotos = (global.RRM && global.RRM.INITIAL_PHOTOS) || [];
      photos = data ? JSON.parse(data) : seedPhotos;
      if (performanceId) {
        return photos.filter(p => p.performanceId === performanceId);
      }
      return photos;
    }

    async savePhoto(photo) {
      if (!photo.id) {
        photo.id = 'photo-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
      }
      const photos = await this.getPhotos();
      const idx = photos.findIndex(p => p.id === photo.id);
      const oldPerfId = idx >= 0 ? photos[idx].performanceId : null;

      if (this.isFirebaseReady) {
        try {
          await this.db.collection('photos').doc(photo.id).set(photo, { merge: true });
        } catch (e) {
          console.warn("Firestore save photo error:", e);
        }
      }
      if (idx >= 0) {
        photos[idx] = { ...photos[idx], ...photo };
      } else {
        photos.unshift(photo);
      }
      localStorage.setItem('rrm_photos', JSON.stringify(photos));

      if (oldPerfId && oldPerfId !== photo.performanceId) {
        await this.updatePerformancePhotoCount(oldPerfId);
      }
      if (photo.performanceId) {
        await this.updatePerformancePhotoCount(photo.performanceId);
      }
      return photo;
    }

    async deletePhoto(photoId) {
      const photos = await this.getPhotos();
      const target = photos.find(p => p.id === photoId);
      if (this.isFirebaseReady) {
        try {
          await this.db.collection('photos').doc(photoId).delete();
        } catch (e) {
          console.warn(e);
        }
      }
      const filtered = photos.filter(p => p.id !== photoId);
      localStorage.setItem('rrm_photos', JSON.stringify(filtered));
      if (target && target.performanceId) {
        this.updatePerformancePhotoCount(target.performanceId);
      }
    }

    async updatePerformancePhotoCount(perfId) {
      const all = await this.getPhotos();
      const perfPhotos = all.filter(p => p.performanceId === perfId);
      const studentSet = new Set(perfPhotos.map(p => p.studentId || p.id));
      const perfs = await this.getPerformances();
      const p = perfs.find(x => x.id === perfId);
      if (p) {
        p.photoCount = studentSet.size;
        await this.savePerformance(p);
      }
    }

    // ==========================================
    // Print Sizes & Pricing
    // ==========================================
    async getPrintSizes() {
      if (this.isFirebaseReady) {
        try {
          const snap = await this.db.collection('settings').doc('pricing').get();
          if (snap.exists && snap.data().sizes) {
            return snap.data().sizes;
          }
        } catch (e) {
          console.warn(e);
        }
      }
      const data = localStorage.getItem('rrm_print_sizes');
      const seedSizes = (global.RRM && global.RRM.DEFAULT_PRINT_SIZES) || [];
      return data ? JSON.parse(data) : seedSizes;
    }

    async savePrintSizes(sizes) {
      if (this.isFirebaseReady) {
        try {
          await this.db.collection('settings').doc('pricing').set({ sizes }, { merge: true });
        } catch (e) {
          console.warn(e);
        }
      }
      localStorage.setItem('rrm_print_sizes', JSON.stringify(sizes));
      return sizes;
    }

    // ==========================================
    // Collage Packages & Separate Pricing
    // ==========================================
    async getCollageSizes() {
      if (this.isFirebaseReady) {
        try {
          const snap = await this.db.collection('settings').doc('collagePricing').get();
          if (snap.exists && snap.data().sizes) {
            return snap.data().sizes;
          }
        } catch (e) {
          console.warn(e);
        }
      }
      const data = localStorage.getItem('rrm_collage_sizes');
      const seedCollages = (global.RRM && global.RRM.DEFAULT_COLLAGE_SIZES) || [];
      return data ? JSON.parse(data) : seedCollages;
    }

    async saveCollageSizes(sizes) {
      if (this.isFirebaseReady) {
        try {
          await this.db.collection('settings').doc('collagePricing').set({ sizes }, { merge: true });
        } catch (e) {
          console.warn(e);
        }
      }
      localStorage.setItem('rrm_collage_sizes', JSON.stringify(sizes));
      return sizes;
    }

    // ==========================================
    // Store Settings (Completion Message & Form Fields)
    // ==========================================
    async getStoreSettings() {
      if (this.isFirebaseReady) {
        try {
          const snap = await this.db.collection('settings').doc('storeConfig').get();
          if (snap.exists) {
            return snap.data();
          }
        } catch (e) {
          console.warn(e);
        }
      }
      const data = localStorage.getItem('rrm_store_settings');
      const seed = (global.RRM && global.RRM.DEFAULT_STORE_SETTINGS) || {};
      return data ? JSON.parse(data) : seed;
    }

    async saveStoreSettings(settings) {
      if (this.isFirebaseReady) {
        try {
          await this.db.collection('settings').doc('storeConfig').set(settings, { merge: true });
        } catch (e) {
          console.warn(e);
        }
      }
      localStorage.setItem('rrm_store_settings', JSON.stringify(settings));
      return settings;
    }

    // ==========================================
    // Orders
    // ==========================================
    async createOrder(orderData) {
      const randomHex = Math.floor(1000 + Math.random() * 9000);
      const orderCode = `RRM-${new Date().getFullYear()}-${randomHex}`;

      const newOrder = {
        orderCode,
        createdAt: new Date().toISOString(),
        status: 'Pending',
        ...orderData
      };

      if (this.isFirebaseReady) {
        try {
          await this.db.collection('orders').doc(orderCode).set(newOrder);
        } catch (e) {
          console.warn("Firestore order creation error:", e);
        }
      }

      const orders = await this.getOrders();
      orders.unshift(newOrder);
      localStorage.setItem('rrm_orders', JSON.stringify(orders));
      return newOrder;
    }

    async getOrders() {
      if (this.isFirebaseReady) {
        try {
          const snap = await this.db.collection('orders').orderBy('createdAt', 'desc').get();
          if (!snap.empty) {
            return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          }
        } catch (e) {
          console.warn("Firestore getOrders error:", e);
        }
      }
      const data = localStorage.getItem('rrm_orders');
      return data ? JSON.parse(data) : [];
    }

    async updateOrderStatus(orderCode, newStatus) {
      if (this.isFirebaseReady) {
        try {
          await this.db.collection('orders').doc(orderCode).update({ status: newStatus });
        } catch (e) {
          console.warn(e);
        }
      }
      const orders = await this.getOrders();
      const order = orders.find(o => o.orderCode === orderCode);
      if (order) {
        order.status = newStatus;
        localStorage.setItem('rrm_orders', JSON.stringify(orders));
      }
      return order;
    }

    async findOrdersByQuery(query) {
      if (!query) return [];
      const clean = query.trim().toUpperCase();
      const orders = await this.getOrders();
      return orders.filter(o => {
        const matchCode = o.orderCode && o.orderCode.toUpperCase().includes(clean);
        const matchAdmission = o.admissionNo && o.admissionNo.toUpperCase().includes(clean);
        const matchPhone = o.parentPhone && o.parentPhone.includes(clean);
        return matchCode || matchAdmission || matchPhone;
      });
    }

    // ==========================================
    // Admin Auth (Firebase or Committee Access PIN)
    // ==========================================
    async loginAdmin(email, password) {
      const cleanPass = (password || '').trim().toLowerCase();

      // Check Committee PIN first (instant local access)
      if (cleanPass === 'rrm2026' || cleanPass === 'admin' || cleanPass === '1234') {
        const demoUser = { email: email || 'photoclub@dscps.lk', role: 'admin' };
        localStorage.setItem('rrm_admin_session', JSON.stringify(demoUser));
        return { success: true, user: demoUser };
      }

      // If Firebase Auth is connected
      if (this.isFirebaseReady && this.auth) {
        try {
          const cred = await this.auth.signInWithEmailAndPassword(email, password);
          return { success: true, user: cred.user };
        } catch (e) {
          return { success: false, error: e.message };
        }
      }

      return { success: false, error: 'Incorrect access PIN. Use "rrm2026" or "admin".' };
    }

    logoutAdmin() {
      if (this.isFirebaseReady && this.auth) {
        this.auth.signOut();
      }
      localStorage.removeItem('rrm_admin_session');
    }

    getAdminUser() {
      const data = localStorage.getItem('rrm_admin_session');
      if (data) {
        try { return JSON.parse(data); } catch (e) {}
      }
      if (this.isFirebaseReady && this.auth && this.auth.currentUser) {
        return this.auth.currentUser;
      }
      return null;
    }
  }

  const store = new DataStore();

  global.RRM = global.RRM || {};
  global.RRM.store = store;
  global.RRM.firebaseConfig = firebaseConfig;
  global.RRM.CLUB_WHATSAPP_PHONE = CLUB_WHATSAPP_PHONE;
  global.store = store;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { store, firebaseConfig, CLUB_WHATSAPP_PHONE };
  }
})(typeof window !== 'undefined' ? window : globalThis);
