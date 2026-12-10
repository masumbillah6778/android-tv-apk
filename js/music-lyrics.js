/* =========================================================
   APP ID

   প্রতিটি HTML কপির জন্য আলাদা ID দিন।
========================================================= */

const APP_ID = "google-tv-copy-01";

const STORAGE_PREFIX = "google-tv-app:" + APP_ID + ":";


/* =========================================================
   CARD CONFIGURATION

   HTML থেকে কার্ড যুক্ত / পরিবর্তন / ডিলেট করবেন।
========================================================= */

const defaultCards = [

    {
        title:"আকাশ মাহমুদ",
        subtitle:"বাছাইকৃত গান",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/akash-mahmud.jpg",
        color:"blue",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-album/akash-mahmud-music-player.html",
        password:""
    },

    {
        title:"আমার দিন গুলো",
        subtitle:"হাবিব ওয়াহিদ",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/habib-ohid.jpg",
        color:"royal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/amar-din-gulo-sob.html",
        password:""
    },

    {
        title:"ব্যাক",
        subtitle:"(ডাউনলোড/আপলোড)",
        icon:"☁️",
        color:"teal",
        url:"#",
        password:"1234"
    }

];


/* =========================================================
   SOURCE OF TRUTH
========================================================= */

let cards = defaultCards.map(card => ({ ...card }));


/* ELEMENTS */

const cardGrid = document.getElementById("cardGrid");
const dashboard = document.getElementById("dashboard");

const SELECTED_INDEX_KEY = STORAGE_PREFIX + "selectedIndex";

let selectedIndex = 0;

try {
    const savedIndex = sessionStorage.getItem(SELECTED_INDEX_KEY);

    if (savedIndex !== null && Number.isInteger(Number(savedIndex))) {
        selectedIndex = Number(savedIndex);
    }
} catch(e) {}

let pendingCardIndex = -1;


/* =========================================================
   CARD SELECTION SOUND
========================================================= */

const selectionSound = new Audio(
    "https://masumbillah6778.github.io/tones/click-tone.mp3"
);

selectionSound.preload = "auto";

function playSelectionSound() {

    try {

        selectionSound.pause();

        selectionSound.currentTime = 0;

        const soundPlay = selectionSound.play();

        if (soundPlay && typeof soundPlay.catch === "function") {
            soundPlay.catch(() => {});
        }

    } catch(e) {}

}


/* =========================================================
   ERROR DETECTION
========================================================= */

window.addEventListener("error", function(event) {

    console.error(
        "APP ID:",
        APP_ID,
        "JavaScript Error:",
        event.message,
        "Line:",
        event.lineno
    );

});


/* =========================================================
   ICON
========================================================= */

function isImageUrl(value) {

    return /^https?:\/\/.+/i.test(
        String(value || "").trim()
    );

}


function createIcon(value) {

    const box = document.createElement("div");

    box.className = "card-icon";

    if (isImageUrl(value)) {

        const img = document.createElement("img");

        img.src = value;
        img.alt = "";

        img.onerror = function() {

            this.style.display = "none";
            box.textContent = "📺";

        };

        box.appendChild(img);

    } else {

        box.textContent = value || "📺";

    }

    return box;

}


/* =========================================================
   RENDER CARDS
========================================================= */

function renderCards() {

    cardGrid.innerHTML = "";

    if (selectedIndex < 0 || selectedIndex >= cards.length) {
        selectedIndex = 0;
    }

    cards.forEach((card,index) => {

        const a = document.createElement("a");

        a.href = "#";

        a.className = "card " + (card.color || "blue");

        a.dataset.index = index;

        a.addEventListener("click",function(event) {

            event.preventDefault();

            if (selectedIndex !== index) {
                playSelectionSound();
            }

            selectedIndex = index;

            updateSelection();

            openCard(index);

        });


        a.appendChild(createIcon(card.icon));


        const title = document.createElement("div");

        title.className = "card-title";

        title.textContent = card.title || "নতুন কার্ড";

        a.appendChild(title);


        const subtitle = document.createElement("div");

        subtitle.className = "card-subtitle";

        subtitle.textContent = card.subtitle || "";

        a.appendChild(subtitle);


        if (String(card.password || "").trim() !== "") {

            const lock = document.createElement("button");

            lock.type = "button";

            lock.className = "card-lock";

            lock.textContent = "🔒";

            lock.title = "পাসওয়ার্ডযুক্ত কার্ড";

            lock.addEventListener("click",function(event) {

                event.preventDefault();

                event.stopPropagation();

                if (selectedIndex !== index) {
                    playSelectionSound();
                }

                selectedIndex = index;

                updateSelection();

                openPasswordModal(index);

            });

            a.appendChild(lock);

        }

        cardGrid.appendChild(a);

    });

    updateSelection();

}


/* =========================================================
   SELECTION
========================================================= */

function updateSelection() {

    try {
        sessionStorage.setItem(
            SELECTED_INDEX_KEY,
            String(selectedIndex)
        );
    } catch(e) {}

    const all = document.querySelectorAll(".card");

    all.forEach((card,index) => {

        card.classList.toggle(
            "selected",
            index === selectedIndex
        );

    });

}


/* =========================================================
   OPEN CARD
========================================================= */

function openCard(index) {

    if (!cards[index]) return;

    const card = cards[index];

    if (String(card.password || "").trim() === "") {

        navigateToCard(index);

    } else {

        openPasswordModal(index);

    }

}


function navigateToCard(index) {

    const card = cards[index];

    if (!card || !card.url) return;

    if (card.url === "#") return;

    try {
        sessionStorage.setItem(
            SELECTED_INDEX_KEY,
            String(index)
        );
    } catch(e) {}

    window.location.href = card.url;

}


/* =========================================================
   PASSWORD MODAL
========================================================= */

function openPasswordModal(index) {

    pendingCardIndex = index;

    document.getElementById(
        "passwordCardName"
    ).textContent = cards[index].title || "কার্ড";

    document.getElementById(
        "enterPassword"
    ).value = "";

    document.getElementById(
        "passwordError"
    ).textContent = "";

    showModal("passwordModal");

    setTimeout(() => {

        document.getElementById(
            "enterPassword"
        ).focus();

    },100);

}


function checkPassword() {

    if (pendingCardIndex < 0) return;

    const card = cards[pendingCardIndex];

    if (!card) return;

    const entered =
        document.getElementById("enterPassword").value;

    if (entered === card.password) {

        document.getElementById(
            "passwordError"
        ).textContent = "";

        const index = pendingCardIndex;

        closeModal("passwordModal");

        pendingCardIndex = -1;

        navigateToCard(index);

    } else {

        const error =
            document.getElementById("passwordError");

        error.textContent =
            "আপনি ভুল পাসওয়ার্ড দিয়েছেন";

        error.style.color = "#ff3d3d";

        try {

            if ("speechSynthesis" in window) {

                window.speechSynthesis.cancel();

                const speech =
                    new SpeechSynthesisUtterance(
                        "আপনি ভুল পাসওয়ার্ড দিয়েছেন"
                    );

                speech.lang = "bn-BD";

                speech.rate = 0.9;

                window.speechSynthesis.speak(speech);

            }

        } catch(e) {}

        document.getElementById(
            "enterPassword"
        ).focus();

    }

}


/* =========================================================
   DETAILS: READ ONLY
========================================================= */

function openDetailsFromSettings() {

    closeModal("settingsModal");

    renderDetailsTable();

    showModal("detailsModal");

}


function renderDetailsTable() {

    const tbody =
        document.getElementById("detailsTableBody");

    tbody.innerHTML = "";

    cards.forEach((card,index) => {

        const tr = document.createElement("tr");


        const noTd = document.createElement("td");

        noTd.textContent = index + 1;

        tr.appendChild(noTd);


        const nameTd = document.createElement("td");

        nameTd.textContent = card.title || "";

        tr.appendChild(nameTd);


        const subTd = document.createElement("td");

        subTd.textContent = card.subtitle || "";

        tr.appendChild(subTd);


        const passwordTd = document.createElement("td");

        const passwordValue = document.createElement("span");

        passwordValue.className = "password-value";


        if (String(card.password || "").trim() !== "") {

            passwordValue.textContent = "••••••";

        } else {

            passwordValue.textContent = "পাসওয়ার্ড নেই";

            passwordValue.style.color = "#9aa9ca";

        }

        passwordTd.appendChild(passwordValue);

        tr.appendChild(passwordTd);


        const urlTd = document.createElement("td");

        if (card.url) {

            const urlText = document.createElement("span");

            urlText.textContent = card.url;

            urlText.style.maxWidth = "350px";

            urlText.style.display = "inline-block";

            urlText.style.overflow = "hidden";

            urlText.style.textOverflow = "ellipsis";

            urlText.style.whiteSpace = "nowrap";

            urlTd.appendChild(urlText);

        } else {

            urlTd.textContent = "—";

        }

        tr.appendChild(urlTd);

        tbody.appendChild(tr);

    });

}


/* =========================================================
   PASSWORD EYE
========================================================= */

function togglePassword(inputId,button) {

    const input = document.getElementById(inputId);

    if (input.type === "password") {

        input.type = "text";

        button.textContent = "🙈";

    } else {

        input.type = "password";

        button.textContent = "👁️";

    }

}


/* =========================================================
   MODAL
========================================================= */

function showModal(id) {

    document
        .getElementById(id)
        .classList.add("show");

}


function closeModal(id) {

    document
        .getElementById(id)
        .classList.remove("show");

}


/* SETTINGS BUTTON */

document
    .getElementById("settingsBtn")
    .addEventListener("click",function() {

        showModal("settingsModal");

    });


/* OUTSIDE CLICK */

document
    .querySelectorAll(".modal-overlay")
    .forEach(overlay => {

        overlay.addEventListener("click",function(event) {

            if (event.target === overlay) {

                overlay.classList.remove("show");

            }

        });

    });


/* =========================================================
   TV REMOTE NAVIGATION
========================================================= */

function getCardCenter(el) {

    const r = el.getBoundingClientRect();

    return {

        x: r.left + r.width / 2,

        y: r.top + r.height / 2

    };

}


function findNextCard(direction) {

    const elements =
        [...document.querySelectorAll(".card")];

    if (elements.length === 0) return -1;

    const current = elements[selectedIndex];

    if (!current) return -1;

    const c = getCardCenter(current);

    let bestIndex = -1;

    let bestScore = Infinity;


    elements.forEach((el,index) => {

        if (index === selectedIndex) return;

        const p = getCardCenter(el);

        const dx = p.x - c.x;

        const dy = p.y - c.y;

        let primary;

        let secondary;


        if (direction === "right") {

            if (dx <= 5) return;

            primary = dx;

            secondary = Math.abs(dy);

        }

        else if (direction === "left") {

            if (dx >= -5) return;

            primary = -dx;

            secondary = Math.abs(dy);

        }

        else if (direction === "down") {

            if (dy <= 5) return;

            primary = dy;

            secondary = Math.abs(dx);

        }

        else if (direction === "up") {

            if (dy >= -5) return;

            primary = -dy;

            secondary = Math.abs(dx);

        }


        const score = primary * 10 + secondary;

        if (score < bestScore) {

            bestScore = score;

            bestIndex = index;

        }

    });

    return bestIndex;

}


function moveSelection(direction) {

    const next = findNextCard(direction);

    if (next !== -1 && next !== selectedIndex) {

        playSelectionSound();

        selectedIndex = next;

        updateSelection();

        const card =
            document.querySelectorAll(".card")[next];

        if (card) {

            card.scrollIntoView({

                behavior:"smooth",

                block:"nearest",

                inline:"nearest"

            });

        }

    }

}


/* =========================================================
   TV REMOTE KEYBOARD
========================================================= */

document.addEventListener("keydown",function(event) {

    const key = event.key;

    const code = event.keyCode;

    const modalOpen =
        document.querySelector(".modal-overlay.show");


    if (modalOpen) {

        if (
            key === "Escape" ||
            key === "Backspace" ||
            key === "BrowserBack" ||
            key === "GoBack" ||
            code === 4 ||
            code === 10009
        ) {

            event.preventDefault();

            modalOpen.classList.remove("show");

        }

        return;

    }


    if (key === "ArrowRight") {

        event.preventDefault();

        moveSelection("right");

        return;

    }


    if (key === "ArrowLeft") {

        event.preventDefault();

        moveSelection("left");

        return;

    }


    if (key === "ArrowDown") {

        event.preventDefault();

        moveSelection("down");

        return;

    }


    if (key === "ArrowUp") {

        event.preventDefault();

        moveSelection("up");

        return;

    }


    if (
        key === "Enter" ||
        key === " " ||
        code === 13 ||
        code === 23
    ) {

        event.preventDefault();

        openCard(selectedIndex);

        return;

    }


    if (
        key === "Escape" ||
        key === "Backspace" ||
        key === "BrowserBack" ||
        key === "GoBack" ||
        code === 4 ||
        code === 10009
    ) {

        event.preventDefault();

        if (window.history.length > 1) {

            window.history.back();

        }

    }

});


/* =========================================================
   WIFI
========================================================= */

function updateWifiStatus() {

    const icon = document.getElementById("wifiPath");

    const text = document.getElementById("wifiText");


    if (navigator.onLine) {

        icon.setAttribute("stroke","#45e68a");

        text.textContent = "অনলাইন";

        text.style.color = "#45e68a";

    } else {

        icon.setAttribute("stroke","#ff3d3d");

        text.textContent = "অফলাইন";

        text.style.color = "#ff3d3d";

    }

}


window.addEventListener("online",updateWifiStatus);

window.addEventListener("offline",updateWifiStatus);


/* =========================================================
   CLOCK
========================================================= */

function updateClock() {

    const now = new Date();

    const time =
        now.toLocaleTimeString("en-US",{

            hour:"numeric",

            minute:"2-digit",

            hour12:true

        });

    document.getElementById("clock").textContent = time;

}


/* =========================================================
   INITIAL LOAD
========================================================= */

try {

    renderCards();

    updateWifiStatus();

    updateClock();

    setInterval(updateClock,1000);

    setTimeout(() => {

        dashboard.focus();

    },200);

} catch(error) {

    console.error(
        "APP ID:",
        APP_ID,
        "INITIAL LOAD ERROR:",
        error
    );

}








/* =========================================================
   APP ID

   প্রতিটি HTML কপির জন্য আলাদা ID দিন।
========================================================= */

const APP_ID = "google-tv-copy-01";

const STORAGE_PREFIX = "google-tv-app:" + APP_ID + ":";


/* =========================================================
   CARD CONFIGURATION

   HTML থেকে কার্ড যুক্ত / পরিবর্তন / ডিলেট করবেন।
========================================================= */

const defaultCards = [

    {
        title:"পাখি গেছে আমার উড়িয়া",
        subtitle:"আকাশ মামুদ ও লাইলা",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/akash-mahmud.jpg",
        color:"blue",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/amar-mon-pakhi.html",
        password:""
    },

    {
        title:"আমার দিন গুলো",
        subtitle:"হাবিব ওয়াহিদ",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/habib-ohid.jpg",
        color:"royal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/amar-din-gulo-sob.html",
        password:""
    },

    {
        title:"শিকল বেরি - ২",
        subtitle:"শিমুল",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/shimul-hasan.jpg",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/shikol-beri-2.html",
        password:""
    },

    {
        title:"জগতের পিরিত ভালানা",
        subtitle:"ঝিনুক",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/jhinuk.png",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/jogoter-pirit-volona.html",
        password:""
    },

    {
        title:"আমার মন মজাইয়া রে",
        subtitle:"শফি, সায়েরা, খাইরুল, অঙ্কন",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/sofi.jpg",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/amar-mon-mojaya-re.html",
        password:""
    },

    {
        title:"যদি আর এক জনম",
        subtitle:"এস এম শরৎ",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/sorot.jpg",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/jodi-ar-ak-jonom.html",
        password:""
    },

    {
        title:"তোর পিরিতে",
        subtitle:"জুবিন গার্গ ও জিত গাঙ্গুলি",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/zubeen-jeet.jpg",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/tor-pirite-pagol.html",
        password:""
    },

    {
        title:"শান্তিতে ঘুমাইয়ো পাখি",
        subtitle:"সামিয়া চৌধুরী",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/samiya-chowdhury.jpg",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/santite-gumaio-pakhi.html",
        password:""
    },

    {
        title:"অন্তরেতে দাগ লাগাইয়া রে",
        subtitle:"লায়লা",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/laila.png",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/onterete-dag-lagaiya-re.html",
        password:""
    },

    {
        title:"মানুষ নামের আপন জন",
        subtitle:"ক্ষ্যাপা মুসা",
        icon:"https://masumbillah6778.github.io/images/music-cover-photo/musa.jpg",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/manush-namer-aponjon.html",
        password:""
    },

    {
        title:"কিসিচে তুম পেয়ার করো",
        subtitle:"কুমার শানু, অলকা ইয়াগনিক",
        icon:"☁️",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/kisi-se-tum-pyar-karo.html",
        password:""
    },

    {
        title:"আয়া রে",
        subtitle:"কুনাল গাঞ্জাওয়ালা ও সুনিধি চৌহান",
        icon:"☁️",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/aya-re.html",
        password:""
    },

    {
        title:"আমার মন মজাইয়া রে",
        subtitle:"(ডাউনলোড/আপলোড)",
        icon:"☁️",
        color:"teal",
        url:"https://masumbillah6778.github.io/android-tv-apk/card/music-lyric/amar-mon-mojaya-re.html",
        password:""
    }

];


/* =========================================================
   SOURCE OF TRUTH

   কার্ডের তালিকা HTML থেকেই আসবে।
   LocalStorage কার্ডের তালিকাকে পরিবর্তন করবে না।
========================================================= */

let cards = defaultCards.map(card => ({ ...card }));


/* ELEMENTS */

const cardGrid = document.getElementById("cardGrid");
const dashboard = document.getElementById("dashboard");

let selectedIndex = 0;
let pendingCardIndex = -1;


/* =========================================================
   ERROR DETECTION
========================================================= */

window.addEventListener("error", function(event) {

    console.error(
        "APP ID:",
        APP_ID,
        "JavaScript Error:",
        event.message,
        "Line:",
        event.lineno
    );

});


/* =========================================================
   ICON
========================================================= */

function isImageUrl(value) {

    return /^https?:\/\/.+/i.test(
        String(value || "").trim()
    );

}


function createIcon(value) {

    const box = document.createElement("div");

    box.className = "card-icon";

    if (isImageUrl(value)) {

        const img = document.createElement("img");

        img.src = value;
        img.alt = "";

        img.onerror = function() {

            this.style.display = "none";
            box.textContent = "📺";

        };

        box.appendChild(img);

    } else {

        box.textContent = value || "📺";

    }

    return box;

}


/* =========================================================
   RENDER CARDS
========================================================= */

function renderCards() {

    cardGrid.innerHTML = "";

    cards.forEach((card,index) => {

        const a = document.createElement("a");

        a.href = "#";

        a.className = "card " + (card.color || "blue");

        a.dataset.index = index;

        a.addEventListener("click",function(event) {

            event.preventDefault();

            selectedIndex = index;

            updateSelection();

            openCard(index);

        });


        a.appendChild(createIcon(card.icon));


        const title = document.createElement("div");

        title.className = "card-title";

        title.textContent = card.title || "নতুন কার্ড";

        a.appendChild(title);


        const subtitle = document.createElement("div");

        subtitle.className = "card-subtitle";

        subtitle.textContent = card.subtitle || "";

        a.appendChild(subtitle);


        if (String(card.password || "").trim() !== "") {

            const lock = document.createElement("button");

            lock.type = "button";

            lock.className = "card-lock";

            lock.textContent = "🔒";

            lock.title = "পাসওয়ার্ডযুক্ত কার্ড";

            lock.addEventListener("click",function(event) {

                event.preventDefault();

                event.stopPropagation();

                selectedIndex = index;

                updateSelection();

                openPasswordModal(index);

            });

            a.appendChild(lock);

        }

        cardGrid.appendChild(a);

    });

    updateSelection();

}


/* =========================================================
   SELECTION
========================================================= */

function updateSelection() {

    const all = document.querySelectorAll(".card");

    all.forEach((card,index) => {

        card.classList.toggle(
            "selected",
            index === selectedIndex
        );

    });

}


/* =========================================================
   OPEN CARD
========================================================= */

function openCard(index) {

    if (!cards[index]) return;

    const card = cards[index];

    if (String(card.password || "").trim() === "") {

        navigateToCard(index);

    } else {

        openPasswordModal(index);

    }

}


function navigateToCard(index) {

    const card = cards[index];

    if (!card || !card.url) return;

    if (card.url === "#") return;

    window.location.href = card.url;

}


/* =========================================================
   PASSWORD MODAL
========================================================= */

function openPasswordModal(index) {

    pendingCardIndex = index;

    document.getElementById(
        "passwordCardName"
    ).textContent = cards[index].title || "কার্ড";

    document.getElementById(
        "enterPassword"
    ).value = "";

    document.getElementById(
        "passwordError"
    ).textContent = "";

    showModal("passwordModal");

    setTimeout(() => {

        document.getElementById(
            "enterPassword"
        ).focus();

    },100);

}


function checkPassword() {

    if (pendingCardIndex < 0) return;

    const card = cards[pendingCardIndex];

    if (!card) return;

    const entered =
        document.getElementById("enterPassword").value;

    if (entered === card.password) {

        document.getElementById(
            "passwordError"
        ).textContent = "";

        const index = pendingCardIndex;

        closeModal("passwordModal");

        pendingCardIndex = -1;

        navigateToCard(index);

    } else {

        const error =
            document.getElementById("passwordError");

        error.textContent =
            "আপনি ভুল পাসওয়ার্ড দিয়েছেন";

        error.style.color = "#ff3d3d";

        try {

            if ("speechSynthesis" in window) {

                window.speechSynthesis.cancel();

                const speech =
                    new SpeechSynthesisUtterance(
                        "আপনি ভুল পাসওয়ার্ড দিয়েছেন"
                    );

                speech.lang = "bn-BD";

                speech.rate = 0.9;

                window.speechSynthesis.speak(speech);

            }

        } catch(e) {}

        document.getElementById(
            "enterPassword"
        ).focus();

    }

}


/* =========================================================
   DETAILS: READ ONLY
========================================================= */

function openDetailsFromSettings() {

    closeModal("settingsModal");

    renderDetailsTable();

    showModal("detailsModal");

}


function renderDetailsTable() {

    const tbody =
        document.getElementById("detailsTableBody");

    tbody.innerHTML = "";

    cards.forEach((card,index) => {

        const tr = document.createElement("tr");


        const noTd = document.createElement("td");

        noTd.textContent = index + 1;

        tr.appendChild(noTd);


        const nameTd = document.createElement("td");

        nameTd.textContent = card.title || "";

        tr.appendChild(nameTd);


        const subTd = document.createElement("td");

        subTd.textContent = card.subtitle || "";

        tr.appendChild(subTd);


        const passwordTd = document.createElement("td");

        const passwordValue = document.createElement("span");

        passwordValue.className = "password-value";


        if (String(card.password || "").trim() !== "") {

            passwordValue.textContent = "••••••";

        } else {

            passwordValue.textContent = "পাসওয়ার্ড নেই";

            passwordValue.style.color = "#9aa9ca";

        }

        passwordTd.appendChild(passwordValue);

        tr.appendChild(passwordTd);


        const urlTd = document.createElement("td");

        if (card.url) {

            const urlText = document.createElement("span");

            urlText.textContent = card.url;

            urlText.style.maxWidth = "350px";

            urlText.style.display = "inline-block";

            urlText.style.overflow = "hidden";

            urlText.style.textOverflow = "ellipsis";

            urlText.style.whiteSpace = "nowrap";

            urlTd.appendChild(urlText);

        } else {

            urlTd.textContent = "—";

        }

        tr.appendChild(urlTd);

        tbody.appendChild(tr);

    });

}


/* =========================================================
   PASSWORD EYE
========================================================= */

function togglePassword(inputId,button) {

    const input = document.getElementById(inputId);

    if (input.type === "password") {

        input.type = "text";

        button.textContent = "🙈";

    } else {

        input.type = "password";

        button.textContent = "👁️";

    }

}


/* =========================================================
   MODAL
========================================================= */

function showModal(id) {

    document
        .getElementById(id)
        .classList.add("show");

}


function closeModal(id) {

    document
        .getElementById(id)
        .classList.remove("show");

}


/* SETTINGS BUTTON */

document
    .getElementById("settingsBtn")
    .addEventListener("click",function() {

        showModal("settingsModal");

    });


/* OUTSIDE CLICK */

document
    .querySelectorAll(".modal-overlay")
    .forEach(overlay => {

        overlay.addEventListener("click",function(event) {

            if (event.target === overlay) {

                overlay.classList.remove("show");

            }

        });

    });


/* =========================================================
   TV REMOTE NAVIGATION
========================================================= */

function getCardCenter(el) {

    const r = el.getBoundingClientRect();

    return {

        x: r.left + r.width / 2,

        y: r.top + r.height / 2

    };

}


function findNextCard(direction) {

    const elements =
        [...document.querySelectorAll(".card")];

    if (elements.length === 0) return -1;

    const current = elements[selectedIndex];

    if (!current) return -1;

    const c = getCardCenter(current);

    let bestIndex = -1;

    let bestScore = Infinity;


    elements.forEach((el,index) => {

        if (index === selectedIndex) return;

        const p = getCardCenter(el);

        const dx = p.x - c.x;

        const dy = p.y - c.y;

        let primary;

        let secondary;


        if (direction === "right") {

            if (dx <= 5) return;

            primary = dx;

            secondary = Math.abs(dy);

        }

        else if (direction === "left") {

            if (dx >= -5) return;

            primary = -dx;

            secondary = Math.abs(dy);

        }

        else if (direction === "down") {

            if (dy <= 5) return;

            primary = dy;

            secondary = Math.abs(dx);

        }

        else if (direction === "up") {

            if (dy >= -5) return;

            primary = -dy;

            secondary = Math.abs(dx);

        }


        const score = primary * 10 + secondary;

        if (score < bestScore) {

            bestScore = score;

            bestIndex = index;

        }

    });

    return bestIndex;

}


function moveSelection(direction) {

    const next = findNextCard(direction);

    if (next !== -1) {

        selectedIndex = next;

        updateSelection();

        const card =
            document.querySelectorAll(".card")[next];

        if (card) {

            card.scrollIntoView({

                behavior:"smooth",

                block:"nearest",

                inline:"nearest"

            });

        }

    }

}


/* =========================================================
   TV REMOTE KEYBOARD
========================================================= */

document.addEventListener("keydown",function(event) {

    const key = event.key;

    const code = event.keyCode;

    const modalOpen =
        document.querySelector(".modal-overlay.show");


    if (modalOpen) {

        if (
            key === "Escape" ||
            key === "Backspace" ||
            key === "BrowserBack" ||
            key === "GoBack" ||
            code === 4 ||
            code === 10009
        ) {

            event.preventDefault();

            modalOpen.classList.remove("show");

        }

        return;

    }


    if (key === "ArrowRight") {

        event.preventDefault();

        moveSelection("right");

        return;

    }


    if (key === "ArrowLeft") {

        event.preventDefault();

        moveSelection("left");

        return;

    }


    if (key === "ArrowDown") {

        event.preventDefault();

        moveSelection("down");

        return;

    }


    if (key === "ArrowUp") {

        event.preventDefault();

        moveSelection("up");

        return;

    }


    if (
        key === "Enter" ||
        key === " " ||
        code === 13 ||
        code === 23
    ) {

        event.preventDefault();

        openCard(selectedIndex);

        return;

    }


    if (
        key === "Escape" ||
        key === "Backspace" ||
        key === "BrowserBack" ||
        key === "GoBack" ||
        code === 4 ||
        code === 10009
    ) {

        event.preventDefault();

        if (window.history.length > 1) {

            window.history.back();

        }

    }

});


/* =========================================================
   WIFI
========================================================= */

function updateWifiStatus() {

    const icon = document.getElementById("wifiPath");

    const text = document.getElementById("wifiText");


    if (navigator.onLine) {

        icon.setAttribute("stroke","#45e68a");

        text.textContent = "অনলাইন";

        text.style.color = "#45e68a";

    } else {

        icon.setAttribute("stroke","#ff3d3d");

        text.textContent = "অফলাইন";

        text.style.color = "#ff3d3d";

    }

}


window.addEventListener("online",updateWifiStatus);

window.addEventListener("offline",updateWifiStatus);


/* =========================================================
   CLOCK
========================================================= */

function updateClock() {

    const now = new Date();

    const time =
        now.toLocaleTimeString("en-US",{

            hour:"numeric",

            minute:"2-digit",

            hour12:true

        });

    document.getElementById("clock").textContent = time;

}


/* =========================================================
   INITIAL LOAD
========================================================= */

try {

    renderCards();

    updateWifiStatus();

    updateClock();

    setInterval(updateClock,1000);

    setTimeout(() => {

        dashboard.focus();

    },200);

} catch(error) {

    console.error(
        "APP ID:",
        APP_ID,
        "INITIAL LOAD ERROR:",
        error
    );

}
