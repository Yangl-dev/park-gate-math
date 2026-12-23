/*
 * Calculation logic. No DOM, no text: numbers and codes only, so the same file
 * runs in the browser and in the automated tests (Node).
 *
 * compute(input, data) -> result
 *
 * input:
 *   nonres    non-US residents aged 16 or older
 *   res       US residents aged 16 or older
 *   kids      children aged 15 or younger
 *   parks     array of park ids
 *   mode      "vehicle" | "motorcycle" | "person" | "tour" | "guided"
 *   vehicles  number of cars (mode vehicle) or motorcycles (mode motorcycle)
 *   date      "YYYY-MM-DD", the day you enter
 *   romoDays  1 or 7: Rocky Mountain sells a 1-day and a 7-day entrance pass
 *   heldPass  "none" | "resident" | "nonresident": a pass someone in the party already holds
 */
(function (root) {
  "use strict";

  var MODES = ["vehicle", "motorcycle", "person", "tour", "guided"];
  var HELD = ["none", "resident", "nonresident"];
  var MAX_PEOPLE = 99;
  var MAX_VEHICLES = 50;

  function isCount(n) {
    return typeof n === "number" && isFinite(n) && Math.floor(n) === n && n >= 0;
  }

  /* Strict YYYY-MM-DD parsing; rejects impossible dates such as 2027-02-30. */
  function parseDate(s) {
    if (typeof s !== "string") { return null; }
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) { return null; }
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1) { return null; }
    var leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    var days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
    if (d > days) { return null; }
    return { y: y, m: mo, d: d, iso: s, md: m[2] + "-" + m[3] };
  }

  /* Month-day range, inclusive. Handles ranges that wrap the new year (11-01 to 04-30). */
  function inSeason(md, from, to) {
    if (from <= to) { return md >= from && md <= to; }
    return md >= from || md <= to;
  }

  function findPark(data, id) {
    for (var i = 0; i < data.parks.length; i++) {
      if (data.parks[i].id === id) { return data.parks[i]; }
    }
    return null;
  }

  /* The entrance price for one unit (one car, one motorcycle pass, one person) at one park. */
  function rate(park, kind, date, romoDays, noSeason) {
    if (park.oneDay && romoDays === 1) {
      return { amount: park.oneDay[kind], variant: "oneDay" };
    }
    if (park.winter && !noSeason && inSeason(date.md, park.winter.from, park.winter.to)) {
      return { amount: park.winter[kind], variant: "winter" };
    }
    return { amount: park[kind], variant: "standard" };
  }

  function validate(input, data) {
    var errors = [];
    var okCounts = isCount(input.nonres) && isCount(input.res) && isCount(input.kids);
    if (!okCounts || input.nonres > MAX_PEOPLE || input.res > MAX_PEOPLE || input.kids > MAX_PEOPLE) {
      errors.push("counts");
      return errors;
    }
    var adults = input.nonres + input.res;
    if (adults < 1) { errors.push("noAdults"); }

    if (!input.parks || !input.parks.length) {
      errors.push("noParks");
    } else {
      for (var i = 0; i < input.parks.length; i++) {
        if (!findPark(data, input.parks[i])) { errors.push("unknownPark"); break; }
      }
    }

    if (MODES.indexOf(input.mode) === -1) { errors.push("mode"); }
    if (HELD.indexOf(input.heldPass) === -1) { errors.push("heldPass"); }

    if (input.mode === "vehicle" || input.mode === "motorcycle") {
      if (!isCount(input.vehicles) || input.vehicles < 1 || input.vehicles > MAX_VEHICLES) {
        errors.push("vehicles");
      } else if (adults >= 1) {
        var people = adults + input.kids;
        if (input.vehicles > adults) {
          errors.push("moreVehiclesThanAdults");
        } else if (input.mode === "vehicle" &&
                   people > data.rules.privateVehicleMaxSeats.count * input.vehicles) {
          errors.push("vehicleSeats");
        } else if (input.mode === "motorcycle" && people > 2 * input.vehicles) {
          errors.push("motorcycleSeats");
        }
      }
    }

    var date = parseDate(input.date);
    if (!date) {
      errors.push("date");
    } else if (input.date < data.checked) {
      /* The fees in the data file were read on data.checked; nothing is known here about earlier dates. */
      errors.push("dateEarly");
    }

    if (input.romoDays !== 1 && input.romoDays !== 7) { errors.push("romoDays"); }
    if (input.heldPass === "resident" && input.res < 1) { errors.push("residentHolder"); }
    return errors;
  }

  /*
   * Who is covered when passes admit "the pass holder and three additional adults".
   * slots: adult places available (4 per pass). reservedRes: places already taken by
   * US-resident pass holders (1 when the one pass is a resident's pass).
   * Places go to non-US residents first, because each of them saves the most.
   */
  function cover(nonres, res, slots, reservedRes) {
    var free = Math.max(0, slots - reservedRes);
    var cN = Math.min(nonres, free);
    var cR = reservedRes + Math.min(res - reservedRes, free - cN);
    return { nonres: cN, res: cR, leftNonres: nonres - cN, leftRes: res - cR };
  }

  function compute(input, data) {
    var errors = validate(input, data);
    if (errors.length) { return { ok: false, errors: errors }; }

    var rules = data.rules;
    var FEE = rules.nonresidentFee.amount;
    var PASS = rules.nonresidentPass.price;
    var RESPASS = rules.residentPass.price;
    var SLOTS = rules.passAdultsWherePerPerson.count;
    var MOTO_PER_PASS = rules.passMotorcycles.count;
    var MOTO_PER_TICKET = rules.motorcyclesPerEntrancePass.count;

    var N = input.nonres, R = input.res, K = input.kids, A = N + R;
    var mode = input.mode;
    var date = parseDate(input.date);
    var perPerson = mode === "person" || mode === "guided";
    var isGuided = mode === "guided";
    var isTour = mode === "tour";
    var V = (mode === "vehicle" || mode === "motorcycle") ? input.vehicles : 0;

    /* Parks in the order of the data file, without duplicates. */
    var parks = [];
    for (var i = 0; i < data.parks.length; i++) {
      if (input.parks.indexOf(data.parks[i].id) !== -1) { parks.push(data.parks[i]); }
    }
    var P = parks.length;
    /* The date on the form is the day the party enters its FIRST park. With two or more parks we
       do not know which day it reaches a park with a seasonal price (Glacier), so that park is
       counted at its regular, higher price, and the notice "glacRegular" gives the winter price. */
    var seasonUnsure = P >= 2;

    /* ---- Entrance fee and nonresident fee, park by park, with no pass ---- */
    var perPark = [];
    var sumEntrance = 0, sumNonres = 0, sumPerson = 0;
    for (i = 0; i < P; i++) {
      var pk = parks[i];
      var line = { id: pk.id, src: pk.src, unit: null, qty: null, variant: null, entrance: 0, personRate: null };
      var pr = rate(pk, "person", date, input.romoDays, seasonUnsure);
      line.personRate = pr.amount;
      if (mode === "vehicle") {
        var rv = rate(pk, "vehicle", date, input.romoDays, seasonUnsure);
        line.unit = rv.amount; line.qty = V; line.variant = rv.variant;
      } else if (mode === "motorcycle") {
        var rm = rate(pk, "motorcycle", date, input.romoDays, seasonUnsure);
        line.unit = rm.amount; line.qty = Math.ceil(V / MOTO_PER_TICKET); line.variant = rm.variant;
      } else if (perPerson) {
        line.unit = pr.amount; line.qty = A; line.variant = pr.variant;
      }
      if (!isTour) { line.entrance = line.unit * line.qty; }
      line.nonres = N * FEE;
      line.total = line.entrance + line.nonres;
      sumEntrance += line.entrance;
      sumNonres += line.nonres;
      sumPerson += pr.amount;
      perPark.push(line);
    }
    var visit = { entrance: sumEntrance, nonres: sumNonres, total: sumEntrance + sumNonres };

    /* Cost at the gates, across all parks, for the adults a pass does not cover (per-person entry). */
    function leftAtGate(c) {
      return c.leftNonres * (sumPerson + FEE * P) + c.leftRes * sumPerson;
    }

    var tourAfter = isTour && input.date >= rules.tourRuleStart.date;
    var tourBefore = isTour && !tourAfter;
    /* One pass covers one car or two motorcycles: how many such units the party has. */
    var units = mode === "vehicle" ? V : (mode === "motorcycle" ? Math.ceil(V / MOTO_PER_PASS) : 0);

    /*
     * Where official pages disagree, the main number is always the cautious count: the reading
     * that costs the visitor more. The other official reading goes in a field whose name ends
     * in "Other" (null when there is only one reading). Three such places:
     *   - a US resident's pass and the nonresident fee of the people travelling with the holder
     *     (USGS Store: not covered; National Park Service FAQ: covered);
     *   - a pass on a road-based commercial tour (national tour FAQ: cannot be used from
     *     2027-01-01; several park pages and the USGS Store: covers the holder and three more);
     *   - free entrance days (handled as a notice: every fee is counted as on a normal day).
     * A fourth one, guided activities and small-vehicle tours:
     *   - the count has every adult paying the per-person entrance fee (national pages), which
     *     is the larger reading; several park pages put that fee on the operator instead;
     *   - a pass is counted as NOT accepted. The national pages say passes are accepted on these
     *     tours, but the pages of Grand Canyon, Rocky Mountain and Grand Teton say passes are not
     *     accepted for a tour's entrance fee and do not say whether the $100 fee is then still
     *     waived; and if the park treats the activity as a road-based commercial tour, the
     *     national FAQ says a pass cannot waive the $100 fee from 2027-01-01. So with a pass the
     *     main number is "everything is still due at the gates", and the other reading ("the
     *     pass is accepted") goes beside it. The notice "guidedAsk" carries both wordings.
     */
    var heldRes = input.heldPass === "resident";

    /* ---- Buying Non-Resident Annual Passes ---- */
    var buy = null;
    if (N >= 1 && !tourAfter) {
      var best = null, k, c;
      if (mode === "vehicle" || mode === "motorcycle") {
        buy = { passes: units, passCost: units * PASS, gate: 0, total: units * PASS,
                gateOther: null, totalOther: null,
                covered: { nonres: N, res: R }, left: { nonres: 0, res: 0 },
                conditional: false, withResident: false };
      } else if (isTour) {
        /* A tour before the 2027 rule. Cautious count: the pass is not accepted, so it is paid
           for and every nonresident fee is still due. Other reading: each pass covers its holder
           and three more people. The number of passes is the cheapest one under that reading;
           ties go to fewer passes. */
        for (k = 1; k <= Math.ceil(N / SLOTS); k++) {
          c = cover(N, 0, k * SLOTS, 0);
          var gateIf = c.leftNonres * FEE * P;
          if (!best || k * PASS + gateIf < best.totalOther) {
            best = { passes: k, passCost: k * PASS, gate: visit.total, total: k * PASS + visit.total,
                     gateOther: gateIf, totalOther: k * PASS + gateIf,
                     covered: { nonres: c.nonres, res: 0 }, left: { nonres: c.leftNonres, res: 0 },
                     conditional: true, withResident: false };
          }
        }
        buy = best;
      } else if (heldRes) {
        /* Per person, and a US resident in the party already holds a pass. Non-Resident passes
           are added on top of it. Cautious count: the resident's pass covers entrance fees only,
           for its holder and three more adults. Try every number of passes, keep the cheapest. */
        for (k = 1; k <= Math.ceil(A / SLOTS); k++) {
          var onN = Math.min(N, k * SLOTS);               /* non-US residents on the new passes */
          var onR = Math.min(R - 1, k * SLOTS - onN);     /* other US residents on the new passes */
          var offN = N - onN, offR = (R - 1) - onR;       /* the holder rides on their own pass */
          var noEntrance = Math.max(0, offN + offR - (SLOTS - 1));
          var gateTop = noEntrance * sumPerson + offN * FEE * P;
          if (!best || k * PASS + gateTop < best.total) {
            best = { passes: k, passCost: k * PASS, gate: gateTop, total: k * PASS + gateTop,
                     gateOther: null, totalOther: null,
                     covered: { nonres: onN, res: onR }, left: { nonres: offN, res: offR },
                     conditional: false, withResident: true };
          }
        }
        buy = best;
      } else {
        /* Per person (on foot, bicycle, guided activity): try every number of passes and keep
           the cheapest. Ties go to fewer passes. */
        for (k = 1; k <= Math.ceil(A / SLOTS); k++) {
          c = cover(N, R, k * SLOTS, 0);
          var gate = leftAtGate(c);
          if (!best || k * PASS + gate < best.total) {
            best = { passes: k, passCost: k * PASS, gate: gate, total: k * PASS + gate,
                     gateOther: null, totalOther: null,
                     covered: { nonres: c.nonres, res: c.res },
                     left: { nonres: c.leftNonres, res: c.leftRes },
                     conditional: false, withResident: false };
          }
        }
        buy = best;
      }
      buy.guided = false;
      buy.mix = null;
      if (isGuided) {
        /* Cautious count: the entrance station does not accept the pass for this activity, so
           the pass is paid for and every fee is still due. Other reading: the pass is accepted
           (the numbers worked out above). The number of passes is the cheapest under that reading. */
        buy.gateOther = buy.gate;
        buy.totalOther = buy.total;
        buy.gate = visit.total;
        buy.total = buy.passCost + visit.total;
        buy.conditional = true;
        buy.guided = true;
      }
      if (mode === "person" && input.heldPass === "none" && R >= 1) {
        /* A mix can cost less: Non-Resident passes for some adults, and $80 Resident Annual Passes
           held by US residents for the rest. Counted the cautious way: a resident's pass covers
           entrance fees only, so a non-US resident left on one still owes $100 at each park. */
        var mix = null;
        for (k = 1; k <= Math.ceil(A / SLOTS); k++) {
          c = cover(N, R, k * SLOTS, 0);
          var restAll = c.leftNonres + c.leftRes;
          for (var j = 1; j <= c.leftRes; j++) {
            var onResPass = Math.min(j * SLOTS, restAll);
            var gateMix = (restAll - onResPass) * sumPerson + c.leftNonres * FEE * P;
            var totalMix = k * PASS + j * RESPASS + gateMix;
            if (!mix || totalMix < mix.total) {
              mix = { passes: k, resPasses: j, passCost: k * PASS + j * RESPASS, gate: gateMix, total: totalMix };
            }
            if (onResPass === restAll) { break; }
          }
        }
        if (mix && mix.total < buy.total && mix.total < visit.total) { buy.mix = mix; }
      }
    }

    /* ---- A pass someone in the party already holds (one pass) ---- */
    var held = null;
    if (input.heldPass !== "none") {
      /* readings: null, or which disagreement applies ("resident", "tour", "guided" or
         "guidedResident"). Then "due" is the cautious count and "dueOther" the other official
         reading. "guidedResident" has a middle one, "dueMid": the pass is accepted on the guided
         activity but, by the USGS Store wording, covers entrance fees only. */
      held = { type: input.heldPass, split: false, noWaiver: false, readings: null,
               due: null, dueMid: null, dueOther: null, covered: null, left: null, extra: null };
      if (mode === "vehicle" || mode === "motorcycle") {
        if (units > 1) {
          /* One pass covers one car (or two motorcycles). We do not know who rides where. */
          held.split = true;
        } else {
          held.covered = { nonres: N, res: R };
          held.left = { nonres: 0, res: 0 };
          if (heldRes && N >= 1) {
            held.readings = "resident";
            held.due = N * FEE * P;   /* USGS Store: the resident's pass covers no nonresident fees */
            held.dueOther = 0;        /* National Park Service FAQ: it covers them */
          } else {
            held.due = 0;
          }
        }
      } else if (perPerson) {
        /* The adults the pass admits: its holder and three more, non-US residents first. */
        var hc = cover(N, R, SLOTS, heldRes ? 1 : 0);
        held.covered = { nonres: hc.nonres, res: hc.res };
        held.left = { nonres: hc.leftNonres, res: hc.leftRes };
        if (isGuided) {
          /* Cautious count: the pass is not accepted for this activity, so everything is due. */
          held.readings = heldRes && N >= 1 ? "guidedResident" : "guided";
          held.due = visit.total;
          held.dueOther = leftAtGate(hc);
          if (heldRes && N >= 1) {
            held.dueMid = Math.max(0, A - SLOTS) * sumPerson + N * FEE * P;
          }
        } else if (heldRes && N >= 1) {
          held.readings = "resident";
          /* USGS Store: entrance fees for four adults, every nonresident fee still due. */
          held.due = Math.max(0, A - SLOTS) * sumPerson + N * FEE * P;
          /* National Park Service FAQ: entrance and nonresident fees for the four it admits. */
          held.dueOther = leftAtGate(hc);
        } else {
          held.due = leftAtGate(hc);
          if (!heldRes && hc.leftNonres + hc.leftRes > 0) {
            /* Would more Non-Resident passes for the rest be cheaper than paying at the gate? */
            var bestX = null;
            var maxX = Math.ceil((A - SLOTS) / SLOTS);
            for (var x = 1; x <= maxX; x++) {
              var cx = cover(N, R, (1 + x) * SLOTS, 0);
              var tx = x * PASS + leftAtGate(cx);
              if (!bestX || tx < bestX.total) {
                bestX = { passes: x, passCost: x * PASS, gate: leftAtGate(cx), total: tx,
                          left: { nonres: cx.leftNonres, res: cx.leftRes } };
              }
            }
            held.extra = bestX;
          }
        }
      } else if (tourAfter) {
        held.noWaiver = true;
        held.due = visit.total;
      } else {
        /* A tour before the 2027 rule. Cautious count: the pass is not accepted. Other reading:
           it covers its holder and three more (a US-resident holder takes one of the places). */
        var tc = cover(N, 0, SLOTS - (heldRes ? 1 : 0), 0);
        held.due = visit.total;
        held.covered = { nonres: tc.nonres, res: 0 };
        held.left = { nonres: tc.leftNonres, res: 0 };
        if (N >= 1) {
          held.readings = "tour";
          held.dueOther = tc.leftNonres * FEE * P;
        }
      }
    }

    /* ---- If a US resident in the party bought the Resident Annual Pass ----
       total: the cautious count (USGS Store). totalOther: the National Park Service FAQ. */
    var resBuy = null;
    if (input.heldPass === "none" && R >= 1 && N >= 1 && !isTour) {
      if (mode === "vehicle" || mode === "motorcycle") {
        if (units === 1) {
          resBuy = { total: RESPASS + N * FEE * P, totalOther: RESPASS };
        }
      } else {
        var rc = cover(N, R, SLOTS, 1);
        resBuy = { total: RESPASS + Math.max(0, A - SLOTS) * sumPerson + N * FEE * P,
                   totalOther: RESPASS + leftAtGate(rc) };
      }
      if (resBuy && isGuided) {
        /* Cautious count: the pass is not accepted for this activity. totalMid: it is accepted
           and, by the USGS Store wording, covers entrance fees only. */
        resBuy.totalMid = resBuy.total;
        resBuy.total = RESPASS + visit.total;
        resBuy.guided = true;
      }
    }

    /* ---- Which is cheaper (always by the cautious count) ---- */
    var verdict;
    if (N < 1) {
      /* Nobody owes the nonresident fee. What is left is the plain entrance fee. */
      if (isTour) {
        verdict = { kind: "noNonresTour", diff: 0 };
      } else if (held && held.split) {
        verdict = { kind: "heldSplit", diff: 0 };
      } else if (held && held.readings) {
        verdict = { kind: "heldGuidedDepends", diff: held.due - held.dueOther };
      } else if (held) {
        verdict = { kind: "noNonresHeld", diff: visit.total - held.due };
      } else {
        verdict = { kind: "noNonres", diff: 0 };
      }
    } else if (held) {
      if (held.split) {
        verdict = { kind: "heldSplit", diff: 0 };
      } else if (held.noWaiver) {
        verdict = { kind: "tourNoPass", diff: 0 };
      } else if (held.readings === "tour") {
        verdict = { kind: "heldTourDepends", diff: held.due - held.dueOther };
      } else if (held.readings === "guided" || held.readings === "guidedResident") {
        verdict = { kind: "heldGuidedDepends", diff: held.due - held.dueOther };
      } else if (held.readings === "resident") {
        verdict = buy.total < held.due
          ? { kind: "heldResBuy", diff: held.due - buy.total }
          : { kind: "heldResKeep", diff: buy.total - held.due };
      } else if (held.due === 0) {
        verdict = { kind: "heldCovered", diff: visit.total };
      } else if (held.extra && held.extra.total < held.due) {
        verdict = { kind: "heldBuyMore", diff: held.due - held.extra.total };
      } else {
        verdict = { kind: "heldPayRest", diff: held.extra ? held.extra.total - held.due : 0 };
      }
    } else if (tourAfter) {
      verdict = { kind: "tourNoPass", diff: 0 };
    } else if (buy.conditional) {
      /* diff: what the pass would save if the entrance station accepted it (negative: nothing). */
      verdict = { kind: buy.guided ? "guidedDepends" : "tourDepends", diff: visit.total - buy.totalOther };
    } else if (buy.total < visit.total) {
      verdict = { kind: "pass", diff: visit.total - buy.total };
    } else if (buy.total > visit.total) {
      verdict = { kind: "visit", diff: buy.total - visit.total };
    } else {
      verdict = { kind: "same", diff: 0 };
    }

    /* ---- Things the page should point out ---- */
    var notices = [];
    function has(id) { return input.parks.indexOf(id) !== -1; }
    var winterParks = [], oneDayParks = [];
    for (i = 0; i < perPark.length; i++) {
      if (perPark[i].variant === "winter") { winterParks.push(perPark[i].id); }
      if (perPark[i].variant === "oneDay") { oneDayParks.push(perPark[i].id); }
    }
    var freeDay = null;
    for (i = 0; i < rules.freeDays.dates.length; i++) {
      if (rules.freeDays.dates[i].date === input.date) { freeDay = rules.freeDays.dates[i]; }
    }
    if (freeDay) { notices.push("freeDay"); }
    /* The form only has the date for the first park. With two or more parks, point out a free
       entrance day that falls in the two weeks after it. */
    var freeDayNear = null;
    if (!freeDay && P >= 2) {
      var t0 = Date.UTC(date.y, date.m - 1, date.d);
      for (i = 0; i < rules.freeDays.dates.length; i++) {
        var fd = parseDate(rules.freeDays.dates[i].date);
        var gap = fd ? Math.round((Date.UTC(fd.y, fd.m - 1, fd.d) - t0) / 86400000) : -1;
        if (gap > 0 && gap <= 14 && !freeDayNear) { freeDayNear = rules.freeDays.dates[i]; }
      }
    }
    if (freeDayNear) { notices.push("freeDayNear"); }
    /* Whether a pass can stand in for the fee on a tour only matters when someone owes the fee. */
    if (tourAfter && N >= 1) { notices.push("tourFrom2027"); }
    if (tourBefore && N >= 1) { notices.push("tourBefore2027"); }
    if (isTour) { notices.push("tourOperatorPays"); }
    if (mode === "guided") { notices.push("guidedAsk"); }
    if (mode === "motorcycle") { notices.push("motorcyclePair"); }
    if (mode === "vehicle" && V > 1 && N >= 1) { notices.push("multiVehicle"); }
    /* Glacier and Rocky Mountain's fee pages put "non-commercial groups" travelling together in a
       vehicle under the per-person fee. Sequoia's and Grand Canyon's pages charge such groups in
       vehicles of up to 15 seats per vehicle. The count here is per vehicle; the notice gives
       what the entrance fee would be per person. */
    var orgGroup = null;
    if (mode === "vehicle" && (has("glac") || has("romo"))) {
      orgGroup = { parks: [], perVehicle: 0, perPerson: 0 };
      for (i = 0; i < perPark.length; i++) {
        if (perPark[i].id === "glac" || perPark[i].id === "romo") {
          orgGroup.parks.push(perPark[i].id);
          orgGroup.perVehicle += perPark[i].entrance;
          orgGroup.perPerson += A * perPark[i].personRate;
        }
      }
      notices.push("orgGroup");
    }
    if (winterParks.length) { notices.push("winterRate"); }
    if (!isTour && has("glac") && seasonUnsure) { notices.push("glacRegular"); }
    else if (!isTour && has("glac") && !winterParks.length) { notices.push("glacSummer"); }
    if (has("romo") && !isTour) { notices.push(input.romoDays === 1 ? "romoOneDay" : "romoSevenDay"); }
    if (has("seki")) { notices.push("sekiBoth"); }
    if (has("yell") && has("grte")) { notices.push("yellGrteBoth"); }
    else if (has("yell") || has("grte")) { notices.push("yellGrteOne"); }
    if (K > 0) { notices.push("kidsFree"); }
    if (R > 0) { notices.push("residentsNoFee"); }
    if (date.y > rules.freeDays.year) { notices.push("beyondPublished"); }

    return {
      ok: true,
      errors: [],
      input: { nonres: N, res: R, kids: K, parks: parks.map(function (p) { return p.id; }), mode: mode,
               vehicles: V, date: input.date, romoDays: input.romoDays, heldPass: input.heldPass },
      perPark: perPark,
      visit: visit,
      buy: buy,
      held: held,
      resBuy: resBuy,
      verdict: verdict,
      notices: notices,
      freeDay: freeDay,
      freeDayNear: freeDayNear,
      orgGroup: orgGroup,
      seasonUnsure: seasonUnsure,
      winterParks: winterParks,
      oneDayParks: oneDayParks,
      tourAfter: tourAfter,
      tourBefore: tourBefore,
      units: units
    };
  }

  var API = { compute: compute, validate: validate, parseDate: parseDate, inSeason: inSeason, rate: rate, cover: cover };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; }
  if (root) { root.PFC_CALC = API; }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
