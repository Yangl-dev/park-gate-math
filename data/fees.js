/*
 * Fee data for the calculator, the fee table and the explainer pages.
 *
 * Every number and every quote lives in this one file.
 * Each item carries "src": a key into SOURCES, which gives the official page,
 * the "Last updated" line printed on that page, and the date we read it.
 *
 * To update: re-read the official page, change the number or the quote here,
 * change "updated" and "checked" on that source, then rebuild the site.
 */
(function (root) {
  "use strict";

  var CHECKED = "2026-12-23";

  function park(code, updated) {
    return {
      url: "https://www.nps.gov/" + code + "/planyourvisit/fees.htm",
      org: "nps",
      updated: updated,
      checked: CHECKED
    };
  }

  /* updated: the "Last updated" text as printed on the page; null when the page prints none. */
  var SOURCES = {
    nps_nonres: { url: "https://www.nps.gov/aboutus/nonresident-fees.htm", org: "nps", updated: "December 8, 2026", checked: CHECKED },
    nps_tours: { url: "https://www.nps.gov/aboutus/commercial-tours-and-nonresident-fees.htm", org: "nps", updated: "December 8, 2026", checked: CHECKED },
    nps_rbct: { url: "https://www.nps.gov/subjects/cua/road-based-commercial-tour-cuas.htm", org: "nps", updated: "October 7, 2026", checked: CHECKED },
    nps_feelist: { url: "https://www.nps.gov/aboutus/entrance-fee-prices.htm", org: "nps", updated: "January 1, 2026", checked: CHECKED },
    recgov_pass: { url: "https://www.recreation.gov/pass/", org: "recgov", updated: null, checked: CHECKED },
    recgov_nonres: { url: "https://www.recreation.gov/interagency-pass/types/nonresident", org: "recgov", updated: null, checked: CHECKED },
    recgov_res: { url: "https://www.recreation.gov/interagency-pass/types/resident", org: "recgov", updated: null, checked: CHECKED },
    usgs_faq: { url: "https://store.usgs.gov/frequent-questions", org: "usgs", updated: null, checked: CHECKED },

    acad_fees: park("acad", "November 17, 2026"),
    brca_fees: park("brca", "May 14, 2026"),
    ever_fees: park("ever", "July 22, 2025"),
    glac_fees: park("glac", "February 24, 2026"),
    grca_fees: park("grca", "July 20, 2026"),
    grte_fees: park("grte", "June 30, 2026"),
    romo_fees: park("romo", "December 9, 2025"),
    seki_fees: park("seki", "April 17, 2026"),
    yell_fees: park("yell", "June 16, 2026"),
    yose_fees: park("yose", "January 9, 2026"),
    zion_fees: park("zion", "June 6, 2026"),

    acad_biz: { url: "https://www.nps.gov/acad/getinvolved/dobusinesswithus.htm", org: "nps", updated: "March 27, 2026", checked: CHECKED },
    brca_cua: { url: "https://www.nps.gov/brca/getinvolved/commercial-use-authorizations.htm", org: "nps", updated: "November 6, 2026", checked: CHECKED },
    grca_tours: { url: "https://www.nps.gov/grca/planyourvisit/com_tour_fees.htm", org: "nps", updated: "August 16, 2023", checked: CHECKED },
    grte_tours: { url: "https://www.nps.gov/grte/planyourvisit/commercial-group-tours.htm", org: "nps", updated: "July 9, 2026", checked: CHECKED },
    zion_tours: { url: "https://www.nps.gov/zion/planyourvisit/commercial-tours.htm", org: "nps", updated: "May 28, 2026", checked: CHECKED }
  };

  /* Short verbatim quotes from the official pages. Keys match the checklist kept with the project. */
  var QUOTES = {
    G1: { src: "nps_nonres", text: "a nonresident fee that will be charged to each non-U.S. resident aged 16 and older that visits any of 11 of the most visited national parks: Acadia, Bryce Canyon, Everglades, Glacier, Grand Canyon, Grand Teton, Rocky Mountain, Sequoia & Kings Canyon, Yellowstone, Yosemite, and Zion." },
    G2: { src: "nps_nonres", text: "Non-U.S. residents will pay the standard entrance fee at each of these parks, plus a $100 fee per person aged 16 or older." },
    G3: { src: "nps_nonres", text: "Each non-U.S. resident aged 16 and over will be charged the $100 nonresident fee. This is a per-person fee." },
    G4: { src: "nps_nonres", text: "To purchase an America the Beautiful Resident Annual Pass, a visitor will need to show proof of U.S. citizenship or residency. Acceptable documents include a U.S. Passport, U.S. government (state or territory)-issued driver's license or state ID, or Permanent Resident card (\"green card\")." },
    G5: { src: "nps_nonres", text: "Purchasers will show a photo ID at time of use (which is the current practice for all annual passes). If the purchaser is not eligible for the resident pass, they will be asked to upgrade to the non-resident pass." },
    G6: { src: "nps_nonres", text: "U.S. residents will be able to purchase an annual pass for $80. Nonresidents will be able to purchase an annual pass for $250." },
    G7: { src: "nps_nonres", text: "The $250 pass covers the entire vehicle, or 2 motorcycles, or the passholder plus three additional adults in their party (where per-person rather than per-vehicle fees are charged)." },
    G8: { src: "nps_nonres", text: "Regardless of the year issued, all valid America the Beautiful Passes and park-specific annual passes will cover entrance fees and nonresident fees for the pass holder and passengers in a private vehicle or on two motorcycles. At sites that charge per person, all valid America the Beautiful Passes and park-specific annual passes will cover entrance fees and nonresident fees for the pass holder and three additional adults." },
    G8Q: { src: "nps_nonres", text: "Will nonresidents traveling with a pass holder carrying any America the Beautiful Pass or park-specific annual pass need to pay entrance fees and nonresident fees?" },
    G9: { src: "nps_nonres", text: "Fee free days generally allow free entrance to all park visitors. Beginning in 2026, fee free days at national parks will only be for U.S. residents. Non-U.S. residents will have to pay the entrance fee and nonresident fee as normal." },

    T1: { src: "nps_tours", text: "Nonresident fees are applicable to any non-U.S. residents entering the 11 national parks where these fees are charged. This includes nonresidents entering as part of a commercial tour group." },
    T2: { src: "nps_tours", text: "The $250 America the Beautiful Non-Resident Annual Pass remains available to nonresident visitors for private recreational travel but may not be used to waive the $100 nonresident fee on road-based commercial tours." },
    T3: { src: "nps_tours", text: "The pass covers entrance fees and nonresident fees for the pass holder and accompanying passengers in a private vehicle or on two motorcycles. The pass covers entrance fees and nonresident fees for the pass holder and three additional people aged 16 and older where fees are charged per person." },
    T4: { src: "nps_tours", text: "Starting Jan. 1, 2027, tour participants entering parks as a part of a road-based commercial tour cannot use an America the Beautiful Pass to waive the per-person nonresident fee. This includes tour companies operating in a park under a road-based commercial tour commercial use authorization (CUA)." },
    T5: { src: "nps_tours", text: "Road-based Commercial Tour CUAs pay entrance fees based on vehicle size. All other types of CUAs pay per-person entrance fees and annual and lifetime passes are accepted. Those passes cover the pass holder and up to three additional visitors." },
    T6: { src: "nps_tours", text: "Children aged 15 and younger are not charged entrance fees or the nonresident fee when entering a park." },
    T7: { src: "nps_tours", text: "Commercial tour companies and commercial use authorization (CUA) companies will be expected to know the number of nonresidents in their group prior to entering a park so they can provide this information to the fee collector." },

    C1: { src: "nps_rbct", text: "One or more persons traveling within a single 16+ passenger capacity vehicle on an improved roadway on an itinerary sold for leisure/recreational/educational purposes." },
    C3: { src: "nps_rbct", text: "All other types of CUAs, including CUAs issued to road-based tour providers that use under 16 passenger capacity vehicles, pay per-person entrance fees and annual and lifetime passes are accepted. Those passes cover the passholder and up to 3 additional visitors." },

    L1: { src: "nps_feelist", text: "Vehicle and motorcycle passengers don't need a separate pass." },

    R1: { src: "recgov_pass", text: "Each America the Beautiful Pass is issued to one person (the pass holder) who must be present, with valid photo identification, each time the pass is used." },
    R2: { src: "recgov_pass", text: "For locations or areas that charge fees per vehicle, an America the Beautiful Pass admits the pass holder and passengers in one non-commercial vehicle, or up to two motorcycles." },
    R3: { src: "recgov_pass", text: "For locations or areas that charge fees per person, an America the Beautiful Pass admits the pass holder plus 3 adults (16 and older), not to exceed 4 adults." },
    R4: { src: "recgov_nonres", text: "Anyone may purchase the $250 Non-Resident Annual Pass but it is intended for non-residents." },
    R4B: { src: "recgov_nonres", text: "Valid for 12 months, from purchase date through end of the same month in the following year" },
    R5: { src: "recgov_nonres", text: "If visiting any of the 11 national parks that charge a $100 non-resident fee, the Non-Resident Annual Pass covers the non-resident fee for those admitted with the pass" },
    R6: { src: "recgov_nonres", text: "That name must match the ID presented upon pass use." },
    R7: { src: "recgov_res", text: "The pass holder must be present with one of the following forms of photo identification each time the pass is used." },
    R7A: { src: "recgov_res", text: "Driver's License or Identification Card (Issued by U.S. state or territory only)" },
    R7B: { src: "recgov_res", text: "U.S. Passport (book or card)" },
    R7C: { src: "recgov_res", text: "Permanent Resident Card (\"Green Card\")" },
    R8: { src: "recgov_pass", text: "The America the Beautiful Pass does not cover expanded amenity fees such as camping, parking, special tours, special permits, or ferries." },

    U1: { src: "usgs_faq", text: "It also does not cover any non-resident fees." },
    U1Q: { src: "usgs_faq", text: "What is NOT covered by the Resident Annual Pass?" },
    U2: { src: "usgs_faq", text: "the pass holder must show photo identification (issued by an authorized U.S. agency) that demonstrates U.S. citizenship or residency. This ID could include: A U.S. State or Territory issued Driver's License, Identification, a U.S. Passport or Passport Card, or a Permanent Resident Card (Green Card)." },
    U3: { src: "usgs_faq", text: "Each Resident Annual Pass admits the pass holder and passengers in a non-commercial vehicle at per-vehicle fee areas; and pass holder + 3 adults, not to exceed 4 adults, where per-person fees are charged." },
    U4: { src: "usgs_faq", text: "Only the vehicle with the pass holder is covered." },
    U6: { src: "usgs_faq", text: "The pass will also cover the non-resident fee for the pass holder and three additional people aged 16 and over when they are traveling as part of a commercial tour group." },
    U7: { src: "usgs_faq", text: "Anyone can purchase this pass, though it is intended for non-U.S. residents." },

    P1: { src: "yose_fees", text: "Non-US residents (16 and over) must pay an additional $100 per person fee unless admitted with an Annual or America the Beautiful Pass." },
    P3: { src: "glac_fees", text: "Each non-US resident aged 16 and older visiting Glacier National Park must pay a $100 nonresident fee (in addition to the standard entrance fee), unless admitted with an Annual or America the Beautiful Pass. This includes nonresidents entering as part of a commercial tour group, commercial use authorization (CUA) group, or concessioner tour group." },
    P4T: { src: "zion_fees", text: "2027 Free Entrance Days in the National Parks" },
    P4: { src: "zion_fees", text: "All National Park Service sites that charge an entrance fee will offer free admission to everyone (other fees, including timed entry or reservation fees, may apply)." },
    P5: { src: "yose_fees", text: "Passholders must show valid photo identification (ID) with each pass." },
    P6: { src: "yell_fees", text: "Admits up to 2 private, non-commercial motorcycles with up to 4 total passengers." },
    P7: { src: "yose_fees", text: "If you enter the park on a bicycle or on foot and are at least 16 years old, you need your own entrance pass. Children under the age of 16 don't need an entrance pass." },
    P8: { src: "yose_fees", text: "If you enter the park in a motorized vehicle, your entrance pass covers both you and your passengers. Your passengers do not need a separate pass." },
    P9: { src: "yose_fees", text: "US citizens and residents" },

    YOSE_PASS: { src: "yose_fees", text: "Annual pass providing free entrance to Yosemite for 12 months from the date of purchase for US citizens and permanent residents." },
    YOSE_VEH: { src: "yose_fees", text: "This fee covers the vehicle and everyone inside of it. Per-person nonresident fees still apply." },
    GRCA_PASS: { src: "grca_fees", text: "Available to the general public for purchase for unlimited visits to Grand Canyon National Park only." },
    GLAC_WINTER: { src: "glac_fees", text: "Winter Rate - $25.00, November 1 to April 30" },
    ROMO_1DAY: { src: "romo_fees", text: "This pass is valid for one private vehicle to enter RMNP for one day only." },
    SEKI_BOTH: { src: "seki_fees", text: "This pass is valid for 1-7 days and includes everyone traveling in a single vehicle for Sequoia & Kings Canyon National Parks and Hume Lake District of Sequoia National Forest/Giant Sequoia National Monument." },
    GRTE_YELL: { src: "grte_fees", text: "Visitors traveling to or from Yellowstone National Park through Grand Teton National Park must pay a separate entrance fee." },
    YELL_HOLDER: { src: "yell_fees", text: "For all annual passes, the pass holder must be present with identification for entry into Yellowstone National Park." },
    ACAD_HOLDER: { src: "acad_fees", text: "Passes are non-transferable and passholder must be present." },

    ZION_T: { src: "zion_tours", text: "Nonresidents who have an America the Beautiful Non-Resident Annual Pass will not be charged the individual nonresident fee when entering one of the nonresident fee parks either privately or as part of a commercial group. The pass will also cover the nonresident fees for three additional adults in the pass holder's party." },
    ACAD_T: { src: "acad_biz", text: "America the Beautiful passes, such as Non-Resident Annual Pass, covers the non-resident fee for the pass holder and three additional non-residents aged 16 and older when they are part of a commercial group." },
    BRCA_T: { src: "brca_cua", text: "Road Based Commercial Tour CUAs will pay the commercial vehicle rate that corresponds to their vehicle size. Non-resident fees also apply, and passes can be used for non-resident fees." },
    GRCA_T1: { src: "grca_fees", text: "Vehicles with capacity of 1-25: will be charged a Flat Fee of $8.00 per person. Those age 15 and under will be exempt from payment of fees." },
    GRCA_T2: { src: "grca_fees", text: "Vehicles with capacity of 26 or greater: will be charged a flat fee of $300.00." },
    ROMO_T: { src: "romo_fees", text: "Annual and lifetime passes may not be used to pay for commercial tours." },
    GRCA_NOPASS: { src: "grca_fees", text: "No Golden Eagle, Golden Age, Golden Access, Grand Canyon Park Passes, or America the Beautiful – National Parks and Federal Recreational Lands Passes, will be accepted and there are no exemptions for age." },
    GRTE_T: { src: "grte_tours", text: "Visitor passes cannot be applied to the commercial group tour entrance fee." },
    YOSE_CG: { src: "yose_fees", text: "The fee is $20 per person for any resident 16 years or older. For any nonresident the fee is $100 per person for anyone 16 years or older. This fee is valid for seven consecutive days." },
    SEKI_CG: { src: "seki_fees", text: "The fee is $20 per person for any resident 16 years or older. For any nonresident the fee is $100 per person for anyone 16 years or older. This fee is valid for seven consecutive days." },
    ZION_NOPASS: { src: "zion_tours", text: "Possession of an annual or lifetime pass or the ages of the passengers does not affect the price charged." },
    ZION_CGPASS: { src: "zion_fees", text: "Passengers can use valid weekly, annual, lifetime, or appreciation passes." },
    GLAC_GROUP: { src: "glac_fees", text: "This is a per person entrance fee for a visitor traveling on foot, bicycle, or for individuals traveling together in a vehicle as a non-commercial, organized group." },
    ROMO_GROUP: { src: "romo_fees", text: "This park entrance fee is for individuals, walk-ins, bicycles, and non-commercial groups to enter RMNP for 7 consecutive days." },
    SEKI_GROUP: { src: "seki_fees", text: "Non-commercial groups traveling in vehicles that have a capacity of up to 15 passengers pay a $35 vehicle entrance fee or use a park pass." },
    GRCA_GROUP: { src: "grca_fees", text: "Organized Non-commercial Groups in vehicles with a manufacture's designed capacity of 16 or less are charged the $35.00 vehicle permit or a fee of $8.00 per person in vehicles with a manufacture's designed capacity of 16 or greater." },
    CASH: { src: "yose_fees", text: "This park does not accept cash." },
    ZION_CASH: { src: "zion_fees", text: "Payment using a credit or debit card is preferred. Cash is also accepted." },
    YELL_NORECEIPT: { src: "yell_fees", text: "We cannot look up information if your pass is lost or stolen and cannot accept receipts or pictures of the pass in lieu of the actual pass." },
    NORECEIPT: { src: "yose_fees", text: "Order receipts may not be used in place of a physical pass." },
    T8: { src: "nps_tours", text: "If needed, the tour operator can also add applicable nonresident fees to the pass purchase." },
    R7V: { src: "recgov_res", text: "The Annual Pass is valid for 12 months, from purchase date through end of the same month in the following year." },
    GRCA_FREE: { src: "grca_tours", text: "Yes. All park entrance fees, including commercial tour entrance fees and transportation entrance fees, will be waived on Free Entrance Days in the National Parks." },
    NPS_START: { src: "nps_rbct", text: "Beginning January 1, 2026, all nonresidents age 16 and older are subject to nonresident fees in addition to the regular entrance fee at 11 of the most visited national parks." }
  };

  var RULES = {
    nonresidentFee: { amount: 100, minAge: 16, src: "nps_nonres", quote: "G2" },
    childMaxAge: { age: 15, src: "nps_tours", quote: "T6" },
    nonresidentPass: { price: 250, src: "nps_nonres", quote: "G6" },
    residentPass: { price: 80, src: "nps_nonres", quote: "G6" },
    /* One pass: one private vehicle, or two motorcycles, or the holder plus three more adults. */
    passAdultsWherePerPerson: { count: 4, src: "nps_nonres", quote: "G7" },
    passMotorcycles: { count: 2, src: "nps_nonres", quote: "G7" },
    /* One motorcycle entrance pass admits up to 2 motorcycles (wording on all 11 park fee pages). */
    motorcyclesPerEntrancePass: { count: 2, people: 4, src: "yell_fees", quote: "P6" },
    privateVehicleMaxSeats: { count: 15, src: "yose_fees" },
    /* From this date a road-based commercial tour cannot use a pass to waive the nonresident fee. */
    tourRuleStart: { date: "2027-01-01", src: "nps_tours", quote: "T4" },
    freeDays: {
      year: 2027,
      src: "zion_fees",
      quote: "P4",
      dates: [
        { date: "2027-02-15", en: "Presidents Day (Washington's Birthday)", zh: "总统日（华盛顿诞辰）" },
        { date: "2027-06-14", en: "Flag Day and President Trump's birthday", zh: "国旗日暨特朗普总统生日" },
        { date: "2027-08-25", en: "National Park Service birthday", zh: "国家公园管理局成立纪念日" },
        { date: "2027-10-27", en: "Theodore Roosevelt's birthday", zh: "西奥多·罗斯福诞辰" },
        { date: "2027-11-11", en: "Veterans Day", zh: "退伍军人节" }
      ]
    }
  };

  /*
   * Parks. vehicle / motorcycle / person: the standard entrance pass, valid 7 days
   * unless "oneDay" says otherwise. parkPass: the park's own annual pass (listed on
   * every one of the 11 pages as available to "US citizens and residents").
   * tour: what the park page lists for commercial tour vehicles by seat count
   * (paid by the tour operator). null means the page lists nothing for that size.
   */
  var PARKS = [
    {
      id: "acad", en: "Acadia", zh: "阿卡迪亚", state: "Maine", src: "acad_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      tour: {
        src: ["acad_biz"],
        s1_6: { en: "$25 plus $20 per passenger aged 16 or older, capped at $50", zh: "25 美元，另加每位 16 岁以上乘客 20 美元，最多 50 美元" },
        s7_15: { en: "$50", zh: "50 美元" },
        s16_25: { en: "$60", zh: "60 美元" },
        s26: { en: "$150", zh: "150 美元" }
      }
    },
    {
      id: "brca", en: "Bryce Canyon", zh: "布莱斯峡谷", state: "Utah", src: "brca_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      tour: {
        src: ["brca_fees", "brca_cua"],
        s1_6: { en: "$20 per person aged 16 or older (listed as “Activity Based”)", zh: "每位 16 岁以上 20 美元（页面写 “Activity Based”）" },
        s7_15: { en: "$20 per person aged 16 or older (listed as “Activity Based”)", zh: "每位 16 岁以上 20 美元（页面写 “Activity Based”）" },
        s16_25: { en: "$60", zh: "60 美元" },
        s26: { en: "$150", zh: "150 美元" }
      }
    },
    {
      id: "ever", en: "Everglades", zh: "大沼泽地", state: "Florida", src: "ever_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      tour: {
        src: ["ever_fees"],
        s1_6: null,
        s7_15: { en: "$125", zh: "125 美元" },
        s16_25: { en: "$200", zh: "200 美元" },
        s26: { en: "$300", zh: "300 美元" }
      }
    },
    {
      id: "glac", en: "Glacier", zh: "冰川", state: "Montana", src: "glac_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      /* Winter rate applies from November 1 to April 30 (month-day, inclusive). */
      winter: { from: "11-01", to: "04-30", vehicle: 25, motorcycle: 20, person: 15 },
      tour: {
        src: ["glac_fees"],
        s1_6: { en: "$25 plus $20 per person aged 16 or older", zh: "25 美元，另加每位 16 岁以上 20 美元" },
        s7_15: { en: "$75", zh: "75 美元" },
        s16_25: { en: "$100", zh: "100 美元" },
        s26: { en: "$200", zh: "200 美元" }
      }
    },
    {
      id: "grca", en: "Grand Canyon", zh: "大峡谷", state: "Arizona", src: "grca_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      tour: {
        src: ["grca_fees", "grca_tours"],
        s1_6: { en: "$8 per person; age 15 and under exempt", zh: "每人 8 美元，15 岁以下免" },
        s7_15: { en: "$8 per person; age 15 and under exempt", zh: "每人 8 美元，15 岁以下免" },
        s16_25: { en: "$8 per person; age 15 and under exempt", zh: "每人 8 美元，15 岁以下免" },
        s26: { en: "$300", zh: "300 美元" }
      }
    },
    {
      id: "grte", en: "Grand Teton", zh: "大提顿", state: "Wyoming", src: "grte_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      tour: {
        src: ["grte_fees", "grte_tours"],
        s1_6: { en: "$25 plus $20 per person", zh: "25 美元，另加每人 20 美元" },
        s7_15: { en: "$125", zh: "125 美元" },
        s16_25: { en: "$200", zh: "200 美元" },
        s26: { en: "$300", zh: "300 美元" }
      }
    },
    {
      id: "romo", en: "Rocky Mountain", zh: "落基山", state: "Colorado", src: "romo_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      /* Rocky Mountain also sells a 1-day entrance pass. */
      oneDay: { vehicle: 30, motorcycle: 25, person: 15 },
      tour: {
        src: ["romo_fees"],
        s1_6: { en: "$25", zh: "25 美元" },
        s7_15: { en: "$75", zh: "75 美元" },
        s16_25: { en: "$100", zh: "100 美元" },
        s26: { en: "$200", zh: "200 美元" }
      }
    },
    {
      id: "seki", en: "Sequoia & Kings Canyon", zh: "红杉和国王峡谷", state: "California", src: "seki_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      tour: {
        src: ["seki_fees"],
        s1_6: { en: "Not listed by seat count. The page lists “Commercial Group (Per Person)” at $20.", zh: "没按座位数列。页面另列 “Commercial Group (Per Person)” 20 美元。" },
        s7_15: { en: "Not listed by seat count. The page lists “Commercial Group (Per Person)” at $20.", zh: "没按座位数列。页面另列 “Commercial Group (Per Person)” 20 美元。" },
        s16_25: { en: "$100", zh: "100 美元" },
        s26: { en: "$200", zh: "200 美元" }
      }
    },
    {
      id: "yell", en: "Yellowstone", zh: "黄石", state: "Wyoming, Montana, Idaho", src: "yell_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      tour: {
        src: ["yell_fees"],
        s1_6: { en: "$25 plus $20 per person", zh: "25 美元，另加每人 20 美元" },
        s7_15: { en: "$125", zh: "125 美元" },
        s16_25: { en: "$200", zh: "200 美元" },
        s26: { en: "$300", zh: "300 美元" }
      }
    },
    {
      id: "yose", en: "Yosemite", zh: "优胜美地", state: "California", src: "yose_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      tour: {
        src: ["yose_fees"],
        s1_6: { en: "Not listed by seat count. The page lists “Commercial Group (Per Person)” at $20.", zh: "没按座位数列。页面另列 “Commercial Group (Per Person)” 20 美元。" },
        s7_15: { en: "Not listed by seat count. The page lists “Commercial Group (Per Person)” at $20.", zh: "没按座位数列。页面另列 “Commercial Group (Per Person)” 20 美元。" },
        s16_25: { en: "$200", zh: "200 美元" },
        s26: { en: "$300", zh: "300 美元" }
      }
    },
    {
      id: "zion", en: "Zion", zh: "锡安", state: "Utah", src: "zion_fees",
      vehicle: 35, motorcycle: 30, person: 20, parkPass: 70,
      tour: {
        src: ["zion_fees", "zion_tours"],
        s1_6: { en: "$35 plus $20 per passenger, capped at $70", zh: "35 美元，另加每位乘客 20 美元，最多 70 美元" },
        s7_15: { en: "$70", zh: "70 美元" },
        s16_25: { en: "$80", zh: "80 美元" },
        s26: { en: "$190", zh: "190 美元" }
      }
    }
  ];

  var DATA = { checked: CHECKED, sources: SOURCES, quotes: QUOTES, rules: RULES, parks: PARKS };

  if (typeof module !== "undefined" && module.exports) { module.exports = DATA; }
  if (root) { root.PFC_DATA = DATA; }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
