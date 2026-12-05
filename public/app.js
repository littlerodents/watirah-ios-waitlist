(() => {
  const STRINGS = {
    en: {
      pageTitle: "Watirah for iPhone · Lock Screen GLP-1 Companion",
      brandName: "Watirah",
      navFeatures: "Features",
      navPricing: "Pricing",
      navWaitlist: "Waitlist",
      heroTitle: "GLP-1 tracking that lives on your Lock Screen.",
      heroSub: "Automatic Apple Health weight sync, discreet Lock Screen countdowns, and 30-day open pen alerts for iPhone.",
      heroCta: "Reserve $24.99/yr Early Access",
      lockDate: "Sunday, December 6",
      widgetShotLabel: "Next check",
      widgetShotValue: "2d 14h",
      widgetLevelLabel: "Est. level",
      widgetPenTitle: "Open pen window",
      widgetPenDays: "Day 11 of 30",
      widgetPenNote: "Room temp 24 C, do not freeze",
      healthSyncedLine: "Synced automatically from Apple Health",
      axisWeek1: "Week 1",
      axisWeek2: "Week 2",
      axisNow: "Today",
      healthWeightLabel: "Morning weigh-in",
      healthBriefLabel: "Clinic summary",
      healthBriefValue: "Arabic + English ready",
      ctrlDiscreetLabel: "Lock Screen privacy",
      ctrlDiscreetOff: "Off",
      ctrlDiscreetOn: "Discreet On",
      ctrlMedLabel: "Medication preview",
      featuresHeading: "Built for weekly habits, not daily busywork",
      feat1Title: "Zero manual weight typing",
      feat1Desc: "Connect Apple Health once so every morning scale weigh-in aligns beside your shot day and dosage step without opening another web sheet.",
      feat2Title: "Private on shared screens",
      feat2Desc: "Flip Discreet Mode on so iPhone Lock Screen widgets and reminders replace medication names and weights with quiet neutral labels.",
      feat3Title: "Protect every pen and clinic visit",
      feat3Desc: "Track official 30-day opened pen windows, Never Freeze cold storage alerts, 14-day gap restart prompts, and 1-tap Arabic plus English clinic briefs.",
      pricingHeading: "Keep manual logs free, pay only for iOS automation",
      planFreeName: "Free forever",
      planFreePrice: "$0",
      planFreeLead: "Core manual logging stays free with zero paywalls on your data.",
      planFreeItem1: "Manual dose log and rotation site reminder",
      planFreeItem2: "Hydration and side-effect journal",
      planFreeItem3: "Full JSON and CSV backup export anytime",
      planProName: "Watirah Pro Early Access",
      planProPrice: "$24.99 / year",
      planProLead: "Launch price will be $29.99/yr after TestFlight, including a 7-day App Store free trial.",
      planProItem1: "Interactive iOS Lock Screen and Home Screen widgets",
      planProItem2: "Automatic two-way Apple Health weight sync",
      planProItem3: "Estimated weekly medication curve inside the app",
      planProItem4: "Opened pen 30-day countdown and Never Freeze alert",
      planProItem5: "1-tap bilingual Arabic plus English clinic summary",
      pricingCta: "Lock $24.99/yr Founder Price",
      waitlistHeading: "Reserve your iOS TestFlight invite",
      waitlistSub: "We build the native iPhone app in 3 weeks if enough users want Lock Screen widgets and Apple Health sync.",
      labelEmail: "Email address",
      labelRegion: "Region",
      optRegionUsEu: "US / Canada / UK / EU",
      optRegionGcc: "UAE / Saudi / GCC",
      optRegionOther: "Other",
      labelMed: "Current medication",
      optMedOther: "Other / Considering",
      labelWtp: "After a 7-day free trial, would you pay $24.99/yr for iOS widgets + Apple Health sync?",
      wtpPay: "Yes, I would pay $24.99/yr",
      wtpLower: "I prefer $19.99/yr or a smaller one-time fee",
      wtpFree: "Free manual tier only",
      labelNote: "What frustrates you most about your current tracker? (Optional)",
      placeholderNote: "Paywalled CSV export, battery drain, no Arabic...",
      submitBtn: "Join iOS TestFlight Waitlist",
      submittingBtn: "Saving your spot...",
      submitSuccess: "You are on the TestFlight waitlist. We will only email once beta builds open.",
      submitUpdated: "Your preferences on the waitlist have been updated cleanly.",
      submitPreviewStatic: "Preview saved on this device. Cloud waitlist storage activates once backend hosting is linked, or tap below to copy your feedback for the founder.",
      copyFeedbackBtn: "Copy my feedback to share",
      copiedFeedbackBtn: "Copied to clipboard",
      submitBadEmail: "Please enter a valid email address.",
      submitError: "Could not save your request right now. Please try again in a moment.",
      footerDisclaimer: "Personal record-keeping companion only. Watirah does not provide medical advice, dosing changes, or off-label pen click calculations. Your email is used strictly once TestFlight invites open.",
      discreetMed: "Weekly routine",
      discreetLevel: "On schedule",
      discreetWeight: "Masked",
      discreetBrief: "Ready to export",
      discreetPenNote: "24 C storage OK",
      medLabels: {
        mounjaro: { name: "Mounjaro 5 mg", weight: "-4.2 kg in 8 wks", delta: "-4.2 kg", latest: "81.4 kg" },
        ozempic: { name: "Ozempic 1 mg", weight: "-3.8 kg in 8 wks", delta: "-3.8 kg", latest: "79.1 kg" },
      },
    },
    ar: {
      pageTitle: "وتيرة للآيفون · متابعة إبر التنحيف على شاشة القفل",
      brandName: "وتيرة",
      navFeatures: "المميزات",
      navPricing: "الأسعار",
      navWaitlist: "الحجز المبكر",
      heroTitle: "متابعة إبر التنحيف مباشرة على شاشة القفل.",
      heroSub: "مزامنة تلقائية للوزن عبر Apple Health، عد تنازلي سري على شاشة القفل، وتنبيهات صلاحية القلم 30 يوماً للآيفون.",
      heroCta: "احجز اشتراك الإطلاق 24.99 دولار سنوياً",
      lockDate: "الأحد، 6 ديسمبر",
      widgetShotLabel: "الموعد القادم",
      widgetShotValue: "يومان 14س",
      widgetLevelLabel: "المستوى التقديري",
      widgetPenTitle: "صلاحية القلم المفتوح",
      widgetPenDays: "اليوم 11 من 30",
      widgetPenNote: "حرارة الغرفة 24 مئوية، يُمنع التجميد",
      healthSyncedLine: "تتم المزامنة تلقائياً مع تطبيق صحتي في آيفون",
      axisWeek1: "الأسبوع 1",
      axisWeek2: "الأسبوع 2",
      axisNow: "اليوم",
      healthWeightLabel: "أحدث وزن صباحي",
      healthBriefLabel: "ملخص العيادة",
      healthBriefValue: "جاهز بالعربية والإنجليزية",
      ctrlDiscreetLabel: "خصوصية شاشة القفل",
      ctrlDiscreetOff: "إيقاف",
      ctrlDiscreetOn: "تفعيل الوضع الخاص",
      ctrlMedLabel: "معاينة الدواء",
      featuresHeading: "مصمم لعادة أسبوعية هادئة دون إدخال يدوي متعب",
      feat1Title: "توقف عن كتابة الوزن يدوياً",
      feat1Desc: "اربط تطبيق صحتي مرة واحدة ليرتبط وزنك الصباحي تلقائياً بموعد الأسبوع وتغيرات الجرعة دون فتح صفحات ويب كل يوم.",
      feat2Title: "خصوصية كاملة أمام العائلة",
      feat2Desc: "تفعيل الوضع الخاص يبدّل أسماء الأدوية والأرقام على شاشة القفل بعبارات محايدة لحماية خصوصيتك على الشاشات المشتركة.",
      feat3Title: "احمِ قلمك وموعد الطبيب",
      feat3Desc: "تنبيهات فتح القلم 30 يوماً ومنع التجميد، تحذير الانقطاع لأكثر من أسبوعين، وملخص واتساب ثنائي اللغة بضغطة واحدة.",
      pricingHeading: "التسجيل الأساسي مجاني للأبد، والاشتراك لأتمتة الآيفون فقط",
      planFreeName: "الباقة المجانية للأبد",
      planFreePrice: "0 دولار",
      planFreeLead: "التسجيل اليدوي وتصدير بياناتك يبقى مجانياً بالكامل.",
      planFreeItem1: "تسجيل الجرعات يدوياً وتنبيه تدوير المواضع",
      planFreeItem2: "سجل الترطيب والأعراض الجانبية",
      planFreeItem3: "نسخ احتياطي وتصدير CSV و JSON في أي وقت",
      planProName: "وتيرة برو للإطلاق المبكر",
      planProPrice: "24.99 دولار سنوياً",
      planProLead: "السعر الرسمي بعد الإطلاق 29.99 دولار سنوياً مع تجربة مجانية 7 أيام عبر App Store.",
      planProItem1: "ودجات تفاعلية على شاشة القفل والشاشة الرئيسية للآيفون",
      planProItem2: "مزامنة تلقائية للوزن عبر Apple Health",
      planProItem3: "منحنى المستوى التقديري الأسبوعي داخل التطبيق",
      planProItem4: "عداد صلاحية القلم 30 يوماً وتنبيه منع التجميد",
      planProItem5: "ملخص زيارة الطبيب بالعربية والإنجليزية بضغطة واحدة",
      pricingCta: "ثبّت سعر المؤسسين 24.99 دولار سنوياً",
      waitlistHeading: "احجز دعوتك لنسخة الآيفون التجريبية",
      waitlistSub: "سنبني تطبيق الآيفون الأصلي خلال 3 أسابيع فور تأكيد عدد كافٍ من المهتمين بودجات شاشة القفل والمزامنة التلقائية.",
      labelEmail: "البريد الإلكتروني",
      labelRegion: "المنطقة",
      optRegionUsEu: "أمريكا وكندا وبريطانيا وأوروبا",
      optRegionGcc: "الإمارات والسعودية ودول الخليج",
      optRegionOther: "دولة أخرى",
      labelMed: "العلاج الحالي",
      optMedOther: "نوع آخر أو قيد التقييم",
      labelWtp: "بعد تجربة مجانية 7 أيام، هل تدفع 24.99 دولار سنوياً لمزامنة Apple Health وودجات شاشة القفل؟",
      wtpPay: "نعم، سأدفع 24.99 دولار سنوياً",
      wtpLower: "أفضل 19.99 دولار سنوياً أو دفعة واحدة أقل",
      wtpFree: "أكتفي بالباقة المجانية اليدوية فقط",
      labelNote: "ما أكثر شيء يزعجك في تطبيق المتابعة الحالي؟ اختياري",
      placeholderNote: "الرسوم على التصدير، عدم وجود العربية، صعوبة التتبع...",
      submitBtn: "احجز مقعدي في TestFlight",
      submittingBtn: "جاري تسجيل الحجز...",
      submitSuccess: "تم تسجيل حجزك بنجاح. سنراسلك فقط عند فتح نسخة TestFlight التجريبية.",
      submitUpdated: "تم تحديث تفضيلاتك في قائمة الانتظار بنجاح.",
      submitPreviewStatic: "تم حفظ اختيارك محلياً للمعاينة. يمكنك نسخ ملخص رأيك بضغطة واحدة وإرساله للمؤسس مباشرة.",
      copyFeedbackBtn: "نسخ ملخص رأيي للمشاركة",
      copiedFeedbackBtn: "تم النسخ إلى الحافظة",
      submitBadEmail: "يرجى كتابة بريد إلكتروني صحيح.",
      submitError: "تعذر حفظ الطلب حالياً. حاول مرة أخرى بعد لحظات.",
      footerDisclaimer: "أداة متابعة شخصية فقط وليست استشارة طبية ولا توصية بتعديل الجرعات أو تقسيم الأقلام. يُستخدم بريدك لإرسال دعوة TestFlight فقط.",
      discreetMed: "روتين أسبوعي",
      discreetLevel: "منتظم",
      discreetWeight: "مخفي",
      discreetBrief: "جاهز للمشاركة",
      discreetPenNote: "الحفظ في 24 مئوية سليم",
      medLabels: {
        mounjaro: { name: "مونجارو 5 mg", weight: "نزول 4.2 كجم خلال 8 أسابيع", delta: "نزول 4.2 كجم", latest: "81.4 كجم" },
        ozempic: { name: "أوزمبيك 1 mg", weight: "نزول 3.8 كجم خلال 8 أسابيع", delta: "نزول 3.8 كجم", latest: "79.1 كجم" },
      },
    },
  };

  const urlParams = new URLSearchParams(window.location.search);
  const initialLang = urlParams.get("lang") === "ar" ? "ar" : "en";
  const sourceChannel = (urlParams.get("src") || "direct").slice(0, 48);

  const sessionKey = "watirah_waitlist_session";
  let sessionId = localStorage.getItem(sessionKey);
  if (!sessionId) {
    sessionId = "wl-" + Math.random().toString(36).slice(2, 12);
    localStorage.setItem(sessionKey, sessionId);
  }

  const state = {
    lang: initialLang,
    discreet: false,
    med: "mounjaro",
  };

  const isStaticHost = !window.WATIRAH_WAITLIST_ENDPOINT && (window.location.hostname.endsWith(".github.io") || urlParams.get("static") === "1");
  let lastSubmission = null;

  function trackEvent(eventType) {
    const payload = {
      event_type: eventType,
      session_id: sessionId,
      locale: state.lang,
      source: sourceChannel,
      created_at: new Date().toISOString(),
    };
    if (isStaticHost) {
      try {
        const key = "watirah_preview_events";
        const existing = JSON.parse(localStorage.getItem(key) || "[]");
        existing.push(payload);
        localStorage.setItem(key, JSON.stringify(existing.slice(-50)));
      } catch {
        // ignore storage quota errors
      }
      return;
    }
    const endpoint = window.WATIRAH_EVENT_ENDPOINT || "./api/event";
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  function applyPreviewState() {
    const t = STRINGS[state.lang];
    const medInfo = t.medLabels[state.med];

    const medLine = document.getElementById("lock-med-line");
    const levelEl = document.getElementById("lock-level");
    const weightLine = document.getElementById("lock-weight-line");
    const penNote = document.getElementById("lock-pen-note");
    const panelHeading = document.getElementById("panel-med-heading");
    const panelDelta = document.getElementById("panel-weight-delta");
    const panelWeight = document.getElementById("panel-latest-weight");
    const panelBrief = document.getElementById("panel-brief-status");
    const curveLine = document.getElementById("curve-line");
    const curveArea = document.getElementById("curve-area");

    if (state.discreet) {
      medLine.textContent = t.discreetMed;
      levelEl.textContent = t.discreetLevel;
      weightLine.textContent = t.discreetWeight;
      penNote.textContent = t.discreetPenNote;
      panelHeading.textContent = t.discreetMed;
      panelDelta.textContent = t.discreetWeight;
      panelWeight.textContent = t.discreetWeight;
      panelBrief.textContent = t.discreetBrief;
    } else {
      medLine.textContent = medInfo.name;
      levelEl.textContent = state.med === "ozempic" ? "64%" : "68%";
      weightLine.textContent = medInfo.weight;
      penNote.textContent = t.widgetPenNote;
      panelHeading.textContent = medInfo.name;
      panelDelta.textContent = medInfo.delta;
      panelWeight.textContent = medInfo.latest;
      panelBrief.textContent = t.healthBriefValue;
    }

    if (state.med === "ozempic") {
      curveLine.setAttribute("d", "M 20 94 C 65 54, 98 38, 138 44 C 185 52, 212 80, 245 88 C 288 48, 322 36, 360 40 C 382 44, 392 52, 400 58");
      curveArea.setAttribute("d", "M 20 94 C 65 54, 98 38, 138 44 C 185 52, 212 80, 245 88 C 288 48, 322 36, 360 40 C 382 44, 392 52, 400 58 L 400 118 L 20 118 Z");
    } else {
      curveLine.setAttribute("d", "M 20 102 C 55 46, 85 26, 120 34 C 170 46, 200 84, 240 94 C 280 42, 315 24, 355 32 C 378 36, 392 48, 400 54");
      curveArea.setAttribute("d", "M 20 102 C 55 46, 85 26, 120 34 C 170 46, 200 84, 240 94 C 280 42, 315 24, 355 32 C 378 36, 392 48, 400 54 L 400 118 L 20 118 Z");
    }
  }

  function applyLanguage(lang) {
    state.lang = lang === "ar" ? "ar" : "en";
    const t = STRINGS[state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.title = t.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && key in t) el.textContent = t[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && key in t) el.setAttribute("placeholder", t[key]);
    });

    const regionSelect = document.getElementById("wl-region");
    if (state.lang === "ar" && regionSelect.value === "us_eu") {
      regionSelect.value = "gcc";
    }

    document.getElementById("lang-en").classList.toggle("is-active", state.lang === "en");
    document.getElementById("lang-en").setAttribute("aria-pressed", String(state.lang === "en"));
    document.getElementById("lang-ar").classList.toggle("is-active", state.lang === "ar");
    document.getElementById("lang-ar").setAttribute("aria-pressed", String(state.lang === "ar"));

    applyPreviewState();
  }

  function selectPriceCta(eventName) {
    trackEvent(eventName);
    const payRadio = document.querySelector('input[name="wtp"][value="pay_24_99"]');
    if (payRadio) payRadio.checked = true;
    const waitlistEl = document.getElementById("waitlist");
    if (waitlistEl) waitlistEl.scrollIntoView({ behavior: "smooth" });
    const emailEl = document.getElementById("wl-email");
    if (emailEl) setTimeout(() => emailEl.focus({ preventScroll: true }), 320);
  }

  document.getElementById("lang-en").addEventListener("click", () => applyLanguage("en"));
  document.getElementById("lang-ar").addEventListener("click", () => applyLanguage("ar"));

  document.getElementById("discreet-off").addEventListener("click", () => {
    state.discreet = false;
    document.getElementById("discreet-off").classList.add("is-active");
    document.getElementById("discreet-off").setAttribute("aria-pressed", "true");
    document.getElementById("discreet-on").classList.remove("is-active");
    document.getElementById("discreet-on").setAttribute("aria-pressed", "false");
    trackEvent("discreet_toggle");
    applyPreviewState();
  });

  document.getElementById("discreet-on").addEventListener("click", () => {
    state.discreet = true;
    document.getElementById("discreet-on").classList.add("is-active");
    document.getElementById("discreet-on").setAttribute("aria-pressed", "true");
    document.getElementById("discreet-off").classList.remove("is-active");
    document.getElementById("discreet-off").setAttribute("aria-pressed", "false");
    trackEvent("discreet_toggle");
    applyPreviewState();
  });

  document.getElementById("med-mounjaro").addEventListener("click", () => {
    state.med = "mounjaro";
    document.getElementById("med-mounjaro").classList.add("is-active");
    document.getElementById("med-mounjaro").setAttribute("aria-pressed", "true");
    document.getElementById("med-ozempic").classList.remove("is-active");
    document.getElementById("med-ozempic").setAttribute("aria-pressed", "false");
    applyPreviewState();
  });

  document.getElementById("med-ozempic").addEventListener("click", () => {
    state.med = "ozempic";
    document.getElementById("med-ozempic").classList.add("is-active");
    document.getElementById("med-ozempic").setAttribute("aria-pressed", "true");
    document.getElementById("med-mounjaro").classList.remove("is-active");
    document.getElementById("med-mounjaro").setAttribute("aria-pressed", "false");
    applyPreviewState();
  });

  document.getElementById("hero-cta").addEventListener("click", () => selectPriceCta("hero_price_cta"));
  document.getElementById("pricing-cta").addEventListener("click", () => selectPriceCta("pricing_annual_click"));

  const topBar = document.getElementById("top-bar");
  window.addEventListener("scroll", () => {
    topBar.classList.toggle("is-scrolled", window.scrollY > 12);
  }, { passive: true });

  document.getElementById("waitlist-form").addEventListener("submit", async (evt) => {
    evt.preventDefault();
    const t = STRINGS[state.lang];
    const statusBox = document.getElementById("wl-status");
    const copyRow = document.getElementById("wl-copy-row");
    const copyBtn = document.getElementById("copy-feedback-btn");
    const submitBtn = document.getElementById("wl-submit");
    const email = document.getElementById("wl-email").value.trim();
    const region = document.getElementById("wl-region").value;
    const medication = document.getElementById("wl-med").value;
    const wtp = document.querySelector('input[name="wtp"]:checked')?.value || "pay_24_99";
    const note = document.getElementById("wl-note").value.trim();

    statusBox.hidden = true;
    statusBox.classList.remove("is-error");
    copyRow.hidden = true;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      statusBox.textContent = t.submitBadEmail;
      statusBox.classList.add("is-error");
      statusBox.hidden = false;
      return;
    }

    const payload = {
      email,
      region,
      medication,
      wtp,
      note,
      locale: state.lang,
      source: sourceChannel,
      session_id: sessionId,
      saved_at: new Date().toISOString(),
    };

    if (isStaticHost) {
      lastSubmission = payload;
      try {
        localStorage.setItem("watirah_preview_submission", JSON.stringify(payload));
      } catch {
        // ignore storage quota errors
      }
      statusBox.textContent = t.submitPreviewStatic;
      statusBox.hidden = false;
      copyBtn.textContent = t.copyFeedbackBtn;
      copyRow.hidden = false;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = t.submittingBtn;

    try {
      const endpoint = window.WATIRAH_WAITLIST_ENDPOINT || "./api/waitlist";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Request failed");

      statusBox.textContent = data.updated ? t.submitUpdated : t.submitSuccess;
      statusBox.hidden = false;
    } catch {
      statusBox.textContent = t.submitError;
      statusBox.classList.add("is-error");
      statusBox.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = t.submitBtn;
    }
  });

  document.getElementById("copy-feedback-btn").addEventListener("click", async () => {
    const t = STRINGS[state.lang];
    const copyBtn = document.getElementById("copy-feedback-btn");
    const fallback = (() => {
      try {
        return JSON.parse(localStorage.getItem("watirah_preview_submission") || "null");
      } catch {
        return null;
      }
    })();
    const data = lastSubmission || fallback;
    if (!data) return;

    const lines = [
      "Watirah iOS Early Feedback",
      `Email: ${data.email}`,
      `Region: ${data.region}`,
      `Medication: ${data.medication}`,
      `Willingness to pay: ${data.wtp}`,
      `Note: ${data.note || "(none)"}`,
      `Locale: ${data.locale}`,
      `Source: ${data.source}`,
    ].join("\n");

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(lines);
      } else {
        throw new Error("clipboard_unavailable");
      }
    } catch {
      const ta = document.createElement("textarea");
      ta.value = lines;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    copyBtn.textContent = t.copiedFeedbackBtn;
    setTimeout(() => {
      copyBtn.textContent = STRINGS[state.lang].copyFeedbackBtn;
    }, 2500);
  });

  applyLanguage(initialLang);
  trackEvent("page_view");
})();
