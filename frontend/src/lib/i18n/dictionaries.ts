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

export const dictionaries = {
  // ---------------------------------------------------------------------------
  // 1. ENGLISH (en)
  // ---------------------------------------------------------------------------
  en: {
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
  },

  // ---------------------------------------------------------------------------
  // 2. HINDI (hi) - हिन्दी
  // ---------------------------------------------------------------------------
  hi: {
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
  },

  // ---------------------------------------------------------------------------
  // 3. GUJARATI (gu) - ગુજરાતી
  // ---------------------------------------------------------------------------
  gu: {
    portal: {
      welcome: "લગ્નોત્સવમાં આપનું હાર્દિક સ્વાગત છે",
      loginTitle: "અતિથિ પોર્ટલ લૉગિન",
      loginSubtitle: "તાત્કાલિક ચકાસણી કોડ મેળવવા માટે તમારો વ્હોટ્સએપ નંબર દાખલ કરો.",
      phonePlaceholder: "+91 98765 43210",
      sendOtp: "WhatsApp પર OTP મોકલો",
      enterOtp: "ચકાસણી કોડ દાખલ કરો",
      otpSentTo: "અમે 6-અંકનો કોડ મોકલ્યો છે",
      verifyAndLogin: "ચકાસો અને પોર્ટલ ખોલો",
      resendIn: "ફરી મોકલવાનો સમય",
      resendCode: "કોડ ફરી મોકલો",
      invalidCode: "અમાન્ય કોડ. કૃપા કરીને ફરી પ્રયાસ કરો.",
      devCodeHint: "ડેવલપર મોડ કોડ:",
      tabs: {
        home: "વિહંગાવલોકન",
        schedule: "કાર્યક્રમ પત્રિકા",
        travel: "મુસાફરી વિગત",
        rsvp: "RSVP / હાજરી",
        room: "રૂમ ફાળવણી",
        docs: "દસ્તાવેજો"
      },
      schedule: {
        title: "શુભ વિવાહ પ્રસંગો અને સમય",
        subtitle: "દરેક મંગળ પ્રસંગમાં ઉપસ્થિત રહી આશીર્વાદ આપશો.",
        dressCode: "પહેરવેશ",
        venue: "સ્થળ",
        time: "સમય",
        callTime: "પહોંચવાનો સમય",
        rsvpRequired: "હાજરી પુષ્ટિ જરૂરી",
      },
      travel: {
        title: "તમારી મુસાફરી વિગતો",
        subtitle: "એરપોર્ટ / રેલવે સ્ટેશનથી સુચારુ પિકઅપ માટે વિગતો જણાવો.",
        arrivalDate: "આગમન તારીખ",
        arrivalTime: "આગમન સમય",
        mode: "વાહન વ્યવહાર",
        flight: "ફ્લાઇટ (Flight)",
        train: "ટ્રેન (Train)",
        car: "પોતાની ગાડી / કાર",
        cab: "ટેક્સી / કેબ",
        bus: "બસ",
        other: "અન્ય",
        travellingFrom: "ક્યાંથી આવો છો (City)",
        flightTrainNo: "ફ્લાઇટ / ટ્રેન નંબર",
        terminal: "ટર્મિનલ / પ્લેટફોર્મ નંબર",
        pnr: "PNR / ટિકિટ નંબર",
        driveArrangement: "પિકઅપ વ્યવસ્થા",
        companyPickup: "પિકઅપ વાહનની જરૂર છે",
        selfDrive: "પોતાની વ્યવસ્થા / સેલ્ફ ડ્રાઇવ",
        chauffeur: "પ્રાઇવેટ કાર",
        paxTravelling: "કુલ મુસાફરોની સંખ્યા",
        eldersCount: "વડીલોની સંખ્યા (વ્હીલચેર સહાય)",
        childrenCount: "બાળકોની સંખ્યા",
        luggageDetails: "સામાનની વિગત",
        specialRequests: "વિશેષ જરૂરિયાતો (જૈન ભોજન, સ્વાસ્થ્ય)",
        saveButton: "મુસાફરી વિગતો સેવ કરો",
        saving: "સેવ થઈ રહ્યું છે...",
        savedSuccess: "મુસાફરી વિગત સફળતાપૂર્વક નોંધાઈ ગઈ છે!",
        lastUpdated: "છેલ્લું અપડેટ"
      },
      rsvp: {
        title: "હાજરી પુષ્ટિ (RSVP)",
        subtitle: "કૃપા કરીને દરેક પ્રસંગ માટે આપની ઉપસ્થિતિની ખાતરી આપો.",
        attending: "હાજર રહીશું",
        notAttending: "હાજર નહીં રહી શકીએ",
        tentative: "અચોક્કસ",
        headcountPrompt: "હાજર રહેનાર મહેમાનોની સંખ્યા:",
        dietaryTitle: "ભોજન પસંદગી / એલર્જી",
        dietaryPlaceholder: "દા.ત. જૈન ભોજન, શુદ્ધ શાકાહારી...",
        personalNote: "નવદંપતી માટે શુભકામના સંદેશ",
        saveRsvp: "તમામ પ્રસંગો માટે RSVP પુષ્ટિ કરો",
        confirmedBadge: "RSVP કન્ફર્મ થયેલ"
      },
      room: {
        title: "રૂમ અને રહેવાની વ્યવસ્થા",
        subtitle: "હોસ્પિટાલિટી ટીમ દ્વારા ફાળવવામાં આવેલ રૂમની વિગત.",
        roomNumber: "રૂમ નંબર",
        venueHotel: "હોટેલ / પ્રોપર્ટીનું નામ",
        checkIn: "ચેક-ઇન તારીખ",
        checkOut: "ચેક-આઉટ તારીખ",
        unassignedTitle: "રૂમ વિગત ટૂંક સમયમાં આવશે",
        unassignedDesc: "રૂમ ફાળવણીનું આયોજન ચાલી રહ્યું છે. આગમન પહેલા અહીં રૂમ નંબર દેખાશે.",
        hospitalityDesk: "મદદ માટે હોસ્પિટાલિટી ડેસ્કનો સંપર્ક કરો:"
      },
      docs: {
        title: "ઓળખપત્ર અને ટિકિટ",
        subtitle: "ઝડપી હોટેલ ચેક-ઇન માટે આધાર કાર્ડ / પાસપોર્ટ અને ટિકિટ અપલોડ કરો.",
        uploadPrompt: "ફાઇલ ખેંચો અથવા અપલોડ કરવા ક્લિક કરો",
        uploadFormats: "માન્ય ફોર્મેટ: PDF, PNG, JPG, JPEG (મહત્તમ 10MB)",
        uploadedDocs: "અપલોડ કરેલા દસ્તાવેજો",
        idProof: "સરકારી ઓળખપત્ર",
        ticket: "મુસાફરી ટિકિટ",
        uploading: "અપલોડ થઈ રહ્યું છે..."
      }
    },
    admin: {
      appName: "શાદી વિવાહ",
      dashboard: "ઓપરેશન્સ ડેશબોર્ડ",
      eventSwitcher: "લગ્ન પસંદ કરો",
      activeEvent: "સક્રિય લગ્ન",
      staffRole: "હોદ્દો",
      logout: "લૉગ આઉટ",
      nav: {
        guests: "અતિથિ યાદી",
        rsvp: "RSVP ડેશબોર્ડ",
        travel: "ટ્રાવેલ બોર્ડ",
        rooms: "રૂમ ફાળવણી",
        notifications: "WhatsApp લૉગ",
        settings: "સેટિંગ્સ"
      },
      guests: {
        title: "અતિથિ માસ્ટર રજિસ્ટર",
        subtitle: "મહેમાનો, પરિવારો, વાહનવ્યવહાર અને સંપર્કનું સંચાલન.",
        searchPlaceholder: "મહેમાનનું નામ, ફોન, શહેર શોધો...",
        addGuest: "મહેમાન ઉમેરો",
        importExcel: "Excel આયાત કરો",
        exportExcel: "Excel નિકાસ કરો",
        sendReminder: "WhatsApp રીમાઇન્ડર મોકલો",
        columns: {
          name: "મહેમાનનું નામ",
          pax: "સંખ્યા",
          phone: "ફોન નંબર",
          arrivalDate: "આગમન તારીખ",
          mode: "વાહન",
          from: "શહેર",
          arrivalTime: "સમય",
          rsvp: "RSVP સ્થિતિ",
          room: "રૂમ",
          vip: "VIP"
        }
      },
      travel: {
        title: "મુસાફરી ઓપરેશન્સ બોર્ડ",
        subtitle: "એરપોર્ટ/સ્ટેશન પિકઅપ અને SOP ચેકલિસ્ટ ટ્રેકિંગ.",
        todayArrivals: "આજના આગમન",
        tomorrowArrivals: "આવતીકાલના આગમન",
        allArrivals: "તમામ પિકઅપ",
        filterDriver: "ડ્રાઇવર ફિલ્ટર",
        filterCoordinator: "કોઓર્ડિનેટર",
        filterWindow: "સમય ગાળો",
        sopProgress: "SOP પ્રગતિ"
      },
      rooms: {
        title: "રૂમ ફાળવણી ગ્રીડ",
        subtitle: "આવનાર મહેમાનોને હોટેલના રૂમ ફાળવો.",
        unassignedGuests: "બાકી રહેલા મહેમાનો",
        filterVenue: "બધા સ્થળો",
        roomOccupancy: "ઓક્યુપન્સી",
        assignRoom: "રૂમ ફાળવો"
      },
      rsvpBoard: {
        title: "RSVP એનાલિટિક્સ અને રીમાઇન્ડર",
        subtitle: "લાઈવ હાજરી ટ્રેકિંગ અને વ્હોટ્સએપ સૂચનાઓ.",
        totalPax: "કુલ અપેક્ષિત મહેમાનો",
        confirmedPax: "કન્ફર્મ હાજરી",
        declinedPax: "નકારાયેલ",
        pendingPax: "બાકી જવાબો",
        sendBulkReminder: "બધાને રીમાઇન્ડર મોકલો"
      },
      notifications: {
        title: "WhatsApp સૂચના લૉગ",
        subtitle: "મોકલાયેલા નિમંત્રણો, OTP અને અપડેટ્સનો હિસાબ.",
        searchGuest: "નામ અથવા ફોન નંબર શોધો...",
        template: "ટેમ્પલેટ",
        recipient: "મેળવનાર",
        status: "સ્થિતિ",
        timestamp: "મોકલ્યા સમય"
      }
    },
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
  },

  // ---------------------------------------------------------------------------
  // 4. PUNJABI (pa) - ਪੰਜਾਬੀ
  // ---------------------------------------------------------------------------
  pa: {
    portal: {
      welcome: "ਵਿਆਹ ਦੇ ਸ਼ੁਭ ਮੌਕੇ 'ਤੇ ਤੁਹਾਡਾ ਨਿੱਘਾ ਸਵਾਗਤ ਹੈ",
      loginTitle: "ਮਹਿਮਾਨ ਪੋਰਟਲ ਲੌਗਇਨ",
      loginSubtitle: "ਤੁਰੰਤ ਵੈਰੀਫਿਕੇਸ਼ਨ ਕੋਡ ਪ੍ਰਾਪਤ ਕਰਨ ਲਈ ਆਪਣਾ ਵਟਸਐਪ ਨੰਬਰ ਦਰਜ ਕਰੋ।",
      phonePlaceholder: "+91 98765 43210",
      sendOtp: "WhatsApp 'ਤੇ OTP ਭੇਜੋ",
      enterOtp: "ਵੈਰੀਫਿਕੇਸ਼ਨ ਕੋਡ ਦਰਜ ਕਰੋ",
      otpSentTo: "ਅਸੀਂ 6-ਅੰਕਾਂ ਦਾ ਕੋਡ ਭੇਜਿਆ ਹੈ",
      verifyAndLogin: "ਪੁਸ਼ਟੀ ਕਰੋ ਅਤੇ ਦਾਖਲ ਹੋਵੋ",
      resendIn: "ਮੁੜ ਭੇਜਣ ਦਾ ਸਮਾਂ",
      resendCode: "ਕੋਡ ਦੁਬਾਰਾ ਭੇਜੋ",
      invalidCode: "ਗਲਤ ਕੋਡ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
      devCodeHint: "ਡਿਵੈਲਪਰ ਮੋਡ ਕੋਡ:",
      tabs: {
        home: "ਸੰਖੇਪ ਜਾਣਕਾਰੀ",
        schedule: "ਪ੍ਰੋਗਰਾਮ",
        travel: "ਸਫ਼ਰ ਦਾ ਵੇਰਵਾ",
        rsvp: "ਹਾਜ਼ਰੀ (RSVP)",
        room: "ਕਮਰਾ ਅਲਾਟਮੈਂਟ",
        docs: "ਦਸਤਾਵੇਜ਼"
      },
      schedule: {
        title: "ਵਿਆਹ ਸਮਾਗਮ ਅਤੇ ਸਮਾਂ-ਸਾਰਣੀ",
        subtitle: "ਸਾਡੇ ਨਾਲ ਹਰ ਖੁਸ਼ੀ ਦੇ ਮੌਕੇ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਵੋ।",
        dressCode: "ਪਹਿਰਾਵਾ / ਡਰੈੱਸ ਕੋਡ",
        venue: "ਸਥਾਨ",
        time: "ਸਮਾਂ",
        callTime: "ਪਹੁੰਚਣ ਦਾ ਸਮਾਂ",
        rsvpRequired: "ਹਾਜ਼ਰੀ ਪੁਸ਼ਟੀ ਲਾਜ਼ਮੀ",
      },
      travel: {
        title: "ਤੁਹਾਡਾ ਸਫ਼ਰ ਵੇਰਵਾ",
        subtitle: "ਏਅਰਪੋਰਟ / ਸਟੇਸ਼ਨ ਤੋਂ ਪਿਕਅੱਪ ਦਾ ਪ੍ਰਬੰਧ ਕਰਨ ਲਈ ਵੇਰਵੇ ਸਾਂਝੇ ਕਰੋ।",
        arrivalDate: "ਪਹੁੰਚਣ ਦੀ ਮਿਤੀ",
        arrivalTime: "ਪਹੁੰਚਣ ਦਾ ਸਮਾਂ",
        mode: "ਸਫ਼ਰ ਦਾ ਸਾਧਨ",
        flight: "ਹਵਾਈ ਜਹਾਜ਼ (Flight)",
        train: "ਰੇਲਗੱਡੀ (Train)",
        car: "ਆਪਣੀ ਕਾਰ / ਗੱਡੀ",
        cab: "ਟੈਕਸੀ / ਕੈਬ",
        bus: "ਬੱਸ",
        other: "ਹੋਰ",
        travellingFrom: "ਕਿਸ ਸ਼ਹਿਰ ਤੋਂ ਆ ਰਹੇ ਹੋ",
        flightTrainNo: "ਫਲਾਈਟ / ਟਰੇਨ ਨੰਬਰ",
        terminal: "ਟਰਮੀਨਲ / ਪਲੇਟਫਾਰਮ ਨੰਬਰ",
        pnr: "ਪੀ.ਐੱਨ.ਆਰ / ਟਿਕਟ ਨੰਬਰ",
        driveArrangement: "ਪਿਕਅੱਪ ਪ੍ਰਬੰਧ",
        companyPickup: "ਪਿਕਅੱਪ ਗੱਡੀ ਦੀ ਲੋੜ ਹੈ",
        selfDrive: "ਆਪਣਾ ਪ੍ਰਬੰਧ / ਸੈਲਫ ਡਰਾਈਵ",
        chauffeur: "ਪ੍ਰਾਈਵੇਟ ਡਰਾਈਵਰ",
        paxTravelling: "ਕੁੱਲ ਮੈਂਬਰ",
        eldersCount: "ਬਜ਼ੁਰਗਾਂ ਦੀ ਗਿਣਤੀ (ਵ੍ਹੀਲਚੇਅਰ ਲੋੜ)",
        childrenCount: "ਬੱਚਿਆਂ ਦੀ ਗਿਣਤੀ",
        luggageDetails: "ਸਾਮਾਨ ਦਾ ਵੇਰਵਾ",
        specialRequests: "ਖਾਸ ਲੋੜਾਂ (ਭੋਜਨ, ਦਵਾਈ ਆਦਿ)",
        saveButton: "ਸਫ਼ਰ ਦਾ ਵੇਰਵਾ ਸੇਵ ਕਰੋ",
        saving: "ਸੇਵ ਹੋ ਰਿਹਾ ਹੈ...",
        savedSuccess: "ਸਫ਼ਰ ਦਾ ਵੇਰਵਾ ਸਫਲਤਾਪੂਰਵਕ ਸੇਵ ਹੋ ਗਿਆ ਹੈ!",
        lastUpdated: "ਆਖਰੀ ਅੱਪਡੇਟ"
      },
      rsvp: {
        title: "ਹਾਜ਼ਰੀ ਦੀ ਪੁਸ਼ਟੀ (RSVP)",
        subtitle: "ਕਿਰਪਾ ਕਰਕੇ ਹਰੇਕ ਪ੍ਰੋਗਰਾਮ ਲਈ ਆਪਣੀ ਹਾਜ਼ਰੀ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।",
        attending: "ਹਾਜ਼ਰ ਹੋਵਾਂਗੇ",
        notAttending: "ਹਾਜ਼ਰ ਨਹੀਂ ਹੋ ਸਕਦੇ",
        tentative: "ਸ਼ੱਕੀ / ਪੱਕਾ ਨਹੀਂ",
        headcountPrompt: "ਸ਼ਾਮਲ ਹੋਣ ਵਾਲੇ ਮੈਂਬਰਾਂ ਦੀ ਗਿਣਤੀ:",
        dietaryTitle: "ਭੋਜਨ ਪਸੰਦ / ਪਰਹੇਜ਼",
        dietaryPlaceholder: "ਜਿਵੇਂ: ਸ਼ੁੱਧ ਸ਼ਾਕਾਹਾਰੀ, ਜੈਨ ਭੋਜਨ...",
        personalNote: "ਜੋੜੇ ਲਈ ਸ਼ੁਭਕਾਮਨਾਵਾਂ",
        saveRsvp: "ਸਾਰੇ ਸਮਾਗਮਾਂ ਲਈ RSVP ਪੁਸ਼ਟੀ ਕਰੋ",
        confirmedBadge: "RSVP ਪੱਕਾ ਹੋਇਆ"
      },
      room: {
        title: "ਕਮਰਾ ਅਤੇ ਰਿਹਾਇਸ਼ ਦਾ ਪ੍ਰਬੰਧ",
        subtitle: "ਮਹਿਮਾਨ-ਨਵਾਜ਼ੀ ਟੀਮ ਵੱਲੋਂ ਅਲਾਟ ਕੀਤੇ ਕਮਰੇ ਦਾ ਵੇਰਵਾ।",
        roomNumber: "ਕਮਰਾ ਨੰਬਰ",
        venueHotel: "ਹੋਟਲ / ਰਿਹਾਇਸ਼ ਦਾ ਨਾਮ",
        checkIn: "ਚੈੱਕ-ਇਨ ਮਿਤੀ",
        checkOut: "ਚੈੱਕ-ਆਊਟ ਮਿਤੀ",
        unassignedTitle: "ਕਮਰੇ ਦਾ ਵੇਰਵਾ ਜਲਦੀ ਆਵੇਗਾ",
        unassignedDesc: "ਕਮਰਿਆਂ ਦੀ ਅਲਾਟਮੈਂਟ ਕੀਤੀ ਜਾ ਰਹੀ ਹੈ। ਪਹੁੰਚਣ ਤੋਂ ਪਹਿਲਾਂ ਇੱਥੇ ਨੰਬਰ ਦਿਖਾਈ ਦੇਵੇਗਾ।",
        hospitalityDesk: "ਸਹਾਇਤਾ ਲਈ ਹੈਲਪ ਡੈਸਕ ਨਾਲ ਸੰਪਰਕ ਕਰੋ:"
      },
      docs: {
        title: "ਪਛਾਣ ਪੱਤਰ ਅਤੇ ਟਿਕਟਾਂ",
        subtitle: "ਹੋਟਲ ਵਿੱਚ ਤੇਜ਼ ਚੈੱਕ-ਇਨ ਲਈ ਆਧਾਰ ਕਾਰਡ / ਪਾਸਪੋਰਟ ਅਤੇ ਟਿਕਟ ਅੱਪਲੋਡ ਕਰੋ।",
        uploadPrompt: "ਫਾਈਲਾਂ ਖਿੱਚੋ ਜਾਂ ਫੋਟੋ ਲੈਣ ਲਈ ਕਲਿੱਕ ਕਰੋ",
        uploadFormats: "ਸਵੀਕਾਰਤ ਫਾਰਮੈਟ: PDF, PNG, JPG, JPEG (ਵੱਧ ਤੋਂ ਵੱਧ 10MB)",
        uploadedDocs: "ਅੱਪਲੋਡ ਕੀਤੇ ਦਸਤਾਵੇਜ਼",
        idProof: "ਸਰਕਾਰੀ ਪਛਾਣ ਪੱਤਰ",
        ticket: "ਸਫ਼ਰ ਟਿਕਟ",
        uploading: "ਅੱਪਲੋਡ ਹੋ ਰਿਹਾ ਹੈ..."
      }
    },
    admin: {
      appName: "ਸ਼ਾਦੀ ਵਿਵਾਹ",
      dashboard: "ਓਪਰੇਸ਼ਨ ਡੈਸ਼ਬੋਰਡ",
      eventSwitcher: "ਵਿਆਹ ਬਦਲੋ",
      activeEvent: "ਐਕਟਿਵ ਵਿਆਹ",
      staffRole: "ਅਹੁਦਾ",
      logout: "ਲੌਗ ਆਉਟ",
      nav: {
        guests: "ਮਹਿਮਾਨ ਸੂਚੀ",
        rsvp: "RSVP ਡੈਸ਼ਬੋਰਡ",
        travel: "ਟਰੈਵਲ ਬੋਰਡ",
        rooms: "ਕਮਰਾ ਅਲਾਟਮੈਂਟ",
        notifications: "ਵਟਸਐਪ ਲੌਗ",
        settings: "ਸੈਟਿੰਗਾਂ"
      },
      guests: {
        title: "ਮਹਿਮਾਨ ਮਾਸਟਰ ਸੂਚੀ",
        subtitle: "ਸੱਦਾ ਪੱਤਰ, ਮੈਂਬਰ ਗਿਣਤੀ, ਗੱਡੀਆਂ ਅਤੇ ਸੰਪਰਕ ਪ੍ਰਬੰਧਨ।",
        searchPlaceholder: "ਮਹਿਮਾਨ ਦਾ ਨਾਮ, ਫੋਨ ਜਾਂ ਸ਼ਹਿਰ ਲੱਭੋ...",
        addGuest: "ਮਹਿਮਾਨ ਜੋੜੋ",
        importExcel: "Excel ਤੋਂ ਇੰਪੋਰਟ ਕਰੋ",
        exportExcel: "Excel ਐਕਸਪੋਰਟ ਕਰੋ",
        sendReminder: "WhatsApp ਰੀਮਾਈਂਡਰ ਭੇਜੋ",
        columns: {
          name: "ਮਹਿਮਾਨ ਦਾ ਨਾਮ",
          pax: "ਗਿਣਤੀ",
          phone: "ਫੋਨ ਨੰਬਰ",
          arrivalDate: "ਪਹੁੰਚਣ ਮਿਤੀ",
          mode: "ਸਾਧਨ",
          from: "ਸ਼ਹਿਰ",
          arrivalTime: "ਸਮਾਂ",
          rsvp: "RSVP ਹਾਲਤ",
          room: "ਕਮਰਾ",
          vip: "VIP"
        }
      },
      travel: {
        title: "ਟਰੈਵਲ ਓਪਰੇਸ਼ਨ ਬੋਰਡ",
        subtitle: "ਏਅਰਪੋਰਟ / ਸਟੇਸ਼ਨ ਪਿਕਅੱਪ ਅਤੇ SOP ਚੈੱਕਲਿਸਟ ਟਰੈਕਿੰਗ।",
        todayArrivals: "ਅੱਜ ਦੇ ਆਉਣ ਵਾਲੇ",
        tomorrowArrivals: "ਕੱਲ੍ਹ ਦੇ ਆਉਣ ਵਾਲੇ",
        allArrivals: "ਸਾਰੇ ਪਿਕਅੱਪ",
        filterDriver: "ਡਰਾਈਵਰ ਫਿਲਟਰ",
        filterCoordinator: "ਕੋਆਰਡੀਨੇਟਰ",
        filterWindow: "ਸਮਾਂ ਵਿੰਡੋ",
        sopProgress: "SOP ਤਰੱਕੀ"
      },
      rooms: {
        title: "ਕਮਰਾ ਅਲਾਟਮੈਂਟ ਗਰਿੱਡ",
        subtitle: "ਆਉਣ ਵਾਲੇ ਪਰਿਵਾਰਾਂ ਨੂੰ ਹੋਟਲ ਕਮਰੇ ਅਲਾਟ ਕਰੋ।",
        unassignedGuests: "ਬਾਕੀ ਰਹਿੰਦੇ ਮਹਿਮਾਨ",
        filterVenue: "ਸਾਰੇ ਹੋਟਲ",
        roomOccupancy: "ਕਮਰੇ ਦੀ ਸਥਿਤੀ",
        assignRoom: "ਕਮਰਾ ਅਲਾਟ ਕਰੋ"
      },
      rsvpBoard: {
        title: "RSVP ਐਨਾਲਿਟਿਕਸ ਅਤੇ ਰੀਮਾਈਂਡਰ",
        subtitle: "ਲਾਈਵ ਹਾਜ਼ਰੀ ਟਰੈਕਿੰਗ ਅਤੇ ਸੁਨੇਹੇ ਭੇਜਣ ਦੀ ਸਹੂਲਤ।",
        totalPax: "ਕੁੱਲ ਉਮੀਦ ਕੀਤੀ ਗਿਣਤੀ",
        confirmedPax: "ਪੱਕੇ ਮਹਿਮਾਨ",
        declinedPax: "ਅਸਮਰੱਥ",
        pendingPax: "ਬਾਕੀ ਜਵਾਬ",
        sendBulkReminder: "ਸਭ ਨੂੰ ਰੀਮਾਈਂਡਰ ਭੇਜੋ"
      },
      notifications: {
        title: "WhatsApp ਨੋਟੀਫਿਕੇਸ਼ਨ ਲੌਗ",
        subtitle: "ਭੇਜੇ ਗਏ ਸੱਦੇ, OTP ਅਤੇ ਸਫ਼ਰ ਅੱਪਡੇਟ ਦਾ ਰਿਕਾਰਡ।",
        searchGuest: "ਨਾਮ ਜਾਂ ਫੋਨ ਨੰਬਰ ਖੋਜੋ...",
        template: "ਟੈਮਪਲੇਟ",
        recipient: "ਪ੍ਰਾਪਤਕਰਤਾ",
        status: "ਸਥਿਤੀ",
        timestamp: "ਭੇਜਣ ਦਾ ਸਮਾਂ"
      }
    },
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
  },

  // ---------------------------------------------------------------------------
  // 5. MARATHI (mr) - मराठी
  // ---------------------------------------------------------------------------
  mr: {
    portal: {
      welcome: "शुभविवाह सोहळ्यात आपले सहर्ष स्वागत आहे",
      loginTitle: "अतिथी पोर्टल लॉगिन",
      loginSubtitle: "सत्यापन कोड मिळवण्यासाठी आपला व्हॉट्सॲप नंबर प्रविष्ट करा.",
      phonePlaceholder: "+91 98765 43210",
      sendOtp: "WhatsApp वर OTP पाठवा",
      enterOtp: "सत्यापन कोड प्रविष्ट करा",
      otpSentTo: "आम्ही 6-अंकी कोड पाठवला आहे",
      verifyAndLogin: "सत्यापित करा आणि पोर्टल उघडा",
      resendIn: "पुन्हा पाठवण्याची वेळ",
      resendCode: "कोड पुन्हा पाठवा",
      invalidCode: "अवैध कोड. कृपया पुन्हा प्रयत्न करा.",
      devCodeHint: "डेव्हलपर मोड कोड:",
      tabs: {
        home: "माहिती",
        schedule: "कार्यक्रम पत्रिका",
        travel: "प्रवास तपशील",
        rsvp: "उपस्थिती (RSVP)",
        room: "खोली वाटप",
        docs: "कागदपत्रे"
      },
      schedule: {
        title: "विवाह विधी आणि कार्यक्रम",
        subtitle: "प्रत्येक शुभ कार्यात उपस्थित राहून आशीर्वाद द्यावेत.",
        dressCode: "पोशाख",
        venue: "ठिकाण",
        time: "वेळ",
        callTime: "पोहोचण्याची वेळ",
        rsvpRequired: "उपस्थिती नोंदणी आवश्यक",
      },
      travel: {
        title: "आपला प्रवास तपशील",
        subtitle: "विमानतळ / रेल्वे स्थानकावरून पिकअपसाठी कृपया तपशील द्या.",
        arrivalDate: "आगमनाची तारीख",
        arrivalTime: "आगमनाची वेळ",
        mode: "प्रवासाचे साधन",
        flight: "विमान (Flight)",
        train: "रेल्वे (Train)",
        car: "स्वतःचे वाहन / कार",
        cab: "टॅक्सी / कॅब",
        bus: "बस",
        other: "इतर",
        travellingFrom: "कोणत्या शहरातून येत आहात",
        flightTrainNo: "फ्लाइट / ट्रेन क्रमांक",
        terminal: "टर्मिनल / प्लॅटफॉर्म क्रमांक",
        pnr: "PNR / तिकीट क्रमांक",
        driveArrangement: "पिकअप व्यवस्था",
        companyPickup: "पिकअप वाहनाची आवश्यकता आहे",
        selfDrive: "स्वतःची व्यवस्था / सेल्फ ड्राईव्ह",
        chauffeur: "प्रायव्हेट ड्रायव्हर",
        paxTravelling: "एकूण प्रवासी संख्या",
        eldersCount: "ज्येष्ठ नागरिक संख्या (व्हीलचेअर मदत)",
        childrenCount: "लहान मुले",
        luggageDetails: "सामानाचा तपशील",
        specialRequests: "विशेष गरजा (जेवण, औषधोपचार)",
        saveButton: "प्रवास तपशील जतन करा",
        saving: "जतन होत आहे...",
        savedSuccess: "प्रवास तपशील यशस्वीरित्या जतन झाला आहे!",
        lastUpdated: "शेवटचे अपडेट"
      },
      rsvp: {
        title: "उपस्थितीची पुष्टी (RSVP)",
        subtitle: "कृपया प्रत्येक समारंभासाठी आपल्या उपस्थितीची नोंद करा.",
        attending: "उपस्थित राहणार",
        notAttending: "उपस्थित राहू शकत नाही",
        tentative: "निश्चित नाही",
        headcountPrompt: "उपस्थित राहणाऱ्या सदस्यांची संख्या:",
        dietaryTitle: "भोजन पसंती / पथ्य",
        dietaryPlaceholder: "उदा. जैन जेवण, शुद्ध शाकाहारी...",
        personalNote: "वर-वधूंसाठी शुभेच्छा संदेश",
        saveRsvp: "सर्व कार्यक्रमांसाठी RSVP नोंदवा",
        confirmedBadge: "RSVP निश्चित झाले"
      },
      room: {
        title: "खोली व निवास व्यवस्था",
        subtitle: "हॉस्पिटॅलिटी टीमने वाटप केलेल्या खोलीचा तपशील.",
        roomNumber: "खोली क्रमांक",
        venueHotel: "हॉटेल / मिळकतीचे नाव",
        checkIn: "चेक-इन तारीख",
        checkOut: "चेक-आऊट तारीख",
        unassignedTitle: "खोलीचा तपशील लवकरच उपलब्ध होईल",
        unassignedDesc: "खोल्यांचे वाटप प्रक्रियेत आहे. आगमनापूर्वी येथे खोली क्रमांक दिसेल.",
        hospitalityDesk: "मदतीसाठी संपर्क साधा:"
      },
      docs: {
        title: "ओळखपत्र आणि तिकिटे",
        subtitle: "हॉटेल चेक-इनसाठी आधार कार्ड / पासपोर्ट व तिकिटे अपलोड करा.",
        uploadPrompt: "फाईल्स ड्रॅग करा किंवा अपलोड करण्यासाठी क्लिक करा",
        uploadFormats: "स्वीकार्य फॉरमॅट: PDF, PNG, JPG, JPEG (कमाल 10MB)",
        uploadedDocs: "अपलोड केलेली कागदपत्रे",
        idProof: "शासकीय ओळखपत्र",
        ticket: "प्रवास तिकीट",
        uploading: "अपलोड होत आहे..."
      }
    },
    admin: {
      appName: "शादी विवाह",
      dashboard: "ऑपरेशन्स डॅशबोर्ड",
      eventSwitcher: "विवाह सोहळा निवडा",
      activeEvent: "सक्रिय विवाह",
      staffRole: "पद",
      logout: "बाहेर पडा",
      nav: {
        guests: "अतिथी मास्टर",
        rsvp: "RSVP डॅशबोर्ड",
        travel: "प्रवास व्यवस्थापन",
        rooms: "खोली वाटप",
        notifications: "WhatsApp नोंदी",
        settings: "सेटिंग्ज"
      },
      guests: {
        title: "अतिथी मास्टर यादी",
        subtitle: "निमंत्रणे, संख्या, वाहने आणि अतिथी प्रोफाइलचे व्यवस्थापन.",
        searchPlaceholder: "नाव, फोन नंबर किंवा शहर शोधा...",
        addGuest: "अतिथी जोडा",
        importExcel: "Excel आयात करा",
        exportExcel: "Excel निर्यात करा",
        sendReminder: "WhatsApp स्मरणपत्र पाठवा",
        columns: {
          name: "अतिथीचे नाव",
          pax: "संख्या",
          phone: "फोन नंबर",
          arrivalDate: "आगमन तारीख",
          mode: "साधन",
          from: "शहरातून",
          arrivalTime: "वेळ",
          rsvp: "RSVP स्थिती",
          room: "खोली",
          vip: "VIP"
        }
      },
      travel: {
        title: "प्रवास ऑपरेशन्स बोर्ड",
        subtitle: "विमानतळ/स्टेशन पिकअप आणि SOP चेकलिस्ट ट्रॅकिंग.",
        todayArrivals: "आजचे आगमन",
        tomorrowArrivals: "उद्याचे आगमन",
        allArrivals: "सर्व पिकअप",
        filterDriver: "ड्रायव्हरनुसार",
        filterCoordinator: "समन्वयक",
        filterWindow: "वेळेची खिडकी",
        sopProgress: "SOP प्रगती"
      },
      rooms: {
        title: "खोली वाटप ग्रिड",
        subtitle: "आलेल्या पाहुण्यांना हॉटेलमधील खोल्या वाटप करा.",
        unassignedGuests: "बाकी राहिलेले अतिथी",
        filterVenue: "सर्व हॉटेल्स",
        roomOccupancy: "खोल्यांची स्थिती",
        assignRoom: "खोली द्या"
      },
      rsvpBoard: {
        title: "RSVP विश्लेषण आणि स्मरणपत्रे",
        subtitle: "थेट उपस्थिती ट्रॅकिंग आणि WhatsApp संदेश पाठवणे.",
        totalPax: "अपेक्षित एकूण उपस्थिती",
        confirmedPax: "निश्चित उपस्थिती",
        declinedPax: "असमर्थ",
        pendingPax: "प्रलंबित उत्तरे",
        sendBulkReminder: "सर्वांना एकत्र स्मरणपत्र पाठवा"
      },
      notifications: {
        title: "WhatsApp संदेश नोंदवही",
        subtitle: "पाठवलेली निमंत्रणे, OTP आणि प्रवास अपडेट्सचा संपूर्ण लेखाजोखा.",
        searchGuest: "नाव किंवा नंबर शोधा...",
        template: "टेम्पलेट",
        recipient: "स्वीकारकर्ता",
        status: "स्थिती",
        timestamp: "पाठवल्याची वेळ"
      }
    },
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
  },

  // ---------------------------------------------------------------------------
  // 6. BENGALI (bn) - বাংলা
  // ---------------------------------------------------------------------------
  bn: {
    portal: {
      welcome: "শুভ বিবাহ অনুষ্ঠানে আপনাকে আন্তরিক স্বাগতম",
      loginTitle: "অতিথি পোর্টাল লগইন",
      loginSubtitle: "তাত্ক্ষণিক যাচাইকরণ কোড পেতে আপনার হোয়াটসঅ্যাপ নম্বর লিখুন।",
      phonePlaceholder: "+91 98765 43210",
      sendOtp: "WhatsApp-এ OTP পাঠান",
      enterOtp: "যাচাইকরণ কোড লিখুন",
      otpSentTo: "আমরা একটি ৬-সংখ্যার কোড পাঠিয়েছি",
      verifyAndLogin: "যাচাই করুন এবং প্রবেশ করুন",
      resendIn: "পুনরায় পাঠানোর সময়",
      resendCode: "কোড পুনরায় পাঠান",
      invalidCode: "ভুল কোড। অনুগ্রহ করে আবার চেষ্টা করুন।",
      devCodeHint: "ডেভেলপার মোড কোড:",
      tabs: {
        home: "সংক্ষিপ্ত বিবরণ",
        schedule: "অনুষ্ঠানসূচি",
        travel: "ভ্রমণ বিবরণ",
        rsvp: "উপস্থিতি (RSVP)",
        room: "রুম বরাদ্দ",
        docs: "নথিপত্র"
      },
      schedule: {
        title: "বিবাহ অনুষ্ঠান ও সময়সূচী",
        subtitle: "প্রতিটি শুভ অনুষ্ঠানে উপস্থিত থেকে আমাদের আনন্দিত করুন।",
        dressCode: "পোশাকের ধরন",
        venue: "স্থান",
        time: "সময়",
        callTime: "উপস্থিতির সময়",
        rsvpRequired: "উপস্থিতি নিশ্চিতকরণ প্রয়োজন",
      },
      travel: {
        title: "আপনার ভ্রমণ বিবরণ",
        subtitle: "বিমানবন্দর / স্টেশন থেকে পিকআপের সুবিধার জন্য তথ্য প্রদান করুন।",
        arrivalDate: "পৌঁছানোর তারিখ",
        arrivalTime: "পৌঁছানোর সময়",
        mode: "পরিবহন মাধ্যম",
        flight: "বিমান (Flight)",
        train: "ট্রেন (Train)",
        car: "ব্যক্তিগত গাড়ি",
        cab: "ট্যাক্সি / ক্যাব",
        bus: "বাস",
        other: "অন্যান্য",
        travellingFrom: "কোন শহর থেকে আসছেন",
        flightTrainNo: "ফ্লাইট / ট্রেন নম্বর",
        terminal: "টার্মিনাল / প্ল্যাটফর্ম নম্বর",
        pnr: "PNR / টিকিট নম্বর",
        driveArrangement: "পিকআপ ব্যবস্থা",
        companyPickup: "পিকআপ গাড়ির প্রয়োজন",
        selfDrive: "নিজস্ব ব্যবস্থা / সেলফ ড্রাইভ",
        chauffeur: "প্রাইভেট ড্রাইভার",
        paxTravelling: "মোট যাত্রী সংখ্যা",
        eldersCount: "প্রবীণ সদস্য সংখ্যা (হুইলচেয়ার প্রয়োজন)",
        childrenCount: "শিশুদের সংখ্যা",
        luggageDetails: "লাগেজ ও ব্যাগের বিবরণ",
        specialRequests: "বিশেষ অনুরোধ (খাবার, ওষুধ ইত্যাদি)",
        saveButton: "ভ্রমণ বিবরণ সংরক্ষণ করুন",
        saving: "সংরক্ষণ হচ্ছে...",
        savedSuccess: "ভ্রমণ বিবরণ সফলভাবে সংরক্ষিত হয়েছে!",
        lastUpdated: "সর্বশেষ আপডেট"
      },
      rsvp: {
        title: "উপস্থিতির নিশ্চিতকরণ (RSVP)",
        subtitle: "অনুগ্রহ করে প্রতিটি অনুষ্ঠানের জন্য আপনার উপস্থিতি নিশ্চিত করুন।",
        attending: "উপস্থিত থাকব",
        notAttending: "উপস্থিত থাকতে পারব না",
        tentative: "অনিশ্চিত",
        headcountPrompt: "অংশগ্রহণকারী অতিথিদের সংখ্যা:",
        dietaryTitle: "খাবারের পছন্দ / অ্যালার্জি",
        dietaryPlaceholder: "যেমন: নিরামিষ, জৈন খাবার...",
        personalNote: "নবদম্পতির জন্য শুভকামনা বার্তা",
        saveRsvp: "সমস্ত অনুষ্ঠানের জন্য RSVP নিশ্চিত করুন",
        confirmedBadge: "RSVP নিশ্চিত"
      },
      room: {
        title: "রুম ও থাকার ব্যবস্থা",
        subtitle: "হসপিটালিটি টিম কর্তৃক নির্ধারিত আপনার রুমের বিবরণ।",
        roomNumber: "রুম নম্বর",
        venueHotel: "হোটেল / প্রপার্টির নাম",
        checkIn: "চেক-ইন তারিখ",
        checkOut: "চেক-আউট তারিখ",
        unassignedTitle: "রুমের বিবরণ শীঘ্রই প্রকাশ করা হবে",
        unassignedDesc: "রুম বরাদ্দের কাজ চলছে। পৌঁছানোর আগে এখানে রুম নম্বর দেখা যাবে।",
        hospitalityDesk: "সাহায্যের জন্য হেল্পডেস্কে যোগাযোগ করুন:"
      },
      docs: {
        title: "পরিচয়পত্র এবং টিকিট",
        subtitle: "দ্রুত হোটেল চেক-ইনের জন্য আধার / পাসপোর্ট ও টিকিট আপলোড করুন।",
        uploadPrompt: "ফাইল টানুন বা ছবি তুলতে ক্লিক করুন",
        uploadFormats: "সমর্থিত ফরম্যাট: PDF, PNG, JPG, JPEG (সর্বোচ্চ 10MB)",
        uploadedDocs: "আপলোড করা নথিপত্র",
        idProof: "সরকারি পরিচয়পত্র",
        ticket: "ভ্রমণ টিকিট",
        uploading: "আপলোড হচ্ছে..."
      }
    },
    admin: {
      appName: "শাদী বিবাহ",
      dashboard: "অপারেশন ড্যাশবোর্ড",
      eventSwitcher: "অনুষ্ঠান পরিবর্তন",
      activeEvent: "বর্তমান অনুষ্ঠান",
      staffRole: "পদবী",
      logout: "লগ আউট",
      nav: {
        guests: "অতিথি তালিকা",
        rsvp: "RSVP ড্যাশবোর্ড",
        travel: "ভ্রমণ বোর্ড",
        rooms: "রুম বরাদ্দ",
        notifications: "WhatsApp লগ",
        settings: "সেটিংস"
      },
      guests: {
        title: "অতিথি মাস্টার তালিকা",
        subtitle: "নিমন্ত্রণ, অতিথি সংখ্যা, গাড়ি ও পরিবার প্রোফাইল পরিচালনা।",
        searchPlaceholder: "নাম, ফোন নম্বর বা শহর খুঁজুন...",
        addGuest: "অতিথি যোগ করুন",
        importExcel: "Excel ইমপোর্ট করুন",
        exportExcel: "Excel এক্সপোর্ট করুন",
        sendReminder: "WhatsApp রিমাইন্ডার পাঠান",
        columns: {
          name: "অতিথির নাম",
          pax: "সংখ্যা",
          phone: "ফোন নম্বর",
          arrivalDate: "আগমনের তারিখ",
          mode: "মাধ্যম",
          from: "শহর",
          arrivalTime: "সময়",
          rsvp: "RSVP অবস্থা",
          room: "রুম",
          vip: "VIP"
        }
      },
      travel: {
        title: "ভ্রমণ অপারেশন বোর্ড",
        subtitle: "বিমানবন্দর/স্টেশন পিকআপ এবং SOP চেকলিস্ট ট্র্যাকিং।",
        todayArrivals: "আজকের আগমন",
        tomorrowArrivals: "আগামীকালের আগমন",
        allArrivals: "সকল পিকআপ",
        filterDriver: "ড্রাইভার ফিল্টার",
        filterCoordinator: "সমন্বয়কারী",
        filterWindow: "সময় উইন্ডো",
        sopProgress: "SOP অগ্রগতি"
      },
      rooms: {
        title: "রুম বরাদ্দ গ্রিড",
        subtitle: "আগত অতিথিদের হোটেলের রুম বরাদ্দ করুন।",
        unassignedGuests: "অবরাদ্দকৃত অতিথি",
        filterVenue: "সকল ভেন্যু",
        roomOccupancy: "রুমের অবস্থা",
        assignRoom: "রুম বরাদ্দ করুন"
      },
      rsvpBoard: {
        title: "RSVP বিশ্লেষণ ও রিমাইন্ডার",
        subtitle: "রিয়েল-টাইম উপস্থিতি ট্র্যাকিং এবং বার্তা প্রেরণ।",
        totalPax: "প্রত্যাশিত মোট অতিথি",
        confirmedPax: "নিশ্চিত অতিথি",
        declinedPax: "অসমর্থ",
        pendingPax: "বাকি উত্তর",
        sendBulkReminder: "সবাইকে রিমাইন্ডার পাঠান"
      },
      notifications: {
        title: "WhatsApp বার্তা লগ",
        subtitle: "প্রেরিত আমন্ত্রণ, OTP এবং ভ্রমণ আপডেটের সম্পূর্ণ রেকর্ড।",
        searchGuest: "নাম বা নম্বর খুঁজুন...",
        template: "টেমপ্লেট",
        recipient: "প্রাপক",
        status: "অবস্থা",
        timestamp: "পাঠানোর সময়"
      }
    },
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
  },

  // ---------------------------------------------------------------------------
  // 7. TAMIL (ta) - தமிழ்
  // ---------------------------------------------------------------------------
  ta: {
    portal: {
      welcome: "திருமண நல்விழாவிற்கு தங்களை அன்புடன் வரவேற்கிறோம்",
      loginTitle: "விருந்தினர் போர்டல் உள்நுழைவு",
      loginSubtitle: "உடனடி சரிபார்ப்புக் குறியீட்டைப் பெற உங்கள் வாட்ஸ்அப் எண்ணை உள்ளிடவும்.",
      phonePlaceholder: "+91 98765 43210",
      sendOtp: "WhatsApp-ல் OTP பெறுக",
      enterOtp: "சரிபார்ப்புக் குறியீட்டை உள்ளிடவும்",
      otpSentTo: "நாங்கள் 6 இலக்கக் குறியீட்டை அனுப்பியுள்ளோம்",
      verifyAndLogin: "சரிபார்த்து உள்நுழையவும்",
      resendIn: "மீண்டும் அனுப்பும் நேரம்",
      resendCode: "குறியீட்டை மீண்டும் அனுப்பு",
      invalidCode: "தவறான குறியீடு. மீண்டும் முயற்சிக்கவும்.",
      devCodeHint: "டெவலப்பர் குறியீடு:",
      tabs: {
        home: "முகப்பு",
        schedule: "நிகழ்ச்சி நிரல்",
        travel: "பயண விவரங்கள்",
        rsvp: "RSVP / வருகை",
        room: "அறை ஒதுக்கீடு",
        docs: "ஆவணங்கள்"
      },
      schedule: {
        title: "திருமணச் சடங்குகள் மற்றும் நேரம்",
        subtitle: "ஒவ்வொரு சுப நிகழ்விலும் பங்கேற்று மணமக்களை வாழ்த்துங்கள்.",
        dressCode: "ஆடை முறை",
        venue: "இடம்",
        time: "நேரம்",
        callTime: "வருகை நேரம்",
        rsvpRequired: "வருகை உறுதிப்படுத்தல் அவசியம்",
      },
      travel: {
        title: "உங்கள் பயண விவரங்கள்",
        subtitle: "விமான நிலையம் / இரயில் நிலைய பிக்கப் ஏற்பாட்டிற்கு விவரங்களை பகிரவும்.",
        arrivalDate: "வருகை தேதி",
        arrivalTime: "வருகை நேரம்",
        mode: "பயண முறை",
        flight: "விமானம் (Flight)",
        train: "இரயில் (Train)",
        car: "சொந்த வாகனம் / கார்",
        cab: "டாக்ஸி / கேப்",
        bus: "பேருந்து",
        other: "மற்றவை",
        travellingFrom: "புறப்படும் நகரம் (City)",
        flightTrainNo: "விமானம் / இரயில் எண்",
        terminal: "முனையம் / நடைமேடை எண்",
        pnr: "PNR / டிக்கெட் எண்",
        driveArrangement: "பிக்கப் வசதி",
        companyPickup: "பிக்கப் வாகனம் தேவை",
        selfDrive: "சொந்த ஏற்பாடு / செல்ஃப் டிரைவ்",
        chauffeur: "பிரைவேட் டிரைவர்",
        paxTravelling: "மொத்த பயணிகள் எண்ணிக்கை",
        eldersCount: "முதியவர்கள் எண்ணிக்கை (சக்கர நாற்காலி உதவி)",
        childrenCount: "குழந்தைகள் எண்ணிக்கை",
        luggageDetails: "சாமான்கள் விவரம்",
        specialRequests: "சிறப்பு தேவைகள் (உணவு, மருத்துவம்)",
        saveButton: "பயண விவரங்களை சேமிக்கவும்",
        saving: "சேமிக்கப்படுகிறது...",
        savedSuccess: "பயண விவரங்கள் வெற்றிகரமாக சேமிக்கப்பட்டன!",
        lastUpdated: "கடைசி புதுப்பிப்பு"
      },
      rsvp: {
        title: "வருகை உறுதிப்படுத்தல் (RSVP)",
        subtitle: "ஒவ்வொரு நிகழ்விலும் உங்கள் வருகையை உறுதிப்படுத்தவும்.",
        attending: "வருகை தருவோம்",
        notAttending: "வருகை தர இயலாது",
        tentative: "உறுதியில்லை",
        headcountPrompt: "பங்கேற்கும் விருந்தினர்கள் எண்ணிக்கை:",
        dietaryTitle: "உணவு விருப்பங்கள் / ஒவ்வாமை",
        dietaryPlaceholder: "எ.கா. சைவ உணவு, பூண்டு/வெங்காயம் இல்லாதது...",
        personalNote: "மணமக்களுக்கு வாழ்த்துச் செய்தி",
        saveRsvp: "அனைத்து நிகழ்வுகளுக்கும் RSVP உறுதிசெய்",
        confirmedBadge: "RSVP உறுதி செய்யப்பட்டது"
      },
      room: {
        title: "அறை மற்றும் தங்குமிட விவரங்கள்",
        subtitle: "விருந்தோம்பல் குழுவால் ஒதுக்கப்பட்ட உங்கள் அறை விவரம்.",
        roomNumber: "அறை எண்",
        venueHotel: "ஹோட்டல் / தங்குமிடம் பெயர்",
        checkIn: "செக்-இன் தேதி",
        checkOut: "செக்-அவுட் தேதி",
        unassignedTitle: "அறை விவரங்கள் விரைவில் வரும்",
        unassignedDesc: "அறை ஒதுக்கீடுகள் இறுதி செய்யப்படுகின்றன. வருகைக்கு முன் அறை எண் இங்கு தோன்றும்.",
        hospitalityDesk: "உதவிக்கு விருந்தோம்பல் மேசையைத் தொடர்பு கொள்ளவும்:"
      },
      docs: {
        title: "அடையாள அட்டை மற்றும் டிக்கெட்",
        subtitle: "விரைவான ஹோட்டல் செக்-இன்னிற்கு ஆதார் / பாஸ்போர்ட் மற்றும் டிக்கெட்டை பதிவேற்றவும்.",
        uploadPrompt: "கோப்புகளை இழுத்து விடவும் அல்லது பதிவேற்ற கிளிக் செய்யவும்",
        uploadFormats: "ஆதரிக்கப்படும் வடிவங்கள்: PDF, PNG, JPG, JPEG (அதிகபட்சம் 10MB)",
        uploadedDocs: "பதிவேற்றப்பட்ட ஆவணங்கள்",
        idProof: "அரசு அடையாள அட்டை",
        ticket: "பயண டிக்கெட்",
        uploading: "பதிவேற்றப்படுகிறது..."
      }
    },
    admin: {
      appName: "ஷாதி விவாஹ்",
      dashboard: "செயல்பாட்டு டாஷ்போர்டு",
      eventSwitcher: "திருமணத்தை மாற்றுக",
      activeEvent: "நடப்பு திருமணம்",
      staffRole: "பொறுப்பு",
      logout: "வெளியேறு",
      nav: {
        guests: "விருந்தினர் பட்டியல்",
        rsvp: "RSVP டாஷ்போர்டு",
        travel: "பயண மேலாண்மை",
        rooms: "அறை ஒதுக்கீடு",
        notifications: "WhatsApp பதிவுகள்",
        settings: "அமைப்புகள்"
      },
      guests: {
        title: "விருந்தினர் முதன்மைப் பட்டியல்",
        subtitle: "அழைப்பிதழ்கள், எண்ணிக்கை, வாகனங்கள் மற்றும் விருந்தினர் விவர மேலாண்மை.",
        searchPlaceholder: "பெயர், தொலைபேசி எண், ஊர் தேடவும்...",
        addGuest: "விருந்தினர் சேர்க்க",
        importExcel: "Excel இறக்குமதி செய்",
        exportExcel: "Excel ஏற்றுமதி செய்",
        sendReminder: "WhatsApp நினைவூட்டல் அனுப்புக",
        columns: {
          name: "விருந்தினர் பெயர்",
          pax: "எண்ணிக்கை",
          phone: "தொலைபேசி எண்",
          arrivalDate: "வருகை தேதி",
          mode: "வாகனம்",
          from: "நகரம்",
          arrivalTime: "நேரம்",
          rsvp: "RSVP நிலை",
          room: "அறை",
          vip: "VIP"
        }
      },
      travel: {
        title: "பயண செயல்பாட்டு போர்டு",
        subtitle: "விமான நிலையம்/ரயில் நிலைய பிக்கப் மற்றும் SOP சரிபார்ப்பு பட்டியல்.",
        todayArrivals: "இன்றைய வருகைகள்",
        tomorrowArrivals: "நாளைய வருகைகள்",
        allArrivals: "அனைத்து பிக்கப்கள்",
        filterDriver: "டிரைவர் வடிகட்டி",
        filterCoordinator: "ஒருங்கிணைப்பாளர்",
        filterWindow: "நேர இடைவெளி",
        sopProgress: "SOP முன்னேற்றம்"
      },
      rooms: {
        title: "அறை ஒதுக்கீட்டு கட்டம்",
        subtitle: "வருகை தரும் விருந்தினர்களுக்கு ஹோட்டல் அறைகளை ஒதுக்குங்கள்.",
        unassignedGuests: "ஒதுக்கப்படாத விருந்தினர்கள்",
        filterVenue: "அனைத்து இடங்கள்",
        roomOccupancy: "அறை நிலை",
        assignRoom: "அறை ஒதுக்கு"
      },
      rsvpBoard: {
        title: "RSVP பகுப்பாய்வு & நினைவூட்டல்கள்",
        subtitle: "நிகழ்நேர வருகை கண்காணிப்பு மற்றும் வாட்ஸ்அப் செய்தி அனுப்புதல்.",
        totalPax: "எதிர்பார்க்கப்படும் மொத்த நபர்கள்",
        confirmedPax: "உறுதிப்படுத்தப்பட்டவர்கள்",
        declinedPax: "வர இயலாதவர்கள்",
        pendingPax: "பதிலளிக்காதவர்கள்",
        sendBulkReminder: "அனைவருக்கும் நினைவூட்டல் அனுப்புக"
      },
      notifications: {
        title: "WhatsApp செய்திப் பதிவு",
        subtitle: "அனுப்பப்பட்ட அழைப்புகள், OTP மற்றும் பயணத் தகவல்களின் பதிவு.",
        searchGuest: "பெயர் அல்லது எண் தேடவும்...",
        template: "டெம்ப்ளேட்",
        recipient: "பெறுநர்",
        status: "நிலை",
        timestamp: "அனுப்பிய நேரம்"
      }
    },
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
  },

  // ---------------------------------------------------------------------------
  // 8. TELUGU (te) - తెలుగు
  // ---------------------------------------------------------------------------
  te: {
    portal: {
      welcome: "శుభ వివాహ మహోత్సవానికి మీకు హృదయపూర్వక స్వాగతం",
      loginTitle: "అతిథి పోర్టల్ లాగిన్",
      loginSubtitle: "ధృవీకరణ కోడ్ పొందడానికి మీ వాట్సాప్ నంబర్‌ను నమోదు చేయండి.",
      phonePlaceholder: "+91 98765 43210",
      sendOtp: "WhatsApp లో OTP పొందండి",
      enterOtp: "ధృవీకరణ కోడ్ నమోదు చేయండి",
      otpSentTo: "మేము 6 అంకెల కోడ్‌ను పంపాము",
      verifyAndLogin: "ధృవీకరించి లాగిన్ అవ్వండి",
      resendIn: "మళ్లీ పంపే సమయం",
      resendCode: "కోడ్‌ను మళ్లీ పంపు",
      invalidCode: "చెల్లని కోడ్. దయచేసి మళ్లీ ప్రయత్నించండి.",
      devCodeHint: "డెవలపర్ మోడ్ కోడ్:",
      tabs: {
        home: "ముఖ్య విషయాలు",
        schedule: "కార్యక్రమ వివరాలు",
        travel: "ప్రయాణ వివరాలు",
        rsvp: "RSVP / హాజరు",
        room: "గది కేటాయింపు",
        docs: "పత్రాలు"
      },
      schedule: {
        title: "వివాహ వేడుకలు & సమయాలు",
        subtitle: "ప్రతి పవిత్ర కార్యక్రమంలో పాల్గొని వధూవరులను ఆశీర్వదించండి.",
        dressCode: "వస్త్రధారణ",
        venue: "వేదిక",
        time: "సమయం",
        callTime: "చేరుకోవలసిన సమయం",
        rsvpRequired: "హాజరు నిర్ధారణ అవసరం",
      },
      travel: {
        title: "మీ ప్రయాణ వివరాలు",
        subtitle: "విమానాశ్రయం / రైల్వే స్టేషన్ పికప్ ఏర్పాట్లకు వివరాలను తెలియజేయండి.",
        arrivalDate: "వచ్చే తేదీ",
        arrivalTime: "వచ్చే సమయం",
        mode: "ప్రయాణ మార్గం",
        flight: "విమానం (Flight)",
        train: "రైలు (Train)",
        car: "సొంత కారు",
        cab: "క్యాబ్ / టాక్సీ",
        bus: "బస్సు",
        other: "ఇతర",
        travellingFrom: "బయలుదేరే నగరం (City)",
        flightTrainNo: "ఫ్లైట్ / ట్రైన్ నంబర్",
        terminal: "టెర్మినల్ / ప్లాట్‌ఫారమ్ నంబర్",
        pnr: "PNR / టికెట్ నంబర్",
        driveArrangement: "పికప్ ఏర్పాటు",
        companyPickup: "పికప్ వాహనం కావాలి",
        selfDrive: "సొంత ఏర్పాటు / సెల్ఫ్ డ్రైవ్",
        chauffeur: "ప్రైవేట్ డ్రైవర్",
        paxTravelling: "మొత్తం ప్రయాణికులు",
        eldersCount: "వృద్ధుల సంఖ్య (వీల్‌చైర్ సహాయం)",
        childrenCount: "పిల్లల సంఖ్య",
        luggageDetails: "లగేజ్ వివరాలు",
        specialRequests: "ప్రత్యేక అవసరాలు (ఆహారం, మందులు)",
        saveButton: "ప్రయాణ వివరాలను సేవ్ చేయండి",
        saving: "సేవ్ అవుతోంది...",
        savedSuccess: "ప్రయాణ వివరాలు విజయవంతంగా సేవ్ చేయబడ్డాయి!",
        lastUpdated: "చివరి అప్‌డేట్"
      },
      rsvp: {
        title: "హాజరు నిర్ధారణ (RSVP)",
        subtitle: "దయచేసి ప్రతి కార్యక్రమానికి మీ హాజరును నిర్ధారించండి.",
        attending: "హాజరవుతాము",
        notAttending: "హాజరు కాలేము",
        tentative: "ఖచ్చితంగా తెలియదు",
        headcountPrompt: "హాజరయ్యే అతిథుల సంఖ్య:",
        dietaryTitle: "ఆహార ప్రాధాన్యతలు / అలెర్జీలు",
        dietaryPlaceholder: "ఉదా: జైన భోజనం, శాకాహారం...",
        personalNote: "నూతన దంపతులకు శుభాకాంక్షలు",
        saveRsvp: "అన్ని వేడుకలకు RSVP నిర్ధారించండి",
        confirmedBadge: "RSVP నిర్ధారించబడింది"
      },
      room: {
        title: "గది & వసతి వివరాలు",
        subtitle: "హాస్పిటాలిటీ బృందం కేటాయించిన మీ గది వివరాలు.",
        roomNumber: "గది సంఖ్య",
        venueHotel: "హోటల్ / రిసార్ట్ పేరు",
        checkIn: "చెక్-ఇన్ తేదీ",
        checkOut: "చెక్-అవుట్ తేదీ",
        unassignedTitle: "గది వివరాలు త్వరలో రానున్నాయి",
        unassignedDesc: "గదుల కేటాయింపు ప్రక్రియ జరుగుతోంది. మీరు రాకముందే ఇక్కడ గది నంబర్ కనిపిస్తుంది.",
        hospitalityDesk: "సహాయం కోసం సంప్రదించండి:"
      },
      docs: {
        title: "గుర్తింపు కార్డు & ప్రయాణ టికెట్లు",
        subtitle: "త్వరిత హోటల్ చెక్-ఇన్ కోసం ఆధార్ / పాస్‌పోర్ట్ మరియు టిక్కెట్‌ను అప్‌లోడ్ చేయండి.",
        uploadPrompt: "ఫైళ్ళను లాగండి లేదా అప్‌లోడ్ చేయడానికి క్లిక్ చేయండి",
        uploadFormats: "ఫార్మాట్‌లు: PDF, PNG, JPG, JPEG (గరిష్టంగా 10MB)",
        uploadedDocs: "అప్‌లోడ్ చేసిన పత్రాలు",
        idProof: "ప్రభుత్వ గుర్తింపు కార్డు",
        ticket: "ప్రయాణ టికెట్",
        uploading: "అప్‌లోడ్ అవుతోంది..."
      }
    },
    admin: {
      appName: "షాదీ వివాహ్",
      dashboard: "ఆపరేషన్స్ డ్యాష్‌బోర్డ్",
      eventSwitcher: "వివాహాన్ని మార్చండి",
      activeEvent: "ప్రస్తుత వివాహం",
      staffRole: "హోదా",
      logout: "లాగ్ అవుట్",
      nav: {
        guests: "అతిథి జాబితా",
        rsvp: "RSVP డ్యాష్‌బోర్డ్",
        travel: "ట్రావెల్ బోర్డ్",
        rooms: "గదుల కేటాయింపు",
        notifications: "WhatsApp లాగ్స్",
        settings: "సెట్టింగులు"
      },
      guests: {
        title: "అతిథి మాస్టర్ జాబితా",
        subtitle: "ఆహ్వానాలు, సంఖ్య, రవాణా మరియు అతిథి వివరాల నిర్వహణ.",
        searchPlaceholder: "పేరు, ఫోన్ నంబర్ లేదా నగరం వెతకండి...",
        addGuest: "అతిథిని జోడించండి",
        importExcel: "Excel దిగుమతి చేయండి",
        exportExcel: "Excel ఎగుమతి చేయండి",
        sendReminder: "WhatsApp రిమైండర్ పంపండి",
        columns: {
          name: "అతిథి పేరు",
          pax: "సంఖ్య",
          phone: "ఫోన్ నంబర్",
          arrivalDate: "వచ్చే తేదీ",
          mode: "రవాణా",
          from: "నగరం",
          arrivalTime: "సమయం",
          rsvp: "RSVP స్థితి",
          room: "గది",
          vip: "VIP"
        }
      },
      travel: {
        title: "ప్రయాణ ఆపరేషన్స్ బోర్డ్",
        subtitle: "విమానాశ్రయం/స్టేషన్ పికప్ మరియు SOP చెక్‌లిస్ట్ ట్రాకింగ్.",
        todayArrivals: "ఈరోజు వచ్చేవి",
        tomorrowArrivals: "రేపు వచ్చేవి",
        allArrivals: "అన్ని పికప్‌లు",
        filterDriver: "డ్రైవర్ ఫిల్టర్",
        filterCoordinator: "కోఆర్డినేటర్",
        filterWindow: "సమయ విండో",
        sopProgress: "SOP ప్రగతి"
      },
      rooms: {
        title: "గదుల కేటాయింపు గ్రిడ్",
        subtitle: "వచ్చే అతిథులకు హోటల్ గదులను కేటాయించండి.",
        unassignedGuests: "కేటాయించని అతిథులు",
        filterVenue: "అన్ని వేదికలు",
        roomOccupancy: "గదుల లభ్యత",
        assignRoom: "గదిని కేటాయించండి"
      },
      rsvpBoard: {
        title: "RSVP విశ్లేషణ & రిమైండర్లు",
        subtitle: "రియల్ టైమ్ హాజరు ట్రాకింగ్ మరియు వాట్సాప్ సందేశాల పంపకం.",
        totalPax: "మొత్తం ఆశించిన అతిథులు",
        confirmedPax: "ఖరారైన అతిథులు",
        declinedPax: "రాలేనివారు",
        pendingPax: "స్పందించనివారు",
        sendBulkReminder: "అందరికీ రిమైండర్ పంపండి"
      },
      notifications: {
        title: "WhatsApp సందేశాల లాగ్",
        subtitle: "పంపిన ఆహ్వానాలు, OTPలు మరియు ప్రయాణ అప్‌డేట్‌ల రికార్డు.",
        searchGuest: "పేరు లేదా నంబర్ వెతకండి...",
        template: "టెంప్లేట్",
        recipient: "స్వీకర్త",
        status: "స్థితి",
        timestamp: "పంపిన సమయం"
      }
    },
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
  },

  // ---------------------------------------------------------------------------
  // 9. KANNADA (kn) - ಕನ್ನಡ
  // ---------------------------------------------------------------------------
  kn: {
    portal: {
      welcome: "ಶುಭ ವಿವಾಹ ಮಹೋತ್ಸವಕ್ಕೆ ತಮಗೆ ಹಾರ್ದಿಕ ಸ್ವಾಗತ",
      loginTitle: "ಅತಿಥಿ ಪೋರ್ಟಲ್ ಲಾಗಿನ್",
      loginSubtitle: "ಪರಿಶೀಲನಾ ಕೋಡ್ ಪಡೆಯಲು ನಿಮ್ಮ ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
      phonePlaceholder: "+91 98765 43210",
      sendOtp: "WhatsApp ನಲ್ಲಿ OTP ಕಳುಹಿಸಿ",
      enterOtp: "ಪರಿಶೀಲನಾ ಕೋಡ್ ನಮೂದಿಸಿ",
      otpSentTo: "ನಾವು 6 ಅಂಕಿಯ ಕೋಡ್ ಕಳುಹಿಸಿದ್ದೇವೆ",
      verifyAndLogin: "ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪ್ರವೇಶಿಸಿ",
      resendIn: "ಮರುಕಳುಹಿಸುವ ಸಮಯ",
      resendCode: "ಕೋಡ್ ಮರುಕಳುಹಿಸಿ",
      invalidCode: "ಅಮಾನ್ಯ ಕೋಡ್. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      devCodeHint: "ಡೆವಲಪರ್ ಕೋಡ್:",
      tabs: {
        home: "ಮುಖಪುಟ",
        schedule: "ಕಾರ್ಯಕ್ರಮ ವಿವರ",
        travel: "ಪ್ರಯಾಣ ವಿವರ",
        rsvp: "RSVP / ಹಾಜರಾತಿ",
        room: "ಕೊಠಡಿ ಹಂಚಿಕೆ",
        docs: "ದಾಖಲೆಗಳು"
      },
      schedule: {
        title: "ವಿವಾಹ ಸಮಾರಂಭಗಳು ಮತ್ತು ಸಮಯ",
        subtitle: "ಪ್ರತಿ ಶುಭ ಕಾರ್ಯಕ್ರಮದಲ್ಲಿ ಭಾಗವಹಿಸಿ ವಧು-ವರರನ್ನು ಆಶೀರ್ವದಿಸಿ.",
        dressCode: "ಉಡುಪಿನ ಶೈಲಿ",
        venue: "ಸ್ಥಳ",
        time: "ಸಮಯ",
        callTime: "ಆಗಮನ ಸಮಯ",
        rsvpRequired: "ಹಾಜರಾತಿ ದೃಢೀಕರಣ ಅಗತ್ಯವಿದೆ",
      },
      travel: {
        title: "ನಿಮ್ಮ ಪ್ರಯಾಣ ವಿವರಗಳು",
        subtitle: "ವಿಮಾನ ನಿಲ್ದಾಣ / ರೈಲ್ವೆ ನಿಲ್ದಾಣದಿಂದ ಪಿಕ್-ಅಪ್ ವ್ಯವಸ್ಥೆಗೆ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.",
        arrivalDate: "ಆಗಮನ ದಿನಾಂಕ",
        arrivalTime: "ಆಗಮನ ಸಮಯ",
        mode: "ಪ್ರಯಾಣದ ವಿಧಾನ",
        flight: "ವಿಮಾನ (Flight)",
        train: "ರೈಲು (Train)",
        car: "ಸ್ವಂತ ಕಾರು / ವಾಹನ",
        cab: "ಕ್ಯಾಬ್ / ಟ್ಯಾಕ್ಸಿ",
        bus: "ಬಸ್ಸು",
        other: "ಇತರೆ",
        travellingFrom: "ಹೊರಡುವ ನಗರ (City)",
        flightTrainNo: "ಫ್ಲೈಟ್ / ಟ್ರೈನ್ ಸಂಖ್ಯೆ",
        terminal: "ಟರ್ಮಿನಲ್ / ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಸಂಖ್ಯೆ",
        pnr: "PNR / ಟಿಕೆಟ್ ಸಂಖ್ಯೆ",
        driveArrangement: "ಪಿಕ್-ಅಪ್ ವ್ಯವಸ್ಥೆ",
        companyPickup: "ಪಿಕ್-ಅಪ್ ವಾಹನ ಬೇಕಾಗಿದೆ",
        selfDrive: "ಸ್ವಂತ ವ್ಯವಸ್ಥೆ / ಸೆಲ್ಫ್ ಡ್ರೈವ್",
        chauffeur: "ಖಾಸಗಿ ಚಾಲಕ",
        paxTravelling: "ಒಟ್ಟು ಪ್ರಯಾಣಿಕರ ಸಂಖ್ಯೆ",
        eldersCount: "ಹಿರಿಯ ನಾಗರಿಕರ ಸಂಖ್ಯೆ (ವ್ಹೀಲ್‌ಚೇರ್ ನೆರವು)",
        childrenCount: "ಮಕ್ಕಳ ಸಂಖ್ಯೆ",
        luggageDetails: "ಸಾಮಾನು ಸರಂಜಾಮು ವಿವರ",
        specialRequests: "ವಿಶೇಷ ಅಗತ್ಯತೆಗಳು (ಆಹಾರ, ಔಷಧಿ)",
        saveButton: "ಪ್ರಯಾಣ ವಿವರಗಳನ್ನು ಉಳಿಸಿ",
        saving: "ಉಳಿಸಲಾಗುತ್ತಿದೆ...",
        savedSuccess: "ಪ್ರಯಾಣ ವಿವರಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ!",
        lastUpdated: "ಕೊನೆಯ ಅಪ್ಡೇಟ್"
      },
      rsvp: {
        title: "ಹಾಜರಾತಿ ದೃಢೀಕರಣ (RSVP)",
        subtitle: "ದಯವಿಟ್ಟು ಪ್ರತಿ ಸಮಾರಂಭಕ್ಕೆ ನಿಮ್ಮ ಹಾಜರಾತಿಯನ್ನು ದೃಢೀಕರಿಸಿ.",
        attending: "ಭಾಗವಹಿಸುತ್ತೇವೆ",
        notAttending: "ಭಾಗವಹಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ",
        tentative: "ಖಚಿತವಿಲ್ಲ",
        headcountPrompt: "ಭಾಗವಹಿಸುವ ಅತಿಥಿಗಳ ಸಂಖ್ಯೆ:",
        dietaryTitle: "ಆಹಾರ ಆದ್ಯತೆಗಳು / ಅಲರ್ಜಿಗಳು",
        dietaryPlaceholder: "ಉದಾ: ಜೈನ್ ಆಹಾರ, ಶುದ್ಧ ಸಸ್ಯಾಹಾರಿ...",
        personalNote: "ದಂಪತಿಗಳಿಗೆ ಶುಭ ಹಾರೈಕೆಗಳು",
        saveRsvp: "ಎಲ್ಲಾ ಕಾರ್ಯಕ್ರಮಗಳಿಗೆ RSVP ದೃಢೀಕರಿಸಿ",
        confirmedBadge: "RSVP ದೃಢಪಟ್ಟಿದೆ"
      },
      room: {
        title: "ಕೊಠಡಿ ಮತ್ತು ವಸತಿ ವಿವರ",
        subtitle: "ಆತಿಥ್ಯ ತಂಡದಿಂದ ಹಂಚಿಕೆಯಾದ ನಿಮ್ಮ ಕೊಠಡಿಯ ವಿವರಗಳು.",
        roomNumber: "ಕೊಠಡಿ ಸಂಖ್ಯೆ",
        venueHotel: "ಹೋಟೆಲ್ / ರೆಸಾರ್ಟ್ ಹೆಸರು",
        checkIn: "ಚೆಕ್-ಇನ್ ದಿನಾಂಕ",
        checkOut: "ಚೆಕ್-ಔಟ್ ದಿನಾಂಕ",
        unassignedTitle: "ಕೊಠಡಿ ವಿವರ ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ",
        unassignedDesc: "ಕೊಠಡಿ ಹಂಚಿಕೆ ಕಾರ್ಯ ಪ್ರಗತಿಯಲ್ಲಿದೆ. ನಿಮ್ಮ ಆಗಮನದ ಮೊದಲು ಇಲ್ಲಿ ಕೊಠಡಿ ಸಂಖ್ಯೆ ಕಾಣಿಸುತ್ತದೆ.",
        hospitalityDesk: "ಸಹಾಯಕ್ಕಾಗಿ ಸಂಪರ್ಕಿಸಿ:"
      },
      docs: {
        title: "ಗುರುತಿನ ಚೀಟಿ ಮತ್ತು ಟಿಕೆಟ್‌ಗಳು",
        subtitle: "ವೇಗದ ಹೋಟೆಲ್ ಚೆಕ್-ಇನ್‌ಗಾಗಿ ಆಧಾರ್ / ಪಾಸ್‌ಪೋರ್ಟ್ ಮತ್ತು ಟಿಕೆಟ್‌ಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
        uploadPrompt: "ಫೈಲ್‌ಗಳನ್ನು ಇಲ್ಲಿ ಎಳೆಯಿರಿ ಅಥವಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ",
        uploadFormats: "ಬೆಂಬಲಿತ ಮಾದರಿಗಳು: PDF, PNG, JPG, JPEG (ಗರಿಷ್ಠ 10MB)",
        uploadedDocs: "ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ದಾಖಲೆಗಳು",
        idProof: "ಸರ್ಕಾರಿ ಗುರುತಿನ ಚೀಟಿ",
        ticket: "ಪ್ರಯಾಣ ಟಿಕೆಟ್",
        uploading: "ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ..."
      }
    },
    admin: {
      appName: "ಶಾದಿ ವಿವಾಹ",
      dashboard: "ಕಾರ್ಯಾಚರಣೆ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      eventSwitcher: "ವಿವಾಹ ಆಯ್ಕೆಮಾಡಿ",
      activeEvent: "ಸಕ್ರಿಯ ವಿವಾಹ",
      staffRole: "ಹುದ್ದೆ",
      logout: "ಲಾಗ್ ಔಟ್",
      nav: {
        guests: "ಅತಿಥಿ ಪಟ್ಟಿ",
        rsvp: "RSVP ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
        travel: "ಪ್ರಯಾಣ ಬೋರ್ಡ್",
        rooms: "ಕೊಠಡಿ ಹಂಚಿಕೆ",
        notifications: "WhatsApp ಲಾಗ್ಸ್",
        settings: "ಸೆಟ್ಟಿಂಗ್ಸ್"
      },
      guests: {
        title: "ಅತಿಥಿ ಮಾಸ್ಟರ್ ಪಟ್ಟಿ",
        subtitle: "ಆಹ್ವಾನಗಳು, ಸಂಖ್ಯೆ, ಸಾರಿಗೆ ಮತ್ತು ಅತಿಥಿ ಪ್ರೊಫೈಲ್ ನಿರ್ವಹಣೆ.",
        searchPlaceholder: "ಹೆಸರು, ಫೋನ್ ಸಂಖ್ಯೆ ಅಥವಾ ನಗರ ಹುಡುಕಿ...",
        addGuest: "ಅತಿಥಿ ಸೇರಿಸಿ",
        importExcel: "Excel ಆಮದು ಮಾಡಿ",
        exportExcel: "Excel ರಫ್ತು ಮಾಡಿ",
        sendReminder: "WhatsApp ರಿಮೈಂಡರ್ ಕಳುಹಿಸಿ",
        columns: {
          name: "ಅತಿಥಿಯ ಹೆಸರು",
          pax: "ಸಂಖ್ಯೆ",
          phone: "ಫೋನ್ ಸಂಖ್ಯೆ",
          arrivalDate: "ಆಗಮನ ದಿನಾಂಕ",
          mode: "ಸಾರಿಗೆ",
          from: "ನಗರ",
          arrivalTime: "ಸಮಯ",
          rsvp: "RSVP ಸ್ಥಿತಿ",
          room: "ಕೊಠಡಿ",
          vip: "VIP"
        }
      },
      travel: {
        title: "ಪ್ರಯಾಣ ಕಾರ್ಯಾಚರಣೆ ಬೋರ್ಡ್",
        subtitle: "ವಿಮಾನ ನಿಲ್ದಾಣ/ರೈಲು ನಿಲ್ದಾಣ ಪಿಕ್-ಅಪ್ ಮತ್ತು SOP ಚೆಕ್‌ಲಿಸ್ಟ್ ಟ್ರ್ಯಾಕಿಂಗ್.",
        todayArrivals: "ಇಂದಿನ ಆಗಮನಗಳು",
        tomorrowArrivals: "ನಾಳೆಯ ಆಗಮನಗಳು",
        allArrivals: "ಎಲ್ಲಾ ಪಿಕ್-ಅಪ್‌ಗಳು",
        filterDriver: "ಚಾಲಕರ ಫಿಲ್ಟರ್",
        filterCoordinator: "ಸಂಯೋಜಕರು",
        filterWindow: "ಸಮಯ ವಿಂಡೋ",
        sopProgress: "SOP ಪ್ರಗತಿ"
      },
      rooms: {
        title: "ಕೊಠಡಿ ಹಂಚಿಕೆ ಗ್ರಿಡ್",
        subtitle: "ಬರುವ ಅತಿಥಿಗಳಿಗೆ ಹೋಟೆಲ್ ಕೊಠಡಿಗಳನ್ನು ನಿಯೋಜಿಸಿ.",
        unassignedGuests: "ಹಂಚಿಕೆಯಾಗದ ಅತಿಥಿಗಳು",
        filterVenue: "ಎಲ್ಲಾ ಸ್ಥಳಗಳು",
        roomOccupancy: "ಕೊಠಡಿ ಲಭ್ಯತೆ",
        assignRoom: "ಕೊಠಡಿ ನಿಯೋಜಿಸಿ"
      },
      rsvpBoard: {
        title: "RSVP ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ರಿಮೈಂಡರ್‌ಗಳು",
        subtitle: "ನೈಜ ಸಮಯದ ಹಾಜರಾತಿ ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತು ವಾಟ್ಸಾಪ್ ಸಂದೇಶ ಕಳುಹಿಸುವಿಕೆ.",
        totalPax: "ಒಟ್ಟು ನಿರೀಕ್ಷಿತ ಅತಿಥಿಗಳು",
        confirmedPax: "ದೃಢಪಡಿಸಿದವರು",
        declinedPax: "ಭಾಗವಹಿಸದವರು",
        pendingPax: "ಪ್ರತಿಕ್ರಿಯಿಸದವರು",
        sendBulkReminder: "ಎಲ್ಲರಿಗೂ ರಿಮೈಂಡರ್ ಕಳುಹಿಸಿ"
      },
      notifications: {
        title: "WhatsApp ಸಂದೇಶ ಲಾಗ್",
        subtitle: "ಕಳುಹಿಸಲಾದ ಆಹ್ವಾನಗಳು, OTP ಗಳು ಮತ್ತು ಪ್ರಯಾಣ ನವೀಕರಣಗಳ ದಾಖಲೆ.",
        searchGuest: "ಹೆಸರು ಅಥವಾ ಸಂಖ್ಯೆ ಹುಡುಕಿ...",
        template: "ಟೆಂಪ್ಲೇಟ್",
        recipient: "ಸ್ವೀಕರಿಸುವವರು",
        status: "ಸ್ಥಿತಿ",
        timestamp: "ಕಳುಹಿಸಿದ ಸಮಯ"
      }
    },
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
  },

  // ---------------------------------------------------------------------------
  // 10. MALAYALAM (ml) - മലയാളം
  // ---------------------------------------------------------------------------
  ml: {
    portal: {
      welcome: "വിവാഹ മംഗള കർമ്മങ്ങളിലേക്ക് ഹൃദ്യമായ സ്വാഗതം",
      loginTitle: "അതിഥി പോർട്ടൽ ലോഗിൻ",
      loginSubtitle: "പരിശോധനാ കോഡ് ലഭിക്കുന്നതിന് നിങ്ങളുടെ വാട്ട്‌സ്ആപ്പ് നമ്പർ നൽകുക.",
      phonePlaceholder: "+91 98765 43210",
      sendOtp: "WhatsApp-ൽ OTP അയക്കുക",
      enterOtp: "പരിശോധനാ കോഡ് നൽകുക",
      otpSentTo: "ഞങ്ങൾ 6 അക്ക കോഡ് അയച്ചിട്ടുണ്ട്",
      verifyAndLogin: "സ്ഥിരീകരിച്ച് പ്രവേശിക്കുക",
      resendIn: "വീണ്ടും അയക്കുന്ന സമയം",
      resendCode: "കോഡ് വീണ്ടും അയക്കുക",
      invalidCode: "തെറ്റായ കോഡ്. വീണ്ടും ശ്രമിക്കുക.",
      devCodeHint: "ഡെവലപ്പർ കോഡ്:",
      tabs: {
        home: "വിവരണം",
        schedule: "ചടങ്ങുകൾ",
        travel: "യാത്രാ വിവരങ്ങൾ",
        rsvp: "പങ്കാളിത്തം (RSVP)",
        room: "മുറി അനുവദിക്കൽ",
        docs: "രേഖകൾ"
      },
      schedule: {
        title: "വിവാഹ ചടങ്ങുകളും സമയക്രമവും",
        subtitle: "ഓരോ ശുഭ ചടങ്ങിലും പങ്കെടുത്ത് വധൂവരന്മാരെ അനുഗ്രഹിക്കുക.",
        dressCode: "വസ്ത്രധാരണം",
        venue: "സ്ഥലം",
        time: "സമയം",
        callTime: "എത്തിച്ചേരേണ്ട സമയം",
        rsvpRequired: "പങ്കാളിത്ത സ്ഥിരീകരണം ആവശ്യമാണ്",
      },
      travel: {
        title: "നിങ്ങളുടെ യാത്രാ വിവരങ്ങൾ",
        subtitle: "എയർപോർട്ട് / റെയിൽവേ സ്റ്റേഷൻ പിക്കപ്പ് സൗകര്യത്തിനായി വിവരങ്ങൾ നൽകുക.",
        arrivalDate: "എത്തിച്ചേരുന്ന തീയതി",
        arrivalTime: "എത്തിച്ചേരുന്ന സമയം",
        mode: "യാത്രാ മാർഗ്ഗം",
        flight: "വിമാനം (Flight)",
        train: "ട്രെയിൻ (Train)",
        car: "സ്വന്തം വാഹനം / കാർ",
        cab: "ടാക്സി / ക്യാബ്",
        bus: "ബസ്",
        other: "മറ്റുള്ളവ",
        travellingFrom: "പുറപ്പെടുന്ന നഗരം (City)",
        flightTrainNo: "ഫ്ലൈറ്റ് / ട്രെയിൻ നമ്പർ",
        terminal: "ടെർമിനൽ / പ്ലാറ്റ്‌ഫോം നമ്പർ",
        pnr: "PNR / ടിക്കറ്റ് നമ്പർ",
        driveArrangement: "പിക്കപ്പ് സൗകര്യം",
        companyPickup: "പിക്കപ്പ് വാഹനം ആവശ്യമാണ്",
        selfDrive: "സ്വന്തം സൗകര്യം / സെൽഫ് ഡ്രൈവ്",
        chauffeur: "പ്രൈവറ്റ് ഡ്രൈവർ",
        paxTravelling: "ആകെ യാത്രക്കാരുടെ എണ്ണം",
        eldersCount: "മുതിർന്നവരുടെ എണ്ണം (വീൽചെയർ സഹായം)",
        childrenCount: "കുട്ടികളുടെ എണ്ണം",
        luggageDetails: "ലഗേജ് വിവരങ്ങൾ",
        specialRequests: "പ്രത്യേക ആവശ്യങ്ങൾ (ഭക്ഷണം, മരുന്ന്)",
        saveButton: "യാത്രാ വിവരങ്ങൾ സേവ് ചെയ്യുക",
        saving: "സേവ് ചെയ്യുന്നു...",
        savedSuccess: "യാത്രാ വിവരങ്ങൾ വിജയകരമായി സേവ് ചെയ്തു!",
        lastUpdated: "അവസാന അപ്ഡേറ്റ്"
      },
      rsvp: {
        title: "പങ്കാളിത്ത സ്ഥിരീകരണം (RSVP)",
        subtitle: "ഓരോ ചടങ്ങിലും നിങ്ങളുടെ പങ്കാളിത്തം ദയവായി സ്ഥിരീകരിക്കുക.",
        attending: "പങ്കെടുക്കും",
        notAttending: "പങ്കെടുക്കാൻ കഴിയില്ല",
        tentative: "തീർച്ചയില്ല",
        headcountPrompt: "പങ്കെടുക്കുന്ന അതിഥികളുടെ എണ്ണം:",
        dietaryTitle: "ഭക്ഷണ മുൻഗണനകൾ / അലർജികൾ",
        dietaryPlaceholder: "ഉദാ: വെജിറ്റേറിയൻ, ജൈൻ ഭക്ഷണം...",
        personalNote: "നവദമ്പതികൾക്ക് ആശംസകൾ",
        saveRsvp: "എല്ലാ ചടങ്ങുകൾക്കും RSVP സ്ഥിരീകരിക്കുക",
        confirmedBadge: "RSVP സ്ഥിരീകരിച്ചു"
      },
      room: {
        title: "മുറിയും താമസ സൗകര്യവും",
        subtitle: "ഹോസ്പിറ്റാലിറ്റി ടീം അനുവദിച്ച നിങ്ങളുടെ മുറിയുടെ വിവരങ്ങൾ.",
        roomNumber: "മുറി നമ്പർ",
        venueHotel: "ഹോട്ടൽ / റിസോർട്ടിന്റെ പേര്",
        checkIn: "ചെക്ക്-ഇൻ തീയതി",
        checkOut: "ചെക്ക്-ഔട്ട് തീയതി",
        unassignedTitle: "മുറി വിവരങ്ങൾ ഉടൻ ലഭ്യമാകും",
        unassignedDesc: "മുറികൾ അനുവദിക്കുന്ന നടപടികൾ പൂർത്തിയായി വരുന്നു. എത്തുന്നതിന് മുൻപ് മുറി നമ്പർ ഇവിടെ കാണാം.",
        hospitalityDesk: "സഹായത്തിനായി ബന്ധപ്പെടുക:"
      },
      docs: {
        title: "തിരിച്ചറിയൽ കാർഡും ടിക്കറ്റുകളും",
        subtitle: "ഹോട്ടൽ ചെക്ക്-ഇൻ വേഗത്തിലാക്കാൻ ആധാർ / പാസ്‌പോർട്ട്, ടിക്കറ്റുകൾ അപ്‌ലോഡ് ചെയ്യുക.",
        uploadPrompt: "ഫയലുകൾ ഇവിടെ ഇടുക അല്ലെങ്കിൽ അപ്‌ലോഡ് ചെയ്യാൻ ക്ലിക്ക് ചെയ്യുക",
        uploadFormats: "പിന്തുണയ്ക്കുന്ന ഫോർമാറ്റുകൾ: PDF, PNG, JPG, JPEG (പരമാവധി 10MB)",
        uploadedDocs: "അപ്‌ലോഡ് ചെയ്ത രേഖകൾ",
        idProof: "തിരിച്ചറിയൽ കാർഡ്",
        ticket: "യാത്രാ ടിക്കറ്റ്",
        uploading: "അപ്‌ലോഡ് ചെയ്യുന്നു..."
      }
    },
    admin: {
      appName: "ഷാദി വിവാഹ്",
      dashboard: "ഓപ്പറേഷൻസ് ഡാഷ്‌ബോർഡ്",
      eventSwitcher: "വിവാഹം മാറ്റുക",
      activeEvent: "നിലവിലെ വിവാഹം",
      staffRole: "ചുമതല",
      logout: "ലോഗ് ഔട്ട്",
      nav: {
        guests: "അതിഥി പട്ടിക",
        rsvp: "RSVP ഡാഷ്‌ബോർഡ്",
        travel: "യാത്രാ ബോർഡ്",
        rooms: "മുറി അനുവദിക്കൽ",
        notifications: "WhatsApp ലോഗ്സ്",
        settings: "ക്രമീകരണങ്ങൾ"
      },
      guests: {
        title: "അതിഥി മാസ്റ്റർ പട്ടിക",
        subtitle: "ക്ഷണക്കത്തുകൾ, എണ്ണം, വാഹനങ്ങൾ, അതിഥി പ്രൊഫൈൽ മാനേജ്മെന്റ്.",
        searchPlaceholder: "പേര്, ഫോൺ നമ്പർ അല്ലെങ്കിൽ നഗരം തിരയുക...",
        addGuest: "അതിഥിയെ ചേർക്കുക",
        importExcel: "Excel ഇമ്പോർട്ട് ചെയ്യുക",
        exportExcel: "Excel എക്സ്പോർട്ട് ചെയ്യുക",
        sendReminder: "WhatsApp റിമൈൻഡർ അയക്കുക",
        columns: {
          name: "അതിഥിയുടെ പേര്",
          pax: "എണ്ണം",
          phone: "ഫോൺ നമ്പർ",
          arrivalDate: "എത്തുന്ന തീയതി",
          mode: "വാഹനം",
          from: "നഗരം",
          arrivalTime: "സമയം",
          rsvp: "RSVP നില",
          room: "മുറി",
          vip: "VIP"
        }
      },
      travel: {
        title: "യാത്രാ ഓപ്പറേഷൻസ് ബോർഡ്",
        subtitle: "എയർപോർട്ട്/സ്റ്റേഷൻ പിക്കപ്പും SOP ചെക്ക്‌ലിസ്റ്റ് ട്രാക്കിംഗും.",
        todayArrivals: "ഇന്നത്തെ വരവുകൾ",
        tomorrowArrivals: "നാളത്തെ വരവുകൾ",
        allArrivals: "എല്ലാ പിക്കപ്പുകളും",
        filterDriver: "ഡ്രൈവർ ഫിൽട്ടർ",
        filterCoordinator: "കോർഡിനേറ്റർ",
        filterWindow: "സമയ വിൻഡോ",
        sopProgress: "SOP പുരോഗതി"
      },
      rooms: {
        title: "മുറി അനുവദിക്കൽ ഗ്രിഡ്",
        subtitle: "എത്തുന്ന അതിഥികൾക്ക് ഹോട്ടൽ മുറികൾ അനുവദിക്കുക.",
        unassignedGuests: "മുറി ലഭിക്കാത്തവർ",
        filterVenue: "എല്ലാ സ്ഥലങ്ങളും",
        roomOccupancy: "മുറികളുടെ അവസ്ഥ",
        assignRoom: "മുറി അനുവദിക്കുക"
      },
      rsvpBoard: {
        title: "RSVP വിശകലനവും റിമൈൻഡറുകളും",
        subtitle: "തത്സമയ പങ്കാളിത്ത ട്രാക്കിംഗും വാട്ട്‌സ്ആപ്പ് സന്ദേശങ്ങളും.",
        totalPax: "പ്രതീക്ഷിക്കുന്ന ആകെ അതിഥികൾ",
        confirmedPax: "സ്ഥിരീകരിച്ചവർ",
        declinedPax: "വരാൻ സാധിക്കാത്തവർ",
        pendingPax: "മറുപടി നൽകാത്തവർ",
        sendBulkReminder: "എല്ലാവർക്കും റിമൈൻഡർ അയക്കുക"
      },
      notifications: {
        title: "WhatsApp സന്ദേശ ലോഗ്",
        subtitle: "അയച്ച ക്ഷണങ്ങൾ, OTP-കൾ, യാത്രാ വിവരങ്ങൾ എന്നിവയുടെ രേഖ.",
        searchGuest: "പേര് അല്ലെങ്കിൽ നമ്പർ തിരയുക...",
        template: "ടെംപ്ലേറ്റ്",
        recipient: "സ്വീകർത്താവ്",
        status: "നില",
        timestamp: "അയച്ച സമയം"
      }
    },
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
  }
};
