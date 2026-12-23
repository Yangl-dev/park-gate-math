/*
 * The calculator's page logic.
 *
 * formHtml()   the form markup (the build script bakes it into the page; the
 *              single-file preview calls it again when the language is switched)
 * buildModel() turns a calculation result into plain text blocks
 * resultHtml() draws those blocks as HTML
 * drawSheet()  draws the same blocks on a canvas, for the "save as image" button
 * init()       wires the form (browser only)
 *
 * Nothing here talks to a server. The numbers come from data/fees.js.
 */
(function (root) {
  "use strict";

  var isNode = typeof module !== "undefined" && module.exports;
  var STR = root.PFC_STR || (isNode ? require("./strings.js") : null);
  var CALC = root.PFC_CALC || (isNode ? require("./calc.js") : null);

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function parkById(data, id) {
    for (var i = 0; i < data.parks.length; i++) { if (data.parks[i].id === id) { return data.parks[i]; } }
    return null;
  }

  /* ------------------------------------------------------------------ form */

  function stepper(S, id, name, value, max) {
    return '<div class="stepper">' +
      '<button type="button" class="step" data-step="-1" data-for="' + id + '" aria-label="' + esc(S.form.fewer) + '">−</button>' +
      '<input id="' + id + '" name="' + name + '" type="number" inputmode="numeric" min="0" max="' + max + '" step="1" value="' + value + '">' +
      '<button type="button" class="step" data-step="1" data-for="' + id + '" aria-label="' + esc(S.form.more) + '">+</button>' +
      "</div>";
  }

  function formHtml(lang, data, links) {
    var S = STR[lang], F = S.form, h = [];
    h.push('<form id="pfc-form" class="calc" novalidate>');

    h.push('<fieldset><legend><span class="num">1</span>' + esc(F.s1) + "</legend>");
    h.push('<div class="people">');
    [["nonres", 2], ["res", 0], ["kids", 0]].forEach(function (f) {
      h.push('<div class="field"><label for="f-' + f[0] + '">' + esc(F[f[0]]) + "</label>" +
             stepper(S, "f-" + f[0], f[0], f[1], 99) +
             '<p class="hint">' + esc(F[f[0] + "Hint"]) +
             (f[0] === "res" && links && links.ids ? ' <a href="' + esc(links.ids) + '">' + esc(F.resLink) + "</a>" : "") +
             "</p></div>");
    });
    h.push("</div></fieldset>");

    h.push('<fieldset><legend><span class="num">2</span>' + esc(F.s2) + "</legend>");
    h.push('<div class="chips">');
    data.parks.forEach(function (p) {
      h.push('<label class="chip"><input type="checkbox" name="parks" value="' + p.id + '"><span>' +
             esc(S.parkName(p)) + (lang === "zh" ? ' <small lang="en">' + esc(p.en) + "</small>" : "") + "</span></label>");
    });
    h.push("</div>");
    h.push('<p class="hint">' + esc(F.parksHint) + "</p>");
    h.push('<div class="sub" id="pfc-romo" hidden><span class="sub-label" id="pfc-romo-label">' + esc(F.romo) + "</span>" +
           '<div class="pills" role="radiogroup" aria-labelledby="pfc-romo-label">' +
           '<label class="pill"><input type="radio" name="romoDays" value="7" checked><span>' + esc(F.romo7) + "</span></label>" +
           '<label class="pill"><input type="radio" name="romoDays" value="1"><span>' + esc(F.romo1) + "</span></label>" +
           "</div></div>");
    h.push("</fieldset>");

    h.push('<fieldset><legend><span class="num">3</span>' + esc(F.s3) + "</legend>");
    h.push('<div class="opts">');
    ["vehicle", "motorcycle", "person", "tour", "guided"].forEach(function (m, i) {
      h.push('<label class="opt"><input type="radio" name="mode" value="' + m + '"' + (i === 0 ? " checked" : "") + ">" +
             '<span class="opt-body"><span class="opt-t">' + esc(F.mode[m][0]) + '</span><span class="opt-d">' + esc(F.mode[m][1]) + "</span></span></label>");
    });
    h.push("</div>");
    h.push('<div class="sub" id="pfc-veh"><label class="sub-label" for="f-vehicles" id="pfc-veh-label"' +
           ' data-vehicle="' + esc(F.vehCount.vehicle) + '" data-motorcycle="' + esc(F.vehCount.motorcycle) + '">' +
           esc(F.vehCount.vehicle) + "</label>" + stepper(S, "f-vehicles", "vehicles", 1, 50) + "</div>");
    h.push("</fieldset>");

    h.push('<fieldset><legend><span class="num">4</span>' + esc(F.s4) + "</legend>");
    h.push('<div class="field"><label for="f-date">' + esc(F.date) + "</label>" +
           '<input id="f-date" name="date" type="date" min="' + data.checked + '" max="2029-12-31">' +
           '<p class="hint">' + esc(F.dateHint) + "</p></div>");
    h.push("</fieldset>");

    h.push('<fieldset><legend><span class="num">5</span>' + esc(F.s5) + "</legend>");
    h.push('<div class="opts">');
    ["none", "resident", "nonresident"].forEach(function (k, i) {
      h.push('<label class="opt"><input type="radio" name="heldPass" value="' + k + '"' + (i === 0 ? " checked" : "") + ">" +
             '<span class="opt-body"><span class="opt-t">' + esc(F.held[k]) + "</span></span></label>");
    });
    h.push("</div></fieldset>");

    h.push('<div class="go"><button type="submit" class="btn primary" id="pfc-submit">' + esc(F.submit) + "</button></div>");
    h.push('<div id="pfc-errors" class="errors" role="alert" tabindex="-1" hidden></div>');
    h.push("</form>");
    h.push('<section id="pfc-result" class="result" aria-live="polite" tabindex="-1" hidden></section>');
    return h.join("\n");
  }

  /* ----------------------------------------------------------------- model */

  function srcRef(S, data, id) {
    var s = data.sources[id];
    return { id: id, url: s.url, title: S.srcTitle[id], meta: S.srcMeta(s) };
  }

  function quoteRef(S, data, id) {
    var q = data.quotes[id];
    return { id: id, text: q.text, src: srcRef(S, data, q.src),
             gloss: S.gloss && S.gloss[id] ? S.gloss[id] : null, glossWord: S.glossWord || null };
  }

  /*
   * links: where the "More" links point (keys: tour, free, ids, table, pass, friend).
   * Pass null to leave them out, as the single-file preview does.
   */
  function buildModel(lang, r, data, links) {
    var S = STR[lang], T = S.res, usd = S.usd, i;
    var m = { lang: lang, heading: T.heading, cards: [], notices: [], assume: T.assume.slice(), disclaimer: T.disclaimer(data) };
    var inp = r.input;

    var parkNames = inp.parks.map(function (id) { return S.parkName(parkById(data, id)); });
    m.party = [T.party(inp), T.parksCount(inp.parks.length) + (lang === "zh" ? "（" : " (") + parkNames.join(S.listJoin) + (lang === "zh" ? "）" : ")"),
               S.modeShort[inp.mode](inp.vehicles), T.entering(inp.date)];

    m.verdictLabel = T.verdictLabel;
    m.verdict = T.verdict[r.verdict.kind](r);
    var gapWord = lang === "zh" ? "" : " ";
    if (r.buy && r.buy.mix) { m.verdict += gapWord + T.mixHint(r.buy.mix); }
    /* A pass already held only counts while it is valid: say so next to every answer that uses one.
       "heldCovered" says it in its own words; the other two answers are the same with or without a pass. */
    var noExpiryLine = ["heldCovered", "tourNoPass", "noNonresTour"];
    if (r.held && noExpiryLine.indexOf(r.verdict.kind) === -1) { m.verdict += gapWord + T.heldAssume; }
    m.verdictKind = r.verdict.kind;

    /* Card A: pay at each park */
    var a = { kind: "visit", title: inp.mode === "tour" ? T.aTitleTour : T.aTitle, amount: usd(r.visit.total),
              amounts: null, lines: [], paras: [], quotes: [], sources: [] };
    for (i = 0; i < r.perPark.length; i++) {
      var pp = r.perPark[i], park = parkById(data, pp.id);
      var tagKey = pp.variant === "standard" && park.oneDay ? "sevenDay" : (pp.variant || "standard");
      var o = { qty: pp.qty, unit: pp.unit, n: inp.nonres, tag: inp.mode === "tour" ? "" : T.tag[tagKey] };
      var calc = inp.mode === "vehicle" ? T.lineVehicle(o)
               : inp.mode === "motorcycle" ? T.lineMotorcycle(o)
               : inp.mode === "tour" ? T.lineTour(o) : T.linePerson(o);
      a.lines.push({ park: S.parkName(park), calc: calc, amount: usd(pp.total),
                     src: srcRef(S, data, inp.mode === "tour" ? "nps_tours" : pp.src) });
    }
    if (inp.mode === "tour") {
      a.paras.push(T.aNoteTour);
      a.quotes.push(quoteRef(S, data, "T1"));
    } else {
      a.sums = T.entranceSum + " " + usd(r.visit.entrance) + " · " + T.nonresSum + " " + usd(r.visit.nonres);
      if (inp.nonres > 0) { a.quotes.push(quoteRef(S, data, "G2")); }
      if (inp.mode === "motorcycle") { a.quotes.push(quoteRef(S, data, "P6")); }
    }
    if (r.freeDay && inp.nonres === 0) {
      /* Free entrance days: both official wordings. With a non-US resident in the party they sit in the box under the answer. */
      a.quotes.push(quoteRef(S, data, "G9"));
      a.quotes.push(quoteRef(S, data, "P4"));
    }
    m.cards.push(a);

    /* Card B: buy Non-Resident Annual Passes (not shown when one is already held).
       It is added after the card for a pass the party already holds. */
    var cardB = null;
    if (r.buy && inp.heldPass !== "nonresident") {
      var b = { kind: "buy", title: T.bTitle(r.buy.passes), amount: usd(r.buy.total), amounts: null,
                lines: [], paras: [], quotes: [], sources: [] };
      /* A guided activity: the main number has the pass not accepted. The sentences about what a
         pass covers describe the other reading, so they use that reading's numbers. */
      var gd = !!r.buy.guided;
      var bo = r.buy;
      if (gd) {
        bo = {};
        for (var bk in r.buy) { if (Object.prototype.hasOwnProperty.call(r.buy, bk)) { bo[bk] = r.buy[bk]; } }
        bo.gate = r.buy.gateOther;
        bo.total = r.buy.totalOther;
        b.paras.push(T.gBuyLead);
      }
      if (inp.mode === "vehicle") {
        b.paras.push(T.bVehicle(r.buy.passes));
      } else if (inp.mode === "motorcycle") {
        b.paras.push(T.bMotorcycle(r.buy.passes, inp.vehicles));
      } else if (inp.mode === "tour") {
        b.paras.push(T.bTour(r.buy));
      } else if (r.buy.withResident) {
        b.paras.push(T.bWithResident(bo));
      } else {
        b.paras.push(T.bPerson(bo));
        if (bo.left.nonres + bo.left.res > 0) { b.paras.push(T.bLeft(bo)); }
      }
      if (r.buy.conditional) {
        /* A pass on a tour before the 2027 rule, or on a guided activity: the cautious count
           first, the other reading second. */
        b.conditional = true;
        b.openQuotes = !gd;
        b.amount = null;
        b.amounts = [{ label: gd ? T.gNotAccepted : T.bNotAccepted, value: usd(r.buy.total), note: null, other: false },
                     { label: gd ? T.gAccepted : T.bAccepted, value: usd(r.buy.totalOther), note: null, other: true }];
      } else if (r.buy.gate > 0) {
        b.sums = T.passCost + " " + usd(r.buy.passCost) + " · " + T.gateCost + " " + usd(r.buy.gate);
      }
      if (r.buy.conditional) { b.paras.push(gd ? T.gAsk : T.bTourAsk); }
      if (r.buy.conditional && !gd) { b.paras.push(T.tourNewYear); }
      if (r.buy.mix) { b.paras.push(T.bMix(r.buy.mix)); }
      b.paras.push(T.bHolder);
      if (r.buy.conditional && !gd) {
        b.quotes.push(quoteRef(S, data, "T2"));
        b.quotes.push(quoteRef(S, data, "T4"));
        b.quotes.push(quoteRef(S, data, "ZION_T"));
        b.quotes.push(quoteRef(S, data, "U6"));
      } else {
        b.quotes.push(quoteRef(S, data, "G7"));
      }
      b.quotes.push(quoteRef(S, data, "R1"));
      b.quotes.push(quoteRef(S, data, "YELL_NORECEIPT"));
      cardB = b;
    }

    /* Card for a pass the party already holds */
    if (r.held && !r.held.noWaiver && (inp.nonres > 0 || r.held.readings)) {
      var hd = r.held;
      var hc = { kind: "held", title: T.hTitle[hd.type], amount: null, amounts: null, lines: [], paras: [], quotes: [], sources: [],
                 openQuotes: !!hd.readings };
      if (hd.split) {
        hc.paras.push(T.verdict.heldSplit(r));
        hc.quotes.push(quoteRef(S, data, "U4"));
      } else if (hd.readings === "tour") {
        /* A pass on a tour before the 2027 rule: the cautious count first, the other reading second. */
        hc.amounts = [{ label: T.hNotAccepted, value: usd(hd.due), note: null, other: false },
                      { label: T.hAccepted[hd.type], value: usd(hd.dueOther), note: T.hCovers(hd), other: true }];
        hc.paras.push(T.hTourAsk);
        hc.paras.push(T.tourNewYear);
        hc.quotes.push(quoteRef(S, data, "T2"));
        hc.quotes.push(quoteRef(S, data, "T4"));
        hc.quotes.push(quoteRef(S, data, "ZION_T"));
        hc.quotes.push(quoteRef(S, data, "U6"));
      } else if (hd.readings === "guided" || hd.readings === "guidedResident") {
        /* A pass on a guided activity: the cautious count (not accepted) first. The wording of both
           sides is in the box under the answer. */
        hc.openQuotes = hd.readings === "guidedResident";
        hc.amounts = [{ label: T.gNotAccepted, value: usd(hd.due), note: T.gHeldNotNote, other: false }];
        if (hd.readings === "guidedResident") {
          hc.amounts.push({ label: T.gHeldAccUsgs, value: usd(hd.dueMid), note: T.hUsgsNote(inp.mode), other: true });
          hc.amounts.push({ label: T.gHeldAccNps, value: usd(hd.dueOther), note: T.hNpsNote(inp.mode), other: true });
        } else {
          hc.amounts.push({ label: T.gAccepted, value: usd(hd.dueOther), note: T.hCovers(hd), other: true });
        }
        hc.paras.push(T.gHeldAsk);
        hc.paras.push(hd.type === "resident" ? T.hHolderRes : T.bHolder);
        if (hd.readings === "guidedResident") {
          hc.quotes.push(quoteRef(S, data, "U1"));
          hc.quotes.push(quoteRef(S, data, "G8"));
        }
        hc.quotes.push(quoteRef(S, data, hd.type === "resident" ? "R7" : "R1"));
      } else if (hd.readings === "resident") {
        /* A US resident's pass: the cautious count (USGS Store) first, the other reading second. */
        hc.amounts = [{ label: T.hCautiousRes, value: usd(hd.due), note: T.hUsgsNote(inp.mode), other: false },
                      { label: T.hOtherRes, value: usd(hd.dueOther), note: T.hNpsNote(inp.mode), other: true }];
        if (inp.mode === "person" || inp.mode === "guided") { hc.paras.push(T.hAdmits(hd)); }
        hc.paras.push(T.hDisagree);
        hc.paras.push(T.hHolderRes);
        hc.quotes.push(quoteRef(S, data, "U1"));
        hc.quotes.push(quoteRef(S, data, "G8"));
        hc.quotes.push(quoteRef(S, data, "R7"));
      } else {
        hc.amount = usd(hd.due);
        hc.amountLabel = T.hDue;
        if (inp.mode === "vehicle") { hc.paras.push(T.bVehicle(1)); }
        else if (inp.mode === "motorcycle") { hc.paras.push(T.bMotorcycle(1, inp.vehicles)); }
        else {
          hc.paras.push(T.hCovers(hd));
          if (hd.extra) { hc.paras.push(T.hExtra(hd.extra)); }
        }
        hc.paras.push(T.bHolder);
        hc.quotes.push(quoteRef(S, data, "G8"));
        hc.quotes.push(quoteRef(S, data, "R1"));
      }
      /* A pass only counts while it is valid, and only the pass itself counts. */
      hc.paras.push(T.hExpiry[hd.type]);
      hc.quotes.push(quoteRef(S, data, hd.type === "resident" ? "R7V" : "R4B"));
      hc.quotes.push(quoteRef(S, data, "YELL_NORECEIPT"));
      m.cards.push(hc);
    }
    if (cardB) { m.cards.push(cardB); }

    /* Card C: the US resident could buy the Resident Annual Pass */
    if (r.resBuy) {
      var rb = r.resBuy;
      m.cards.push({ kind: "resbuy", title: T.cTitle, amount: null,
        amounts: rb.guided
          ? [{ label: T.gNotAccepted, value: usd(rb.total), note: T.gHeldNotNote, other: false },
             { label: T.gHeldAccUsgs, value: usd(rb.totalMid), note: T.hUsgsNote(inp.mode), other: true },
             { label: T.gHeldAccNps, value: usd(rb.totalOther), note: T.hNpsNote(inp.mode), other: true }]
          : [{ label: T.hCautiousRes, value: usd(rb.total), note: T.hUsgsNote(inp.mode), other: false },
             { label: T.hOtherRes, value: usd(rb.totalOther), note: T.hNpsNote(inp.mode), other: true }],
        lines: [], paras: [rb.guided ? T.gResIntro : T.cIntro, T.hHolderRes, T.cEnd], openQuotes: true,
        quotes: [quoteRef(S, data, "U1"), quoteRef(S, data, "G8"), quoteRef(S, data, "R7")], sources: [] });
    }

    /* Notices. The ones about a point where official pages disagree go in a box right under the answer,
       with the original wording of both sides. The rest go in the list below the cards. */
    var GUIDED_OWN = [["grca", "GRCA_T1"], ["grca", "GRCA_NOPASS"], ["grte", "GRTE_T"], ["romo", "ROMO_T"],
                      ["zion", "ZION_NOPASS"], ["zion", "ZION_CGPASS"],
                      ["yose", "YOSE_CG"], ["seki", "SEKI_CG"]];
    var guidedQuotes = ["T5", "C3"];
    for (i = 0; i < GUIDED_OWN.length; i++) {
      if (inp.parks.indexOf(GUIDED_OWN[i][0]) !== -1) { guidedQuotes.push(GUIDED_OWN[i][1]); }
    }
    /* If the park treats the activity as a road-based commercial tour, this is the rule that applies. */
    guidedQuotes.push("T4");
    /* Organized groups in a private vehicle: the sentences of the parks picked, and one that says the opposite. */
    var groupQuotes = [];
    if (inp.parks.indexOf("glac") !== -1) { groupQuotes.push("GLAC_GROUP"); }
    if (inp.parks.indexOf("romo") !== -1) { groupQuotes.push("ROMO_GROUP"); }
    groupQuotes.push("SEKI_GROUP");
    if (inp.parks.indexOf("grca") !== -1) { groupQuotes.push("GRCA_GROUP"); }
    var DISAGREE = { freeDay: ["G9", "P4"],
                     tourFrom2027: ["T4", "T2", "ZION_T", "ACAD_T", "BRCA_T", "U6"],
                     tourBefore2027: ["T4", "T2", "ZION_T", "ACAD_T", "BRCA_T", "U6"],
                     guidedAsk: guidedQuotes };
    m.disagree = [];
    for (i = 0; i < r.notices.length; i++) {
      var code = r.notices[i];
      if (code === "glacSummer") { continue; }
      var linkKey = T.noticeLink[code];
      var item = { code: code, text: T.notice[code](r, data), link: links && linkKey && links[linkKey] ? links[linkKey] : null };
      if (DISAGREE[code] && (inp.nonres > 0 || code === "guidedAsk")) {
        item.quotes = DISAGREE[code].map(function (id) { return quoteRef(S, data, id); });
        m.disagree.push(item);
      } else {
        if (code === "orgGroup") {
          item.quotes = groupQuotes.map(function (id) { return quoteRef(S, data, id); });
        }
        m.notices.push(item);
      }
    }
    m.moreWord = T.more;
    m.disagreeTitle = T.disagreeTitle;
    m.noticesTitle = T.noticesTitle;
    m.assumeTitle = T.assumeTitle;
    m.srcWord = S.srcWord;
    m.quoteFrom = S.quoteFrom;
    m.save = T.save; m.saveHint = T.saveHint; m.again = T.again;
    m.sheetTitle = T.sheetTitle;
    return m;
  }

  /* ------------------------------------------------------------------ HTML */

  function srcLine(lang, srcWord, s) {
    return '<span class="src">' + esc(srcWord) + (lang === "zh" ? "：" : ": ") +
           '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.title) + "</a> " +
           '<span class="src-meta">' + (lang === "zh" ? "（" : "(") + esc(s.meta) + (lang === "zh" ? "）" : ")") + "</span></span>";
  }

  function srcHtml(m, s) { return srcLine(m.lang, m.srcWord, s); }

  /* One official quote: the English original, where it comes from, and on Chinese pages our gist of it. */
  function quoteHtml(lang, srcWord, q) {
    return '<blockquote><p lang="en">“' + esc(q.text) + "”</p>" +
           (q.gloss ? '<p class="gloss">' + esc(q.glossWord) + "：" + esc(q.gloss) + "</p>" : "") +
           "<footer>" + srcLine(lang, srcWord, q.src) + "</footer></blockquote>";
  }

  function cardHtml(m, c) {
    var h = ['<article class="card card-' + c.kind + (c.conditional ? " card-cond" : "") + '">'];
    h.push("<h3>" + esc(c.title) + "</h3>");
    if (c.amount !== null) {
      h.push('<p class="big">' + (c.amountLabel ? '<span class="big-label">' + esc(c.amountLabel) + "</span> " : "") + esc(c.amount) + "</p>");
    }
    if (c.amounts) {
      h.push('<div class="two">');
      c.amounts.forEach(function (x) {
        h.push('<div class="reading ' + (x.other ? "reading-other" : "reading-main") + '"><p class="reading-label">' + esc(x.label) + '</p><p class="big">' + esc(x.value) + "</p>" +
               (x.note ? '<p class="reading-note">' + esc(x.note) + "</p>" : "") + "</div>");
      });
      h.push("</div>");
    }
    if (c.lines.length) {
      h.push('<ul class="lines">');
      c.lines.forEach(function (l) {
        h.push('<li><span class="ln-top"><span class="ln-park">' + esc(l.park) + '</span><span class="ln-amt">' + esc(l.amount) + "</span></span>" +
               '<span class="ln-calc">' + esc(l.calc) + "</span>" + srcHtml(m, l.src) + "</li>");
      });
      h.push("</ul>");
    }
    if (c.sums) { h.push('<p class="sums">' + esc(c.sums) + "</p>"); }
    c.paras.forEach(function (p) { h.push("<p>" + esc(p) + "</p>"); });
    if (c.quotes.length) {
      /* Where a card shows two official readings, the original wording of both is open from the start. */
      h.push('<details class="quotes"' + (c.openQuotes ? " open" : "") + "><summary>" + esc(m.quoteFrom) + "</summary>");
      c.quotes.forEach(function (q) {
        h.push(quoteHtml(m.lang, m.srcWord, q));
      });
      h.push("</details>");
    }
    h.push("</article>");
    return h.join("");
  }

  function resultHtml(m) {
    var h = [];
    h.push('<h2 id="pfc-result-h">' + esc(m.heading) + "</h2>");
    h.push('<p class="party">' + m.party.map(esc).join(' <span class="dot">·</span> ') + "</p>");
    h.push('<div class="verdict verdict-' + esc(m.verdictKind) + '"><p class="verdict-label">' + esc(m.verdictLabel) + '</p><p class="verdict-text">' + esc(m.verdict) + "</p></div>");
    m.disagree.forEach(function (x) {
      h.push('<div class="disagree"><h3>' + esc(m.disagreeTitle) + "</h3><p>" + esc(x.text) +
             (x.link ? ' <a href="' + esc(x.link) + '">' + esc(m.moreWord) + "</a>" : "") + "</p>" +
             '<details class="quotes" open><summary>' + esc(m.quoteFrom) + "</summary>" +
             x.quotes.map(function (q) { return quoteHtml(m.lang, m.srcWord, q); }).join("") + "</details></div>");
    });
    h.push('<div class="cards">');
    m.cards.forEach(function (c) { h.push(cardHtml(m, c)); });
    h.push("</div>");
    if (m.notices.length) {
      h.push('<div class="notices"><h3>' + esc(m.noticesTitle) + "</h3><ul>");
      m.notices.forEach(function (x) {
        h.push("<li>" + esc(x.text) + (x.link ? ' <a href="' + esc(x.link) + '">' + esc(m.moreWord) + "</a>" : "") +
               (x.quotes ? '<details class="quotes"><summary>' + esc(m.quoteFrom) + "</summary>" +
                           x.quotes.map(function (q) { return quoteHtml(m.lang, m.srcWord, q); }).join("") + "</details>" : "") +
               "</li>");
      });
      h.push("</ul></div>");
    }
    h.push('<div class="assume"><h3>' + esc(m.assumeTitle) + "</h3><ul>");
    m.assume.forEach(function (x) { h.push("<li>" + esc(x) + "</li>"); });
    h.push("</ul></div>");
    h.push('<p class="disclaimer">' + esc(m.disclaimer) + "</p>");
    h.push('<div class="actions"><button type="button" class="btn" id="pfc-save">' + esc(m.save) + "</button>" +
           '<button type="button" class="btn ghost" id="pfc-again">' + esc(m.again) + "</button></div>");
    h.push('<p class="hint">' + esc(m.saveHint) + "</p>");
    h.push('<div id="pfc-sheet" class="sheet" hidden></div>');
    return h.join("\n");
  }

  /* ---------------------------------------------------------------- canvas */

  /* Break text into lines that fit. Latin words stay whole; Chinese breaks between characters. */
  function wrapText(ctx, text, maxWidth) {
    var units = String(text).match(/[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]|[^\s\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]+\s*|\s+/g) || [];
    var noStart = "，。；：、）」』？”’";
    var lines = [], line = "", i;
    /* A single piece wider than the line (a long address) is cut into characters. */
    var pieces = [];
    for (i = 0; i < units.length; i++) {
      if (ctx.measureText(units[i].replace(/\s+$/, "")).width > maxWidth) {
        var chars = Array.from(units[i]);
        for (var c = 0; c < chars.length; c++) { pieces.push(chars[c]); }
      } else {
        pieces.push(units[i]);
      }
    }
    units = pieces;
    for (i = 0; i < units.length; i++) {
      var u = units[i];
      var tryLine = line + u;
      if (line && ctx.measureText(tryLine.replace(/\s+$/, "")).width > maxWidth && noStart.indexOf(u.charAt(0)) === -1) {
        lines.push(line.replace(/\s+$/, ""));
        line = u.replace(/^\s+/, "");
      } else {
        line = tryLine;
      }
    }
    if (line.replace(/\s+$/, "")) { lines.push(line.replace(/\s+$/, "")); }
    return lines;
  }

  /* The fee sheet as a list of text rows: used by drawSheet, and easy to test. */
  function sheetRows(m, siteLabel) {
    var rows = [];
    rows.push({ t: m.sheetTitle, s: "title" });
    rows.push({ t: m.party.join(" · "), s: "body" });
    rows.push({ gap: 18 });
    rows.push({ t: m.verdictLabel, s: "label" });
    rows.push({ t: m.verdict, s: "verdict" });
    m.disagree.forEach(function (x) {
      rows.push({ gap: 22 });
      rows.push({ t: m.disagreeTitle, s: "label" });
      rows.push({ t: x.text, s: "body" });
    });
    m.cards.forEach(function (c) {
      rows.push({ gap: 26 }); rows.push({ rule: true }); rows.push({ gap: 20 });
      rows.push({ t: c.title, s: "h" });
      if (c.amount !== null) { rows.push({ t: (c.amountLabel ? c.amountLabel + " " : "") + c.amount, s: "big" }); }
      if (c.amounts) {
        c.amounts.forEach(function (x) {
          rows.push({ t: x.label + (m.lang === "zh" ? "：" : ": ") + x.value, s: x.other ? "line" : "mid" });
          if (x.note) { rows.push({ t: x.note, s: "small" }); }
        });
      }
      c.lines.forEach(function (l) { rows.push({ t: l.park + "  " + l.amount, s: "line" }); rows.push({ t: l.calc, s: "small" }); });
      if (c.sums) { rows.push({ t: c.sums, s: "small" }); }
      c.paras.forEach(function (p) { rows.push({ t: p, s: "body" }); });
    });
    if (m.notices.length) {
      rows.push({ gap: 26 }); rows.push({ rule: true }); rows.push({ gap: 20 });
      rows.push({ t: m.noticesTitle, s: "h" });
      m.notices.forEach(function (x) { rows.push({ t: "· " + x.text, s: "small" }); });
    }
    rows.push({ gap: 26 }); rows.push({ rule: true }); rows.push({ gap: 20 });
    rows.push({ t: m.assumeTitle, s: "h" });
    m.assume.forEach(function (x) { rows.push({ t: "· " + x, s: "small" }); });
    rows.push({ gap: 18 });
    rows.push({ t: m.disclaimer, s: "small" });
    var seen = {}, urls = [];
    m.cards.forEach(function (c) {
      c.lines.forEach(function (l) { if (!seen[l.src.url]) { seen[l.src.url] = 1; urls.push(l.src.url); } });
      c.quotes.forEach(function (q) { if (!seen[q.src.url]) { seen[q.src.url] = 1; urls.push(q.src.url); } });
    });
    m.disagree.forEach(function (x) {
      x.quotes.forEach(function (q) { if (!seen[q.src.url]) { seen[q.src.url] = 1; urls.push(q.src.url); } });
    });
    rows.push({ gap: 10 });
    rows.push({ t: m.srcWord + (m.lang === "zh" ? "：" : ": ") + urls.map(function (u) { return u.replace(/^https:\/\//, ""); }).join("  "), s: "tiny" });
    if (siteLabel) { rows.push({ t: siteLabel, s: "tiny" }); }
    return rows;
  }

  var SHEET_STYLE = {
    title: { size: 46, weight: "700", color: "#14302a", lh: 1.25 },
    h: { size: 31, weight: "700", color: "#14302a", lh: 1.3 },
    big: { size: 58, weight: "700", color: "#0f5c4a", lh: 1.2 },
    mid: { size: 34, weight: "700", color: "#0f5c4a", lh: 1.35 },
    verdict: { size: 33, weight: "700", color: "#14302a", lh: 1.4 },
    label: { size: 23, weight: "600", color: "#5b6b66", lh: 1.4 },
    line: { size: 28, weight: "600", color: "#1d2a27", lh: 1.45 },
    body: { size: 26, weight: "400", color: "#1d2a27", lh: 1.5 },
    small: { size: 23, weight: "400", color: "#46544f", lh: 1.5 },
    tiny: { size: 19, weight: "400", color: "#5b6b66", lh: 1.5 }
  };
  var SHEET_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", sans-serif';

  function drawSheet(canvas, m, siteLabel) {
    var W = 1080, PAD = 60, rows = sheetRows(m, siteLabel);
    var ctx = canvas.getContext("2d");
    function font(st) { return st.weight + " " + st.size + "px " + SHEET_FONT; }
    /* First pass: measure. */
    var laid = [], y = PAD, i, j;
    for (i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row.gap) { y += row.gap; continue; }
      if (row.rule) { laid.push({ rule: true, y: y }); y += 2; continue; }
      var st = SHEET_STYLE[row.s];
      ctx.font = font(st);
      var lines = wrapText(ctx, row.t, W - 2 * PAD);
      for (j = 0; j < lines.length; j++) {
        y += st.size * st.lh;
        laid.push({ text: lines[j], st: st, y: y - st.size * (st.lh - 1) / 2 - st.size * 0.22 });
      }
      y += 6;
    }
    var H = Math.ceil(y + PAD);
    canvas.width = W; canvas.height = H;
    ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#0f5c4a"; ctx.fillRect(0, 0, W, 14);
    ctx.textBaseline = "alphabetic";
    for (i = 0; i < laid.length; i++) {
      var it = laid[i];
      if (it.rule) { ctx.fillStyle = "#d5ddd9"; ctx.fillRect(PAD, it.y, W - 2 * PAD, 2); continue; }
      ctx.font = font(it.st); ctx.fillStyle = it.st.color;
      ctx.fillText(it.text, PAD, it.y);
    }
    return { width: W, height: H, rows: rows.length };
  }

  /* --------------------------------------------------------------- browser */

  function toInt(v) {
    if (v === "" || v === null || v === undefined) { return 0; }
    return Number(v);
  }

  function readForm(form) {
    var parks = [], boxes = form.querySelectorAll('input[name="parks"]:checked');
    for (var i = 0; i < boxes.length; i++) { parks.push(boxes[i].value); }
    function radio(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ""; }
    return {
      nonres: toInt(form.elements.nonres.value),
      res: toInt(form.elements.res.value),
      kids: toInt(form.elements.kids.value),
      parks: parks,
      mode: radio("mode"),
      vehicles: toInt(form.elements.vehicles.value),
      date: form.elements.date.value,
      romoDays: Number(radio("romoDays")),
      heldPass: radio("heldPass")
    };
  }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  function init(opts) {
    var doc = root.document;
    var lang = opts.lang, data = opts.data, S = STR[lang];
    var form = doc.getElementById("pfc-form");
    var out = doc.getElementById("pfc-result");
    var errBox = doc.getElementById("pfc-errors");
    if (!form || !out) { return null; }
    var links = opts.links || null;
    var calculated = false, lastModel = null, lastSheetUrl = null;

    if (!form.elements.date.value) { form.elements.date.value = todayIso() < data.checked ? data.checked : todayIso(); }

    function syncVisibility() {
      var romo = form.querySelector('input[name="parks"][value="romo"]');
      doc.getElementById("pfc-romo").hidden = !(romo && romo.checked);
      var modeEl = form.querySelector('input[name="mode"]:checked');
      var mode = modeEl ? modeEl.value : "vehicle";
      var veh = doc.getElementById("pfc-veh"), label = doc.getElementById("pfc-veh-label");
      veh.hidden = !(mode === "vehicle" || mode === "motorcycle");
      if (mode === "vehicle" || mode === "motorcycle") { label.textContent = label.getAttribute("data-" + mode); }
    }

    function showErrors(codes) {
      var h = "<ul>";
      for (var i = 0; i < codes.length; i++) {
        var e = S.err[codes[i]] || codes[i];
        h += "<li>" + esc(typeof e === "function" ? e(data) : e) + "</li>";
      }
      errBox.innerHTML = h + "</ul>";
      errBox.hidden = false;
      out.hidden = true;
    }

    function run(fromButton) {
      var r = CALC.compute(readForm(form), data);
      if (!r.ok) {
        if (fromButton || calculated) { showErrors(r.errors); if (fromButton) { errBox.focus(); } }
        return null;
      }
      errBox.hidden = true; errBox.innerHTML = "";
      lastModel = buildModel(lang, r, data, links);
      out.innerHTML = resultHtml(lastModel);
      out.hidden = false;
      calculated = true;
      if (fromButton) {
        var calm = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
        out.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
        out.focus({ preventScroll: true });
        if (root.PFC_COUNT) { root.PFC_COUNT.calcDone(); }
      }
      return r;
    }

    form.addEventListener("submit", function (e) { e.preventDefault(); run(true); });
    form.addEventListener("change", function () { syncVisibility(); if (calculated) { run(false); } });
    form.addEventListener("input", function (e) {
      if (calculated && e.target && e.target.type === "number") { run(false); }
    });
    form.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("button.step") : null;
      if (!btn) { return; }
      var input = doc.getElementById(btn.getAttribute("data-for"));
      var v = Math.round(toInt(input.value)) || 0;
      v += Number(btn.getAttribute("data-step"));
      v = Math.max(Number(input.min), Math.min(Number(input.max), v));
      input.value = String(v);
      if (calculated) { run(false); }
    });

    out.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.id === "pfc-again") {
        form.scrollIntoView({ block: "start" });
        form.elements.nonres.focus({ preventScroll: true });
      }
      if (t && t.id === "pfc-save" && lastModel) {
        var holder = doc.getElementById("pfc-sheet");
        var canvas = doc.createElement("canvas");
        drawSheet(canvas, lastModel, opts.siteLabel || "");
        var finish = function (url) {
          if (lastSheetUrl && /^blob:/.test(lastSheetUrl)) { URL.revokeObjectURL(lastSheetUrl); }
          lastSheetUrl = url;
          holder.innerHTML = "";
          var p = doc.createElement("p"); p.className = "hint"; p.textContent = S.res.saved; holder.appendChild(p);
          var img = doc.createElement("img"); img.alt = S.res.sheetTitle; img.src = url; img.className = "sheet-img"; holder.appendChild(img);
          var a = doc.createElement("a"); a.className = "btn"; a.href = url; a.download = S.res.sheetFile; a.textContent = S.res.download; holder.appendChild(a);
          holder.hidden = false;
        };
        if (canvas.toBlob) {
          canvas.toBlob(function (blob) { finish(blob ? URL.createObjectURL(blob) : canvas.toDataURL("image/png")); }, "image/png");
        } else {
          finish(canvas.toDataURL("image/png"));
        }
      }
    });

    syncVisibility();
    return { run: run, form: form };
  }

  var API = { esc: esc, formHtml: formHtml, buildModel: buildModel, resultHtml: resultHtml, sheetRows: sheetRows,
              srcRef: srcRef, quoteRef: quoteRef, srcLine: srcLine, quoteHtml: quoteHtml,
              wrapText: wrapText, drawSheet: drawSheet, init: init };
  if (isNode) { module.exports = API; }
  if (root) { root.PFC_APP = API; }

  /* On the site the page starts itself. The preview file sets PFC_MANUAL and starts it by hand. */
  if (root.document && !root.PFC_MANUAL) {
    var start = function () {
      var form = root.document.getElementById("pfc-form");
      if (!form) { return; }
      var holder = root.document.getElementById("pfc-app");
      var links = null;
      if (holder && holder.getAttribute("data-links")) {
        try { links = JSON.parse(holder.getAttribute("data-links")); } catch (e) { links = null; }
      }
      init({
        lang: /^zh/i.test(root.document.documentElement.lang || "") ? "zh" : "en",
        data: root.PFC_DATA,
        links: links,
        siteLabel: holder ? holder.getAttribute("data-site-label") || "" : ""
      });
    };
    if (root.document.readyState === "loading") { root.document.addEventListener("DOMContentLoaded", start); } else { start(); }
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
