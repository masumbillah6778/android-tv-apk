
/* =====================================
   PLAYER ELEMENTS
   ===================================== */

const videos = window.videos || [];

const player = document.getElementById("player");
const videoList = document.getElementById("videoList");
const message = document.getElementById("message");

const previousBtn = document.getElementById("previousBtn");
const nextBtn = document.getElementById("nextBtn");
const controls = document.getElementById("controls");
const wakeLayer = document.getElementById("wakeLayer");

let currentIndex = 0;


/* =====================================
   AUTO HIDE SYSTEM
   ===================================== */

let hideTimer = null;

function showUI() {

    clearTimeout(hideTimer);

    controls.classList.remove("ui-hidden");
    videoList.classList.remove("ui-hidden");

    wakeLayer.style.display = "none";

    hideTimer = setTimeout(function () {
        hideUI();
    }, 5000);

}

function hideUI() {

    controls.classList.add("ui-hidden");
    videoList.classList.add("ui-hidden");

    wakeLayer.style.display = "block";

}

wakeLayer.addEventListener("pointerdown", function () {
    showUI();
});

document.addEventListener("pointerdown", function () {

    if (wakeLayer.style.display !== "block") {
        showUI();
    }

});

document.addEventListener("mousemove", function () {
    showUI();
});

document.addEventListener("keydown", function () {
    showUI();
});


/* =====================================
   GET GOOGLE DRIVE FILE ID
   ===================================== */

function getDriveId(url) {

    if (!url || url === "#") return "";

    if (!url.includes("/") && !url.includes("?")) {
        return url.trim();
    }

    const patterns = [
        /\/file\/d\/([a-zA-Z0-9_-]+)/,
        /[?&]id=([a-zA-Z0-9_-]+)/
    ];

    for (const pattern of patterns) {

        const match = url.match(pattern);

        if (match) {
            return match[1];
        }

    }

    return "";
}


/* =====================================
   RENDER VIDEO CARDS
   ===================================== */

function renderVideos() {

    videoList.innerHTML = "";

    videos.forEach((video, index) => {

        const id = getDriveId(video.url);

        const card = document.createElement("div");

        card.className = "video-card";
        card.tabIndex = 0;

        const thumb = document.createElement("div");
        thumb.className = "video-thumb";

        if (id) {

            const img = document.createElement("img");

            img.src =
                "https://drive.google.com/thumbnail?id=" +
                encodeURIComponent(id) +
                "&sz=w320";

            img.alt = video.title || "ভিডিও";

            img.onerror = function () {

                thumb.querySelector("img")?.remove();

                if (!thumb.querySelector(".drive-icon")) {

                    const icon = document.createElement("span");

                    icon.className = "drive-icon";
                    icon.textContent = "▶";

                    thumb.prepend(icon);
                }

            };

            thumb.appendChild(img);

        } else {

            thumb.innerHTML =
                '<span class="drive-icon">▶</span>';

        }

        /* MUSIC EQUALIZER */

        const equalizer = document.createElement("div");

        equalizer.className = "equalizer";
        equalizer.setAttribute("aria-hidden", "true");

        for (let i = 0; i < 5; i++) {

            const bar = document.createElement("span");

            equalizer.appendChild(bar);

        }

        thumb.appendChild(equalizer);

        const title = document.createElement("div");

        title.className = "video-title";
        title.textContent = video.title || "ভিডিও";

        const subtitle = document.createElement("div");

        subtitle.className = "video-subtitle";

        subtitle.textContent =
            video.subtitle || "Google Drive";

        card.appendChild(thumb);
        card.appendChild(title);
        card.appendChild(subtitle);

        card.addEventListener("click", function () {
            playVideo(index);
        });

        card.addEventListener("keydown", function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                playVideo(index);

            }

        });

        videoList.appendChild(card);

    });

    updateActiveCard();

}


/* =====================================
   PLAY VIDEO
   ===================================== */

function playVideo(index) {

    if (index < 0 || index >= videos.length) return;

    const video = videos[index];

    const fileId = getDriveId(video.url);

    if (!fileId) {

        message.textContent =
            "সঠিক Google Drive File ID পাওয়া যায়নি!";

        return;
    }

    currentIndex = index;

    message.textContent = "";

    const iframe = document.createElement("iframe");

    iframe.src =
        "https://drive.google.com/file/d/" +
        encodeURIComponent(fileId) +
        "/preview";

    iframe.allow =
        "autoplay; fullscreen; picture-in-picture";

    iframe.allowFullscreen = true;

    iframe.referrerPolicy = "no-referrer";

    iframe.title = video.title || "Google Drive Video";

    player.innerHTML = "";

    player.appendChild(iframe);

    updateActiveCard();

    const activeCard = videoList.children[index];

    if (activeCard) {

        activeCard.scrollIntoView({

            behavior: "smooth",
            block: "nearest",
            inline: "center"

        });

    }

    showUI();

}


/* =====================================
   ACTIVE CARD
   ===================================== */

function updateActiveCard() {

    Array.from(videoList.children).forEach(
        (card, index) => {

            card.classList.toggle(
                "active",
                index === currentIndex
            );

        }
    );

}


/* =====================================
   NEXT / PREVIOUS
   ===================================== */

function changeVideo(direction) {

    if (!videos.length) return;

    for (let i = 1; i <= videos.length; i++) {

        const index =
            (currentIndex + direction * i + videos.length)
            % videos.length;

        if (getDriveId(videos[index].url)) {

            playVideo(index);

            return;
        }

    }

}

previousBtn.addEventListener("click", function () {
    changeVideo(-1);
});

nextBtn.addEventListener("click", function () {
    changeVideo(1);
});


/* =====================================
   ANDROID TV REMOTE NAVIGATION
   ===================================== */

document.addEventListener("keydown", function (event) {

    if (
        event.target.tagName === "IFRAME" ||
        event.target.tagName === "INPUT"
    ) {
        return;
    }

    const cards = Array.from(
        videoList.querySelectorAll(".video-card")
    );

    const focusedIndex = cards.indexOf(
        document.activeElement
    );

    if (event.key === "ArrowRight" && focusedIndex >= 0) {

        event.preventDefault();

        if (cards[focusedIndex + 1]) {
            cards[focusedIndex + 1].focus();
        }

    }

    else if (event.key === "ArrowLeft" && focusedIndex >= 0) {

        event.preventDefault();

        if (cards[focusedIndex - 1]) {
            cards[focusedIndex - 1].focus();
        }

    }

    else if (event.key === "ArrowUp" && focusedIndex >= 0) {

        event.preventDefault();

        previousBtn.focus();

    }

    else if (
        event.key === "ArrowDown" &&
        (
            document.activeElement === previousBtn ||
            document.activeElement === nextBtn
        )
    ) {

        event.preventDefault();

        if (cards[currentIndex]) {
            cards[currentIndex].focus();
        }

    }

});


/* =====================================
   INITIALIZE
   ===================================== */

renderVideos();

if (videos.length) {

    const firstValidIndex = videos.findIndex(
        video => !!getDriveId(video.url)
    );

    if (firstValidIndex !== -1) {

        playVideo(firstValidIndex);

    } else {

        message.textContent =
            "ভিডিও লিস্টে Google Drive File ID যোগ করুন।";

    }

}
