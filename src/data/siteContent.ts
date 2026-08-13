export const siteContent = {
  tagline: 'Fresh products, great value — shop online today.',
  hero: {
    tamilHeading: 'உங்கள் நம்பிக்கையான அருகிலுள்ள சூப்பர்மார்ட்',
    englishLead: 'Fresh groceries and daily essentials at fair prices.',
    englishSupport:
      'Shop fresh vegetables, fruits, groceries, snacks, dairy products, and household essentials.',
    imageSrc: '/home/hero-grocery-fresh.webp',
    imageAlt: 'Fresh groceries and produce at Sri Raja Super Mart',
  },
  storeBanner: {
    imageSrc: '/images/home/shopbannerwithgst.webp',
    imageAlt:
      'Sri Raja Super Mart store banner with contact and address information',
  },
  about: {
    story:
      'Welcome to Sri Raja Super Mart, your trusted destination for fresh groceries, fruits, vegetables, and daily essentials. We bring quality products at fair prices, with convenient online ordering and reliable delivery. Whether you need pantry staples, seasonal produce, or quick snacks, we are here to make your shopping simple and enjoyable.',
    logo: {
      src: '/logo-full.webp',
      alt: 'Sri Raja Super Mart logo — Quality, Trust, Service',
    },
    interiorPhotos: [
      {
        src: '/images/about/shopinside.webp',
        alt: 'Interior of Sri Raja Super Mart showing grocery aisles and products',
      },
    ],
    values: [
      {
        title: 'Quality',
        description:
          'We carefully select fresh produce, trusted brands, and everyday essentials so every visit meets your family standards.',
      },
      {
        title: 'Trust',
        description:
          'Fair prices, honest service, and a neighbourhood presence you can rely on — day after day.',
      },
      {
        title: 'Service',
        description:
          'Friendly help in-store and convenient online shopping, with support whenever you need us.',
      },
    ],
  },
  contact: {
    storeName: 'Sri Raja Supermart',
    email: 'srirajasupermart@gmail.com',
    phone: '8925463163',
    phoneDisplay: '+91 89254 63163',
    phoneE164: '+918925463163',
    whatsappUrl: 'https://wa.me/918925463163',
    location: 'New Perungalathur, Chennai',
    /** Easily identifiable building location — shown large and bold in the UI */
    landmark: 'Tower 20, Ground Floor',
    complex: 'Shriram Park 63',
    addressLine:
      'W33W+54Q, No. 16, GST Rd, opp. Perungalathur, New Perungalathur, Chennai, Tambaram, Tamil Nadu 600063',
    addressTamil:
      'ஸ்ரீ ராஜா சூப்பர்மார்ட், டவர் 20, கிரவுண்ட் ஃப்ளோர், ஸ்ரீராம் பார்க் 63, எண்.16, ஜி.எஸ்.டி சாலை எதிரில், புதிய பெருங்களத்தூர், சென்னை, தமிழ்நாடு – 600063.',
    addressEnglish:
      'Sri Raja Supermart, Tower 20, Ground Floor, Shriram Park 63, W33W+54Q, No. 16, GST Rd, opp. Perungalathur, New Perungalathur, Chennai, Tambaram, Tamil Nadu 600063',
    plusCode: 'W33W+54Q',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sri+Raja+Supermart+Tower+20+Ground+Floor+Shriram+Park+63+New+Perungalathur+Chennai+600063',
    mapsEmbedUrl: 'https://www.google.com/maps?q=W33W%2B54Q&z=17&output=embed',
    shopImage: {
      src: '/images/contact/shopwithlocation.webp',
      alt: 'Sri Raja Supermart storefront at Tower 20, Shriram Park 63, New Perungalathur',
    },
    businessHours: [
      { days: 'Monday – Saturday', hours: '7:00 AM – 10:00 PM' },
      { days: 'Sunday', hours: '7:00 AM – 9:00 PM' },
    ],
  },
} as const
