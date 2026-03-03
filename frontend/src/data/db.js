// Mock database for the SureFix frontend application
// This provides static data for shop locations and repair centers

export const DB = {
  repairCenters: [
    { id: "rc-001", name: "TechFix Pro Centre", address: "KG 15 Ave, Kicukiro, Kigali", distance: "1.2 km", phone: "+250 78 000 1234", hours: "9:00 AM - 7:00 PM", rating: 4.8, reviews: 124, specializations: ["Smartphone", "Tablet", "Laptop"], status: "Open", waitTime: "~20 min", capacity: "3 slots today", lat: -1.9536, lng: 30.0620 },
    { id: "rc-002", name: "DigiCare Solutions", address: "KN 5 Rd, Nyarugenge, Kigali", distance: "2.4 km", phone: "+250 78 111 2222", hours: "8:00 AM - 6:00 PM", rating: 4.5, reviews: 89, specializations: ["Laptop", "Desktop", "Printer"], status: "Open", waitTime: "~45 min", capacity: "1 slot today", lat: -1.9480, lng: 30.0680 },
    { id: "rc-003", name: "SmartRepair Hub", address: "KG 7 Rd, Gasabo, Kigali", distance: "3.1 km", phone: "+250 78 333 4444", hours: "9:00 AM - 7:00 PM", rating: 4.2, reviews: 56, specializations: ["Smartphone", "Tablet"], status: "Busy", waitTime: "~1.5 hr", capacity: "Full today", lat: -1.9460, lng: 30.0470 },
  ],
};

export default DB;
