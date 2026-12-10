/* Namma Chennai Kitchen — Menu & Category Data */
(() => {
  const MENU = [
    // Break Fast (07 AM To 11 AM) — 18 Items
    { id: 1, name: 'IDLY (2PCS)', price: 35, cat: 'breakfast', veg: true },
    { id: 2, name: 'KARI IDLI (2PCS)', price: 70, cat: 'breakfast', veg: false },
    { id: 3, name: 'PONGAL', price: 60, cat: 'breakfast', veg: true },
    { id: 4, name: 'POORI (2PCS)', price: 60, cat: 'breakfast', veg: true },
    { id: 5, name: 'VADA', price: 15, cat: 'breakfast', veg: true },
    { id: 6, name: 'PAROTTA (2PCS)', price: 50, cat: 'breakfast', veg: true },
    { id: 7, name: 'PLAIN DOSAI', price: 60, cat: 'breakfast', veg: true },
    { id: 8, name: 'RAVA DOSAI', price: 70, cat: 'breakfast', veg: true },
    { id: 9, name: 'GHEE ROAST', price: 90, cat: 'breakfast', veg: true },
    { id: 10, name: 'EGG DOSAI', price: 80, cat: 'breakfast', veg: false },
    { id: 11, name: 'KAL DOSAI', price: 60, cat: 'breakfast', veg: true },
    { id: 12, name: 'CHICKEN KARI DOSAI', price: 130, cat: 'breakfast', veg: false, specialDesc: 'Thick kal dosai topped with spiced minced chicken & egg.' },
    { id: 13, name: 'MUTTON KARI DOSAI', price: 180, cat: 'breakfast', veg: false },
    { id: 14, name: 'UTHAPPAM', price: 60, cat: 'breakfast', veg: true },
    { id: 15, name: 'ONION UTHAPPAM', price: 80, cat: 'breakfast', veg: true },
    { id: 16, name: 'APPAM', price: 25, cat: 'breakfast', veg: true },
    { id: 17, name: 'EGG APPAM', price: 35, cat: 'breakfast', veg: false },
    { id: 18, name: 'IDIYAPPAM (2PCS)', price: 25, cat: 'breakfast', veg: true },

    // Gravies — 7 Items
    { id: 19, name: 'VEG KURUMA', price: 120, cat: 'gravies', veg: true },
    { id: 20, name: 'MUTTA KAIMA', price: 180, cat: 'gravies', veg: false },
    { id: 21, name: 'MEEN KOZHAMBU', price: 200, cat: 'gravies', veg: false },
    { id: 22, name: 'AATUKAAL PAAYA', price: 220, cat: 'gravies', veg: false },
    { id: 23, name: 'CHICKEN KOZHAMBU', price: 220, cat: 'gravies', veg: false },
    { id: 24, name: 'MUTTON PEPPER MASALA', price: 260, cat: 'gravies', veg: false },
    { id: 25, name: 'MUTTON NALLI CURRY', price: 260, cat: 'gravies', veg: false, specialDesc: 'Slow-cooked marrow bones in roasted Madras spice gravy.' },

    // Spl Combo — 12 Items
    { id: 26, name: 'IDLI MEEN KOZHAMBU', price: 130, cat: 'combos', veg: false, specialDesc: 'Soft morning idlies paired with tangy fish curry.' },
    { id: 27, name: 'AAPPAM AATUKAAL PAAYA (ONE LEG)', price: 150, cat: 'combos', veg: false, specialDesc: 'Lacy fermented aappam with overnight-simmered trotter paaya.' },
    { id: 28, name: 'IDIYAPPAM AATUKAAL PAAYA (ONE LEG)', price: 140, cat: 'combos', veg: false },
    { id: 29, name: 'AAPPAM WITH MUTTON KUZHAMBU', price: 180, cat: 'combos', veg: false },
    { id: 30, name: 'AAPPAM WITH CHICKEN KUZHAMBU', price: 160, cat: 'combos', veg: false },
    { id: 31, name: 'IDIYAPPAM WITH MUTTON KUZHAMBU', price: 180, cat: 'combos', veg: false },
    { id: 32, name: 'IDIYAPPAM WITH CHICKEN KUZHAMBU', price: 160, cat: 'combos', veg: false },
    { id: 33, name: 'POORI MUTTA KAIMA', price: 130, cat: 'combos', veg: false },
    { id: 34, name: 'PAROTTA PAAYA', price: 150, cat: 'combos', veg: false, specialDesc: 'Flaky layered parotta served with rich morning paaya.' },
    { id: 35, name: 'PAROTTA CHICKEN KOZHAMBU', price: 150, cat: 'combos', veg: false },
    { id: 36, name: 'KAL DOSAI CHICKEN KOZHAMBU', price: 160, cat: 'combos', veg: false },
    { id: 37, name: 'KAL DOSAI MEEN KOZHAMBU', price: 160, cat: 'combos', veg: false, specialDesc: 'Spongy cast-iron kal dosai with spicy meen kozhambu.' }
  ];

  const FEATURED_IDS = [26, 27, 12, 25, 37, 34];

  const CAT_META = {
    breakfast: { label: 'BREAK FAST', timing: '(07 AM To 11 AM)' },
    gravies: { label: 'GRAVIES', timing: '' },
    combos: { label: 'SPL COMBO', timing: '' }
  };

  window.NCK_DATA = {
    MENU,
    FEATURED_IDS,
    CAT_META
  };
})();
