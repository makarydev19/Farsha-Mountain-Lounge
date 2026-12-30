/**
 * All website copy lives here as { en, ar } pairs.
 *
 * Facts come from the previous site (rules, services, history, socials) and from Farsha's own
 * photos / press clipping. Nothing here is invented. Details we do not have are `null` and marked
 * PLACEHOLDER. They can be filled in from Sanity Studio → "Site settings" without touching code.
 */

export type Locale = 'en' | 'ar'
export type L = { en: string; ar: string }

export const t = (value: L, locale: Locale) => value[locale]
export const localePath = (locale: Locale, path = '') =>
  locale === 'ar' ? `/ar${path}` : path || '/'

export const sectionHref = (locale: Locale, id: string) =>
  locale === 'ar' ? `/ar#${id}` : `/#${id}`

export const links = {
  instagram: 'https://www.instagram.com/farsha_mountain_lounge/',
  facebook: 'https://www.facebook.com/FarshaMountainLounge/',
  /** Search link (not a guessed pin). Override with an exact pin in Sanity → Site settings → mapUrl. */
  maps: 'https://www.google.com/maps/search/?api=1&query=Farsha+Mountain+Lounge+Sharm+El+Sheikh',
  siteBy: 'https://makend.vercel.app/'
}

/** PLACEHOLDER values: unknown, never guessed. Filled from Sanity "Site settings" when present. */
export const placeholders = {
  hours: null as L | null, // PLACEHOLDER: opening hours not published on the old site
  phone: null as string | null, // PLACEHOLDER: no phone number on the old site
  whatsapp: null as string | null // PLACEHOLDER: no WhatsApp on the old site
}

export const brand = {
  name: { en: 'Farsha Mountain Lounge', ar: 'فرشة ماونتن لاونج' },
  slogan: 'إحنا أصل الحكاية',
  sloganEn: 'We are the origin of the story.',
  place: { en: 'Sharm El-Sheikh · Red Sea', ar: 'شرم الشيخ · البحر الأحمر' },
  /** From the Al-Ahram Weekly article ("Nestled in the arms of the Um Al-Sid Hill in Sharm El-Sheikh"). */
  location: {
    en: 'Um El-Sid Hill, Sharm El-Sheikh, South Sinai, Egypt',
    ar: 'تل أم السيد، شرم الشيخ، جنوب سيناء، مصر'
  },
  about: {
    en: 'Farsha brings you along a journey of original antique pieces collected in the years.',
    ar: 'فرشة بتاخدك في رحلة وسط قطع أنتيكات أصلية اتجمعت على مدار السنين.'
  }
}

export const nav: { id: string; label: L }[] = [
  { id: 'story', label: { en: 'The story', ar: 'الحكاية' } },
  { id: 'farsha', label: { en: 'Lounge & Beach', ar: 'الجبل والبحر' } },
  { id: 'walk', label: { en: 'Walk down', ar: 'انزل السلم' } },
  { id: 'notes', label: { en: 'Guest notes', ar: 'كلام الضيوف' } },
  { id: 'find-us', label: { en: 'Find us', ar: 'الطريق لفرشة' } }
]

export const ui = {
  skip: { en: 'Skip to content', ar: 'انتقل للمحتوى' },
  menu: { en: 'Menu', ar: 'القائمة' },
  close: { en: 'Close', ar: 'إغلاق' },
  langSwitch: { en: 'عربي', ar: 'English' },
  langSwitchLabel: { en: 'اقرأ الموقع بالعربي', ar: 'Read the site in English' },
  day: { en: 'Day', ar: 'نهار' },
  night: { en: 'Night', ar: 'ليل' },
  toDay: { en: 'Switch to day', ar: 'حوّل للنهار' },
  toNight: { en: 'Switch to night', ar: 'حوّل لليل' },
  sharmTime: { en: 'in Sharm', ar: 'في شرم' },
  account: { en: 'Guest sign-in', ar: 'دخول الضيوف' },
  signIn: { en: 'Sign in with Google', ar: 'ادخل بحساب جوجل' },
  signOut: { en: 'Sign out', ar: 'خروج' },
  home: { en: 'Back to the hill', ar: 'ارجع للجبل' }
}

export const hero = {
  lineDay: { en: 'Sun on the sand, sea at your feet.', ar: 'شمس ورملة، والبحر تحت رجليك.' },
  lineNight: { en: 'A whole cliff, lit by lanterns.', ar: 'جبل كامل منوّر بالفوانيس.' },
  ctaPrimary: { en: 'Find your way', ar: 'اعرف الطريق' },
  ctaSecondary: { en: 'Instagram', ar: 'إنستجرام' },
  scroll: { en: 'Walk down', ar: 'انزل' }
}

/** Words painted on Farsha's own signs (seen in the photos) + the press headline. */
export const paintedWords: string[] = [
  'We ♥ Life',
  'سلام · Peace',
  'Organised chaos with a twist',
  'أهلاً وسهلاً · Welcome',
  'حارة فرشة',
  'Follow the arrow to Farsha',
  'إحنا أصل الحكاية'
]

export const story = {
  label: { en: 'The story', ar: 'الحكاية' },
  title: { en: 'We are the origin of the story.', ar: 'إحنا أصل الحكاية' },
  press: {
    headline: 'Organised chaos with a twist',
    headlineAr: 'فوضى منظّمة بلمسة مختلفة',
    source: { en: 'Al-Ahram Weekly · 15–28 July 2021', ar: 'الأهرام ويكلي · ١٥–٢٨ يوليو ٢٠٢١' },
    excerpt: {
      en: '“Nestled in the arms of the Um Al-Sid Hill in Sharm El-Sheikh is the Farsha café. Laid back, cosy, and romantic…”',
      ar: '«في حضن تل أم السيد في شرم الشيخ تقع فرشة. مكان هادي ودافي ورومانسي…» (ترجمة)'
    },
    alt: {
      en: 'Al-Ahram Weekly feature page about Farsha, headlined “Organised chaos with a twist”',
      ar: 'صفحة من الأهرام ويكلي عن فرشة بعنوان «فوضى منظمة بلمسة مختلفة»'
    }
  },
  chapters: [
    {
      image: '/assets/IMG3.jpg',
      title: { en: 'Our Origins', ar: 'البداية' },
      body: {
        en: 'Farsha started as a small antique collection nestled in the heart of Sinai, capturing the spirit of Bedouin tradition and desert mystique.',
        ar: 'فرشة بدأت كمجموعة أنتيكات صغيرة في قلب سيناء، شايلة روح التقاليد البدوية وسحر الصحرا.'
      },
      alt: { en: 'Guests on the lantern-lit terraces at night', ar: 'ضيوف على المصاطب المنوّرة بالفوانيس بالليل' }
    },
    {
      image: '/assets/IMG5.jpg',
      title: { en: 'Evolution Over Time', ar: 'مع الوقت' },
      body: {
        en: 'Over the years, we evolved into a one-of-a-kind destination, harmonizing ancient relics with stunning Red Sea views and ambient vibes.',
        ar: 'على مر السنين بقينا مكان مالوش زي، بيجمع بين القطع القديمة ومنظر البحر الأحمر والجو المختلف.'
      },
      alt: { en: 'A covered lounge hung with lamps and full of guests', ar: 'قعدة مغطاة مليانة لمبات وضيوف' }
    },
    {
      image: '/assets/IMG4.jpg',
      title: { en: 'The Farsha Experience', ar: 'تجربة فرشة' },
      body: {
        en: 'Every corner of Farsha tells a story. From handpicked antiques to cozy lounges, our mission is to bring history and hospitality together.',
        ar: 'كل ركن في فرشة بيحكي حكاية. من الأنتيكات اللي اخترناها بإيدينا للقعدات المريحة، هدفنا نجمع التاريخ والضيافة في مكان واحد.'
      },
      alt: { en: 'Brass mosaic lanterns hanging over a bar at night', ar: 'فوانيس نحاس وموزاييك متعلقة فوق البار بالليل' }
    }
  ]
}

export type Rule = { title: L; body: L }

export const farshas = {
  label: { en: 'Two Farshas', ar: 'فرشة الجبل وفرشة البحر' },
  title: { en: 'The cliff by night, the beach by day.', ar: 'الجبل بالليل، والبحر بالنهار.' },
  mountain: {
    name: { en: 'Mountain Lounge', ar: 'ماونتن لاونج' },
    when: { en: 'by night', ar: 'بالليل' },
    intro: {
      en: 'Terraces, caves and stairs cut into the cliff, glowing with lanterns.',
      ar: 'مصاطب وكهوف وسلالم في قلب الجبل، منوّرة بالفوانيس.'
    },
    rulesTitle: { en: 'Mountain Lounge guidelines', ar: 'قواعد ماونتن لاونج' },
    image: '/assets/farshaLounge6.jpg',
    imageAlt: { en: 'Lanterns and painted wood framing the night view from the lounge', ar: 'فوانيس وخشب ملوّن حوالين منظر الليل من اللاونج' },
    rules: [
      {
        title: { en: 'Groups of 8 persons or more', ar: 'مجموعات ٨ أشخاص أو أكتر' },
        body: {
          en: 'All groups of 8 persons or more must reach us through our Instagram or Facebook to check for availability prior to arrival.',
          ar: 'أي مجموعة من ٨ أشخاص أو أكتر لازم تكلمنا على إنستجرام أو فيسبوك علشان نتأكد إن في أماكن قبل ما توصلوا.'
        }
      },
      {
        title: { en: 'Mixed groups & couples only', ar: 'مجموعات مختلطة وأزواج بس' },
        body: {
          en: 'Farsha Mountain Lounge welcomes mixed groups and couples only. No kids are allowed. No pets are allowed.',
          ar: 'فرشة ماونتن لاونج بترحب بالمجموعات المختلطة والأزواج بس. ممنوع الأطفال. ممنوع الحيوانات الأليفة.'
        }
      },
      {
        title: { en: 'Shared tables seating', ar: 'ترابيزات مشتركة' },
        body: {
          en: 'Farsha Mountain Lounge welcomes you on a unique table sharing experience. Please be aware you may be seated next to other customers. No private tables.',
          ar: 'في فرشة بنقعد مع بعض: ممكن تقعد جنب ضيوف تانيين. مفيش ترابيزات خاصة.'
        }
      }
    ] as Rule[]
  },
  beach: {
    name: { en: 'Beach Lounge', ar: 'بيتش لاونج' },
    when: { en: 'by day', ar: 'بالنهار' },
    intro: {
      en: 'Sun beds, straw parasols and painted boats on the Red Sea.',
      ar: 'شيزلونجات وشماسي قش ومراكب ملوّنة على البحر الأحمر.'
    },
    rulesTitle: { en: 'Beach Lounge guidelines', ar: 'قواعد بيتش لاونج' },
    image: '/assets/beachCover.jpg',
    imageAlt: { en: 'Straw parasols and painted boat sun beds on the beach at golden hour', ar: 'شماسي قش ومراكب ملوّنة على البحر وقت الغروب' },
    rules: [
      {
        title: { en: 'Required reservations', ar: 'لازم حجز' },
        body: {
          en: 'Farsha Beach Lounge requires reservations a day in advance to ensure availability of sun beds. Book online right here, or send the day and time you would like on Instagram.',
          ar: 'بيتش لاونج محتاج حجز قبلها بيوم علشان نضمن الشيزلونج. احجز أونلاين من هنا، أو ابعتلنا اليوم والميعاد اللي تحبه على إنستجرام.'
        }
      },
      {
        // Fee as listed on the previous website, to be re-confirmed by Farsha before launch.
        title: { en: 'Entrance fees', ar: 'رسوم الدخول' },
        body: {
          en: 'Adults have an entrance fee of 200 LE per person, towel use included. No entrance fees applied on children.',
          ar: 'رسوم دخول الكبار ٢٠٠ جنيه للفرد شاملة الفوطة. مفيش رسوم على الأطفال.'
        }
      },
      {
        title: { en: 'No outside food or drinks', ar: 'ممنوع الأكل والمشروبات من بره' },
        body: {
          en: 'Farsha offers a variety of fresh juices, cocktails, tea, coffee, shisha, alcoholic and non-alcoholic beverages. For snacks and food we offer nuts, fruit bowls, pizza and burgers.',
          ar: 'فرشة بتقدم عصاير فريش وكوكتيلات وشاي وقهوة وشيشة ومشروبات كحولية وغير كحولية. وفي الأكل عندنا مكسرات وأطباق فاكهة وبيتزا وبرجر.'
        }
      }
    ] as Rule[]
  },
  services: {
    title: { en: 'On the hill', ar: 'عندنا' },
    items: [
      { id: 'bar', label: { en: 'Full Bar', ar: 'بار كامل' } },
      { id: 'outdoor', label: { en: 'Outdoor Seating', ar: 'قعدات في الهوا' } },
      { id: 'waterfront', label: { en: 'Waterfront', ar: 'على البحر' } },
      { id: 'service', label: { en: 'Table Service', ar: 'خدمة على الترابيزة' } }
    ] as const
  }
}

export type GalleryShot = { src: string; caption: L; alt: L; w: number; h: number }

/** Ordered as a walk down the cliff: morning sea → beach → dusk → lanterns. */
export const walk = {
  label: { en: 'Walk down', ar: 'انزل السلم' },
  title: { en: 'From the sun to the lanterns.', ar: 'من الشمس للفوانيس.' },
  hint: { en: 'Keep scrolling: walk down the stairs with the lantern.', ar: 'كمّل نزول، وانزل السلم مع الفانوس.' },
  hintTouch: { en: 'Scroll down the stairs, tap a photo to open it.', ar: 'انزل السلم، ودوس على أي صورة تفتحها.' },
  /** Painted signs nailed between the photos; `at` is the index of the shot they hang above. */
  signs: [
    { at: 2, text: { en: 'Down to the beach', ar: 'على البحر' }, variant: 'driftwood' },
    { at: 6, text: { en: 'Sunset this way', ar: 'المغربية من هنا' }, variant: 'driftwood' },
    { at: 9, text: { en: 'Lanterns this way', ar: 'للفوانيس من هنا' }, variant: 'enamel' }
  ] as { at: number; text: L; variant: 'driftwood' | 'enamel' }[],
  end: { en: 'Bottom of the stairs. Sit down, stay a while.', ar: 'آخر السلم. اقعد وخد راحتك.' },
  /** Lightbox controls. */
  open: { en: 'Open photo', ar: 'افتح الصورة' },
  close: { en: 'Close', ar: 'اقفل' },
  prev: { en: 'Previous photo', ar: 'الصورة اللي قبل' },
  next: { en: 'Next photo', ar: 'الصورة اللي بعد' },
  step: { en: 'Step', ar: 'درجة' },
  shots: [
    { src: '/assets/gallery-9.jpg', w: 4, h: 5, caption: { en: 'Morning over the Red Sea', ar: 'صباح على البحر الأحمر' }, alt: { en: 'A boat on calm blue sea seen from the cliff', ar: 'مركب على بحر أزرق هادي من فوق الجبل' } },
    { src: '/assets/gallery-6.jpg', w: 4, h: 5, caption: { en: 'The beach from the terraces', ar: 'البحر من فوق' }, alt: { en: 'Turquoise water and straw parasols seen from above', ar: 'مية فيروزي وشماسي قش من فوق' } },
    { src: '/assets/Beach3.jpg', w: 1, h: 1, caption: { en: 'We ♥ Life', ar: 'بنحب الحياة' }, alt: { en: 'Hand-painted “We love life” sign with dreamcatchers and boats', ar: 'يافطة مرسومة بالإيد «بنحب الحياة» مع صائد أحلام ومراكب' } },
    { src: '/assets/beach4.jpg', w: 3, h: 4, caption: { en: 'Sun & sea, painted by hand', ar: 'شمس وبحر بخط الإيد' }, alt: { en: 'Driftwood sign painted “Give me the Sun & Sea…”', ar: 'يافطة خشب مكتوب عليها «Give me the Sun & Sea»' } },
    { src: '/assets/gallery-7.jpg', w: 4, h: 5, caption: { en: 'The Farsha sign, by day', ar: 'يافطة فرشة بالنهار' }, alt: { en: 'Metal Farsha letters above the sea with boats', ar: 'حروف فرشة الحديد فوق البحر والمراكب' } },
    { src: '/assets/beachCover.jpg', w: 4, h: 3, caption: { en: 'Golden hour under the parasols', ar: 'الغروب تحت الشماسي' }, alt: { en: 'Straw parasols and boat sun beds at golden hour', ar: 'شماسي قش ومراكب وقت الغروب' } },
    { src: '/assets/gallery-5.jpg', w: 4, h: 5, caption: { en: 'The gate down to the sea', ar: 'البوابة للبحر' }, alt: { en: 'Carved Farsha arch with lanterns, opening to the sea', ar: 'بوابة فرشة المحفورة بالفوانيس على البحر' } },
    { src: '/assets/gallery-4.jpg', w: 4, h: 5, caption: { en: 'Dusk on the cliff', ar: 'المغربية على الجبل' }, alt: { en: 'Crowded lantern terraces at dusk above the sea', ar: 'مصاطب مليانة ناس وفوانيس وقت المغربية' } },
    { src: '/assets/gallery-8.jpg', w: 4, h: 5, caption: { en: 'Blue hour', ar: 'الساعة الزرقا' }, alt: { en: 'Deep blue sea and sky over lit terraces', ar: 'بحر وسما أزرق غامق فوق المصاطب المنوّرة' } },
    { src: '/assets/farshaLounge3.jpg', w: 3, h: 4, caption: { en: 'Lanterns on', ar: 'الفوانيس نوّرت' }, alt: { en: 'Carved wooden gate and brass lanterns under a night sky', ar: 'بوابة خشب محفورة وفوانيس نحاس تحت سما الليل' } },
    { src: '/assets/IMG_0251.jpg', w: 4, h: 3, caption: { en: 'Whirling dervishes & brass', ar: 'دراويش ونحاس' }, alt: { en: 'Whirling dervish figurines among brass trays and antiques', ar: 'تماثيل دراويش وسط صواني نحاس وأنتيكات' } },
    { src: '/assets/gallery-10.jpg', w: 4, h: 5, caption: { en: 'Down the stairs', ar: 'نازلين السلم' }, alt: { en: 'Red-lit stairs leading down under a glowing sign', ar: 'سلم منوّر أحمر نازل تحت يافطة منوّرة' } },
    { src: '/assets/Cover.jpg', w: 2, h: 1, caption: { en: 'The whole cliff, lit', ar: 'الجبل كله منوّر' }, alt: { en: 'Panorama of the cliff lounge glowing red and amber under a stormy sky', ar: 'بانوراما للجبل منوّر أحمر ودهبي تحت سما مغيّمة' } },
    { src: '/assets/gallery-14.jpg', w: 4, h: 5, caption: { en: 'Last lantern', ar: 'آخر فانوس' }, alt: { en: 'A single brass lantern glowing before the lit Farsha letters', ar: 'فانوس نحاس منوّر قدام حروف فرشة' } }
  ] as GalleryShot[]
}

export const notes = {
  label: { en: 'Guest notes', ar: 'كلام الضيوف' },
  title: { en: 'Notes left on the wall', ar: 'رسايل على الحيطة' },
  empty: { en: 'No notes pinned yet. Be the first to leave one.', ar: 'لسه مفيش رسايل. خليك أول واحد يسيب رسالة.' },
  formTitle: { en: 'Leave us a note', ar: 'سيب لنا رسالة' },
  formHint: { en: 'Your review helps others and helps us grow.', ar: 'رأيك بيساعد غيرك وبيساعدنا نكبر.' },
  rating: { en: 'Your rating', ar: 'تقييمك' },
  message: { en: 'Your note', ar: 'رسالتك' },
  messageHint: { en: 'What stayed with you?', ar: 'إيه اللي فضل معاك؟' },
  name: { en: 'Your name', ar: 'اسمك' },
  submit: { en: 'Pin my note', ar: 'علّق رسالتي' },
  sending: { en: 'Pinning…', ar: 'بنعلّق…' },
  success: { en: 'Thank you! Your note will appear once it is approved.', ar: 'شكراً! رسالتك هتظهر بعد الموافقة عليها.' },
  error: { en: "We couldn't pin your note just now. Please try again in a moment.", ar: 'معرفناش نعلّق رسالتك دلوقتي. جرّب تاني بعد شوية.' },
  stars: { en: 'stars', ar: 'نجوم' }
}

export const findUs = {
  label: { en: 'Find us', ar: 'الطريق لفرشة' },
  title: { en: 'Follow the arrow to Farsha.', ar: 'امشي ورا السهم لفرشة.' },
  signs: {
    instagram: { en: 'Instagram', ar: 'إنستجرام' },
    facebook: { en: 'Facebook', ar: 'فيسبوك' },
    maps: { en: 'Google Maps', ar: 'خرائط جوجل' },
    beach: { en: 'Beach bookings', ar: 'حجز البيتش' }
  },
  where: { en: 'Where', ar: 'فين' },
  hours: { en: 'Hours', ar: 'المواعيد' },
  hoursFallback: { en: "Ask us on Instagram for today's hours.", ar: 'اسألنا على إنستجرام عن مواعيد النهارده.' },
  booking: { en: 'Coming as a group?', ar: 'جايين مجموعة؟' },
  bookingBody: {
    en: 'Groups of 8 or more: message us on Instagram or Facebook before you come. Beach sun beds: book a day ahead.',
    ar: 'لو ٨ أشخاص أو أكتر: كلمونا على إنستجرام أو فيسبوك قبل ما تيجوا. شيزلونجات البيتش: الحجز قبلها بيوم.'
  },
  call: { en: 'Call', ar: 'اتصل' },
  whatsapp: { en: 'WhatsApp', ar: 'واتساب' },
  contactTitle: { en: 'Send us a message', ar: 'ابعت لنا رسالة' },
  contactName: { en: 'Your name', ar: 'اسمك' },
  contactEmail: { en: 'Your email', ar: 'إيميلك' },
  contactMessage: { en: 'Your message', ar: 'رسالتك' },
  contactSubmit: { en: 'Send message', ar: 'ابعت الرسالة' },
  contactSending: { en: 'Sending…', ar: 'بنبعت…' },
  contactSuccess: { en: 'Thank you! Your message has been sent.', ar: 'شكراً! رسالتك وصلت.' },
  contactError: {
    en: "Your message didn't go through. Please try again, or message us on Instagram.",
    ar: 'الرسالة موصلتش. جرّب تاني أو كلمنا على إنستجرام.'
  },
  required: { en: 'Please fill in', ar: 'من فضلك اكتب' },
  invalidEmail: { en: 'Please enter a valid email, like name@example.com.', ar: 'اكتب إيميل صحيح، زي name@example.com.' }
}

export const footer = {
  rights: { en: 'Farsha Mountain Lounge. All rights reserved.', ar: 'فرشة ماونتن لاونج. جميع الحقوق محفوظة.' },
  siteBy: { en: 'Site by', ar: 'تصميم وتطوير' },
  follow: { en: 'Follow the story', ar: 'تابع الحكاية' }
}

export const reservations = {
  label: { en: 'Reservations', ar: 'الحجوزات' },
  title: { en: 'Beach Lounge reservations', ar: 'حجز بيتش لاونج' },
  bookIg: { en: 'Book on Instagram', ar: 'احجز على إنستجرام' },
  bookWa: { en: 'Book on WhatsApp', ar: 'احجز على واتساب' },
  metaTitle: { en: 'Beach Lounge reservations', ar: 'حجز بيتش لاونج' },
  tagline: { en: 'Pick a day, grab a sun bed.', ar: 'اختار يومك، والشيزلونج مستنيك.' },
  intro: {
    en: 'No payment and no sign-up. Tell us when you are coming and how many you are, and your sun beds wait for you.',
    ar: 'من غير دفع ومن غير تسجيل. قولنا جاي إمتى وانتوا كام، والشيزلونجات هتستناكم.'
  },
  otherWays: { en: 'Rather send a message?', ar: 'تحب تكلمنا على طول؟' },
  otherWaysBody: {
    en: 'Groups bigger than the form allows, special requests or a change of plans: message us.',
    ar: 'لو مجموعتكم أكبر من اللي في الفورم، أو عندك طلب خاص، أو خطتك اتغيرت: ابعتلنا.'
  }
}

/** Beach booking form (Beach Lounge, /reservations). */
export const booking = {
  formTitle: { en: 'Book the beach', ar: 'احجز البيتش' },
  stepDay: { en: '1. Pick a day', ar: '١. اختار اليوم' },
  stepTime: { en: '2. Pick a time', ar: '٢. اختار الميعاد' },
  stepWho: { en: '3. Who is coming?', ar: '٣. مين جاي؟' },
  prevDays: { en: 'Earlier days', ar: 'أيام قبل كده' },
  nextDays: { en: 'Later days', ar: 'أيام بعد كده' },
  closedDay: { en: 'Closed', ar: 'مقفول' },
  fullDay: { en: 'Full', ar: 'كامل' },
  openDay: { en: 'Open', ar: 'متاح' },
  spotsLeft: { en: '{n} spots left', ar: 'فاضل {n} مكان' },
  oneSpotLeft: { en: 'Last spot', ar: 'آخر مكان' },
  slotFull: { en: 'Full', ar: 'كامل العدد' },
  slotClosed: { en: 'Closed', ar: 'مقفول' },
  slotStarted: { en: 'Already started', ar: 'بدأ خلاص' },
  pickDayFirst: { en: 'Pick a day first, then a time.', ar: 'اختار اليوم الأول وبعدين الميعاد.' },
  dayClosedNote: {
    en: 'Online booking is closed for this day. Pick another day or message us.',
    ar: 'الحجز أونلاين مقفول اليوم ده. اختار يوم تاني أو ابعتلنا.'
  },
  persons: { en: 'Persons', ar: 'عدد الأشخاص' },
  fewer: { en: 'One person less', ar: 'شخص أقل' },
  more: { en: 'One person more', ar: 'شخص زيادة' },
  maxPersonsHint: { en: 'Up to {n} per booking. More? Message us.', ar: 'لحد {n} في الحجز الواحد. أكتر من كده؟ ابعتلنا.' },
  name: { en: 'Your name', ar: 'اسمك' },
  phone: { en: 'Phone (WhatsApp)', ar: 'رقم الموبايل (واتساب)' },
  phoneHint: { en: 'We confirm and reach you here.', ar: 'هنكلمك ونأكد عليك على الرقم ده.' },
  email: { en: 'Email', ar: 'الإيميل' },
  emailHint: { en: 'Your confirmation comes here.', ar: 'تأكيد الحجز هيوصلك هنا.' },
  instagram: { en: 'Instagram profile', ar: 'حساب الإنستجرام' },
  instagramHint: { en: 'Your @username or profile link. We check every request before confirming.', ar: 'اكتب @اسم_الحساب أو لينك البروفايل. بنراجع كل طلب قبل ما نأكده.' },
  note: { en: 'Anything we should know? (optional)', ar: 'في حاجة تحب نعرفها؟ (اختياري)' },
  notePlaceholder: { en: 'A birthday, a boat bed by the water…', ar: 'عيد ميلاد، شيزلونج مركب جنب المية…' },
  signedIn: { en: 'Signed in as {name}: we filled in what we know.', ar: 'انت داخل باسم {name}: كتبنالك اللي نعرفه.' },
  summary: { en: 'Your booking', ar: 'حجزك' },
  submit: { en: 'Send booking request', ar: 'ابعت طلب الحجز' },
  sending: { en: 'Sending…', ar: 'بنبعت…' },
  free: { en: 'No payment now. Entrance fee is paid at the beach.', ar: 'مفيش دفع دلوقتي. رسوم الدخول بتتدفع على البيتش.' },
  loading: { en: 'Checking the sun beds…', ar: 'بنشوف الشيزلونجات…' },
  // Field errors
  errRequired: { en: 'Please fill in {field}.', ar: 'من فضلك اكتب {field}.' },
  errName: { en: 'Please write your name (at least 2 letters).', ar: 'اكتب اسمك (حرفين على الأقل).' },
  errPhone: { en: 'Please enter a phone number we can WhatsApp, like +20 10 1234 5678.', ar: 'اكتب رقم عليه واتساب، زي ٠١٠١٢٣٤٥٦٧٨ أو +20 10 1234 5678.' },
  errEmail: { en: 'Please enter a valid email, like name@example.com. Your confirmation comes here.', ar: 'اكتب إيميل صحيح زي name@example.com. التأكيد هيوصلك عليه.' },
  errInstagram: { en: 'Please enter your Instagram @username or profile link, like @farsha.lounge.', ar: 'اكتب اسم حسابك على إنستجرام أو لينك البروفايل، زي ‎@farsha.lounge.' },
  errDate: { en: 'Please pick a day.', ar: 'من فضلك اختار يوم.' },
  errSlot: { en: 'Please pick a time.', ar: 'من فضلك اختار ميعاد.' },
  errPersons: { en: 'Choose between 1 and {n} persons.', ar: 'اختار من ١ لحد {n} أشخاص.' },
  errNote: { en: 'Please keep the note short and without links.', ar: 'خلي الملاحظة قصيرة ومن غير لينكات.' },
  // Server errors
  errFull: { en: 'That time just filled up. Pick another time or day.', ar: 'الميعاد ده لسه مكمّل. اختار ميعاد أو يوم تاني.' },
  errFullSome: { en: 'Only {n} spots are left at that time. Lower the number or pick another time.', ar: 'فاضل {n} أماكن بس في الميعاد ده. قلّل العدد أو اختار ميعاد تاني.' },
  errClosed: { en: 'Online booking just closed for that day. Pick another day or message us.', ar: 'الحجز أونلاين اتقفل لليوم ده. اختار يوم تاني أو ابعتلنا.' },
  errStarted: { en: 'That time has already started. Pick a later one.', ar: 'الميعاد ده بدأ خلاص. اختار ميعاد بعده.' },
  errDuplicate: { en: 'You already have a booking with this number at that time. See you there!', ar: 'عندك حجز بالرقم ده في نفس الميعاد. مستنيينك!' },
  errTooFast: { en: 'That was quick! Please check your details and press the button again.', ar: 'بسرعة كده؟ راجع بياناتك ودوس تاني.' },
  errRate: { en: 'Too many bookings from this connection. Please try again in a few minutes or message us.', ar: 'حجوزات كتير من نفس الاتصال. جرّب كمان شوية أو ابعتلنا.' },
  errLimit: { en: 'This number has made a lot of bookings today. To book more, message us on Instagram or WhatsApp.', ar: 'الرقم ده عمل حجوزات كتير النهارده. لو عايز تحجز أكتر، ابعتلنا على إنستجرام أو واتساب.' },
  errServer: { en: "We couldn't save your booking just now. Please try again, or book on Instagram or WhatsApp.", ar: 'معرفناش نسجّل حجزك دلوقتي. جرّب تاني، أو احجز على إنستجرام أو واتساب.' },
  // Success
  doneTitle: { en: 'Request sent!', ar: 'طلبك اتبعت!' },
  doneBody: {
    en: 'We’ll check your request and email you as soon as it’s confirmed. Your spots are held meanwhile.',
    ar: 'هنراجع طلبك ونبعتلك إيميل أول ما يتأكد. أماكنك محجوزة لحد كده.'
  },
  doneRef: { en: 'Reference', ar: 'كود الحجز' },
  doneChange: { en: 'Plans changed? Message us on Instagram or WhatsApp with your reference.', ar: 'خطتك اتغيرت؟ ابعتلنا على إنستجرام أو واتساب ومعاك كود الحجز.' },
  bookAnother: { en: 'Book another day', ar: 'احجز يوم تاني' },
  // Cancel link (success screen) and the /reservations/cancel page
  cancelLink: { en: 'Can’t make it? Cancel this booking', ar: 'مش هتقدر تيجي؟ الغي الحجز ده' },
  cancelCopied: { en: 'Link copied', ar: 'اللينك اتنسخ' },
  cancelSave: {
    en: 'Keep the ticket link: you can reopen your ticket, or cancel online until your time starts.',
    ar: 'احفظ لينك التذكرة: تقدر تفتح تذكرتك تاني، أو تلغي أونلاين لحد ما ميعادك يبدأ.'
  },
  // Ticket (success screen, /reservations/ticket, guest email)
  ticketMeta: { en: 'Your beach ticket', ar: 'تذكرة البيتش بتاعتك' },
  ticketTitle: { en: 'Beach ticket', ar: 'تذكرة البيتش' },
  ticketDay: { en: 'Day', ar: 'اليوم' },
  ticketTime: { en: 'Time', ar: 'الميعاد' },
  ticketName: { en: 'Name', ar: 'الاسم' },
  ticketGate: { en: 'Show this ticket at the gate.', ar: 'ورّي التذكرة دي على الباب.' },
  ticketCancelled: { en: 'Cancelled', ar: 'ملغي' },
  ticketDeclined: { en: 'Not confirmed', ar: 'متأكدش' },
  ticketPending: { en: 'Awaiting confirmation', ar: 'مستني التأكيد' },
  ticketPendingNote: { en: 'Not confirmed yet: we’ll email you once it is.', ar: 'لسه متأكدش: هنبعتلك إيميل أول ما يتأكد.' },
  ticketInvalid: { en: 'This ticket link isn’t valid. Check the link, or message us with your reference.', ar: 'لينك التذكرة ده مش صحيح. راجع اللينك، أو ابعتلنا ومعاك كود الحجز.' },
  ticketEmailed: { en: 'We emailed a copy of your request to {email}.', ar: 'بعتنالك نسخة من طلبك على {email}.' },
  ticketLinkCopy: { en: 'Copy ticket link', ar: 'انسخ لينك التذكرة' },
  saveImage: { en: 'Save as image', ar: 'احفظ كصورة' },
  addGoogle: { en: 'Google Calendar', ar: 'تقويم جوجل' },
  addIcs: { en: 'Apple / Outlook calendar', ar: 'تقويم آبل / أوتلوك' },
  cancelMeta: { en: 'Cancel a booking', ar: 'إلغاء حجز' },
  cancelTitle: { en: 'Cancel your booking?', ar: 'تلغي حجزك؟' },
  cancelBody: { en: 'Your sun beds go back to other guests. This can’t be undone.', ar: 'الشيزلونجات هترجع لضيوف تانيين. الإلغاء مينفعش يرجع.' },
  cancelConfirm: { en: 'Yes, cancel it', ar: 'أيوه، الغيه' },
  cancelKeep: { en: 'Keep my booking', ar: 'خلّي الحجز' },
  cancelling: { en: 'Cancelling…', ar: 'بنلغي…' },
  cancelDone: { en: 'Booking cancelled. Thanks for letting us know!', ar: 'الحجز اتلغى. شكراً إنك عرّفتنا!' },
  cancelAlready: { en: 'This booking is already cancelled.', ar: 'الحجز ده متلغي قبل كده.' },
  cancelTooLate: { en: 'This time has already started, so it can’t be cancelled online. Message us instead.', ar: 'الميعاد بدأ خلاص، فمينفعش يتلغي أونلاين. ابعتلنا بدل كده.' },
  cancelInvalid: { en: 'This cancel link isn’t valid. Check the link, or message us with your reference.', ar: 'لينك الإلغاء ده مش صحيح. راجع اللينك، أو ابعتلنا ومعاك كود الحجز.' },
  // Fallback when the booking backend is not configured / unreachable
  offlineTitle: { en: 'Online booking is resting today', ar: 'الحجز أونلاين واخد راحة النهارده' },
  offlineBody: {
    en: 'Book your sun bed a day in advance by sending us a message with the day, time and number of persons.',
    ar: 'احجز الشيزلونج قبلها بيوم: ابعتلنا رسالة فيها اليوم والميعاد وعددكم.'
  },
  comingSoonTitle: { en: 'Online booking is coming soon', ar: 'الحجز أونلاين جاي قريب' },
  comingSoonBody: {
    en: 'Until then, book your sun bed by sending us a message with the day, time and number of persons.',
    ar: 'لحد ما يفتح، احجز الشيزلونج برسالة فيها اليوم والميعاد وعددكم.'
  },
  disabledTitle: { en: 'Online booking is paused', ar: 'الحجز أونلاين متوقف مؤقتاً' }
}

export type LoginError = 'denied' | 'linked' | 'required' | 'unavailable' | 'generic'

export const login = {
  metaTitle: { en: 'Guest sign-in', ar: 'دخول الضيوف' },
  label: { en: 'Guest sign-in', ar: 'دخول الضيوف' },
  title: { en: 'Pull up a cushion.', ar: 'اتفضل، المكان مكانك.' },
  optional: { en: 'Signing in is optional. Come as you are.', ar: 'الدخول مش إجباري. تعالى زي ما انت.' },
  intro: {
    en: 'Guests book sun beds without an account. Sign in with Google or your email only if you want us to remember you.',
    ar: 'تقدر تحجز شيزلونج من غير حساب. ادخل بجوجل أو بإيميلك بس لو عايزنا نفتكرك.'
  },
  cardTitle: { en: 'Sign in, or walk right in', ar: 'ادخل بحسابك، أو اتفضل على طول' },
  or: { en: 'or', ar: 'أو' },
  guest: { en: 'Continue as guest', ar: 'كمّل كضيف' },
  guestHint: { en: 'No account, no password. Just come on in.', ar: 'من غير حساب ولا باسورد. اتفضل على طول.' },
  googleOff: {
    en: 'Google sign-in is resting for now. You can still book and leave notes as a guest.',
    ar: 'الدخول بجوجل واقف دلوقتي. تقدر تحجز وتسيب كلمة كضيف عادي.'
  },
  redirecting: { en: 'Taking you to Google…', ar: 'رايحين على جوجل…' },
  code: {
    orCode: { en: 'or get a code by email', ar: 'أو خد كود على إيميلك' },
    emailLabel: { en: 'Your email', ar: 'إيميلك' },
    send: { en: 'Send me a code', ar: 'ابعتلي كود' },
    codeLabel: { en: 'The 6-digit code', ar: 'الكود (٦ أرقام)' },
    sentTo: { en: 'We emailed it to', ar: 'بعتناه على' },
    verify: { en: 'Sign in', ar: 'ادخل' },
    busy: { en: 'One moment…', ar: 'لحظة…' },
    again: { en: 'Use another email or get a new code', ar: 'إيميل تاني أو كود جديد' },
    wrong: { en: 'That code is wrong or expired. Check it, or get a new one.', ar: 'الكود غلط أو خلص وقته. راجعه أو اطلب كود جديد.' },
    wait: { en: 'A code was just sent. Wait a minute, then try again.', ar: 'لسه باعتين كود. استنى دقيقة وجرّب تاني.' },
    badEmail: { en: 'That email doesn’t look right.', ar: 'الإيميل ده مش مظبوط.' },
    failed: { en: 'We couldn’t send the code. Try again in a moment.', ar: 'مقدرناش نبعت الكود. جرّب تاني كمان شوية.' },
    off: { en: 'Email sign-in is resting for now. You can still book as a guest.', ar: 'الدخول بالإيميل واقف دلوقتي. تقدر تحجز كضيف عادي.' }
  },
  whyTitle: { en: 'Why sign in?', ar: 'ليه تدخل بحسابك؟' },
  perks: [
    { en: 'Book faster next time: your name and email are already there.', ar: 'حجز أسرع المرة الجاية: اسمك وإيميلك جاهزين.' },
    { en: 'Leave a note on the guest wall under your own name.', ar: 'سيب كلمة على حيطة الضيوف باسمك.' },
    {
      en: 'We only keep your email, and we never post anything.',
      ar: 'بنحتفظ بإيميلك بس، ومش هننشر أي حاجة باسمك.'
    }
  ] as L[],
  signedInAs: { en: 'You are signed in as', ar: 'انت داخل باسم' },
  carryOn: { en: 'Carry on', ar: 'كمّل' },
  errorTitle: { en: 'That didn’t work', ar: 'معلش، مظبطتش' },
  errors: {
    denied: {
      en: 'Sign-in was cancelled, so nothing was shared. Try again, or carry on as a guest.',
      ar: 'الدخول اتلغى، ومفيش أي بيانات اتشاركت. جرّب تاني أو كمّل كضيف.'
    },
    linked: {
      en: 'This email is already linked to another way of signing in. Try the account you used before, or carry on as a guest.',
      ar: 'الإيميل ده متسجّل بطريقة دخول تانية. جرّب الحساب اللي دخلت بيه قبل كده، أو كمّل كضيف.'
    },
    required: {
      en: 'That page needs you to sign in first. You can also carry on as a guest.',
      ar: 'الصفحة دي محتاجة تدخل بحسابك الأول. وتقدر كمان تكمّل كضيف.'
    },
    unavailable: {
      en: 'Sign-in isn’t available right now. That’s on us, not you. You can carry on as a guest.',
      ar: 'الدخول مش متاح دلوقتي، والغلط عندنا مش عندك. تقدر تكمّل كضيف.'
    },
    generic: {
      en: 'Sign-in didn’t go through. Please try again, or carry on as a guest.',
      ar: 'الدخول مكملش. جرّب تاني أو كمّل كضيف.'
    }
  } satisfies Record<LoginError, L>,
  photoDay: {
    en: 'Straw parasols and the Red Sea from Farsha Beach Lounge',
    ar: 'شماسي قش والبحر الأحمر من فرشة بيتش لاونج'
  },
  photoNight: {
    en: 'Lantern-lit terraces of Farsha Mountain Lounge at night',
    ar: 'مصاطب فرشة ماونتن لاونج منوّرة بالفوانيس بالليل'
  }
}

export const meta = {
  title: { en: 'Farsha Mountain Lounge · Sharm El-Sheikh', ar: 'فرشة ماونتن لاونج · شرم الشيخ' },
  description: {
    en: 'A cliffside Bedouin-bohemian lounge and beach on the Red Sea in Sharm El-Sheikh: lantern-lit terraces by night, sun beds and painted boats by day. Farsha brings you along a journey of original antique pieces collected in the years.',
    ar: 'فرشة: لاونج وبيتش على جبل أم السيد في شرم الشيخ. مصاطب منوّرة بالفوانيس بالليل، وشيزلونجات ومراكب ملوّنة بالنهار. إحنا أصل الحكاية.'
  }
}
