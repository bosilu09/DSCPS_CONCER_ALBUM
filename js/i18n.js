/**
 * Rana Raga Miyasiya - Bilingual Dictionary (English & Sinhala)
 * Short, simple wording to avoid translation errors.
 */

(function(global) {
  'use strict';

  const TRANSLATIONS = {
    en: {
      brandTitle: 'Rana Raga Miyasiya',
      brandSub: 'DSCPS Photo Club',
      trackOrder: 'Track Order',
      cart: 'Cart',
      admin: 'Admin',
      introTitle: 'Concert Photos',
      introSub: 'Select a performance, pick your child\'s photos, and pay cash at school.',
      metaPrice: 'From Rs. 250',
      metaCash: 'Cash at school',
      metaTrack: 'Track order',

      // Main Performances Tab
      performancesHeading: 'Performances',
      studentsCountUnit: 'students',
      studentCountUnit: 'student',
      photosCountUnit: 'photos',
      photoCountUnit: 'photo',
      backToPerformances: 'Performances',

      // Inside Performance & Student View
      tapStudentHint: 'Tap a photo to view and select prints',
      studentPhotosHeading: 'Student Photos',
      tapToSelectMultiple: 'Tap photos to select one or more',
      selectedBadge: 'Selected',
      doneSelectingBtn: 'Order Now',
      keepPickingBtn: 'Pick More',
      selectPhotoFirstBtn: 'Tap a photo to order',

      // Bottom Live Order Bar & Subtle Corner Collage Tip
      selectedCountLabel: 'selected',
      collageToggleLabel: 'Collage',
      collageHintPopup: 'Tip: Select 2+ photos & tap Collage to combine them into one print.',
      orderNowBtn: 'Order Now',
      clearSelection: 'Clear',

      // Simple Checkout + Collapsed Advanced Options
      checkoutTitle: 'Complete Order',
      checkoutNote: 'Pay cash at the school photo counter when picking up your prints.',
      summaryPrefix: 'Order Summary',
      defaultSingleLabel: 'Single Print',
      defaultCollageLabel: 'Custom Collage',
      advancedOptionsToggle: 'Advanced Options',
      advancedOptionsHint: 'Change print size, quantity, or collage type',
      choosePrintSizeLabel: 'Print Size',
      chooseCollageSizeLabel: 'Collage Size',
      qtyLabel: 'Copies per photo',
      collageNoteLabel: 'Note for collage editor (optional)',
      collageNotePlaceholder: 'e.g. Make first photo larger',
      addToCartKeepBrowsing: 'Add to Cart & Pick More',
      placeOrderBtn: 'Confirm Order',

      // Cart Drawer
      cartTitle: 'Your Cart',
      cartEmptyTitle: 'Cart is empty',
      cartEmptySub: 'Open a performance and select photos.',
      cartTotalLabel: 'Total (Pay at school)',
      cartCashNote: 'Pay cash when picking up prints at school.',
      cartCheckoutBtn: 'Order Now',

      // Confirmation Modal
      orderCodeLabel: 'Order Code',
      studentLabel: 'Student',
      classLabel: 'Class',
      payableLabel: 'Payable at school',
      sendWhatsappBtn: 'Send Copy to WhatsApp',
      backToGalleryBtn: 'Done',

      // Order Tracker
      trackerTitle: 'Track Order',
      trackerSub: 'Enter your order code or student admission number.',
      trackerPlaceholder: 'Order code or admission no...',
      trackerBtn: 'Check Status',
      trackerSearching: 'Checking...',
      trackerNone: 'No matching order found.',

      // Statuses
      statusPending: 'Pending',
      statusPrinting: 'Printing',
      statusReady: 'Ready for Pickup',
      statusCollected: 'Collected & Paid'
    },

    si: {
      brandTitle: 'රණ රාග මියැසිය',
      brandSub: 'DSCPS ඡායාරූප සංගමය',
      trackOrder: 'ඇණවුම්',
      cart: 'කරත්තය',
      admin: 'පරිපාලක',
      introTitle: 'ප්‍රසංග ඡායාරූප',
      introSub: 'ප්‍රසංග අංගය තෝරා, දරුවාගේ ඡායාරූප තෝරන්න. පාසලේදී මුදල් ගෙවන්න.',
      metaPrice: 'රු. 250 සිට',
      metaCash: 'පාසලේදී ගෙවන්න',
      metaTrack: 'ඇණවුම බලන්න',

      // Main Performances Tab
      performancesHeading: 'ප්‍රසංග අංග',
      studentsCountUnit: 'දෙනා',
      studentCountUnit: 'දෙනා',
      photosCountUnit: 'ඡායාරූප',
      photoCountUnit: 'ඡායාරූපය',
      backToPerformances: 'ප්‍රසංග අංග',

      // Inside Performance & Student View
      tapStudentHint: 'ඡායාරූප බැලීමට සහ තේරීමට තට්ටු කරන්න',
      studentPhotosHeading: 'ශිෂ්‍ය ඡායාරූප',
      tapToSelectMultiple: 'එකක් හෝ කිහිපයක් තෝරන්න',
      selectedBadge: 'තෝරාගත්',
      doneSelectingBtn: 'ඇණවුම් කරන්න',
      keepPickingBtn: 'තව තෝරන්න',
      selectPhotoFirstBtn: 'ඡායාරූපයක් තෝරන්න',

      // Bottom Live Order Bar & Subtle Corner Collage Tip
      selectedCountLabel: 'තෝරා ඇත',
      collageToggleLabel: 'Collage',
      collageHintPopup: 'ඉඟිය: ඡායාරූප 2+ ක් තෝරා Collage ඔබා එකට මුද්‍රණය කරන්න.',
      orderNowBtn: 'ඇණවුම් කරන්න',
      clearSelection: 'මකන්න',

      // Simple Checkout + Collapsed Advanced Options
      checkoutTitle: 'ඇණවුම සම්පූර්ණ කරන්න',
      checkoutNote: 'පාසලෙන් ඡායාරූප ගන්නා විට මුදල් ගෙවන්න.',
      summaryPrefix: 'ඇණවුම් සාරාංශය',
      defaultSingleLabel: 'තනි මුද්‍රණය',
      defaultCollageLabel: 'කොලාජ් මුද්‍රණය',
      advancedOptionsToggle: 'වැඩිදුර විකල්ප',
      advancedOptionsHint: 'ප්‍රමාණය, පිටපත් ගණන හෝ Collage වෙනස් කරන්න',
      choosePrintSizeLabel: 'මුද්‍රණ ප්‍රමාණය',
      chooseCollageSizeLabel: 'Collage ප්‍රමාණය',
      qtyLabel: 'පිටපත් ගණන',
      collageNoteLabel: 'Collage සටහන (අවශ්‍ය නම්)',
      collageNotePlaceholder: 'උදා: පළමු ඡායාරූපය විශාලව තබන්න',
      addToCartKeepBrowsing: 'කරත්තයට දමා තව තෝරන්න',
      placeOrderBtn: 'ඇණවුම තහවුරු කරන්න',

      // Cart Drawer
      cartTitle: 'ඔබගේ කරත්තය',
      cartEmptyTitle: 'තවම කිසිවක් තෝරා නැත',
      cartEmptySub: 'ප්‍රසංග අංගයක් තෝරා ඡායාරූප එක් කරන්න.',
      cartTotalLabel: 'මුළු මුදල (පාසලේදී ගෙවන්න)',
      cartCashNote: 'ඡායාරූප ගන්නා විට පාසලේදී මුදල් ගෙවන්න.',
      cartCheckoutBtn: 'ඇණවුම් කරන්න',

      // Confirmation Modal
      orderCodeLabel: 'ඇණවුම් අංකය',
      studentLabel: 'ශිෂ්‍යයා',
      classLabel: 'පන්තිය',
      payableLabel: 'ගෙවිය යුතු මුදල',
      sendWhatsappBtn: 'WhatsApp වෙත යවන්න',
      backToGalleryBtn: 'අවසන්',

      // Order Tracker
      trackerTitle: 'ඇණවුම පරීක්ෂා කරන්න',
      trackerSub: 'ඇණවුම් අංකය හෝ ශිෂ්‍ය අංකය ඇතුළත් කරන්න.',
      trackerPlaceholder: 'ඇණවුම් අංකය හෝ ශිෂ්‍ය අංකය...',
      trackerBtn: 'පරීක්ෂා කරන්න',
      trackerSearching: 'සොයමින්...',
      trackerNone: 'ඇණවුමක් හමු නොවීය.',

      // Statuses
      statusPending: 'ලැබී ඇත',
      statusPrinting: 'මුද්‍රණය වෙමින්',
      statusReady: 'ලබාගැනීමට සූදානම්',
      statusCollected: 'භාර දී ඇත'
    }
  };

  function getLang() {
    return localStorage.getItem('rrm_lang') || 'en';
  }

  function setLang(lang) {
    const valid = (lang === 'si') ? 'si' : 'en';
    localStorage.setItem('rrm_lang', valid);
    localStorage.setItem('rrm_lang_chosen', '1');
    return valid;
  }

  function t(key) {
    const lang = getLang();
    return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.en[key] || key;
  }

  function translateStatus(status) {
    if (status === 'Printing') return t('statusPrinting');
    if (status === 'Ready for Collection') return t('statusReady');
    if (status === 'Collected & Paid') return t('statusCollected');
    return t('statusPending');
  }

  global.RRM = global.RRM || {};
  global.RRM.i18n = { TRANSLATIONS, getLang, setLang, t, translateStatus };
})(typeof window !== 'undefined' ? window : globalThis);
