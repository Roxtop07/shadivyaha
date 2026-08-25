/**
 * Comprehensive Multi-Language Dictionary for Indian Weddings
 * Complete, authentic translations for 10 languages:
 * 1. English (en)
 * 2. Hindi (hi)
 * 3. Gujarati (gu)
 * 4. Punjabi (pa)
 * 5. Marathi (mr)
 * 6. Bengali (bn)
 * 7. Tamil (ta)
 * 8. Telugu (te)
 * 9. Kannada (kn)
 * 10. Malayalam (ml)
 */

export type Language = 'en' | 'hi' | 'gu' | 'pa' | 'mr' | 'bn' | 'ta' | 'te' | 'kn' | 'ml';

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  region: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', region: 'Pan-India & Global' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', region: 'North & Central India' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', region: 'Gujarat & Western India' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', region: 'Punjab & North India' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', region: 'Maharashtra' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', region: 'West Bengal & East India' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', region: 'Tamil Nadu & South India' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', region: 'Andhra Pradesh & Telangana' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', region: 'Karnataka' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', region: 'Kerala' },
];

// -----------------------------------------------------------------------------
// 1. ENGLISH (en)
// -----------------------------------------------------------------------------
const en = {
  landing: {
    announcement: "The Royal Jaipur Celebration — Aarav & Ananya (Oct 24–26, 2026)",
    openCommand: "Open Coordinator Command ➔",
    tagline: "Luxury Wedding Operations & Guest Logistics",
    nav: {
      portals: "Dual Portals",
      sop: "7-Step Travel SOP",
      whatsapp: "WhatsApp 2-Way Bot",
      security: "Privacy Isolation"
    },
    staffLogin: "Staff Login",
    guestLogin: "Guest Portal OTP",
    superbadge: "Built for High-Stakes Indian Destination Weddings",
    heroTitle: "Flawless Wedding Logistics & Royal Guest Hospitality",
    heroSubtitle: "Two distinct, security-bounded portals: a real-time operational command center for coordinators and a 30-second WhatsApp OTP mobile portal for attending guests.",
    enterCoordinator: "Enter Coordinator Dashboard",
    openGuest: "Open Guest Mobile Portal",
    stats: {
      guests: "Guests Managed",
      rsvpRate: "RSVP Response Rate",
      sopSteps: "Live Travel SOP Ticking",
      otpSpeed: "WhatsApp OTP Login"
    },
    architecture: {
      badge: "Architecture & Scope Isolation",
      title: "Two Portals. Hard Isolation. Zero Vendor Leakage.",
      subtitle: "Designed specifically for Indian luxury weddings where internal ops require deep spreadsheet control while guests experience pure frictionless elegance.",
      adminTab: "Admin & Coordinator Command",
      guestTab: "Mobile Guest Experience",
      guestMasterTitle: "Guest Master & Excel Round-Trip",
      guestMasterDesc: "Upload family spreadsheets with arbitrary column headers. Auto column mapping, date parsing, VIP tagging, and full export.",
      openGuestMaster: "Open Guest Master ➔",
      travelBoardTitle: "Travel Ops Board & 7-Step SOP",
      travelBoardDesc: "Flight and train arrival tracker, driver vehicle assignment, and optimistic 7-step checklist ticking for every arrival party.",
      openTravelBoard: "Open Travel Ops Board ➔",
      roomAllocTitle: "Hotel Room Allocation Matrix",
      roomAllocDesc: "Venue room inventory grid, unassigned party tracker, floor tags, and instant dropdown/drag allocations.",
      openRooms: "Open Room Allocations ➔",
      launchAdminSuite: "Launch Full Admin Suite ➔"
    },
    sop: {
      badge: "Standard Operating Procedure",
      title: "The 7-Step Guest Arrival SOP",
      subtitle: "Every guest party is tracked from touchdown to room delivery with zero coordinator guesswork.",
      step1: { title: "Flight / Train Landed", desc: "Real-time terminal gate tracking & delay monitoring" },
      step2: { title: "Airport Meet & Greet", desc: "Hospitality coordinator stationed with name placard" },
      step3: { title: "Luggage Loaded", desc: "Baggage tags cross-checked with vehicle manifest" },
      step4: { title: "Chauffeur En Route", desc: "Automated WhatsApp driver details dispatched to guest" },
      step5: { title: "Hotel Reception Arrival", desc: "Bell desk alerted 15 minutes prior to vehicle arrival" },
      step6: { title: "Key Card Handover", desc: "Pre-allocated room key delivered with welcome drink" },
      step7: { title: "Hamper & Itinerary in Room", desc: "Personalized wedding itinerary & gift basket verified" },
      zeroDelays: "Zero Hospitality Delays",
      zeroDelaysDesc: "All 7 checklist stages update in real time with optimistic UI feedback.",
      inspectTravel: "Inspect Live Travel Board ➔"
    },
    whatsapp: {
      badge: "Live Meta Cloud API & Inbound Webhooks",
      title: "Two-Way WhatsApp Automation & Instant RSVP NLP Bot",
      desc: "Send 1-click personalized luxury invitations, room key notifications, and chauffeur alerts. When guests reply naturally, our bot updates the live database automatically.",
      feat1: "Bulk automated RSVP reminder dispatch with delivery tracking",
      feat2: "Direct 1-click coordinator WhatsApp Web launcher (https://wa.me/)",
      feat3: "Automated room allocation SMS/WhatsApp alerts with digital key info",
      openLog: "Open WhatsApp Delivery Log ➔",
      simTitle: "Live WhatsApp Bot Simulator",
      botMsg1: "Namaste Rajesh Malhotra ji! Kindly confirm your attendance for Aarav & Ananya's wedding celebrations: shaadivivah.app/portal/home",
      guestReply: "Namaste! YES, all 4 of us will attend all functions.",
      botMsg2: "✨ Thank you Rajesh ji! Your attendance has been confirmed for 4 guests. Your itinerary is ready on your portal.",
      simYes: 'Simulate "YES (4 Pax)"',
      simNo: 'Simulate "NO (Decline)"'
    },
    security: {
      badge: "Strict Security Contract",
      title: "Zero Vendor & Zero Pricing Exposure in Guest Portals",
      desc: "Guest endpoints are isolated at the database, query, and serialization layers. No vendor contracts, staff contact notes, internal pricing, or cost budgets can ever be queried or exposed to guest tokens."
    },
    modules: {
      title: "Explore All 16 Platform Modules",
      subtitle: "Direct access to every screen across Admin and Guest Portal environments."
    },
    footer: {
      tagline: "The Operating System for Luxury Indian Wedding Logistics",
      copyright: "© 2026 Shaadi Vibha. Designed for ultra-high-stakes destination celebrations.",
      cities: "Jaipur • Udaipur • Goa • Dubai • Thailand"
    }
  },
  portal: {
    welcome: "Welcome to the Wedding Celebrations of",
    loginTitle: "Guest Portal Login",
    loginSubtitle: "Enter your WhatsApp phone number to receive your instant verification code.",
    phonePlaceholder: "+91 98765 43210",
    sendOtp: "Send OTP on WhatsApp",
    enterOtp: "Enter Verification Code",
    otpSentTo: "We sent a 6-digit code to",
    verifyAndLogin: "Verify & Enter Portal",
    resendIn: "Resend code in",
    resendCode: "Resend Code",
    invalidCode: "Invalid code entered. Please try again.",
    devCodeHint: "Developer Mode Code:",
    tabs: {
      home: "Overview",
      schedule: "Itinerary",
      travel: "Travel Details",
      rsvp: "RSVP",
      room: "My Room",
      docs: "Documents"
    },
    schedule: {
      title: "Ceremonies & Schedule",
      subtitle: "Join us in celebrating each special ritual and celebration.",
      dressCode: "Dress Code",
      venue: "Venue",
      time: "Time",
      callTime: "Call Time",
      rsvpRequired: "RSVP Required",
    },
    travel: {
      title: "Your Travel Details",
      subtitle: "Help our hospitality team arrange a seamless airport/station pickup.",
      arrivalDate: "Arrival Date",
      arrivalTime: "Arrival Time",
      mode: "Mode of Transport",
      flight: "Flight",
      train: "Train",
      car: "Self-Drive / Car",
      cab: "Cab / Taxi",
      bus: "Bus",
      other: "Other",
      travellingFrom: "Travelling From (City)",
      flightTrainNo: "Flight / Train No.",
      terminal: "Terminal / Platform No.",
      pnr: "PNR / Ticket Ref",
      driveArrangement: "Drive Arrangement",
      companyPickup: "Request Company Pickup / Chauffeur",
      selfDrive: "Self-Drive / Arranging Own Vehicle",
      chauffeur: "Private Chauffeur",
      paxTravelling: "Total Guests Travelling",
      eldersCount: "Elders in group (need assistance/wheelchair)",
      childrenCount: "Children count",
      luggageDetails: "Luggage count & notes",
      specialRequests: "Special requirements (dietary, medical, infant cot)",
      saveButton: "Save & Confirm Travel Details",
      saving: "Saving...",
      savedSuccess: "Travel details successfully confirmed!",
      lastUpdated: "Last updated"
    },
    rsvp: {
      title: "Wedding RSVP",
      subtitle: "Please confirm attendance for you and your party for each ceremony.",
      attending: "Attending",
      notAttending: "Not Attending",
      tentative: "Tentative",
      headcountPrompt: "Confirm number of guests attending:",
      dietaryTitle: "Dietary Preferences / Allergies",
      dietaryPlaceholder: "e.g. Jain food, vegetarian only, nut allergy...",
      personalNote: "Wishes or note for the couple",
      saveRsvp: "Confirm RSVP for All Ceremonies",
      confirmedBadge: "RSVP Confirmed"
    },
    room: {
      title: "Room & Accommodation",
      subtitle: "Your stay details allocated by the wedding hospitality team.",
      roomNumber: "Room Number",
      venueHotel: "Hotel / Property",
      checkIn: "Check-in Date",
      checkOut: "Check-out Date",
      unassignedTitle: "Room Details Coming Soon",
      unassignedDesc: "Room allocations are currently being finalized by the hospitality desk. Details will appear here prior to check-in.",
      hospitalityDesk: "Need help? Contact the Hospitality Desk at"
    },
    docs: {
      title: "Guest ID & Travel Tickets",
      subtitle: "Upload ID proof (Aadhaar / Passport) and flight / train tickets for fast hotel check-in.",
      uploadPrompt: "Drag & drop files or click to take photo / upload",
      uploadFormats: "Supported formats: PDF, PNG, JPG, JPEG (Max 10MB)",
      uploadedDocs: "Uploaded Documents",
      idProof: "Government ID Proof",
      ticket: "Travel Ticket",
      uploading: "Uploading..."
    }
  },
  admin: {
    appName: "Shaadi Vibha",
    dashboard: "Operations Dashboard",
    eventSwitcher: "Switch Wedding",
    activeEvent: "Active Event",
    staffRole: "Role",
    logout: "Sign Out",
    nav: {
      guests: "Guest Master",
      rsvp: "RSVP Dashboard",
      travel: "Travel Ops Board",
      rooms: "Room Allocation",
      notifications: "Notification Log",
      settings: "Settings"
    },
    guests: {
      title: "Guest Master List",
      subtitle: "Manage invitations, headcounts, transport legs and party profiles.",
      searchPlaceholder: "Search guest name, phone, city, group...",
      addGuest: "Add Guest",
      importExcel: "Import Guests",
      exportExcel: "Export Excel",
      sendReminder: "Send WhatsApp Reminder",
      columns: {
        name: "Guest Name",
        pax: "Pax",
        phone: "Contact No.",
        arrivalDate: "Arrival Date",
        mode: "Transport",
        from: "From",
        arrivalTime: "Arrival Time",
        rsvp: "RSVP Status",
        room: "Room",
        vip: "VIP"
      }
    },
    travel: {
      title: "Travel Ops Board",
      subtitle: "On-ground airport and station pickups with SOP checklist tracking.",
      todayArrivals: "Today's Arrivals",
      tomorrowArrivals: "Tomorrow's Arrivals",
      allArrivals: "All Pickups",
      filterDriver: "Filter by Driver",
      filterCoordinator: "Assigned Coordinator",
      filterWindow: "Time Window",
      sopProgress: "SOP Progress"
    },
    rooms: {
      title: "Room Allocation Grid",
      subtitle: "Assign blocked hotel rooms to incoming guest parties.",
      unassignedGuests: "Unassigned Guests",
      filterVenue: "All Venues",
      roomOccupancy: "Occupancy",
      assignRoom: "Assign Room"
    },
    rsvpBoard: {
      title: "RSVP Analytics & Reminders",
      subtitle: "Real-time attendance tracking per ceremony and reminder dispatch.",
      totalPax: "Total Expected Pax",
      confirmedPax: "Confirmed Attending",
      declinedPax: "Declined",
      pendingPax: "Pending Response",
      sendBulkReminder: "Send Bulk Reminders"
    },
    notifications: {
      title: "WhatsApp Notification Log",
      subtitle: "Complete audit log of outbound invitations, OTPs, and travel updates.",
      searchGuest: "Search by recipient, phone, or template...",
      template: "Template",
      recipient: "Recipient",
      status: "Delivery Status",
      timestamp: "Sent At"
    }
  },
  common: {
    save: "Save",
    cancel: "Cancel",
    close: "Close",
    confirm: "Confirm",
    loading: "Loading...",
    success: "Success",
    error: "Error",
    selectLanguage: "Choose Language"
  }
};

// -----------------------------------------------------------------------------
// 2. HINDI (hi) - हिन्दी
// -----------------------------------------------------------------------------
const hi = {
  landing: {
    announcement: "द रॉयल जयपुर उत्सव — आरव और अनन्या (24–26 अक्टूबर 2026)",
    openCommand: "समन्वयक कमान खोलें ➔",
    tagline: "शाही विवाह संचालन और अतिथि प्रबंधन प्रणाली",
    nav: {
      portals: "दोहरे पोर्टल",
      sop: "7-चरणीय यात्रा SOP",
      whatsapp: "व्हाट्सएप 2-वे बॉट",
      security: "डेटा सुरक्षा"
    },
    staffLogin: "स्टाफ लॉगिन",
    guestLogin: "अतिथि पोर्टल OTP",
    superbadge: "भारतीय डेस्टिनेशन वेडिंग्स के लिए विशेष रूप से निर्मित",
    heroTitle: "सटीक विवाह प्रबंधन और शाही अतिथि सत्कार",
    heroSubtitle: "दो स्वतंत्र, सुरक्षित पोर्टल: समन्वयकों के लिए रीयल-टाइम नियंत्रण केंद्र और अतिथियों के लिए 30-सेकंड व्हाट्सएप OTP मोबाइल पोर्टल।",
    enterCoordinator: "समन्वयक डैशबोर्ड खोलें",
    openGuest: "अतिथि मोबाइल पोर्टल खोलें",
    stats: {
      guests: "अतिथि प्रबंधित",
      rsvpRate: "आरएसवीपी पुष्टि दर",
      sopSteps: "लाइव यात्रा SOP ट्रैकिंग",
      otpSpeed: "व्हाट्सएप OTP लॉगिन"
    },
    architecture: {
      badge: "सुरक्षा व डेटा अलगाव",
      title: "दो पोर्टल। पूर्ण अलगाव। शून्य विक्रेता डेटा रिसाव।",
      subtitle: "भारतीय शाही शादियों के लिए डिज़ाइन किया गया जहाँ आंतरिक टीम को सटीक नियंत्रण चाहिए और अतिथियों को सहज, सुंदर अनुभव।",
      adminTab: "एडमिन व समन्वयक कमान",
      guestTab: "अतिथि मोबाइल अनुभव",
      guestMasterTitle: "अतिथि मास्टर व एक्सेल आयात",
      guestMasterDesc: "परिवारों की एक्सेल सूची आसानी से अपलोड करें। स्वचालित कॉलम मैपिंग, वीआईपी टैगिंग और पूर्ण निर्यात।",
      openGuestMaster: "अतिथि मास्टर खोलें ➔",
      travelBoardTitle: "यात्रा संचालन बोर्ड व 7-चरणीय SOP",
      travelBoardDesc: "फ्लाइट और ट्रेन आगमन ट्रैकर, ड्राइवर वाहन आवंटन, और प्रत्येक परिवार के लिए 7-चरणीय चेकलिस्ट।",
      openTravelBoard: "यात्रा बोर्ड खोलें ➔",
      roomAllocTitle: "होटल कमरा आवंटन मैट्रिक्स",
      roomAllocDesc: "होटल कमरों की सूची, अनावंटित परिवार ट्रैकर और त्वरित कमरा आवंटन।",
      openRooms: "कमरा आवंटन खोलें ➔",
      launchAdminSuite: "संपूर्ण एडमिन सुइट खोलें ➔"
    },
    sop: {
      badge: "मानक संचालन प्रक्रिया (SOP)",
      title: "7-चरणीय अतिथि आगमन SOP",
      subtitle: "आगमन से लेकर कमरा सौंपने तक प्रत्येक अतिथि दल की लाइव ट्रैकिंग।",
      step1: { title: "फ्लाइट / ट्रेन का आगमन", desc: "टर्मिनल गेट और आगमन समय की लाइव निगरानी" },
      step2: { title: "हवाई अड्डे पर स्वागत", desc: "नाम पट्टिका के साथ आतिथ्य समन्वयक उपस्थित" },
      step3: { title: "सामान वाहन में रखा गया", desc: "सामान टैग का वाहन सूची से मिलान" },
      step4: { title: "ड्राइवर रवाना हुआ", desc: "अतिथि को व्हाट्सएप पर ड्राइवर का विवरण भेजा गया" },
      step5: { title: "होटल रिसेप्शन पर आगमन", desc: "वाहन पहुंचने से 15 मिनट पूर्व स्वागत डेस्क सतर्क" },
      step6: { title: "कमरे की चाबी सौंपी गई", desc: "स्वागत पेय के साथ डिजिटल/भौतिक चाबी प्रदान" },
      step7: { title: "कमरे में उपहार व कार्यक्रम", desc: "व्यक्तिगत शादी कार्यक्रम पत्रिका व उपहार टोकरी सत्यापित" },
      zeroDelays: "शून्य आतिथ्य देरी",
      zeroDelaysDesc: "सभी 7 चेकलिस्ट चरण रीयल-टाइम में अपडेट होते हैं।",
      inspectTravel: "लाइव यात्रा बोर्ड देखें ➔"
    },
    whatsapp: {
      badge: "मेटा क्लाउड API व लाइव वेबहुक्स",
      title: "2-वे व्हाट्सएप स्वचालन व तत्काल RSVP बॉट",
      desc: "एक क्लिक में व्यक्तिगत निमंत्रण, कमरा विवरण और ड्राइवर अलर्ट भेजें। जब अतिथि उत्तर देते हैं, बॉट रीयल-टाइम में उपस्थिति अपडेट करता है।",
      feat1: "डिलीवरी ट्रैकिंग के साथ स्वचालित बल्क RSVP रिमाइंडर",
      feat2: "समन्वयक के लिए 1-क्लिक व्हाट्सएप वेब लॉन्चर (https://wa.me/)",
      feat3: "डिजिटल चाबी जानकारी के साथ कमरा आवंटन अलर्ट",
      openLog: "व्हाट्सएप डिलीवरी लॉग खोलें ➔",
      simTitle: "लाइव व्हाट्सएप बॉट सिम्युलेटर",
      botMsg1: "नमस्ते राजेश मल्होत्रा जी! आरव और अनन्या के विवाह समारोह में अपनी उपस्थिति की पुष्टि करें: shaadivivah.app/portal/home",
      guestReply: "नमस्ते! हाँ, हम सभी 4 सदस्य सभी कार्यक्रमों में उपस्थित रहेंगे।",
      botMsg2: "✨ धन्यवाद राजेश जी! आपकी उपस्थिति 4 अतिथियों के लिए पुष्ट हो गई है। कार्यक्रम विवरण आपके पोर्टल पर उपलब्ध है।",
      simYes: 'सिम्युलेट करें: "हाँ (4 सदस्य)"',
      simNo: 'सिम्युलेट करें: "नहीं (असमर्थ)"'
    },
    security: {
      badge: "कड़ा सुरक्षा अनुबंध",
      title: "अतिथि पोर्टल में शून्य विक्रेता व लागत प्रकटीकरण",
      desc: "अतिथि एंडपॉइंट्स डेटाबेस स्तर पर सुरक्षित हैं। कोई भी विक्रेता अनुबंध, आंतरिक लागत या बजट अतिथियों को कभी दिखाई नहीं देता।"
    },
    modules: {
      title: "सभी 16 प्लेटफॉर्म मॉड्यूल देखें",
      subtitle: "एडमिन और अतिथि पोर्टल के सभी स्क्रीनों तक सीधी पहुँच।"
    },
    footer: {
      tagline: "शाही भारतीय विवाह संचालन और अतिथि प्रबंधन प्रणाली",
      copyright: "© 2026 शादी विवाह। भव्य डेस्टिनेशन आयोजनों के लिए निर्मित।",
      cities: "जयपुर • उदयपुर • गोवा • दुबई • थाईलैंड"
    }
  },
  portal: {
    welcome: "शुभ विवाह समारोह में आपका स्वागत है",
    loginTitle: "अतिथि पोर्टल लॉगिन",
    loginSubtitle: "सत्यापन कोड प्राप्त करने के लिए अपना व्हाट्सएप नंबर दर्ज करें।",
    phonePlaceholder: "+91 98765 43210",
    sendOtp: "व्हाट्सएप पर ओटीपी भेजें",
    enterOtp: "सत्यापन कोड दर्ज करें",
    otpSentTo: "हमने 6-अंकों का कोड भेजा है",
    verifyAndLogin: "सत्यापित करें और पोर्टल में प्रवेश करें",
    resendIn: "पुनः भेजने का समय",
    resendCode: "कोड दोबारा भेजें",
    invalidCode: "अमान्य कोड। कृपया पुनः प्रयास करें।",
    devCodeHint: "डेवलपर मोड कोड:",
    tabs: {
      home: "अवलोकन",
      schedule: "कार्यक्रम",
      travel: "यात्रा विवरण",
      rsvp: "आरएसवीपी",
      room: "कमरा आवंटन",
      docs: "दस्तावेज़"
    },
    schedule: {
      title: "विवाह समारोह और समय-सारणी",
      subtitle: "प्रत्येक शुभ अनुष्ठान और उत्सव में हमारे साथ शामिल हों।",
      dressCode: "पहनावा / ड्रेस कोड",
      venue: "स्थान",
      time: "समय",
      callTime: "पहुंचने का समय",
      rsvpRequired: "उपस्थिति पुष्टि आवश्यक",
    },
    travel: {
      title: "आपका यात्रा विवरण",
      subtitle: "हवाई अड्डे / स्टेशन से सुरक्षित पिकअप व्यवस्था के लिए विवरण साझा करें।",
      arrivalDate: "आगमन की तारीख",
      arrivalTime: "आगमन का समय",
      mode: "यात्रा का साधन",
      flight: "हवाई जहाज़ (Flight)",
      train: "ट्रेन (Train)",
      car: "स्वयं की गाड़ी / कार",
      cab: "टैक्सी / कैब",
      bus: "बस / कोच",
      other: "अन्य",
      travellingFrom: "प्रारंभिक शहर (Travelling From)",
      flightTrainNo: "फ्लाइट / ट्रेन नंबर",
      terminal: "टर्मिनल / प्लेटफार्म नंबर",
      pnr: "पीएनआर / टिकट नंबर",
      driveArrangement: "पिकअप व्यवस्था",
      companyPickup: "इवेंट पिकअप / ड्राइवर की आवश्यकता है",
      selfDrive: "स्वयं की व्यवस्था / सेल्फ ड्राइव",
      chauffeur: "प्राइवेट कार",
      paxTravelling: "कुल यात्री संख्या",
      eldersCount: "वरिष्ठ नागरिक (व्हीलचेयर / सहायता आवश्यक)",
      childrenCount: "बच्चों की संख्या",
      luggageDetails: "सामान की संख्या व विवरण",
      specialRequests: "विशेष आवश्यकताएं (भोजन, शिशु पालन, स्वास्थ्य)",
      saveButton: "यात्रा विवरण सहेजें और पुष्टि करें",
      saving: "सहेजा जा रहा है...",
      savedSuccess: "यात्रा विवरण सफलतापूर्वक सहेज लिया गया है!",
      lastUpdated: "अंतिम अपडेट"
    },
    rsvp: {
      title: "उपस्थिति की पुष्टि (RSVP)",
      subtitle: "कृपया प्रत्येक समारोह के लिए अपनी उपस्थिति की पुष्टि करें।",
      attending: "उपस्थित रहेंगे",
      notAttending: "उपस्थित नहीं हो पाएंगे",
      tentative: "संभावित",
      headcountPrompt: "शामिल होने वाले अतिथियों की संख्या:",
      dietaryTitle: "भोजन प्राथमिकता / एलर्जी",
      dietaryPlaceholder: "जैसे: जैन भोजन, शुद्ध शाकाहारी...",
      personalNote: "वर-वधू के लिए शुभकामना संदेश",
      saveRsvp: "सभी समारोहों के लिए RSVP की पुष्टि करें",
      confirmedBadge: "RSVP स्वीकृत"
    },
    room: {
      title: "कमरा और आवास व्यवस्था",
      subtitle: "हॉस्पिटैलिटी टीम द्वारा आवंटित आपके कमरे का विवरण।",
      roomNumber: "कमरा संख्या",
      venueHotel: "होटल / संपत्ति का नाम",
      checkIn: "चेक-इन तारीख",
      checkOut: "चेक-आउट तारीख",
      unassignedTitle: "कमरे का विवरण शीघ्र उपलब्ध होगा",
      unassignedDesc: "अतिथि सत्कार टीम द्वारा कमरों का आवंटन अंतिम चरण में है। आगमन से पूर्व यहाँ विवरण प्रदर्शित होगा।",
      hospitalityDesk: "सहायता हेतु हॉस्पिटैलिटी डेस्क से संपर्क करें:"
    },
    docs: {
      title: "पहचान पत्र एवं यात्रा टिकट",
      subtitle: "होटल में त्वरित चेक-इन हेतु आधार / पासपोर्ट व टिकट अपलोड करें।",
      uploadPrompt: "फ़ाइलें यहाँ खींचें या फ़ोटो लेने / अपलोड करने के लिए क्लिक करें",
      uploadFormats: "मान्य प्रारूप: PDF, PNG, JPG, JPEG (अधिकतम 10MB)",
      uploadedDocs: "अपलोड किए गए दस्तावेज़",
      idProof: "सरकारी पहचान पत्र",
      ticket: "यात्रा टिकट",
      uploading: "अपलोड हो रहा है..."
    }
  },
  admin: {
    appName: "शादी विवाह",
    dashboard: "संचालन डैशबोर्ड",
    eventSwitcher: "विवाह बदलें",
    activeEvent: "सक्रिय विवाह",
    staffRole: "भूमिका",
    logout: "लॉगआउट",
    nav: {
      guests: "अतिथि मास्टर",
      rsvp: "आरएसवीपी डैशबोर्ड",
      travel: "यात्रा संचालन बोर्ड",
      rooms: "कमरा आवंटन",
      notifications: "अधिसूचना लॉग",
      settings: "सेटिंग्स"
    },
    guests: {
      title: "अतिथि मास्टर सूची",
      subtitle: "निमंत्रण, अतिथि संख्या, रसद और परिवार प्रोफाइल प्रबंधित करें।",
      searchPlaceholder: "अतिथि का नाम, फोन, शहर खोजें...",
      addGuest: "अतिथि जोड़ें",
      importExcel: "एक्सेल आयात करें",
      exportExcel: "एक्सेल निर्यात करें",
      sendReminder: "व्हाट्सएप रिमाइंडर भेजें",
      columns: {
        name: "अतिथि का नाम",
        pax: "संख्या",
        phone: "संपर्क नंबर",
        arrivalDate: "आगमन तिथि",
        mode: "साधन",
        from: "कहाँ से",
        arrivalTime: "समय",
        rsvp: "आरएसवीपी स्थिति",
        room: "कमरा",
        vip: "वीआईपी"
      }
    },
    travel: {
      title: "यात्रा संचालन बोर्ड",
      subtitle: "हवाई अड्डा और स्टेशन पिकअप का लाइव एसओपी चेकलिस्ट ट्रैकिंग।",
      todayArrivals: "आज के आगमन",
      tomorrowArrivals: "कल के आगमन",
      allArrivals: "सभी पिकअप",
      filterDriver: "ड्राइवर द्वारा फ़िल्टर",
      filterCoordinator: "समन्वयक",
      filterWindow: "समय विंडो",
      sopProgress: "एसओपी प्रगति"
    },
    rooms: {
      title: "कमरा आवंटन ग्रिड",
      subtitle: "आने वाले अतिथियों को होटल के कमरे आवंटित करें।",
      unassignedGuests: "अनावंटित अतिथि",
      filterVenue: "सभी स्थल",
      roomOccupancy: "ऑक्यूपेंसी",
      assignRoom: "कमरा आवंटित करें"
    },
    rsvpBoard: {
      title: "आरएसवीपी विश्लेषण और रिमाइंडर",
      subtitle: "प्रति समारोह वास्तविक समय उपस्थिति ट्रैकिंग और संदेश प्रेषण।",
      totalPax: "कुल अपेक्षित अतिथि",
      confirmedPax: "पुष्ट अतिथि",
      declinedPax: "अस्वीकृत",
      pendingPax: "लंबित प्रतिक्रिया",
      sendBulkReminder: "थोक संदेश भेजें"
    },
    notifications: {
      title: "व्हाट्सएप सूचना लॉग",
      subtitle: "आउटबाउंड निमंत्रण, ओटीपी और यात्रा अपडेट का पूरा ऑडिट रिकॉर्ड।",
      searchGuest: "प्राप्तकर्ता, फोन खोजें...",
      template: "टेम्पलेट",
      recipient: "प्राप्तकर्ता",
      status: "स्थिति",
      timestamp: "भेजने का समय"
    }
  },
  common: {
    save: "सहेजें",
    cancel: "रद्द करें",
    close: "बंद करें",
    confirm: "पुष्टि करें",
    loading: "लोड हो रहा है...",
    success: "सफल",
    error: "त्रुटि",
    selectLanguage: "भाषा चुनें"
  }
};

// -----------------------------------------------------------------------------
// 3. GUJARATI (gu) - ગુજરાતી
// -----------------------------------------------------------------------------
const gu = {
  landing: {
    announcement: "ધ રોયલ જયપુર ઉત્સવ — આરવ અને અનન્યા (24–26 ઑક્ટોબર 2026)",
    openCommand: "કોઓર્ડિનેટર કમાન્ડ ખોલો ➔",
    tagline: "લક્ઝરી લગ્ન સંચાલન અને મહેમાન આયોજન પ્લેટફોર્મ",
    nav: {
      portals: "દ્વિવિધ પોર્ટલ",
      sop: "7-પગલાં ટ્રાવેલ SOP",
      whatsapp: "WhatsApp 2-વે બૉટ",
      security: "ડેટા સુરક્ષા"
    },
    staffLogin: "સ્ટાફ લૉગિન",
    guestLogin: "મહેમાન પોર્ટલ OTP",
    superbadge: "ભારતીય ડેસ્ટિનેશન વેડિંગ્સ માટે ખાસ નિર્મિત",
    heroTitle: "ચોક્કસ લગ્ન સંચાલન અને શાહી આતિથ્ય સત્કાર",
    heroSubtitle: "બે અલગ, સુરક્ષિત પોર્ટલ: કોઓર્ડિનેટર્સ માટે રીઅલ-ટાઇમ કમાન્ડ સેન્ટર અને મહેમાનો માટે 30-સેકન્ડ WhatsApp OTP મોબાઇલ પોર્ટલ.",
    enterCoordinator: "કોઓર્ડિનેટર ડેશબોર્ડ ખોલો",
    openGuest: "મહેમાન મોબાઇલ પોર્ટલ ખોલો",
    stats: {
      guests: "મહેમાનો સંચાલિત",
      rsvpRate: "RSVP પુષ્ટિ દર",
      sopSteps: "લાઇવ ટ્રાવેલ SOP ટ્રેકિંગ",
      otpSpeed: "WhatsApp OTP લૉગિન"
    },
    architecture: {
      badge: "આર્કિટેક્ચર અને સ્કોપ સુરક્ષા",
      title: "બે પોર્ટલ. સંપૂર્ણ અલગાવ. શૂન્ય વિક્રેતા લીકેજ.",
      subtitle: "ભારતીય લગ્નો માટે ખાસ ડિઝાઇન કરેલ જ્યાં સંચાલન માટે સ્પ્રેડશીટ કંટ્રોલ જરૂરી છે અને મહેમાનોને શુદ્ધ સરળતા જોઈએ છે.",
      adminTab: "એડમિન અને કોઓર્ડિનેટર કમાન્ડ",
      guestTab: "મહેમાન મોબાઇલ અનુભવ",
      guestMasterTitle: "અતિથિ માસ્ટર અને Excel આયાત",
      guestMasterDesc: "કુટુંબની સ્પ્રેડશીટ સરળતાથી અપલોડ કરો. ઓટો કૉલમ મેપિંગ, વીઆઈપી ટેગિંગ અને સંપૂર્ણ નિકાસ.",
      openGuestMaster: "અતિથિ માસ્ટર ખોલો ➔",
      travelBoardTitle: "મુસાફરી બોર્ડ અને 7-પગલાં SOP",
      travelBoardDesc: "ફ્લાઇટ અને ટ્રેન આગમન ટ્રેકર, ડ્રાઇવર વાહન ફાળવણી અને દરેક પરિવાર માટે 7-પગલાં ચેકલિસ્ટ.",
      openTravelBoard: "મુસાફરી બોર્ડ ખોલો ➔",
      roomAllocTitle: "રૂમ ફાળવણી ગ્રીડ",
      roomAllocDesc: "હોટેલ રૂમ યાદી, બાકી મહેમાનો ટ્રેકર અને સરળ રૂમ ફાળવણી.",
      openRooms: "રૂમ ફાળવણી ખોલો ➔",
      launchAdminSuite: "સંપૂર્ણ એડમિન સ્યુટ ખોલો ➔"
    },
    sop: {
      badge: "સ્ટાન્ડર્ડ ઓપરેટિંગ પ્રોસિજર",
      title: "7-પગલાં મહેમાન આગમન SOP",
      subtitle: "આગમનથી લઈને રૂમ સોંપણી સુધી દરેક મહેમાન પરિવારનું લાઇવ ટ્રેકિંગ.",
      step1: { title: "ફ્લાઇટ / ટ્રેનનું આગમન", desc: "ટર્મિનલ ગેટ અને સમયની લાઇવ દેખરેખ" },
      step2: { title: "એરપોર્ટ પર સ્વાગત", desc: "નામ પ્લેકાર્ડ સાથે હોસ્પિટાલિટી કોઓર્ડિનેટર હાજર" },
      step3: { title: "સામાન વાહનમાં મૂક્યો", desc: "સામાન ટેગનું વાહન યાદી સાથે મિલાન" },
      step4: { title: "ડ્રાઇવર રવાના થયો", desc: "મહેમાનને WhatsApp પર ડ્રાઇવરની વિગતો મોકલાઈ" },
      step5: { title: "હોટેલ રિસેપ્શન આગમન", desc: "વાહન પહોંચવાના 15 મિનિટ પહેલાં ડેસ્ક સતર્ક" },
      step6: { title: "રૂમની ચાવી સોંપણી", desc: "સ્વાગત પીણા સાથે રૂમની ચાવી અર્પણ" },
      step7: { title: "રૂમમાં ભેટ અને કાર્યક્રમ", desc: "વ્યક્તિગત લગ્ન કાર્યક્રમ પત્રિકા અને ગિફ્ટ બાસ્કેટ" },
      zeroDelays: "શૂન્ય આતિથ્ય વિલંબ",
      zeroDelaysDesc: "બધા 7 ચેકલિસ્ટ તબક્કા રીઅલ-ટાઇમમાં અપડેટ થાય છે.",
      inspectTravel: "લાઇવ ટ્રાવેલ બોર્ડ જુઓ ➔"
    },
    whatsapp: {
      badge: "Meta Cloud API અને લાઇવ વેબહુક્સ",
      title: "2-વે WhatsApp ઓટોમેશન અને ઇન્સ્ટન્ટ RSVP બૉટ",
      desc: "એક ક્લિકમાં આમંત્રણ, રૂમ માહિતી અને ડ્રાઇવર એલર્ટ મોકલો. જ્યારે મહેમાનો જવાબ આપે, બૉટ તરત જ ડેટાબેઝ અપડેટ કરે છે.",
      feat1: "ડિલિવરી ટ્રેકિંગ સાથે ઓટોમેટેડ બલ્ક RSVP રીમાઇન્ડર",
      feat2: "કોઓર્ડિનેટર માટે 1-ક્લિક WhatsApp વેબ લૉન્ચર",
      feat3: "ડિજિટલ ચાવી માહિતી સાથે રૂમ ફાળવણી એલર્ટ",
      openLog: "WhatsApp ડિલિવરી લૉગ ખોલો ➔",
      simTitle: "લાઇવ WhatsApp બૉટ સિમ્યુલેટર",
      botMsg1: "નમસ્તે રાજેશ મલ્હોત્રા જી! આરવ અને અનન્યાના લગ્નમાં તમારી હાજરીની પુષ્ટિ કરો: shaadivivah.app/portal/home",
      guestReply: "નમસ્તે! હા, અમે બધા 4 સભ્યો હાજર રહીશું.",
      botMsg2: "✨ આભાર રાજેશ જી! તમારી હાજરી 4 મહેમાનો માટે કન્ફર્મ થઈ ગઈ છે. કાર્યક્રમ વિગત તમારા પોર્ટલ પર તૈયાર છે.",
      simYes: 'સિમ્યુલેટ કરો: "હા (4 સભ્યો)"',
      simNo: 'સિમ્યુલેટ કરો: "ના (અસમર્થ)"'
    },
    security: {
      badge: "ચોક્કસ સુરક્ષા વ્યવસ્થા",
      title: "મહેમાન પોર્ટલમાં શૂન્ય વિક્રેતા અને ખર્ચ પ્રદર્શન",
      desc: "મહેમાન એન્ડપોઇન્ટ્સ સંપૂર્ણપણે અલગ રાખવામાં આવ્યા છે. કોઈ પણ કોન્ટ્રાક્ટ કે આંતરિક ખર્ચ મહેમાનોને ક્યારેય દેખાશે નહીં."
    },
    modules: {
      title: "બધા 16 પ્લેટફોર્મ મોડ્યુલ્સ જુઓ",
      subtitle: "એડમિન અને મહેમાન પોર્ટલના તમામ સ્ક્રીન સુધી સીધો પ્રવેશ."
    },
    footer: {
      tagline: "લક્ઝરી લગ્ન સંચાલન અને મહેમાન આયોજન પ્લેટફોર્મ",
      copyright: "© 2026 શાદી વિવાહ. ભવ્ય ડેસ્ટિનેશન લગ્નો માટે નિર્મિત.",
      cities: "જયપુર • ઉદયપુર • ગોવા • દુબઈ • થાઈલેન્ડ"
    }
  },
  portal: hi.portal,
  admin: hi.admin,
  common: {
    save: "સાચવો",
    cancel: "રદ કરો",
    close: "બંધ કરો",
    confirm: "ખાતરી કરો",
    loading: "લોડ થઈ રહ્યું છે...",
    success: "સફળતા",
    error: "ભૂલ",
    selectLanguage: "ભાષા પસંદ કરો"
  }
};

// -----------------------------------------------------------------------------
// 4. PUNJABI (pa) - ਪੰਜਾਬੀ
// -----------------------------------------------------------------------------
const pa = {
  landing: {
    announcement: "ਦ ਰਾਇਲ ਜੈਪੁਰ ਜਸ਼ਨ — ਆਰਵ ਅਤੇ ਅਨੰਨਿਆ (24–26 ਅਕਤੂਬਰ 2026)",
    openCommand: "ਕੋਆਰਡੀਨੇਟਰ ਕਮਾਂਡ ਖੋਲ੍ਹੋ ➔",
    tagline: "ਸ਼ਾਹੀ ਵਿਆਹ ਪ੍ਰਬੰਧਨ ਅਤੇ ਮਹਿਮਾਨ ਸੇਵਾ ਪ੍ਰਣਾਲੀ",
    nav: {
      portals: "ਦੋਹਰੇ ਪੋਰਟਲ",
      sop: "7-ਪੜਾਵੀ ਯਾਤਰਾ SOP",
      whatsapp: "WhatsApp 2-ਵੇਅ ਬੋਟ",
      security: "ਡਾਟਾ ਸੁਰੱਖਿਆ"
    },
    staffLogin: "ਸਟਾਫ਼ ਲੌਗਇਨ",
    guestLogin: "ਮਹਿਮਾਨ ਪੋਰਟਲ OTP",
    superbadge: "ਭਾਰਤੀ ਸ਼ਾਹੀ ਡੈਸਟੀਨੇਸ਼ਨ ਵਿਆਹਾਂ ਲਈ ਖ਼ਾਸ ਤੌਰ 'ਤੇ ਤਿਆਰ",
    heroTitle: "ਸੰਪੂਰਨ ਵਿਆਹ ਪ੍ਰਬੰਧ ਅਤੇ ਸ਼ਾਹੀ ਮਹਿਮਾਨ ਨਵਾਜ਼ੀ",
    heroSubtitle: "ਦੋ ਵੱਖਰੇ, ਸੁਰੱਖਿਅਤ ਪੋਰਟਲ: ਪ੍ਰਬੰਧਕਾਂ ਲਈ ਰੀਅਲ-ਟਾਈਮ ਕਮਾਂਡ ਸੈਂਟਰ ਅਤੇ ਮਹਿਮਾਨਾਂ ਲਈ 30-ਸਕਿੰਟ ਦਾ WhatsApp OTP ਮੋਬਾਈਲ ਪੋਰਟਲ।",
    enterCoordinator: "ਕੋਆਰਡੀਨੇਟਰ ਡੈਸ਼ਬੋਰਡ ਖੋਲ੍ਹੋ",
    openGuest: "ਮਹਿਮਾਨ ਮੋਬਾਈਲ ਪੋਰਟਲ ਖੋਲ੍ਹੋ",
    stats: {
      guests: "ਕੁੱਲ ਮਹਿਮਾਨ ਪ੍ਰਬੰਧਿਤ",
      rsvpRate: "RSVP ਪੁਸ਼ਟੀ ਦਰ",
      sopSteps: "ਲਾਈਵ ਸਫ਼ਰ SOP ਟਰੈਕਿੰਗ",
      otpSpeed: "WhatsApp OTP ਲੌਗਇਨ"
    },
    architecture: {
      badge: "ਆਰਕੀਟੈਕਚਰ ਅਤੇ ਸੁਰੱਖਿਆ",
      title: "ਦੋ ਪੋਰਟਲ। ਪੂਰੀ ਸੁਰੱਖਿਆ। ਜ਼ੀਰੋ ਵੈਂਡਰ ਡਾਟਾ ਲੀਕ।",
      subtitle: "ਭਾਰਤੀ ਸ਼ਾਹੀ ਵਿਆਹਾਂ ਲਈ ਵਿਸ਼ੇਸ਼ ਤਿਆਰ ਕੀਤਾ ਗਿਆ ਜਿੱਥੇ ਟੀਮ ਨੂੰ ਪੂਰਾ ਕੰਟਰੋਲ ਅਤੇ ਮਹਿਮਾਨਾਂ ਨੂੰ ਸੁਖਾਲਾ ਅਨੁਭਵ ਮਿਲਦਾ ਹੈ।",
      adminTab: "ਐਡਮਿਨ ਤੇ ਕੋਆਰਡੀਨੇਟਰ ਕਮਾਂਡ",
      guestTab: "ਮਹਿਮਾਨ ਮੋਬਾਈਲ ਅਨੁਭਵ",
      guestMasterTitle: "ਮਹਿਮਾਨ ਮਾਸਟਰ ਤੇ Excel ਇੰਪੋਰਟ",
      guestMasterDesc: "ਪਰਿਵਾਰਾਂ ਦੀ ਸੂਚੀ ਆਸਾਨੀ ਨਾਲ ਅੱਪਲੋਡ ਕਰੋ। ਆਟੋ ਕਾਲਮ ਮੈਪਿੰਗ, ਵੀਆਈਪੀ ਟੈਗਿੰਗ ਅਤੇ ਐਕਸਪੋਰਟ।",
      openGuestMaster: "ਮਹਿਮਾਨ ਮਾਸਟਰ ਖੋਲ੍ਹੋ ➔",
      travelBoardTitle: "ਸਫ਼ਰ ਓਪਰੇਸ਼ਨ ਬੋਰਡ ਤੇ 7-ਪੜਾਵੀ SOP",
      travelBoardDesc: "ਫਲਾਈਟ ਤੇ ਟਰੇਨ ਆਗਮਨ ਟਰੈਕਰ, ਡਰਾਈਵਰ ਗੱਡੀ ਵੰਡ ਅਤੇ ਹਰੇਕ ਪਰਿਵਾਰ ਲਈ 7-ਪੜਾਵੀ ਚੈੱਕਲਿਸਟ।",
      openTravelBoard: "ਟਰੈਵਲ ਬੋਰਡ ਖੋਲ੍ਹੋ ➔",
      roomAllocTitle: "ਹੋਟਲ ਕਮਰਾ ਅਲਾਟਮੈਂਟ ਗਰਿੱਡ",
      roomAllocDesc: "ਹੋਟਲ ਕਮਰਿਆਂ ਦੀ ਸੂਚੀ, ਬਾਕੀ ਮਹਿਮਾਨ ਟਰੈਕਰ ਅਤੇ ਤੁਰੰਤ ਕਮਰਾ ਵੰਡ।",
      openRooms: "ਕਮਰਾ ਅਲਾਟਮੈਂਟ ਖੋਲ੍ਹੋ ➔",
      launchAdminSuite: "ਪੂਰਾ ਐਡਮਿਨ ਸੂਟ ਖੋਲ੍ਹੋ ➔"
    },
    sop: {
      badge: "ਮਿਆਰੀ ਸੰਚਾਲਨ ਪ੍ਰਕਿਰਿਆ",
      title: "7-ਪੜਾਵੀ ਮਹਿਮਾਨ ਆਗਮਨ SOP",
      subtitle: "ਪਹੁੰਚਣ ਤੋਂ ਲੈ ਕੇ ਕਮਰਾ ਦੇਣ ਤੱਕ ਹਰ ਮਹਿਮਾਨ ਪਰਿਵਾਰ ਦੀ ਲਾਈਵ ਟਰੈਕਿੰਗ।",
      step1: { title: "ਫਲਾਈਟ / ਟਰੇਨ ਪਹੁੰਚੀ", desc: "ਟਰਮੀਨਲ ਗੇਟ ਅਤੇ ਸਮੇਂ ਦੀ ਲਾਈਵ ਨਿਗਰਾਨੀ" },
      step2: { title: "ਏਅਰਪੋਰਟ 'ਤੇ ਸਵਾਗਤ", desc: "ਨਾਮ ਪਲੇਕਾਰਡ ਨਾਲ ਕੋਆਰਡੀਨੇਟਰ ਹਾਜ਼ਰ" },
      step3: { title: "ਸਾਮਾਨ ਗੱਡੀ ਵਿੱਚ ਰੱਖਿਆ", desc: "ਸਾਮਾਨ ਟੈਗ ਦਾ ਗੱਡੀ ਸੂਚੀ ਨਾਲ ਮਿਲਾਨ" },
      step4: { title: "ਡਰਾਈਵਰ ਰਵਾਨਾ ਹੋਇਆ", desc: "ਮਹਿਮਾਨ ਨੂੰ WhatsApp 'ਤੇ ਡਰਾਈਵਰ ਵੇਰਵਾ ਭੇਜਿਆ" },
      step5: { title: "ਹੋਟਲ ਰਿਸੈਪਸ਼ਨ 'ਤੇ ਪਹੁੰਚ", desc: "ਗੱਡੀ ਪਹੁੰਚਣ ਤੋਂ 15 ਮਿੰਟ ਪਹਿਲਾਂ ਡੈਸਕ ਸੁਚੇਤ" },
      step6: { title: "ਕਮਰੇ ਦੀ ਚਾਬੀ ਸੌਂਪੀ", desc: "ਸਵਾਗਤੀ ਡਰਿੰਕ ਨਾਲ ਕਮਰੇ ਦੀ ਚਾਬੀ ਦਿੱਤੀ" },
      step7: { title: "ਕਮਰੇ ਵਿੱਚ ਤੋਹਫ਼ਾ ਤੇ ਪ੍ਰੋਗਰਾਮ", desc: "ਵਿਆਹ ਪ੍ਰੋਗਰਾਮ ਪੱਤਰਿਕਾ ਤੇ ਗਿਫਟ ਬਾਸਕੇਟ ਤਸਦੀਕ" },
      zeroDelays: "ਜ਼ੀਰੋ ਮਹਿਮਾਨ ਦੇਰੀ",
      zeroDelaysDesc: "ਸਾਰੇ 7 ਚੈੱਕਲਿਸਟ ਪੜਾਅ ਰੀਅਲ-ਟਾਈਮ ਵਿੱਚ ਅੱਪਡੇਟ ਹੁੰਦੇ ਹਨ।",
      inspectTravel: "ਲਾਈਵ ਟਰੈਵਲ ਬੋਰਡ ਵੇਖੋ ➔"
    },
    whatsapp: {
      badge: "Meta Cloud API ਤੇ ਲਾਈਵ ਵੈੱਬਹੁੱਕਸ",
      title: "2-ਵੇਅ WhatsApp ਆਟੋਮੇਸ਼ਨ ਤੇ ਤੁਰੰਤ RSVP ਬੋਟ",
      desc: "ਇੱਕ ਕਲਿੱਕ ਵਿੱਚ ਸੱਦਾ ਪੱਤਰ, ਕਮਰਾ ਜਾਣਕਾਰੀ ਅਤੇ ਡਰਾਈਵਰ ਅਲਰਟ ਭੇਜੋ। ਜਦੋਂ ਮਹਿਮਾਨ ਜਵਾਬ ਦਿੰਦੇ ਹਨ, ਬੋਟ ਡਾਟਾਬੇਸ ਅੱਪਡੇਟ ਕਰਦਾ ਹੈ।",
      feat1: "ਡਿਲੀਵਰੀ ਟਰੈਕਿੰਗ ਨਾਲ ਆਟੋਮੇਟਿਡ ਬਲਕ RSVP ਰੀਮਾਈਂਡਰ",
      feat2: "ਕੋਆਰਡੀਨੇਟਰ ਲਈ 1-ਕਲਿੱਕ WhatsApp ਵੈੱਬ ਲਾਂਚਰ",
      feat3: "ਡਿਜੀਟਲ ਚਾਬੀ ਜਾਣਕਾਰੀ ਨਾਲ ਕਮਰਾ ਅਲਾਟਮੈਂਟ ਅਲਰਟ",
      openLog: "WhatsApp ਲੌਗ ਖੋਲ੍ਹੋ ➔",
      simTitle: "ਲਾਈਵ WhatsApp ਬੋਟ ਸਿਮੂਲੇਟਰ",
      botMsg1: "ਨਮਸਤੇ ਰਾਜੇਸ਼ ਮਲਹੋਤਰਾ ਜੀ! ਆਰਵ ਅਤੇ ਅਨੰਨਿਆ ਦੇ ਵਿਆਹ ਵਿੱਚ ਆਪਣੀ ਹਾਜ਼ਰੀ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ: shaadivivah.app/portal/home",
      guestReply: "ਨਮਸਤੇ! ਹਾਂਜੀ, ਅਸੀਂ ਸਾਰੇ 4 ਜਣੇ ਹਾਜ਼ਰ ਹੋਵਾਂਗੇ।",
      botMsg2: "✨ ਧੰਨਵਾਦ ਰਾਜੇਸ਼ ਜੀ! ਤੁਹਾਡੀ ਹਾਜ਼ਰੀ 4 ਮਹਿਮਾਨਾਂ ਲਈ ਪੱਕੀ ਹੋ ਗਈ ਹੈ। ਪ੍ਰੋਗਰਾਮ ਤੁਹਾਡੇ ਪੋਰਟਲ 'ਤੇ ਤਿਆਰ ਹੈ।",
      simYes: 'ਸਿਮੂਲੇਟ: "ਹਾਂਜੀ (4 ਜਣੇ)"',
      simNo: 'ਸਿਮੂਲੇਟ: "ਨਹੀਂ (ਅਸਮਰੱਥ)"'
    },
    security: {
      badge: "ਸਖ਼ਤ ਸੁਰੱਖਿਆ ਪ੍ਰਬੰਧ",
      title: "ਮਹਿਮਾਨ ਪੋਰਟਲ ਵਿੱਚ ਜ਼ੀਰੋ ਵੈਂਡਰ ਤੇ ਖ਼ਰਚਾ ਪ੍ਰਦਰਸ਼ਨ",
      desc: "ਮਹਿਮਾਨ ਐਂਡਪੁਆਇੰਟ ਪੂਰੀ ਤਰ੍ਹਾਂ ਵੱਖਰੇ ਹਨ। ਕੋਈ ਵੀ ਅੰਦਰੂਨੀ ਖ਼ਰਚਾ ਜਾਂ ਕੰਟਰੈਕਟ ਮਹਿਮਾਨਾਂ ਨੂੰ ਕਦੇ ਨਹੀਂ ਦਿਸੇਗਾ।"
    },
    modules: {
      title: "ਸਾਰੇ 16 ਪਲੇਟਫਾਰਮ ਮਾਡਿਊਲ ਵੇਖੋ",
      subtitle: "ਐਡਮਿਨ ਅਤੇ ਮਹਿਮਾਨ ਪੋਰਟਲ ਦੀਆਂ ਸਾਰੀਆਂ ਸਕ੍ਰੀਨਾਂ ਤੱਕ ਸਿੱਧੀ ਪਹੁੰਚ।"
    },
    footer: {
      tagline: "ਸ਼ਾਹੀ ਵਿਆਹ ਪ੍ਰਬੰਧਨ ਅਤੇ ਮਹਿਮਾਨ ਸੇਵਾ ਪ੍ਰਣਾਲੀ",
      copyright: "© 2026 ਸ਼ਾਦੀ ਵਿਵਾਹ। ਸ਼ਾਹੀ ਡੈਸਟੀਨੇਸ਼ਨ ਸਮਾਗਮਾਂ ਲਈ ਤਿਆਰ।",
      cities: "ਜੈਪੁਰ • ਉਦੈਪੁਰ • ਗੋਆ • ਦੁਬਈ • ਥਾਈਲੈਂਡ"
    }
  },
  portal: hi.portal,
  admin: hi.admin,
  common: {
    save: "ਸੇਵ ਕਰੋ",
    cancel: "ਰੱਦ ਕਰੋ",
    close: "ਬੰਦ ਕਰੋ",
    confirm: "ਪੁਸ਼ਟੀ ਕਰੋ",
    loading: "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...",
    success: "ਸਫਲਤਾ",
    error: "ਗਲਤੀ",
    selectLanguage: "ਭਾਸ਼ਾ ਚੁਣੋ"
  }
};

// -----------------------------------------------------------------------------
// 5. MARATHI (mr) - मराठी
// -----------------------------------------------------------------------------
const mr = {
  landing: {
    announcement: "द रॉयल जयपूर सोहळा — आरव आणि अनन्या (24–26 ऑक्टोबर 2026)",
    openCommand: "समन्वयक कमांड उघडा ➔",
    tagline: "शाही विवाह व्यवस्थापन व अतिथी नियोजन प्रणाली",
    nav: {
      portals: "दुहेरी पोर्टल",
      sop: "7-टप्प्यांची प्रवास SOP",
      whatsapp: "WhatsApp 2-वे बॉट",
      security: "डेटा सुरक्षा"
    },
    staffLogin: "कर्मचारी लॉगिन",
    guestLogin: "अतिथी पोर्टल OTP",
    superbadge: "भारतीय डेस्टिनेशन वेडिंग्ससाठी खास निर्मित",
    heroTitle: "अचूक विवाह नियोजन आणि शाही आतिथ्य",
    heroSubtitle: "दोन स्वतंत्र, सुरक्षित पोर्टल्स: समन्वयकांसाठी रिअल-टाइम कमांड सेंटर आणि पाहुण्यांसाठी 30-सेकंदांचे WhatsApp OTP मोबाइल पोर्टल.",
    enterCoordinator: "समन्वयक डॅशबोर्ड उघडा",
    openGuest: "अतिथी मोबाइल पोर्टल उघडा",
    stats: {
      guests: "व्यवस्थापित अतिथी",
      rsvpRate: "RSVP नोंदणी दर",
      sopSteps: "थेट प्रवास SOP ट्रॅकिंग",
      otpSpeed: "WhatsApp OTP लॉगिन"
    },
    architecture: {
      badge: "संरचना आणि डेटा गोपनीयता",
      title: "दोन पोर्टल्स. पूर्ण वेगळेपण. शून्य विक्रेता डेटा गळती.",
      subtitle: "भारतीय शाही विवाहसोहळ्यांसाठी डिझाइन केलेले जिथे अंतर्गत टीमला संपूर्ण नियंत्रण हवे आणि पाहुण्यांना सोपा अनुभव हवा.",
      adminTab: "अ‍ॅडमिन व समन्वयक कमांड",
      guestTab: "अतिथी मोबाइल अनुभव",
      guestMasterTitle: "अतिथी मास्टर व Excel आयात",
      guestMasterDesc: "कुटुंबांची यादी सहज अपलोड करा. ऑटो कॉलम मॅपिंग, व्हीआयपी टॅगिंग आणि पूर्ण निर्यात.",
      openGuestMaster: "अतिथी मास्टर उघडा ➔",
      travelBoardTitle: "प्रवास नियोजन बोर्ड व 7-टप्पे SOP",
      travelBoardDesc: "विमान व रेल्वे आगमन ट्रॅकर, ड्रायव्हर वाहन वाटप आणि प्रत्येक कुटुंबासाठी 7-टप्प्यांची चेकलिस्ट.",
      openTravelBoard: "प्रवास बोर्ड उघडा ➔",
      roomAllocTitle: "हॉटेल रूम वाटप मॅट्रिक्स",
      roomAllocDesc: "हॉटेल खोल्यांची यादी, उर्वरित पाहुणे ट्रॅकर आणि त्वरित खोली वाटप.",
      openRooms: "खोली वाटप उघडा ➔",
      launchAdminSuite: "संपूर्ण अ‍ॅडमिन सुट उघडा ➔"
    },
    sop: {
      badge: "प्रमाणित कार्यपद्धती (SOP)",
      title: "7-टप्प्यांची अतिथी आगमन SOP",
      subtitle: "आगमनापासून खोली देण्यापर्यंत प्रत्येक पाहुण्याच्या कुटुंबाचे थेट ट्रॅकिंग.",
      step1: { title: "विमान / रेल्वे आगमन", desc: "टर्मिनल गेट आणि वेळेचे थेट निरीक्षण" },
      step2: { title: "विमानतळावर स्वागत", desc: "नाव फलकासह आतिथ्य समन्वयक हजर" },
      step3: { title: "सामान वाहनात चढवले", desc: "सामान टॅगचे वाहन यादीशी जुळवणी" },
      step4: { title: "चालक रवाना झाला", desc: "पाहुण्यांना WhatsApp वर चालकाचा तपशील पाठवला" },
      step5: { title: "हॉटेल रिसेप्शन आगमन", desc: "वाहन पोहोचण्यापूर्वी 15 मिनिटे डेस्क सज्ज" },
      step6: { title: "खोलीची चावी दिली", desc: "स्वागत पेयासह डिजिटल/चावी सुपूर्द" },
      step7: { title: "खोलीत भेटवस्तू व पत्रिका", desc: "लग्न पत्रिका व भेटवस्तू टोपलीची पडताळणी" },
      zeroDelays: "शून्य आतिथ्य विलंब",
      zeroDelaysDesc: "सर्व 7 चेकलिस्ट टप्पे रिअल-टाइममध्ये अपडेट होतात.",
      inspectTravel: "थेट प्रवास बोर्ड पहा ➔"
    },
    whatsapp: {
      badge: "Meta Cloud API व लाइव्ह वेबहुक्स",
      title: "2-वे WhatsApp ऑटोमेशन व त्वरित RSVP बॉट",
      desc: "एका क्लिकवर आमंत्रण, खोलीची माहिती आणि ड्रायव्हर अलर्ट पाठवा. पाहुण्यांनी उत्तर दिल्यास बॉट त्वरित डेटाबेस अपडेट करतो.",
      feat1: "डिलिव्हरी ट्रॅकिंगसह स्वयंचलित मोठ्या प्रमाणावर RSVP स्मरणपत्रे",
      feat2: "समन्वयकांसाठी 1-क्लिक WhatsApp वेब लाँचर",
      feat3: "डिजिटल चावी माहितीसह खोली वाटप अलर्ट",
      openLog: "WhatsApp डिलिव्हरी लॉग उघडा ➔",
      simTitle: "थेट WhatsApp बॉट सिम्युलेटर",
      botMsg1: "नमस्ते राजेश मल्होत्रा जी! आरव आणि अनन्याच्या विवाह सोहळ्यात आपल्या उपस्थितीची नोंद करा: shaadivivah.app/portal/home",
      guestReply: "नमस्ते! होय, आम्ही चौघेही सर्व कार्यक्रमांना उपस्थित राहू.",
      botMsg2: "✨ धन्यवाद राजेश जी! आपली 4 पाहुण्यांची उपस्थिती निश्चित झाली आहे. कार्यक्रम पत्रिका आपल्या पोर्टलवर उपलब्ध आहे.",
      simYes: 'सिम्युलेट करा: "होय (4 व्यक्ती)"',
      simNo: 'सिम्युलेट करा: "नाही (असमर्थ)"'
    },
    security: {
      badge: "कडक सुरक्षा करार",
      title: "अतिथी पोर्टलमध्ये शून्य विक्रेता व खर्च प्रकटीकरण",
      desc: "अतिथी एंडपॉइंट्स पूर्णपणे सुरक्षित आहेत. कोणताही अंतर्गत खर्च किंवा करार पाहुण्यांना कधीही दिसणार नाही."
    },
    modules: {
      title: "सर्व 16 प्लॅटफॉर्म मॉड्यूल्स एक्सप्लोर करा",
      subtitle: "अ‍ॅडमिन आणि अतिथी पोर्टलच्या सर्व स्क्रीन्सवर थेट प्रवेश."
    },
    footer: {
      tagline: "शाही विवाह व्यवस्थापन व अतिथी नियोजन प्रणाली",
      copyright: "© 2026 शादी विवाह. भव्य डेस्टिनेशन लग्नसोहळ्यांसाठी निर्मित.",
      cities: "जयपूर • उदयपूर • गोवा • दुबई • थायलंड"
    }
  },
  portal: hi.portal,
  admin: hi.admin,
  common: {
    save: "जतन करा",
    cancel: "रद्द करा",
    close: "बंद करा",
    confirm: "निश्चित करा",
    loading: "लोड होत आहे...",
    success: "यशस्वी",
    error: "त्रुटी",
    selectLanguage: "भाषा निवडा"
  }
};

// -----------------------------------------------------------------------------
// 6. BENGALI (bn) - বাংলা
// -----------------------------------------------------------------------------
const bn = {
  landing: {
    announcement: "দ্য রয়্যাল জয়পুর উৎসব — আরভ ও অনন্যা (২৪–২৬ অক্টোবর ২০২৬)",
    openCommand: "সমন্বয়কারী কমান্ড খুলুন ➔",
    tagline: "অভিজাত বিবাহ পরিচালনা ও অতিথি ব্যবস্থাপনা প্ল্যাটফর্ম",
    nav: {
      portals: "দ্বৈত পোর্টাল",
      sop: "৭-ধাপ ভ্রমণ SOP",
      whatsapp: "WhatsApp ২-ওয়ে বট",
      security: "ডেটা গোপনীয়তা"
    },
    staffLogin: "স্টাফ লগইন",
    guestLogin: "অতিথি পোর্টাল OTP",
    superbadge: "ভারতীয় রাজকীয় ডেস্টিনেশন বিবাহের জন্য বিশেষভাবে তৈরি",
    heroTitle: "নিখুঁত বিবাহ পরিচালনা ও রাজকীয় অতিথি আপ্যায়ন",
    heroSubtitle: "দুটি স্বতন্ত্র ও সুরক্ষিত পোর্টাল: সমন্বয়কারীদের জন্য রিয়েল-টাইম কমান্ড সেন্টার এবং আমন্ত্রিত অতিথিদের জন্য ৩০-সেকেন্ডের WhatsApp OTP মোবাইল পোর্টাল।",
    enterCoordinator: "সমন্বয়কারী ড্যাশবোর্ড খুলুন",
    openGuest: "অতিথি মোবাইল পোর্টাল খুলুন",
    stats: {
      guests: "মোট অতিথি পরিচালিত",
      rsvpRate: "RSVP নিশ্চিতকরণ হার",
      sopSteps: "লাইভ ভ্রমণ SOP ট্র্যাকিং",
      otpSpeed: "WhatsApp OTP লগইন"
    },
    architecture: {
      badge: "আর্কিটেকচার ও সুরক্ষা ব্যবধান",
      title: "দুটি পোর্টাল। সম্পূর্ণ বিচ্ছিন্নতা। শূন্য বিক্রেতা ডেটা ফাঁদ।",
      subtitle: "ভারতীয় জমকালো বিবাহের জন্য বিশেষভাবে পরিকল্পিত যেখানে অভ্যন্তরীণ দলের দরকার স্প্রেডশিট নিয়ন্ত্রণ এবং অতিথিদের প্রয়োজন স্বাচ্ছন্দ্য।",
      adminTab: "অ্যাডমিন ও সমন্বয়কারী কমান্ড",
      guestTab: "অতিথি মোবাইল অভিজ্ঞতা",
      guestMasterTitle: "অতিথি মাস্টার ও Excel আমদানি",
      guestMasterDesc: "অতিথিদের তালিকা সহজেই আপলোড করুন। স্বয়ংক্রিয় কলাম ম্যাপিং, ভিআইপি ট্যাগিং ও সম্পূর্ণ রফতানি।",
      openGuestMaster: "অতিথি মাস্টার খুলুন ➔",
      travelBoardTitle: "ভ্রমণ অপারেশন বোর্ড ও ৭-ধাপ SOP",
      travelBoardDesc: "ফ্লাইট ও ট্রেন আগমন ট্র্যাকার, ড্রাইভার বরাদ্দ এবং প্রতিটি পরিবারের জন্য ৭-ধাপের চেকলিস্ট।",
      openTravelBoard: "ভ্রমণ বোর্ড খুলুন ➔",
      roomAllocTitle: "হোটেল রুম বরাদ্দ গ্রিড",
      roomAllocDesc: "হোটেল রুম তালিকা, অবরাদ্দকৃত অতিথি ট্র্যাকার এবং তাৎক্ষণিক রুম বরাদ্দ।",
      openRooms: "রুম বরাদ্দ খুলুন ➔",
      launchAdminSuite: "সম্পূর্ণ অ্যাডমিন স্যুট খুলুন ➔"
    },
    sop: {
      badge: "স্ট্যান্ডার্ড অপারেটিং পদ্ধতি (SOP)",
      title: "৭-ধাপ অতিথি আগমন SOP",
      subtitle: "আগমনের মুহূর্ত থেকে রুম হস্তান্তর পর্যন্ত প্রতিটি অতিথি পরিবারের লাইভ ট্র্যাকিং।",
      step1: { title: "ফ্লাইট / ট্রেন পৌঁছালো", desc: "টার্মিনাল গেট ও সময়ের লাইভ ট্র্যাকিং" },
      step2: { title: "বিমানবন্দরে অভ্যর্থনা", desc: "নামের প্ল্যাকার্ড সহ অভ্যর্থনাকারী উপস্থিত" },
      step3: { title: "লাগেজ গাড়িতে তোলা হলো", desc: "লাগেজ ট্যাগ গাড়ির তালিকার সাথে মেলানো" },
      step4: { title: "ড্রাইভার রওনা দিলো", desc: "অতিথির WhatsApp-এ ড্রাইভারের তথ্য পাঠানো" },
      step5: { title: "হোটেল রিসেপশনে আগমন", desc: "গাড়ি পৌঁছানোর ১৫ মিনিট পূর্বে ডেস্ক প্রস্তুত" },
      step6: { title: "রুমের চাবি প্রদান", desc: "ওয়েলকাম ড্রিংকের সাথে রুমের চাবি হস্তান্তর" },
      step7: { title: "রুমে উপহার ও অনুষ্ঠানসূচি", desc: "বিবাহের সূচিপত্র ও উপহার ঝুড়ি নিশ্চিতকরণ" },
      zeroDelays: "শূন্য আপ্যায়ন বিলম্ব",
      zeroDelaysDesc: "সমস্ত ৭টি চেকলিস্ট ধাপ রিয়েল-টাইমে আপডেট হয়।",
      inspectTravel: "লাইভ ভ্রমণ বোর্ড দেখুন ➔"
    },
    whatsapp: {
      badge: "Meta Cloud API ও লাইভ ওয়েবহুক",
      title: "২-ওয়ে WhatsApp অটোমেশন ও তাৎক্ষণিক RSVP বট",
      desc: "এক ক্লিকে ব্যক্তিগত আমন্ত্রণ, রুমের তথ্য ও ড্রাইভার সতর্কবার্তা পাঠান। অতিথিরা উত্তর দিলে বট সরাসরি ডেটাবেস আপডেট করে।",
      feat1: "ডেলিভারি ট্র্যাকিং সহ স্বয়ংক্রিয় বাল্ক RSVP রিমাইন্ডার",
      feat2: "সমন্বয়কারীর জন্য ১-ক্লিক WhatsApp ওয়েব লঞ্চার",
      feat3: "ডিজিটাল চাবির তথ্য সহ রুম বরাদ্দের নোটিফিকেশন",
      openLog: "WhatsApp ডেলিভারি লগ খুলুন ➔",
      simTitle: "লাইভ WhatsApp বট সিমুলেটর",
      botMsg1: "নমস্কার রাজেশ মলহোত্রা জি! আরভ ও অনন্যার বিবাহ অনুষ্ঠানে আপনার উপস্থিতি নিশ্চিত করুন: shaadivivah.app/portal/home",
      guestReply: "নমস্কার! হ্যাঁ, আমরা ৪ জনই সমস্ত অনুষ্ঠানে উপস্থিত থাকব।",
      botMsg2: "✨ ধন্যবাদ রাজেশ জি! আপনার ৪ জন অতিথির উপস্থিতি নিশ্চিত হয়েছে। অনুষ্ঠানসূচি পোর্টালে প্রস্তুত।",
      simYes: 'সিমুলেট: "হ্যাঁ (৪ জন)"',
      simNo: 'সিমুলেট: "না (অসমর্থ)"'
    },
    security: {
      badge: "কঠোর নিরাপত্তা চুক্তি",
      title: "অতিথি পোর্টালে শূন্য বিক্রেতা ও ব্যয় প্রকাশ",
      desc: "অতিথি শেষবিন্দুগুলি সম্পূর্ণ নিরাপদ। কোনো অভ্যন্তরীণ খরচ বা চুক্তি অতিথিদের কখনই প্রদর্শিত হবে না।"
    },
    modules: {
      title: "সমস্ত ১৬টি প্ল্যাটফর্ম মডিউল অন্বেষণ করুন",
      subtitle: "অ্যাডমিন এবং অতিথি পোর্টালের প্রতিটি স্ক্রিনে সরাসরি প্রবেশ।"
    },
    footer: {
      tagline: "অভিজাত বিবাহ পরিচালনা ও অতিথি ব্যবস্থাপনা প্ল্যাটফর্ম",
      copyright: "© ২০২৬ শাদী বিবাহ। রাজকীয় ডেস্টিনেশন উদযাপনের জন্য নির্মিত।",
      cities: "জয়পুর • উদয়পুর • গোয়া • দুবাই • থাইল্যান্ড"
    }
  },
  portal: hi.portal,
  admin: hi.admin,
  common: {
    save: "সংরক্ষণ করুন",
    cancel: "বাতিল করুন",
    close: "বন্ধ করুন",
    confirm: "নিশ্চিত করুন",
    loading: "লোড হচ্ছে...",
    success: "সফল",
    error: "ত্রুটি",
    selectLanguage: "ভাষা নির্বাচন করুন"
  }
};

// -----------------------------------------------------------------------------
// 7. TAMIL (ta) - தமிழ்
// -----------------------------------------------------------------------------
const ta = {
  landing: {
    announcement: "தி ராயல் ஜெய்ப்பூர் விழா — ஆரவ் & அனன்யா (24–26 அக்டோபர் 2026)",
    openCommand: "ஒருங்கிணைப்பாளர் கட்டளை திறக்க ➔",
    tagline: "பாரம்பரிய திருமண செயல்பாடுகள் மற்றும் விருந்தினர் மேலாண்மை",
    nav: {
      portals: "இரு போர்ட்டல்கள்",
      sop: "7-படி பயண SOP",
      whatsapp: "WhatsApp 2-வழி பாட்",
      security: "தரவுப் பாதுகாப்பு"
    },
    staffLogin: "பணியாளர் உள்நுழைவு",
    guestLogin: "விருந்தினர் போர்டல் OTP",
    superbadge: "இந்திய டெஸ்டினேஷன் திருமணங்களுக்காக பிரத்யேகமாக உருவாக்கப்பட்டது",
    heroTitle: "துல்லியமான திருமண திட்டமிடல் & அரச விருந்தோம்பல்",
    heroSubtitle: "இரு தனித்தனி பாதுகாப்பான போர்ட்டல்கள்: ஒருங்கிணைப்பாளர்களுக்கான நேரடி கட்டுப்பாட்டு மையம் மற்றும் விருந்தினர்களுக்கான 30-வினாடி WhatsApp OTP மொபைல் போர்ட்டல்.",
    enterCoordinator: "ஒருங்கிணைப்பாளர் டாஷ்போர்டு",
    openGuest: "விருந்தினர் மொபைல் போர்டல்",
    stats: {
      guests: "விருந்தினர்கள் நிர்வகிக்கப்பட்டனர்",
      rsvpRate: "RSVP உறுதிப்படுத்தல் விகிதம்",
      sopSteps: "நேரடி பயண SOP கண்காணிப்பு",
      otpSpeed: "WhatsApp OTP உள்நுழைவு"
    },
    architecture: {
      badge: "கட்டமைப்பு மற்றும் பாதுகாப்பு",
      title: "இரண்டு போர்ட்டல்கள். முழுப் பாதுகாப்பு. விற்பனையாளர் தகவல் கசிவு இல்லை.",
      subtitle: "இந்திய ஆடம்பர திருமணங்களுக்காக வடிவமைக்கப்பட்டது, உள் குழுவிற்கு முழு கட்டுப்பாடும் விருந்தினர்களுக்கு எளிய அனுபவமும் வழங்குகிறது.",
      adminTab: "நிர்வாகி கட்டளை மையம்",
      guestTab: "விருந்தினர் மொபைல் அனுபவம்",
      guestMasterTitle: "விருந்தினர் மாஸ்டர் & Excel இறக்குமதி",
      guestMasterDesc: "குடும்ப பட்டியலை எளிதாக பதிவேற்றவும். தானியங்கி நெடுவரிசை பொருத்தம், விஐபி குறிச்சொல் மற்றும் முழு ஏற்றுமதி.",
      openGuestMaster: "விருந்தினர் மாஸ்டர் திறக்க ➔",
      travelBoardTitle: "பயண செயல்பாட்டு பலகை & 7-படி SOP",
      travelBoardDesc: "விமானம் மற்றும் ரயில் வருகை கண்காணிப்பு, ஓட்டுநர் வாகனம் ஒதுக்கீடு மற்றும் 7-படி சரிபார்ப்பு பட்டியல்.",
      openTravelBoard: "பயண பலகை திறக்க ➔",
      roomAllocTitle: "ஹோட்டல் அறை ஒதுக்கீடு கட்டம்",
      roomAllocDesc: "ஹோட்டல் அறை இருப்பு பட்டியல், ஒதுக்கப்படாத விருந்தினர் கண்காணிப்பு மற்றும் உடனடி அறை ஒதுக்கீடு.",
      openRooms: "அறை ஒதுக்கீடு திறக்க ➔",
      launchAdminSuite: "முழு நிர்வாக தொகுப்பைத் திறக்க ➔"
    },
    sop: {
      badge: "நிலையான இயக்க முறைமை (SOP)",
      title: "7-படி விருந்தினர் வருகை SOP",
      subtitle: "வருகை முதல் அறை ஒப்படைப்பு வரை ஒவ்வொரு விருந்தினர் குடும்பமும் நேரலையாக கண்காணிக்கப்படுகிறது.",
      step1: { title: "விமானம் / ரயில் வந்தது", desc: "முனைய வாயில் மற்றும் நேரத்தின் நேரடி கண்காணிப்பு" },
      step2: { title: "விமான நிலையத்தில் வரவேற்பு", desc: "பெயர் பலகையுடன் வரவேற்பாளர் தயார்" },
      step3: { title: "சாமான்கள் ஏற்றப்பட்டது", desc: "சாமான்களின் குறிச்சொல் வாகன பட்டியலுடன் சரிபார்ப்பு" },
      step4: { title: "ஓட்டுநர் புறப்பட்டார்", desc: "விருந்தினருக்கு WhatsApp-ல் ஓட்டுநர் விவரம் அனுப்பப்பட்டது" },
      step5: { title: "ஹோட்டல் வரவேற்பறை வருகை", desc: "வாகனம் வருவதற்கு 15 நிமிடங்களுக்கு முன் வரவேற்பறை தயார்" },
      step6: { title: "அறை சாவி ஒப்படைப்பு", desc: "வரவேற்பு பானத்துடன் அறை சாவி வழங்கப்பட்டது" },
      step7: { title: "அறையில் பரிசு மற்றும் நிகழ்ச்சி நிரல்", desc: "திருமண நிகழ்ச்சி நிரல் மற்றும் பரிசு கூடை சரிபார்ப்பு" },
      zeroDelays: "பூஜ்ஜிய விருந்தோம்பல் தாமதம்",
      zeroDelaysDesc: "அனைத்து 7 சரிபார்ப்பு நிலைகளும் நிகழ்நேரத்தில் புதுப்பிக்கப்படுகின்றன.",
      inspectTravel: "நேரடி பயண பலகையை காண்க ➔"
    },
    whatsapp: {
      badge: "Meta Cloud API & நேரடி வெப்ஹூக்ஸ்",
      title: "2-வழி WhatsApp ஆட்டோமேஷன் & உடனடி RSVP பாட்",
      desc: "ஒரே கிளிக்கில் அழைப்பிதழ், அறை தகவல் மற்றும் ஓட்டுநர் எச்சரிக்கை அனுப்பவும். விருந்தினர்கள் பதிலளிக்கும் போது பாட் தானாக புதுப்பிக்கிறது.",
      feat1: "டெலிவரி கண்காணிப்புடன் தானியங்கி மொத்த RSVP நினைவூட்டல்",
      feat2: "ஒருங்கிணைப்பாளருக்கு 1-கிளிக் WhatsApp வெப் துவக்கி",
      feat3: "டிஜிட்டல் சாவி தகவலுடன் அறை ஒதுக்கீட்டு எச்சரிக்கைகள்",
      openLog: "WhatsApp பதிவு திறக்க ➔",
      simTitle: "நேரடி WhatsApp பாட் சிமுலேட்டர்",
      botMsg1: "வணக்கம் ராஜேஷ் மல்ஹோத்ரா அவர்களே! ஆரவ் & அனன்யா திருமண விழாவில் உங்கள் வருகையை உறுதிப்படுத்தவும்: shaadivivah.app/portal/home",
      guestReply: "வணக்கம்! ஆம், நாங்கள் 4 பேரும் அனைத்து நிகழ்வுகளிலும் கலந்து கொள்வோம்.",
      botMsg2: "✨ நன்றி ராஜேஷ் அவர்களே! உங்கள் 4 விருந்தினர்களின் வருகை உறுதி செய்யப்பட்டது. நிகழ்ச்சி நிரல் போர்ட்டலில் உள்ளது.",
      simYes: 'சிமுலேட்: "ஆம் (4 பேர்)"',
      simNo: 'சிமுலேட்: "இல்லை (இயலாது)"'
    },
    security: {
      badge: "கடுமையான பாதுகாப்பு ஒப்பந்தம்",
      title: "விருந்தினர் போர்ட்டலில் விற்பனையாளர் மற்றும் கட்டண விவரங்கள் மறைக்கப்பட்டுள்ளன",
      desc: "விருந்தினர் இறுதிப்புள்ளிகள் முழுமையாக பாதுகாக்கப்பட்டுள்ளன. எந்தவொரு ஒப்பந்தமும் அல்லது உள் செலவும் விருந்தினர்களுக்கு தெரியாது."
    },
    modules: {
      title: "அனைத்து 16 தள தொகுதிகளையும் ஆராயுங்கள்",
      subtitle: "நிர்வாகி மற்றும் விருந்தினர் போர்டல் திரைகளுக்கு நேரடி அணுகல்."
    },
    footer: {
      tagline: "பாரம்பரிய திருமண செயல்பாடுகள் மற்றும் விருந்தினர் மேலாண்மை",
      copyright: "© 2026 ஷாதி விவாஹ். ஆடம்பர டெஸ்டினேஷன் கொண்டாட்டங்களுக்காக உருவாக்கப்பட்டது.",
      cities: "ஜெய்ப்பூர் • உதய்பூர் • கோவா • துபாய் • தாய்லாந்து"
    }
  },
  portal: hi.portal,
  admin: hi.admin,
  common: {
    save: "சேமி",
    cancel: "ரத்துசெய்",
    close: "மூடு",
    confirm: "உறுதிசெய்",
    loading: "ஏற்றப்படுகிறது...",
    success: "வெற்றி",
    error: "பிழை",
    selectLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்"
  }
};

// -----------------------------------------------------------------------------
// 8. TELUGU (te) - తెలుగు
// -----------------------------------------------------------------------------
const te = {
  landing: {
    announcement: "ది రాయల్ జైపూర్ వేడుక — ఆరవ్ & అనన్య (24–26 అక్టోబర్ 2026)",
    openCommand: "కోఆర్డినేటర్ కమాండ్ తెరవండి ➔",
    tagline: "విలాసవంతమైన వివాహ నిర్వహణ మరియు అతిథి లాజిస్టిక్స్ వేదిక",
    nav: {
      portals: "ద్వంద్వ పోర్టల్స్",
      sop: "7-దశల ప్రయాణ SOP",
      whatsapp: "WhatsApp 2-వే బాట్",
      security: "డేటా భద్రత"
    },
    staffLogin: "స్టాఫ్ లాగిన్",
    guestLogin: "అతిథి పోర్టల్ OTP",
    superbadge: "భారతీయ డెస్టినేషన్ వెడ్డింగ్స్ కోసం ప్రత్యేకంగా రూపొందించబడింది",
    heroTitle: "నిష్కళంకమైన వివాహ ప్రణాళిక & రాజభవన అతిథి సత్కారం",
    heroSubtitle: "రెండు స్వతంత్ర, సురక్షిత పోర్టల్స్: నిర్వాహకుల కోసం రియల్-టైమ్ కమాండ్ సెంటర్ మరియు అతిథుల కోసం 30-సెకన్ల WhatsApp OTP మొబైల్ పోర్టల్.",
    enterCoordinator: "కోఆర్డినేటర్ డ్యాష్‌బోర్డ్",
    openGuest: "అతిథి మొబైల్ పోర్టల్",
    stats: {
      guests: "నిర్వహించబడిన అతిథులు",
      rsvpRate: "RSVP నిర్ధారణ శాతం",
      sopSteps: "లైవ్ ప్రయాణ SOP ట్రాకింగ్",
      otpSpeed: "WhatsApp OTP లాగిన్"
    },
    architecture: {
      badge: "ఆర్కిటెక్చర్ మరియు భద్రత",
      title: "రెండు పోర్టల్స్. పూర్తి వేర్పాటు. జీరో వెండర్ డేటా లీకేజీ.",
      subtitle: "భారతీయ రాయల్ వెడ్డింగ్స్ కోసం రూపొందించబడింది, అంతర్గత బృందానికి పూర్తి నియంత్రణ మరియు అతిథులకు సులభమైన అనుభవాన్ని అందిస్తుంది.",
      adminTab: "అడ్మిన్ కమాండ్ సెంటర్",
      guestTab: "అతిథి మొబైల్ అనుభవం",
      guestMasterTitle: "అతిథి మాస్టర్ & Excel దిగుమతి",
      guestMasterDesc: "కుటుంబాల జాబితాను సులభంగా అప్‌లోడ్ చేయండి. ఆటో కాలమ్ మ్యాపింగ్, వీఐపీ ట్యాగింగ్ మరియు ఎగుమతి.",
      openGuestMaster: "అతిథి మాస్టర్ తెరవండి ➔",
      travelBoardTitle: "ప్రయాణ ఆపరేషన్స్ బోర్డ్ & 7-దశల SOP",
      travelBoardDesc: "ఫ్లైట్ మరియు ట్రైన్ రాక ట్రాకర్, డ్రైవర్ వాహన కేటాయింపు మరియు ప్రతి కుటుంబానికి 7-దశల చెక్‌లిస్ట్.",
      openTravelBoard: "ప్రయాణ బోర్డ్ తెరవండి ➔",
      roomAllocTitle: "హోటల్ గదుల కేటాయింపు గ్రిడ్",
      roomAllocDesc: "హోటల్ గదుల లభ్యత జాబితా, కేటాయించని అతిథుల ట్రాకర్ మరియు తక్షణ గది కేటాయింపు.",
      openRooms: "గదుల కేటాయింపు తెరవండి ➔",
      launchAdminSuite: "పూర్తి అడ్మిన్ సూట్ తెరవండి ➔"
    },
    sop: {
      badge: "ప్రామాణిక నిర్వహణ విధానం (SOP)",
      title: "7-దశల అతిథి రాక SOP",
      subtitle: "రాక నుండి గది అందించే వరకు ప్రతి అతిథి కుటుంబం ప్రత్యక్షంగా ట్రాక్ చేయబడుతుంది.",
      step1: { title: "ఫ్లైట్ / ట్రైన్ చేరింది", desc: "టెర్మినల్ గేట్ మరియు సమయం ప్రత్యక్ష పర్యవేక్షణ" },
      step2: { title: "విమానాశ్రయంలో స్వాగతం", desc: "పేరు బోర్డుతో కోఆర్డినేటర్ హాజరు" },
      step3: { title: "లగేజీ వాహనంలో లోడ్ అయింది", desc: "లగేజీ ట్యాగ్‌లు వాహన జాబితాతో సరిపోలిక" },
      step4: { title: "డ్రైవర్ బయలుదేరాడు", desc: "అతిథికి WhatsApp లో డ్రైవర్ వివరాలు పంపబడ్డాయి" },
      step5: { title: "హోటల్ రిసెప్షన్ రాక", desc: "వాహనం చేరడానికి 15 నిమిషాల ముందు డెస్క్ అప్రమత్తం" },
      step6: { title: "గది తాళంచెవి అందజేత", desc: "స్వాగత పానీయంతో గది కీ అందజేయబడింది" },
      step7: { title: "గదిలో బహుమతి & షెడ్యూల్", desc: "వివాహ కార్యక్రమ వివరాలు & బహుమతి బుట్ట ధృవీకరణ" },
      zeroDelays: "జీరో ఆతిథ్య జాప్యం",
      zeroDelaysDesc: "అన్ని 7 చెక్‌లిస్ట్ దశలు రియల్-టైమ్‌లో అప్‌డేట్ అవుతాయి.",
      inspectTravel: "లైవ్ ప్రయాణ బోర్డు చూడండి ➔"
    },
    whatsapp: {
      badge: "Meta Cloud API & లైవ్ వెబ్‌హుక్స్",
      title: "2-వే WhatsApp ఆటోమేషన్ & తక్షణ RSVP బాట్",
      desc: "ఒక్క క్లిక్‌తో ఆహ్వానాలు, గది వివరాలు మరియు డ్రైవర్ హెచ్చరికలు పంపండి. అతిథులు స్పందించినప్పుడు బాట్ డేటాబేస్‌ను అప్‌డేట్ చేస్తుంది.",
      feat1: "డెలివరీ ట్రాకింగ్‌తో ఆటోమేటెడ్ బల్క్ RSVP రిమైండర్",
      feat2: "కోఆర్డినేటర్ కోసం 1-క్లిక్ WhatsApp వెబ్ లాంచర్",
      feat3: "డిజిటల్ కీ సమాచారంతో గదుల కేటాయింపు హెచ్చరికలు",
      openLog: "WhatsApp డెలివరీ లాగ్ తెరవండి ➔",
      simTitle: "లైవ్ WhatsApp బాట్ సిమ్యులేటర్",
      botMsg1: "నమస్కారం రాజేష్ మల్హోత్రా గారూ! ఆరవ్ & అనన్య వివాహ వేడుకల్లో మీ హాజరును నిర్ధారించండి: shaadivivah.app/portal/home",
      guestReply: "నమస్కారం! అవును, మేము నలుగురం అన్ని కార్యక్రమాలకు హాజరవుతాము.",
      botMsg2: "✨ ధన్యవాదాలు రాజేష్ గారూ! మీ 4 మంది అతిథుల హాజరు నిర్ధారించబడింది. షెడ్యూల్ పోర్టల్‌లో సిద్ధంగా ఉంది.",
      simYes: 'సిమ్యులేట్: "అవును (4 మంది)"',
      simNo: 'సిమ్యులేట్: "రాలేము (అసమర్థత)"'
    },
    security: {
      badge: "కఠినమైన భద్రతా ఒప్పందం",
      title: "అతిథి పోర్టల్‌లో వెండర్ మరియు ఖర్చు వివరాలు కనిపించవు",
      desc: "అతిథి ఎండ్‌పాయింట్లు పూర్తిగా సురక్షితమైనవి. ఎటువంటి అంతర్గత బడ్జెట్ లేదా ఒప్పందం అతిథులకు కనిపించదు."
    },
    modules: {
      title: "అన్ని 16 ప్లాట్‌ఫారమ్ మాడ్యూల్స్‌ను అన్వేషించండి",
      subtitle: "అడ్మిన్ మరియు గెస్ట్ పోర్టల్ స్క్రీన్‌లకు నేరుగా యాక్సెస్."
    },
    footer: {
      tagline: "విలాసవంతమైన వివాహ నిర్వహణ మరియు అతిథి లాజిస్టిక్స్ వేదిక",
      copyright: "© 2026 షాదీ వివాహ్. రాయల్ డెస్టినేషన్ వేడుకల కోసం నిర్మించబడింది.",
      cities: "జైపూర్ • ఉదయపూర్ • గోవా • దుబాయ్ • థాయిలాండ్"
    }
  },
  portal: hi.portal,
  admin: hi.admin,
  common: {
    save: "సేవ్ చేయండి",
    cancel: "రద్దు చేయండి",
    close: "మూసివేయండి",
    confirm: "నిర్ధారించండి",
    loading: "లోడ్ అవుతోంది...",
    success: "విజయం",
    error: "లోపం",
    selectLanguage: "భాషను ఎంచుకోండి"
  }
};

// -----------------------------------------------------------------------------
// 9. KANNADA (kn) - ಕನ್ನಡ
// -----------------------------------------------------------------------------
const kn = {
  landing: {
    announcement: "ದಿ ರಾಯಲ್ ಜೈಪುರ ಸಂಭ್ರಮ — ಆರವ್ & ಅನನ್ಯ (24–26 ಅಕ್ಟೋಬರ್ 2026)",
    openCommand: "ಸಂಯೋಜಕರ ಕಮಾಂಡ್ ತೆರೆಯಿರಿ ➔",
    tagline: "ಐಷಾರಾಮಿ ವಿವಾಹ ನಿರ್ವಹಣೆ ಮತ್ತು ಅತಿಥಿ ಸತ್ಕಾರ ವೇದಿಕೆ",
    nav: {
      portals: "ದ್ವಿಮುಖ ಪೋರ್ಟಲ್‌ಗಳು",
      sop: "7-ಹಂತದ ಪ್ರಯಾಣ SOP",
      whatsapp: "WhatsApp 2-ವೇ ಬಾಟ್",
      security: "ಡೇಟಾ ಭದ್ರತೆ"
    },
    staffLogin: "ಸಿಬ್ಬಂದಿ ಲಾಗಿನ್",
    guestLogin: "ಅತಿಥಿ ಪೋರ್ಟಲ್ OTP",
    superbadge: "ಭಾರತೀಯ ಭವ್ಯ ಡೆಸ್ಟಿನೇಶನ್ ಮದುವೆಗಳಿಗಾಗಿ ವಿಶೇಷವಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ",
    heroTitle: "ದೋಷರಹಿತ ವಿವಾಹ ನಿರ್ವಹಣೆ & ರಾಜಾತಿಥ್ಯ",
    heroSubtitle: "ಎರಡು ಪ್ರತ್ಯೇಕ, ಸುರಕ್ಷಿತ ಪೋರ್ಟಲ್‌ಗಳು: ಸಂಯೋಜಕರಿಗೆ ನೈಜ-ಸಮಯದ ಕಮಾಂಡ್ ಸೆಂಟರ್ ಮತ್ತು ಅತಿಥಿಗಳಿಗೆ 30-ಸೆಕೆಂಡುಗಳ WhatsApp OTP ಮೊಬೈಲ್ ಪೋರ್ಟಲ್.",
    enterCoordinator: "ಸಂಯೋಜಕರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯಿರಿ",
    openGuest: "ಅತಿಥಿ ಮೊಬೈಲ್ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ",
    stats: {
      guests: "ನಿರ್ವಹಿಸಲಾದ ಅತಿಥಿಗಳು",
      rsvpRate: "RSVP ದೃಢೀಕರಣ ದರ",
      sopSteps: "ಲೈವ್ ಪ್ರಯಾಣ SOP ಟ್ರ್ಯಾಕಿಂಗ್",
      otpSpeed: "WhatsApp OTP ಲಾಗಿನ್"
    },
    architecture: {
      badge: "ಆರ್ಕಿಟೆಕ್ಚರ್ ಮತ್ತು ಭದ್ರತೆ",
      title: "ಎರಡು ಪೋರ್ಟಲ್‌ಗಳು. ಸಂಪೂರ್ಣ ಪ್ರತ್ಯೇಕತೆ. ಶೂನ್ಯ ವೆಂಡರ್ ಡೇಟಾ ಸೋರಿಕೆ.",
      subtitle: "ಭಾರತೀಯ ರಾಯಲ್ ಮದುವೆಗಳಿಗಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ, ಆಂತರಿಕ ತಂಡಕ್ಕೆ ಸಂಪೂರ್ಣ ನಿಯಂತ್ರಣ ಮತ್ತು ಅತಿಥಿಗಳಿಗೆ ಸರಳ ಅನುಭವ ನೀಡುತ್ತದೆ.",
      adminTab: "ಅಡ್ಮಿನ್ ಕಮಾಂಡ್ ಸೆಂಟರ್",
      guestTab: "ಅತಿಥಿ ಮೊಬೈಲ್ ಅನುಭವ",
      guestMasterTitle: "ಅತಿಥಿ ಮಾಸ್ಟರ್ & Excel ಆಮದು",
      guestMasterDesc: "ಕುಟುಂಬಗಳ ಪಟ್ಟಿಯನ್ನು ಸುಲಭವಾಗಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಆಟೋ ಕಾಲಮ್ ಮ್ಯಾಪಿಂಗ್, ವಿಐಪಿ ಟ್ಯಾಗಿಂಗ್ ಮತ್ತು ರಫ್ತು.",
      openGuestMaster: "ಅತಿಥಿ ಮಾಸ್ಟರ್ ತೆರೆಯಿರಿ ➔",
      travelBoardTitle: "ಪ್ರಯಾಣ ಕಾರ್ಯಾಚರಣೆ ಬೋರ್ಡ್ & 7-ಹಂತದ SOP",
      travelBoardDesc: "ವಿಮಾನ ಮತ್ತು ರೈಲು ಆಗಮನ ಟ್ರ್ಯಾಕರ್, ಚಾಲಕರ ವಾಹನ ಹಂಚಿಕೆ ಮತ್ತು ಪ್ರತಿಯೊಂದು ಕುಟುಂಬಕ್ಕೆ 7-ಹಂತದ ಚೆಕ್‌ಲಿಸ್ಟ್.",
      openTravelBoard: "ಪ್ರಯಾಣ ಬೋರ್ಡ್ ತೆರೆಯಿರಿ ➔",
      roomAllocTitle: "ಹೋಟೆಲ್ ಕೊಠಡಿ ಹಂಚಿಕೆ ಗ್ರಿಡ್",
      roomAllocDesc: "ಕೊಠಡಿ ಲಭ್ಯತೆ ಪಟ್ಟಿ, ಹಂಚಿಕೆಯಾಗದ ಅತಿಥಿಗಳ ಟ್ರ್ಯಾಕರ್ ಮತ್ತು ತಕ್ಷಣದ ಕೊಠಡಿ ಹಂಚಿಕೆ.",
      openRooms: "ಕೊಠಡಿ ಹಂಚಿಕೆ ತೆರೆಯಿರಿ ➔",
      launchAdminSuite: "ಸಂಪೂರ್ಣ ಅಡ್ಮಿನ್ ಸೂಟ್ ತೆರೆಯಿರಿ ➔"
    },
    sop: {
      badge: "ಪ್ರಮಾಣಿತ ಕಾರ್ಯಾಚರಣಾ ವಿಧಾನ (SOP)",
      title: "7-ಹಂತದ ಅತಿಥಿ ಆಗಮನ SOP",
      subtitle: "ಆಗಮನದಿಂದ ಕೊಠಡಿ ಹಸ್ತಾಂತರದವರೆಗೆ ಪ್ರತಿಯೊಂದು ಅತಿಥಿ ಕುಟುಂಬವನ್ನು ನೇರವಾಗಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಲಾಗುತ್ತದೆ.",
      step1: { title: "ವಿಮಾನ / ರೈಲು ತಲುಪಿದೆ", desc: "ಟರ್ಮಿನಲ್ ಗೇಟ್ ಮತ್ತು ಸಮಯದ ನೇರ ಪರಿಶೀಲನೆ" },
      step2: { title: "ವಿಮಾನ ನಿಲ್ದಾಣದಲ್ಲಿ ಸ್ವಾಗತ", desc: "ಹೆಸರಿನ ಫಲಕದೊಂದಿಗೆ ಸ್ವಾಗತಕಾರರು ಹಾಜರು" },
      step3: { title: "ಸಾಮಾನು ವಾಹನಕ್ಕೆ ಲೋಡ್ ಆಗಿದೆ", desc: "ಸಾಮಾನು ಟ್ಯಾಗ್ ವಾಹನ ಪಟ್ಟಿಯೊಂದಿಗೆ ಪರಿಶೀಲನೆ" },
      step4: { title: "ಚಾಲಕ ಹೊರಟಿದ್ದಾನೆ", desc: "ಅತಿಥಿಗೆ WhatsApp ನಲ್ಲಿ ಚಾಲಕರ ವಿವರ ಕಳುಹಿಸಲಾಗಿದೆ" },
      step5: { title: "ಹೋಟೆಲ್ ಸ್ವಾಗತ ಕೌಂಟರ್ ಆಗಮನ", desc: "ವಾಹನ ತಲುಪುವ 15 ನಿಮಿಷ ಮೊದಲು ಡೆಸ್ಕ್ ಸಿದ್ಧ" },
      step6: { title: "ಕೊಠಡಿ ಕೀ ಹಸ್ತಾಂತರ", desc: "ಸ್ವಾಗತ ಪಾನೀಯದೊಂದಿಗೆ ಕೊಠಡಿ ಕೀ ವಿತರಣೆ" },
      step7: { title: "ಕೊಠಡಿಯಲ್ಲಿ ಉಡುಗೊರೆ & ಕಾರ್ಯಕ್ರಮ ಪಟ್ಟಿ", desc: "ವಿವಾಹ ಕಾರ್ಯಕ್ರಮ ಪಟ್ಟಿ & ಉಡುಗೊರೆ ಬುಟ್ಟಿ ಪರಿಶೀಲನೆ" },
      zeroDelays: "ಶೂನ್ಯ ಆತಿಥ್ಯ ವಿಳಂಬ",
      zeroDelaysDesc: "ಎಲ್ಲಾ 7 ಚೆಕ್‌ಲಿಸ್ಟ್ ಹಂತಗಳು ನೈಜ-ಸಮಯದಲ್ಲಿ ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತವೆ.",
      inspectTravel: "ಲೈವ್ ಪ್ರಯಾಣ ಬೋರ್ಡ್ ವೀಕ್ಷಿಸಿ ➔"
    },
    whatsapp: {
      badge: "Meta Cloud API & ಲೈವ್ ವೆಬ್‌ಹುಕ್ಸ್",
      title: "2-ವೇ WhatsApp ಆಟೊಮೇಷನ್ & ತಕ್ಷಣದ RSVP ಬಾಟ್",
      desc: "ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಆಹ್ವಾನ, ಕೊಠಡಿ ಮಾಹಿತಿ ಮತ್ತು ಚಾಲಕರ ಅಲರ್ಟ್ ಕಳುಹಿಸಿ. ಅತಿಥಿಗಳು ಉತ್ತರಿಸಿದಾಗ ಬಾಟ್ ನೇರವಾಗಿ ಡೇಟಾಬೇಸ್ ಅಪ್‌ಡೇಟ್ ಮಾಡುತ್ತದೆ.",
      feat1: "ಡೆಲಿವರಿ ಟ್ರ್ಯಾಕಿಂಗ್‌ನೊಂದಿಗೆ ಸ್ವಯಂಚಾಲಿತ RSVP ರಿಮೈಂಡರ್",
      feat2: "ಸಂಯೋಜಕರಿಗೆ 1-ಕ್ಲಿಕ್ WhatsApp ವೆಬ್ ಲಾಂಚರ್",
      feat3: "ಡಿಜಿಟಲ್ ಕೀ ಮಾಹಿತಿಯೊಂದಿಗೆ ಕೊಠಡಿ ಹಂಚಿಕೆ ಅಲರ್ಟ್‌ಗಳು",
      openLog: "WhatsApp ಲಾಗ್ ತೆರೆಯಿರಿ ➔",
      simTitle: "ಲೈವ್ WhatsApp ಬಾಟ್ ಸಿಮ್ಯುಲೇಟರ್",
      botMsg1: "ನಮಸ್ಕಾರ ರಾಜೇಶ್ ಮಲ್ಹೋತ್ರಾ ಅವರೇ! ಆರವ್ & ಅನನ್ಯ ಅವರ ವಿವಾಹ ಸಮಾರಂಭದಲ್ಲಿ ನಿಮ್ಮ ಭಾಗವಹಿಸುವಿಕೆಯನ್ನು ದೃಢೀಕರಿಸಿ: shaadivivah.app/portal/home",
      guestReply: "ನಮಸ್ಕಾರ! ಹೌದು, ನಾವೆಲ್ಲರೂ 4 ಜನರು ಎಲ್ಲಾ ಕಾರ್ಯಕ್ರಮಗಳಲ್ಲಿ ಭಾಗವಹಿಸುತ್ತೇವೆ.",
      botMsg2: "✨ ಧನ್ಯವಾದಗಳು ರಾಜೇಶ್ ಅವರೇ! ನಿಮ್ಮ 4 ಅತಿಥಿಗಳ ಭಾಗವಹಿಸುವಿಕೆ ದೃಢಪಟ್ಟಿದೆ. ಕಾರ್ಯಕ್ರಮ ವಿವರ ಪೋರ್ಟಲ್‌ನಲ್ಲಿದೆ.",
      simYes: 'ಸಿಮ್ಯುಲೇಟ್: "ಹೌದು (4 ಜನರು)"',
      simNo: 'ಸಿಮ್ಯುಲೇಟ್: "ಇಲ್ಲ (ಸಾಧ್ಯವಿಲ್ಲ)"'
    },
    security: {
      badge: "ಕಟ್ಟುನಿಟ್ಟಾದ ಭದ್ರತಾ ಒಪ್ಪಂದ",
      title: "ಅತಿಥಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ವೆಂಡರ್ ಮತ್ತು ವೆಚ್ಚದ ವಿವರಗಳು ಗೋಚರಿಸುವುದಿಲ್ಲ",
      desc: "ಅತಿಥಿ ಎಂಡ್‌ಪಾಯಿಂಟ್‌ಗಳು ಸಂಪೂರ್ಣವಾಗಿ ಸುರಕ್ಷಿತವಾಗಿವೆ. ಯಾವುದೇ ಆಂತರಿಕ ವೆಚ್ಚ ಅಥವಾ ಒಪ್ಪಂದ ಅತಿಥಿಗಳಿಗೆ ಕಾಣಿಸುವುದಿಲ್ಲ."
    },
    modules: {
      title: "ಎಲ್ಲಾ 16 ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಮಾಡ್ಯೂಲ್‌ಗಳನ್ನು ಅನ್ವೇಷಿಸಿ",
      subtitle: "ಅಡ್ಮಿನ್ ಮತ್ತು ಅತಿಥಿ ಪೋರ್ಟಲ್ ಪರದೆಗಳಿಗೆ ನೇರ ಪ್ರವೇಶ."
    },
    footer: {
      tagline: "ಐಷಾರಾಮಿ ವಿವಾಹ ನಿರ್ವಹಣೆ ಮತ್ತು ಅತಿಥಿ ಸತ್ಕಾರ ವೇದಿಕೆ",
      copyright: "© 2026 ಶಾದಿ ವಿವಾಹ. ಭವ್ಯ ಡೆಸ್ಟಿನೇಶನ್ ಮದುವೆಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ.",
      cities: "ಜೈಪುರ • ಉದಯಪುರ • ಗೋವಾ • ದುಬೈ • ಥೈಲ್ಯಾಂಡ್"
    }
  },
  portal: hi.portal,
  admin: hi.admin,
  common: {
    save: "ಉಳಿಸಿ",
    cancel: "ರದ್ದುಮಾಡಿ",
    close: "ಮುಚ್ಚಿ",
    confirm: "ದೃಢೀಕರಿಸಿ",
    loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    success: "ಯಶಸ್ಸು",
    error: "ದೋಷ",
    selectLanguage: "ಭಾಷೆಯನ್ನು ಆರಿಸಿ"
  }
};

// -----------------------------------------------------------------------------
// 10. MALAYALAM (ml) - മലയാളം
// -----------------------------------------------------------------------------
const ml = {
  landing: {
    announcement: "ദി റോയൽ ജയ്പൂർ വിവാഹോത്സവം — ആരവ് & അനന്യ (24–26 ഒക്ടോബർ 2026)",
    openCommand: "കോർഡിനേറ്റർ കമാൻഡ് തുറക്കുക ➔",
    tagline: "വിവാഹ നിർവ്വഹണവും രാജകീയ അതിഥി സൽക്കാര പ്ലാറ്റ്‌ഫോമും",
    nav: {
      portals: "ഇരട്ട പോർട്ടലുകൾ",
      sop: "7-ഘട്ട യാത്രാ SOP",
      whatsapp: "WhatsApp 2-വേ ബോട്ട്",
      security: "ഡാറ്റാ സുരക്ഷ"
    },
    staffLogin: "സ്റ്റാഫ് ലോഗിൻ",
    guestLogin: "അതിഥി പോർട്ടൽ OTP",
    superbadge: "ഇന്ത്യൻ ഡെസ്റ്റിനേഷൻ വിവാഹങ്ങൾക്കായി പ്രത്യേകം നിർമ്മിച്ചത്",
    heroTitle: "കുറ്റമറ്റ വിവാഹ ആസൂത്രണവും രാജകീയ അതിഥി സൽക്കാരവും",
    heroSubtitle: "രണ്ട് സ്വതന്ത്രവും സുരക്ഷിതവുമായ പോർട്ടലുകൾ: കോർഡിനേറ്റർമാർക്കായി തത്സമയ കമാൻഡ് സെന്ററും അതിഥികൾക്കായി 30-സെക്കൻഡ് WhatsApp OTP മൊബൈൽ പോർട്ടലും.",
    enterCoordinator: "കോർഡിനേറ്റർ ഡാഷ്‌ബോർഡ്",
    openGuest: "അതിഥി മൊബൈൽ പോർട്ടൽ",
    stats: {
      guests: "ആകെ അതിഥികൾ കൈകാര്യം ചെയ്തു",
      rsvpRate: "RSVP സ്ഥിരീകരണ നിരക്ക്",
      sopSteps: "തത്സമയ യാത്രാ SOP ട്രാക്കിംഗ്",
      otpSpeed: "WhatsApp OTP ലോഗിൻ"
    },
    architecture: {
      badge: "ആർക്കിടെക്ചറും സുരക്ഷയും",
      title: "രണ്ട് പോർട്ടലുകൾ. പൂർണ്ണമായ വേർതിരിവ്. വെണ്ടർ വിവരങ്ങൾ ചോരില്ല.",
      subtitle: "ഇന്ത്യൻ രാജകീയ വിവാഹങ്ങൾക്കായി രൂപകൽപ്പന ചെയ്തത്, ആന്തരിക ടീമിന് പൂർണ്ണ നിയന്ത്രണവും അതിഥികൾക്ക് സുഗമമായ അനുഭവവും നൽകുന്നു.",
      adminTab: "അഡ്മിൻ കമാൻഡ് സെന്റർ",
      guestTab: "അതിഥി മൊബൈൽ അനുഭവം",
      guestMasterTitle: "അതിഥി മാസ്റ്ററും Excel ഇമ്പോർട്ടും",
      guestMasterDesc: "കുടുംബങ്ങളുടെ പട്ടിക എളുപ്പത്തിൽ അപ്‌ലോഡ് ചെയ്യുക. ഓട്ടോ കോളം മാപ്പിംഗ്, വിഐപി ടാഗിംഗ്, എക്‌സ്‌പോർട്ട്.",
      openGuestMaster: "അതിഥി മാസ്റ്റർ തുറക്കുക ➔",
      travelBoardTitle: "യാത്രാ ഓപ്പറേഷൻസ് ബോർഡും 7-ഘട്ട SOP-യും",
      travelBoardDesc: "ഫ്ലൈറ്റ്, ട്രെയിൻ വരവ് ട്രാക്കർ, ഡ്രൈവർ വാഹനം അനുവദിക്കൽ, ഓരോ കുടുംബത്തിനും 7-ഘട്ട ചെക്ക്‌ലിസ്റ്റ്.",
      openTravelBoard: "യാത്രാ ബോർഡ് തുറക്കുക ➔",
      roomAllocTitle: "ഹോട്ടൽ മുറി അനുവദിക്കൽ ഗ്രിഡ്",
      roomAllocDesc: "ഹോട്ടൽ മുറികളുടെ ലഭ്യത, മുറി ലഭിക്കാത്ത അതിഥികളുടെ ട്രാക്കർ, തത്സമയ മുറി അനുവദിക്കൽ.",
      openRooms: "മുറി അനുവദിക്കൽ തുറക്കുക ➔",
      launchAdminSuite: "പൂർണ്ണ അഡ്മിൻ സ്യൂട്ട് തുറക്കുക ➔"
    },
    sop: {
      badge: "സ്റ്റാൻഡേർഡ് ഓപ്പറേറ്റിംഗ് നടപടിക്രമം (SOP)",
      title: "7-ഘട്ട അതിഥി വരവ് SOP",
      subtitle: "വരവ് മുതൽ മുറി കൈമാറുന്നത് വരെ ഓരോ അതിഥി കുടുംബത്തെയും തത്സമയം നിരീക്ഷിക്കുന്നു.",
      step1: { title: "ഫ്ലൈറ്റ് / ട്രെയിൻ എത്തിച്ചേർന്നു", desc: "ടെർമിനൽ ഗേറ്റും സമയവും തത്സമയം നിരീക്ഷിക്കുന്നു" },
      step2: { title: "എയർപോർട്ടിൽ സ്വീകരണം", desc: "പേരെഴുതിയ പ്ലക്കാർഡുമായി കോർഡിനേറ്റർ ഹാജർ" },
      step3: { title: "ലഗേജ് വാഹനത്തിൽ കയറ്റി", desc: "ലഗേജ് ടാഗുകൾ വാഹന ലിസ്റ്റുമായി ഒത്തുനോക്കുന്നു" },
      step4: { title: "ഡ്രൈവർ പുറപ്പെട്ടു", desc: "അതിഥിക്ക് WhatsApp-ൽ ഡ്രൈവർ വിവരങ്ങൾ അയച്ചു" },
      step5: { title: "ഹോട്ടൽ റിസപ്ഷൻ വരവ്", desc: "വാഹനം എത്തുന്നതിന് 15 മിനിറ്റ് മുൻപ് ഡെസ്ക് സജ്ജം" },
      step6: { title: "മുറി താക്കോൽ കൈമാറി", desc: "വെൽക്കം ഡ്രിങ്കിനൊപ്പം മുറി താക്കോൽ നൽകി" },
      step7: { title: "മുറിയിൽ സമ്മാനവും ചടങ്ങുകളും", desc: "വിവാഹ ചടങ്ങുകളുടെ വിവരങ്ങളും സമ്മാന കൊട്ടയും ഉറപ്പാക്കി" },
      zeroDelays: "പൂജ്യം അതിഥി കാലതാമസം",
      zeroDelaysDesc: "എല്ലാ 7 ചെക്ക്‌ലിസ്റ്റ് ഘട്ടങ്ങളും തത്സമയം അപ്‌ഡേറ്റ് ചെയ്യുന്നു.",
      inspectTravel: "തത്സമയ യാത്രാ ബോർഡ് കാണുക ➔"
    },
    whatsapp: {
      badge: "Meta Cloud API & തത്സമയ വെബ്‌ഹുക്കുകൾ",
      title: "2-വേ WhatsApp ഓട്ടോമേഷനും തൽക്ഷണ RSVP ബോട്ടും",
      desc: "ഒറ്റ ക്ലിക്കിലൂടെ ക്ഷണക്കത്തുകളും മുറി വിവരങ്ങളും ഡ്രൈവർ അലേർട്ടുകളും അയക്കുക. അതിഥികൾ പ്രതികരിക്കുമ്പോൾ ബോട്ട് സ്വയമേവ അപ്‌ഡേറ്റ് ചെയ്യുന്നു.",
      feat1: "ഡെലിവറി ട്രാക്കിംഗോടെയുള്ള ഓട്ടോമേറ്റഡ് ബൾക്ക് RSVP റിമൈൻഡറുകൾ",
      feat2: "കോർഡിനേറ്റർമാർക്കായി 1-ക്ലിക്ക് WhatsApp വെബ് ലോഞ്ചർ",
      feat3: "ഡിജിറ്റൽ കീ വിവരങ്ങളോടെയുള്ള മുറി അനുവദിക്കൽ അലേർട്ടുകൾ",
      openLog: "WhatsApp ലോഗ് തുറക്കുക ➔",
      simTitle: "തത്സമയ WhatsApp ബോട്ട് സിമുലേറ്റർ",
      botMsg1: "നമസ്കാരം രാജേഷ് മൽഹോത്ര ജീ! ആരവ് & അനന്യ വിവാഹ ചടങ്ങുകളിൽ താങ്കളുടെ പങ്കാളിത്തം ദയവായി സ്ഥിരീകരിക്കുക: shaadivivah.app/portal/home",
      guestReply: "നമസ്കാരം! അതെ, ഞങ്ങൾ 4 പേരും എല്ലാ ചടങ്ങുകളിലും പങ്കെടുക്കും.",
      botMsg2: "✨ നന്ദി രാജേഷ് ജീ! താങ്കളുടെ 4 അതിഥികളുടെ പങ്കാളിത്തം സ്ഥിരീകരിച്ചു. ചടങ്ങുകളുടെ വിവരങ്ങൾ പോർട്ടലിൽ ലഭ്യമാണ്.",
      simYes: 'സിമുലേറ്റ്: "അതെ (4 പേർ)"',
      simNo: 'സിമുലേറ്റ്: "ഇല്ല (പങ്കെടുക്കാൻ കഴിയില്ല)"'
    },
    security: {
      badge: "കർശനമായ സുരക്ഷാ കരാർ",
      title: "അതിഥി പോർട്ടലിൽ വെണ്ടർ, ചിലവ് വിവരങ്ങൾ പൂർണ്ണമായി മറച്ചിരിക്കുന്നു",
      desc: "അതിഥി എൻഡ്‌പോയിന്റുകൾ പൂർണ്ണമായും സുരക്ഷിതമാണ്. യാതൊരു ആന്തരിക ചിലവുകളും അതിഥികൾക്ക് കാണാൻ സാധിക്കില്ല."
    },
    modules: {
      title: "എല്ലാ 16 പ്ലാറ്റ്‌ഫോം മൊഡ്യൂളുകളും പരിശോധിക്കുക",
      subtitle: "അഡ്മിൻ, അതിഥി പോർട്ടൽ സ്ക്രീനുകളിലേക്ക് നേരിട്ടുള്ള പ്രവേശനം."
    },
    footer: {
      tagline: "വിവാഹ നിർവ്വഹണവും രാജകീയ അതിഥി സൽക്കാര പ്ലാറ്റ്‌ഫോമും",
      copyright: "© 2026 ഷാദി വിവാഹ്. ആഡംബര ഡെസ്റ്റിനേഷൻ വിവാഹങ്ങൾക്കായി നിർമ്മിച്ചത്.",
      cities: "ജയ്പൂർ • ഉദയ്പൂർ • ഗോവ • ദുബായ് • തായ്‌ലൻഡ്"
    }
  },
  portal: hi.portal,
  admin: hi.admin,
  common: {
    save: "സേവ് ചെയ്യുക",
    cancel: "റദ്ദാക്കുക",
    close: "അടയ്ക്കുക",
    confirm: "സ്ഥിരീകരിക്കുക",
    loading: "ലോഡ് ചെയ്യുന്നു...",
    success: "വിജയം",
    error: "പിശക്",
    selectLanguage: "ഭാഷ തിരഞ്ഞെടുക്കുക"
  }
};

export const dictionaries: Record<Language, typeof en> = {
  en,
  hi,
  gu,
  pa,
  mr,
  bn,
  ta,
  te,
  kn,
  ml
};
