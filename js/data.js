/* =====================================================================
   CHANDU JEWELLERS — everything you normally need to edit lives here.
   ===================================================================== */

/* ---------- Store details ---------- */
var STORE = {
  name: 'Chandu Jewellers',
  since: 1996,
  phone: '917981233951',            // with country code, digits only (used for WhatsApp + call links)
  phoneDisplay: '79812 33951',
  city: 'Karimnagar',
  state: 'Telangana',
  address: 'Lakshmi Nilayam, 15-2-100018, Road No. 2, Hanuman Nagar, Rekurti, Karimnagar, Telangana 505451, India',
  mapsCid: '10686194041380110821',  // the shop's own Google Maps listing (shown on the map)
  mapsPin: '18.4638228,79.1099099',  // exact spot of the shop (used by Get Directions)
  mapsQuery: 'Chandu Jewellers, Road No. 2, Hanuman Nagar, Rekurti, Karimnagar, Telangana 505451', // only used if the two lines above are empty
  hours: ['Open all days, 9 AM – 10 PM (closed on a few festival days)'],
  hours_te: ['ప్రతిరోజూ ఉదయం 9 – రాత్రి 10 (కొన్ని పండుగ రోజుల్లో సెలవు)'], // same in Telugu
  instagram: 'https://instagram.com/chandujewellers1996',
  facebook: 'https://www.facebook.com/profile.php?id=chandujewellery',
  googleReviews: ''                 // paste your Google Business review link to show a "Read our reviews" button
};

/* ---------- Today's rates (₹ per gram) ----------
   Option A: type the numbers here and set `updated`.
   Option B (easiest daily): make a Google Sheet with two columns  key | value
     gold24 | 7650
     gold22 | 7015
     gold18 | 5740
     silver | 95
     updated | 29 Sep 2026, 10 AM
   then File → Share → Publish to web → CSV, and paste that link in `sheetCsvUrl`.
   The site reads the sheet on every visit, so rates can be changed from a phone.
   If neither is filled in, the site shows the LIVE market rate (see `live` below).
   A store rate (A or B) always wins over the live market rate. */
var RATES = {
  // Live market rate: international gold/silver price in ₹ (refreshed every few minutes)
  // + Indian import duty. It is indicative and before GST — the counter rate can differ a little.
  live: true,
  importDutyPercent: 6,   // Basic customs duty + AIDC on gold/silver (Union Budget 2024). Adjust if the govt changes it.
  sheetCsvUrl: '',
  updated: '',
  gold24: null,
  gold22: null,
  gold18: null,
  silver: null,
  gstPercent: 3,          // GST on jewellery in India
  defaultMakingPercent: 12
};

/* ---------- Categories (order = order of filter chips) ---------- */
var CATEGORIES = {
  rings: 'Rings',
  earrings: 'Earrings',
  necklaces: 'Necklaces',
  pendants: 'Pendants',
  chains: 'Chains',
  bracelets: 'Bracelets',
  bangles: 'Bangles',
  harams: 'Harams',
  mangalsutras: 'Mangalsutras',
  silver: 'Silver'
};
var CATEGORIES_TE = {
  rings: 'ఉంగరాలు',
  earrings: 'చెవిపోగులు',
  necklaces: 'నెక్లెస్‌లు',
  pendants: 'లాకెట్లు',
  chains: 'చైన్లు',
  bracelets: 'బ్రేస్‌లెట్లు',
  bangles: 'గాజులు',
  harams: 'హారాలు',
  mangalsutras: 'మంగళసూత్రాలు',
  silver: 'వెండి'
};

/* ---------- Jewellery ----------
   Copy one block, change the values, save. That's it.
   name_te / metal_te / desc_te → Telugu text (optional; English is shown if missing)
   featured: true  → shows first in the collection
   tags            → words people might search for (bridal, daily wear, gift…)
   Photos: square, ~900px, in images/catalog/. */
var JEWELERY_DATA = [
  // Our own pieces (own: true shows the whole photo, uncropped). Weights are from the shop's Instagram captions.
  {
    id: 15, name: 'Long Haram', category: 'harams', featured: true, own: true,
    image: 'images/shop/long-haram.webp', metal: '22K (916) gold · 75 g',
    desc: 'A long haram of mango motifs with a Lakshmi pendant. One of our own pieces.',
    name_te: 'పొడవాటి హారం', metal_te: '22K (916) బంగారం · 75 గ్రా',
    desc_te: 'మామిడి పిందె డిజైన్, లక్ష్మీదేవి లాకెట్‌తో పొడవాటి హారం. మా సొంత నగ.',
    tags: ['bridal', 'wedding', 'traditional', 'temple', 'lakshmi']
  },
  {
    id: 16, name: 'Gold Chain with Beads', category: 'chains', featured: true, own: true,
    image: 'images/shop/gold-chain-beads.webp', metal: '22K (916) gold · 24 g',
    desc: 'A gold chain set with three textured beads. One of our own pieces.',
    name_te: 'గుండ్ల బంగారు చైన్', metal_te: '22K (916) బంగారం · 24 గ్రా',
    desc_te: 'మూడు గుండ్లతో బంగారు చైన్. మా సొంత నగ.',
    tags: ['daily wear', 'traditional']
  },
  // Our own pieces from the shop's phone photos, added 27 Dec 2026. Names are descriptive; weights still to come from the shop.
  {
    id: 17, name: 'Gold Chain with Ball Beads', category: 'chains', featured: true, own: true,
    image: 'images/shop/ball-bead-chain.webp', metal: '22K (916) gold',
    desc: 'A thick woven chain with three round gold beads. One of our own pieces.',
    name_te: 'గుండ్ల బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['traditional', 'daily wear']
  },
  {
    id: 18, name: 'Beaded Gold Chain', category: 'chains', featured: true, own: true,
    image: 'images/shop/beaded-gold-chain.webp', metal: '22K (916) gold',
    desc: 'A long chain of cut gold beads with a red stone at the clasp. One of our own pieces.',
    name_te: 'పూసల బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['traditional', 'wedding']
  },
  {
    id: 19, name: 'Bead and Barrel Chain', category: 'chains', own: true,
    image: 'images/shop/bead-barrel-chain.webp', metal: '22K (916) gold',
    desc: 'Gold beads alternating with barrel links, worn doubled. One of our own pieces.',
    name_te: 'బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['traditional', 'daily wear']
  },
  {
    id: 20, name: 'Woven Chain with Stone Clasp', category: 'chains', featured: true, own: true,
    image: 'images/shop/stone-clasp-chain.webp', metal: '22K (916) gold',
    desc: 'A smooth woven chain finished with a stone-set clasp. One of our own pieces.',
    name_te: 'రాళ్ల క్లాస్ప్ బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['daily wear', 'gift']
  },
  {
    id: 21, name: 'Sparkle Link Chain', category: 'chains', own: true,
    image: 'images/shop/sparkle-link-chain.webp', metal: '22K (916) gold',
    desc: 'Diamond-cut links that catch the light along the whole length. One of our own pieces.',
    name_te: 'బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['daily wear', 'gift']
  },
  {
    id: 22, name: 'Flat Link Chain', category: 'chains', own: true,
    image: 'images/shop/flat-link-chain.webp', metal: '22K (916) gold',
    desc: 'A long chain of flat, open links. One of our own pieces.',
    name_te: 'బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['daily wear', 'men']
  },
  {
    id: 23, name: 'Snake Chain', category: 'chains', own: true,
    image: 'images/shop/snake-chain.webp', metal: '22K (916) gold',
    desc: 'A sleek, rounded snake chain. One of our own pieces.',
    name_te: 'స్నేక్ చైన్', metal_te: '22K (916) బంగారం',
    tags: ['daily wear', 'light weight']
  },
  {
    id: 24, name: 'Snake Chains', category: 'chains', own: true,
    image: 'images/shop/snake-chains-set.webp', metal: '22K (916) gold',
    desc: 'Snake chains in several lengths and thicknesses. One of our own pieces.',
    name_te: 'స్నేక్ చైన్లు', metal_te: '22K (916) బంగారం',
    tags: ['daily wear']
  },
  {
    id: 25, name: 'Rope Chain', category: 'chains', own: true,
    image: 'images/shop/rope-chain.webp', metal: '22K (916) gold',
    desc: 'A long twisted rope chain. One of our own pieces.',
    name_te: 'బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['daily wear', 'traditional']
  },
  {
    id: 26, name: 'Long Chain with Beads', category: 'chains', own: true,
    image: 'images/shop/chain-with-beads-long.webp', metal: '22K (916) gold',
    desc: 'A long woven chain with textured gold beads on one side. One of our own pieces.',
    name_te: 'గుండ్ల బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['traditional']
  },
  {
    id: 27, name: 'Chain with Stone Pendant', category: 'chains', own: true,
    image: 'images/shop/chain-ruby-pendant.webp', metal: '22K (916) gold with stones',
    desc: 'A flat chain carrying a red-stone pendant ringed with white stones. One of our own pieces.',
    name_te: 'లాకెట్ చైన్', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['gift', 'party']
  },
  {
    id: 28, name: 'Figaro Chain', category: 'chains', own: true,
    image: 'images/shop/figaro-chain.webp', metal: '22K (916) gold',
    desc: 'A classic figaro pattern of long and short links. One of our own pieces.',
    name_te: 'బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['daily wear', 'men']
  },
  {
    id: 29, name: 'Bead Link Chain', category: 'chains', own: true,
    image: 'images/shop/bead-link-chain.webp', metal: '22K (916) gold',
    desc: 'Rounded bead links with a bright polish. One of our own pieces.',
    name_te: 'బంగారు చైన్', metal_te: '22K (916) బంగారం',
    tags: ['daily wear']
  },
  {
    id: 30, name: 'Thick Woven Chains', category: 'chains', own: true,
    image: 'images/shop/thick-woven-chains.webp', metal: '22K (916) gold',
    desc: 'Two heavy woven chains. One of our own pieces.',
    name_te: 'బంగారు చైన్లు', metal_te: '22K (916) బంగారం',
    tags: ['men', 'traditional']
  },
  {
    id: 31, name: 'Stone Link Bracelet', category: 'bracelets', featured: true, own: true,
    image: 'images/shop/stone-link-bracelet.webp', metal: '22K (916) gold with stones',
    desc: 'Gold leaf links joined by rings of pink stones. One of our own pieces.',
    name_te: 'రాళ్ల బ్రేస్‌లెట్', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['gift', 'party', 'ladies']
  },
  {
    id: 32, name: 'Leaf Link Bracelet', category: 'bracelets', own: true,
    image: 'images/shop/leaf-link-bracelet.webp', metal: '22K (916) gold',
    desc: 'Engraved leaf-shaped links in polished gold. One of our own pieces.',
    name_te: 'బంగారు బ్రేస్‌లెట్', metal_te: '22K (916) బంగారం',
    tags: ['daily wear', 'gift', 'ladies']
  },
  {
    id: 33, name: 'Broad Woven Bracelet', category: 'bracelets', own: true,
    image: 'images/shop/broad-woven-bracelet.webp', metal: '22K (916) gold',
    desc: 'A broad, tightly woven bracelet. One of our own pieces.',
    name_te: 'బంగారు బ్రేస్‌లెట్', metal_te: '22K (916) బంగారం',
    tags: ['men', 'daily wear']
  },
  {
    id: 34, name: 'Peacock Billa', category: 'mangalsutras', featured: true, own: true,
    image: 'images/shop/peacock-billa-green.webp', metal: '22K (916) gold with stones',
    desc: 'A peacock billa for the pusthela thadu, set with green, white and red stones. One of our own pieces.',
    name_te: 'నెమలి బిళ్ళ', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['wedding', 'bridal', 'traditional', 'pusthela thadu', 'peacock']
  },
  {
    id: 35, name: 'Peacock Billa with Coloured Stones', category: 'mangalsutras', own: true,
    image: 'images/shop/peacock-billa-multi.webp', metal: '22K (916) gold with stones',
    desc: 'A peacock billa set with pink, green and white stones. One of our own pieces.',
    name_te: 'రంగు రాళ్ల నెమలి బిళ్ళ', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['wedding', 'bridal', 'traditional', 'pusthela thadu', 'peacock']
  },
  {
    id: 36, name: 'Peacock Billa on Chain', category: 'mangalsutras', own: true,
    image: 'images/shop/peacock-billa-on-chain.webp', metal: '22K (916) gold with stones',
    desc: 'A small peacock billa fitted on its chain. One of our own pieces.',
    name_te: 'చైన్‌తో నెమలి బిళ్ళ', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['wedding', 'traditional', 'pusthela thadu', 'peacock']
  },
  {
    id: 37, name: 'Oval Red Stone Billa', category: 'mangalsutras', own: true,
    image: 'images/shop/oval-red-stone-billa.webp', metal: '22K (916) gold with stones',
    desc: 'An oval red stone in a ring of white stones, fitted on its chain. One of our own pieces.',
    name_te: 'ఎర్ర రాయి బిళ్ళ', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['wedding', 'traditional', 'pusthela thadu']
  },
  {
    id: 38, name: 'Round Red Stone Billa', category: 'mangalsutras', own: true,
    image: 'images/shop/round-red-stone-billa.webp', metal: '22K (916) gold with stones',
    desc: 'A red centre stone with two rows of white stones. One of our own pieces.',
    name_te: 'ఎర్ర రాయి బిళ్ళ', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['wedding', 'traditional', 'pusthela thadu']
  },
  {
    id: 39, name: 'Red and Green Stone Billa', category: 'mangalsutras', own: true,
    image: 'images/shop/red-green-stone-billa.webp', metal: '22K (916) gold with stones',
    desc: 'A red oval stone between two green stones. One of our own pieces.',
    name_te: 'ఎరుపు, పచ్చ రాళ్ల బిళ్ళ', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['wedding', 'traditional', 'pusthela thadu']
  },
  {
    id: 40, name: 'White Stone Billa', category: 'mangalsutras', own: true,
    image: 'images/shop/white-stone-billa.webp', metal: '22K (916) gold with stones',
    desc: 'A long billa covered in white stones with a red centre. One of our own pieces.',
    name_te: 'తెల్ల రాళ్ల బిళ్ళ', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['wedding', 'traditional', 'pusthela thadu']
  },
  {
    id: 41, name: 'Floral Peacock Billa', category: 'mangalsutras', own: true,
    image: 'images/shop/floral-peacock-billa.webp', metal: '22K (916) gold with stones',
    desc: 'A flower above a peacock, set with pink and white stones. One of our own pieces.',
    name_te: 'నెమలి బిళ్ళ', metal_te: 'రాళ్లతో 22K (916) బంగారం',
    tags: ['wedding', 'traditional', 'pusthela thadu', 'peacock']
  },
  {
    id: 42, name: 'Black Bead Chains', category: 'mangalsutras', own: true,
    image: 'images/shop/black-bead-chains.webp', metal: 'Gold with black beads',
    desc: 'Nallapusalu chains in a few bead patterns. One of our own pieces.',
    name_te: 'నల్లపూసల చైన్లు', metal_te: 'నల్లపూసలతో బంగారం',
    tags: ['wedding', 'traditional', 'nallapusalu', 'daily wear']
  },
  {
    id: 43, name: 'Silver Gemstone Rings', category: 'silver', featured: true, own: true,
    image: 'images/shop/silver-gemstone-rings.webp', metal: 'Silver with gemstones',
    desc: 'Silver rings set with single gemstones. One of our own pieces.',
    name_te: 'వెండి రాళ్ల ఉంగరాలు', metal_te: 'రాళ్లతో వెండి',
    tags: ['gemstone', 'rings', 'men']
  },
  {
    id: 44, name: 'Silver Curb Chains', category: 'silver', own: true,
    image: 'images/shop/silver-curb-chains.webp', metal: 'Silver',
    desc: 'Heavy silver curb chains in several widths. One of our own pieces.',
    name_te: 'వెండి చైన్లు', metal_te: 'వెండి',
    tags: ['chains', 'men', 'daily wear']
  },
  {
    id: 45, name: 'Silver Chains', category: 'silver', own: true,
    image: 'images/shop/silver-chains.webp', metal: 'Silver',
    desc: 'Silver chains in different link patterns. One of our own pieces.',
    name_te: 'వెండి చైన్లు', metal_te: 'వెండి',
    tags: ['chains', 'daily wear']
  },
  {
    id: 46, name: 'Silver Rings with Stones', category: 'silver', own: true,
    image: 'images/shop/silver-stone-rings-tray.webp', metal: 'Silver with stones',
    desc: 'A tray of silver rings in many stone colours and shapes. One of our own pieces.',
    name_te: 'వెండి ఉంగరాలు', metal_te: 'రాళ్లతో వెండి',
    tags: ['rings', 'gift']
  },
  {
    id: 47, name: 'Silver Rings', category: 'silver', own: true,
    image: 'images/shop/silver-rings-tray.webp', metal: 'Silver',
    desc: 'A tray of light silver rings for everyday wear. One of our own pieces.',
    name_te: 'వెండి ఉంగరాలు', metal_te: 'వెండి',
    tags: ['rings', 'daily wear', 'light weight']
  },
  {
    id: 1, name: 'Diamond Halo Ring', category: 'rings', featured: true,
    image: 'images/featured/item-1.webp', metal: 'Gold with diamonds',
    desc: 'A centre stone framed by a halo of pavé diamonds on a split shank.',
    name_te: 'వజ్రాల హాలో ఉంగరం', metal_te: 'వజ్రాలతో బంగారం',
    desc_te: 'మధ్య రాయి చుట్టూ చిన్న వజ్రాల వలయం.',
    tags: ['engagement', 'diamond', 'gift']
  },
  {
    id: 2, name: 'Classic Gold Bands', category: 'rings', featured: true,
    image: 'images/categories/chains.webp', metal: 'Yellow gold',
    desc: 'Smooth, comfort-fit wedding bands — made as a matching pair.',
    name_te: 'క్లాసిక్ బంగారు ఉంగరాలు', metal_te: 'పసుపు బంగారం',
    desc_te: 'నునుపైన, సౌకర్యవంతమైన పెళ్లి ఉంగరాల జంట.',
    tags: ['wedding', 'couple', 'daily wear']
  },
  {
    id: 3, name: 'Gemstone Flower Cocktail Ring', category: 'rings',
    image: 'images/catalog/gemstone-flower-ring.webp', metal: 'White gold, amethyst & citrine',
    desc: 'Pear-cut amethyst and citrine petals around a diamond centre.',
    name_te: 'రత్నాల పువ్వు ఉంగరం', metal_te: 'వైట్ గోల్డ్, అమెథిస్ట్ & సిట్రిన్',
    desc_te: 'వజ్రం చుట్టూ అమెథిస్ట్, సిట్రిన్ రేకులు.',
    tags: ['statement', 'party', 'gemstone']
  },
  {
    id: 4, name: 'Sapphire Drop Earrings', category: 'earrings', featured: true,
    image: 'images/categories/harams.webp', metal: 'White gold, sapphire & diamonds',
    desc: 'Pear sapphires set in a baguette-diamond frame. Made for evenings.',
    name_te: 'నీలమణి డ్రాప్ చెవిపోగులు', metal_te: 'వైట్ గోల్డ్, నీలమణి & వజ్రాలు',
    desc_te: 'వజ్రాల ఫ్రేమ్‌లో పొదిగిన నీలమణులు — సాయంత్రపు వేడుకలకు.',
    tags: ['party', 'gemstone', 'diamond']
  },
  {
    id: 5, name: 'Blue Heart Drop Earrings', category: 'earrings',
    image: 'images/featured/item-4.webp', metal: 'Gold with blue crystal',
    desc: 'Light heart drops on gold hooks — an easy everyday pair.',
    name_te: 'నీలి హార్ట్ చెవిపోగులు', metal_te: 'నీలి క్రిస్టల్‌తో బంగారం',
    desc_te: 'తేలికైన హార్ట్ డ్రాప్స్ — రోజూ పెట్టుకోవడానికి.',
    tags: ['daily wear', 'gift', 'light weight']
  },
  {
    id: 6, name: 'Gold Knot Earrings', category: 'earrings',
    image: 'images/catalog/gold-knot-earrings.webp', metal: 'Yellow gold',
    desc: 'Polished love-knot studs with a modern, minimal shape.',
    name_te: 'బంగారు ముడి చెవిపోగులు', metal_te: 'పసుపు బంగారం',
    desc_te: 'ఆధునిక, సింపుల్ డిజైన్‌లో మెరిసే ముడి స్టడ్స్.',
    tags: ['daily wear', 'office', 'light weight']
  },
  {
    id: 7, name: 'Antique Gold Necklace Set', category: 'necklaces', featured: true,
    image: 'images/featured/item-9.webp', metal: 'Antique-finish gold with rubies',
    desc: 'Temple-style necklace with ruby drops and matching earrings.',
    name_te: 'యాంటిక్ బంగారు నెక్లెస్ సెట్', metal_te: 'కెంపులతో యాంటిక్ బంగారం',
    desc_te: 'కెంపు చుక్కలతో టెంపుల్ స్టైల్ నెక్లెస్, మ్యాచింగ్ చెవిపోగులు.',
    tags: ['bridal', 'wedding', 'traditional', 'temple']
  },
  {
    id: 8, name: 'Pearl Strand Necklace', category: 'necklaces', featured: true,
    image: 'images/featured/item-7.webp', metal: 'Pearls with a gold clasp',
    desc: 'A single strand of lustrous pearls with a diamond-set clasp.',
    name_te: 'ముత్యాల నెక్లెస్', metal_te: 'ముత్యాలు, బంగారు క్లాస్ప్',
    desc_te: 'వజ్రాల క్లాస్ప్‌తో మెరిసే ముత్యాల వరుస.',
    tags: ['gift', 'classic', 'pearl']
  },
  {
    id: 9, name: 'Diamond Heart Pendant', category: 'pendants', featured: true,
    image: 'images/featured/item-3.webp', metal: 'White gold with diamonds',
    desc: 'An open heart lined with diamonds on a fine chain.',
    name_te: 'వజ్రాల హార్ట్ లాకెట్', metal_te: 'వైట్ గోల్డ్ & వజ్రాలు',
    desc_te: 'సన్నని చైన్‌పై వజ్రాలు పొదిగిన హార్ట్.',
    tags: ['gift', 'diamond', 'anniversary']
  },
  {
    id: 10, name: 'Layered Pendant Chain', category: 'chains', featured: true,
    image: 'images/featured/item-5.webp', metal: 'Yellow gold with blue topaz',
    desc: 'Two layered chains — a gemstone drop above a crescent moon.',
    name_te: 'లేయర్డ్ లాకెట్ చైన్', metal_te: 'బ్లూ టోపాజ్‌తో బంగారం',
    desc_te: 'రెండు వరుసల చైన్ — రత్నం, చంద్రవంక లాకెట్లు.',
    tags: ['daily wear', 'layering', 'gemstone']
  },
  {
    id: 11, name: 'Delicate Layered Necklace', category: 'chains',
    image: 'images/catalog/layered-pendant-necklace.webp', metal: 'Rose gold',
    desc: 'Fine layered chains with small charm drops.',
    name_te: 'సన్నని లేయర్డ్ నెక్లెస్', metal_te: 'రోజ్ గోల్డ్',
    desc_te: 'చిన్న చార్మ్‌లతో సన్నని చైన్లు.',
    tags: ['daily wear', 'light weight', 'office']
  },
  {
    id: 12, name: 'Gold Link Bracelet', category: 'bracelets', featured: true,
    image: 'images/featured/item-2.webp', metal: 'Yellow gold',
    desc: 'Bold, polished links with a secure clasp.',
    name_te: 'బంగారు లింక్ బ్రేస్‌లెట్', metal_te: 'పసుపు బంగారం',
    desc_te: 'భద్రమైన క్లాస్ప్‌తో బోల్డ్ లింకులు.',
    tags: ['daily wear', 'gift', 'men']
  },
  {
    id: 13, name: 'Diamond Link Bracelet', category: 'bracelets',
    image: 'images/featured/item-8.webp', metal: 'White gold with diamonds',
    desc: 'Oval links pavé-set with diamonds and a solitaire in each.',
    name_te: 'వజ్రాల లింక్ బ్రేస్‌లెట్', metal_te: 'వైట్ గోల్డ్ & వజ్రాలు',
    desc_te: 'ప్రతి లింక్‌లో వజ్రాలు పొదిగిన బ్రేస్‌లెట్.',
    tags: ['diamond', 'party', 'anniversary']
  },
  {
    id: 14, name: 'Rose-Gold Diamond Bangle', category: 'bangles', featured: true,
    image: 'images/catalog/rose-gold-diamond-bangle.webp', metal: 'Rose gold with diamonds',
    desc: 'A paisley-pattern bangle with a band of diamonds.',
    name_te: 'రోజ్ గోల్డ్ వజ్రాల గాజు', metal_te: 'రోజ్ గోల్డ్ & వజ్రాలు',
    desc_te: 'వజ్రాల వరుసతో మామిడి పిందె డిజైన్ గాజు.',
    tags: ['diamond', 'bridal', 'gift']
  }
];
