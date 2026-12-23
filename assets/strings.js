/*
 * All calculator text, English and Simplified Chinese.
 * Plain strings, or small functions when a number changes the wording.
 * No DOM here, so the build script and the tests can load this file too.
 */
(function (root) {
  "use strict";

  var MONTHS = ["January", "February", "March", "April", "May", "June", "July",
                "August", "September", "October", "November", "December"];

  function n(x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function usd(x) { return "$" + n(x); }
  function pl(x, one, many) { return x + " " + (x === 1 ? one : many); }

  /* "2027-07-10" -> "July 10, 2027" / "2027 年 7 月 10 日" */
  function dateEn(iso) {
    var p = iso.split("-");
    return MONTHS[+p[1] - 1] + " " + (+p[2]) + ", " + p[0];
  }
  function dateZh(iso) {
    var p = iso.split("-");
    return p[0] + " 年 " + (+p[1]) + " 月 " + (+p[2]) + " 日";
  }
  /* "December 8, 2026" (as printed on an official page) -> "2026-12-08" */
  function isoFromPrinted(s) {
    var m = /^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/.exec(s || "");
    if (!m) { return null; }
    var mi = MONTHS.indexOf(m[1]);
    if (mi === -1) { return null; }
    return m[3] + "-" + ("0" + (mi + 1)).slice(-2) + "-" + ("0" + m[2]).slice(-2);
  }

  /* Said whenever nobody in the party is entered as a non-US resident aged 16 or older. */
  var NO_NONRES_EN = "Going by what you entered, everyone aged 16 or older in your party is a US resident, so the $100 fee does not apply. Bring a document that shows it for each of them: see the note on documents below. ";
  var NO_NONRES_ZH = "照你填的，16 岁以上的都是美国居民，不用交那 100 美元。每个人都要带上能证明是美国公民或居民的证件，见下面关于证件的说明。";
  /* Goes after "bring the pass itself, not a receipt or a picture". From the answer on using a digital pass
     on Recreation.gov's pages for both annual passes. */
  var DIGITAL_EN = " For a digital pass, Recreation.gov's pass page lists three ways to show it: in the Recreation.gov app, in a phone wallet, or printed from the PDF.";
  var DIGITAL_ZH = "数字年票怎么出示，Recreation.gov 的年票页列了三种：在它的应用里打开，存进手机钱包，或者把 PDF 打印出来。";
  function glacier(d) {
    for (var i = 0; i < d.parks.length; i++) { if (d.parks[i].id === "glac") { return d.parks[i]; } }
    return null;
  }

  var EN = {
    code: "en",
    htmlLang: "en",
    usd: usd,
    date: dateEn,
    parkName: function (p) { return p.en; },
    parkLong: function (p) { return p.en; },
    listJoin: ", ",

    org: { nps: "nps.gov", recgov: "recreation.gov", usgs: "store.usgs.gov" },
    srcTitle: {
      nps_nonres: "National Park Service: nonresident fees FAQ",
      nps_tours: "National Park Service: commercial tours and nonresident fees FAQ",
      nps_rbct: "National Park Service: road-based commercial tour permits",
      nps_feelist: "National Park Service: entrance fees by park",
      recgov_pass: "Recreation.gov: pass overview",
      recgov_nonres: "Recreation.gov: Non-Resident Annual Pass",
      recgov_res: "Recreation.gov: Resident Annual Pass",
      usgs_faq: "USGS Store: pass questions and answers",
      acad_fees: "Acadia: fees page",
      brca_fees: "Bryce Canyon: fees page",
      ever_fees: "Everglades: fees page",
      glac_fees: "Glacier: fees page",
      grca_fees: "Grand Canyon: fees page",
      grte_fees: "Grand Teton: fees page",
      romo_fees: "Rocky Mountain: fees page",
      seki_fees: "Sequoia & Kings Canyon: fees page",
      yell_fees: "Yellowstone: fees page",
      yose_fees: "Yosemite: fees page",
      zion_fees: "Zion: fees page",
      acad_biz: "Acadia: commercial services page",
      brca_cua: "Bryce Canyon: commercial use authorizations page",
      grca_tours: "Grand Canyon: commercial tour fees page",
      grte_tours: "Grand Teton: commercial group tours page",
      zion_tours: "Zion: commercial tours page"
    },
    srcMeta: function (s) {
      return (s.updated ? "page updated " + s.updated : "no date on the page") +
             "; checked " + dateEn(s.checked);
    },
    srcWord: "Source",
    quoteFrom: "Official wording",

    form: {
      title: "Your trip",
      s1: "Who is coming",
      nonres: "Non-US residents aged 16 or older",
      nonresHint: "Each pays $100 at each park, on top of the entrance fee.",
      res: "US residents aged 16 or older",
      resHint: "They pay the entrance fee only. Who counts is shown by documents.",
      resLink: "Which documents count",
      kids: "Children aged 15 or younger",
      kidsHint: "No entrance fee and no nonresident fee.",
      fewer: "One fewer",
      more: "One more",
      s2: "Which parks",
      parksHint: "These eleven parks charge the nonresident fee. Each park counts once.",
      romo: "Rocky Mountain entrance pass",
      romo7: "7 days",
      romo1: "1 day",
      s3: "How you enter",
      mode: {
        vehicle: ["Private car, RV or van", "One fee per vehicle covers everyone inside. Up to 15 seats."],
        motorcycle: ["Motorcycle", "One motorcycle pass admits up to two motorcycles."],
        person: ["On foot or by bicycle", "One fee for each person aged 16 or older."],
        tour: ["Road-based commercial tour", "A coach or bus tour sold by a tour company. The company pays the entrance fee by vehicle size."],
        guided: ["Other guided activity", "A guided hike, bike trip or similar. Fees are per person, and an annual pass may not be accepted. A tour in a small vehicle may belong here: ask your operator."]
      },
      vehCount: { vehicle: "Number of vehicles", motorcycle: "Number of motorcycles" },
      s4: "When",
      date: "Date you enter the first park",
      dateHint: "Glacier costs less from November 1 to April 30. With two or more parks it is counted at the regular price, because this date is for the first park. The national FAQ on tours sets a new rule from January 1, 2027.",
      s5: "Annual passes already in your party",
      held: {
        none: "None",
        resident: "A US resident travelling with us holds the $80 Resident Annual Pass, and it will not have expired on the days we visit",
        nonresident: "One of us holds the $250 Non-Resident Annual Pass, and it will not have expired on the days we visit"
      },
      submit: "Calculate",
      noscript: "The calculator needs JavaScript. The fee table works without it."
    },

    err: {
      counts: "Use whole numbers from 0 to 99 for the people.",
      noAdults: "Add at least one person aged 16 or older.",
      noParks: "Pick at least one park.",
      unknownPark: "Pick parks from the list.",
      mode: "Choose how you enter.",
      heldPass: "Choose one of the pass options.",
      vehicles: "Enter at least one vehicle (up to 50).",
      moreVehiclesThanAdults: "There are more vehicles than people aged 16 or older. Each vehicle needs a driver.",
      vehicleSeats: "The private vehicle fee is for vehicles with 15 seats or fewer. Add a vehicle or choose another way of entering.",
      motorcycleSeats: "That is more than two people per motorcycle. Add motorcycles or choose another way of entering.",
      date: "Enter a valid date.",
      dateEarly: function (d) { return "The fees here were read on " + dateEn(d.checked) + ". Choose that date or a later one."; },
      romoDays: "Choose the 1-day or the 7-day Rocky Mountain pass.",
      residentHolder: "A resident pass needs a US resident aged 16 or older in your party. Add one, or change the pass option."
    },

    modeShort: {
      vehicle: function (v) { return pl(v, "private vehicle", "private vehicles"); },
      motorcycle: function (v) { return pl(v, "motorcycle", "motorcycles"); },
      person: function () { return "on foot or by bicycle"; },
      tour: function () { return "road-based commercial tour"; },
      guided: function () { return "other guided activity"; }
    },

    res: {
      heading: "Your estimate",
      party: function (i) {
        var parts = [pl(i.nonres, "non-US resident aged 16+", "non-US residents aged 16+")];
        if (i.res) { parts.push(pl(i.res, "US resident aged 16+", "US residents aged 16+")); }
        if (i.kids) { parts.push(pl(i.kids, "child aged 15 or younger", "children aged 15 or younger")); }
        return parts.join(", ");
      },
      parksCount: function (k) { return pl(k, "park", "parks"); },
      entering: function (d) { return "entering " + dateEn(d); },

      aTitle: "Pay at each park, no annual pass",
      aTitleTour: "Nonresident fees on your tour",
      lineVehicle: function (o) {
        return pl(o.qty, "vehicle", "vehicles") + " × " + usd(o.unit) + o.tag +
               (o.n ? " + " + pl(o.n, "nonresident fee", "nonresident fees") + " × $100" : "");
      },
      lineMotorcycle: function (o) {
        return pl(o.qty, "motorcycle pass", "motorcycle passes") + " × " + usd(o.unit) + o.tag +
               (o.n ? " + " + pl(o.n, "nonresident fee", "nonresident fees") + " × $100" : "");
      },
      linePerson: function (o) {
        return pl(o.qty, "person aged 16+", "people aged 16+") + " × " + usd(o.unit) + o.tag +
               (o.n ? " + " + pl(o.n, "nonresident fee", "nonresident fees") + " × $100" : "");
      },
      lineTour: function (o) {
        return pl(o.n, "nonresident fee", "nonresident fees") + " × $100";
      },
      tag: { standard: "", winter: " (winter rate)", oneDay: " (1-day pass)", sevenDay: " (7-day pass)" },
      total: "Total",
      entranceSum: "Entrance fees",
      nonresSum: "Nonresident fees",
      aNoteTour: "Not in this total: the park entrance fee for the tour vehicle. The tour company pays it.",

      bTitle: function (k) {
        return "Buy " + pl(k, "Non-Resident Annual Pass", "Non-Resident Annual Passes") + " at $250";
      },
      bVehicle: function (k) {
        return "One pass covers one private vehicle and everyone in it: entrance fees and nonresident fees, at all eleven parks, for 12 months." +
               (k > 1 ? " " + k + " vehicles need " + k + " passes." : "");
      },
      bMotorcycle: function (k, v) {
        return "One pass covers two motorcycles and their riders: entrance fees and nonresident fees, at all eleven parks, for 12 months. " +
               pl(v, "motorcycle needs", "motorcycles need") + " " + pl(k, "pass", "passes") + ".";
      },
      bPerson: function (b) {
        var s = "Where fees are charged per person, one pass covers the pass holder and three more adults. " +
                pl(b.passes, "pass covers", "passes cover") + " " +
                pl(b.covered.nonres, "non-US resident", "non-US residents") +
                (b.covered.res ? " and " + pl(b.covered.res, "US resident", "US residents") : "") + ".";
        return s;
      },
      bLeft: function (b) {
        var who = [];
        if (b.left.nonres) { who.push(pl(b.left.nonres, "non-US resident", "non-US residents") + " (entrance fee plus $100 at each park)"); }
        if (b.left.res) { who.push(pl(b.left.res, "US resident", "US residents") + " (entrance fee at each park)"); }
        return "Still paid at the gates: " + who.join(" and ") + ", " + usd(b.gate) + " in all.";
      },
      bTour: function (b) {
        return "If the entrance station accepts the pass on your tour, " + pl(b.passes, "pass covers", "passes cover") +
               " the nonresident fee for " + pl(b.covered.nonres, "person", "people") +
               " (the holder and three more per pass)." +
               (b.left.nonres ? " The other " + pl(b.left.nonres, "person pays", "people pay") + " $100 at each park: " + usd(b.gateOther) + "." : "") +
               " If it does not, you pay for the pass and every nonresident fee as well.";
      },
      bNotAccepted: "Cautious count: the pass is not accepted",
      bAccepted: "If the pass is accepted on your tour",
      bTourAsk: "Ask your tour company or the park before you buy a pass for this tour. The entrance station decides.",
      bWithResident: function (b) {
        return "Counted the cautious way, on top of the resident pass your party holds. " +
               pl(b.passes, "new pass covers", "new passes cover") + " " +
               pl(b.covered.nonres, "non-US resident", "non-US residents") +
               (b.covered.res ? " and " + pl(b.covered.res, "US resident", "US residents") : "") +
               ". The resident pass covers the entrance fee for its holder and up to three more adults." +
               (b.gate > 0 ? " Still to pay at the gates: " + usd(b.gate) + "." : "");
      },
      bHolder: "The pass holder must be there each time and show photo ID. The name on the pass must match the ID. Bring the pass itself: park pages say order receipts and pictures of a pass are not accepted in its place." + DIGITAL_EN,
      bMix: function (x) {
        return "A mix costs less: " + pl(x.passes, "Non-Resident Annual Pass", "Non-Resident Annual Passes") + " ($250 each) plus " +
               pl(x.resPasses, "Resident Annual Pass", "Resident Annual Passes") + " ($80 each, bought and held by a US resident in your party), " +
               usd(x.total) + " in all" + (x.gate > 0 ? ", of which " + usd(x.gate) + " is still paid at the gates" : "") +
               ". Each pass admits its holder and three more adults; the non-US residents go on the Non-Resident passes first. Counted the cautious way, a resident's pass covers entrance fees only.";
      },
      mixHint: function (x) {
        return "Cheaper still: " + pl(x.passes, "Non-Resident Annual Pass", "Non-Resident Annual Passes") + " plus " +
               pl(x.resPasses, "$80 Resident Annual Pass", "$80 Resident Annual Passes") + " held by US residents in your party, " + usd(x.total) + " in all.";
      },
      tourNewYear: "The date you entered is for the first park. A park you enter on or after January 1, 2027 falls under the FAQ's dated rule: count $100 per person there even if a pass is accepted before that date. The second number above has every park entered before January 1, 2027.",
      gNotAccepted: "Cautious count: the pass is not accepted for the activity",
      gAccepted: "If the pass is accepted for the activity",
      gBuyLead: "If the entrance station does not accept passes for your activity, you pay for the pass and every fee at the gates as well: that is the first number. If it does accept them, the count goes like this.",
      gAsk: "Ask your operator or the park before you buy a pass for this activity. The entrance station decides.",
      gHeldNotNote: "Everything is due at the gates, as with no pass.",
      gHeldAccUsgs: "If the pass is accepted, by the USGS Store wording",
      gHeldAccNps: "If the pass is accepted, by the National Park Service FAQ",
      gHeldAsk: "Ask your operator or the park before you go. The entrance station decides.",
      gResIntro: "On a guided activity the entrance station may not accept the pass at all: that is the first number. If it does accept it, two official sources still say different things about the nonresident fee of the people travelling with its holder.",
      hExpiry: {
        nonresident: "Check the expiry date on the pass. The Non-Resident Annual Pass is valid from the day it was bought through the end of the same month in the following year. A pass that has expired on the day you enter covers nothing: you would pay as in the first card.",
        resident: "Check the expiry date on the pass. The Resident Annual Pass is valid from the day it was bought through the end of the same month in the following year. A pass that has expired on the day you enter covers nothing: you would pay as in the first card."
      },
      heldAssume: "All of this assumes the pass has not expired on the days you visit: check the date on it.",
      passCost: "Passes",
      gateCost: "Still paid at the gates",

      verdictLabel: "Which costs less, going by the official pages",
      verdict: {
        pass: function (r) {
          return "Buying " + pl(r.buy.passes, "Non-Resident Annual Pass", "Non-Resident Annual Passes") + " costs " + usd(r.verdict.diff) +
                 " less than paying at each park.";
        },
        visit: function (r) {
          return "Paying at each park costs " + usd(r.verdict.diff) + " less than buying " +
                 pl(r.buy.passes, "Non-Resident Annual Pass", "Non-Resident Annual Passes") + ".";
        },
        same: function () { return "Both cost the same."; },
        noNonres: function (r) {
          return NO_NONRES_EN +
                 (r.freeDay
                   ? "On a normal day the entrance fee comes to " + usd(r.visit.total) + ". Your date is a free entrance day: see the note below."
                   : "The entrance fee comes to " + usd(r.visit.total) + ".");
        },
        noNonresTour: function () {
          return NO_NONRES_EN + "On a road-based commercial tour the tour company pays the park entrance fee for the vehicle.";
        },
        noNonresHeld: function (r) {
          return NO_NONRES_EN +
                 (r.held.due === 0
                   ? "The pass your party holds covers the entrance fee. " + (r.freeDay ? "On a normal day without it" : "Without it") +
                     " you would pay " + usd(r.visit.total) + "."
                   : "The pass your party holds covers the entrance fee for " + pl(r.held.covered.res, "adult", "adults") +
                     ". The others pay " + usd(r.held.due) + " at the gates" + (r.freeDay ? " on a normal day." : "."));
        },
        tourNoPass: function (r) {
          return "The national FAQ on tours says that from January 1, 2027 a pass cannot be used to waive the $100 fee on a road-based commercial tour. Counted that way, you pay " +
                 usd(r.visit.total) + " with or without a pass. Some park pages and the USGS Store still say a pass covers the fee, so ask the park or your tour company before you go.";
        },
        tourDepends: function (r) {
          return r.verdict.diff > 0
            ? "Counted the cautious way, a pass is not accepted on a road-based commercial tour: you pay " + usd(r.visit.total) +
              ", and buying a pass would not lower that. For dates before January 1, 2027, several official pages say a pass does cover the fee on a commercial tour. If the entrance station accepts it, buying " +
              pl(r.buy.passes, "pass", "passes") + " brings the total to " + usd(r.buy.totalOther) + ", which is " + usd(r.verdict.diff) +
              " less. Ask your tour company or the park before you buy."
            : "You pay " + usd(r.visit.total) + ". Buying a pass would not cost less, even if the entrance station accepted it on your tour: " +
              usd(r.buy.totalOther) + " in all.";
        },
        heldCovered: function (r) {
          return "If the pass you hold has not expired by the days you visit, it covers these visits: going by the official pages, nothing more is due at the gates for entrance or nonresident fees. Check the expiry date on the pass. Without a valid pass you would pay " + usd(r.verdict.diff) + ".";
        },
        heldPayRest: function (r) {
          return "The pass you hold covers " + pl(r.held.covered.nonres + r.held.covered.res, "adult", "adults") +
                 ". For the others, paying at the gates (" + usd(r.held.due) + ") costs no more than buying " +
                 pl(r.held.extra.passes, "more pass", "more passes") + " (" + usd(r.held.extra.total) + ").";
        },
        heldBuyMore: function (r) {
          return "The pass you hold covers " + pl(r.held.covered.nonres + r.held.covered.res, "adult", "adults") +
                 ". For the others, buying " + pl(r.held.extra.passes, "more pass", "more passes") +
                 " (" + usd(r.held.extra.total) + ") costs " + usd(r.verdict.diff) + " less than paying at the gates (" + usd(r.held.due) + ").";
        },
        heldResBuy: function (r) {
          return "Counted the cautious way, the resident pass leaves " + usd(r.held.due) + " to pay at the gates. Buying " +
                 pl(r.buy.passes, "Non-Resident Annual Pass", "Non-Resident Annual Passes") + " comes to " + usd(r.buy.total) +
                 " in all, which is " + usd(r.verdict.diff) + " less. By the other official wording the resident pass alone leaves " +
                 usd(r.held.dueOther) + " to pay, so ask the park before you buy.";
        },
        heldResKeep: function (r) {
          return "Counted the cautious way, the resident pass leaves " + usd(r.held.due) + " to pay at the gates. That is " +
                 (r.verdict.diff > 0 ? usd(r.verdict.diff) + " less than" : "the same as") + " buying " +
                 pl(r.buy.passes, "Non-Resident Annual Pass", "Non-Resident Annual Passes") + " (" + usd(r.buy.total) +
                 " in all). By the other official wording the resident pass leaves " + usd(r.held.dueOther) +
                 " to pay. Ask the park before you go.";
        },
        heldSplit: function () {
          return "One pass covers one vehicle, or two motorcycles: the one its holder rides in. Run the calculator once for that vehicle with the pass, and once for the others without it.";
        },
        heldTourDepends: function (r) {
          return "Counted the cautious way, the pass is not accepted on a road-based commercial tour and you owe " + usd(r.held.due) +
                 ". For dates before January 1, 2027, several official pages say a pass does cover the fee on a commercial tour. If the entrance station accepts yours, you owe " +
                 usd(r.held.dueOther) + ". Ask your tour company or the park before you go.";
        },
        guidedDepends: function (r) {
          return r.verdict.diff > 0
            ? "Counted the cautious way, the entrance station does not accept a pass for your guided activity: you pay " + usd(r.visit.total) +
              " at the gates, and buying a pass would not lower that. The national pages say passes are accepted on guided activities. If yours is, buying " +
              pl(r.buy.passes, "pass", "passes") + " brings the total to " + usd(r.buy.totalOther) + ", which is " + usd(r.verdict.diff) +
              " less. Ask your operator or the park before you buy."
            : "You pay " + usd(r.visit.total) + " at the gates. Buying a pass would not cost less, even if the entrance station accepted it for your activity: " +
              usd(r.buy.totalOther) + " in all.";
        },
        heldGuidedDepends: function (r) {
          return (r.input.nonres === 0 ? NO_NONRES_EN : "") +
                 "Counted the cautious way, the entrance station does not accept the pass for your guided activity and you owe " + usd(r.held.due) +
                 " at the gates, the same as with no pass. The national pages say passes are accepted on guided activities. If yours is, you owe " +
                 (r.held.readings === "guidedResident"
                   ? usd(r.held.dueMid) + " by one official wording on resident passes and " + usd(r.held.dueOther) + " by the other"
                   : usd(r.held.dueOther)) +
                 ". Ask your operator or the park before you go.";
        }
      },

      hTitle: { resident: "With the resident pass your party holds", nonresident: "With the Non-Resident Annual Pass you hold" },
      hCautiousRes: "Cautious count (USGS Store wording)",
      hOtherRes: "Other official wording (National Park Service FAQ)",
      hNpsNote: function (mode) {
        return mode === "vehicle" ? "The pass covers entrance fees and nonresident fees for everyone in the pass holder's vehicle."
             : mode === "motorcycle" ? "The pass covers entrance fees and nonresident fees for the riders of up to two motorcycles."
             : "The pass covers entrance fees and nonresident fees for its holder and three more adults.";
      },
      hUsgsNote: function (mode) {
        return "The pass covers entrance fees only" +
               (mode === "person" || mode === "guided" ? ", for its holder and three more adults" : "") +
               ". Each non-US resident aged 16 or older still pays $100 at each park.";
      },
      hDisagree: "The two official sources disagree, and this site does not say which one is right. The totals here use the cautious count. Ask the park before you go. The entrance station decides.",
      hAdmits: function (h) {
        return "The pass admits its holder and three more adults. Counted on it here: " +
               pl(h.covered.nonres, "non-US resident", "non-US residents") +
               (h.covered.res ? " and " + pl(h.covered.res, "US resident", "US residents") : "") +
               (h.left.nonres + h.left.res
                 ? ". The other " + pl(h.left.nonres + h.left.res, "adult is", "adults are") + " not on the pass."
                 : ".");
      },
      hDue: "Due at the gates, if the pass has not expired",
      hNotAccepted: "Cautious count: the pass is not accepted on the tour",
      hAccepted: { nonresident: "If the pass is accepted on the tour", resident: "If the pass is accepted on the tour and covers nonresident fees" },
      hTourAsk: "Ask your tour company or the park before you go. The entrance station decides.",
      hCovers: function (h) {
        return "Covered: " + (h.covered.nonres || !h.covered.res ? pl(h.covered.nonres, "non-US resident", "non-US residents") : "") +
               (h.covered.res ? (h.covered.nonres ? " and " : "") + pl(h.covered.res, "US resident", "US residents") : "") +
               (h.left.nonres + h.left.res
                 ? ". Not covered: " + pl(h.left.nonres + h.left.res, "adult", "adults") + "."
                 : ".");
      },
      hExtra: function (x) {
        return "Buying " + pl(x.passes, "more pass", "more passes") + " instead: " + usd(x.total) + " in all.";
      },
      hHolderRes: "The pass holder must be in the vehicle or the group each time, with photo ID that shows US citizenship or residency. Bring the pass itself, not a receipt or a picture of it." + DIGITAL_EN,

      cTitle: "If the US resident in your party buys the $80 Resident Annual Pass",
      cIntro: "Two official sources say different things about this pass and the nonresident fee of the people travelling with its holder. The first number is the cautious count.",
      cEnd: "This site does not say which wording is right. Ask the park before you buy. The entrance station decides.",

      disagreeTitle: "Official pages disagree here",
      noticesTitle: "Things to know",
      notice: {
        freeDay: function (r) {
          return dateEn(r.freeDay.date) + " is on the 2027 list of free entrance days (" + r.freeDay.en +
                 "). The nonresident fees FAQ says free days are only for US residents and that non-US residents pay the entrance fee and the nonresident fee as normal. The notice on each park's fee page says admission is free for everyone. The numbers here count every fee as on a normal day, for your whole party: the cautious count." +
                 (r.input.res > 0 ? " Nothing is taken off for US residents either, although both wordings let them in free that day." : "") +
                 " Ask the park before you go.";
        },
        tourFrom2027: function () {
          return "The national FAQ on tours says that from January 1, 2027 people on a road-based commercial tour cannot use an America the Beautiful pass to waive the $100 fee. Pages for Zion, Acadia and Bryce Canyon and the USGS Store still say a pass covers the fee on a commercial tour, and give no end date. The total here follows the FAQ: the cautious count. Ask the park or your tour company before you go.";
        },
        tourBefore2027: function () {
          return "Your date is before January 1, 2027, the day the national FAQ's dated rule against using a pass on a road-based commercial tour starts. Pages for Zion, Acadia and Bryce Canyon and the USGS Store say a pass covers the fee for its holder and three more people on a commercial tour. One sentence in the national FAQ, without a date, says the pass may not be used on such tours. The total here counts the fee for everyone: the cautious count. The date you entered is for the first park: a park you enter on or after January 1, 2027 falls under the dated rule. Ask your tour company or the park before you go.";
        },
        tourOperatorPays: function () {
          return "On a road-based commercial tour the park entrance fee is charged by vehicle size and paid by the tour company. Ask whether the $100 per person is already in your tour price.";
        },
        guidedAsk: function (r) {
          var has = function (id) { return r.input.parks.indexOf(id) !== -1; };
          var own = [];
          if (has("yose")) { own.push("Yosemite"); }
          if (has("seki")) { own.push("Sequoia & Kings Canyon"); }
          var noPass = [];
          if (has("grca")) { noPass.push("Grand Canyon"); }
          if (has("grte")) { noPass.push("Grand Teton"); }
          if (has("romo")) { noPass.push("Rocky Mountain"); }
          return "Official pages describe guided activities and small-vehicle tours in different ways, both for the entrance fee and for annual passes. The national pages say these tours pay the entrance fee per person and that passes are accepted. Several parks' own pages still list a flat price per tour vehicle for vehicles with fewer than 16 seats, which the operator pays; counted that way the entrance fee is not yours to pay." +
                 (has("grca") ? " Grand Canyon's own page lists $8 per person for commercial vehicles with up to 25 seats and says passes are not accepted for that fee." : "") +
                 (has("grte") ? " Grand Teton's page says visitor passes cannot be applied to the commercial group tour entrance fee." : "") +
                 (has("romo") ? " Rocky Mountain's page says annual passes may not be used to pay for commercial tours." : "") +
                 (has("zion") ? " Zion's commercial tours page says holding a pass does not affect the price charged for a tour, while its fee page says passengers of commercial groups charged per person can use passes." : "") +
                 (noPass.length ? (noPass.length > 1 ? " The pages of " + noPass.slice(0, -1).join(", ") + " and " + noPass[noPass.length - 1] + " do" : " " + noPass[0] + "'s page does") +
                                  " not say whether the $100 fee is still waived for a pass holder when the pass is not accepted for the tour's entrance fee." : "") +
                 (own.length && r.input.nonres > 0 ? " The " + own.join(" and ") + (own.length > 1 ? " fee pages word" : " fee page words") + " the per-person commercial group fee as $20 for a resident and $100 for a nonresident, which can be read as $100 in place of the $20 rather than on top of it; the total here adds both." : "") +
                 " And if the park treats your activity as a road-based commercial tour, the national FAQ says that from January 1, 2027 a pass cannot be used to waive the $100 fee." +
                 " The totals here use the cautious count: every adult pays the per-person entrance fee, and an annual pass is counted as not accepted. What you would pay if the pass is accepted is shown beside it. The fee FAQ does not define “road-based commercial tour”; the permit page describes that permit as one for vehicles with 16 or more seats. Ask your operator or the park which kind of tour yours is, and whether your pass is accepted.";
        },
        motorcyclePair: function () {
          return "Each park's fee page says one motorcycle pass admits up to two motorcycles with up to four people. The total counts one pass for every two motorcycles.";
        },
        multiVehicle: function () {
          return "A vehicle with no non-US resident aged 16 or older does not need the $250 pass. With several vehicles a mix can cost less: run the calculator once per vehicle.";
        },
        winterRate: function () {
          return "Glacier charges its winter rate from November 1 to April 30: $25 per vehicle, $20 per motorcycle pass, $15 per person.";
        },
        glacSummer: function () {
          return "Glacier charges less from November 1 to April 30.";
        },
        glacRegular: function (r, d) {
          var g = glacier(d);
          return "Glacier is counted at its regular price here: " + usd(g.vehicle) + " per vehicle, " + usd(g.motorcycle) + " per motorcycle pass, " + usd(g.person) +
                 " per person. The date you entered is for the first park, and we do not know which day you reach Glacier. If you enter Glacier between November 1 and April 30, it costs less: " +
                 usd(g.winter.vehicle) + " per vehicle, " + usd(g.winter.motorcycle) + " per motorcycle pass, " + usd(g.winter.person) + " per person.";
        },
        orgGroup: function (r) {
          var names = r.orgGroup.parks.map(function (id) { return id === "glac" ? "Glacier" : "Rocky Mountain"; });
          return "A private vehicle is counted per vehicle here. If you travel as an organized group, such as a church, school or club outing, " +
                 (names.length > 1 ? "the fee pages of " + names.join(" and ") + " put" : names[0] + "'s fee page puts") +
                 " non-commercial groups travelling in a vehicle under the per-person entrance fee. Counted that way, the entrance fee there would be " +
                 usd(r.orgGroup.perPerson) + " instead of " + usd(r.orgGroup.perVehicle) +
                 ", and a pass would admit its holder and three more adults instead of the whole vehicle" +
                 (r.input.nonres > 0 ? ", so each non-US resident aged 16 or older whom it does not cover would still pay the entrance fee and the $100 fee " + (names.length > 1 ? "at each of the two parks" : "there") : "") +
                 ". Other parks' pages, for example Sequoia & Kings Canyon's, charge such groups per vehicle when the vehicle has up to 15 seats. If this is you, ask the park before you go.";
        },
        freeDayNear: function (r) {
          return dateEn(r.freeDayNear.date) + " (" + r.freeDayNear.en + ") is on the 2027 list of free entrance days and falls shortly after the date you entered. " +
                 (r.input.nonres > 0
                   ? "If you enter one of your parks that day: official pages disagree on what non-US residents pay on a free day, and the numbers here count every fee as on a normal day."
                   : "If you enter one of your parks that day, the official pages say US residents get in free. The numbers here count the entrance fee as on a normal day.");
        },
        romoOneDay: function () {
          return "Rocky Mountain: you chose the 1-day pass. Each 7-day pass costs $5 more.";
        },
        romoSevenDay: function () {
          return "Rocky Mountain: you chose the 7-day pass. Each 1-day pass costs $5 less.";
        },
        sekiBoth: function () {
          return "Sequoia and Kings Canyon are two parks with one entrance fee. They count once here.";
        },
        yellGrteBoth: function () {
          return "Yellowstone and Grand Teton each charge their own entrance fee and their own nonresident fee.";
        },
        yellGrteOne: function () {
          return "Yellowstone and Grand Teton are neighbours and charge separately. If your route goes through both, tick both.";
        },
        kidsFree: function () {
          return "Children aged 15 or younger pay no entrance fee and no nonresident fee.";
        },
        residentsNoFee: function () {
          return "US residents do not pay the $100 fee. Each of them should bring a document that shows US citizenship or residency. The official pages list three kinds, in the rules for the Resident Annual Pass: a US passport, a driver's license or ID card issued by a US state or territory, and a Permanent Resident Card (green card). They list documents, not categories of people: they do not say whether a student or worker from abroad counts as a resident, or how residency is checked when you pay at the gate without a pass. If the entrance station does not accept someone's document, that person pays $100 more at each park. If you are not sure, ask the park.";
        },
        beyondPublished: function (r, d) {
          return "Prices and free days for " + r.input.date.slice(0, 4) + " are not published yet. These numbers use the prices checked on " + dateEn(d.checked) + ".";
        }
      },
      noticeLink: {
        freeDay: "free", tourFrom2027: "tour", tourBefore2027: "tour", tourOperatorPays: "tourfees",
        guidedAsk: "tourfees", residentsNoFee: "ids", motorcyclePair: "table",
        glacRegular: "table", orgGroup: "table", freeDayNear: "free"
      },
      more: "More",

      assumeTitle: "What this counts, and what it leaves out",
      assume: [
        "These numbers are an estimate worked out from the official pages, not a quote. The entrance station decides what you pay.",
        "Where official pages disagree, the totals use the reading that costs you more. The other reading is shown beside it.",
        "Each park counts once. Most official pages do not say whether the $100 is charged again if you leave and come back days later. Yosemite and Sequoia & Kings Canyon say, in their line for commercial groups charged per person, that the fee is valid for seven consecutive days.",
        "Standard entrance passes are valid for 7 days, apart from Rocky Mountain's 1-day pass.",
        "Bring a payment card: ten of the eleven fee pages say “This park does not accept cash.” Zion's page says cash is also accepted.",
        "Left out: timed-entry and vehicle reservations, camping, lodging, shuttles, tours, parking.",
        "The single-park annual pass is not offered as an option: all eleven fee pages list it for US citizens and residents."
      ],
      disclaimer: function (d) {
        return "Not an official site. Prices checked against official pages on " + dateEn(d.checked) + ". Rules can change. The entrance station decides.";
      },

      save: "Save this fee sheet as an image",
      saveHint: "The image is made in your browser. Nothing is uploaded.",
      saved: "Your fee sheet. On a phone, press and hold the image to save it.",
      download: "Download PNG",
      again: "Change the numbers",
      sheetTitle: "Unofficial estimate: national park fees",
      sheetFile: "park-fee-sheet.png"
    }
  };

  var ZH = {
    code: "zh",
    htmlLang: "zh-Hans",
    usd: usd,
    date: dateZh,
    parkName: function (p) { return p.zh; },
    parkLong: function (p) { return p.zh + " " + p.en; },
    listJoin: "、",

    org: { nps: "nps.gov", recgov: "recreation.gov", usgs: "store.usgs.gov" },
    srcTitle: {
      nps_nonres: "国家公园管理局：非居民费问答",
      nps_tours: "国家公园管理局：商业团与非居民费问答",
      nps_rbct: "国家公园管理局：公路商业团许可说明",
      nps_feelist: "国家公园管理局：各园门票一览",
      recgov_pass: "Recreation.gov：年票总览",
      recgov_nonres: "Recreation.gov：非居民年票",
      recgov_res: "Recreation.gov：居民年票",
      usgs_faq: "美国地质调查局商店：年票问答",
      acad_fees: "阿卡迪亚：收费页",
      brca_fees: "布莱斯峡谷：收费页",
      ever_fees: "大沼泽地：收费页",
      glac_fees: "冰川：收费页",
      grca_fees: "大峡谷：收费页",
      grte_fees: "大提顿：收费页",
      romo_fees: "落基山：收费页",
      seki_fees: "红杉和国王峡谷：收费页",
      yell_fees: "黄石：收费页",
      yose_fees: "优胜美地：收费页",
      zion_fees: "锡安：收费页",
      acad_biz: "阿卡迪亚：商业服务页",
      brca_cua: "布莱斯峡谷：商业许可页",
      grca_tours: "大峡谷：商业团收费页",
      grte_tours: "大提顿：商业团页",
      zion_tours: "锡安：商业团页"
    },
    srcMeta: function (s) {
      var iso = isoFromPrinted(s.updated);
      return (s.updated ? "页面写 " + (iso ? dateZh(iso) : s.updated) + "更新" : "页面没写更新日") +
             "；" + dateZh(s.checked) + "核对";
    },
    srcWord: "出处",
    quoteFrom: "官方原话",
    glossWord: "中文大意（不是官方译文）",
    /* Plain-Chinese gist of each official quote. Ours, not an official translation. */
    gloss: {
      G1: "凡是 16 岁以上的非美国居民，去下面 11 个国家公园（都属于游客最多的那一批）中的任何一个，都要交一笔非居民费：阿卡迪亚、布莱斯峡谷、大沼泽地、冰川、大峡谷、大提顿、落基山、红杉和国王峡谷、黄石、优胜美地、锡安。",
      G2: "非美国居民在这些园照付普通门票，另外 16 岁以上每人再交 100 美元。",
      G3: "16 岁以上的非美国居民每人都要交 100 美元非居民费。这笔钱按人收。",
      G4: "买居民年票要出示美国公民或居民身份的证明。可以用的证件包括：美国护照，美国的州或领地政府发的驾照或州身份证，永久居民卡（绿卡）。",
      G5: "买的人在用票时要出示带照片的证件（所有年票现在都是这个做法）。如果买的人不符合居民年票的条件，会被要求升级成非居民年票。",
      G6: "美国居民可以花 80 美元买年票，非居民可以花 250 美元买年票。",
      G7: "250 美元的年票管一整辆车，或两辆摩托，或持票人加同行的 3 个成年人（在按人而不是按车收费的地方）。",
      G8: "不管哪一年发的，所有有效的全国通票和单园年票，都管持票人和同车乘客（私家车或两辆摩托）的门票和非居民费。在按人收费的地方，管持票人和另外 3 个成年人的门票和非居民费。",
      G8Q: "非居民和持有全国通票或单园年票的人同行，还要不要付门票和非居民费？",
      G9: "免费日一般让所有游客免费入园。从 2026 年起，国家公园的免费日只对美国居民有效。非美国居民照常付门票和非居民费。",
      T1: "凡是进这 11 个收非居民费的国家公园的非美国居民，都要交非居民费，跟商业旅行团进园的也一样。",
      T2: "250 美元的非居民年票仍然卖给私人出游的非居民游客，但不能用来免掉公路商业团的 100 美元非居民费。",
      T3: "年票管持票人和同车乘客（私家车或两辆摩托）的门票和非居民费；在按人收费的地方，管持票人和另外 3 个 16 岁以上的人的门票和非居民费。",
      T4: "从 2027 年 1 月 1 日起，跟公路商业团进园的团员不能用全国通票免掉按人收的非居民费。持公路商业团许可在园内经营的旅游公司也包括在内。",
      T5: "持公路商业团许可的，门票按车的大小交。其他各类许可按人交门票，年票和终身票都收，一张票管持票人和最多另外 3 位游客。",
      T6: "15 岁以下的孩子进园不收门票，也不收非居民费。",
      T7: "旅游公司和持商业许可的公司要在进园前弄清团里有多少非居民，好报给收费员。",
      C1: "一人或多人坐同一辆 16 座以上的车，走铺装道路，行程是作为休闲、游览或教育活动出售的。",
      C3: "其他各类许可，包括发给用 16 座以下车辆的公路旅游经营者的许可，按人交门票，年票和终身票都收，一张票管持票人和最多另外 3 位游客。",
      L1: "坐车和坐摩托的乘客不用另外买票。",
      R1: "每张全国通票发给一个人（持票人）。每次用票，持票人都要在场，并带有效的带照片证件。",
      R2: "在按车收费的地方，一张全国通票管持票人和同一辆非商业车里的乘客，或最多两辆摩托。",
      R3: "在按人收费的地方，一张全国通票管持票人加 3 个成年人（16 岁以上），总共不超过 4 个成年人。",
      R4: "谁都可以买 250 美元的非居民年票，但它是为非居民准备的。",
      R4B: "有效期 12 个月，从购买那天到第二年同一个月的月底。",
      R5: "去那 11 个收 100 美元非居民费的国家公园时，非居民年票管凭这张票进园的人的非居民费。",
      R6: "这个名字必须和用票时出示的证件一致。",
      R7: "每次用票，持票人都要在场，并带下面几种带照片证件中的一种。",
      R7A: "驾照或身份证（只限美国的州或领地发的）",
      R7B: "美国护照（护照本或护照卡）",
      R7C: "永久居民卡（绿卡）",
      R8: "全国通票不管扩展设施费，比如露营、停车、专项游览、专项许可、渡轮。",
      U1: "它也不管任何非居民费。",
      U1Q: "居民年票不管什么？",
      U2: "持票人要出示能证明美国公民或居民身份的带照片证件（由有权发证的美国机构签发）。这类证件可以包括：美国的州或领地发的驾照、身份证，美国护照或护照卡，永久居民卡（绿卡）。",
      U3: "一张居民年票，在按车收费的地方管持票人和同一辆非商业车里的乘客；在按人收费的地方管持票人加 3 个成年人，不超过 4 个成年人。",
      U4: "只管持票人坐的那辆车。",
      U6: "跟商业旅行团出行时，这张年票也管持票人和另外 3 个 16 岁以上的人的非居民费。",
      U7: "谁都可以买这张票，不过它是为非美国居民准备的。",
      P1: "非美国居民（16 岁以上）每人要多交 100 美元，除非是凭年票或全国通票进园的。",
      P3: "16 岁以上的非美国居民去冰川国家公园，每人要交 100 美元非居民费（在普通门票之外），除非是凭年票或全国通票进园的。跟商业旅行团、商业许可团、特许经营团进园的非居民也一样。",
      P4T: "2027 年国家公园免费日",
      P4: "所有收门票的国家公园管理局景点，都会对所有人免费开放入园（其他费用，包括分时段进园费或预约费，可能照收）。",
      P5: "持票人出示每张票时，都要同时出示有效的带照片证件。",
      P6: "最多管 2 辆私人的、非商业的摩托，车上总共最多 4 个人。",
      P7: "步行或骑自行车进园、而且满 16 岁的，每人要有自己的门票。16 岁以下的孩子不用门票。",
      P8: "坐机动车进园的，一张门票管你和同车的人，乘客不用另外买票。",
      P9: "美国公民和居民",
      YOSE_PASS: "年票，从购买之日起 12 个月内免费进优胜美地，面向美国公民和永久居民。",
      YOSE_VEH: "这笔钱管这辆车和车里所有人。按人收的非居民费照收。",
      GRCA_PASS: "面向公众出售，可以不限次数进大峡谷国家公园，只限这一个园。",
      GLAC_WINTER: "冬季价 25 美元，11 月 1 日到 4 月 30 日",
      ROMO_1DAY: "这张票管一辆私家车进落基山国家公园，只限一天。",
      SEKI_BOTH: "这张票管 1 到 7 天，同一辆车里的人都算在内，可以进红杉和国王峡谷两个国家公园，以及红杉国家森林／巨杉国家纪念地的休姆湖区。",
      GRTE_YELL: "经大提顿国家公园往返黄石国家公园的游客，要另付一份门票。",
      YELL_HOLDER: "所有年票，持票人都要在场并带证件，才能进黄石国家公园。",
      ACAD_HOLDER: "年票不能转让，持票人必须在场。",
      ZION_T: "持有非居民年票的非居民，不管是自己来还是跟商业团来，进这些收非居民费的公园时都不收每人的非居民费。这张票还管持票人同行的另外 3 个成年人的非居民费。",
      ACAD_T: "全国通票（比如非居民年票）在持票人跟商业团时，管持票人和另外 3 个 16 岁以上非居民的非居民费。",
      BRCA_T: "持公路商业团许可的，按车的大小交对应的商业车费。非居民费也要交；通票可以用在非居民费上。",
      GRCA_T1: "1 到 25 座的车：按每人 8 美元的固定价收。15 岁以下免交。",
      GRCA_T2: "26 座以上的车：一口价 300 美元。",
      ROMO_T: "年票和终身票不能用来付商业团的费用。",
      GRCA_NOPASS: "金鹰票、金龄票、金通票、大峡谷公园年票、全国通票（America the Beautiful）一律不收，也不按年龄减免。",
      GRTE_T: "游客的通票不能用来抵商业团的门票。",
      YOSE_CG: "16 岁以上的居民每人 20 美元。非居民 16 岁以上每人 100 美元。这笔钱管连续 7 天。",
      SEKI_CG: "16 岁以上的居民每人 20 美元。非居民 16 岁以上每人 100 美元。这笔钱管连续 7 天。",
      ZION_NOPASS: "有没有年票或终身票、乘客多大年纪，都不影响收的价钱。",
      ZION_CGPASS: "乘客可以用有效的周票、年票、终身票或致谢票。",
      GLAC_GROUP: "这是按人收的门票，适用于步行、骑自行车的游客，也适用于作为非商业的有组织团体同坐一辆车的人。",
      ROMO_GROUP: "这种门票适用于个人、步行者、骑自行车的人和非商业团体，可在连续 7 天内进落基山国家公园。",
      SEKI_GROUP: "非商业团体坐载客量 15 人以内的车，付 35 美元的车辆门票，或者用年票。",
      GRCA_GROUP: "有组织的非商业团体，坐厂家设计载客量 16 人或以下的车，收 35 美元的车辆门票；坐设计载客量 16 人或以上的车，每人收 8 美元。",
      CASH: "本园不收现金。",
      ZION_CASH: "最好用信用卡或借记卡付款。也收现金。",
      YELL_NORECEIPT: "年票丢了或被偷了，我们查不到记录；也不能拿收据或年票的照片代替年票本身。",
      NORECEIPT: "订单收据不能代替实体年票。",
      T8: "需要的话，旅游公司也可以在买这张票时把要交的非居民费一起加上。",
      R7V: "年票有效期 12 个月，从购买那天到第二年同一个月的月底。",
      GRCA_FREE: "是的。在国家公园免费日，所有门票都免，包括商业团的门票和交通门票。",
      NPS_START: "从 2026 年 1 月 1 日起，在游客最多的那些国家公园里的 11 个，16 岁以上的非居民都要在普通门票之外另交非居民费。"
    },

    form: {
      title: "填你的行程",
      s1: "几个人",
      nonres: "16 岁以上的非美国居民",
      nonresHint: "每人每个园在门票之外另交 100 美元。",
      res: "16 岁以上的美国居民",
      resHint: "只付门票。谁算居民，看证件。",
      resLink: "哪些证件算数",
      kids: "15 岁以下的孩子",
      kidsHint: "不收门票，也不收非居民费。",
      fewer: "减一",
      more: "加一",
      s2: "去哪几个园",
      parksHint: "收非居民费的就是这 11 个园。每个园算进一次。",
      romo: "落基山的门票",
      romo7: "7 天票",
      romo1: "1 天票",
      s3: "怎么进园",
      mode: {
        vehicle: ["自己开车（轿车、房车、面包车）", "按车收费，一辆车一份钱，车里的人都算在内。限 15 座以内。"],
        motorcycle: ["骑摩托", "一张摩托票最多管两辆摩托。"],
        person: ["步行或骑自行车", "按人收费，16 岁以上每人一份。"],
        tour: ["跟公路商业团", "旅行社卖的大巴团。门票由旅行社按车型交。"],
        guided: ["别的带队活动", "向导带的徒步、骑行之类，按人收费，年票门口不一定认。坐小车的团可能算这一类，请问旅行社。"]
      },
      vehCount: { vehicle: "几辆车", motorcycle: "几辆摩托" },
      s4: "哪天去",
      date: "进第一个园的日期",
      dateHint: "冰川在 11 月 1 日到 4 月 30 日便宜一些；去两个园以上时，冰川一律按平常价算，因为这里填的是进第一个园的日期。全国的跟团问答写，2027 年 1 月 1 日起有新规定。",
      s5: "同行的人手里有没有年票",
      held: {
        none: "没有",
        resident: "同行的美国居民有一张 80 美元的居民年票，到出行那天还没过期",
        nonresident: "我们当中有人已经有 250 美元的非居民年票，到出行那天还没过期"
      },
      submit: "算一下",
      noscript: "计算器需要打开 JavaScript。收费表不需要。"
    },

    err: {
      counts: "人数请填 0 到 99 的整数。",
      noAdults: "至少要有一个 16 岁以上的人。",
      noParks: "至少选一个园。",
      unknownPark: "请从列表里选园。",
      mode: "请选怎么进园。",
      heldPass: "请选一种年票情况。",
      vehicles: "车数至少填 1（最多 50）。",
      moreVehiclesThanAdults: "车比 16 岁以上的人还多。每辆车要有一个人开。",
      vehicleSeats: "按车收费只适用于 15 座以内的车。请加一辆车，或者换一种进园方式。",
      motorcycleSeats: "平均每辆摩托超过两个人了。请加摩托，或者换一种进园方式。",
      date: "请填一个有效的日期。",
      dateEarly: function (d) { return "这里的价格是 " + dateZh(d.checked) + "读的，请填这一天或之后的日期。"; },
      romoDays: "请选落基山的 1 天票或 7 天票。",
      residentHolder: "居民年票要有一个 16 岁以上的美国居民同行。请加一个美国居民，或者改一下年票选项。"
    },

    modeShort: {
      vehicle: function (v) { return "自己开车，" + v + " 辆"; },
      motorcycle: function (v) { return "骑摩托，" + v + " 辆"; },
      person: function () { return "步行或骑自行车"; },
      tour: function () { return "跟公路商业团"; },
      guided: function () { return "别的带队活动"; }
    },

    res: {
      heading: "估算",
      party: function (i) {
        var parts = ["16 岁以上的非美国居民 " + i.nonres + " 人"];
        if (i.res) { parts.push("16 岁以上的美国居民 " + i.res + " 人"); }
        if (i.kids) { parts.push("15 岁以下的孩子 " + i.kids + " 人"); }
        return parts.join("，");
      },
      parksCount: function (k) { return k + " 个园"; },
      entering: function (d) { return dateZh(d) + "进园"; },

      aTitle: "不买年票，到每个园门口付",
      aTitleTour: "跟团要交的非居民费",
      lineVehicle: function (o) {
        return o.qty + " 辆车 × " + usd(o.unit) + o.tag + (o.n ? " + 非居民费 " + o.n + " 人 × $100" : "");
      },
      lineMotorcycle: function (o) {
        return o.qty + " 张摩托票 × " + usd(o.unit) + o.tag + (o.n ? " + 非居民费 " + o.n + " 人 × $100" : "");
      },
      linePerson: function (o) {
        return "16 岁以上 " + o.qty + " 人 × " + usd(o.unit) + o.tag + (o.n ? " + 非居民费 " + o.n + " 人 × $100" : "");
      },
      lineTour: function (o) {
        return "非居民费 " + o.n + " 人 × $100";
      },
      tag: { standard: "", winter: "（冬季价）", oneDay: "（1 天票）", sevenDay: "（7 天票）" },
      total: "合计",
      entranceSum: "门票",
      nonresSum: "非居民费",
      aNoteTour: "这个合计不含旅游车的门票，那一笔由旅行社交。",

      bTitle: function (k) { return "买 " + k + " 张非居民年票，每张 250 美元"; },
      bVehicle: function (k) {
        return "一张年票管一辆私家车和车里所有人：门票和非居民费都管，这 11 个园都能用，有效期 12 个月。" +
               (k > 1 ? k + " 辆车要 " + k + " 张。" : "");
      },
      bMotorcycle: function (k, v) {
        return "一张年票管两辆摩托和车上的人：门票和非居民费都管，这 11 个园都能用，有效期 12 个月。" + v + " 辆摩托要 " + k + " 张。";
      },
      bPerson: function (b) {
        return "按人收费的地方，一张年票管持票人加 3 个成年人。" + b.passes + " 张管 " + b.covered.nonres + " 个非美国居民" +
               (b.covered.res ? "和 " + b.covered.res + " 个美国居民" : "") + "。";
      },
      bLeft: function (b) {
        var who = [];
        if (b.left.nonres) { who.push(b.left.nonres + " 个非美国居民（每个园付门票加 100 美元）"); }
        if (b.left.res) { who.push(b.left.res + " 个美国居民（每个园付门票）"); }
        return "还要在门口付：" + who.join("，") + "，一共 " + usd(b.gate) + "。";
      },
      bTour: function (b) {
        return "如果跟团时门口认年票，" + b.passes + " 张管 " + b.covered.nonres + " 个人的非居民费（每张管持票人加 3 人）。" +
               (b.left.nonres ? "剩下 " + b.left.nonres + " 人每个园付 100 美元，共 " + usd(b.gateOther) + "。" : "") +
               "如果不认，年票的钱和每个人的非居民费都要付。";
      },
      bNotAccepted: "保守算法：门口不认年票",
      bAccepted: "如果跟团时门口认年票",
      bTourAsk: "为这个团买年票之前，请先问旅行社或公园，以门口为准。",
      bWithResident: function (b) {
        return "按保守的算法，和同行美国居民手里那张年票一起用：新买的 " + b.passes + " 张管 " + b.covered.nonres + " 个非美国居民" +
               (b.covered.res ? "和 " + b.covered.res + " 个美国居民" : "") +
               "；居民手里那张只管持票人加最多 3 个成年人的门票。" +
               (b.gate > 0 ? "门口还要付 " + usd(b.gate) + "。" : "");
      },
      bHolder: "每次用年票，持票人都要在场，并出示带照片的证件。票上的名字要和证件一致。要带年票本身：公园的页写，订单收据和年票的照片不能代替年票。" + DIGITAL_ZH,
      bMix: function (x) {
        return "混着买更省：" + x.passes + " 张非居民年票（每张 250 美元）加 " + x.resPasses + " 张居民年票（每张 80 美元，由同行的美国居民买、美国居民持有），一共 " +
               usd(x.total) + (x.gate > 0 ? "，其中 " + usd(x.gate) + " 还要在门口付" : "") +
               "。每张票带持票人加 3 个成年人进园；非居民年票先管外国人。这里按保守的算法：居民年票只管门票。";
      },
      mixHint: function (x) {
        return "还有更省的买法：" + x.passes + " 张非居民年票加 " + x.resPasses + " 张 80 美元的居民年票（美国居民持有），一共 " + usd(x.total) + "。";
      },
      tourNewYear: "你填的是进第一个园的日期。元旦以后才进的园，照问答里 2027 年的规定算：就算之前门口认年票，那个园每人也要按 100 美元备。上面第二个数，是按每个园都在 2027 年 1 月 1 日之前进算的。",
      gNotAccepted: "保守算法：带队活动门口不认年票",
      gAccepted: "如果带队活动门口认年票",
      gBuyLead: "带队活动门口要是不认年票，买票的钱和门口的每一笔钱都要付，就是前一个数。认的话，是这样算的。",
      gAsk: "为这个活动买年票之前，请先问旅行社或公园，以门口为准。",
      gHeldNotNote: "门口的钱一分不少，和没有年票一样。",
      gHeldAccUsgs: "门口认年票，照地质调查局商店的问答",
      gHeldAccNps: "门口认年票，照国家公园管理局的问答",
      gHeldAsk: "出发前请问旅行社或公园，以门口为准。",
      gResIntro: "带队活动门口可能根本不认年票，就是前一个数。认的话，这张票管不管同行外国人的非居民费，两个官方出处说法还不一样。",
      hExpiry: {
        nonresident: "请看票上的到期日。非居民年票从买的那天起，管到第二年同一个月的月底。进园那天要是已经过期，这张票就不管用，要照第一栏的数付。",
        resident: "请看票上的到期日。居民年票从买的那天起，管到第二年同一个月的月底。进园那天要是已经过期，这张票就不管用，要照第一栏的数付。"
      },
      heldAssume: "以上都以年票到进园那天还没过期为前提，请看票上的到期日。",
      passCost: "年票",
      gateCost: "门口还要付",

      verdictLabel: "照官方页的写法，哪个省钱",
      verdict: {
        pass: function (r) { return "买 " + r.buy.passes + " 张非居民年票比到门口付少花 " + usd(r.verdict.diff) + "。"; },
        visit: function (r) { return "到门口付比买 " + r.buy.passes + " 张非居民年票少花 " + usd(r.verdict.diff) + "。"; },
        same: function () { return "两种一样贵。"; },
        noNonres: function (r) {
          return NO_NONRES_ZH +
                 (r.freeDay
                   ? "平常日子门票估算是 " + usd(r.visit.total) + "。你填的这一天是免费日，见下面的说明。"
                   : "门票估算是 " + usd(r.visit.total) + "。");
        },
        noNonresTour: function () {
          return NO_NONRES_ZH + "跟公路商业团时，旅游车的门票由旅行社交。";
        },
        noNonresHeld: function (r) {
          return NO_NONRES_ZH +
                 (r.held.due === 0
                   ? "手里这张年票把门票管了。" + (r.freeDay ? "平常日子没有它的话要付 " : "没有它的话要付 ") + usd(r.visit.total) + "。"
                   : "手里这张年票管 " + r.held.covered.res + " 个成年人的门票，其余的人" + (r.freeDay ? "平常日子" : "") + "在门口付 " + usd(r.held.due) + "。");
        },
        tourNoPass: function (r) {
          return "全国的跟团问答写：2027 年 1 月 1 日起，跟公路商业团不能用年票顶那 100 美元。照这个算，有没有年票都要付 " +
                 usd(r.visit.total) + "。有几个园的页和地质调查局商店仍写年票能顶，所以出发前请问公园或旅行社。";
        },
        tourDepends: function (r) {
          return r.verdict.diff > 0
            ? "按保守的算法，跟公路商业团时门口不认年票：要付 " + usd(r.visit.total) +
              "，买年票也不会少付。2027 年 1 月 1 日之前，有几个官方的页写年票在商业团里也能顶这笔钱：门口认的话，买 " +
              r.buy.passes + " 张年票一共 " + usd(r.buy.totalOther) + "，少花 " + usd(r.verdict.diff) + "。买之前请先问旅行社或公园。"
            : "要付 " + usd(r.visit.total) + "。就算跟团时门口认年票，买年票也不会更省：一共 " + usd(r.buy.totalOther) + "。";
        },
        heldCovered: function (r) {
          return "手里这张年票到进园那天还没过期的话，这几个园它都管：照官方页的写法，门口不用再付门票和非居民费。请看票上的到期日。票过期了或者没带，要付 " + usd(r.verdict.diff) + "。";
        },
        heldPayRest: function (r) {
          return "手里这张年票管 " + (r.held.covered.nonres + r.held.covered.res) + " 个成年人。其余的人到门口付（" + usd(r.held.due) +
                 "），不比再买 " + r.held.extra.passes + " 张年票（" + usd(r.held.extra.total) + "）贵。";
        },
        heldBuyMore: function (r) {
          return "手里这张年票管 " + (r.held.covered.nonres + r.held.covered.res) + " 个成年人。其余的人再买 " + r.held.extra.passes +
                 " 张年票（" + usd(r.held.extra.total) + "），比到门口付（" + usd(r.held.due) + "）少花 " + usd(r.verdict.diff) + "。";
        },
        heldResBuy: function (r) {
          return "按保守的算法，用居民手里那张年票，门口还要付 " + usd(r.held.due) + "。买 " + r.buy.passes + " 张非居民年票一共 " +
                 usd(r.buy.total) + "，少花 " + usd(r.verdict.diff) + "。照另一种官方说法，只用居民那张年票门口要付 " +
                 usd(r.held.dueOther) + "，所以买之前请先问公园。";
        },
        heldResKeep: function (r) {
          return "按保守的算法，用居民手里那张年票，门口还要付 " + usd(r.held.due) + "，" +
                 (r.verdict.diff > 0 ? "比买 " + r.buy.passes + " 张非居民年票（一共 " + usd(r.buy.total) + "）少花 " + usd(r.verdict.diff)
                                     : "和买 " + r.buy.passes + " 张非居民年票（一共 " + usd(r.buy.total) + "）一样贵") +
                 "。照另一种官方说法，门口要付 " + usd(r.held.dueOther) + "。出发前请问公园。";
        },
        heldSplit: function () {
          return "一张年票只管一辆车（或两辆摩托），就是持票人坐的那辆。请分两次算：持票人那辆车选「有年票」，其余的车选「没有」。";
        },
        heldTourDepends: function (r) {
          return "按保守的算法，跟公路商业团时门口不认年票，要付 " + usd(r.held.due) +
                 "。2027 年 1 月 1 日之前，有几个官方的页写年票在商业团里也能顶这笔钱：门口认的话，要付 " +
                 usd(r.held.dueOther) + "。出发前请问旅行社或公园。";
        },
        guidedDepends: function (r) {
          return r.verdict.diff > 0
            ? "按保守的算法，带队活动门口不认年票：到门口要付 " + usd(r.visit.total) +
              "，买年票也不会少付。全国的页写这类活动收年票：门口认的话，买 " + r.buy.passes + " 张年票一共 " + usd(r.buy.totalOther) +
              "，少花 " + usd(r.verdict.diff) + "。买之前请先问旅行社或公园。"
            : "到门口要付 " + usd(r.visit.total) + "。就算带队活动门口认年票，买年票也不会更省：一共 " + usd(r.buy.totalOther) + "。";
        },
        heldGuidedDepends: function (r) {
          return (r.input.nonres === 0 ? NO_NONRES_ZH : "") +
                 "按保守的算法，带队活动门口不认这张年票，要付 " + usd(r.held.due) + "，和没有年票一样。全国的页写这类活动收年票：门口认的话，要付 " +
                 (r.held.readings === "guidedResident"
                   ? usd(r.held.dueMid) + "（照一种官方说法，居民年票只管门票）或 " + usd(r.held.dueOther) + "（照另一种）"
                   : usd(r.held.dueOther)) +
                 "。出发前请问旅行社或公园。";
        }
      },

      hTitle: { resident: "用同行美国居民手里的年票", nonresident: "用你们手里的非居民年票" },
      hCautiousRes: "保守算法（照地质调查局商店的问答）",
      hOtherRes: "另一种官方说法（国家公园管理局的问答）",
      hNpsNote: function (mode) {
        return mode === "vehicle" ? "年票管持票人同车所有人的门票和非居民费。"
             : mode === "motorcycle" ? "年票管最多两辆摩托上的人的门票和非居民费。"
             : "年票管持票人加 3 个成年人的门票和非居民费。";
      },
      hUsgsNote: function (mode) {
        return "年票只管门票" + (mode === "person" || mode === "guided" ? "（持票人加 3 个成年人）" : "") +
               "。16 岁以上的非美国居民每人每个园还要交 100 美元。";
      },
      hDisagree: "两个官方出处说法不一样，本站不判断哪个对。这里的合计按保守的算法。出发前请向你要去的公园确认，以门口为准。",
      hAdmits: function (h) {
        return "这张年票带持票人加 3 个成年人进园。这里算在票里的是：" + h.covered.nonres + " 个非美国居民" +
               (h.covered.res ? "和 " + h.covered.res + " 个美国居民" : "") +
               (h.left.nonres + h.left.res ? "；另外 " + (h.left.nonres + h.left.res) + " 个成年人不在这张票里。" : "。");
      },
      hDue: "年票没过期的话，门口要付",
      hNotAccepted: "保守算法：跟团时门口不认年票",
      hAccepted: { nonresident: "如果跟团时门口认年票", resident: "如果跟团时门口认年票，而且年票管非居民费" },
      hTourAsk: "出发前请问旅行社或公园，以门口为准。",
      hCovers: function (h) {
        return "管到的：" + (h.covered.nonres || !h.covered.res ? h.covered.nonres + " 个非美国居民" : "") +
               (h.covered.res ? (h.covered.nonres ? "，" : "") + h.covered.res + " 个美国居民" : "") +
               (h.left.nonres + h.left.res ? "。没管到的：" + (h.left.nonres + h.left.res) + " 个成年人。" : "。");
      },
      hExtra: function (x) {
        return "改成再买 " + x.passes + " 张年票：一共 " + usd(x.total) + "。";
      },
      hHolderRes: "每次进园，持票人都要在车里或队伍里，并出示能证明美国公民或居民身份的带照片证件。要带年票本身，收据和照片不算。" + DIGITAL_ZH,

      cTitle: "如果同行的美国居民买一张 80 美元的居民年票",
      cIntro: "这张票管不管同行外国人的非居民费，两个官方出处说法不一样。前一个数是保守算法。",
      cEnd: "本站不判断哪种说法对。买之前请先问公园，以门口为准。",

      disagreeTitle: "这里官方的说法不一致",
      noticesTitle: "要留意的",
      notice: {
        freeDay: function (r) {
          return dateZh(r.freeDay.date) + "在 2027 年的免费日名单上（" + r.freeDay.zh +
                 "）。非居民费问答写：免费日只对美国居民有效，非美国居民照常付门票和非居民费。各园收费页上的通知写的是对所有人免费入园。这里所有人都按平常日子的价钱算，是保守的算法。" +
                 (r.input.res > 0 ? "两种说法下美国居民当天都免门票，这里也没有减掉。" : "") +
                 "出发前请向公园确认。";
        },
        tourFrom2027: function () {
          return "全国的跟团问答写：2027 年 1 月 1 日起，跟公路商业团进园的人不能用全国通票顶那 100 美元。锡安、阿卡迪亚、布莱斯峡谷的页和地质调查局商店仍写年票在商业团里能顶这笔钱，都没写截止日期。这里的合计照问答算，是保守的算法。出发前请问公园或旅行社。";
        },
        tourBefore2027: function () {
          return "你填的日期在 2027 年 1 月 1 日之前，全国跟团问答里那条带日期的规定还没开始。锡安、阿卡迪亚、布莱斯峡谷的页和地质调查局商店写：跟商业团时，年票管持票人加 3 个人的非居民费。全国问答里另有一句没写日期的话，说年票不能用在公路商业团上。这里的合计按每个人都交算，是保守的算法。你填的是进第一个园的日期：元旦以后才进的园，照 2027 年的规定算。出发前请问旅行社或公园。";
        },
        tourOperatorPays: function () {
          return "跟公路商业团时，门票按车型收，由旅行社交。每人 100 美元是不是已经含在团费里，请问旅行社。";
        },
        guidedAsk: function (r) {
          var has = function (id) { return r.input.parks.indexOf(id) !== -1; };
          var own = [];
          if (has("yose")) { own.push("优胜美地"); }
          if (has("seki")) { own.push("红杉和国王峡谷"); }
          var noPass = [];
          if (has("grca")) { noPass.push("大峡谷"); }
          if (has("grte")) { noPass.push("大提顿"); }
          if (has("romo")) { noPass.push("落基山"); }
          return "带队活动和小车团的门票怎么收、年票认不认，官方的页写法不一样。全国的页写：这类团按人收门票，年票照收。有几个园自己的页仍给 16 座以下的团车列固定价，由旅行社交；照那样算，门票不用你自己付。" +
                 (has("grca") ? "大峡谷自己的页写：25 座以内的商业车每人 8 美元，而且这笔钱不收年票。" : "") +
                 (has("grte") ? "大提顿的页写：游客的通票不能用来抵商业团的门票。" : "") +
                 (has("romo") ? "落基山的页写：年票不能用来付商业团的费用。" : "") +
                 (has("zion") ? "锡安的商业团页写：有没有年票都不影响团的价钱；它的收费页又写，按人收费的商业团，乘客可以用年票。" : "") +
                 (noPass.length ? "团的门票不收年票的时候，持票人那 100 美元还免不免，" + noPass.join("、") + "的页没写。" : "") +
                 (own.length && r.input.nonres > 0 ? own.join("和") + "的收费页把按人收的商业团价写成「居民每人 20 美元，非居民每人 100 美元」，可以读成 100 美元顶替那 20 美元，而不是另加；这里两样都算了。" : "") +
                 "另外，公园要是把你的活动当成公路商业团，全国的问答写：2027 年 1 月 1 日起年票顶不了那 100 美元。" +
                 "这里的合计按保守的算法：每个成年人自己付门票，年票按门口不认算；门口认年票的话要付多少，写在旁边。官方的收费问答没有给「公路商业团」下定义，许可说明页写这种许可针对 16 座以上的车。你的团算哪一类、年票认不认，请问旅行社或公园。";
        },
        motorcyclePair: function () {
          return "每个园的收费页都写：一张摩托票最多管两辆摩托、四个人。这里按每两辆一张票算。";
        },
        multiVehicle: function () {
          return "车里没有 16 岁以上非美国居民的那辆车，用不着 250 美元的年票。有好几辆车时，混着来可能更省：请一辆车一辆车分开算。";
        },
        winterRate: function () {
          return "冰川在 11 月 1 日到 4 月 30 日按冬季价：每辆车 25 美元，每张摩托票 20 美元，每人 15 美元。";
        },
        glacSummer: function () {
          return "冰川在 11 月 1 日到 4 月 30 日便宜一些。";
        },
        glacRegular: function (r, d) {
          var g = glacier(d);
          return "冰川这里一律按平常价算：每辆车 " + g.vehicle + " 美元，每张摩托票 " + g.motorcycle + " 美元，每人 " + g.person +
                 " 美元。你填的是进第一个园的日期，哪天到冰川这里不知道。11 月 1 日到 4 月 30 日进冰川便宜一些：每辆车 " +
                 g.winter.vehicle + " 美元，每张摩托票 " + g.winter.motorcycle + " 美元，每人 " + g.winter.person + " 美元。";
        },
        orgGroup: function (r) {
          var names = r.orgGroup.parks.map(function (id) { return id === "glac" ? "冰川" : "落基山"; });
          return "自己开车这里按车算。你们要是教会、学校、社团这类有组织的团体，" + names.join("和") +
                 "的收费页把同坐一辆车的非商业团体放在按人收的门票下面。照那样算，这" + (names.length > 1 ? "两个园" : "个园") + "的门票是 " +
                 usd(r.orgGroup.perPerson) + "，不是 " + usd(r.orgGroup.perVehicle) +
                 "；年票也只管持票人加 3 个成年人，不是管一整车" +
                 (r.input.nonres > 0 ? "；没管到的 16 岁以上非美国居民，" + (names.length > 1 ? "在这两个园每人每个园" : "每人在这个园") + "还要交门票和那 100 美元" : "") +
                 "。别的园有写按车收的，比如红杉和国王峡谷的页写 15 座以内的车按车收。是这种情况的话，出发前请先问公园。";
        },
        freeDayNear: function (r) {
          return dateZh(r.freeDayNear.date) + "（" + r.freeDayNear.zh + "）在 2027 年的免费日名单上，就在你填的日期后面不远。" +
                 (r.input.nonres > 0
                   ? "要是哪个园正好在那天进：免费日外国人免不免，官方的页说法不一致；这里所有费用都按平常日子算。"
                   : "要是哪个园正好在那天进，官方的页写美国居民当天免门票；这里的门票按平常日子算。");
        },
        romoOneDay: function () {
          return "落基山：你选的是 1 天票。7 天票每张贵 5 美元。";
        },
        romoSevenDay: function () {
          return "落基山：你选的是 7 天票。1 天票每张便宜 5 美元。";
        },
        sekiBoth: function () {
          return "红杉和国王峡谷是两个园，只收一份门票，这里算一个。";
        },
        yellGrteBoth: function () {
          return "黄石和大提顿各收各的门票，非居民费也各收各的。";
        },
        yellGrteOne: function () {
          return "黄石和大提顿挨着，各收各的。路线两个都经过的话，两个都要勾上。";
        },
        kidsFree: function () {
          return "15 岁以下的孩子不收门票，也不收非居民费。";
        },
        residentsNoFee: function () {
          return "美国居民不用交那 100 美元。每个人都要带上能证明美国公民或居民身份的证件。官方的页在讲居民年票的地方列了三种：美国护照；美国的州或领地发的驾照或身份证；永久居民卡（绿卡）。它们列的是证件，不是哪类人：在美国读书、工作的外国人算不算居民，没买年票在门口付钱时怎么查，官方都没写。门口要是不认某个人的证件，这个人每个园要多付 100 美元。拿不准的话，请问公园。";
        },
        beyondPublished: function (r, d) {
          return r.input.date.slice(0, 4) + " 年的价格和免费日还没公布。这里用的是 " + dateZh(d.checked) + "核对的价格。";
        }
      },
      noticeLink: {
        freeDay: "free", tourFrom2027: "tour", tourBefore2027: "tour", tourOperatorPays: "tourfees",
        guidedAsk: "tourfees", residentsNoFee: "ids", motorcyclePair: "table",
        glacRegular: "table", orgGroup: "table", freeDayNear: "free"
      },
      more: "详细",

      assumeTitle: "算了什么，没算什么",
      assume: [
        "这些数是照官方页的写法做的估算，不是报价。付多少以门口为准。",
        "官方的页说法不一致的地方，合计按要多付钱的那种说法算，另一种说法写在旁边。",
        "每个园算进一次。隔了几天再进同一个园，那 100 美元要不要再交，多数官方的页没写；优胜美地、红杉和国王峡谷在按人收的商业团那一条写，这笔钱管连续 7 天。",
        "普通门票管 7 天，落基山另有 1 天票。",
        "带银行卡：11 个园里有 10 个的收费页写不收现金（This park does not accept cash.），只有锡安的页写也收现金。",
        "没算：分时段进园预约、开车预约、露营、住宿、接驳车、参团费用、停车。",
        "没有「买单园年票」这个选项：11 个园的收费页都写单园年票面向美国公民和居民。"
      ],
      disclaimer: function (d) {
        return "这不是官方网站。价格在 " + dateZh(d.checked) + "对照官方页核对过。规则可能变，以门口为准。";
      },

      save: "把这张费用单存成图片",
      saveHint: "图片在你的浏览器里生成，不会上传。",
      saved: "这是你的费用单。在手机上长按图片可以保存。",
      download: "下载 PNG",
      again: "改一改数字",
      sheetTitle: "非官方估算：国家公园费用",
      sheetFile: "park-fee-sheet.png"
    }
  };

  var API = { en: EN, zh: ZH, usd: usd, dateEn: dateEn, dateZh: dateZh, isoFromPrinted: isoFromPrinted };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; }
  if (root) { root.PFC_STR = API; }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
