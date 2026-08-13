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
    email: 'srirajsupermart@gmail.com',
    phone: '8925463163',
    phoneDisplay: '+91 89254 63163',
    phoneE164: '+918925463163',
    whatsappUrl: 'https://wa.me/918925463163',
    location: 'New Perungalathur, Chennai',
    addressTamil:
      'எண்.16, ஜி.எஸ்.டி ரோடு எதிரில், பெருங்களத்தூர் புதிய பெருங்களத்தூர், சென்னை, தமிழ்நாடு – 600063.',
    addressEnglish:
      'No. 16, Opposite GST Road, New Perungalathur, Perungalathur, Chennai, Tamil Nadu 600063, India',
    latitude: 12.901984,
    longitude: 80.094669,
    plusCode: 'W32V+VX3',
    mapsUrl: 'https://www.google.com/maps?q=12.901984,80.094669',
    mapsEmbedUrl:
      'https://www.google.com/maps?q=12.901984,80.094669&z=16&output=embed',
    shopImage: {
      src: '/images/contact/shopwithlocation.webp',
      alt: 'Sri Raja Super Mart storefront in New Perungalathur, Chennai',
    },
    businessHours: [
      { days: 'Monday – Saturday', hours: '7:00 AM – 10:00 PM' },
      { days: 'Sunday', hours: '7:00 AM – 9:00 PM' },
    ],
  },
} as const
