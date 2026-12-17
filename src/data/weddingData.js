/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EDITABLE SAMPLE DATA
 * ─────────────────────────────────────────────────────────────────────────────
 *  Everything on the invitation is driven by this file. The names, date,
 *  venue and wording below are PLACEHOLDERS — replace them with your own.
 *
 *  Tips
 *  • The calendar, countdown-style date lines, weekdays and monogram are all
 *    derived automatically from `wedding.isoDate` (format: YYYY-MM-DD).
 *  • To use a real photograph, drop it into /public/photos/ and set
 *    `photos.couple` to e.g. '/photos/couple.jpg'. Leave it empty ('') and a
 *    hand-illustrated floral medallion placeholder is shown instead.
 *  • Remember to update the <title> / meta description in index.html too.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const weddingData = {
  /* ── The couple ─────────────────────────────────────────────────────────── */
  partnerOne: {
    firstName: 'Manish', // Groom's name
  },
  partnerTwo: {
    firstName: 'Eshika', // Bride's name
  },

  /* ── The big day ────────────────────────────────────────────────────────── */
  wedding: {
    isoDate: '2027-03-14', // Sunday, 14 March 2027
    weddingDate: '2027-03-14', // Keep in sync with isoDate (used by calendar config)
    weddingMonth: 3, // 1-12 (March)
    weddingYear: 2027,
    time: '7:45 PM onwards', // SAMPLE
    venue: 'The Rajmahal Palace', // SAMPLE
    city: 'Jaipur, Rajasthan', // SAMPLE
    cityShort: 'Jaipur',
  },

  /* ── Auspicious opening invocation (shown on the cover & introduction) ──── */
  invocation: '॥ श्री गणेशाय नमः ॥',

  /* ── Opening cover ──────────────────────────────────────────────────────── */
  cover: {
    blessing: 'Shubh Vivah',
    hint: 'Tap the bow to open',
    openedHint: 'Opening…',
  },

  /* ── Hero (revealed behind the curtains) ───────────────────────────────── */
  hero: {
    eyebrow: 'The Wedding Celebration of',
    subtitle: 'Two hearts, one beautiful forever',
    note: 'Scroll down for the invitation',
  },

  /* ── Invitation introduction ────────────────────────────────────────────── */
  intro: {
    eyebrow: 'Together with our families',
    lead: 'we joyfully invite you to celebrate the union of',
    unionLine: 'as we tie the sacred knot in the presence of those we love',
    message:
      'Two souls, two families, one beautiful beginning. With hearts full of love and gratitude, we ask for your blessings as we step into our forever.',
    scrollCue: 'Save the Date',
  },

  /* ── Wedding patrika (interactive booklet) ─────────────────────────────── */
  patrika: {
    coverTitle: 'Wedding Patrika',
    coverSubtitle: 'A humble invitation',
    openHint: 'Tap to open the patrika',
    closeLabel: 'Close patrika',
    prevLabel: 'Previous page',
    nextLabel: 'Next page',
    pages: [
      {
        kicker: 'With divine blessings',
        title: 'Shubh Vivah',
        body:
          'With the blessings of our elders and the grace of the Almighty, we invite you to share in the joy of our wedding celebration.',
        signature: 'The families of Manish & Eshika',
      },
      {
        kicker: 'The auspicious union',
        title: 'Manish weds Eshika',
        body:
          'Your presence and blessings will make our special day even more meaningful as we begin this new chapter together.',
        signature: 'With love and gratitude',
      },
      {
        kicker: 'The celebration',
        title: 'Save the Date',
        body:
          'Join us in Jaipur for an evening of tradition, laughter, music and love as we tie the sacred knot surrounded by those we cherish most.',
        signature: 'We can’t wait to celebrate with you',
      },
    ],
  },

  /* ── Save the Date ──────────────────────────────────────────────────────── */
  saveTheDate: {
    eyebrow: 'Mark your calendar',
    title: 'Save the Date',
    dayLabel: 'The Wedding Day',
    whenLabel: 'When',
    whereLabel: 'Where',
    note: 'Formal invitation to follow',
    // Calendar marker animation: starts here, moves day-by-day to the wedding date.
    // Must be in the same month/year as wedding.isoDate for the displayed calendar.
    markerStartDate: '2027-03-07',
  },

  /* ── Wedding events (each card opens its own detail view) ──────────────── */
  eventsSection: {
    eyebrow: 'The celebrations',
    title: 'Wedding Events',
    note: 'Tap an event to see details and directions',
  },
  events: [
    {
      id: 'mehendi',
      title: 'Mehendi',
      description:
        'An afternoon of henna, laughter and music as intricate mehendi patterns celebrate love and new beginnings.',
      date: '2027-03-12',
      time: '3:00 PM onwards',
      venue: 'The Rajmahal Palace Courtyard',
      address: 'Sardar Patel Marg, C-Scheme, Jaipur, Rajasthan 302001, India',
      dressCode: 'Shades of green & florals',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rajmahal+Palace+RAAS+Jaipur',
      image: '/mehndi.png',
    },
    {
      id: 'haldi',
      title: 'Haldi',
      description:
        'A bright, joyful morning of haldi blessings, turmeric glow, and playful moments with family and friends.',
      date: '2027-03-13',
      time: '10:30 AM onwards',
      venue: 'The Rajmahal Palace Lawns',
      address: 'Sardar Patel Marg, C-Scheme, Jaipur, Rajasthan 302001, India',
      dressCode: 'Yellow & ivory',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rajmahal+Palace+RAAS+Jaipur+Lawns',
      image: '/haldi.png',
    },
    {
      id: 'sangeet',
      title: 'Sangeet',
      description:
        'An evening of music, dance and heartfelt performances as both families come together to celebrate.',
      date: '2027-03-13',
      time: '7:00 PM onwards',
      venue: 'The Royal Ballroom, Jaipur',
      address: 'Tonk Road, Jaipur, Rajasthan 302018, India',
      dressCode: 'Glamorous festive / Indo-western',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Royal+Ballroom+Jaipur+Tonk+Road',
      image: '/sangeet.png',
    },
    {
      id: 'wedding',
      title: 'Wedding',
      description:
        'The sacred wedding ceremony where Manish and Eshika take their vows surrounded by blessings and love.',
      date: '2027-03-14',
      time: '7:45 PM onwards',
      venue: 'The Rajmahal Palace',
      address: 'Sardar Patel Marg, C-Scheme, Jaipur, Rajasthan 302001, India',
      dressCode: 'Traditional Indian formal',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rajmahal+Palace+RAAS+Jaipur',
      image: '/wedding.png',
    },
    {
      id: 'reception',
      title: 'Reception',
      description:
        'A warm evening of dinner, toasts and celebration to bless the newlyweds as they begin their journey together.',
      date: '2027-03-15',
      time: '8:00 PM onwards',
      venue: 'Jai Mahal Palace',
      address: 'Jacob Road, Civil Lines, Jaipur, Rajasthan 302006, India',
      dressCode: 'Evening formal / cocktail Indian',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jai+Mahal+Palace+Jaipur',
      image: '/reception.png',
    },
  ],

  /* ── Photographs (optional) ─────────────────────────────────────────────── */
  photos: {
    // Example: couple: '/photos/couple.jpg'
    couple: '',
    coupleAlt: 'Manish and Eshika',
    // Optional hero portrait (shown after curtain reveal). Leave empty to use the
    // elegant placeholder artwork.
    hero: '/hero.png',
    heroAlt: 'Manish and Eshika together',
  },

  /* ── Background music (optional) ────────────────────────────────────────── */
  // Place an audio file in /public (e.g. public/bg.mp3) and set src below.
  music: {
    src: '/bg.mp3',
    title: 'Wedding music',
    autoplayOnOpen: true,
    loop: true,
  },

  /* ── Closing footer ─────────────────────────────────────────────────────── */
  footer: {
    line: 'With love, we can\'t wait to celebrate with you.',
  },
};

/** Display helpers derived from the data above. */
export const coupleNames = `${weddingData.partnerOne.firstName} & ${weddingData.partnerTwo.firstName}`;
export const coupleMonogram = `${weddingData.partnerOne.firstName.charAt(0)} & ${weddingData.partnerTwo.firstName.charAt(0)}`;
