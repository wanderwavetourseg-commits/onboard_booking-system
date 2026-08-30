// Central localization dictionaries (English + Arabic).
// Structure is identical in both locales; components read values through the
// `t(path)` helper from LocaleContext. Fall back to English if a key is missing.

const en = {
  nav: {
    home: 'Home',
    services: 'Services',
    destinations: 'Destinations',
    packages: 'Packages',
    why: 'Why Onboard',
    reviews: 'Reviews',
    contact: 'Contact',
    backHome: 'Back',
  },

  common: {
    planYourTrip: 'Plan Your Trip',
    explorePackages: 'Explore Packages',
    requestQuote: 'Request a Quote',
    exploreDestination: 'Explore Destination',
    planThisStyle: 'Plan This Style',
    requestThisPackage: 'Request This Package',
    enquireNow: 'Enquire Now',
    askQuestion: 'Ask a Question',
    getQuote: 'Get a Quote',
  },

  hero: {
    badge: 'Dubai · UAE · Worldwide',
    title: 'Your Journey Begins',
    accent: 'Before Takeoff.',
    subtitle:
      'Tailor-made holidays, romantic escapes, group adventures, and complete travel experiences—planned around you.',
    trust: 'Personalized planning · Direct support · Seamless booking',
  },

  heroSearch: {
    destination: 'Destination',
    destinationPlaceholder: 'Where to?',
    dates: 'Travel dates',
    travelers: 'Travelers',
    tripType: 'Trip type',
    selectType: 'Select type',
    cta: 'Find My Trip',
  },

  tripType: {
    customizedTrip: 'Customized Trip',
    groupTour: 'Group Tour',
    honeymoon: 'Honeymoon',
    familyHoliday: 'Family Holiday',
    corporateTravel: 'Corporate Travel',
    luxuryEscape: 'Luxury Escape',
    seasonalPackage: 'Seasonal Package',
    other: 'Other',
  },

  destinations: {
    eyebrow: 'Explore the World',
    heading: 'Where Will You Go Next?',
    description:
      'Discover inspiring destinations or let us create a journey entirely around you.',
    suggested: 'Suggested:',
    dubai: {
      name: 'Dubai',
      country: 'United Arab Emirates',
      duration: '4–7 days',
      category: 'City Escape',
      description:
        'Glittering skyline, desert sunsets, and world-class dining—experience Dubai as a launchpad for your own adventure.',
      alt: 'Dubai skyline at dusk with illuminated skyscrapers',
    },
    turkey: {
      name: 'Turkey',
      country: 'Turkey',
      duration: '7–10 days',
      category: 'Cultural Explorer',
      description:
        'From Istanbul’s bazaars to Cappadocia’s fairy chimneys, journey through landscapes and history that linger with you.',
      alt: 'Cappadocia hot air balloons rising over rocky valleys',
    },
    maldives: {
      name: 'Maldives',
      country: 'Maldives',
      duration: '4–6 days',
      category: 'Honeymoon & Romance',
      description:
        'Turquoise lagoons, overwater villas, and slow sunsets—the island escape where stories of a lifetime begin.',
      alt: 'Overwater villas above a turquoise Maldivian lagoon',
    },
  },

  services: {
    eyebrow: 'What We Do',
    heading: 'Everything You Need, All in One Journey.',
    description:
      'Thoughtful planning across every part of your trip—so you can focus on the experience.',
    customized: {
      title: 'Customized Trips',
      description:
        'A journey shaped around your dates, interests, and budget—so every detail feels like it was designed just for you.',
    },
    group: {
      title: 'Group Tours',
      description:
        'Shared adventures with friends, family, or colleagues—well-planned, well-paced, and worry-free from start to finish.',
    },
    honeymoon: {
      title: 'Honeymoon Packages',
      description:
        'Romantic escapes with the thoughtful touches that make your first journey as a couple truly unforgettable.',
    },
    visa: {
      title: 'Visa & Travel Guidance',
      description:
        'Clear, practical support through the paperwork so you can focus on the experience rather than the process.',
    },
    'flight-hotel': {
      title: 'Flight & Hotel Booking',
      description:
        'Convenient flight and accommodation arrangements that bring your itinerary together in one seamless plan.',
    },
    seasonal: {
      title: 'Seasonal Holiday Packages',
      description:
        'Timely getaways for holidays and long weekends—curated to make the most of your time away.',
    },
  },

  experiences: {
    eyebrow: 'Signature Journeys',
    heading: 'Travel, Your Way.',
    description:
      'From romantic escapes to group adventures, every trip is shaped around the people taking it.',
    signatureLabel: 'Signature Experience',
    honeymoon: {
      title: 'Romantic Honeymoons',
      description: 'Secluded resorts, private dinners, and moments designed for two.',
      alt: 'A candlelit dinner on a private beach at sunset',
    },
    family: {
      title: 'Family Holidays',
      description: 'Kid-friendly stays and activities that keep everyone happy.',
      alt: 'A family enjoying a sunny day beside a pool',
    },
    friends: {
      title: 'Friends & Group Adventures',
      description: 'Group trips that balance flexibility with effortless organization.',
      alt: 'A group of friends hiking a scenic mountain trail',
    },
    corporate: {
      title: 'Corporate Travel',
      description: 'Business trips and team getaways handled with care and precision.',
      alt: 'A modern business traveler boarding a flight',
    },
    luxury: {
      title: 'Luxury Escapes',
      description: 'Elevated stays and exclusive experiences for those who expect more.',
      alt: 'An elegant infinity pool overlooking the ocean',
    },
    culture: {
      title: 'Cultural Experiences',
      description: 'Immersive journeys through heritage, art, and local traditions.',
      alt: 'A colorful traditional market with architectural detail',
    },
  },

  why: {
    eyebrow: 'Why Onboard',
    heading: 'Travel Planning That Feels Effortless.',
    tailored: {
      title: 'Plans Designed Around You',
      description:
        'Your dates, interests, and budget shape every recommendation—never a one-size-fits-all itinerary.',
    },
    direct: {
      title: 'Direct & Responsive',
      description:
        'A real travel planner on the other end, quick to answer questions and adjust details as plans evolve.',
    },
    flexible: {
      title: 'Flexible for Any Group',
      description:
        'Whether it’s a solo escape, a couple, or a large group, we tailor the pace and scale to fit.',
    },
    supported: {
      title: 'Supported Start to Finish',
      description:
        'From your very first idea through the final booking details, we stay with you at every step.',
    },
    cardTitle: 'Effortless',
    cardText: 'Travel planning that feels calm, clear, and completely taken care of.',
  },

  process: {
    eyebrow: 'Simple Process',
    heading: 'From Dream to Departure.',
    description: 'A clear, guided path from your first idea to your confirmed itinerary.',
    steps: [
      {
        number: '01',
        title: 'Share Your Travel Vision',
        description: 'Tell us your destination, dates, preferences, and expected budget.',
      },
      {
        number: '02',
        title: 'Receive Your Personalized Plan',
        description: 'We prepare suitable flights, hotels, experiences, and package options.',
      },
      {
        number: '03',
        title: 'Confirm Your Journey',
        description: 'Review the plan, make adjustments, and finalize your travel details.',
      },
      {
        number: '04',
        title: 'Get Ready to Explore',
        description: 'Receive your confirmed itinerary and prepare for departure.',
      },
    ],
  },

  packages: {
    eyebrow: 'Curated Packages',
    heading: 'Featured Journeys',
    description:
      'A starting point for your next adventure—every package can be tailored to you.',
    pricePlaceholder: 'Customized pricing available',
    note: 'Prefer something entirely unique? We love building trips from scratch.',
    'dubai-city-escape': {
      title: 'Dubai City Escape',
      destination: 'Dubai',
      tripType: 'City Escape',
      days: '4–7 days',
      description:
        'See the city through a local’s lens—iconic landmarks, desert adventures, and time to unwind your own way.',
      inclusions: ['Hotel stay', 'Daily breakfast', 'Transfers'],
      alt: 'Dubai skyline reflecting over the water at night',
    },
    'turkey-adventure': {
      title: 'Turkey Adventure',
      destination: 'Turkey',
      tripType: 'Cultural Explorer',
      days: '7–10 days',
      description:
        'From Istanbul to Cappadocia—an itinerary woven through history, food, and unforgettable landscapes.',
      inclusions: ['Hotels', 'Guided excursions', 'Flights'],
      alt: 'A bustling Istanbul street with historic architecture',
    },
    'maldives-honeymoon': {
      title: 'Maldives Honeymoon',
      destination: 'Maldives',
      tripType: 'Honeymoon & Romance',
      days: '4–6 days',
      description:
        'An overwater retreat made for two—with the little touches that mark the start of your story.',
      inclusions: ['Overwater villa', 'Meals', 'Transfers'],
      alt: 'A serene overwater villa at sunset in the Maldives',
    },
  },

  reviews: {
    eyebrow: 'Reviews',
    heading: 'Journeys Our Travelers Remember.',
    placeholder:
      'Customer reviews will appear here. Share this space with genuine feedback from verified travelers.',
    placeholderNote:
      'We only share genuine feedback from travelers we’ve helped—so this space will be filled as real reviews come in.',
    verified: 'Verified',
  },

  gallery: {
    eyebrow: 'Inspiration',
    heading: 'Follow the Journey.',
    follow: 'Follow @onboard_tours',
    note: 'This gallery is managed manually and is not a live Instagram feed.',
    alts: [
      'A turquoise coastline with white sand',
      'A desert camel caravan at golden hour',
      'A historic palace with elegant domes',
      'A hot air balloon drifting over valleys',
      'An overwater bungalow at sunrise',
      'A bustling street market in warm light',
    ],
  },

  cta: {
    headline: 'Your Next Story Starts Somewhere New.',
    description: 'Tell us where you want to go, and we’ll help shape the experience around you.',
    startPlanning: 'Start Planning',
    chatWhatsApp: 'Chat on WhatsApp',
  },

  form: {
    title: 'Plan Your Trip',
    description: 'Tell us a little about your plans and we’ll shape a journey around you.',
    interestedIn: 'Interested in:',
    fullName: 'Full name',
    email: 'Email address',
    phone: 'Phone number',
    countryCode: 'Country code',
    destination: 'Destination',
    departureCity: 'Departure city',
    travelDates: 'Preferred travel dates',
    adults: 'Adults',
    children: 'Children',
    tripType: 'Trip type',
    budget: 'Estimated budget range',
    contactMethod: 'Preferred contact method',
    additionalReq: 'Additional requirements',
    placeholderName: 'Your name',
    placeholderDestination: 'e.g. Maldives, Turkey, Dubai…',
    placeholderDeparture: 'e.g. Dubai',
    placeholderDates: 'e.g. July 2026, 5 days',
    selectTripType: 'Select trip type',
    selectRange: 'Select range',
    requirementsHint:
      'Anything specific—style of travel, dietary needs, celebrations, accessibility…',
    submitInquiry: 'Submit Inquiry',
    whatsappChat: 'Prefer WhatsApp? Chat now',
    privacyNote: 'We’ll only use your details to plan your trip and reply to your inquiry.',
    sending: 'Sending…',
    closeForm: 'Close form',
    dialogLabel: 'Trip inquiry form',
    errors: {
      name: 'Please enter your full name.',
      phone: 'Please enter your phone number.',
      phoneValid: 'Please enter a valid phone number.',
      email: 'Please enter a valid email address.',
      destination: 'Please enter a destination.',
      travelDates: 'Please enter preferred travel dates.',
      tripType: 'Please select a trip type.',
    },
    successTitle: 'Thank you for reaching out.',
    successBackend: 'Your inquiry has been sent. A travel planner will be in touch shortly.',
    successWhatsApp:
      'We’ve opened WhatsApp to continue your planning. A travel planner will help shape your trip.',
    successNote: 'Your journey is already taking shape.',
    done: 'Done',
  },

  budget: {
    under5k: 'Under AED 5,000',
    '5to10k': 'AED 5,000 – 10,000',
    '10to20k': 'AED 10,000 – 20,000',
    '20to50k': 'AED 20,000 – 50,000',
    above50k: 'Above AED 50,000',
    notSure: 'Not sure yet',
  },

  contactMethod: {
    whatsapp: 'WhatsApp',
    email: 'Email',
    phone: 'Phone Call',
  },

  wa: {
    intro: 'Hello Onboard Tours, I would like to plan a trip.',
    name: 'Name:',
    destination: 'Destination:',
    departureCity: 'Departure city:',
    travelDates: 'Travel dates:',
    adults: 'Adults:',
    children: 'Children:',
    tripType: 'Trip type:',
    budget: 'Estimated budget:',
    requirements: 'Additional requirements:',
    empty: '-',
  },

  footer: {
    description:
      'A UAE-based travel company crafting customized trips, group tours, honeymoons, flights, hotels, and complete travel experiences.',
    navTitle: 'Navigation',
    servicesTitle: 'Services',
    contactTitle: 'Contact',
    languageTitle: 'Language',
    privacyPolicy: 'Privacy Policy',
    termsConditions: 'Terms and Conditions',
    rights: '© {year} Onboard Travel & Tourism. All rights reserved.',
  },

  a11y: {
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mobileMenu: 'Mobile menu',
    switchLanguage: 'Switch language, currently {lang}',
    skipToContent: 'Skip to main content',
    chatWhatsApp: 'Chat with Onboard Tours on WhatsApp',
    whatsApp: 'WhatsApp',
    instagram: 'Instagram',
  },

  language: {
    en: 'English (EN)',
    ar: 'العربية (AR)',
  },

  booking: {
    pageEyebrow: 'Travel Packages',
    allPackagesTitle: 'Explore Our Packages',
    allPackagesSubtitle:
      'Handcrafted journeys across destinations—book directly online with secure payment.',
    loading: 'Loading packages…',
    errorTitle: 'Something went wrong',
    emptyTitle: 'No packages yet',
    emptySubtitle: 'New journeys are being added. Please check back soon.',
    featured: 'Featured',
    demoBadge: 'Demo',
    fromPrice: 'From',
    customPricing: 'Customized pricing',
    viewDetails: 'View details',
    bookNow: 'Book Now',
    soldOut: 'Sold out',
    backToList: 'Back to packages',
    detailAbout: 'About this trip',
    detailIncluded: 'What’s included',
    detailNotIncluded: 'What’s not included',
    detailItinerary: 'Itinerary',
    detailMeeting: 'Meeting point',
    detailNotes: 'Important notes',
    detailCapacity: 'Capacity',
    detailPerTraveler: 'per traveler',
    travelersLeft: 'seats remaining',
    gallery: 'Gallery',
    bookingFormTitle: 'Book this package',
    bookingFormSubtitle: 'Complete your details to reserve, then continue to secure payment.',
    selectedPackage: 'Package',
    fullName: 'Full name',
    email: 'Email address',
    phone: 'Phone number',
    travelers: 'Number of travelers',
    travelDate: 'Preferred travel date',
    notes: 'Optional notes',
    terms: 'I agree to the terms and conditions.',
    privacy: 'I consent to my data being used to process this booking.',
    continuePayment: 'Continue to payment',
    total: 'Total',
    back: 'Back',
    invalidName: 'Please enter your full name.',
    invalidEmail: 'Please enter a valid email address.',
    invalidPhone: 'Please enter your phone number.',
    invalidTravelers: 'Number of travelers must be at least 1.',
    maxTravelers: 'This package allows up to {max} travelers.',
    invalidDate: 'Please choose a valid travel date.',
    pastDate: 'Travel date cannot be in the past.',
    requiredTerms: 'Please accept the terms and conditions.',
    requiredPrivacy: 'Please accept the privacy policy.',
    submitting: 'Preparing your booking…',
    bookingInProgress: 'Redirecting to secure payment…',
    successTitle: 'Thank you — almost there!',
    successSubtitle:
      'Your booking has been received. You will receive a confirmation email once the payment is verified.',
    successReference: 'Booking reference',
    successWhatsApp: 'Questions? Contact us on WhatsApp.',
    cancelledTitle: 'Payment cancelled',
    cancelledSubtitle: 'Your booking was not charged. You can try again whenever you’re ready.',
    cancelledTryAgain: 'Try booking again',
    continueShopping: 'Back to packages',
    errorBooking: 'We could not complete your booking. Please try again.',
    otpSent: 'Verification code sent',
    otpCheckInbox: 'Check your inbox for a 6-digit code.',
    resendOtp: 'Resend code',
    otpLabel: 'Verification code',
    otpSubmit: 'Verify',
    otpInvalid: 'Invalid code',
    securePaymentNote:
      'Secure checkout powered by Stripe. No sensitive card details are stored on this website.',
  },
}

const ar = {
  nav: {
    home: 'الرئيسية',
    services: 'خدماتنا',
    destinations: 'الوجهات',
    packages: 'الباقات',
    why: 'لماذا أونبورد',
    reviews: 'آراء العملاء',
    contact: 'تواصل معنا',
    backHome: 'رجوع',
  },

  common: {
    planYourTrip: 'خطط رحلتك',
    explorePackages: 'استكشف الباقات',
    requestQuote: 'اطلب عرض سعر',
    exploreDestination: 'استكشف الوجهة',
    planThisStyle: 'خطط بهذا الأسلوب',
    requestThisPackage: 'اطلب هذه الباقة',
    enquireNow: 'استفسر الآن',
    askQuestion: 'اسأل سؤالًا',
    getQuote: 'احصل على عرض سعر',
  },

  hero: {
    badge: 'دبي · الإمارات · حول العالم',
    title: 'رحلتك تبدأ',
    accent: 'قبل الإقلاع.',
    subtitle:
      'عطلات مُصمّمة خصيصًا لك، ملاذات رومانسية، مغامرات جماعية، وتجارب سفر متكاملة — كلها مُخطَّطة حولك.',
    trust: 'تخطيط شخصي · دعم مباشر · حجز سلس',
  },

  heroSearch: {
    destination: 'الوجهة',
    destinationPlaceholder: 'إلى أين؟',
    dates: 'تواريخ السفر',
    travelers: 'عدد المسافرين',
    tripType: 'نوع الرحلة',
    selectType: 'اختر النوع',
    cta: 'ابحث عن رحلتي',
  },

  tripType: {
    customizedTrip: 'رحلة مخصصة',
    groupTour: 'رحلة جماعية',
    honeymoon: 'شهر العسل',
    familyHoliday: 'عطلة عائلية',
    corporateTravel: 'سفر أعمال',
    luxuryEscape: 'إجازة فاخرة',
    seasonalPackage: 'باقة موسمية',
    other: 'أخرى',
  },

  destinations: {
    eyebrow: 'استكشف العالم',
    heading: 'إلى أين ستذهب بعد ذلك؟',
    description: 'اكتشف وجهات ملهمة، أو دعنا نصنع لك رحلة تدور بالكامل حولك.',
    suggested: 'المدة المقترحة:',
    dubai: {
      name: 'دبي',
      country: 'الإمارات العربية المتحدة',
      duration: '4–7 أيام',
      category: 'إجازة المدينة',
      description:
        'أفق متلألئ، غروب فوق الصحراء، ومأكولات عالمية المستوى — جرّب دبي منطلقًا لمغامرتك الخاصة.',
      alt: 'أفق دبي عند الغسق مع ناطحات سحاب مضاءة',
    },
    turkey: {
      name: 'تركيا',
      country: 'تركيا',
      duration: '7–10 أيام',
      category: 'وجهة ثقافية',
      description: 'من أسواق إسطنبول إلى مداخن كبادوكيا، عش رحلة عبر مناظر وتاريخ يبقى معك.',
      alt: 'مناطيد هوائية في كبادوكيا فوق الوديان الصخرية',
    },
    maldives: {
      name: 'جزر المالديف',
      country: 'المالديف',
      duration: '4–6 أيام',
      category: 'شهر عسل ورومانسية',
      description:
        'بحيرات فيروزية، فيلات فوق الماء، وغروب هادئ — ملاذ الجزيرة الذي تبدأ فيه قصص العمر.',
      alt: 'فيلات فوق مياه بحيرة فيروزية في المالديف',
    },
  },

  services: {
    eyebrow: 'ماذا نقدم',
    heading: 'كل ما تحتاجه في رحلة واحدة.',
    description: 'تخطيط مدروس لكل جزء من رحلتك — لتتفرغ أنت لتجربة السفر.',
    customized: {
      title: 'رحلات مخصصة',
      description:
        'رحلة تبنى حول مواعيدك واهتماماتك وميزانيتك — ليشعر كل تفصيل وكأنه صُمم خصيصًا لك.',
    },
    group: {
      title: 'جولات جماعية',
      description: 'مغامرات مشتركة مع الأصدقاء والعائلة أو الزملاء — مخطط لها جيدًا ومريحة من البداية إلى النهاية.',
    },
    honeymoon: {
      title: 'باقات شهر العسل',
      description: 'ملاذات رومانسية بلمسات مدروسة تجعل أولى رحلاتكما كزوجين لا تُنسى.',
    },
    visa: {
      title: 'التأشيرات ودعم السفر',
      description: 'دعم واضح وعملي في الأوراق لتتفرغ للتجربة بدلًا من الإجراءات.',
    },
    'flight-hotel': {
      title: 'حجز الطيران والفنادق',
      description: 'ترتيبات طيران وإقامة مريحة تجمع خط سير رحلتك في خطة واحدة سلسة.',
    },
    seasonal: {
      title: 'باقات العطلات الموسمية',
      description: 'رحلات في مواعيدها المثالية للإجازات وعطلات نهاية الأسبوع — لتحقق أقصى استفادة من وقتك.',
    },
  },

  experiences: {
    eyebrow: 'رحلات مميزة',
    heading: 'سافر على طريقتك.',
    description: 'من الملاذات الرومانسية إلى مغامرات المجموعات، كل رحلة تُصاغ حول من يعيشونها.',
    signatureLabel: 'تجربة مميزة',
    honeymoon: {
      title: 'شهر العسل الرومانسي',
      description: 'منتجعات منعزلة وعشاء خاص ولحظات صُممت لاثنين فقط.',
      alt: 'عشاء على ضوء الشموع على شاطئ خاص عند الغروب',
    },
    family: {
      title: 'عطلات عائلية',
      description: 'إقامات وأنشطة مناسبة للأطفال تُسعد الجميع.',
      alt: 'عائلة تستمتع بيوم مشمس بجانب المسبح',
    },
    friends: {
      title: 'مغامرات الأصدقاء والمجموعات',
      description: 'رحلات جماعية توازن بين المرونة والتنظيم السلس.',
      alt: 'مجموعة أصدقاء يتنزهون في مسار جبلي',
    },
    corporate: {
      title: 'سفر الأعمال',
      description: 'رحلات عمل واستراحات فريق تُدار بعناية ودقة.',
      alt: 'مسافر أعمال يستقل طائرة',
    },
    luxury: {
      title: 'إجازات فاخرة',
      description: 'إقامات راقية وتجارب خاصة لمن ينتظرون الأفضل.',
      alt: 'مسبح لا متناهٍ أنيق يطل على المحيط',
    },
    culture: {
      title: 'تجارب ثقافية',
      description: 'رحلات غامرة عبر التراث والفن والتقاليد المحلية.',
      alt: 'سوق تقليدي ملوّن بتفاصيل معمارية',
    },
  },

  why: {
    eyebrow: 'لماذا أونبورد',
    heading: 'تخطيط سفر بلا عناء.',
    tailored: {
      title: 'خطط مصممة حولك',
      description: 'مواعيدك واهتماماتك وميزانيتك تشكل كل توصية — لا مسارات جاهزة تناسب الجميع.',
    },
    direct: {
      title: 'تواصل مباشر وسريع',
      description: 'مخطط سفر حقيقي على الطرف الآخر، جاهز للإجابة وتعديل الخطط فور تطورها.',
    },
    flexible: {
      title: 'مرونة لكل مجموعة',
      description: 'سواء كانت رحلة فردية أو لزوجين أو لمجموعة كبيرة، نناسب الإيقاع والمقياس.',
    },
    supported: {
      title: 'دعم من البداية حتى النهاية',
      description: 'من فكرتك الأولى حتى تفاصيل الحجز النهائية، نبقى معك في كل خطوة.',
    },
    cardTitle: 'بلا عناء',
    cardText: 'تخطيط سفر هادئ وواضح ومُدار بالكامل.',
  },

  process: {
    eyebrow: 'عملية بسيطة',
    heading: 'من الحلم إلى المغادرة.',
    description: 'مسار واضح ومُرتب من فكرتك الأولى إلى خط سيرك المؤكد.',
    steps: [
      {
        number: '01',
        title: 'شارك رؤيتك للسفر',
        description: 'أخبرنا بوجهتك ومواعيدك وتفضيلاتك والميزانية المتوقعة.',
      },
      {
        number: '02',
        title: 'استلم خطتك الشخصية',
        description: 'نُعدّ خيارات مناسبة للطيران والفنادق والتجارب والباقات.',
      },
      {
        number: '03',
        title: 'أكّد رحلتك',
        description: 'راجع الخطة وأجرِ التعديلات وثبّت تفاصيل سفرك.',
      },
      {
        number: '04',
        title: 'استعد للانطلاق',
        description: 'استلم خط سيرك المؤكد واستعد للمغادرة.',
      },
    ],
  },

  packages: {
    eyebrow: 'باقات مختارة',
    heading: 'رحلات مميزة',
    description: 'نقطة انطلاق لمغامرتك القادمة — كل باقة قابلة للتخصيص لتلائمك.',
    pricePlaceholder: 'بأسعار مُصمّمة حسب طلبك',
    note: 'تفضّل شيئًا فريدًا تمامًا؟ نحب بناء رحلات من الصفر.',
    'dubai-city-escape': {
      title: 'إجازة دبي الحضرية',
      destination: 'دبي',
      tripType: 'إجازة المدينة',
      days: '4–7 أيام',
      description: 'شاهد المدينة بعين الخبير — معالم شهيرة، مغامرات صحراوية، ووقت للاسترخاء على طريقتك.',
      inclusions: ['فندق', 'فطور يومي', 'تنقلات'],
      alt: 'أفق دبي ينعكس على الماء ليلًا',
    },
    'turkey-adventure': {
      title: 'مغامرة تركيا',
      destination: 'تركيا',
      tripType: 'وجهة ثقافية',
      days: '7–10 أيام',
      description: 'من إسطنبول إلى كبادوكيا — خط سير منسوج عبر التاريخ والمأكولات والمناظر الخلابة.',
      inclusions: ['فنادق', 'جولات إرشادية', 'طيران'],
      alt: 'شارع مزدحم في إسطنبول بمعمار تاريخي',
    },
    'maldives-honeymoon': {
      title: 'شهر عسل في المالديف',
      destination: 'المالديف',
      tripType: 'شهر عسل ورومانسية',
      days: '4–6 أيام',
      description: 'منتجع فوق الماء صُمم لاثنين — بلمسات تعبّر عن بداية قصتكما.',
      inclusions: ['فيلا فوق الماء', 'وجبات', 'تنقلات'],
      alt: 'فيلا فوق الماء هادئة عند الغروب في المالديف',
    },
  },

  reviews: {
    eyebrow: 'آراء العملاء',
    heading: 'رحلات لا ينسى مسافروها.',
    placeholder: 'ستظهر هنا آراء عملائنا. شاركنا بتعليقات حقيقية من مسافرين موثوقين.',
    placeholderNote:
      'نشارك فقط التقييمات الحقيقية من المسافرين الذين ساعدناهم — لذلك سيمتلئ هذا المكان بمرور الآراء الفعلية.',
    verified: 'موثّق',
  },

  gallery: {
    eyebrow: 'إلهام',
    heading: 'تابع الرحلة.',
    follow: 'تابع @onboard_tours',
    note: 'يُدار هذا المعرض يدويًا وليس خلاصة إنستغرام مباشرة.',
    alts: [
      'ساحل فيروزي برمال بيضاء',
      'قافلة جمال في الصحراء عند الساعة الذهبية',
      'قصر تاريخي بقباب أنيقة',
      'منطاد هوائي يحوم فوق الوديان',
      'كوخ فوق الماء عند شروق الشمس',
      'سوق شعبي مزدحم بضوء دافئ',
    ],
  },

  cta: {
    headline: 'قصتك القادمة تبدأ في مكانٍ جديد.',
    description: 'أخبرنا إلى أين تريد الذهاب، وسنساعدك في صياغة التجربة حولك.',
    startPlanning: 'ابدأ التخطيط',
    chatWhatsApp: 'تحدث عبر واتساب',
  },

  form: {
    title: 'خطط رحلتك',
    description: 'أخبرنا قليلًا عن خططك وسنصوغ رحلتك حولها.',
    interestedIn: 'مهتم بـ:',
    fullName: 'الاسم الكامل',
    email: 'البريد الإلكتروني',
    phone: 'رقم الهاتف',
    countryCode: 'رمز الدولة',
    destination: 'الوجهة',
    departureCity: 'مدينة المغادرة',
    travelDates: 'التواريخ المفضلة للسفر',
    adults: 'البالغون',
    children: 'الأطفال',
    tripType: 'نوع الرحلة',
    budget: 'نطاق الميزانية التقديرية',
    contactMethod: 'طريقة التواصل المفضلة',
    additionalReq: 'متطلبات إضافية',
    placeholderName: 'اسمك',
    placeholderDestination: 'مثال: المالديف، تركيا، دبي…',
    placeholderDeparture: 'مثال: دبي',
    placeholderDates: 'مثال: يوليو 2026، 5 أيام',
    selectTripType: 'اختر نوع الرحلة',
    selectRange: 'اختر النطاق',
    requirementsHint: 'أي شيء محدد — أسلوب السفر، متطلبات غذائية، احتفالات، إمكانية الوصول…',
    submitInquiry: 'إرسال الاستفسار',
    whatsappChat: 'تفضّل واتساب؟ تحدث الآن',
    privacyNote: 'سنستخدم بياناتك فقط لتخطيط رحلتك والرد على استفسارك.',
    sending: 'جارٍ الإرسال…',
    closeForm: 'إغلاق النموذج',
    dialogLabel: 'نموذج الاستفسار عن الرحلة',
    errors: {
      name: 'يرجى إدخال اسمك الكامل.',
      phone: 'يرجى إدخال رقم هاتفك.',
      phoneValid: 'يرجى إدخال رقم هاتف صحيح.',
      email: 'يرجى إدخال بريد إلكتروني صحيح.',
      destination: 'يرجى إدخال الوجهة.',
      travelDates: 'يرجى إدخال التواريخ المفضلة للسفر.',
      tripType: 'يرجى اختيار نوع الرحلة.',
    },
    successTitle: 'شكرًا لتواصلك معنا.',
    successBackend: 'تم إرسال استفسارك. سيتواصل معك مخطط السفر قريبًا.',
    successWhatsApp: 'فتحنا واتساب لمواصلة تخطيطك. سيساعدك مخطط السفر في رسم رحلتك.',
    successNote: 'رحلتك بدأت تتشكل بالفعل.',
    done: 'تم',
  },

  budget: {
    under5k: 'أقل من 5,000 درهم',
    '5to10k': '5,000 – 10,000 درهم',
    '10to20k': '10,000 – 20,000 درهم',
    '20to50k': '20,000 – 50,000 درهم',
    above50k: 'أكثر من 50,000 درهم',
    notSure: 'لست متأكدًا بعد',
  },

  contactMethod: {
    whatsapp: 'واتساب',
    email: 'البريد الإلكتروني',
    phone: 'مكالمة هاتفية',
  },

  wa: {
    intro: 'مرحبًا أونبورد للسفر، أرغب في تخطيط رحلة.',
    name: 'الاسم:',
    destination: 'الوجهة:',
    departureCity: 'مدينة المغادرة:',
    travelDates: 'تواريخ السفر:',
    adults: 'البالغون:',
    children: 'الأطفال:',
    tripType: 'نوع الرحلة:',
    budget: 'الميزانية التقديرية:',
    requirements: 'متطلبات إضافية:',
    empty: '-',
  },

  footer: {
    description:
      'شركة سفر ومقرها الإمارات تصنع رحلات مخصصة وجولات جماعية وشهر عسل وحجوزات طيران وفنادق وتجارب سفر متكاملة.',
    navTitle: 'روابط سريعة',
    servicesTitle: 'خدماتنا',
    contactTitle: 'تواصل معنا',
    languageTitle: 'اللغة',
    privacyPolicy: 'سياسة الخصوصية',
    termsConditions: 'الشروط والأحكام',
    rights: '© {year} أونبورد للسفر والسياحة. جميع الحقوق محفوظة.',
  },

  a11y: {
    openMenu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
    mobileMenu: 'قائمة الجوال',
    switchLanguage: 'تبديل اللغة، الحالية: {lang}',
    skipToContent: 'تخطي إلى المحتوى الرئيسي',
    chatWhatsApp: 'تحدث مع أونبورد عبر واتساب',
    whatsApp: 'واتساب',
    instagram: 'إنستغرام',
  },

  language: {
    en: 'English (EN)',
    ar: 'العربية (AR)',
  },

  booking: {
    pageEyebrow: 'باقات السفر',
    allPackagesTitle: 'استكشف باقاتنا',
    allPackagesSubtitle: 'رحلات مختارة بعناية إلى وجهات متعددة - احجز مباشرة عبر الإنترنت.',
    loading: 'جارٍ التحميل…',
    errorTitle: 'حدث خطأ ما',
    emptyTitle: 'لا توجد باقات بعد',
    emptySubtitle: 'نضيف رحلات جديدة باستمرار. يرجى العودة لاحقاً.',
    featured: 'مميز',
    demoBadge: 'تجريبي',
    fromPrice: 'بدءاً من',
    customPricing: 'تسعيرة مخصصة',
    viewDetails: 'عرض التفاصيل',
    bookNow: 'احجز الآن',
    soldOut: 'نفدت المقاعد',
    backToList: 'العودة إلى الباقات',
    detailAbout: 'عن هذه الرحلة',
    detailIncluded: 'تشمل',
    detailNotIncluded: 'لا تشمل',
    detailItinerary: 'برنامج الرحلة',
    detailMeeting: 'نقطة الالتقاء',
    detailNotes: 'ملاحظات مهمة',
    detailCapacity: 'السعة',
    detailPerTraveler: 'لكل مسافر',
    travelersLeft: 'مقاعد متبقية',
    gallery: 'معرض الصور',
    bookingFormTitle: 'احجز هذه الباقة',
    bookingFormSubtitle: 'أكمل بياناتك للحجز ثم تابع إلى الدفع الآمن.',
    selectedPackage: 'الباقة',
    fullName: 'الاسم الكامل',
    email: 'البريد الإلكتروني',
    phone: 'رقم الهاتف',
    travelers: 'عدد المسافرين',
    travelDate: 'تاريخ السفر المفضل',
    notes: 'ملاحظات (اختياري)',
    terms: 'أوافق على الشروط والأحكام.',
    privacy: 'أوافق على استخدام بياناتي لمعالجة هذا الحجز.',
    continuePayment: 'متابعة إلى الدفع',
    total: 'الإجمالي',
    back: 'رجوع',
    invalidName: 'يرجى إدخال اسمك الكامل.',
    invalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
    invalidPhone: 'يرجى إدخال رقم هاتفك.',
    invalidTravelers: 'يجب أن يكون عدد المسافرين 1 على الأقل.',
    maxTravelers: 'تسمح هذه الباقة بحد أقصى {max} من المسافرين.',
    invalidDate: 'يرجى اختيار تاريخ سفر صحيح.',
    pastDate: 'لا يمكن أن يكون تاريخ السفر في الماضي.',
    requiredTerms: 'يرجى قبول الشروط والأحكام.',
    requiredPrivacy: 'يرجى قبول سياسة الخصوصية.',
    submitting: 'جارٍ تجهيز حجزك…',
    bookingInProgress: 'جارٍ التحويل إلى الدفع الآمن…',
    successTitle: 'شكراً لك — وصلنا تقريباً!',
    successSubtitle: 'تم استلام حجزك. ستتلقى رسالة تأكيد بعد التحقق من الدفع.',
    successReference: 'رقم الحجز',
    successWhatsApp: 'لديك أسئلة؟ تواصل معنا عبر واتساب.',
    cancelledTitle: 'تم إلغاء الدفع',
    cancelledSubtitle: 'لم يتم خصم أي مبلغ. يمكنك المحاولة مرة أخرى في أي وقت.',
    cancelledTryAgain: 'حاول الحجز مجدداً',
    continueShopping: 'العودة إلى الباقات',
    errorBooking: 'تعذر إتمام حجزك. يرجى المحاولة مرة أخرى.',
    otpSent: 'تم إرسال رمز التحقق',
    otpCheckInbox: 'تحقق من بريدك لاستلام رمز من 6 أرقام.',
    resendOtp: 'إعادة إرسال الرمز',
    otpLabel: 'رمز التحقق',
    otpSubmit: 'تحقق',
    otpInvalid: 'رمز غير صالح',
    securePaymentNote: 'دفع آمن عبر Stripe. لا تُخزن بيانات بطاقتك على هذا الموقع.',
  },
}

export const translations = { en, ar }