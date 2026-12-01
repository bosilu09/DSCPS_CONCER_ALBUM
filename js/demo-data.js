/**
 * Rana Raga Miyasiya - Archive Data, Student Photo Grouping & Default Store Settings
 */

(function(global) {
  'use strict';

  function escXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createConcertPlaceholder(code, title, stageTone, subCategory, silhouetteSvg) {
    const safeTitle = escXml(title);
    const safeSub = escXml(subCategory).toUpperCase();
    const safeCode = escXml(code);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="675" viewBox="0 0 900 675">
      <defs>
        <radialGradient id="spotlight-${safeCode}" cx="50%" cy="32%" r="65%">
          <stop offset="0%" stop-color="${stageTone}" stop-opacity="0.65" />
          <stop offset="45%" stop-color="#12080c" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#08090b" stop-opacity="1" />
        </radialGradient>
        <linearGradient id="beam-${safeCode}" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stop-color="#fdf4dc" stop-opacity="0.18" />
          <stop offset="60%" stop-color="#c5a059" stop-opacity="0.05" />
          <stop offset="100%" stop-color="#000" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="#08090b" />
      <rect width="100%" height="100%" fill="url(#spotlight-${safeCode})" />
      <polygon points="450,-50 250,675 650,675" fill="url(#beam-${safeCode})" />
      <line x1="0" y1="520" x2="900" y2="520" stroke="#c5a059" stroke-opacity="0.25" stroke-width="1.5" />
      <rect x="0" y="520" width="900" height="155" fill="#040507" fill-opacity="0.7" />
      <g transform="translate(450, 310)" fill="#fdf4dc" fill-opacity="0.88">
        ${silhouetteSvg}
      </g>
      <text x="450" y="475" font-family="Georgia, serif" font-size="28" font-weight="600" fill="#f0eee9" text-anchor="middle" letter-spacing="1">${safeTitle}</text>
      <text x="450" y="505" font-family="-apple-system, sans-serif" font-size="13" font-weight="500" fill="#c5a059" text-anchor="middle" letter-spacing="1.5">${safeSub}</text>
      <g transform="translate(450, 590)">
        <rect x="-180" y="-18" width="360" height="36" rx="4" fill="#0c0d11" fill-opacity="0.85" stroke="#c5a059" stroke-opacity="0.4" stroke-width="1" />
        <text x="0" y="5" font-family="'Courier New', monospace" font-size="14" font-weight="bold" fill="#e4c88a" text-anchor="middle" letter-spacing="1">REF: ${safeCode}</text>
      </g>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const MOTIFS = {
    choir: `<circle cx="0" cy="-60" r="18" fill="none" stroke="#fdf4dc" stroke-width="3" />
            <path d="M-30,-25 Q0,-40 30,-25 L20,35 Q0,45 -20,35 Z" fill="none" stroke="#fdf4dc" stroke-width="3" />
            <path d="M-45,0 L-65,30 M45,0 L65,30" stroke="#c5a059" stroke-width="2.5" />`,
    vesDance: `<path d="M-35,-70 L0,-105 L35,-70 L20,-50 L-20,-50 Z" fill="none" stroke="#c5a059" stroke-width="3" />
               <circle cx="0" cy="-35" r="14" fill="none" stroke="#fdf4dc" stroke-width="2.5" />
               <path d="M-40,10 L0,-15 L40,10 L25,50 L-25,50 Z" fill="none" stroke="#fdf4dc" stroke-width="3" />
               <line x1="-50" y1="10" x2="50" y2="10" stroke="#c5a059" stroke-width="3" />`,
    orchestra: `<ellipse cx="0" cy="10" rx="35" ry="25" fill="none" stroke="#fdf4dc" stroke-width="3" />
                <line x1="0" y1="-75" x2="0" y2="10" stroke="#fdf4dc" stroke-width="4" />
                <circle cx="-15" cy="-80" r="6" fill="#c5a059" />
                <circle cx="15" cy="-70" r="6" fill="#c5a059" />`,
    brassBand: `<ellipse cx="25" cy="-15" rx="30" ry="45" fill="none" stroke="#c5a059" stroke-width="3.5" />
                <path d="M-60,-15 L-10,-15 Q15,-15 25,-15" fill="none" stroke="#fdf4dc" stroke-width="3" />
                <line x1="-35" y1="-30" x2="-35" y2="0" stroke="#fdf4dc" stroke-width="3" />
                <line x1="-20" y1="-30" x2="-20" y2="0" stroke="#fdf4dc" stroke-width="3" />`,
    drama: `<path d="M-35,-40 C-35,-70 35,-70 35,-40 C35,-10 25,25 0,35 C-25,25 -35,-10 -35,-40 Z" fill="none" stroke="#fdf4dc" stroke-width="3" />
            <circle cx="-14" cy="-35" r="5" fill="#c5a059" />
            <circle cx="14" cy="-35" r="5" fill="#c5a059" />
            <path d="M-15,-5 Q0,-20 15,-5" fill="none" stroke="#c5a059" stroke-width="2.5" />`,
    finale: `<polygon points="0,-75 22,-30 70,-22 35,12 43,60 0,38 -43,60 -35,12 -70,-22 -22,-30" fill="none" stroke="#c5a059" stroke-width="3" />
             <circle cx="0" cy="-6" r="14" fill="none" stroke="#fdf4dc" stroke-width="2" />`
  };

  const DEFAULT_PRINT_SIZES = [
    { id: 'size-4r', name: '4R (4 x 6")', dims: 'Standard album print', price: 250, isDefault: true },
    { id: 'size-6r', name: '6R (6 x 8")', dims: 'Medium print', price: 400, isDefault: false },
    { id: 'size-8r', name: '8R (8 x 10")', dims: 'Large portrait print', price: 600, isDefault: false },
    { id: 'size-8x12', name: '8 x 12" Framed', dims: 'Print with glass frame', price: 1450, isDefault: false }
  ];

  const DEFAULT_COLLAGE_SIZES = [
    { id: 'col-mini', name: 'Mini Collage (8 x 10")', minPhotos: 2, maxPhotos: 4, dims: '2–4 photos • Edited by club', price: 950, isDefault: true },
    { id: 'col-std', name: 'Standard Collage (8 x 12")', minPhotos: 2, maxPhotos: 6, dims: '2–6 photos • Edited by club', price: 1350, isDefault: false },
    { id: 'col-poster', name: 'Poster Collage (12 x 18")', minPhotos: 4, maxPhotos: 10, dims: '4–10 photos • Edited by club', price: 1950, isDefault: false },
    { id: 'col-framed', name: 'Framed Collage (8 x 12")', minPhotos: 2, maxPhotos: 6, dims: '2–6 photos • Glass frame included', price: 2100, isDefault: false }
  ];

  const DEFAULT_STORE_SETTINGS = {
    whatsappNumber: '94770000000',
    completionTitleEn: 'Order Confirmed',
    completionTitleSi: 'ඇණවුම සාර්ථකයි',
    completionMessageEn: 'Show this order code at the school photo counter to pay cash and collect your prints.',
    completionMessageSi: 'මුදල් ගෙවා ඡායාරූප ලබාගැනීමට පාසල් ඡායාරූප කවුන්ටරය වෙත මෙම ඇණවුම් අංකය ඉදිරිපත් කරන්න.',
    checkoutFields: [
      { id: 'parentName', labelEn: 'Parent Name', labelSi: 'දෙමාපියන්ගේ නම', placeholderEn: 'e.g. N. Perera', placeholderSi: 'උදා: එන්. පෙරේරා', type: 'text', enabled: true, required: true, isSystem: true },
      { id: 'parentPhone', labelEn: 'WhatsApp Number', labelSi: 'WhatsApp අංකය', placeholderEn: '0771234567', placeholderSi: '0771234567', type: 'tel', enabled: true, required: true, isSystem: true },
      { id: 'studentName', labelEn: 'Student Full Name', labelSi: 'ශිෂ්‍යයාගේ නම', placeholderEn: 'e.g. Kasun Perera', placeholderSi: 'උදා: කසුන් පෙරේරා', type: 'text', enabled: true, required: true, isSystem: true },
      { id: 'admissionNo', labelEn: 'Admission No', labelSi: 'ඇතුළත් වීමේ අංකය', placeholderEn: 'e.g. 18452', placeholderSi: 'උදා: 18452', type: 'text', enabled: true, required: true, isSystem: true },
      { id: 'gradeClass', labelEn: 'Grade & Class', labelSi: 'ශ්‍රේණිය සහ පන්තිය', placeholderEn: 'e.g. 9-B', placeholderSi: 'උදා: 9-B', type: 'text', enabled: true, required: true, isSystem: true },
      { id: 'specialNotes', labelEn: 'Note (Optional)', labelSi: 'විශේෂ සටහන්', placeholderEn: 'e.g. Collect at interval', placeholderSi: 'උදා: විවේක කාලයේදී ලබාගනී', type: 'text', enabled: true, required: false, isSystem: true }
    ]
  };

  const INITIAL_PERFORMANCES = [
    {
      id: 'perf-choir',
      title: 'School Choir',
      titleSi: 'පාසල් ගායනා කණ්ඩායම',
      category: 'Grades 6–9',
      description: 'Grades 6–9 • Opening choral ensemble',
      descriptionSi: '6–9 ශ්‍රේණි • ආරම්භක ගායනා අංගය',
      coverUrl: createConcertPlaceholder('CH-PREVIEW', 'School Choir', '#66101f', 'Grades 6–9', MOTIFS.choir),
      photoCount: 3
    },
    {
      id: 'perf-traditional',
      title: 'Traditional Dance',
      titleSi: 'සාම්ප්‍රදායික නැටුම්',
      category: 'Grades 7–11',
      description: 'Grades 7–11 • Kandyan Ves & drum ensemble',
      descriptionSi: '7–11 ශ්‍රේණි • උඩරට වෙස් නැටුම් අංගය',
      coverUrl: createConcertPlaceholder('TD-PREVIEW', 'Traditional Dance', '#78350f', 'Grades 7–11', MOTIFS.vesDance),
      photoCount: 3
    },
    {
      id: 'perf-orchestra',
      title: 'Eastern Orchestra',
      titleSi: 'පෙරදිග වාද්‍ය වෘන්දය',
      category: 'Grades 8–12',
      description: 'Grades 8–12 • Sitar, tabla & bamboo flute',
      descriptionSi: '8–12 ශ්‍රේණි • සිතාර, තබ්ලා සහ බටනලා',
      coverUrl: createConcertPlaceholder('EO-PREVIEW', 'Eastern Orchestra', '#1e3a5f', 'Grades 8–12', MOTIFS.orchestra),
      photoCount: 2
    },
    {
      id: 'perf-western-band',
      title: 'Western Brass Band',
      titleSi: 'බටහිර තූර්ය වාදක කණ්ඩායම',
      category: 'Grades 9–13',
      description: 'Grades 9–13 • Brass, saxophone & drumline',
      descriptionSi: '9–13 ශ්‍රේණි • බටහිර තූර්ය වාදනය',
      coverUrl: createConcertPlaceholder('WB-PREVIEW', 'Western Brass Band', '#312e81', 'Grades 9–13', MOTIFS.brassBand),
      photoCount: 2
    },
    {
      id: 'perf-drama',
      title: 'Stage Drama',
      titleSi: 'වේදිකා නාට්‍ය අංගය',
      category: 'Grades 6–11',
      description: 'Grades 6–11 • Historical stage play',
      descriptionSi: '6–11 ශ්‍රේණි • වේදිකා නාට්‍ය දර්ශනය',
      coverUrl: createConcertPlaceholder('DR-PREVIEW', 'Stage Drama', '#4a044e', 'Grades 6–11', MOTIFS.drama),
      photoCount: 2
    },
    {
      id: 'perf-finale',
      title: 'Grand Finale',
      titleSi: 'අවසාන ප්‍රසංග අංගය',
      category: 'All Grades',
      description: 'All Grades • Closing all-cast curtain call',
      descriptionSi: 'සියලු ශ්‍රේණි • අවසාන සමූහ අංගය',
      coverUrl: createConcertPlaceholder('FN-PREVIEW', 'Grand Finale', '#66101f', 'All Grades', MOTIFS.finale),
      photoCount: 2
    }
  ];

  // Photos grouped per student via studentId (1 representative cover per student in performance view,
  // and opening a student reveals all photos captured of that student!)
  const INITIAL_PHOTOS = [
    // School Choir - Student 1 (3 poses)
    {
      id: 'photo-ch-001a',
      studentId: 'stu-ch-01',
      studentLabel: 'Student #01',
      code: 'RRM-CH-001A',
      performanceId: 'perf-choir',
      title: 'Solo Close-Up',
      watermarkedUrl: createConcertPlaceholder('RRM-CH-001A', 'Soloist Close-Up', '#66101f', 'Pose 1', MOTIFS.choir)
    },
    {
      id: 'photo-ch-001b',
      studentId: 'stu-ch-01',
      studentLabel: 'Student #01',
      code: 'RRM-CH-001B',
      performanceId: 'perf-choir',
      title: 'Singing Spotlight',
      watermarkedUrl: createConcertPlaceholder('RRM-CH-001B', 'Singing Spotlight', '#7f1d1d', 'Pose 2', MOTIFS.choir)
    },
    {
      id: 'photo-ch-001c',
      studentId: 'stu-ch-01',
      studentLabel: 'Student #01',
      code: 'RRM-CH-001C',
      performanceId: 'perf-choir',
      title: 'Wide Stage Angle',
      watermarkedUrl: createConcertPlaceholder('RRM-CH-001C', 'Wide Stage Angle', '#4a044e', 'Pose 3', MOTIFS.choir)
    },
    // School Choir - Student 2 (2 poses)
    {
      id: 'photo-ch-002a',
      studentId: 'stu-ch-02',
      studentLabel: 'Student #02',
      code: 'RRM-CH-002A',
      performanceId: 'perf-choir',
      title: 'Front Row Harmony',
      watermarkedUrl: createConcertPlaceholder('RRM-CH-002A', 'Chorister Portrait', '#500724', 'Pose 1', MOTIFS.choir)
    },
    {
      id: 'photo-ch-002b',
      studentId: 'stu-ch-02',
      studentLabel: 'Student #02',
      code: 'RRM-CH-002B',
      performanceId: 'perf-choir',
      title: 'Choral Smile',
      watermarkedUrl: createConcertPlaceholder('RRM-CH-002B', 'Choral Smile', '#6b1420', 'Pose 2', MOTIFS.choir)
    },
    // School Choir - Student 3 (1 pose)
    {
      id: 'photo-ch-003a',
      studentId: 'stu-ch-03',
      studentLabel: 'Student #03',
      code: 'RRM-CH-003',
      performanceId: 'perf-choir',
      title: 'Conductor View',
      watermarkedUrl: createConcertPlaceholder('RRM-CH-003', 'Conductor View', '#701a75', 'Solo', MOTIFS.choir)
    },

    // Traditional Dance - Student 1 (3 poses)
    {
      id: 'photo-td-011a',
      studentId: 'stu-td-01',
      studentLabel: 'Student #01',
      code: 'RRM-TD-011A',
      performanceId: 'perf-traditional',
      title: 'Ves Dance Leap',
      watermarkedUrl: createConcertPlaceholder('RRM-TD-011A', 'Ves Dance Leap', '#78350f', 'Pose 1', MOTIFS.vesDance)
    },
    {
      id: 'photo-td-011b',
      studentId: 'stu-td-01',
      studentLabel: 'Student #01',
      code: 'RRM-TD-011B',
      performanceId: 'perf-traditional',
      title: 'Ves Costume Portrait',
      watermarkedUrl: createConcertPlaceholder('RRM-TD-011B', 'Ves Portrait', '#92400e', 'Pose 2', MOTIFS.vesDance)
    },
    {
      id: 'photo-td-011c',
      studentId: 'stu-td-01',
      studentLabel: 'Student #01',
      code: 'RRM-TD-011C',
      performanceId: 'perf-traditional',
      title: 'Stage Bow',
      watermarkedUrl: createConcertPlaceholder('RRM-TD-011C', 'Stage Bow', '#713f12', 'Pose 3', MOTIFS.vesDance)
    },
    // Traditional Dance - Student 2 (2 poses)
    {
      id: 'photo-td-012a',
      studentId: 'stu-td-02',
      studentLabel: 'Student #02',
      code: 'RRM-TD-012A',
      performanceId: 'perf-traditional',
      title: 'Geta Bera Drummer',
      watermarkedUrl: createConcertPlaceholder('RRM-TD-012A', 'Geta Bera Drummer', '#854d0e', 'Pose 1', MOTIFS.vesDance)
    },
    {
      id: 'photo-td-012b',
      studentId: 'stu-td-02',
      studentLabel: 'Student #02',
      code: 'RRM-TD-012B',
      performanceId: 'perf-traditional',
      title: 'Drumming Solo',
      watermarkedUrl: createConcertPlaceholder('RRM-TD-012B', 'Drumming Solo', '#422006', 'Pose 2', MOTIFS.vesDance)
    },
    // Traditional Dance - Student 3 (1 pose)
    {
      id: 'photo-td-013a',
      studentId: 'stu-td-03',
      studentLabel: 'Student #03',
      code: 'RRM-TD-013',
      performanceId: 'perf-traditional',
      title: 'Mayura Dance',
      watermarkedUrl: createConcertPlaceholder('RRM-TD-013', 'Mayura Dance', '#14532d', 'Solo', MOTIFS.vesDance)
    },

    // Eastern Orchestra
    {
      id: 'photo-eo-021a',
      studentId: 'stu-eo-01',
      studentLabel: 'Student #01',
      code: 'RRM-EO-021A',
      performanceId: 'perf-orchestra',
      title: 'Sitar Soloist',
      watermarkedUrl: createConcertPlaceholder('RRM-EO-021A', 'Sitar Soloist', '#1e3a5f', 'Pose 1', MOTIFS.orchestra)
    },
    {
      id: 'photo-eo-021b',
      studentId: 'stu-eo-01',
      studentLabel: 'Student #01',
      code: 'RRM-EO-021B',
      performanceId: 'perf-orchestra',
      title: 'Sitar Close-Up',
      watermarkedUrl: createConcertPlaceholder('RRM-EO-021B', 'Sitar Close-Up', '#172554', 'Pose 2', MOTIFS.orchestra)
    },
    {
      id: 'photo-eo-022a',
      studentId: 'stu-eo-02',
      studentLabel: 'Student #02',
      code: 'RRM-EO-022',
      performanceId: 'perf-orchestra',
      title: 'Tabla Solo',
      watermarkedUrl: createConcertPlaceholder('RRM-EO-022', 'Tabla Solo', '#064e3b', 'Solo', MOTIFS.orchestra)
    },

    // Western Brass Band
    {
      id: 'photo-wb-031a',
      studentId: 'stu-wb-01',
      studentLabel: 'Student #01',
      code: 'RRM-WB-031A',
      performanceId: 'perf-western-band',
      title: 'Trumpet Solo',
      watermarkedUrl: createConcertPlaceholder('RRM-WB-031A', 'Trumpet Solo', '#312e81', 'Pose 1', MOTIFS.brassBand)
    },
    {
      id: 'photo-wb-031b',
      studentId: 'stu-wb-01',
      studentLabel: 'Student #01',
      code: 'RRM-WB-031B',
      performanceId: 'perf-western-band',
      title: 'Brass March',
      watermarkedUrl: createConcertPlaceholder('RRM-WB-031B', 'Brass March', '#1e1b4b', 'Pose 2', MOTIFS.brassBand)
    },
    {
      id: 'photo-wb-032a',
      studentId: 'stu-wb-02',
      studentLabel: 'Student #02',
      code: 'RRM-WB-032',
      performanceId: 'perf-western-band',
      title: 'Saxophone Solo',
      watermarkedUrl: createConcertPlaceholder('RRM-WB-032', 'Saxophone Solo', '#3b0764', 'Solo', MOTIFS.brassBand)
    },

    // Drama
    {
      id: 'photo-dr-041a',
      studentId: 'stu-dr-01',
      studentLabel: 'Student #01',
      code: 'RRM-DR-041',
      performanceId: 'perf-drama',
      title: 'Royal Scene',
      watermarkedUrl: createConcertPlaceholder('RRM-DR-041', 'Royal Scene', '#4a044e', 'Solo', MOTIFS.drama)
    },
    {
      id: 'photo-dr-042a',
      studentId: 'stu-dr-02',
      studentLabel: 'Student #02',
      code: 'RRM-DR-042',
      performanceId: 'perf-drama',
      title: 'Monologue',
      watermarkedUrl: createConcertPlaceholder('RRM-DR-042', 'Monologue', '#3b0764', 'Solo', MOTIFS.drama)
    },

    // Finale
    {
      id: 'photo-fn-051a',
      studentId: 'stu-fn-01',
      studentLabel: 'Student #01',
      code: 'RRM-FN-051',
      performanceId: 'perf-finale',
      title: 'Curtain Call',
      watermarkedUrl: createConcertPlaceholder('RRM-FN-051', 'Curtain Call', '#66101f', 'Solo', MOTIFS.finale)
    },
    {
      id: 'photo-fn-052a',
      studentId: 'stu-fn-02',
      studentLabel: 'Student #02',
      code: 'RRM-FN-052',
      performanceId: 'perf-finale',
      title: 'Finale Salute',
      watermarkedUrl: createConcertPlaceholder('RRM-FN-052', 'Finale Salute', '#1e293b', 'Solo', MOTIFS.finale)
    }
  ];

  global.RRM = global.RRM || {};
  global.RRM.DEFAULT_PRINT_SIZES = DEFAULT_PRINT_SIZES;
  global.RRM.DEFAULT_COLLAGE_SIZES = DEFAULT_COLLAGE_SIZES;
  global.RRM.DEFAULT_STORE_SETTINGS = DEFAULT_STORE_SETTINGS;
  global.RRM.INITIAL_PERFORMANCES = INITIAL_PERFORMANCES;
  global.RRM.INITIAL_PHOTOS = INITIAL_PHOTOS;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DEFAULT_PRINT_SIZES, DEFAULT_COLLAGE_SIZES, DEFAULT_STORE_SETTINGS, INITIAL_PERFORMANCES, INITIAL_PHOTOS };
  }
})(typeof window !== 'undefined' ? window : globalThis);
