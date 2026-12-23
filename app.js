const localData = {
  news: [
    {
      date: "2026-09-14",
      category: "BENDRUOMENĖ",
      title: "Sėkmės, Aidai!",
      text: "„Genio“ bendruomenė linki kuo didžiausios sėkmės, ištvermės ir sveikatos Aidui Ardzijauskui bėgime per Ameriką!",
      link: "articles/naujienos/sekmes-aidui-2026.html",
      image: "assets/sekmes-aidui-2026.jpg",
    },
    {
      date: "2026-09-13",
      category: "BENDRUOMENĖ",
      title: "Sugrįžome į „Genį“!",
      text: "Po vasaros atostogų mokyklos kiemas vėl prisipildė vaikų juoko, draugų susitikimų ir lietuviško šurmulio. Tegu nauji mokslo metai būna kupini atradimų ir gražių draugysčių!",
      link: "articles/naujienos/mokslo-metu-pradzia-2026.html",
    },
    {
      date: "2026–2027 mokslo metai",
      category: "BENDRUOMENĖ",
      title: "Sveikiname su 2026–2027 mokslo metais!",
      text: "Lauksime visų rugsėjo 12 d. San Francisko lituanistinėje mokykloje „Genys“.",
      link: "pages/mokslo-metu-info.html",
      image: "assets/google-site/82c8d45fc528f7c1.png",
    },
    {
      date: "2026-08-18",
      category: "ŠVENTĖS",
      title: "Kartu minėsime Lietuvos valstybines šventes",
      text: "Mokykloje tradicijas pažįstame gyvai – per istorijas, dainas ir bendras veiklas.",
      link: "articles/naujienos/sventes-2026.html",
      image: "assets/google-site/b4fdb7ffaf7d46ab.png",
    },
    {
      date: "2026-08-11",
      category: "KLASĖS",
      title: "Šeštadieniai, pilni lietuviškų atradimų",
      text: "Kalba, kūryba, žaidimas ir draugystė – kiekvienam amžiui pritaikyta programa.",
      link: "articles/naujienos/sestadieniai-2026.html",
      image: "pages/apie-mus/vaikai.jpg",
    },
  ],
  gallery: [
    {
      title: "Drauge į naujus metus",
      image: "pages/apie-mus/vaikai.jpg",
      position: "50% 50%",
    },
    {
      title: "Mokyklos bendruomenė",
      image: "assets/google-site/b4fdb7ffaf7d46ab.png",
      position: "22% 48%",
    },
    {
      title: "Mūsų mokytojų komanda",
      image: "pages/Mokytojai/mokytojos.png",
      position: "76% 55%",
    },
    {
      title: "Šeštadieninės pamokos",
      image: "assets/google-site/f603adf41b133926.png",
      position: "50% 24%",
    },
  ],
};
const englishData = {
  news: [
    {
      date: "2026-09-14",
      category: "COMMUNITY",
      title: "Good luck, Aidas!",
      text: "The Genys community wishes Aidas Ardzijauskas every success, endurance, and good health on his run across America!",
      link: "articles/naujienos/sekmes-aidui-2026.html",
      image: "assets/sekmes-aidui-2026.jpg",
    },
    {
      date: "2026-09-13",
      category: "COMMUNITY",
      title: "Welcome back to Genys!",
      text: "After the summer break, our schoolyard was once again filled with children’s laughter, reunions with friends, and the lively sound of Lithuanian. May the new school year bring discoveries and wonderful friendships!",
      link: "articles/naujienos/mokslo-metu-pradzia-2026.html",
    },
    {
      date: "2026–2027 school year",
      category: "COMMUNITY",
      title: "Welcome to the 2026–2027 school year!",
      text: "We look forward to welcoming everyone on September 12 at SF Genys.",
      link: "pages/mokslo-metu-info.html",
      image: "assets/google-site/82c8d45fc528f7c1.png",
    },
    {
      date: "2026-08-18",
      category: "CELEBRATIONS",
      title: "We will celebrate Lithuania’s national holidays together",
      text: "We discover traditions through stories, songs, and hands-on activities.",
      link: "articles/naujienos/sventes-2026.html",
      image: "assets/google-site/b4fdb7ffaf7d46ab.png",
    },
    {
      date: "2026-08-11",
      category: "CLASSES",
      title: "Saturdays full of Lithuanian discoveries",
      text: "Language, creativity, play, and friendship – a programme for every age.",
      link: "articles/naujienos/sestadieniai-2026.html",
    },
  ],
  gallery: [
    {
      title: "Together for a new year",
      image: "pages/apie-mus/vaikai.jpg",
      position: "50% 50%",
    },
    {
      title: "School community",
      image: "assets/google-site/b4fdb7ffaf7d46ab.png",
      position: "22% 48%",
    },
    {
      title: "Our teaching team",
      image: "pages/Mokytojai/mokytojos.png",
      position: "76% 55%",
    },
    {
      title: "Saturday classes",
      image: "assets/google-site/f603adf41b133926.png",
      position: "50% 24%",
    },
  ],
};
let database = localData;
let cmsContent = null;
let galleryManifest = [];
let galleryItems = [];
let activeGalleryIndex = -1;
let galleryLoadToken = 0;
function currentData(lang) {
  const fallback = lang === "en" ? englishData : database;
  const schoolNews = window.SiteContent?.schoolNews(
    cmsContent, database.news, lang === "en" ? englishData.news : undefined,
  ) ?? fallback.news;
  const facebookNews = Array.isArray(database.facebookNews) ? database.facebookNews : [];
  const news = (window.SiteContent?.sortNews([...facebookNews, ...schoolNews]) ?? schoolNews)
    .map((item) => (lang === "en" && item.en ? { ...item, ...item.en } : item));
  const gallery = cmsContent
    ? cmsContent.photos
      .map((photo) => ({
        title: lang === "en" ? (photo.alt_en || "School photo") : (photo.alt_lt || photo.alt || "Mokyklos nuotrauka"),
        title_lt: photo.alt_lt || photo.alt || "Mokyklos nuotrauka",
        title_en: photo.alt_en || "School photo",
        image: SiteContent.imageURL(photo.url),
        position: "50% 50%",
      }))
      .filter((photo) => photo.image)
    : fallback.gallery.map((photo) => ({
      ...photo,
      title_lt: photo.title_lt || photo.title,
      title_en: photo.title_en || photo.title,
      title: lang === "en" ? (photo.title_en || photo.title) : photo.title,
    }));
  const allGallery = SiteContent?.collectGalleryPhotos(galleryManifest, database, cmsContent) || [];
  return { news, gallery, allGallery };
}

function render(data) {
  const en = document.documentElement.lang === "en";
  const node = (tag, text, className) => {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  };
  const url = (value) =>
    window.SiteContent?.imageURL(value) || "pages/naujienos.html";
  const image = (source, alt = "") => {
    const img = node("img");
    img.src = url(source);
    img.alt = alt;
    img.loading = "lazy";
    return img;
  };
  const latest = document.querySelector("#latest-news");
  if (latest) {
    latest.replaceChildren();
    const n = data.news[0];
    if (n) {
      const card = node("article", undefined, "latest-card");
      const hasPoster = n.layout === "poster" && n.image;
      if (hasPoster) card.classList.add("latest-card--poster");
      const copy = node("div");
      const date = window.SiteContent?.formatNewsDate(n.date, en ? "en" : "lt") ?? (n.date || "");
      copy.append(
        node(
          "p",
          (en ? "LATEST NEWS" : "NAUJAUSIA NAUJIENA") + (date ? " · " + date : ""),
          "eyebrow",
        ),
        node("h2", n.title),
        node("p", n.text),
      );
      const link = node(
        "a",
        en ? "Read more →" : "Skaityti daugiau →",
        "btn btn-dark",
      );
      link.href = url(n.link);
      copy.append(link);
      if (hasPoster) {
        const posterLink = node("a", en ? "Open full-size poster ↗" : "Atverti viso dydžio plakatą ↗", "news-poster-link");
        posterLink.href = url(n.image);
        copy.append(posterLink);
      }
      const cover = image(n.image || "assets/sf-genys-community.png", n.imageAlt || "");
      if (hasPoster) {
        const posterCover = node("a", undefined, "news-poster-cover");
        posterCover.href = url(n.image);
        posterCover.setAttribute("aria-label", en ? "Open full-size poster" : "Atverti viso dydžio plakatą");
        posterCover.append(cover);
        card.append(posterCover);
      } else {
        card.append(cover);
      }
      card.append(copy);
      latest.append(card);
    }
  }
  const preview = document.querySelector("#news-preview");
  const images = [
    "assets/google-site/82c8d45fc528f7c1.png",
    "pages/apie-mus/vaikai.jpg",
    "pages/Mokytojai/mokytojos.png",
  ];
  if (preview)
    preview.replaceChildren(
      ...data.news.slice(latest && data.news.length ? 1 : 0).slice(0, 4).map((n, i) => {
        const card = node("a", undefined, "news-preview-card");
        card.href = url(n.link);
        card.append(
          image(n.image || images[i] || images[0], n.imageAlt || ""),
          node("span", n.category),
          node("b", n.title),
          node("small", n.text),
          node("em", en ? "Read more →" : "Skaityti daugiau →"),
        );
        return card;
      }),
    );
  const gallery = document.querySelector("#gallery-grid");
  const activeImage = activeGalleryIndex >= 0 ? galleryItems[activeGalleryIndex]?.image : null;
  galleryItems = data.allGallery;
  gallery.replaceChildren(
    ...data.gallery.map((g, i) => {
      const button = node("button", undefined, "gallery-item item-" + (i + 1));
      button.type = "button";
      button.setAttribute(
        "aria-label",
        (en ? "Open gallery image: " : "Atverti galerijos nuotrauką: ") + g.title,
      );
      button.style.setProperty(
        "--pos",
        /^\d{1,3}% \d{1,3}%$/.test(g.position) ? g.position : "50% 50%",
      );
      const src = g.image;
      const indicator = node("b", "↗");
      indicator.setAttribute("aria-hidden", "true");
      button.append(image(src, ""), node("span", g.title), indicator);
      const source = SiteContent.imageURL(src);
      const galleryIndex = galleryItems.findIndex((photo) => photo.image === source);
      button.disabled = galleryIndex < 0;
      button.addEventListener("click", () => openGallery(galleryIndex));
      return button;
    }),
  );
  const thumbnails = document.querySelector("#gallery-thumbnails");
  thumbnails.setAttribute("aria-label", en ? "Gallery photos" : "Galerijos nuotraukos");
  thumbnails.replaceChildren(
    ...galleryItems.map((photo, index) => {
      const title = localizedGalleryTitle(photo);
      const button = node("button", undefined, "gallery-thumbnail");
      button.type = "button";
      button.setAttribute("aria-pressed", String(index === activeGalleryIndex));
      button.setAttribute(
        "aria-label",
        en ? `View photo ${index + 1} of ${galleryItems.length}: ${title}` : `Peržiūrėti nuotrauką ${index + 1} iš ${galleryItems.length}: ${title}`,
      );
      const thumbnail = image(photo.image, "");
      thumbnail.decoding = "async";
      button.append(thumbnail, node("span", title));
      button.addEventListener("click", () => selectGalleryPhoto(index));
      return button;
    }),
  );
  if (!galleryItems.length) {
    thumbnails.append(node("p", en ? "No photos are available." : "Nuotraukų nėra."));
  }
  document.querySelectorAll(".gallery-open").forEach((button) => {
    button.disabled = !galleryItems.length;
    button.onclick = () => {
      if (galleryItems.length) openGallery();
    };
  });
  if (galleryModal.open) {
    if (activeImage) {
      const updatedIndex = galleryItems.findIndex((photo) => photo.image === activeImage);
      if (updatedIndex >= 0) activeGalleryIndex = updatedIndex;
    }
    updateGalleryModal();
  }
}

async function loadDatabase() {
  if (window.SiteContent) {
    const [data, content, photos] = await Promise.all([
      SiteContent.loadSiteData(),
      SiteContent.load(),
      SiteContent.loadGalleryManifest(),
    ]);
    if (Array.isArray(data?.news) && Array.isArray(data?.gallery)) database = data;
    cmsContent = content;
    galleryManifest = photos;
  }
  render(currentData(document.documentElement.lang));
  document.dispatchEvent(new CustomEvent("sf-genys-content-ready"));
}
async function loadTeachers() {
  const target = document.querySelector("#teachers-list");
  if (!target) return;
  try {
    const response = await fetch("data/teachers.json");
    if (!response.ok) throw Error();
    const data = await response.json();
    target.innerHTML = data.teachers
      .map(
        (teacher) =>
          `<a class="teacher-profile" href="${teacher.article}"><span class="teacher-initial" aria-hidden="true">${teacher.name.charAt(0)}</span><span><b>${teacher.name}</b><span>${teacher.role}</span></span></a>`,
      )
      .join("");
    document.dispatchEvent(new CustomEvent("sf-genys-content-ready"));
  } catch {
    target.innerHTML = "<p>Nepavyko įkelti mokytojų sąrašo.</p>";
  }
}
function localizedGalleryTitle(photo) {
  const en = document.documentElement.lang === "en";
  return photo?.[en ? "title_en" : "title_lt"] || (en ? "School photo" : "Mokyklos nuotrauka");
}
function updateGalleryModal() {
  const modal = document.querySelector("#gallery-modal");
  const photo = galleryItems[activeGalleryIndex];
  const en = document.documentElement.lang === "en";
  const close = modal.querySelector(".close-modal");
  const previous = modal.querySelector(".gallery-previous");
  const next = modal.querySelector(".gallery-next");
  const status = modal.querySelector(".gallery-modal-status");
  const image = modal.querySelector(".gallery-viewer > img");
  const emptyState = modal.querySelector(".gallery-empty-state");
  modal.querySelector("#gallery-modal-title").textContent = en ? "Photo gallery" : "Nuotraukų galerija";
  modal.querySelector(".gallery-thumbnail-grid").setAttribute("aria-label", en ? "Gallery photos" : "Galerijos nuotraukos");
  modal.querySelector(".gallery-viewer").setAttribute("aria-label", en ? "Selected photo" : "Pasirinkta nuotrauka");
  emptyState.textContent = en ? "Select a photo to view it." : "Pasirinkite nuotrauką, kad ją peržiūrėtumėte.";
  close.setAttribute("aria-label", en ? "Close gallery" : "Uždaryti galeriją");
  previous.setAttribute("aria-label", en ? "Previous photo" : "Ankstesnė nuotrauka");
  next.setAttribute("aria-label", en ? "Next photo" : "Kita nuotrauka");
  previous.disabled = !photo || activeGalleryIndex === 0;
  next.disabled = !photo || activeGalleryIndex === galleryItems.length - 1;
  for (const [index, thumbnail] of [...modal.querySelectorAll(".gallery-thumbnail")].entries()) {
    const selected = index === activeGalleryIndex;
    thumbnail.setAttribute("aria-pressed", String(selected));
    thumbnail.classList.toggle("selected", selected);
  }
  if (!photo) {
    modal.querySelector("#gallery-modal-caption").textContent = "";
    image.hidden = true;
    emptyState.hidden = false;
    status.textContent = en
      ? `${galleryItems.length} photos. Select a thumbnail to view a photo.`
      : `${galleryItems.length} nuotraukų. Pasirinkite miniatiūrą, kad peržiūrėtumėte nuotrauką.`;
    galleryLoadToken++;
    return;
  }
  emptyState.hidden = true;
  modal.querySelector("#gallery-modal-caption").textContent = localizedGalleryTitle(photo);
  image.alt = localizedGalleryTitle(photo);
  image.hidden = true;
  image.loading = "eager";
  image.decoding = "async";
  const loadToken = ++galleryLoadToken;
  status.textContent = en ? "Loading photo…" : "Įkeliama nuotrauka…";
  image.onload = () => {
    if (loadToken !== galleryLoadToken) return;
    image.hidden = false;
    status.textContent = en
      ? `Photo ${activeGalleryIndex + 1} of ${galleryItems.length}`
      : `Nuotrauka ${activeGalleryIndex + 1} iš ${galleryItems.length}`;
  };
  image.onerror = () => {
    if (loadToken !== galleryLoadToken) return;
    status.textContent = en ? "This photo could not be loaded." : "Nuotraukos nepavyko įkelti.";
  };
  image.src = photo.image;
  if (image.complete && image.naturalWidth) image.onload();
  modal.querySelectorAll(".gallery-thumbnail").item(activeGalleryIndex)?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function openGallery(index = -1) {
  activeGalleryIndex = Number.isInteger(index) && index >= 0 && index < galleryItems.length ? index : -1;
  const modal = document.querySelector("#gallery-modal");
  const thumbnails = document.querySelector("#gallery-thumbnails");
  const resetScroll = () => {
    for (const element of [modal, modal.querySelector(".gallery-modal-layout"), thumbnails]) {
      element.scrollTop = 0;
      element.scrollLeft = 0;
    }
  };
  resetScroll();
  updateGalleryModal();
  modal.showModal();
  requestAnimationFrame(() => {
    if (modal.open) resetScroll();
  });
}
function selectGalleryPhoto(index) {
  if (index < 0 || index >= galleryItems.length) return;
  activeGalleryIndex = index;
  updateGalleryModal();
}
function moveGallery(direction) {
  if (activeGalleryIndex < 0) return;
  const index = activeGalleryIndex + direction;
  if (index < 0 || index >= galleryItems.length) return;
  activeGalleryIndex = index;
  updateGalleryModal();
}
const galleryModal = document.querySelector("#gallery-modal");
document.querySelector(".close-modal").addEventListener("click", () => galleryModal.close());
galleryModal.querySelector(".gallery-previous").addEventListener("click", () => moveGallery(-1));
galleryModal.querySelector(".gallery-next").addEventListener("click", () => moveGallery(1));
galleryModal.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    moveGallery(-1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    moveGallery(1);
  }
});
galleryModal.addEventListener("click", (e) => {
  if (e.target.id === "gallery-modal") e.currentTarget.close();
});
const menuButton = document.querySelector(".menu-btn");
const mainNav = document.querySelector("#main-nav");
const dropdowns = [...mainNav.querySelectorAll(":scope > details")];
for (const dropdown of dropdowns) {
  dropdown.addEventListener("toggle", () => {
    if (dropdown.open) {
      dropdowns.forEach((other) => { if (other !== dropdown) other.open = false; });
    }
  });
}
const closeMenu = () => {
  dropdowns.forEach((dropdown) => { dropdown.open = false; });
  mainNav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute(
    "aria-label",
    document.documentElement.lang === "en" ? "Open menu" : "Atidaryti meniu",
  );
};
window.addEventListener("pageshow", (event) => {
  if (event.persisted) closeMenu();
});
menuButton.addEventListener("click", () => {
  if (mainNav.classList.contains("open")) return closeMenu();
  mainNav.classList.add("open");
  menuButton.setAttribute("aria-expanded", "true");
  menuButton.setAttribute(
    "aria-label",
    document.documentElement.lang === "en" ? "Close menu" : "Uždaryti meniu",
  );
});
document.querySelectorAll("#main-nav a").forEach((link) =>
  link.addEventListener("click", () => {
    document
      .querySelectorAll("#main-nav a")
      .forEach((a) => {
        a.classList.remove("active");
        a.removeAttribute("aria-current");
      });
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
    closeMenu();
  }),
);
document.addEventListener("click", (event) => {
  if (!mainNav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || event.defaultPrevented) return;
  const dropdown = dropdowns.find((item) => item.open);
  if (dropdown) {
    if (dropdown.contains(document.activeElement)) dropdown.querySelector("summary").focus();
    dropdown.open = false;
  } else if (mainNav.classList.contains("open")) {
    if (mainNav.contains(document.activeElement)) menuButton.focus();
    closeMenu();
  }
});
const translations = {
  en: {
    ".brand span:last-child": "SF<br><strong>„Genys“</strong>",
    '#main-nav [data-nav="home"]': "Home",
    '#main-nav [data-nav="about-overview"]': "About – overview",
    '#main-nav [data-nav="director"]': "From the Director",
    '#main-nav [data-nav="mission"]': "Mission and Goals",
    '#main-nav [data-nav="teachers"]': "Teachers",
    '#main-nav [data-nav="press"]': "In the Media",
    '#main-nav [data-nav="news"]': "News",
    '#main-nav [data-nav="activities"]': "Activities",
    '#main-nav [data-nav="classes"]': "Classes",
    '#main-nav [data-nav="parents-overview"]': "Parent Information",
    '#main-nav [data-nav="calendar"]': "Calendar",
    '#main-nav [data-nav="registration"]': "Registration",
    '#main-nav [data-nav="committee"]': "Parent Committee",
    '#main-nav [data-nav="items"]': "School Merchandise",
    '#main-nav [data-nav="family-links"]': "Family Resources",
    '#main-nav [data-nav="tuition"]': "Tuition",
    '#main-nav [data-nav="wishlist"]': "Amazon Wish List",
    '#main-nav [data-nav="duties"]': "Volunteer Duties",
    '#main-nav [data-nav="calendar-archive"]': "Calendar Archive",
    '#main-nav [data-nav="educators-overview"]': "Teacher Information",
    '#main-nav [data-nav="educator-links"]': "Teacher Resources",
    '#main-nav [data-nav="partners-overview"]': "Partners and Supporters",
    '#main-nav [data-nav="fundraising"]': "Fundraising",
    '#main-nav [data-nav="contacts"]': "Contact",
    '#main-nav [data-nav="about"]': "About",
    '#main-nav [data-nav="parents"]': "For Parents",
    '#main-nav [data-nav="educators"]': "For Teachers",
    '#main-nav [data-nav="partners"]': "Partners",
    ".portal-btn": "Register <span>→</span>",
    ".hero .eyebrow": "SAN FRANCISCO LITHUANIAN SCHOOL",
    ".hero h1": "Let’s nurture<br>Lithuanian heritage <i>together!</i>",
    ".hero-copy>p:not(.eyebrow)":
      "A place where Lithuanian language, culture, and traditions come alive.",
    ".hero-actions .btn": "Discover „Genys“ <span>→</span>",
    ".hero-actions .text-link": "News <span>↓</span>",
    ".hero-badge": "<b>SF · CA</b><span>Saturday school</span>",
    ".alert-label": "IMPORTANT NOTICE",
    ".alert p":
      "Registration for the new school year is now open. Join the „Genys“ community!",
    "#registration .eyebrow": "BUNNY CLUB · 2026–2027",
    "#registration h2": "Registration is<br><i>now open!</i>",
    "#registration .registration-lead":
      "We invite the youngest members of our community to join „Bunny Club“ – an early childhood learning group.",
    "#registration .registration-facts div:nth-child(1)":
      "<span>AGE</span><b>1–3 years, 11 months</b>",
    "#registration .registration-facts div:nth-child(2)":
      "<span>WHEN</span><b>Every other Saturday</b>",
    "#registration .registration-facts div:nth-child(3)":
      "<span>TIME</span><b>9:30 AM–12:00 PM</b>",
    "#registration .registration-text":
      "A fun, playful, and warm Lithuanian environment where little ones and their families learn the language, discover traditions, sing, play, create, and make friends. Afterwards, playtime continues at the school playground with parent supervision.",
    "#registration .btn": "Open registration form <span>↗</span>",
    "#registration .form-card-head span": "REGISTRATION FORM",
    "#registration .form-card-head small": "„Bunny Club“",
    "#school-registration .eyebrow": "GENYS · 2026–2027 SCHOOL YEAR",
    "#school-registration h2": "The Lithuanian journey<br>starts here.",
    "#school-registration-copy": "",
    ".school-registration-copy>p:not(.eyebrow):not(.payment-note)":
      "San Francisco Lithuanian School „Genys“ welcomes Lithuanian heritage children ages 4–14 to learn the Lithuanian language, discover Lithuanian culture, and begin or continue their learning journey.",
    ".deadline span": "REGISTRATION DEADLINE",
    ".deadline b": "By July 1",
    ".deadline small":
      "After July 1, 2026, the registration fee is non-refundable.",
    "#school-registration .btn": "Open school registration form <span>↗</span>",
    ".payment-note": "The registration fee is paid through Zeffy.",
    ".school-form .form-card-head span": "SCHOOL REGISTRATION FORM",
    ".school-form .form-card-head small": "For children ages 4–14",
    "#about .eyebrow": "OUR STORY",
    "#about h2": "Language, culture<br>and friendship.",
    "#about .intro-text p":
      "San Francisco Lithuanian School „Genys“ is a place where children learn Lithuanian and grow together through joyful experiences. We nurture a living connection with Lithuania and with one another.",
    "#about .text-link": "More about us <span>→</span>",
    "#news .eyebrow": "WHAT’S HAPPENING",
    "#news h2": "News and events",
    "#news .section-head .text-link": "All news <span>→</span>",
    ".news-archive-cta p":
      "Find all previous news and photographs in our news archive.",
    ".news-archive-cta .btn": "Open archive <span>→</span>",
    ".latest-card .eyebrow": "LATEST NEWS · 2026–2027",
    ".latest-card .btn": "Read more <span>→</span>",
    "#teachers .eyebrow": "OUR PEOPLE",
    "#teachers h2": "MEET OUR TEACHING TEAM",
    "#teachers .teachers-copy>p:not(.eyebrow)":
      "Teachers and volunteers create a welcoming space for language, creativity, play, and every child’s confidence.",
    "#teachers .btn": "Meet the team <span>→</span>",
    ".teacher-team-photo figcaption": "SF „Genys“ teaching team",
    ".teacher-card:nth-of-type(1) p":
      "<b>Language & writing</b><span>Speaking, reading, creating</span>",
    ".teacher-card:nth-of-type(2) p":
      "<b>Culture & traditions</b><span>Celebrations, songs, stories</span>",
    ".teacher-card:nth-of-type(3) p":
      "<b>Community</b><span>Growing together in the Bay Area</span>",
    ".quote": "“Lithuanian heritage lives when we share it.”",
    "#gallery .eyebrow": "MOMENTS",
    "#gallery h2": "Life at „Genys“",
    ".gallery-open": "Open gallery <span>↗</span>",
    "#calendar .eyebrow": "PLAN TOGETHER",
    "#calendar h2": "School year<br>calendar",
    "#calendar .calendar-copy>p:not(.eyebrow)":
      "Events, classes, celebrations, and important dates – all in one place.",
    "#calendar .text-link": "Open in Google Sheets <span>↗</span>",
    ".calendar-bar span": "<i></i> Live document",
    ".calendar-bar small":
      "Updates made in Google Sheets appear here automatically",
    "#contacts .eyebrow": "LET’S CONNECT",
    "#contacts h2": "Join<br>our community.",
    "#contacts>div>p:not(.eyebrow)":
      "Have a question about classes, registration, or our community? Get in touch – we would love to help.",
    ".contact-card div:nth-child(1)":
      "<span>Hours</span><b>Saturdays, 9:30 AM–1:30 PM</b>",
    ".contact-card div:nth-child(2)":
      "<span>Address</span><b>19806 Wisteria St<br>Castro Valley, CA 94546</b>",
    ".contact-card div:nth-child(3)": "<span>Online</span><b>sfgenys.org</b>",
    ".contact-card .btn": "Facebook <span>↗</span>",
    ".map-label span": "FIND US",
    ".map-label a": "Open in Maps ↗",
    ".footer-inner>span:first-child": "© 2026 SF Lithuanian School „Genys“",
    ".footer-inner>span:nth-child(2)": "Language connects us.",
  },
};
document.querySelectorAll("[data-lang]").forEach((button) =>
  button.addEventListener("click", () => {
    const lang = button.dataset.lang;
    try {
      localStorage.setItem("sf-genys-language", lang);
    } catch {}
    document.documentElement.lang = lang;
    closeMenu();
    document
      .querySelectorAll("[data-lang]")
      .forEach((item) => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
    const galleryClose = document.querySelector(".close-modal");
    if (galleryClose) {
      galleryClose.setAttribute(
        "aria-label",
        lang === "en" ? "Close gallery" : "Uždaryti galeriją",
      );
    }
    if (lang === "en") {
      Object.entries(translations.en).forEach(([selector, value]) => {
        const element = document.querySelector(selector);
        if (element) element.innerHTML = value;
      });
      render(currentData("en"));
      document.dispatchEvent(
        new CustomEvent("sf-genys-language-change", {
          detail: { language: "en" },
        }),
      );
    } else {
      window.location.reload();
    }
  }),
);
// Restore the language before loading remote content, so a late response
// cannot close a menu the visitor has already opened.
try {
  if (localStorage.getItem("sf-genys-language") === "en")
    document.querySelector('[data-lang="en"]').click();
} catch {}
loadDatabase();
loadTeachers();
