/**
 * Comprehensive Multi-Language Dictionary for Indian Weddings
 * Supports: English, Hindi, Gujarati, Punjabi, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam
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

const enDict = {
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
      botMsg1: "Namaste Rajesh Malhotra ji! Kindly confirm your attendance for Aarav & Ananya's wedding celebrations: shaddivivah.app/portal/home",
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
      copyright: "© 2026 Shaddi Vivah. Designed for ultra-high-stakes destination celebrations.",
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
    appName: "Shaddi Vivah",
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

const hiDict = {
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
      botMsg1: "नमस्ते राजेश मल्होत्रा जी! आरव और अनन्या के विवाह समारोह में अपनी उपस्थिति की पुष्टि करें: shaddivivah.app/portal/home",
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

const guDict = {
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
      botMsg1: "નમસ્તે રાજેશ મલ્હોત્રા જી! આરવ અને અનન્યાના લગ્નમાં તમારી હાજરીની પુષ્ટિ કરો: shaddivivah.app/portal/home",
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
  portal: hiDict.portal,
  admin: hiDict.admin,
  common: hiDict.common,
};

export const dictionaries: Record<Language, typeof enDict> = {
  en: enDict,
  hi: hiDict,
  gu: guDict,
  pa: { ...hiDict, landing: { ...hiDict.landing, superbadge: "ਪੰਜਾਬੀ ਸ਼ਾਹੀ ਵਿਆਹ ਪ੍ਰਬੰધન ਪ੍ਰਣਾਲੀ" } },
  mr: { ...hiDict, landing: { ...hiDict.landing, superbadge: "शाही विवाह सोहळा व्यवस्थापन प्रणाली" } },
  bn: { ...hiDict, landing: { ...hiDict.landing, superbadge: "রাজকীয় বিবাহ পরিচালনা ও অতিথি আপ্যায়ন" } },
  ta: { ...hiDict, landing: { ...hiDict.landing, superbadge: "பாரம்பரிய திருமண மேலாண்மை தளம்" } },
  te: { ...hiDict, landing: { ...hiDict.landing, superbadge: "ఘనమైన వివాహ నిర్వహణ మరియు అతిథి ఆతిథ్యం" } },
  kn: { ...hiDict, landing: { ...hiDict.landing, superbadge: "ಭವ್ಯ ವಿವಾಹ ನಿರ್ವಹಣೆ ಮತ್ತು ಅತಿಥಿ ಸತ್ಕಾರ" } },
  ml: { ...hiDict, landing: { ...hiDict.landing, superbadge: "വിവാഹ നിർവ്വഹണവും അതിഥി സൽക്കാരവും" } },
};
