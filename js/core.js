// ============================================================================
// CONSTANTS & REFERENCE DATA (PAKISTAN / PUNJAB)
// ============================================================================
const STORAGE_KEY = 'dea_mzg_portal_v1';
const SESSION_KEY = 'dea_mzg_session_v1';
const SYNC_QUEUE_KEY = 'dea_mzg_sync_queue_v1';
const PORTAL_URL = 'https://deosemzg.github.io/';

const PUNJAB_DISTRICTS = {
  "Muzaffargarh": ["Muzaffargarh", "Alipur", "Jatoi"],
  "Kot Addu": ["Kot Addu", "Chowk Sarwar Shaheed"],
  "Layyah": ["Layyah", "Karor Lal Esan", "Chaubara"],
  "Dera Ghazi Khan": ["Dera Ghazi Khan", "Taunsa", "Kot Chutta", "De-Excl. Area D.G. Khan"],
  "Multan": ["Multan City", "Multan Saddar", "Shujabad", "Jalalpur Pirwala"],
  "Bahawalpur": ["Bahawalpur City", "Bahawalpur Saddar", "Ahmadpur East", "Hasilpur", "Khairpur Tamewali", "Yazman"],
  "Rajanpur": ["Rajanpur", "Jampur", "Rojhan"],
  "Khanewal": ["Khanewal", "Kabirwala", "Mian Channu", "Jahanian"],
  "Vehari": ["Vehari", "Burewala", "Mailsi"],
  "Lodhran": ["Lodhran", "Dunyapur", "Kahror Pacca"],
  "Lahore": ["Lahore City", "Lahore Cantt", "Model Town", "Raiwind", "Shalimar"],
  "Rawalpindi": ["Rawalpindi", "Taxila", "Gujar Khan", "Kahuta", "Kallar Syedan"],
  "Faisalabad": ["Faisalabad City", "Faisalabad Saddar", "Jaranwala", "Samundri", "Tandlianwala", "Chak Jhumra"],
  "Sargodha": ["Sargodha", "Bhalwal", "Shahpur", "Sillanwali", "Kot Momin", "Sahiwal", "Bhera"],
  "Sahiwal": ["Sahiwal", "Chichawatni"],
  "Bahawalnagar": ["Bahawalnagar", "Chishtian", "Fort Abbas", "Haroonabad", "Minchinabad"],
  "Rahim Yar Khan": ["Rahim Yar Khan", "Khanpur", "Liaquatpur", "Sadiqabad"]
};


const ALL_PUNJAB_DISTRICTS = [
  'Attock', 'Bahawalnagar', 'Bahawalpur', 'Bhakkar', 'Chakwal', 'Chiniot',
  'Dera Ghazi Khan', 'Faisalabad', 'Gujranwala', 'Gujrat', 'Hafizabad', 'Jhang',
  'Jhelum', 'Kasur', 'Khanewal', 'Khushab', 'Kot Addu', 'Lahore', 'Layyah',
  'Lodhran', 'Mandi Bahauddin', 'Mianwali', 'Multan', 'Murree', 'Muzaffargarh',
  'Nankana Sahib', 'Narowal', 'Okara', 'Pakpattan', 'Rahim Yar Khan', 'Rajanpur',
  'Rawalpindi', 'Sahiwal', 'Sargodha', 'Sheikhupura', 'Sialkot', 'Talagang',
  'Taunsa', 'Toba Tek Singh', 'Vehari', 'Wazirabad'
];

const PAKISTAN_BANKS = [
  "National Bank of Pakistan (NBP)",
  "Habib Bank Limited (HBL)",
  "Muslim Commercial Bank (MCB)",
  "United Bank Limited (UBL)",
  "Allied Bank Limited (ABL)",
  "Bank Alfalah Limited",
  "Meezan Bank Limited",
  "The Bank of Punjab (BOP)",
  "Askari Bank Limited",
  "Faysal Bank Limited",
  "Bank Al Habib Limited",
  "Habib Metropolitan Bank",
  "Soneri Bank Limited",
  "JS Bank Limited",
  "Zarai Taraqiati Bank Limited (ZTBL)",
  "First Women Bank Limited",
  "Dubai Islamic Bank Pakistan",
  "Standard Chartered Bank Pakistan",
  "Sindh Bank Limited",
  "BankIslami Pakistan Limited"
];

const DEFAULT_SCHOOL_POSTS = [
  "Head Teacher", "Headmaster", "Headmistress", "Sr. Headmaster", "Sr. Headmistress", "Principal", "OPS Head"
];

const DEFAULT_DESIGNATIONS = [
  "Principal", "Sr. HM", "HM", "CEO (DEA)", "DEO", "Dy. DEO", "AEO", "SSS", "SS",
  "SST (Arts)", "SST (Sci)", "SST (Bio)", "SST (IT)", "SST (Tech)", "SST (Agri)",
  "SSE (Arts)", "SSE (Sci)", "SSE (CS/IT)", "SSE (Tech)",
  "EST (General)", "EST (Sci)", "EST (Math)", "EST (English)", "EST (Urdu)", "EST (DM)", "EST (SV)", "EST (AT)", "EST (OT)", "EST (PET)", "EST (Agri)", "EST (Tech)",
  "SESE (Arts)", "SESE (Sci)", "SESE (Math)", "SESE (CS/IT)", "SESE (PET)", "SESE (DM)", "SESE (Arabic)",
  "PST", "PTC", "ESE (Sci-Math)", "ESE (Arts/Gen)",
  "SS Physics", "SS Chemistry", "SS Biology", "SS Mathematics", "SS English", "SS Urdu", "SS Pakistan Studies", "SS Islamiat", "SS Computer Science",
  "SST Science / Math-Physics", "SST Bio-Chemistry", "SST Arts / General", "SST Computer Science / IT",
  "EST Science", "EST Mathematics", "EST English", "EST Urdu", "EST General / Arts", "EST Tech / Computer", "EST Arabic / Oriental", "EST Physical Education (PET)",
  "Primary (Science & Math)", "Primary (Arts & Languages)", "Primary (General)",
  "Librarian", "Superintendent", "Asst. Head Clerk", "Sr. Clerk", "Jr. Clerk", "Asst. Librarian", "Library Clerk", "Store Keeper", "IT Lab Incharge",
  "Lab Asst.", "Lec. Asst.", "Lab Attendant", "Naib Qasid", "Security Guard", "School Guard", "Chowkidar", "Class-IV", "Lib. Attendant", "Mali", "Mashki", "Bulavi", "Sweeper", "Caregiver",
  "STI - SS Physics", "STI - SS Chemistry", "STI - SS Biology", "STI - SS Mathematics", "STI - SS English", "STI - SS Urdu", "STI - SS Pakistan Studies", "STI - SS Islamiat", "STI - SS Computer Science",
  "STI - SST Science / Math-Physics", "STI - SST Bio-Chemistry", "STI - SST Arts / General", "STI - SST Computer Science / IT",
  "STI - EST Science", "STI - EST Mathematics", "STI - EST English", "STI - EST Urdu", "STI - EST General / Arts", "STI - EST Tech / Computer", "STI - EST Arabic / Oriental", "STI - EST Physical Education (PET)",
  "STI - Primary (Science & Math)", "STI - Primary (Arts & Languages)", "STI - Primary (General)"
];

const DEFAULT_ACADEMIC_QUALS = [
  "Primary", "Middle", "Matric (Science)", "Matric (Arts)", "FA", "FSc (Pre-Medical)", "FSc (Pre-Engineering)", "ICS", "I.Com",
  "BA", "BSc", "B.Com", "BS (4-Year)", "MA", "MSc", "M.Com", "MS / M.Phil", "PhD"
];

const DEFAULT_SUBJECTS = [
  "English", "Urdu", "Mathematics", "Physics", "Chemistry", "Biology", "Computer Science / IT",
  "Islamiat", "Pakistan Studies", "History", "Geography", "Economics", "Political Science",
  "Education", "Arabic", "Persian", "Physical Education", "General Science", "Agriculture", "Commerce"
];

const DEFAULT_PROF_QUALS = [
  "None", "PTC", "CT", "B.Ed", "M.Ed", "B.S.Ed", "Dip. Ed", "ADE"
];

const DEFAULT_CREDIT_TYPES = ["NSB Q1", "NSB Q2", "NSB Q3", "NSB Q4", "ASPIRE", "ECCE"];

const DEBIT_CATEGORIES = {
  "Infrastructure & Maintenance": ["Classroom Repair", "Boundary Wall", "Toilets Repair", "Paint & Whitewash", "Electrical / Plumbing"],
  "Furniture & Fixtures": ["Student Desks", "Teacher Chairs/Tables", "Almirahs & Racks", "Office Furniture"],
  "Teaching & Labs": ["Science Lab Equipment", "IT / Computer Lab", "Library Books", "Charts & Teaching Aids"],
  "Utilities & Bills": ["MEPCO Bill", "Electricity Bill", "Gas / Internet Bill", "Drinking Water / Motor", "Stationery & Printing"],
  "Hygiene & Sanitation": ["Hygiene", "Sanitation & Cleaning", "Washroom Supplies"],
  "Salaries & Stipends": ["ECCE Care Giver Salary", "Sweeper / Guard Wages"],
  "Co-Curricular & Sports": ["Sports Equipment", "Exam / Prize Distribution", "School Events"]
};

// ============================================================================
// INITIAL SEED DATA
// ============================================================================
function getInitialState() {
  return {
    schools: [
      {
        id: "sch-1", emis_code: "32330001", school_name: "Govt. High School Muzaffargarh", school_gender: "Male",
        school_post_scale: 19, school_post: "Principal", email_id: "ghsmzg@sed.punjab.gov.pk",
        head_name: "Muhammad Tariq Mehmood", head_phone_whatsapp: "0300-6811223", ddo_code: "MG4001", ddo_code_2: "MG4002",
        na_no: "NA-176", pp_no: "PP-270", land_mutated: true, total_kanal: 24, total_marla: 10,
        covered_area: 180, total_rooms: 28, teaching_classrooms: 20, functional_classrooms: 18,
        non_functional_classrooms: 2, classroom_remarks: "2 old rooms need roof repair",
        total_toilets: 12, functional_toilets: 10, non_functional_toilets: 2, toilet_remarks: "Plumbing replacement pending",
        drinking_water: true, boundary_wall: true
      },
      {
        id: "sch-2", emis_code: "32340015", school_name: "Govt. Girls Higher Secondary School Mir Hazar Khan", school_gender: "Female",
        school_post_scale: 19, school_post: "Principal", email_id: "gghssmhk@sed.punjab.gov.pk",
        head_name: "Mrs. Robina Kausar", head_phone_whatsapp: "0301-7411009", ddo_code: "MG4015", ddo_code_2: "",
        na_no: "NA-178", pp_no: "PP-273", land_mutated: true, total_kanal: 18, total_marla: 0,
        covered_area: 145, total_rooms: 24, teaching_classrooms: 18, functional_classrooms: 17,
        non_functional_classrooms: 1, classroom_remarks: "1 room declared dangerous",
        total_toilets: 10, functional_toilets: 10, non_functional_toilets: 0, toilet_remarks: "All functional",
        drinking_water: true, boundary_wall: true
      },
      {
        id: "sch-3", emis_code: "32330012", school_name: "Govt. High School Alipur", school_gender: "Male",
        school_post_scale: 18, school_post: "Sr. Headmaster", email_id: "ghsalipur@sed.punjab.gov.pk",
        head_name: "Rana Zahid Hussain", head_phone_whatsapp: "0333-6120987", ddo_code: "MG4012", ddo_code_2: "",
        na_no: "NA-178", pp_no: "PP-274", land_mutated: true, total_kanal: 16, total_marla: 5,
        covered_area: 120, total_rooms: 18, teaching_classrooms: 14, functional_classrooms: 12,
        non_functional_classrooms: 2, classroom_remarks: "Flood seepage in 2 rooms",
        total_toilets: 8, functional_toilets: 6, non_functional_toilets: 2, toilet_remarks: "2 doors damaged",
        drinking_water: true, boundary_wall: true
      },
      {
        id: "sch-4", emis_code: "32330045", school_name: "Govt. Girls High School Jatoi", school_gender: "Female",
        school_post_scale: 17, school_post: "Headmistress", email_id: "gghsjatoi@sed.punjab.gov.pk",
        head_name: "Ms. Samina Bibi", head_phone_whatsapp: "0345-7890123", ddo_code: "MG4045", ddo_code_2: "",
        na_no: "NA-177", pp_no: "PP-272", land_mutated: false, total_kanal: 12, total_marla: 0,
        covered_area: 90, total_rooms: 15, teaching_classrooms: 11, functional_classrooms: 11,
        non_functional_classrooms: 0, classroom_remarks: "Good condition",
        total_toilets: 6, functional_toilets: 6, non_functional_toilets: 0, toilet_remarks: "All functional",
        drinking_water: true, boundary_wall: false
      },
      {
        id: "sch-5", emis_code: "32330088", school_name: "Govt. High School Sanawan", school_gender: "Male",
        school_post_scale: 17, school_post: "Headmaster", email_id: "ghssanawan@sed.punjab.gov.pk",
        head_name: "Malik Irfan Ahmad", head_phone_whatsapp: "0302-5544332", ddo_code: "MG4088", ddo_code_2: "",
        na_no: "NA-175", pp_no: "PP-268", land_mutated: true, total_kanal: 14, total_marla: 8,
        covered_area: 110, total_rooms: 16, teaching_classrooms: 12, functional_classrooms: 10,
        non_functional_classrooms: 2, classroom_remarks: "Awaiting NSB repair grant",
        total_toilets: 7, functional_toilets: 5, non_functional_toilets: 2, toilet_remarks: "Needs water connection",
        drinking_water: false, boundary_wall: true
      }
    ],
    staff: [
      {
        id: "stf-1", personal_no: "31204511", school_id: "sch-1", markaz: "City Muzaffargarh", district: "Muzaffargarh", tehsil: "Muzaffargarh",
        group: "Teaching", name: "Muhammad Asif", parentage: "Ghulam Qasim", gender: "Male",
        designation: "SST (Sci)", posted_as: "SST (Sci)", bps: 16, academic_qual: "MSc", subject: "Physics", prof_qual: "B.Ed",
        dob: "1982-05-14", govt_entry_date: "2008-09-01", first_sed_as: "EST (Sci)", employment_type: "Regular",
        contract_start: "", contract_end: "", regular_date: "2012-03-15", present_school_date: "2018-04-10",
        channel: "Promotee", promo_date: "2018-04-01", promo_school: "Govt. High School Muzaffargarh", current_post_date: "2018-04-10",
        cell_no: "0300-1234567", whatsapp_no: "0300-1234567", cnic: "32303-1234567-1", email: "asif.sst@gmail.com",
        gp_fund_no: "GP-MZG-4412", bank_name: "National Bank of Pakistan (NBP)", iban: "PK36NBPA0000001122334455",
        ddo_code: "MG4001", ddo_code_2: "MG4002", address: "Mohallah Civil Lines, Muzaffargarh", mode_of_appointment: "Open"
      },
      {
        id: "stf-2", personal_no: "31209822", school_id: "sch-2", markaz: "Mir Hazar Khan", district: "Muzaffargarh", tehsil: "Jatoi",
        group: "Non-Teaching", name: "Ammar Bin Qasim", parentage: "Muhammad Qasim", gender: "Male",
        designation: "Jr. Clerk", posted_as: "Jr. Clerk", bps: 11, academic_qual: "BS (4-Year)", subject: "Computer Science / IT", prof_qual: "None",
        dob: "1994-08-20", govt_entry_date: "2019-06-15", first_sed_as: "Jr. Clerk", employment_type: "Regular",
        contract_start: "", contract_end: "", regular_date: "2019-06-15", present_school_date: "2019-06-15",
        channel: "Selectee", promo_date: "", promo_school: "", current_post_date: "2019-06-15",
        cell_no: "0301-7788990", whatsapp_no: "0301-7788990", cnic: "32302-7654321-3", email: "ammar.clerk@sed.punjab.gov.pk",
        gp_fund_no: "GP-MZG-8821", bank_name: "National Bank of Pakistan (NBP)", iban: "PK42NBPA0000009988776655",
        ddo_code: "MG4015", ddo_code_2: "", address: "Mir Hazar Khan, Tehsil Jatoi", mode_of_appointment: "Open"
      },
      {
        id: "stf-3", personal_no: "STI-2026-01", school_id: "sch-2", markaz: "Mir Hazar Khan", district: "Muzaffargarh", tehsil: "Jatoi",
        group: "STI", name: "Ayesha Siddiqua", parentage: "Abdul Majeed", gender: "Female",
        designation: "STI - SST Science / Math-Physics", posted_as: "STI - SST Science / Math-Physics", bps: 16, academic_qual: "BS (4-Year)", subject: "Mathematics", prof_qual: "B.Ed",
        dob: "1998-02-11", govt_entry_date: "2026-01-15", first_sed_as: "STI - SST Science / Math-Physics", employment_type: "Contract",
        contract_start: "2026-01-15", contract_end: "2026-12-31", regular_date: "", present_school_date: "2026-01-15",
        channel: "Selectee", promo_date: "", promo_school: "", current_post_date: "2026-01-15",
        cell_no: "0334-9911223", whatsapp_no: "0334-9911223", cnic: "32302-8877665-2", email: "ayesha.sti@gmail.com",
        gp_fund_no: "", bank_name: "The Bank of Punjab (BOP)", iban: "PK19BPUN0000004455667788",
        ddo_code: "MG4015", ddo_code_2: "", address: "Jatoi City, Muzaffargarh", mode_of_appointment: "Open"
      },
      {
        id: "stf-4", personal_no: "31203309", school_id: "sch-3", markaz: "Alipur City", district: "Muzaffargarh", tehsil: "Alipur",
        group: "Teaching", name: "Zafar Iqbal", parentage: "Haji Allah Ditta", gender: "Male",
        designation: "EST (English)", posted_as: "EST (English)", bps: 14, academic_qual: "MA", subject: "English", prof_qual: "B.Ed",
        dob: "1979-11-03", govt_entry_date: "2005-04-01", first_sed_as: "PTC", employment_type: "Regular",
        contract_start: "", contract_end: "", regular_date: "2009-01-01", present_school_date: "2016-09-01",
        channel: "Promotee", promo_date: "2016-08-20", promo_school: "Govt. High School Alipur", current_post_date: "2016-09-01",
        cell_no: "0345-1122334", whatsapp_no: "0345-1122334", cnic: "32301-4455667-9", email: "zafar.eng@gmail.com",
        gp_fund_no: "GP-MZG-2290", bank_name: "Habib Bank Limited (HBL)", iban: "PK55HABB0000007766554433",
        ddo_code: "MG4012", ddo_code_2: "", address: "Ward 4, Alipur", mode_of_appointment: "Open"
      }
    ],
    vacancies: [
      { id: "vac-1", school_id: "sch-1", post_name: "SST (Sci)", bps: 16, sanctioned: 6, working: 5 },
      { id: "vac-2", school_id: "sch-1", post_name: "SST (IT)", bps: 16, sanctioned: 2, working: 1 },
      { id: "vac-3", school_id: "sch-2", post_name: "SS Physics", bps: 17, sanctioned: 2, working: 1 },
      { id: "vac-4", school_id: "sch-2", post_name: "Jr. Clerk", bps: 11, sanctioned: 2, working: 2 },
      { id: "vac-5", school_id: "sch-3", post_name: "EST (Math)", bps: 14, sanctioned: 4, working: 2 },
      { id: "vac-6", school_id: "sch-4", post_name: "Naib Qasid", bps: 1, sanctioned: 3, working: 2 }
    ],
    accounts: [
      { id: "acc-1", school_id: "sch-1", type: "NSB", title: "NSB GHS Muzaffargarh", iban: "PK12NBPA0001002233445566", bank: "National Bank of Pakistan (NBP)", branch_name: "Main Branch", branch_code: "0341", branch_city: "Muzaffargarh", opening_date: "2026-07-01", opening: 450000, fy: "2026-27" },
      { id: "acc-2", school_id: "sch-1", type: "FTF", title: "FTF GHS Muzaffargarh", iban: "PK12NBPA0001002233445599", bank: "National Bank of Pakistan (NBP)", branch_name: "Main Branch", branch_code: "0341", branch_city: "Muzaffargarh", opening_date: "2026-07-01", opening: 125000, fy: "2026-27" },
      { id: "acc-3", school_id: "sch-2", type: "NSB", title: "NSB GGHSS Mir Hazar Khan", iban: "PK44NBPA0002003344556677", bank: "National Bank of Pakistan (NBP)", branch_name: "Mir Hazar Branch", branch_code: "0812", branch_city: "Jatoi", opening_date: "2026-07-01", opening: 620000, fy: "2026-27" },
      { id: "acc-4", school_id: "sch-2", type: "FTF", title: "FTF GGHSS Mir Hazar Khan", iban: "PK44NBPA0002003344556688", bank: "National Bank of Pakistan (NBP)", branch_name: "Mir Hazar Branch", branch_code: "0812", branch_city: "Jatoi", opening_date: "2026-07-01", opening: 98000, fy: "2026-27" }
    ],
    transactions: [
      { id: "txn-1", account_id: "acc-1", school_id: "sch-1", date: "2026-09-10", type: "Credit", amount: 350000, category: "", sub_category: "", cheque_no: "", credit_type: "NSB Q1", remarks: "Q1 NSB Grant Release" },
      { id: "txn-2", account_id: "acc-1", school_id: "sch-1", date: "2026-10-05", type: "Debit", amount: 85000, category: "Furniture & Fixtures", sub_category: "Student Desks", cheque_no: "CHQ-88412", remarks: "25 Dual Desks purchased" },
      { id: "txn-3", account_id: "acc-3", school_id: "sch-2", date: "2026-09-15", type: "Credit", amount: 400000, category: "", sub_category: "", cheque_no: "", credit_type: "NSB Q1", remarks: "NSB Installment 1" },
      { id: "txn-4", account_id: "acc-3", school_id: "sch-2", date: "2026-11-12", type: "Debit", amount: 112000, category: "Infrastructure & Maintenance", sub_category: "Toilets Repair", cheque_no: "CHQ-44109", remarks: "Washroom tiling & plumbing" }
    ],
    notices: [
      {
        id: "not-1", title: "Urgent: Update Staff & STI Data by 15th December 2026",
        message: "All 124 Secondary School Heads are directed to verify and update their complete Teaching, Non-Teaching, and STI contract records along with IBANs and DDO codes on the portal.",
        priority: "Urgent", issued_by: "Mr. Khalid Khosa, DEO (SE) Muzaffargarh", created_at: "2026-12-08 10:30 AM"
      },
      {
        id: "not-2", title: "NSB / FTF Monthly Statement Submission",
        message: "Please ensure all NSB and FTF cheque withdrawals include proper Category, Sub-Category, and Cheque Number before downloading your monthly statement.",
        priority: "Circular", issued_by: "Mr. Khalid Khosa, DEO (SE) Muzaffargarh", created_at: "2026-12-05 02:15 PM"
      }
    ],
    customModules: [
      {
        id: "cm-1",
        title: "Winter Furniture & Classroom Repair Demand 2026",
        description: "Submit urgent classroom repair and dual-desk requirement for winter allocation.",
        due_date: "2026-12-15",
        created_at: "2026-12-07 09:00 AM",
        columns: [
          { key: "desks_needed", label: "Dual Desks Needed", type: "number" },
          { key: "roof_repair", label: "Roof Repair Required?", type: "yesno" },
          { key: "estimated_cost", label: "Estimated Cost (PKR)", type: "number" },
          { key: "remarks", label: "Head Remarks", type: "text" }
        ]
      }
    ],
    students: [],
    studentRegistry: [],
    diaryEntries: [],
    stiLeaves: [],
    notificationsLibrary: [],
    pstCertificates: [],
    staffTransferHistory: [],
    stiDocumentVault: [],
    letters: [],
    customSubmissions: [
      {
        id: "sub-1", module_id: "cm-1", school_id: "sch-1", submitted_at: "2026-12-08 11:42 AM",
        data: { desks_needed: 30, roof_repair: "Yes", estimated_cost: 145000, remarks: "2 rooms leaking" }
      },
      {
        id: "sub-2", module_id: "cm-1", school_id: "sch-2", submitted_at: "2026-12-09 09:18 AM",
        data: { desks_needed: 15, roof_repair: "No", estimated_cost: 60000, remarks: "Furniture only" }
      }
    ],
    customLookups: {
      school_posts: [...DEFAULT_SCHOOL_POSTS],
      designations: [...DEFAULT_DESIGNATIONS],
      academic_quals: [...DEFAULT_ACADEMIC_QUALS],
      subjects: [...DEFAULT_SUBJECTS],
      prof_quals: [...DEFAULT_PROF_QUALS],
      credit_types: [...DEFAULT_CREDIT_TYPES],
      debit_custom_cats: []
    },
    fieldConfig: {
      staff: { labels: {}, hidden: {}, custom: [] },
      registry: { labels: {}, hidden: {}, custom: [] }
    },
    settings: {
      supabaseUrl: "https://gwmgohqjhllxleepvkmd.supabase.co",
      supabaseAnonKey: "sb_publishable_rsmnxD2mKoLRG4LgQt_sQg_2HOZL-VE",
      financialYear: "2026-27",
      driveWebhookUrl: "https://script.google.com/macros/s/AKfycbyZXAb2oNPVNL_r6-JSbfk-foWgUUdxW-4-qAKRgdbxUnhfRuKj5W3AYe6vhk04OOuK/exec"
    }
  };
}

let state = loadState();
let session = null; // { role: 'deo' | 'school', school_id: string | null, label: string }
let currentNav = 'dashboard';
let charts = {};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.schools && parsed.customLookups) {
        if (!parsed.settings) parsed.settings = {};
        if (!parsed.customLookups.credit_types) parsed.customLookups.credit_types = [...DEFAULT_CREDIT_TYPES];
        if (!parsed.customLookups.debit_custom_cats) parsed.customLookups.debit_custom_cats = [];
        if (!Array.isArray(parsed.students)) parsed.students = [];
        if (!Array.isArray(parsed.studentRegistry)) parsed.studentRegistry = [];
        if (!Array.isArray(parsed.diaryEntries)) parsed.diaryEntries = [];
        if (!Array.isArray(parsed.stiLeaves)) parsed.stiLeaves = [];
        if (!Array.isArray(parsed.notificationsLibrary)) parsed.notificationsLibrary = [];
        if (!Array.isArray(parsed.pstCertificates)) parsed.pstCertificates = [];
        if (!parsed.fieldConfig || typeof parsed.fieldConfig !== 'object') {
          parsed.fieldConfig = { staff: { labels: {}, hidden: {}, custom: [] }, registry: { labels: {}, hidden: {}, custom: [] } };
        }
        if (!parsed.fieldConfig.staff) parsed.fieldConfig.staff = { labels: {}, hidden: {}, custom: [] };
        if (!parsed.fieldConfig.registry) parsed.fieldConfig.registry = { labels: {}, hidden: {}, custom: [] };
        if (!parsed.settings.driveWebhookUrl || !parsed.settings.driveWebhookUrl.endsWith('/exec')) {
          parsed.settings.driveWebhookUrl = "https://script.google.com/macros/s/AKfycbyZXAb2oNPVNL_r6-JSbfk-foWgUUdxW-4-qAKRgdbxUnhfRuKj5W3AYe6vhk04OOuK/exec";
        }
        return parsed;
      }
    }
  } catch (e) {}
  return getInitialState();
}

const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes inactivity timeout
let lastActivityAt = Date.now();

function touchSessionActivity() {
  lastActivityAt = Date.now();
  if (session) saveSession();
}

function loadSavedSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved || !saved.session) return null;
    const last = Number(saved.lastActivityAt || 0);
    if (last && (Date.now() - last) > SESSION_TIMEOUT_MS) {
      clearSession();
      return { expired: true };
    }
    return saved;
  } catch (e) {
    return null;
  }
}

function saveSession() {
  if (!session) return;
  const payload = JSON.stringify({ session, isLiveMode, currentNav, lastActivityAt: lastActivityAt || Date.now() });
  try { sessionStorage.setItem(SESSION_KEY, payload); } catch (e) {}
  try { localStorage.setItem(SESSION_KEY, payload); } catch (e) {
    // If localStorage is full from large cached state, free STORAGE_KEY so session always persists
    try { localStorage.removeItem(STORAGE_KEY); localStorage.setItem(SESSION_KEY, payload); } catch (e2) {}
  }
}

function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
}


// ============================================================================
// INDEXEDDB FULL CACHE (PREVENTS VANISHING DATA ON REFRESH — v2.5.1)
// ============================================================================
const IDB_NAME = 'dea_mzg_portal_cache_v1';
const IDB_STORE = 'kv';
function openPortalIDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return resolve(null);
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  });
}
async function idbSaveFullState(stObj) {
  try {
    const db = await openPortalIDB();
    if (!db) return;
    await new Promise(resolve => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(stObj, 'full_state');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch (e) {}
}
async function idbLoadFullState() {
  try {
    const db = await openPortalIDB();
    if (!db) return null;
    return await new Promise(resolve => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get('full_state');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (e) { return null; }
}
function setCloudSyncBanner(visible, text = 'Syncing live data from Cloud...') {
  const el = document.getElementById('cloud-loading-banner');
  const txt = document.getElementById('cloud-loading-text');
  if (txt && text) txt.textContent = text;
  if (el) el.classList.toggle('hidden', !visible);
}

function saveState() {
  idbSaveFullState(state);
  try {
    if (isLiveMode) {
      const lite = {
        ...state,
        staff: state.staff.length > 200 ? state.staff.slice(0, 50) : state.staff,
        students: state.students.length > 200 ? state.students.slice(0, 50) : state.students,
        studentRegistry: (state.studentRegistry || []).length > 200 ? state.studentRegistry.slice(0, 50) : (state.studentRegistry || [])
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lite));
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch (e) {
    // Quota exceeded on large district datasets — never let it break session persistence
    try {
      localStorage.removeItem(STORAGE_KEY);
      if (session) saveSession();
    } catch (e2) {}
  }
}

// ============================================================================
// LIVE SUPABASE INTEGRATION
// ============================================================================
let sbClient = null;
let isLiveMode = false;

function initSupabase() {
  try {
    const url = state.settings.supabaseUrl || "https://gwmgohqjhllxleepvkmd.supabase.co";
    const key = state.settings.supabaseAnonKey || "sb_publishable_rsmnxD2mKoLRG4LgQt_sQg_2HOZL-VE";
    if (window.supabase && url && key) {
      sbClient = window.supabase.createClient(url, key);
      return true;
    }
  } catch (e) {
    console.warn('Supabase init error:', e);
  }
  return false;
}

async function testSupabaseConnection() {
  if (!initSupabase()) return { ok: false, msg: 'Supabase SDK not loaded' };
  try {
    const [s, st, v, a, t] = await Promise.all([
      sbClient.from('schools').select('id', { count: 'exact', head: true }),
      sbClient.from('staff').select('id', { count: 'exact', head: true }),
      sbClient.from('vacancy_positions').select('id', { count: 'exact', head: true }),
      sbClient.from('school_accounts').select('id', { count: 'exact', head: true }),
      sbClient.from('account_transactions').select('id', { count: 'exact', head: true })
    ]);
    const err = s.error || st.error || v.error || a.error || t.error;
    if (err) return { ok: false, msg: err.message };
    return {
      ok: true,
      msg: `Connected! Schools: ${s.count ?? 0} | Staff: ${st.count ?? 0} | Vacancies: ${v.count ?? 0} | Accounts: ${a.count ?? 0} | Txns: ${t.count ?? 0}`
    };
  } catch (e) {
    return { ok: false, msg: e.message || 'Network error' };
  }
}

function isValidUUID(val) {
  return typeof val === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

function makeUUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

async function fetchAllRows(table, schoolFilter = null, orderCol = null, hasEmisCol = true) {
  const pageSize = 1000;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function runQuery(useOrder, useOrEmis) {
    let all = [];
    let from = 0;
    while (true) {
      let pageData = null;
      let pageErr = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          let q = sbClient.from(table).select('*');
          if (schoolFilter) {
            const sid = typeof schoolFilter === 'object' ? schoolFilter.school_id : schoolFilter;
            const emis = typeof schoolFilter === 'object' ? schoolFilter.emis_code : null;
            if (useOrEmis && hasEmisCol && sid && emis) {
              q = q.or(`school_id.eq.${sid},emis_code.eq.${emis}`);
            } else if (sid) {
              q = q.eq('school_id', sid);
            } else if (emis && hasEmisCol) {
              q = q.eq('emis_code', emis);
            }
          }
          if (useOrder) q = q.order(orderCol || 'id', { ascending: true });
          q = q.range(from, from + pageSize - 1);
          const { data, error } = await q;
          if (!error) { pageData = data; pageErr = null; break; }
          pageErr = error;
          // Do not retry schema/missing-table errors
          if (/does not exist|schema cache|42P01|42703/i.test(String(error.message || ''))) break;
        } catch (ex) {
          pageErr = ex;
        }
        if (attempt < 3) await sleep(attempt * 350);
      }
      if (pageErr) return { data: null, error: pageErr };
      if (!pageData || pageData.length === 0) break;
      all = all.concat(pageData);
      if (pageData.length < pageSize) break;
      from += pageSize;
    }
    return { data: all, error: null };
  }

  let res = await runQuery(true, true);
  if (res.error && schoolFilter) {
    res = await runQuery(true, false);
  }
  if (res.error) {
    res = await runQuery(false, false);
  }
  return res;
}

async function syncFromSupabase() {
  if (!sbClient) return false;
  setCloudSyncBanner(true, 'Syncing live data from Supabase Cloud...');
  try {
    let schRes = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        schRes = await sbClient.from('schools').select('*').order('emis_code');
        if (schRes && !schRes.error && Array.isArray(schRes.data) && schRes.data.length > 0) break;
      } catch (ex) { schRes = { error: ex }; }
      if (attempt < 3) await new Promise(r => setTimeout(r, attempt * 450));
    }
    if (!schRes || schRes.error) throw (schRes?.error || new Error('Schools sync failed'));

    if (!schRes.data || schRes.data.length === 0) {
      toast('Supabase returned 0 schools — Row Level Security (RLS) is blocking reads. Run Section 13 SQL in Supabase SQL Editor to restore all data.', 'error');
      return false;
    }

    if (schRes.data && schRes.data.length > 0) {
      state.schools = schRes.data.map(s => ({
        id: s.id, emis_code: String(s.emis_code || '').trim(), school_name: s.school_name, school_gender: s.school_gender,
        school_post_scale: s.school_post_scale, school_post: s.school_post, email_id: s.email_id || '',
        head_name: s.head_name, head_phone_whatsapp: s.head_phone_whatsapp || '', ddo_code: s.ddo_code || '', ddo_code_2: s.ddo_code_2 || '',
        na_no: s.na_no || '', pp_no: s.pp_no || '', land_mutated: !!s.land_mutated,
        total_kanal: Number(s.total_area_kanal || 0), total_marla: Number(s.total_area_marla || 0),
        covered_area: Number(s.covered_area_marlas || 0), total_rooms: Number(s.total_rooms || 0),
        teaching_classrooms: Number(s.teaching_classrooms || 0), functional_classrooms: Number(s.functional_classrooms || 0),
        non_functional_classrooms: Number(s.non_functional_classrooms || 0), classroom_remarks: s.classroom_remarks || '',
        total_toilets: Number(s.total_toilets || 0), functional_toilets: Number(s.functional_toilets || 0),
        non_functional_toilets: Number(s.non_functional_toilets || 0), toilet_remarks: s.toilet_remarks || '',
        drinking_water: !!s.drinking_water_available, boundary_wall: !!s.boundary_wall_available,
        portal_password: s.portal_password || '',
        portal_password_updated_at: s.portal_password_updated_at || '',
        last_login_at: s.last_login_at || '',
        last_login_device: s.last_login_device || '',
        login_count: Number(s.login_count || 0),
        mepco_ref_no: s.mepco_ref_no || '',
        mepco_bill_amount: Number(s.mepco_bill_amount || 0),
        mepco_due_date: s.mepco_due_date || '',
        mepco_bill_month: s.mepco_bill_month || '',
        mepco_updated_at: s.mepco_updated_at || ''
      }));
    }

    const schoolIdSet = new Set(state.schools.map(s => s.id));
    const emisToSchoolId = new Map(state.schools.map(s => [String(s.emis_code || '').trim(), s.id]));
    const resolveSchoolId = (sid, emis) => {
      if (sid && schoolIdSet.has(sid)) return sid;
      const e = String(emis || '').trim();
      if (e && emisToSchoolId.has(e)) return emisToSchoolId.get(e);
      return sid || '';
    };

    let schFilter = null;
    if (session && (session.role === 'school' || session.role === 'staff')) {
      let matchedSch = null;
      if (session.emis_code) matchedSch = state.schools.find(s => s.emis_code === String(session.emis_code).trim());
      if (!matchedSch && session.school_id) matchedSch = state.schools.find(s => s.id === session.school_id);
      if (matchedSch) {
        session.school_id = matchedSch.id;
        session.emis_code = matchedSch.emis_code;
        schFilter = { school_id: matchedSch.id, emis_code: matchedSch.emis_code };
      } else if (session.school_id) {
        schFilter = { school_id: session.school_id, emis_code: session.emis_code || '' };
      }
    }

    // Wave 1: Core operational tables (prevents weak-signal socket exhaustion)
    const [stfRes, vacRes, accRes, txnRes, regRes, stuRes] = await Promise.all([
      fetchAllRows('staff', schFilter, 'id', true),
      fetchAllRows('vacancy_positions', schFilter, 'id', true),
      fetchAllRows('school_accounts', schFilter, 'id', true),
      fetchAllRows('account_transactions', schFilter, 'id', false),
      fetchAllRows('student_registry', schFilter, 'id', true),
      fetchAllRows('student_results', schFilter, 'id', true)
    ]);

    // Wave 2: Secondary modules & configuration
    const [notRes, cmRes, subRes, lkpRes, dryRes, stiRes, nlibRes, fcfgRes, pstRes, trfRes, vltRes] = await Promise.all([
      sbClient.from('notices').select('*').order('created_at', { ascending: false }),
      sbClient.from('custom_modules').select('*').order('created_at', { ascending: false }),
      fetchAllRows('custom_module_submissions', schFilter, 'id', false),
      sbClient.from('custom_lookup_values').select('*'),
      fetchAllRows('dispatch_register', schFilter, 'id', true),
      fetchAllRows('sti_leaves', schFilter, 'id', true),
      sbClient.from('notifications_library').select('*').order('created_at', { ascending: false }),
      sbClient.from('portal_field_config').select('*'),
      fetchAllRows('pst_training_certificates', schFilter, 'id', true),
      sbClient.from('staff_transfer_history').select('*').order('recorded_at', { ascending: false }),
      fetchAllRows('sti_document_vault', schFilter, 'id', true)
    ]);

    const isOptionalMissingTable = err => err && /does not exist|schema cache|42P01/i.test(String(err.message || ''));
    const tblErrors = [
      ['Staff', stfRes.error],
      ['Vacancy Position', vacRes.error],
      ['Accounts', accRes.error],
      ['Transactions', txnRes.error],
      ['Students', stuRes.error && !isOptionalMissingTable(stuRes.error) ? stuRes.error : null],
      ['Submissions', subRes.error]
    ].filter(([, err]) => !!err);
    if (tblErrors.length > 0) {
      toast('Supabase load warning: ' + tblErrors.map(([n, e]) => `${n}: ${e.message}`).join(' | '), 'error');
    }

    if (!stfRes.error && Array.isArray(stfRes.data)) {
      state.staff = stfRes.data.map(r => ({
        id: r.id, personal_no: r.personal_no || '',
        school_id: resolveSchoolId(r.school_id, r.emis_code),
        emis_code: String(r.emis_code || '').trim(),
        markaz: r.markaz || '',
        district: r.district || 'Muzaffargarh', tehsil: r.tehsil || 'Muzaffargarh', group: r.staff_group || 'Teaching',
        name: r.full_name || '', parentage: r.parentage || '', gender: r.gender || 'Male', designation: r.designation || '',
        posted_as: r.posted_as || '', bps: r.bps || 14, academic_qual: r.academic_qualification || '', subject: r.subject || '',
        prof_qual: r.professional_qualification || 'None', dob: r.date_of_birth || '',
        govt_entry_date: r.date_of_entry_govt_service || '', first_sed_as: r.first_joining_sed_as || '',
        employment_type: r.employment_type || 'Regular', contract_start: r.contract_start_date || '', contract_end: r.contract_end_date || '',
        regular_date: r.date_of_regular || '', present_school_date: r.date_of_joining_present_school || '',
        channel: r.appointment_channel || 'Selectee', promo_date: r.promotion_actualization_date || '',
        promo_school: r.promoted_school_name || '', current_post_date: r.current_post_joining_date || '',
        cell_no: r.cell_no || '', whatsapp_no: r.whatsapp_no || '', cnic: r.cnic_no || '', email: r.email_address || '',
        gp_fund_no: r.gp_fund_no || '', bank_name: r.salary_account_branch || PAKISTAN_BANKS[0],
        iban: r.iban || '', ddo_code: r.ddo_code || '', address: r.present_home_address || '',
        mode_of_appointment: r.mode_of_appointment || 'Open',
        portal_password: r.portal_password || '',
        portal_password_updated_at: r.portal_password_updated_at || '',
        inter_district_transfer: r.inter_district_transfer || (r.custom_fields && r.custom_fields.__inter_district_transfer) || 'No',
        transfer_from_district: r.transfer_from_district || (r.custom_fields && r.custom_fields.__transfer_from_district) || '',
        district_joining_date: r.district_joining_date || (r.custom_fields && r.custom_fields.__district_joining_date) || '',
        assigned_classes: Array.isArray(r.assigned_classes) ? r.assigned_classes : [],
        date_of_retirement: r.date_of_retirement || '',
        basic_pay: Number(r.basic_pay || (r.custom_fields && r.custom_fields.__basic_pay) || 0),
        gross_pay: Number(r.gross_pay || (r.custom_fields && r.custom_fields.__gross_pay) || 0),
        conveyance_allowance: Number(r.conveyance_allowance || (r.custom_fields && r.custom_fields.__conveyance_allowance) || 0),
        passport_no: r.passport_no || (r.custom_fields && r.custom_fields.__passport_no) || '',
        passport_issue_date: r.passport_issue_date || (r.custom_fields && r.custom_fields.__passport_issue_date) || '',
        passport_expiry_date: r.passport_expiry_date || (r.custom_fields && r.custom_fields.__passport_expiry_date) || '',
        religion: r.religion || (r.custom_fields && r.custom_fields.__religion) || 'Islam (Muslim)',
        sect: r.sect || (r.custom_fields && r.custom_fields.__sect) || '',
        domicile_district: r.domicile_district || (r.custom_fields && r.custom_fields.__domicile_district) || 'Muzaffargarh',
        service_status: r.service_status || (r.custom_fields && r.custom_fields.__service_status) || 'Active',
        separation_date: r.separation_date || (r.custom_fields && r.custom_fields.__separation_date) || '',
        separation_remarks: r.separation_remarks || (r.custom_fields && r.custom_fields.__separation_remarks) || '',
        custom_fields: r.custom_fields || {}
      }));
    }

    if (vacRes.data) {
      state.vacancies = vacRes.data.map(v => ({
        id: v.id, school_id: resolveSchoolId(v.school_id, v.emis_code), emis_code: String(v.emis_code || '').trim(),
        post_name: v.sanctioned_post_name, bps: v.bps || 14, sanctioned: v.sanctioned_count, working: v.working_count,
        staff_category: v.staff_category || ''
      }));
    }

    if (accRes.data) {
      state.accounts = accRes.data.map(a => ({
        id: a.id, school_id: resolveSchoolId(a.school_id, a.emis_code), emis_code: String(a.emis_code || '').trim(),
        type: a.account_type, title: a.account_title,
        iban: a.account_iban, bank: a.bank_name, branch_name: a.branch_name || '', branch_code: a.branch_code || '',
        branch_city: a.branch_city || '', opening_date: a.opening_date || '', opening: Number(a.opening_balance || 0), fy: a.financial_year
      }));
    }

    if (txnRes.data) {
      state.transactions = txnRes.data.map(t => ({
        id: t.id, account_id: t.account_id, school_id: resolveSchoolId(t.school_id, ''), date: t.txn_date,
        type: t.txn_type, credit_type: t.credit_type || '', amount: Number(t.amount), category: t.debit_category || '',
        sub_category: t.debit_sub_category || '', cheque_no: t.cheque_no || '', remarks: t.remarks || ''
      }));
    }

    if (notRes.data) {
      state.notices = notRes.data.map(n => ({
        id: n.id, title: n.title, message: n.message, priority: n.priority,
        issued_by: n.issued_by, expires_at: n.expires_at || '', created_at: new Date(n.created_at).toLocaleString()
      }));
    }

    if (cmRes.error) {
      toast('Custom Modules load error: ' + cmRes.error.message, 'error');
    } else if (cmRes.data) {
      state.customModules = cmRes.data.map(m => ({
        id: m.id, title: m.module_title, description: m.description || '',
        due_date: m.due_date ? m.due_date.split('T')[0] : '',
        created_at: new Date(m.created_at).toLocaleString(),
        link_head: m.link_head !== false,
        target_schools: Array.isArray(m.target_schools) ? m.target_schools : [],
        allow_nil: !!m.allow_nil,
        nil_question: m.nil_question || '',
        submission_mode: m.submission_mode || 'single_editable',
        profile_cols: Array.isArray(m.profile_cols) ? m.profile_cols : [],
        row_mode: m.row_mode || 'single',
        fixed_row_labels: Array.isArray(m.fixed_row_labels) ? m.fixed_row_labels : [],
        columns: m.columns_schema || []
      }));
    }

    if (subRes.data) {
      state.customSubmissions = subRes.data.map(s => ({
        id: s.id, module_id: s.module_id, school_id: resolveSchoolId(s.school_id, ''),
        submitted_at: new Date(s.submitted_at).toLocaleString(),
        data: s.submission_data || {}
      }));
    }

    if (stuRes && !stuRes.error && Array.isArray(stuRes.data)) {
      state.students = stuRes.data.map(s => {
        const legacyMarks = {
          physics: s.marks_physics ?? null,
          english: s.marks_english ?? null,
          chemistry: s.marks_chemistry ?? null,
          urdu: s.marks_urdu ?? null,
          elective: s.marks_elective ?? null,
          maths: s.marks_maths ?? null,
          quran: s.marks_quran ?? null,
          pak_studies: s.marks_pak_studies ?? null
        };
        const mergedMarks = Object.assign({}, legacyMarks, (s.subject_marks && typeof s.subject_marks === 'object') ? s.subject_marks : {});
        return {
          id: s.id,
          school_id: resolveSchoolId(s.school_id, s.emis_code),
          emis_code: String(s.emis_code || '').trim(),
          student_name: s.student_name || '', father_name: s.father_name || '',
          roll_no: String(s.roll_no || ''), b_form: s.b_form || '',
          class_name: s.class_name || '10th', exam_phase: s.exam_phase || 'Phase I', section_name: s.section_name || '',
          study_group: s.study_group || s.elective_subject || 'Biology',
          elective_subject: s.elective_subject || s.study_group || 'Biology',
          humanities_sub1: s.humanities_sub1 || '',
          humanities_sub2: s.humanities_sub2 || '',
          marks: mergedMarks
        };
      });
    }

    if (dryRes && dryRes.data) {
      state.diaryEntries = dryRes.data.map(d => ({
        id: d.id, school_id: resolveSchoolId(d.school_id, d.emis_code), emis_code: String(d.emis_code || '').trim(),
        date: d.diary_date || '', diary_no: d.diary_no || '',
        name_designation: d.name_designation || '', place: d.place || '',
        subject: d.subject || ''
      }));
    }

    if (stiRes && stiRes.data) {
      state.stiLeaves = stiRes.data.map(l => ({
        id: l.id,
        school_id: resolveSchoolId(l.school_id, l.emis_code),
        emis_code: String(l.emis_code || '').trim(),
        staff_id: l.staff_id || '',
        staff_name: l.staff_name || '',
        cnic_no: l.cnic_no || '',
        leave_type: l.leave_type || 'C-Leave',
        from_date: l.from_date || '',
        to_date: l.to_date || '',
        days: Number(l.days || 1),
        reason: l.reason || '',
        status: l.status || 'Pending',
        head_remarks: l.head_remarks || '',
        applied_by: l.applied_by || 'STI',
        created_at: l.created_at || new Date().toISOString()
      }));
    }

    if (nlibRes && nlibRes.data) {
      state.notificationsLibrary = nlibRes.data.map(n => ({
        id: n.id,
        title: n.title || '',
        letter_no: n.letter_no || '',
        category: n.category || 'General',
        issue_date: n.issue_date || '',
        description: n.description || '',
        file_url: n.file_url || '',
        file_name: n.file_name || '',
        file_type: n.file_type || 'pdf',
        is_pinned: !!n.is_pinned,
        expires_at: n.expires_at || '',
        issued_by: n.issued_by || 'DEO (SE) Muzaffargarh',
        seen_by: Array.isArray(n.seen_by) ? n.seen_by : [],
        target_audience: Array.isArray(n.target_audience) && n.target_audience.length ? n.target_audience : ['Head', 'Teaching', 'Non-Teaching', 'STI'],
        created_at: n.created_at || new Date().toISOString()
      }));
    }

    if (regRes && !regRes.error && Array.isArray(regRes.data)) {
      state.studentRegistry = regRes.data.map(r => ({
        id: r.id,
        school_id: resolveSchoolId(r.school_id, r.emis_code),
        emis_code: String(r.emis_code || '').trim(),
        enrl_no: String(r.enrl_no || '').trim(),
        student_name: r.student_name || '',
        gender: r.gender || 'Male',
        dob: r.dob || '',
        sis_age: r.sis_age || '',
        adm_date: r.adm_date || '',
        guardian_relation: r.guardian_relation || 'F',
        father_name: r.father_name || '',
        form_b: r.form_b || '',
        class_name: r.class_name || '',
        section_name: r.section_name || '',
        study_group: r.study_group || '',
        sis_raw_class: r.sis_raw_class || '',
        sis_dup_bform: !!r.sis_dup_bform,
        parent_phone: r.parent_phone || '',
        parent_whatsapp: r.parent_whatsapp || '',
        father_cnic: r.father_cnic || '',
        address: r.address || '',
        student_status: r.student_status || 'Active',
        remarks: r.remarks || '',
        custom_fields: (r.custom_fields && typeof r.custom_fields === 'object') ? r.custom_fields : {}
      }));
    }

    if (lkpRes && lkpRes.data) {
      lkpRes.data.forEach(item => {
        if (item.category === 'credit_type' && !state.customLookups.credit_types.includes(item.value)) {
          state.customLookups.credit_types.push(item.value);
        }
        if (item.category === 'debit_category' && !state.customLookups.debit_custom_cats.includes(item.value)) {
          state.customLookups.debit_custom_cats.push(item.value);
        }
      });
    }
    if (pstRes && !pstRes.error && Array.isArray(pstRes.data)) {
      state.pstCertificates = pstRes.data.map(c => ({
        id: c.id,
        school_id: resolveSchoolId(c.school_id, c.emis_code),
        emis_code: String(c.emis_code || '').trim(),
        staff_id: c.staff_id || '',
        staff_name: c.staff_name || '',
        cnic_no: c.cnic_no || '',
        designation: c.designation || '',
        bps: Number(c.bps || 14),
        cert_holder_name: c.cert_holder_name || '',
        qr_url: c.qr_url || '',
        qr_token_hash: c.qr_token_hash || '',
        file_url: c.file_url || '',
        file_name: c.file_name || '',
        verified_status: c.verified_status || 'Verified',
        uploaded_by_role: c.uploaded_by_role || 'staff',
        uploaded_at: c.uploaded_at || c.created_at || new Date().toISOString()
      }));
    }
    if (trfRes && !trfRes.error && Array.isArray(trfRes.data)) {
      state.staffTransferHistory = trfRes.data;
    }
    if (vltRes && !vltRes.error && Array.isArray(vltRes.data)) {
      state.stiDocumentVault = vltRes.data.map(d => ({
        ...d,
        school_id: resolveSchoolId(d.school_id, d.emis_code),
        emis_code: String(d.emis_code || '').trim()
      }));
    }
    if (fcfgRes && Array.isArray(fcfgRes.data)) {
      if (!state.fieldConfig) state.fieldConfig = { staff: { labels: {}, hidden: {}, custom: [] }, registry: { labels: {}, hidden: {}, custom: [] } };
      fcfgRes.data.forEach(row => {
        if (row.module_key && row.config && typeof row.config === 'object') {
          state.fieldConfig[row.module_key] = {
            labels: row.config.labels || {},
            hidden: row.config.hidden || {},
            custom: Array.isArray(row.config.custom) ? row.config.custom : []
          };
        }
      });
    }
    saveState();
    updateCloudSyncPill();
    if (session) refreshRoleSidebarVisibility();
    else {
      updateDataCollectionBadge();
      updateNotificationsBadge();
    }
    return true;
  } catch (e) {
    console.warn('Supabase sync failed:', e);
    toast('Supabase sync notice: ' + (e.message || 'Check schema & RLS'), 'info');
    return false;
  } finally {
    setCloudSyncBanner(false);
  }
}


async function syncHeadToStaffDirectory(schoolId, hName, hPhone, hPost) {
  const headPosts = ['Principal', 'Sr. HM', 'HM', 'Head Teacher', 'Headmaster', 'Headmistress', 'Sr. Headmaster', 'Sr. Headmistress', 'OPS Head'];
  const staffHead = state.staff.find(st =>
    st.school_id === schoolId &&
    (headPosts.includes(st.designation) || headPosts.includes(st.posted_as))
  );
  if (staffHead) {
    staffHead.name = hName;
    if (hPhone) {
      staffHead.cell_no = hPhone;
      staffHead.whatsapp_no = hPhone;
    }
    if (hPost) staffHead.posted_as = hPost;
    await sbWrite('staff', {
      id: staffHead.id,
      full_name: staffHead.name,
      cell_no: staffHead.cell_no,
      whatsapp_no: staffHead.whatsapp_no,
      posted_as: staffHead.posted_as
    });
  }
}

// ============================================================================
// WEAK-SIGNAL SAVE INDICATOR & OFFLINE PENDING SYNC QUEUE
// ============================================================================
function getSyncQueue() {
  try {
    const raw = localStorage.getItem(SYNC_QUEUE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function saveSyncQueue(q) {
  try { localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(q || [])); } catch (e) {}
}

function updateCloudSyncPill(forceState = null) {
  const pill = document.getElementById('cloud-sync-pill');
  const dot = document.getElementById('cloud-sync-dot');
  const txt = document.getElementById('cloud-sync-label') || document.getElementById('cloud-sync-text');
  if (!pill || !dot || !txt) return;
  const qLen = getSyncQueue().length;
  if (forceState === 'saving') {
    pill.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100 transition cursor-pointer';
    dot.className = 'w-2 h-2 rounded-full bg-amber-500 animate-pulse';
    txt.textContent = 'Saving to Cloud...';
    return;
  }
  if (!navigator.onLine || qLen > 0) {
    pill.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 border border-rose-300 text-rose-800 hover:bg-rose-100 transition cursor-pointer';
    dot.className = 'w-2 h-2 rounded-full bg-rose-500 animate-pulse';
    txt.textContent = qLen > 0 ? `Offline — ${qLen} Pending Sync` : 'Offline Mode';
    return;
  }
  pill.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 transition cursor-pointer';
  dot.className = 'w-2 h-2 rounded-full bg-emerald-500';
  txt.textContent = 'Saved ✓';
}

function enqueuePendingSync(op) {
  const q = getSyncQueue();
  const key = op.op === 'delete' ? `del:${op.table}:${op.id}` : `up:${op.table}:${op.row?.id || Math.random()}`;
  const idx = q.findIndex(x => x._key === key);
  const entry = { ...op, _key: key, queued_at: new Date().toISOString() };
  if (idx >= 0) q[idx] = entry; else q.push(entry);
  saveSyncQueue(q);
  updateCloudSyncPill();
}

let _isFlushingSyncQueue = false;
async function flushSyncQueue(silent = false) {
  if (_isFlushingSyncQueue) return;
  const q = getSyncQueue();
  if (q.length === 0) { updateCloudSyncPill(); return; }
  if (!navigator.onLine) { updateCloudSyncPill(); return; }
  if (!sbClient) initSupabase();
  if (!isLiveMode || !sbClient) return;

  _isFlushingSyncQueue = true;
  updateCloudSyncPill('saving');
  const remaining = [];
  let syncedCount = 0;
  for (const item of q) {
    try {
      if (item.op === 'delete') {
        const { error } = await sbClient.from(item.table).delete().eq('id', item.id);
        if (error) remaining.push(item); else syncedCount++;
      } else if (item.op === 'update') {
        const { error } = await sbClient.from(item.table).update(item.patch).eq('id', item.id);
        if (error) remaining.push(item); else syncedCount++;
      } else {
        const opts = item.onConflict ? { onConflict: item.onConflict } : undefined;
        const { error } = await sbClient.from(item.table).upsert(item.row, opts);
        if (error) remaining.push(item); else syncedCount++;
      }
    } catch (e) {
      remaining.push(item);
    }
  }
  saveSyncQueue(remaining);
  _isFlushingSyncQueue = false;
  updateCloudSyncPill();
  if (syncedCount > 0 && !silent) {
    toast(`Synced ${syncedCount} pending record(s) to Cloud ✓`, 'success');
  }
}

async function sbWrite(table, row, onConflict = null) {
  if (!sbClient) initSupabase();
  if (!isLiveMode || !sbClient) return false;
  if (!navigator.onLine) {
    enqueuePendingSync({ op: 'upsert', table, row, onConflict });
    toast(`Weak/No signal — saved locally (${getSyncQueue().length} pending auto-sync).`, 'info');
    return true;
  }
  updateCloudSyncPill('saving');
  try {
    const opts = onConflict ? { onConflict } : undefined;
    const { error } = await sbClient.from(table).upsert(row, opts);
    if (error) {
      if (/fetch|network|timeout|abort/i.test(String(error.message || ''))) {
        enqueuePendingSync({ op: 'upsert', table, row, onConflict });
        toast(`Network unstable — queued locally (${getSyncQueue().length} pending sync).`, 'info');
        return true;
      }
      updateCloudSyncPill();
      toast(`Supabase (${table}): ${error.message}`, 'error');
      return false;
    }
    updateCloudSyncPill();
    if (getSyncQueue().length > 0) setTimeout(() => flushSyncQueue(true), 600);
    return true;
  } catch (e) {
    enqueuePendingSync({ op: 'upsert', table, row, onConflict });
    toast(`Saved locally — will auto-sync when signal returns (${getSyncQueue().length} pending).`, 'info');
    return true;
  }
}


async function sbUpdate(table, id, patch) {
  if (!sbClient) initSupabase();
  if (!isLiveMode || !sbClient) return false;
  if (!navigator.onLine) {
    enqueuePendingSync({ op: 'update', table, id, patch });
    toast(`Offline — update queued (${getSyncQueue().length} pending sync).`, 'info');
    return true;
  }
  updateCloudSyncPill('saving');
  try {
    const { error } = await sbClient.from(table).update(patch).eq('id', id);
    if (error) {
      if (/fetch|network|timeout|abort/i.test(String(error.message || ''))) {
        enqueuePendingSync({ op: 'update', table, id, patch });
        toast(`Network unstable — update queued (${getSyncQueue().length} pending sync).`, 'info');
        return true;
      }
      updateCloudSyncPill();
      toast(`Supabase (${table}): ${error.message}`, 'error');
      return false;
    }
    updateCloudSyncPill();
    return true;
  } catch (e) {
    enqueuePendingSync({ op: 'update', table, id, patch });
    return true;
  }
}

async function sbRemove(table, id) {
  if (!isLiveMode || !sbClient) return;
  if (!navigator.onLine) {
    enqueuePendingSync({ op: 'delete', table, id });
    toast(`Offline — delete queued (${getSyncQueue().length} pending sync).`, 'info');
    return;
  }
  updateCloudSyncPill('saving');
  try {
    const { error } = await sbClient.from(table).delete().eq('id', id);
    if (error) {
      if (/fetch|network|timeout|abort/i.test(String(error.message || ''))) {
        enqueuePendingSync({ op: 'delete', table, id });
      } else {
        toast(`Supabase delete error: ${error.message}`, 'error');
      }
    }
  } catch (e) {
    enqueuePendingSync({ op: 'delete', table, id });
  }
  updateCloudSyncPill();
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================
function toast(msg, type = 'success') {
  const c = document.getElementById('toast-container');
  const colors = {
    success: 'bg-emerald-800 text-white border-emerald-600',
    error: 'bg-rose-700 text-white border-rose-500',
    info: 'bg-slate-800 text-white border-slate-600'
  };
  const el = document.createElement('div');
  el.className = `px-4 py-2.5 rounded-xl shadow-lg border text-xs font-medium flex items-center gap-2 transition-all ${colors[type] || colors.info}`;
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function normalizeCnic(val) {
  const digits = String(val || '').replace(/\D/g, '');
  if (digits.length === 13) return `${digits.slice(0,5)}-${digits.slice(5,12)}-${digits.slice(12)}`;
  const raw = String(val || '').trim();
  if (/^\d{5}-\d{7}-\d$/.test(raw)) return raw;
  return '32303-0000000-0';
}
function normalizeIbanOrNull(val) {
  const clean = String(val || '').trim().toUpperCase().replace(/\s+/g, '');
  if (/^[A-Z]{2}[0-9A-Z]{22}$/.test(clean)) return clean;
  return null;
}
function normalizeGender(g) {
  const s = String(g || 'Male').trim().toLowerCase();
  return (s === 'female' || s === 'girls' || s === 'f') ? 'Female' : 'Male';
}


function formatWaNumberPk(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits || digits.length < 10) return '';
  if (digits.startsWith('0092')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = '92' + digits.slice(1);
  else if (digits.length === 10 && digits.startsWith('3')) digits = '92' + digits;
  return digits.length >= 11 ? digits : '';
}

function renderWaIconBtn(phone, message = '', title = 'Open WhatsApp Chat') {
  const num = formatWaNumberPk(phone);
  if (!num) return '';
  const url = `https://wa.me/${num}${message ? '?text=' + encodeURIComponent(message) : ''}`;
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" title="${escapeHtml(title)}" class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white align-middle ml-1 shadow-sm transition" aria-label="${escapeHtml(title)}"><svg viewBox="0 0 24 24" class="w-3 h-3 fill-current" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zm-8.46 18.3h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.86 9.86 0 0 1-1.52-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.45-4.44 9.87-9.87 9.87zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg></a>`;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"']/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m]));
}

function formatPKR(n) {
  return 'PKR ' + Number(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function formatDateDMY(dateStr) {
  if (!dateStr) return '';
  const s = String(dateStr).trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}-${iso[2]}-${iso[1]}`;
  const dmy = s.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmy) return s;
  const d = new Date(s);
  if (isNaN(d)) return s;
  return `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;
}

function parseDateToISO(val) {
  if (!val) return '';
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2,'0')}-${dmy[1].padStart(2,'0')}`;
  return s;
}

function calcRetirementDate(dobStr) {
  if (!dobStr) return '';
  const iso = parseDateToISO(dobStr);
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return '';
  d.setFullYear(d.getFullYear() + 60);
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

function calcTotalAge(dobStr) {
  if (!dobStr) return '';
  const dob = new Date(dobStr + 'T00:00:00');
  const now = new Date();
  if (isNaN(dob) || dob > now) return '';
  let years = now.getFullYear() - dob.getFullYear();
  let months = now.getMonth() - dob.getMonth();
  let days = now.getDate() - dob.getDate();
  if (days < 0) {
    months--;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  return `${years} years, ${months} months, ${days} days`;
}

function formatPhoneDash(val) {
  const digits = val.replace(/\D/g, '').slice(0, 11);
  if (digits.length > 4) return digits.slice(0, 4) + '-' + digits.slice(4);
  return digits;
}

function formatCNICDash(val) {
  const d = val.replace(/\D/g, '').slice(0, 13);
  if (d.length > 12) return `${d.slice(0,5)}-${d.slice(5,12)}-${d.slice(12)}`;
  if (d.length > 5) return `${d.slice(0,5)}-${d.slice(5)}`;
  return d;
}

function getCurrentStaffRecord() {
  if (!session || session.role !== 'staff') return null;
  return state.staff.find(s => s.id === session.staff_id) ||
    state.staff.find(s => normalizeCnic(s.cnic) === normalizeCnic(session.cnic)) || null;
}

function getVisibleSchools() {
  if (!session || session.role === 'deo') return state.schools;
  return state.schools.filter(s => s.id === session.school_id || (session.emis_code && String(s.emis_code).trim() === String(session.emis_code).trim()));
}

function matchesActiveSchool(item) {
  if (!session || session.role === 'deo') return true;
  if (item.school_id && session.school_id && item.school_id === session.school_id) return true;
  if (item.emis_code && session.emis_code && String(item.emis_code).trim() === String(session.emis_code).trim()) return true;
  return false;
}

function getVisibleStaff(includeRetired = false) {
  if (!Array.isArray(state.staff)) state.staff = [];
  const scoped = (!session || session.role === 'deo') ? state.staff : state.staff.filter(matchesActiveSchool);
  if (includeRetired) return scoped;
  return typeof isStaffInactiveOrRetired === 'function' ? scoped.filter(s => !isStaffInactiveOrRetired(s)) : scoped;
}

function getVisibleVacancies() {
  if (!Array.isArray(state.vacancies)) state.vacancies = [];
  if (!session || session.role === 'deo') return state.vacancies;
  return state.vacancies.filter(matchesActiveSchool);
}

function getVisibleAccounts() {
  if (!Array.isArray(state.accounts)) state.accounts = [];
  if (!session || session.role === 'deo') return state.accounts;
  return state.accounts.filter(matchesActiveSchool);
}

function staffCanAccessStudent(st, staffRec) {
  if (!staffRec) return false;
  const assigned = Array.isArray(staffRec.assigned_classes) ? staffRec.assigned_classes : [];
  if (assigned.length === 0) return false;
  const cls = String(st.class_name || '10th').trim();
  const sec = String(st.section_name || '').trim().toLowerCase();
  return assigned.some(a => {
    const aCls = String(a.class_name || a).trim();
    const aSec = String(a.section_name || '').trim().toLowerCase();
    if (aCls !== cls && aCls !== 'All') return false;
    if (!aSec || aSec === 'all') return true;
    return sec === aSec;
  });
}

function getVisibleStudents() {
  if (!Array.isArray(state.students)) state.students = [];
  if (!session || session.role === 'deo') return state.students;
  const schStudents = state.students.filter(matchesActiveSchool);
  if (session.role === 'staff') {
    const me = getCurrentStaffRecord();
    return schStudents.filter(st => staffCanAccessStudent(st, me));
  }
  return schStudents;
}

function getVisibleRegistryStudents() {
  if (!Array.isArray(state.studentRegistry)) state.studentRegistry = [];
  if (!session || session.role === 'deo') return state.studentRegistry;
  const schStudents = state.studentRegistry.filter(matchesActiveSchool);
  if (session.role === 'staff') {
    const me = getCurrentStaffRecord();
    return schStudents.filter(st => staffCanAccessStudent(st, me));
  }
  return schStudents;
}

function getVisibleStiLeaves() {
  if (!Array.isArray(state.stiLeaves)) state.stiLeaves = [];
  if (!session || session.role === 'deo') return state.stiLeaves;
  if (session.role === 'school') return state.stiLeaves.filter(matchesActiveSchool);
  if (session.role === 'staff') {
    const me = getCurrentStaffRecord();
    return state.stiLeaves.filter(l => l.staff_id === (me?.id || session.staff_id) || normalizeCnic(l.cnic_no) === normalizeCnic(session.cnic));
  }
  return [];
}

function getVisibleDiary() {
  if (!Array.isArray(state.diaryEntries)) state.diaryEntries = [];
  if (session.role === 'deo') return state.diaryEntries;
  return state.diaryEntries.filter(matchesActiveSchool);
}

function getSchoolById(id) {
  return state.schools.find(s => s.id === id);
}

function getAccountBalance(acc) {
  const txns = state.transactions.filter(t => t.account_id === acc.id);
  const credit = txns.filter(t => t.type === 'Credit').reduce((s, t) => s + Number(t.amount), 0);
  const debit = txns.filter(t => t.type === 'Debit').reduce((s, t) => s + Number(t.amount), 0);
  return {
    credit, debit,
    closing: Number(acc.opening || 0) + credit - debit
  };
}

// ============================================================================
// EXPORT HELPERS (EXCEL & PDF WITH LOGO.jpg & SR. NO.)
// ============================================================================
let cachedLogoDataUrl = null;
(function preloadLogo() {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        c.getContext('2d').drawImage(img, 0, 0);
        cachedLogoDataUrl = c.toDataURL('image/jpeg', 0.9);
      } catch (e) {}
    };
    img.src = './assets/LOGO.jpg';
  } catch (e) {}
})();

function exportToExcel(filename, rows) {
  if (!rows.length) return toast('No records to export', 'error');
  const withSr = rows.map((r, i) => ('Sr. No.' in r || 'Sr.' in r) ? r : { 'Sr. No.': i + 1, ...r });
  const ws = XLSX.utils.json_to_sheet(withSr);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data');
  XLSX.writeFile(wb, `${filename}.xlsx`);
  toast(`Exported ${filename}.xlsx`);
}

function exportToPDF(title, headers, bodyRows, filename) {
  if (!bodyRows.length) return toast('No records to export', 'error');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: headers.length > 5 ? 'landscape' : 'portrait', unit: 'pt', format: 'a4' });

  const hasSr = headers[0] && /^sr\.?/i.test(String(headers[0]).trim());
  const finalHeaders = hasSr ? headers : ['Sr. No.', ...headers];
  const finalRows = hasSr ? bodyRows : bodyRows.map((r, i) => [String(i + 1), ...r]);

  let textX = 40;
  if (cachedLogoDataUrl) {
    try {
      doc.addImage(cachedLogoDataUrl, 'JPEG', 40, 22, 42, 42);
      textX = 92;
    } catch (e) {}
  }

  doc.setFontSize(13);
  doc.setTextColor(6, 78, 59);
  doc.text('District Education Authority (SE) Muzaffargarh', textX, 36);
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(title, textX, 52);
  doc.setFontSize(8);
  doc.text(`Generated: ${formatDateDMY(new Date().toISOString().split('T')[0])} | DEO (SE): Mr. Khalid Khosa`, textX, 65);

  doc.autoTable({
    startY: 78,
    head: [finalHeaders],
    body: finalRows,
    styles: { fontSize: 7.5, cellPadding: 4 },
    headStyles: { fillColor: [6, 78, 59], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] }
  });
  doc.save(`${filename}.pdf`);
  toast(`Exported ${filename}.pdf`);
}

function downloadStaffTemplate() {
  const templateHeaders = [{
    "ID (Personal No)": "3120XXXX",
    "EMIS Code": "32340015",
    "Markaz": "Mir Hazar Khan",
    "District": "Muzaffargarh",
    "Tehsil": "Jatoi",
    "Group (Teaching/Non-Teaching/STI)": "Teaching",
    "Name": "Sample Teacher",
    "Parentage": "Father Name",
    "Gender (Male/Female)": "Male",
    "Designation": "SST (Sci)",
    "Posted As": "SST (Sci)",
    "BPS (1-22)": 16,
    "Academic Qualification": "MSc",
    "Subject": "Physics",
    "Professional Qualification": "B.Ed",
    "Date of Birth (YYYY-MM-DD)": "1985-01-15",
    "Date of Entry Govt Service (YYYY-MM-DD)": "2010-05-01",
    "1st Joining SED As": "EST (Sci)",
    "Contract or Regular": "Regular",
    "Date of Regular (YYYY-MM-DD)": "2014-01-01",
    "Date of Joining Present School (YYYY-MM-DD)": "2020-03-10",
    "Selectee / Promotee": "Selectee",
    "Current Post Joining Date (YYYY-MM-DD)": "2020-03-10",
    "Cell No (03XX-XXXXXXX)": "0300-1234567",
    "WhatsApp No (03XX-XXXXXXX)": "0300-1234567",
    "CNIC (XXXXX-XXXXXXX-X)": "32303-1234567-1",
    "Email": "teacher@example.com",
    "GP Fund No": "GP-MZG-0001",
    "Salary Bank Name": "National Bank of Pakistan (NBP)",
    "IBAN (24 chars)": "PK00NBPA0000000000000000",
    "Present Home Address": "Muzaffargarh",
    "Mode of Appointment (Open/Disable/17-A Rule)": "Open"
  }];
  exportToExcel('Staff_Import_Template_DEA_Muzaffargarh', templateHeaders);
}

function downloadSchoolsTemplate() {
  const rows = [{
    "EMIS Code": "32330001",
    "School Name": "Govt. High School Sample",
    "Gender": "Male",
    "Post Scale (BPS)": 17,
    "School Post": "Headmaster",
    "Email ID": "school@sed.punjab.gov.pk",
    "Head Name": "Head Name",
    "Head Phone & WhatsApp": "0300-1234567",
    "DDO Code": "MG4001",
    "DDO Code 2": "MG4002",
    "NA No": "NA-176",
    "PP No": "PP-270",
    "Land Mutated": "Yes",
    "Total Kanal": 10,
    "Total Marla": 5,
    "Covered Area (Marlas)": 80,
    "Total Rooms": 15,
    "Teaching Classrooms": 12,
    "Functional Classrooms": 11,
    "Non-Functional Classrooms": 1,
    "Classroom Remarks": "1 room needs repair",
    "Total Toilets": 6,
    "Functional Toilets": 6,
    "Non-Functional Toilets": 0,
    "Toilet Remarks": "All functional",
    "Drinking Water": "Yes",
    "Boundary Wall": "Yes"
  }];
  exportToExcel('Schools_Import_Template_DEA_Muzaffargarh', rows);
}

function downloadVacancyTemplate() {
  const rows = [{
    "EMIS Code": "32330001",
    "Sanctioned Post Name": "SST (Sci)",
    "BPS": 16,
    "Sanctioned Count": 4,
    "Working": 3
  }];
  exportToExcel('Vacancy_Import_Template_DEA_Muzaffargarh', rows);
}


function openImportModal(moduleName, onImportRows) {
  openModal(`Import ${moduleName} from Excel / CSV`, `
    <div class="space-y-4 text-xs">
      <p class="text-slate-600">Select an <strong>.xlsx</strong>, <strong>.xls</strong>, or <strong>.csv</strong> file. Dates can be in <code>DD-MM-YYYY</code> or <code>YYYY-MM-DD</code> format.</p>
      <input id="imp-file" type="file" accept=".xlsx,.xls,.csv" class="w-full p-3 border border-dashed border-emerald-400 rounded-xl bg-emerald-50/40 cursor-pointer" />
      <div id="imp-status" class="hidden p-3 rounded-lg bg-slate-100 text-slate-700 font-medium"></div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button id="imp-run-btn" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Import Records</button>
      </div>
    </div>
  `, 'max-w-lg');

  let parsedRows = [];
  document.getElementById('imp-file').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      parsedRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      const st = document.getElementById('imp-status');
      st.textContent = `Ready to import ${parsedRows.length} row(s) from "${file.name}".`;
      st.classList.remove('hidden');
    };
    reader.readAsArrayBuffer(file);
  });

  document.getElementById('imp-run-btn').addEventListener('click', () => {
    if (!parsedRows.length) return toast('Please select a valid Excel/CSV file first', 'error');
    onImportRows(parsedRows);
    closeModal();
  });
}

// ============================================================================
// MODAL HELPERS
// ============================================================================
function openModal(title, html, maxWidthOrCb = 'max-w-4xl') {
  const isCb = typeof maxWidthOrCb === 'function';
  const maxWidth = isCb ? 'max-w-4xl' : (maxWidthOrCb || 'max-w-4xl');
  const root = document.getElementById('modal-root');
  const box = document.getElementById('modal-box');
  box.className = `bg-white/85 backdrop-blur-xl rounded-2xl shadow-2xl w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden border border-white/80 my-auto`;
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  root.classList.remove('hidden');
  root.classList.add('flex');
  lucide.createIcons();
  if (isCb) maxWidthOrCb();
}

function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.add('hidden');
  root.classList.remove('flex');
}

function confirmAction(title, message, onConfirm) {
  openModal(title, `
    <p class="text-sm text-slate-600 mb-6">${escapeHtml(message)}</p>
    <div class="flex justify-end gap-3">
      <button id="confirm-cancel" class="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
      <button id="confirm-ok" class="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white">Confirm Delete</button>
    </div>
  `, 'max-w-md');
  document.getElementById('confirm-cancel').addEventListener('click', closeModal);
  document.getElementById('confirm-ok').addEventListener('click', () => {
    closeModal();
    onConfirm();
  });
}

// ============================================================================
// CUSTOM COLUMN EXPORT MODAL
// ============================================================================
function openCustomExportModal(title, columns, getRowsFn, baseFilename) {
  const checks = columns.map((c, idx) => `
    <label class="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs cursor-pointer">
      <input type="checkbox" class="exp-col-chk accent-emerald-700" value="${idx}" checked />
      <span class="truncate font-medium text-slate-700">${escapeHtml(c.label)}</span>
    </label>
  `).join('');

  openModal(`Custom Column Export — ${title}`, `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <p class="text-xs text-slate-600">Select the columns to include in your Excel or PDF export:</p>
        <div class="flex gap-2">
          <button id="exp-sel-all" class="text-xs text-emerald-700 font-semibold hover:underline">Select All</button>
          <button id="exp-sel-none" class="text-xs text-slate-500 font-semibold hover:underline">Clear</button>
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto p-1">${checks}</div>
      <div class="flex justify-end gap-3 pt-3 border-t border-slate-200">
        <button id="exp-go-excel" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5">
          <i data-lucide="file-spreadsheet" class="w-4 h-4"></i> Export Excel
        </button>
        <button id="exp-go-pdf" class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5">
          <i data-lucide="file-text" class="w-4 h-4"></i> Export PDF
        </button>
      </div>
    </div>
  `, 'max-w-2xl');

  document.getElementById('exp-sel-all').addEventListener('click', () => {
    document.querySelectorAll('.exp-col-chk').forEach(cb => cb.checked = true);
  });
  document.getElementById('exp-sel-none').addEventListener('click', () => {
    document.querySelectorAll('.exp-col-chk').forEach(cb => cb.checked = false);
  });

  function getSelected() {
    const idxs = [...document.querySelectorAll('.exp-col-chk:checked')].map(cb => Number(cb.value));
    return idxs.map(i => columns[i]);
  }

  document.getElementById('exp-go-excel').addEventListener('click', () => {
    const sel = getSelected();
    if (!sel.length) return toast('Select at least one column', 'error');
    const rawRows = getRowsFn();
    const mapped = rawRows.map(r => {
      const obj = {};
      sel.forEach(c => { obj[c.label] = c.get(r); });
      return obj;
    });
    exportToExcel(baseFilename, mapped);
    closeModal();
  });

  document.getElementById('exp-go-pdf').addEventListener('click', () => {
    const sel = getSelected();
    if (!sel.length) return toast('Select at least one column', 'error');
    const rawRows = getRowsFn();
    const headers = sel.map(c => c.label);
    const body = rawRows.map(r => sel.map(c => String(c.get(r) ?? '')));
    exportToPDF(title, headers, body, baseFilename);
    closeModal();
  });
}

// ============================================================================
// LOGIN & NAVIGATION
// ============================================================================
async function lookupSchoolForLogin(emis) {
  const clean = String(emis || '').trim();
  if (!/^\d{8}$/.test(clean)) return null;
  if (initSupabase()) {
    try {
      const { data, error } = await sbClient.from('schools').select('id, emis_code, school_name, head_name, portal_password').eq('emis_code', clean).maybeSingle();
      if (!error && data) {
        return { source: 'live', school: data, hasPassword: !!(data.portal_password && String(data.portal_password).trim()) };
      }
      if (error && /portal_password|column|schema cache/i.test(error.message || '')) {
        const { data: d2, error: e2 } = await sbClient.from('schools').select('id, emis_code, school_name, head_name').eq('emis_code', clean).maybeSingle();
        if (!e2 && d2) {
          const localMatch = state.schools.find(s => String(s.emis_code).trim() === clean);
          const lp = localMatch ? String(localMatch.portal_password || '').trim() : '';
          return { source: 'live', school: { ...d2, portal_password: lp }, hasPassword: !!lp };
        }
      }
    } catch (e) {}
  }
  const localSch = state.schools.find(s => String(s.emis_code).trim() === clean);
  if (localSch) {
    return { source: 'local', school: localSch, hasPassword: !!(localSch.portal_password && String(localSch.portal_password).trim()) };
  }
  return null;
}

async function saveSchoolPortalPassword(schoolId, emisCode, newPassword) {
  const nowIso = new Date().toISOString();
  const cleanPass = String(newPassword || '').trim();
  const localSch = state.schools.find(s => s.id === schoolId || s.emis_code === emisCode);
  if (localSch) {
    localSch.portal_password = cleanPass;
    localSch.portal_password_updated_at = cleanPass ? nowIso : '';
  }
  saveState();
  if (initSupabase()) {
    try {
      const { error } = await sbClient.from('schools')
        .update({ portal_password: cleanPass || null, portal_password_updated_at: cleanPass ? nowIso : null })
        .eq('emis_code', emisCode);
      if (error) {
        if (/portal_password|column|schema cache/i.test(error.message || '')) {
          toast('Password saved locally. Run Section 12 SQL in Supabase to sync passwords to DEO table.', 'info');
        } else {
          toast('Supabase password sync warning: ' + error.message, 'error');
        }
        return false;
      }
      return true;
    } catch (e) {}
  }
  return false;
}

function openChangeSchoolPasswordModal() {
  if (!session || session.role !== 'school') return;
  const sch = getSchoolById(session.school_id);
  if (!sch) return;
  openModal('Change School Portal Password', `
    <form id="chg-pass-form" class="space-y-3 text-xs">
      <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
        <strong>${escapeHtml(sch.school_name)}</strong> (EMIS: <span class="font-mono font-bold">${escapeHtml(sch.emis_code)}</span>). Your updated password will automatically sync with the DEO (SE) portal.
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">New Password (min 4 characters) *</label>
        <input id="chg-pass-1" type="password" required minlength="4" placeholder="Enter new password" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Confirm New Password *</label>
        <input id="chg-pass-2" type="password" required minlength="4" placeholder="Confirm new password" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" id="chg-pass-cancel" class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold">Cancel</button>
        <button type="submit" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Update Password</button>
      </div>
    </form>
  `, 'max-w-md');
  document.getElementById('chg-pass-cancel').addEventListener('click', closeModal);
  document.getElementById('chg-pass-form').addEventListener('submit', async e => {
    e.preventDefault();
    const p1 = document.getElementById('chg-pass-1').value.trim();
    const p2 = document.getElementById('chg-pass-2').value.trim();
    if (p1.length < 4) return toast('Password must be at least 4 characters', 'error');
    if (p1 !== p2) return toast('Passwords do not match', 'error');
    await saveSchoolPortalPassword(sch.id, sch.emis_code, p1);
    closeModal();
    toast('School portal password updated successfully!');
  });
}

// ============================================================================
// STAFF / TEACHER CNIC LOGIN & PASSWORD HELPERS
// ============================================================================
function isCnicLike(val) {
  const digits = String(val || '').replace(/\D/g, '');
  return digits.length === 13;
}

async function lookupStaffForLogin(cnicRaw) {
  const digits = String(cnicRaw || '').replace(/\D/g, '');
  if (digits.length !== 13) return null;
  const dashed = `${digits.slice(0,5)}-${digits.slice(5,12)}-${digits.slice(12)}`;
  if (initSupabase()) {
    try {
      const { data, error } = await sbClient.from('staff')
        .select('id, school_id, emis_code, full_name, designation, staff_group, cnic_no, portal_password, assigned_classes')
        .or(`cnic_no.eq.${dashed},cnic_no.eq.${digits}`)
        .limit(1);
      if (!error && data && data.length > 0) {
        const st = data[0];
        const schRes = await sbClient.from('schools').select('id, emis_code, school_name').eq('id', st.school_id).maybeSingle();
        return { source: 'live', staff: st, school: schRes.data || null, hasPassword: !!(st.portal_password && String(st.portal_password).trim()) };
      }
      if (error && /portal_password|assigned_classes|column|schema cache/i.test(error.message || '')) {
        const { data: d2, error: e2 } = await sbClient.from('staff')
          .select('id, school_id, emis_code, full_name, designation, staff_group, cnic_no')
          .or(`cnic_no.eq.${dashed},cnic_no.eq.${digits}`)
          .limit(1);
        if (!e2 && d2 && d2.length > 0) {
          const st = d2[0];
          const localMatch = state.staff.find(x => x.id === st.id || normalizeCnic(x.cnic) === digits);
          const lp = localMatch ? String(localMatch.portal_password || '').trim() : '';
          return { source: 'live', staff: { ...st, portal_password: lp, assigned_classes: localMatch?.assigned_classes || [] }, school: null, hasPassword: !!lp };
        }
      }
    } catch (e) {}
  }
  const localSt = state.staff.find(x => String(x.cnic || '').replace(/\D/g, '') === digits);
  if (localSt) {
    const sch = getSchoolById(localSt.school_id);
    return { source: 'local', staff: { ...localSt, full_name: localSt.name, staff_group: localSt.group, cnic_no: localSt.cnic }, school: sch || null, hasPassword: !!(localSt.portal_password && String(localSt.portal_password).trim()) };
  }
  return null;
}

async function saveStaffPortalPassword(staffId, newPassword) {
  const nowIso = new Date().toISOString();
  const cleanPass = String(newPassword || '').trim();
  const localSt = state.staff.find(s => s.id === staffId);
  if (localSt) {
    localSt.portal_password = cleanPass;
    localSt.portal_password_updated_at = cleanPass ? nowIso : '';
  }
  saveState();
  if (initSupabase()) {
    try {
      const { error } = await sbClient.from('staff')
        .update({ portal_password: cleanPass || null, portal_password_updated_at: cleanPass ? nowIso : null })
        .eq('id', staffId);
      if (error) {
        if (/portal_password|column|schema cache/i.test(error.message || '')) {
          toast('Password saved locally. Run Section 14 SQL in Supabase to sync staff passwords.', 'info');
        } else {
          toast('Supabase staff password sync warning: ' + error.message, 'error');
        }
        return false;
      }
      return true;
    } catch (e) {}
  }
  return false;
}

function openChangeStaffPasswordModal() {
  if (!session || session.role !== 'staff') return;
  const me = getCurrentStaffRecord();
  openModal('Change My Staff Portal Password', `
    <form id="chg-stf-pass-form" class="space-y-3 text-xs">
      <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
        <strong>${escapeHtml(me?.name || session.staff_name || 'Staff Member')}</strong> (CNIC: <span class="font-mono font-bold">${escapeHtml(formatCNICDash(session.cnic || me?.cnic || ''))}</span>).
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">New Password (min 4 characters) *</label>
        <input id="chg-sp-1" type="password" required minlength="4" placeholder="Enter new password" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Confirm New Password *</label>
        <input id="chg-sp-2" type="password" required minlength="4" placeholder="Confirm new password" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" id="chg-sp-cancel" class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold">Cancel</button>
        <button type="submit" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Update Password</button>
      </div>
    </form>
  `, 'max-w-md');
  document.getElementById('chg-sp-cancel').addEventListener('click', closeModal);
  document.getElementById('chg-stf-pass-form').addEventListener('submit', async e => {
    e.preventDefault();
    const p1 = document.getElementById('chg-sp-1').value.trim();
    const p2 = document.getElementById('chg-sp-2').value.trim();
    if (p1.length < 4) return toast('Password must be at least 4 characters', 'error');
    if (p1 !== p2) return toast('Passwords do not match', 'error');
    await saveStaffPortalPassword(session.staff_id, p1);
    closeModal();
    toast('Your staff portal password has been updated!');
  });
}

// ============================================================================
// 3-IN-1 DEFAULTER EXPORTER (WHATSAPP + PDF + EXCEL) & FULL DISTRICT BACKUP
// ============================================================================
function buildDefaulterWhatsAppText(title, defaulters, dueLabel = '') {
  const today = formatDateDMY(new Date().toISOString().split('T')[0]);
  const lines = [
    `*OFFICE OF THE DEO (SE) MUZAFFARGARH*`,
    `📢 *DEFAULTER LIST: ${title}*`,
    `📅 Date: ${today}${dueLabel ? ' | Due: ' + dueLabel : ''}`,
    `⚠️ Pending Schools: *${defaulters.length}* / ${state.schools.length}`,
    ``
  ];
  defaulters.forEach((s, i) => {
    lines.push(`${i + 1}. *${s.school_name}* (EMIS: ${s.emis_code}) — ${s.head_name || 'Head'} (${s.head_phone_whatsapp || '-'})`);
  });
  lines.push(``);
  lines.push(`👉 Please complete & submit immediately on the DEA Portal:`);
  lines.push(PORTAL_URL);
  return lines.join('\n');
}

function copyDefaultersWhatsApp(title, defaulters, dueLabel = '') {
  const text = buildDefaulterWhatsAppText(title, defaulters, dueLabel);
  navigator.clipboard.writeText(text).then(() => {
    toast(`WhatsApp Defaulter List (${defaulters.length} schools) copied!`);
  }).catch(() => {
    toast('Clipboard blocked — copy manually from PDF/Excel.', 'info');
  });
}

function exportDefaultersPDF(title, defaulters, filenameBase = 'Defaulter_List') {
  const headers = ['Sr.', 'EMIS Code', 'School Name', 'Gender', 'Head Name', 'WhatsApp / Contact'];
  const rows = defaulters.map((s, i) => [i + 1, s.emis_code, s.school_name, s.school_gender || '-', s.head_name || '-', s.head_phone_whatsapp || '-']);
  exportToPDF(`Defaulter List — ${title} (${defaulters.length} Pending Schools)`, headers, rows, `${filenameBase}.pdf`);
}

function exportDefaultersExcel(title, defaulters, filenameBase = 'Defaulter_List') {
  const rows = defaulters.map((s, i) => ({
    'Sr.': i + 1,
    'EMIS Code': s.emis_code,
    'School Name': s.school_name,
    'Gender': s.school_gender || '',
    'Head Name': s.head_name || '',
    'WhatsApp / Contact': s.head_phone_whatsapp || '',
    'Portal URL': PORTAL_URL
  }));
  exportToExcel(`${filenameBase}.xlsx`, rows);
}

function exportFullDistrictBackup() {
  if (typeof XLSX === 'undefined') return toast('Excel library not loaded', 'error');
  const wb = XLSX.utils.book_new();
  const addSheet = (name, arr) => {
    const safe = Array.isArray(arr) && arr.length > 0 ? arr : [{ Info: 'No records' }];
    const flat = safe.map(obj => {
      const out = {};
      Object.entries(obj).forEach(([k, v]) => {
        out[k] = (v !== null && typeof v === 'object') ? JSON.stringify(v) : (v ?? '');
      });
      return out;
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(flat), name.slice(0, 31));
  };
  addSheet('Schools', state.schools);
  addSheet('Staff', state.staff);
  addSheet('Vacancies', state.vacancies);
  addSheet('Accounts', state.accounts);
  addSheet('Transactions', state.transactions);
  addSheet('Students_Mock', state.students);
  addSheet('Diary_Register', state.diaryEntries);
  addSheet('STI_Leaves', state.stiLeaves || []);
  addSheet('Notifications', state.notificationsLibrary || []);
  addSheet('Student_Registry', state.studentRegistry || []);
  addSheet('Custom_Modules', state.customModules || []);
  addSheet('Custom_Submissions', state.customSubmissions || []);
  const stamp = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `DEA_Muzaffargarh_Full_Backup_${stamp}.xlsx`);
  toast('Full District Backup Excel downloaded!');
}

async function attemptLogin(u, p, forceDemo = false, confirmPass = '') {
  const user = u.trim();
  const pass = p.trim();

  // DEO Admin Login
  if (user.toUpperCase() === 'DEO-MZG') {
    if (pass !== 'admin123') return { ok: false, msg: 'Invalid DEO (SE) Admin password.' };
    session = { role: 'deo', school_id: null, emis_code: null, label: 'Mr. Khalid Khosa (DEO SE)' };
    if (!forceDemo && initSupabase()) {
      const conn = await testSupabaseConnection();
      if (conn.ok) {
        isLiveMode = true;
        await syncFromSupabase();
        toast('DEO Connected to Live Supabase');
      }
    } else {
      isLiveMode = false;
    }
    enterApp();
    return { ok: true };
  }

  // School Head EMIS + Password Login
  if (/^\d{8}$/.test(user)) {
    const info = forceDemo
      ? (() => {
          const s = state.schools.find(x => x.emis_code === user);
          return s ? { source: 'local', school: s, hasPassword: !!(s.portal_password && s.portal_password.trim()) } : null;
        })()
      : await lookupSchoolForLogin(user);

    if (!info || !info.school) {
      return { ok: false, msg: 'EMIS Code not found in DEA Muzaffargarh Secondary Schools directory.' };
    }

    const sch = info.school;
    const savedPass = String(sch.portal_password || '').trim();

    if (!savedPass) {
      if (!pass || pass.length < 4) {
        return { ok: false, needSetup: true, school: sch, msg: 'First-time login: Please create a portal password (at least 4 characters) and confirm it below.' };
      }
      if (confirmPass === '' || pass !== confirmPass.trim()) {
        return { ok: false, needSetup: true, school: sch, msg: confirmPass === '' ? 'Please confirm your new password below to activate your school account.' : 'Passwords do not match. Please re-enter the same password.' };
      }
      await saveSchoolPortalPassword(sch.id, sch.emis_code, pass);
      toast('Portal password created & synced to DEO (SE) Office!');
    } else {
      if (!pass) {
        return { ok: false, msg: 'Please enter your school portal password. Forgot password? Contact DEO (SE) Office Cell No: 0341-6198644 (WhatsApp).' };
      }
      if (pass !== savedPass) {
        return { ok: false, msg: 'Incorrect password. Forgot password? Contact DEO (SE) Office Cell No: 0341-6198644 (WhatsApp).' };
      }
    }

    isLiveMode = info.source === 'live';
    session = { role: 'school', school_id: sch.id, emis_code: String(sch.emis_code).trim(), label: `${sch.school_name} (${sch.emis_code})` };
    if (isLiveMode && initSupabase()) {
      await syncFromSupabase();
      const matched = state.schools.find(s => s.emis_code === user);
      if (matched) { session.school_id = matched.id; session.emis_code = matched.emis_code; }
      toast('Connected to Live Supabase Database');
    }
    const loginSchObj = state.schools.find(s => s.id === session.school_id || s.emis_code === session.emis_code) || sch;
    if (typeof recordSchoolHeadLastLogin === 'function') recordSchoolHeadLastLogin(loginSchObj);
    enterApp();
    return { ok: true };
  }
  // Staff / Teacher / Non-Teaching / STI CNIC Login (13 digits with or without dashes)
  if (isCnicLike(user)) {
    const cleanDigits = user.replace(/\D/g, '');
    const info = forceDemo
      ? (() => {
          const st = state.staff.find(x => String(x.cnic || '').replace(/\D/g, '') === cleanDigits);
          if (!st) return null;
          return { source: 'local', staff: { ...st, full_name: st.name, staff_group: st.group, cnic_no: st.cnic }, school: getSchoolById(st.school_id), hasPassword: !!(st.portal_password && st.portal_password.trim()) };
        })()
      : await lookupStaffForLogin(cleanDigits);

    if (!info || !info.staff) {
      return { ok: false, msg: 'CNIC not found in Staff Directory. Please ask your School Head to add your CNIC in Staff Directory first.' };
    }

    const st = info.staff;
    const savedPass = String(st.portal_password || '').trim();
    if (!savedPass) {
      if (!pass || pass.length < 4) {
        return { ok: false, needSetup: true, isStaff: true, staff: st, msg: 'First-time Staff login: Please create your personal password (at least 4 characters) and confirm it below.' };
      }
      if (confirmPass === '' || pass !== confirmPass.trim()) {
        return { ok: false, needSetup: true, isStaff: true, staff: st, msg: confirmPass === '' ? 'Please confirm your new password below to activate your staff account.' : 'Passwords do not match. Please re-enter the same password.' };
      }
      await saveStaffPortalPassword(st.id, pass);
      toast('Staff password created & saved!');
    } else {
      if (!pass) {
        return { ok: false, msg: 'Please enter your staff password. Forgot password? Contact your School Head or DEO (SE) Office Cell No: 0341-6198644 (WhatsApp).' };
      }
      if (pass !== savedPass) {
        return { ok: false, msg: 'Incorrect password. Forgot password? Contact your School Head or DEO (SE) Office Cell No: 0341-6198644 (WhatsApp).' };
      }
    }

    isLiveMode = info.source === 'live';
    session = {
      role: 'staff',
      staff_id: st.id,
      staff_name: st.full_name || st.name || 'Staff Member',
      staff_group: st.staff_group || st.group || 'Teaching',
      cnic: cleanDigits,
      school_id: st.school_id,
      emis_code: String(st.emis_code || info.school?.emis_code || '').trim(),
      label: `${st.full_name || st.name} (${st.designation || 'Staff'})`
    };
    if (isLiveMode && initSupabase()) {
      await syncFromSupabase();
      toast('Connected to Live Supabase Database');
    }
    enterApp();
    return { ok: true };
  }

  return { ok: false, msg: 'Invalid Login ID. Enter DEO-MZG, 8-digit School EMIS Code, or 13-digit Staff CNIC.' };
}

function updateDataCollectionBadge() {
  const badge = document.getElementById('dc-nav-badge');
  if (!badge || !session) return;
  if (session.role === 'staff') { badge.classList.add('hidden'); return; }
  let count = 0;
  if (session.role === 'deo') {
    count = (state.customModules || []).length;
  } else if (session.role === 'school') {
    const visible = (state.customModules || []).filter(cm => {
      if (typeof isDateExpired === 'function' && cm.due_date && isDateExpired(cm.due_date)) return false;
      const targets = Array.isArray(cm.target_schools) ? cm.target_schools : [];
      return targets.length === 0 || targets.includes(session.school_id) || targets.includes(session.emis_code);
    });
    count = visible.filter(cm => !(state.customSubmissions || []).some(sub => sub.module_id === cm.id && sub.school_id === session.school_id)).length;
  }
  if (count > 0) {
    badge.textContent = String(count).padStart(2, '0');
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
  if (typeof updateAccordionGroupBadges === 'function') updateAccordionGroupBadges();
}

function updateNotificationsBadge() {
  const badge = document.getElementById('notif-nav-badge');
  if (!badge || !session) return;
  if (session.role !== 'school') {
    badge.classList.add('hidden');
    return;
  }
  const myEmis = String(session.emis_code || getSchoolById(session.school_id)?.emis_code || '').trim();
  if (!myEmis) { badge.classList.add('hidden'); return; }
  const unread = (state.notificationsLibrary || []).filter(n => {
    if (typeof isDateExpired === 'function' && n.expires_at && isDateExpired(n.expires_at)) return false;
    const aud = Array.isArray(n.target_audience) && n.target_audience.length ? n.target_audience : ['Head', 'Teaching', 'Non-Teaching', 'STI'];
    if (!aud.includes('Head')) return false;
    const seenArr = Array.isArray(n.seen_by) ? n.seen_by : [];
    return !seenArr.includes(myEmis);
  }).length;
  if (unread > 0) {
    badge.textContent = String(unread).padStart(2, '0');
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
  if (typeof updateAccordionGroupBadges === 'function') updateAccordionGroupBadges();
}

function refreshRoleSidebarVisibility() {
  const role = session?.role || 'deo';
  const me = role === 'staff' ? getCurrentStaffRecord() : null;
  const hasAssignedClasses = !!(me && me.group !== 'Non-Teaching' && Array.isArray(me.assigned_classes) && me.assigned_classes.length > 0);
  const isSti = !!(me && me.group === 'STI');

  const schoolHasSti = role === 'school' ? getVisibleStaff().some(s => s.group === 'STI') : false;

  const showPstCert = typeof canCurrentUserSeePstTraining === 'function' ? canCurrentUserSeePstTraining() : false;
  const allowedByRole = {
    deo: ['dashboard', 'datahealth', 'schools', 'staff', 'vacancy', 'accounts', 'registry', 'students', 'diary', 'stileave', 'notifications', 'datacollection', 'psttraining', 'generatecases', 'docvault', 'mepco', 'reports', 'settings'],
    school: ['dashboard', 'datahealth', 'schools', 'staff', 'vacancy', 'accounts', 'registry', 'students', 'diary', ...(schoolHasSti ? ['stileave'] : []), 'notifications', 'datacollection', ...(showPstCert ? ['psttraining'] : []), 'generatecases', 'docvault', 'mepco', 'reports'],
    staff: ['myprofile', 'notifications', ...(hasAssignedClasses ? ['registry', 'students'] : []), ...(isSti ? ['stileave', 'docvault'] : ['docvault']), ...(showPstCert ? ['psttraining'] : [])]
  };
  const allowed = new Set(allowedByRole[role] || allowedByRole.deo);
  document.querySelectorAll('#sidebar-nav .sidebar-link').forEach(btn => {
    btn.classList.toggle('hidden', !allowed.has(btn.dataset.nav));
  });
  // Teacher CNIC login stays flat; DEO & Head use 4-group collapsible accordion
  document.querySelectorAll('.nav-accordion-group').forEach(grp => {
    const grpKey = grp.id.replace('nav-group-', '');
    const header = grp.querySelector('.nav-group-header');
    const menu = document.getElementById('nav-group-menu-' + grpKey);
    const visibleChildren = Array.from(grp.querySelectorAll('.sidebar-link')).filter(b => !b.classList.contains('hidden'));
    grp.classList.toggle('hidden', visibleChildren.length === 0);
    if (role === 'staff') {
      if (header) header.classList.add('hidden');
      if (menu) { menu.classList.remove('hidden'); menu.classList.remove('pl-3'); }
    } else {
      if (header) header.classList.remove('hidden');
      if (menu) menu.classList.add('pl-3');
    }
  });
  updateDataCollectionBadge();
  updateNotificationsBadge();
  if (typeof updateAccordionGroupBadges === 'function') updateAccordionGroupBadges();
}

function enterApp(isRestore = false) {
  lastActivityAt = Date.now();
  saveSession();
  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  const stEl = document.getElementById('live-status-text');
  if (stEl) stEl.textContent = isLiveMode ? 'Live: Supabase' : 'Demo Mode';

  const activeSch = (session.role === 'school' || session.role === 'staff') ? getSchoolById(session.school_id) : null;
  const me = session.role === 'staff' ? getCurrentStaffRecord() : null;

  if (session.role === 'deo') {
    document.getElementById('sidebar-user-name').textContent = 'Mr. Khalid Khosa';
    document.getElementById('sidebar-user-role').textContent = 'DEO (SE) Muzaffargarh';
    document.getElementById('role-badge-text').textContent = 'DEO (SE) Admin';
  } else if (session.role === 'school') {
    document.getElementById('sidebar-user-name').textContent = activeSch?.head_name || 'School Head';
    document.getElementById('sidebar-user-role').textContent = `EMIS: ${activeSch?.emis_code || session.emis_code || ''}`;
    document.getElementById('role-badge-text').textContent = `${activeSch?.school_name || 'School'} (${activeSch?.emis_code || ''})`;
  } else {
    document.getElementById('sidebar-user-name').textContent = me?.name || session.staff_name || 'Staff Member';
    document.getElementById('sidebar-user-role').textContent = `${me?.designation || session.staff_group || 'Staff'} • ${activeSch?.emis_code || ''}`;
    document.getElementById('role-badge-text').textContent = `${me?.name || session.staff_name} (${me?.group || session.staff_group || 'Staff'})`;
  }

  refreshRoleSidebarVisibility();

  const chgPassBtn = document.getElementById('change-pass-btn');
  if (chgPassBtn) chgPassBtn.classList.toggle('hidden', session.role === 'deo');
  const gsWrap = document.getElementById('global-search-wrap');
  if (gsWrap) { gsWrap.classList.toggle('md:block', session.role !== 'staff'); gsWrap.classList.toggle('hidden', true); }
  const mobSBtn = document.getElementById('mobile-search-btn');
  if (mobSBtn) mobSBtn.classList.toggle('hidden', session.role === 'staff');
  const topNoticeBtn = document.getElementById('topbar-notice-btn');
  if (topNoticeBtn) { topNoticeBtn.classList.toggle('hidden', session.role !== 'deo'); topNoticeBtn.classList.toggle('sm:inline-flex', session.role === 'deo'); }

  updateCloudSyncPill();
  if (getSyncQueue().length > 0 && navigator.onLine) setTimeout(() => flushSyncQueue(false), 1200);

  const defaultNav = session.role === 'staff' ? 'myprofile' : 'dashboard';
  navigateTo(isRestore && currentNav ? currentNav : defaultNav);
  if (!isRestore && session.role === 'school') {
    setTimeout(openSchoolHeadPopup, 150);
  }
}

function openSchoolHeadPopup() {
  const activeNotices = state.notices.filter(n => !(typeof isDateExpired === 'function' && n.expires_at && isDateExpired(n.expires_at)));
  const noticesHtml = activeNotices.slice(0, 3).map(n => `
    <div class="p-3 rounded-xl border ${n.priority==='Urgent'?'bg-rose-50/80 border-rose-200':'bg-slate-50 border-slate-200'}">
      <div class="flex items-center gap-2">
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${n.priority==='Urgent'?'bg-rose-600 text-white':'bg-emerald-700 text-white'}">${escapeHtml(n.priority)}</span>
        <span class="text-xs font-bold text-slate-900">${escapeHtml(n.title)}</span>
      </div>
      <p class="text-xs text-slate-600 mt-1">${escapeHtml(n.message)}</p>
      <div class="text-[10px] text-slate-400 mt-1">${escapeHtml(n.created_at)}</div>
    </div>
  `).join('');

  const pendingModules = state.customModules.filter(cm => {
    if (typeof isDateExpired === 'function' && cm.due_date && isDateExpired(cm.due_date)) return false;
    const targets = Array.isArray(cm.target_schools) ? cm.target_schools : [];
    if (targets.length && !targets.includes(session.school_id) && !targets.includes(session.emis_code)) return false;
    return !state.customSubmissions.some(sub => sub.module_id === cm.id && sub.school_id === session.school_id);
  });
  const modsHtml = pendingModules.map(cm => `
    <div class="p-3 rounded-xl border border-amber-200 bg-amber-50/70 flex items-center justify-between gap-3">
      <div>
        <div class="text-xs font-bold text-slate-900">${escapeHtml(cm.title)}</div>
        <div class="text-[11px] text-amber-800">Due: ${escapeHtml(cm.due_date ? formatDateDMY(cm.due_date) : 'Open')}</div>
      </div>
      <button data-popup-fill="${cm.id}" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shrink-0">Fill Now</button>
    </div>
  `).join('');

  openModal('DEO (SE) Official Briefing & Pending Tasks', `
    <div class="space-y-5">
      <div>
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Recent DEO (SE) Notices</h4>
        <div class="space-y-2.5">${noticesHtml || '<p class="text-xs text-slate-400">No active notices.</p>'}</div>
      </div>
      <div>
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Upcoming / Pending Data Collections (${pendingModules.length})</h4>
        <div class="space-y-2">${modsHtml || '<p class="text-xs text-emerald-700 font-medium">All custom data collections are submitted!</p>'}</div>
      </div>
      <div class="flex justify-end pt-3 border-t border-slate-200">
        <button id="popup-close-ok" class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold">Close</button>
      </div>
    </div>
  `, 'max-w-xl');

  document.getElementById('popup-close-ok').addEventListener('click', closeModal);
  document.querySelectorAll('[data-popup-fill]').forEach(b => {
    b.addEventListener('click', () => {
      closeModal();
      navigateTo('datacollection');
      openFillCustomModuleModal(b.dataset.popupFill);
    });
  });
}

function navigateTo(nav) {
  if (nav === 'generatecases') return;
  if (nav === 'settings' && session?.role !== 'deo') return toast('Settings are restricted to DEO (SE) Admin', 'error');
  if (session?.role === 'staff' && !['myprofile', 'notifications', 'registry', 'students', 'stileave', 'psttraining', 'docvault'].includes(nav)) {
    nav = 'myprofile';
  }
  currentNav = nav;
  lastActivityAt = Date.now();
  saveSession();
  updateDataCollectionBadge();
  updateNotificationsBadge();
  document.querySelectorAll('.sidebar-link').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === nav);
  });
  if (typeof syncAccordionSidebarForNav === 'function') syncAccordionSidebarForNav(nav);
  // Close mobile sidebar
  document.getElementById('sidebar').classList.add('-translate-x-full');
  document.getElementById('sidebar-backdrop').classList.add('hidden');

  const titles = {
    dashboard: ['Dashboard & Notice Board', 'District Overview, Smart Alerts & DEO (SE) Official Notices'],
    datahealth: ['Data Health & Completeness Center', 'Live 0–100% Data Scorecard, Missing Field Audits & School 360° Profile Sheets'],
    myprofile: ['My Staff Profile', 'View & Update Your Personal Service Record & Download Profile PDF'],
    schools: ['Schools Module', 'Manage School Profiles, Infrastructure, Classrooms & Toilets'],
    staff: ['Staff Directory', 'Teaching, Non-Teaching & STI Records, Class Assignments & Staff Portal Passwords'],
    vacancy: ['Vacancy Position', 'Sanctioned, Working & Auto-Calculated Vacant Posts'],
    accounts: ['Accounts', 'Multi-Account Cashbook, Branch Details, Credit/Debit & Date-Range Statements'],
    registry: ['Student Registry (SIS Master Data)', 'Punjab SIS App PDF Importer, Class & Section Management, Parent Contacts & Custom PDF/Excel Exports'],
    students: ['Students — Mock Exam Results (Phase I & Phase II)', '9th & 10th Classes (2026–27 Scheme), Bulk Marks Entry, Auto-Sync 10th Phase I ↔ II & Result Cards'],
    diary: ['Dispatch / Diary Register', 'Auto-Numbered School Correspondence Log with Date Filter, Staff Linking & Excel/PDF Export'],
    stileave: ['STI Casual Leave (C-Leave)', 'STI-Only C-Leave Applications, School Head Approvals & Contract Expiry Monitoring'],
    notifications: ['Notifications & Circulars Library', 'Official BISE, SED, CEO & DEO (SE) Notifications with Preview, Download & Seen Tracking'],
    datacollection: ['Data Collection', 'DEO (SE) Custom Data Demands, Proformas, Nil Submissions & 3-in-1 Defaulter Tracking'],
    psttraining: ['LMS Certificates (PSTs)', 'Auto-QR Verified PESRP LMS Completion Certificates & School/Staff-Wise Defaulter Tracking'],
    docvault: ['STI / Staff Document Vault', 'Auto-Sorted 5 TB Google Drive Vault, 3 MB Cap, Auto-Blur Rejection & Head Verification'],
    mepco: ['Monthly MEPCO Electricity Bill', 'Save 14-Digit Reference No. Once for Instant Monthly Bill Viewing & Due Date Tracking'],
    reports: ['Reports & Exports', 'Ready-Made & Custom-Column District/School PDF & Excel Reports'],
    settings: ['Portal Settings', 'Custom Saved Dropdowns, Supabase Connection & Full District Backup']
  };
  const pair = titles[nav] || titles.dashboard;
  document.getElementById('page-title').textContent = pair[0];
  const schObj = (session?.role === 'school' || session?.role === 'staff') ? getSchoolById(session.school_id) : null;
  document.getElementById('page-subtitle').textContent = schObj ? `${schObj.school_name} (EMIS: ${schObj.emis_code}) — ${pair[1]}` : pair[1];

  Object.values(charts).forEach(ch => { try { ch.destroy(); } catch(e){} });
  charts = {};

  if (nav === 'dashboard') renderDashboard();
  else if (nav === 'datahealth' && typeof renderDataHealth === 'function') renderDataHealth();
  else if (nav === 'myprofile') renderMyStaffProfile();
  else if (nav === 'schools') renderSchools();
  else if (nav === 'staff') renderStaff();
  else if (nav === 'vacancy') renderVacancies();
  else if (nav === 'accounts') renderAccounts();
  else if (nav === 'registry') renderStudentRegistry();
  else if (nav === 'students') renderStudents();
  else if (nav === 'diary') renderDiaryRegister();
  else if (nav === 'stileave') renderStiLeaves();
  else if (nav === 'notifications') renderNotificationsLibrary();
  else if (nav === 'datacollection') renderDataCollection();
  else if (nav === 'psttraining' && typeof renderPstTraining === 'function') renderPstTraining();
  else if (nav === 'docvault' && typeof renderDocumentVault === 'function') renderDocumentVault();
  else if (nav === 'mepco' && typeof renderMepcoBillView === 'function') renderMepcoBillView();
  else if (nav === 'reports') renderReports();
  else if (nav === 'settings') renderSettings();

  lucide.createIcons();
}



// ============================================================================
// DEO FRONT-END NO-CODE FIELD MANAGER (STAFF DIRECTORY & STUDENT REGISTRY)
// ============================================================================
const PORTAL_BUILTIN_FIELDS = {
  staff: [
    { key: 'personal_no', label: 'ID (Personal No)' },
    { key: 'markaz', label: 'Markaz' },
    { key: 'district', label: 'District (Punjab)' },
    { key: 'tehsil', label: 'Tehsil' },
    { key: 'group', label: 'Group' },
    { key: 'name', label: 'Full Name' },
    { key: 'parentage', label: "Father's Name" },
    { key: 'gender', label: 'Gender' },
    { key: 'designation', label: 'Designation' },
    { key: 'posted_as', label: 'Posted As' },
    { key: 'bps', label: 'BPS (01–22)' },
    { key: 'academic_qual', label: 'Academic Qualification' },
    { key: 'subject', label: 'Subject' },
    { key: 'prof_qual', label: 'Professional Qualification' },
    { key: 'dob', label: 'Date of Birth' },
    { key: 'govt_entry_date', label: 'Date of Entry in Govt. Service' },
    { key: 'first_sed_as', label: '1st Joining in SED As' },
    { key: 'employment_type', label: 'Contract or Regular' },
    { key: 'present_school_date', label: 'Joining in Present School' },
    { key: 'channel', label: 'Selectee / Promotee' },
    { key: 'current_post_date', label: 'Current Post Joining Date' },
    { key: 'cell_no', label: 'Cell No. (With Dash)' },
    { key: 'whatsapp_no', label: 'WhatsApp No. (With Dash)' },
    { key: 'cnic', label: 'CNIC No. (With Dashes)' },
    { key: 'email', label: 'Email Address' },
    { key: 'gp_fund_no', label: 'GP.FUND No.' },
    { key: 'bank_name', label: 'Salary Account Bank Name' },
    { key: 'iban', label: 'IBAN (24 Digits)' },
    { key: 'ddo_code', label: 'DDO Code (From School)' },
    { key: 'mode_of_appointment', label: 'Mode of Appointment' },
    { key: 'inter_district_transfer', label: 'Inter-District Transfer' },
    { key: 'transfer_from_district', label: 'Transfer From District' },
    { key: 'district_joining_date', label: 'Date of Joining in District Muzaffargarh' },
    { key: 'address', label: 'Present Home Address' },
    { key: 'basic_pay', label: 'Basic Pay (Rs.)' },
    { key: 'gross_pay', label: 'Gross Pay (Rs.)' },
    { key: 'conveyance_allowance', label: 'Monthly Conveyance Allowance (Rs.)' },
    { key: 'passport_no', label: 'Passport No.' },
    { key: 'passport_issue_date', label: 'Passport Issue Date' },
    { key: 'passport_expiry_date', label: 'Passport Expiry Date' },
    { key: 'religion', label: 'Religion' },
    { key: 'sect', label: 'Sect' },
    { key: 'domicile_district', label: 'Domicile District' }
  ],
  registry: [
    { key: 'enrl_no', label: 'Enrollment / Admission #' },
    { key: 'student_name', label: 'Student Name' },
    { key: 'father_name', label: 'Father / Guardian Name' },
    { key: 'class_name', label: 'Class Name' },
    { key: 'section_name', label: 'Section Name' },
    { key: 'study_group', label: 'Study Group (9th–12th)' },
    { key: 'gender', label: 'Gender' },
    { key: 'dob', label: 'Date of Birth' },
    { key: 'adm_date', label: 'Admission Date' },
    { key: 'form_b', label: 'Form-B (13 Digits)' },
    { key: 'parent_phone', label: 'Parent Phone No (11 Digits)' },
    { key: 'parent_whatsapp', label: 'Parent WhatsApp No (11 Digits)' },
    { key: 'father_cnic', label: 'Father / Guardian CNIC' },
    { key: 'student_status', label: 'Student Status' },
    { key: 'remarks', label: 'Remarks' },
    { key: 'address', label: 'Home Address / Village / Mohalla' }
  ]
};

const FIELD_AUDIENCE_OPTIONS = {
  staff: ['Head', 'Teaching', 'Non-Teaching', 'STI'],
  registry: ['Head', 'Teacher']
};

function getModuleFieldConfig(mod) {
  if (!state.fieldConfig || typeof state.fieldConfig !== 'object') {
    state.fieldConfig = { staff: { labels: {}, hidden: {}, custom: [] }, registry: { labels: {}, hidden: {}, custom: [] } };
  }
  if (!state.fieldConfig[mod]) state.fieldConfig[mod] = { labels: {}, hidden: {}, custom: [] };
  const cfg = state.fieldConfig[mod];
  if (!cfg.labels) cfg.labels = {};
  if (!cfg.hidden) cfg.hidden = {};
  if (!Array.isArray(cfg.custom)) cfg.custom = [];
  return cfg;
}

function getFieldLabel(mod, key, defaultLabel) {
  const cfg = getModuleFieldConfig(mod);
  return (cfg.labels && cfg.labels[key] && String(cfg.labels[key]).trim()) ? String(cfg.labels[key]).trim() : defaultLabel;
}

function getFieldViewerRole(mod, recordGroup = null) {
  if (session?.role === 'deo') return 'DEO';
  if (mod === 'staff') {
    if (session?.role === 'staff') {
      const me = getCurrentStaffRecord();
      return me?.group || session.staff_group || 'Teaching';
    }
    return 'Head';
  }
  if (mod === 'registry') {
    return session?.role === 'staff' ? 'Teacher' : 'Head';
  }
  return 'Head';
}

function isFieldVisible(mod, key, recordGroup = null) {
  if (session?.role === 'deo') return true;
  const cfg = getModuleFieldConfig(mod);
  const hiddenList = Array.isArray(cfg.hidden?.[key]) ? cfg.hidden[key] : [];
  const viewer = getFieldViewerRole(mod, recordGroup);
  if (hiddenList.includes(viewer)) return false;
  if (mod === 'staff' && recordGroup && hiddenList.includes(recordGroup)) return false;
  return true;
}

function isCustomFieldVisible(mod, cfDef, recordGroup = null) {
  if (session?.role === 'deo') return true;
  const vis = Array.isArray(cfDef.visible_to) && cfDef.visible_to.length ? cfDef.visible_to : FIELD_AUDIENCE_OPTIONS[mod];
  const viewer = getFieldViewerRole(mod, recordGroup);
  if (!vis.includes(viewer)) return false;
  if (mod === 'staff' && recordGroup && session?.role === 'school' && !vis.includes(recordGroup)) return false;
  return true;
}

function applyBuiltInFieldConfigToForm(mod, formEl, recordGroup = null) {
  if (!formEl) return;
  const builtins = PORTAL_BUILTIN_FIELDS[mod] || [];
  builtins.forEach(f => {
    const wrap = formEl.querySelector(`[data-field-wrap="${f.key}"]`);
    const lbl = formEl.querySelector(`[data-field-label="${f.key}"]`);
    const customLabel = getFieldLabel(mod, f.key, f.label);
    if (lbl) {
      const reqStar = lbl.dataset.required === '1' ? ' *' : '';
      const extraHint = lbl.querySelector('#st-pno-hint');
      if (extraHint) {
        lbl.childNodes[0].textContent = customLabel + ' ';
      } else {
        lbl.textContent = customLabel + reqStar;
      }
    }
    if (wrap) {
      const show = isFieldVisible(mod, f.key, recordGroup);
      wrap.classList.toggle('field-cfg-hidden', !show);
      if (!show) wrap.style.display = 'none';
      else wrap.style.display = '';
    }
  });
}

function renderDeoGlobalCustomFieldsHtml(mod, existingValues = {}, recordGroup = null) {
  const cfg = getModuleFieldConfig(mod);
  const visibleCustom = cfg.custom.filter(cf => isCustomFieldVisible(mod, cf, recordGroup));
  if (!visibleCustom.length) return '';
  const vals = (existingValues && typeof existingValues === 'object') ? existingValues : {};
  const inputsHtml = visibleCustom.map(cf => {
    const val = vals[cf.key] ?? vals[cf.label] ?? '';
    const reqAttr = cf.required ? 'required' : '';
    const star = cf.required ? ' *' : '';
    const audNote = session?.role === 'deo' ? `<span class="text-[9px] text-indigo-600 font-normal ml-1">(${(cf.visible_to || FIELD_AUDIENCE_OPTIONS[mod]).join(', ')})</span>` : '';
    let ctrl = '';
    if (cf.type === 'yesno') {
      ctrl = `<select data-deo-cf="${escapeHtml(cf.key)}" ${reqAttr} class="w-full px-3 py-2 border border-indigo-300 bg-white rounded-lg">
        <option value="">-- Select --</option>
        <option value="Yes" ${val==='Yes'?'selected':''}>Yes</option>
        <option value="No" ${val==='No'?'selected':''}>No</option>
      </select>`;
    } else if (cf.type === 'select') {
      const opts = String(cf.options || '').split(',').map(x => x.trim()).filter(Boolean);
      ctrl = `<select data-deo-cf="${escapeHtml(cf.key)}" ${reqAttr} class="w-full px-3 py-2 border border-indigo-300 bg-white rounded-lg">
        <option value="">-- Select --</option>
        ${opts.map(o => `<option value="${escapeHtml(o)}" ${val===o?'selected':''}>${escapeHtml(o)}</option>`).join('')}
      </select>`;
    } else if (cf.type === 'date') {
      ctrl = `<input type="date" data-deo-cf="${escapeHtml(cf.key)}" ${reqAttr} value="${escapeHtml(val)}" class="w-full px-3 py-2 border border-indigo-300 bg-white rounded-lg" />`;
    } else if (cf.type === 'number') {
      ctrl = `<input type="number" step="any" data-deo-cf="${escapeHtml(cf.key)}" ${reqAttr} value="${escapeHtml(val)}" class="w-full px-3 py-2 border border-indigo-300 bg-white rounded-lg" />`;
    } else {
      ctrl = `<input type="text" data-deo-cf="${escapeHtml(cf.key)}" ${reqAttr} value="${escapeHtml(val)}" placeholder="Enter ${escapeHtml(cf.label)}" class="w-full px-3 py-2 border border-indigo-300 bg-white rounded-lg" />`;
    }
    return `<div><label class="block font-semibold text-indigo-900 mb-1">${escapeHtml(cf.label)}${star}${audNote}</label>${ctrl}</div>`;
  }).join('');

  return `
    <div class="sm:col-span-2 lg:col-span-3 p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2.5">
      <div class="flex items-center justify-between">
        <span class="font-bold text-indigo-900 text-xs">DEO (SE) Custom Fields</span>
        <span class="text-[10px] text-indigo-700">Managed centrally from DEO Field Manager</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">${inputsHtml}</div>
    </div>
  `;
}

function collectDeoGlobalCustomFields(mod, formEl, baseObj = {}) {
  const out = { ...(baseObj || {}) };
  if (!formEl) return out;
  formEl.querySelectorAll('[data-deo-cf]').forEach(el => {
    out[el.dataset.deoCf] = el.value.trim();
  });
  return out;
}

async function savePortalFieldConfig(mod) {
  const cfg = getModuleFieldConfig(mod);
  saveState();
  if (isLiveMode && sbClient) {
    updateCloudSyncPill('saving');
    const { error } = await sbClient.from('portal_field_config').upsert({
      module_key: mod,
      config: cfg,
      updated_at: new Date().toISOString()
    }, { onConflict: 'module_key' });
    updateCloudSyncPill();
    if (error) {
      toast('Saved locally. To sync fields across all 124 schools, run Section 16 SQL in Supabase (' + error.message + ')', 'error');
      return false;
    }
  }
  return true;
}

function openFieldManagerModal(mod = 'staff') {
  if (session?.role !== 'deo') return toast('Only DEO (SE) Admin can manage portal fields.', 'error');
  const modTitle = mod === 'staff' ? 'Staff Directory' : 'Student Registry (SIS)';
  const audOpts = FIELD_AUDIENCE_OPTIONS[mod] || ['Head'];
  const builtins = PORTAL_BUILTIN_FIELDS[mod] || [];
  const cfg = JSON.parse(JSON.stringify(getModuleFieldConfig(mod)));
  let activeTab = 'custom'; // 'custom' | 'builtin'

  function draw() {
    const customListHtml = cfg.custom.length === 0
      ? '<div class="p-4 text-center text-xs text-slate-400 border border-dashed rounded-xl">No custom fields added yet. Use the form above to add your first field (e.g. Blood Group, Domicile, Transport, Hafiz-e-Quran, etc.).</div>'
      : cfg.custom.map((cf, idx) => `
          <div class="p-3 rounded-xl border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="font-bold text-slate-900">${escapeHtml(cf.label)} <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 ml-1">${escapeHtml(cf.type)}</span> ${cf.required ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">Required</span>' : ''}</div>
              <div class="text-[10px] text-slate-500 mt-0.5">Visible to: <strong>${escapeHtml((cf.visible_to || audOpts).join(', '))}</strong>${cf.type === 'select' && cf.options ? ' • Options: ' + escapeHtml(cf.options) : ''}</div>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" data-fm-del-cf="${idx}" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px]">Delete</button>
            </div>
          </div>
        `).join('');

    const builtinRowsHtml = builtins.map(f => {
      const curLabel = cfg.labels[f.key] || '';
      const hiddenArr = Array.isArray(cfg.hidden[f.key]) ? cfg.hidden[f.key] : [];
      const audChecks = audOpts.map(a => `
        <label class="inline-flex items-center gap-1 text-[11px] cursor-pointer">
          <input type="checkbox" data-fm-vis="${f.key}" data-fm-aud="${a}" ${!hiddenArr.includes(a) ? 'checked' : ''} class="rounded text-emerald-700" />
          <span>${a}</span>
        </label>
      `).join('');
      return `
        <tr class="border-b border-slate-100 hover:bg-slate-50">
          <td class="px-2.5 py-2 font-medium text-slate-600">${escapeHtml(f.label)}</td>
          <td class="px-2.5 py-2">
            <input data-fm-lbl="${f.key}" value="${escapeHtml(curLabel)}" placeholder="${escapeHtml(f.label)}" class="w-full px-2 py-1 border border-slate-300 rounded text-xs" />
          </td>
          <td class="px-2.5 py-2"><div class="flex flex-wrap gap-2.5">${audChecks}</div></td>
        </tr>
      `;
    }).join('');

    openModal(`⚙ DEO Field Manager — ${modTitle}`, `
      <div class="space-y-4 text-xs">
        <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
          <strong>No-Code Front-End Control:</strong> Add new fields, rename existing field labels, and decide who can see each field across all 124 schools — no coding needed.
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-2">
            <button type="button" id="fm-tab-custom" class="px-3.5 py-2 rounded-lg font-bold ${activeTab==='custom'?'bg-emerald-700 text-white':'bg-slate-100 text-slate-700 hover:bg-slate-200'}">1. Add / Manage Custom Fields (${cfg.custom.length})</button>
            <button type="button" id="fm-tab-builtin" class="px-3.5 py-2 rounded-lg font-bold ${activeTab==='builtin'?'bg-emerald-700 text-white':'bg-slate-100 text-slate-700 hover:bg-slate-200'}">2. Rename &amp; Visibility of Existing Fields (${builtins.length})</button>
          </div>
          <button type="button" id="fm-reset-btn" class="text-rose-700 hover:underline font-semibold text-[11px]">Reset Labels/Visibility</button>
        </div>

        ${activeTab === 'custom' ? `
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div class="font-bold text-slate-800">+ Add New Field to ${modTitle}</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Field Name / Label *</label>
                <input id="fm-new-label" placeholder="e.g. Blood Group, Domicile, Hafiz" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white" />
              </div>
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Field Type</label>
                <select id="fm-new-type" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white">
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                  <option value="yesno">Yes / No</option>
                  <option value="select">Dropdown (Comma-separated)</option>
                </select>
              </div>
              <div class="flex items-end">
                <label class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white cursor-pointer w-full">
                  <input type="checkbox" id="fm-new-req" class="rounded text-emerald-700" />
                  <span class="font-semibold text-slate-700">Mandatory Field</span>
                </label>
              </div>
            </div>
            <div id="fm-opts-wrap" class="hidden">
              <label class="block font-semibold text-slate-600 mb-1">Dropdown Options (comma-separated)</label>
              <input id="fm-new-opts" placeholder="e.g. A+, A-, B+, B-, O+, O-, AB+, AB-" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white" />
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div class="flex flex-wrap items-center gap-3">
                <span class="font-semibold text-slate-700">Show To:</span>
                ${audOpts.map(a => `
                  <label class="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" data-fm-new-aud="${a}" checked class="rounded text-emerald-700" />
                    <span class="font-medium text-slate-700">${a}</span>
                  </label>
                `).join('')}
              </div>
              <button type="button" id="fm-add-cf-btn" class="px-4 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-bold">+ Add Field</button>
            </div>
          </div>
          <div class="space-y-2 max-h-60 overflow-y-auto">${customListHtml}</div>
        ` : `
          <div class="overflow-x-auto border border-slate-200 rounded-xl max-h-80">
            <table class="w-full text-left border-collapse text-xs">
              <thead class="bg-slate-100 text-slate-600 uppercase sticky top-0">
                <tr>
                  <th class="px-2.5 py-2">Default Field</th>
                  <th class="px-2.5 py-2">Custom Display Name (Leave blank for default)</th>
                  <th class="px-2.5 py-2">Show To (Uncheck to Hide)</th>
                </tr>
              </thead>
              <tbody>${builtinRowsHtml}</tbody>
            </table>
          </div>
        `}

        <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
          <button type="button" id="fm-save-all" class="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">Save &amp; Apply to All Schools</button>
        </div>
      </div>
    `, 'max-w-4xl');

    function captureBuiltinEdits() {
      document.querySelectorAll('[data-fm-lbl]').forEach(el => {
        const k = el.dataset.fmLbl;
        const v = el.value.trim();
        if (v) cfg.labels[k] = v; else delete cfg.labels[k];
      });
      if (document.querySelectorAll('[data-fm-vis]').length > 0) {
        const map = {};
        document.querySelectorAll('[data-fm-vis]').forEach(el => {
          const k = el.dataset.fmVis;
          const a = el.dataset.fmAud;
          if (!map[k]) map[k] = [];
          if (!el.checked) map[k].push(a);
        });
        Object.entries(map).forEach(([k, arr]) => {
          if (arr.length) cfg.hidden[k] = arr; else delete cfg.hidden[k];
        });
      }
    }

    document.getElementById('fm-tab-custom').addEventListener('click', () => { captureBuiltinEdits(); activeTab = 'custom'; draw(); });
    document.getElementById('fm-tab-builtin').addEventListener('click', () => { activeTab = 'builtin'; draw(); });
    document.getElementById('fm-reset-btn').addEventListener('click', () => {
      cfg.labels = {};
      cfg.hidden = {};
      draw();
      toast('Labels and visibility reset to default (click Save to apply)');
    });

    document.getElementById('fm-new-type')?.addEventListener('change', e => {
      document.getElementById('fm-opts-wrap')?.classList.toggle('hidden', e.target.value !== 'select');
    });

    document.getElementById('fm-add-cf-btn')?.addEventListener('click', () => {
      const label = document.getElementById('fm-new-label').value.trim();
      if (!label) return toast('Please enter a Field Name / Label', 'error');
      const type = document.getElementById('fm-new-type').value;
      const options = document.getElementById('fm-new-opts')?.value.trim() || '';
      const required = !!document.getElementById('fm-new-req')?.checked;
      const visible_to = Array.from(document.querySelectorAll('[data-fm-new-aud]:checked')).map(el => el.dataset.fmNewAud);
      if (!visible_to.length) return toast('Select at least one group to show this field to', 'error');
      const key = 'cf_' + label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') + '_' + String(Date.now()).slice(-4);
      cfg.custom.push({ key, label, type, options, required, visible_to });
      draw();
    });

    document.querySelectorAll('[data-fm-del-cf]').forEach(btn => {
      btn.addEventListener('click', () => {
        cfg.custom.splice(Number(btn.dataset.fmDelCf), 1);
        draw();
      });
    });

    document.getElementById('fm-save-all').addEventListener('click', async () => {
      captureBuiltinEdits();
      state.fieldConfig[mod] = cfg;
      const ok = await savePortalFieldConfig(mod);
      closeModal();
      if (mod === 'staff') renderStaff();
      else if (mod === 'registry') renderStudentRegistry();
      if (ok) toast(`${modTitle} field settings saved & synced to all schools ✓`);
    });
  }
  draw();
}

// ============================================================================
// GLOBAL INSTANT SEARCH (TOP BAR — SCHOOLS, STAFF, SIS & MOCK STUDENTS) v2.5
// ============================================================================
function initGlobalInstantSearch() {
  const pairs = [
    {
      wrap: document.getElementById('global-search-wrap'),
      inp: document.getElementById('global-search-input'),
      box: document.getElementById('global-search-results'),
      isMobile: false
    },
    {
      wrap: document.getElementById('mobile-search-drawer'),
      inp: document.getElementById('mobile-search-input'),
      box: document.getElementById('mobile-search-results'),
      isMobile: true
    }
  ].filter(p => p.inp && p.box);
  if (!pairs.length) return;

  const mobBtn = document.getElementById('mobile-search-btn');
  const mobDrawer = document.getElementById('mobile-search-drawer');
  const mobClose = document.getElementById('mobile-search-close');
  const mobInp = document.getElementById('mobile-search-input');
  const mobBox = document.getElementById('mobile-search-results');

  if (mobBtn && mobDrawer) {
    mobBtn.addEventListener('click', () => {
      const opening = mobDrawer.classList.contains('hidden');
      mobDrawer.classList.toggle('hidden', !opening);
      if (opening && mobInp) {
        setTimeout(() => mobInp.focus(), 60);
      } else if (mobBox) {
        mobBox.classList.add('hidden');
      }
    });
  }
  if (mobClose && mobDrawer) {
    mobClose.addEventListener('click', () => {
      if (mobInp) mobInp.value = '';
      if (mobBox) mobBox.classList.add('hidden');
      mobDrawer.classList.add('hidden');
    });
  }

  function renderResultsInto(rawQ, inp, box, isMobile) {
    function hideBox() {
      box.classList.add('hidden');
      if (isMobile && mobDrawer) mobDrawer.classList.add('hidden');
    }
    const q = String(rawQ || '').trim().toLowerCase();
    if (q.length < 2) { hideBox(); return; }
    if (!session || session.role === 'staff') { hideBox(); return; }

    const visSchools = getVisibleSchools();
    const visStaff = getVisibleStaff();
    const visReg = typeof getVisibleRegistryStudents === 'function'
      ? getVisibleRegistryStudents()
      : (state.studentRegistry || []).filter(r => session.role === 'deo' || r.school_id === session.school_id);
    const visMock = (state.students || []).filter(s => session.role === 'deo' || s.school_id === session.school_id);

    const schHits = visSchools.filter(s =>
      (s.emis_code || '').toLowerCase().includes(q) ||
      (s.school_name || '').toLowerCase().includes(q) ||
      (s.head_name || '').toLowerCase().includes(q) ||
      (s.ddo_code || '').toLowerCase().includes(q)
    ).slice(0, 5);

    const stfHits = visStaff.filter(st =>
      (st.name || '').toLowerCase().includes(q) ||
      (st.cnic || '').toLowerCase().includes(q) ||
      (st.personal_no || '').toLowerCase().includes(q) ||
      (st.cell_no || '').toLowerCase().includes(q) ||
      (st.designation || '').toLowerCase().includes(q)
    ).slice(0, 6);

    const regHits = visReg.filter(r =>
      (r.student_name || '').toLowerCase().includes(q) ||
      (r.father_name || '').toLowerCase().includes(q) ||
      (r.enrl_no || '').toLowerCase().includes(q) ||
      (r.form_b || '').toLowerCase().includes(q) ||
      (r.parent_phone || '').toLowerCase().includes(q)
    ).slice(0, 6);

    const mockHits = visMock.filter(m =>
      (m.student_name || '').toLowerCase().includes(q) ||
      (m.father_name || '').toLowerCase().includes(q) ||
      (m.roll_no || '').toLowerCase().includes(q) ||
      (m.b_form || '').toLowerCase().includes(q)
    ).slice(0, 4);

    const total = schHits.length + stfHits.length + regHits.length + mockHits.length;
    if (total === 0) {
      box.innerHTML = `<div class="p-4 text-center text-xs text-slate-500">No matches found for "<strong>${escapeHtml(rawQ)}</strong>"</div>`;
      box.classList.remove('hidden');
      return;
    }

    let html = '';
    if (schHits.length) {
      html += `<div class="px-3 py-1.5 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">Schools (${schHits.length})</div>`;
      html += schHits.map(s => `
        <button type="button" data-gs-school="${s.id}" class="w-full text-left px-3 py-2 hover:bg-emerald-50 flex items-center justify-between gap-2 border-b border-slate-100 text-xs">
          <div class="min-w-0">
            <div class="font-bold text-slate-900 truncate">${escapeHtml(s.school_name)}</div>
            <div class="text-[10px] text-slate-500 truncate">EMIS: ${escapeHtml(s.emis_code)} • Head: ${escapeHtml(s.head_name || '-')}</div>
          </div>
          <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0">360° Sheet</span>
        </button>
      `).join('');
    }
    if (stfHits.length) {
      html += `<div class="px-3 py-1.5 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">Staff Directory (${stfHits.length})</div>`;
      html += stfHits.map(st => {
        const sch = getSchoolById(st.school_id);
        return `
          <button type="button" data-gs-staff="${st.id}" class="w-full text-left px-3 py-2 hover:bg-blue-50 flex items-center justify-between gap-2 border-b border-slate-100 text-xs">
            <div class="min-w-0">
              <div class="font-bold text-slate-900 truncate">${escapeHtml(st.name)} <span class="font-normal text-slate-500">(${escapeHtml(st.designation || st.group)})</span></div>
              <div class="text-[10px] text-slate-500 truncate">CNIC: ${escapeHtml(st.cnic || '-')} • ${escapeHtml(sch?.school_name || '')}</div>
            </div>
            <span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold shrink-0">Open Staff</span>
          </button>
        `;
      }).join('');
    }
    if (regHits.length) {
      html += `<div class="px-3 py-1.5 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">Student Registry — SIS (${regHits.length})</div>`;
      html += regHits.map(r => {
        const sch = getSchoolById(r.school_id);
        return `
          <button type="button" data-gs-reg="${r.id}" class="w-full text-left px-3 py-2 hover:bg-teal-50 flex items-center justify-between gap-2 border-b border-slate-100 text-xs">
            <div class="min-w-0">
              <div class="font-bold text-slate-900 truncate">${escapeHtml(r.student_name)} <span class="font-normal text-slate-500">s/d/o ${escapeHtml(r.father_name || '-')}</span></div>
              <div class="text-[10px] text-slate-500 truncate">Class ${escapeHtml(r.class_name || '-')} • Enrl: ${escapeHtml(r.enrl_no || '-')} • ${escapeHtml(sch?.school_name || '')}</div>
            </div>
            <span class="px-2 py-0.5 rounded bg-teal-100 text-teal-800 text-[10px] font-bold shrink-0">Edit SIS</span>
          </button>
        `;
      }).join('');
    }
    if (mockHits.length) {
      html += `<div class="px-3 py-1.5 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">Mock Exam Results (${mockHits.length})</div>`;
      html += mockHits.map(m => {
        const sch = getSchoolById(m.school_id);
        return `
          <button type="button" data-gs-mock="${m.id}" class="w-full text-left px-3 py-2 hover:bg-amber-50 flex items-center justify-between gap-2 border-b border-slate-100 text-xs">
            <div class="min-w-0">
              <div class="font-bold text-slate-900 truncate">${escapeHtml(m.student_name)} <span class="font-normal text-slate-500">(Roll: ${escapeHtml(m.roll_no || '-')})</span></div>
              <div class="text-[10px] text-slate-500 truncate">${escapeHtml(m.class_name || '')} ${escapeHtml(m.exam_phase || '')} • ${escapeHtml(sch?.school_name || '')}</div>
            </div>
            <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold shrink-0">Mock Exam</span>
          </button>
        `;
      }).join('');
    }

    box.innerHTML = html;
    box.classList.remove('hidden');

    box.querySelectorAll('[data-gs-school]').forEach(btn => btn.addEventListener('click', () => {
      hideBox(); inp.value = '';
      if (typeof openSchool360Modal === 'function') openSchool360Modal(btn.dataset.gsSchool);
      else navigateTo('schools');
    }));
    box.querySelectorAll('[data-gs-staff]').forEach(btn => btn.addEventListener('click', () => {
      hideBox(); inp.value = '';
      if (typeof openStaffModal === 'function') openStaffModal(btn.dataset.gsStaff);
      else navigateTo('staff');
    }));
    box.querySelectorAll('[data-gs-reg]').forEach(btn => btn.addEventListener('click', () => {
      hideBox(); inp.value = '';
      if (typeof openRegistryStudentModal === 'function') openRegistryStudentModal(btn.dataset.gsReg);
      else navigateTo('registry');
    }));
    box.querySelectorAll('[data-gs-mock]').forEach(btn => btn.addEventListener('click', () => {
      hideBox(); inp.value = '';
      const rec = (state.students || []).find(x => x.id === btn.dataset.gsMock);
      navigateTo('students');
      if (rec && typeof openStudentModal === 'function') setTimeout(() => openStudentModal(rec.id), 120);
    }));
  }

  pairs.forEach(({ wrap, inp, box, isMobile }) => {
    let timer = null;
    inp.addEventListener('input', e => {
      clearTimeout(timer);
      timer = setTimeout(() => renderResultsInto(e.target.value, inp, box, isMobile), 140);
    });
    inp.addEventListener('focus', () => {
      if (inp.value.trim().length >= 2) renderResultsInto(inp.value, inp, box, isMobile);
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        box.classList.add('hidden');
        if (isMobile && mobDrawer) mobDrawer.classList.add('hidden');
        inp.blur();
      }
    });
    document.addEventListener('click', e => {
      if (wrap && !wrap.contains(e.target) && (!mobBtn || !mobBtn.contains(e.target))) {
        box.classList.add('hidden');
      }
    });
  });
}
