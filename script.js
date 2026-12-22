const dialog = document.querySelector(".page-dialog");
const dialogTitle = dialog.querySelector("h2");
const dialogImage = dialog.querySelector("img");
const summaryImage = dialog.querySelector(".summary-page");
const mediaDialogContent = dialog.querySelector(".media-dialog-content");
const zoomReset = dialog.querySelector(".zoom-reset");
let dialogZoom = 100;

const applyDialogZoom = () => {
  mediaDialogContent.classList.toggle("zoom-scroll", dialogZoom > 100);
  [dialogImage, summaryImage].forEach((image) => {
    if (image.style.display !== "none") {
      image.style.width = `${dialogZoom}%`;
      image.style.maxWidth = "none";
      image.style.maxHeight = dialogZoom > 100 ? "none" : "";
    }
  });
  zoomReset.textContent = `${dialogZoom}%`;
};

dialog.querySelector(".zoom-in").addEventListener("click", () => {
  dialogZoom = Math.min(200, dialogZoom + 25);
  applyDialogZoom();
});
dialog.querySelector(".zoom-out").addEventListener("click", () => {
  dialogZoom = Math.max(100, dialogZoom - 25);
  applyDialogZoom();
});
zoomReset.addEventListener("click", () => {
  dialogZoom = 100;
  applyDialogZoom();
});
const dialogVideo = dialog.querySelector("video");
const menuToggle = document.querySelector(".menu-toggle");
const quickLinks = document.querySelector(".quick-links");
const progress = document.querySelector(".scroll-progress span");
const openingVideo = document.querySelector(".opening-video");
const soundToggle = document.querySelector(".sound-toggle");
const soundLabel = soundToggle.querySelector(".sound-label");

soundToggle.addEventListener("click", () => {
  const playing = openingVideo.muted;
  openingVideo.muted = !playing;
  openingVideo.volume = 0.72;
  soundToggle.classList.toggle("playing", playing);
  soundToggle.setAttribute("aria-pressed", String(playing));
  soundToggle.setAttribute("aria-label", playing ? "كتم الموسيقى" : "تشغيل الموسيقى");
  soundLabel.textContent = playing ? "كتم الموسيقى" : "تشغيل الموسيقى";
});

menuToggle.addEventListener("click", () => {
  const open = quickLinks.classList.toggle("open");
  menuToggle.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".quick-links a").forEach((link) => {
  link.addEventListener("click", () => {
    quickLinks.classList.remove("open");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll(".template-section").forEach((section) => revealObserver.observe(section));

const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

  if (!visible) return;
  const id = visible.target.id || "top";
  document.querySelectorAll(".quick-links a").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
  });
}, { threshold: [0.25, 0.5] });

document.querySelectorAll("main section[id]").forEach((section) => sectionObserver.observe(section));
sectionObserver.observe(document.querySelector("main"));

const updateProgress = () => {
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const value = height > 0 ? (window.scrollY / height) * 100 : 0;
  progress.style.width = `${Math.min(100, value)}%`;
};
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

const careerForm = document.querySelector("#career-form");
careerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(careerForm);
  const subject = `طلب توظيف — ${data.get("specialty") || "تخصص غير محدد"}`;
  const body = [
    "السيرة المهنية والتطوير الوظيفي",
    "",
    `الاسم: ${data.get("name") || ""}`,
    `رقم الهاتف: ${data.get("phone") || ""}`,
    `البريد الإلكتروني: ${data.get("email") || ""}`,
    `التخصص: ${data.get("specialty") || ""}`,
    `سنوات الخبرة: ${data.get("experience") || ""}`,
    `المؤهل العلمي: ${data.get("qualification") || ""}`,
    "",
    "المهارات والخبرات:",
    data.get("skills") || "",
    "",
    "يرجى إرفاق السيرة الذاتية قبل إرسال البريد."
  ].join("\n");
  window.location.href = `mailto:info@alghariebgco.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

const mediaCenter = document.querySelector("#media-center");
document.querySelector(".media-nav-button").addEventListener("click", () => {
  quickLinks.classList.remove("open");
  menuToggle.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  mediaCenter.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelectorAll(".media-tabs button").forEach((tab) => {
  tab.addEventListener("click", () => {
    const filter = tab.dataset.mediaFilter;
    document.querySelectorAll(".media-tabs button").forEach((item) => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
    });
    const grid = document.querySelector(".media-grid");
    const cards = [...document.querySelectorAll(".media-card")];
    document.querySelectorAll(".media-group-title").forEach((title) => title.remove());

    if (!window.originalMediaOrder) window.originalMediaOrder = cards;

    cards.forEach((card) => {
      card.classList.toggle("hidden", filter !== "all" && card.dataset.mediaType !== filter);
    });

    if (filter === "photo") {
      const categoryOf = (card) => {
        const source = card.querySelector("[data-media-src]")?.dataset.mediaSrc || "";
        const text = card.innerText;
        if (source.includes("/residential/") || source === "assets/canva-2.png" || text.includes("سكن")) return "residential";
        if (source.includes("/educational/") || text.includes("تعليمي")) return "educational";
        if (source.includes("/medical/") || text.includes("طبي") || text.includes("صح")) return "medical";
        return "varied";
      };
      const groups = [
        ["residential", "المشروعات السكنية"],
        ["educational", "المشروعات التعليمية"],
        ["medical", "المشروعات الطبية"],
        ["varied", "مشروعات متنوعة وإنشائية"]
      ];

      groups.forEach(([key, title]) => {
        const matches = cards.filter((card) => !card.classList.contains("hidden") && categoryOf(card) === key);
        if (!matches.length) return;
        const heading = document.createElement("h3");
        heading.className = "media-group-title";
        heading.textContent = title;
        grid.appendChild(heading);
        matches.forEach((card) => grid.appendChild(card));
      });
    } else if (filter === "all") {
      window.originalMediaOrder.forEach((card) => grid.appendChild(card));
    }
  });
});

document.querySelectorAll(".template-grid button").forEach((button) => {
  button.addEventListener("click", () => {
    dialogTitle.textContent = button.dataset.title;
    dialogZoom = 100;
    dialogVideo.pause();
    dialogVideo.style.display = "none";
    dialogImage.style.display = "block";
    summaryImage.style.display = "none";
    summaryImage.removeAttribute("src");
    if (button.dataset.summary) {
      summaryImage.src = button.dataset.summary;
      summaryImage.alt = "ملخص المشروعات السكنية المنتهية والجارية";
      summaryImage.style.display = "block";
    }
    dialogImage.src = button.dataset.page;
    dialogImage.alt = button.dataset.title;
    dialog.showModal();
    applyDialogZoom();
  });
});

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  dialogVideo.pause();
  dialogVideo.removeAttribute("src");
  dialogVideo.load();
  dialogZoom = 100;
  applyDialogZoom();
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

document.querySelectorAll("[data-media-view]").forEach((button) => {
  button.addEventListener("click", () => {
    dialogTitle.textContent = button.dataset.mediaTitle;
    dialogImage.style.display = "none";
    summaryImage.style.display = "none";
    summaryImage.removeAttribute("src");
    dialogVideo.style.display = "none";
    dialogVideo.pause();
    dialogVideo.removeAttribute("src");

    if (button.dataset.mediaView === "video") {
      dialogVideo.src = button.dataset.mediaSrc;
      dialogVideo.style.display = "block";
    } else {
      dialogImage.src = button.dataset.mediaSrc;
      dialogImage.alt = button.dataset.mediaTitle;
      dialogImage.style.display = "block";
    }

    dialog.showModal();
    dialogZoom = 100;
    applyDialogZoom();
  });
});

document.querySelectorAll(".news-source-button").forEach((button) => {
  button.addEventListener("click", () => {
    window.open(button.dataset.newsUrl, "_blank", "noopener,noreferrer");
  });
});
