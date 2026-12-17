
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
let hideTimer = null;
let iframe = null;


/* =====================================
   AUTO HIDE SYSTEM
   ===================================== */

function showUI() {

    clearTimeout(hideTimer);

    controls.classList.remove("ui-hidden");
    videoList.classList.remove("ui-hidden");

    wakeLayer.style.display = "none";

    hideTimer = setTimeout(() => {

        const active = document.activeElement;

        // Focus থাকা বাটন বা কার্ড হাইড হবে না
        if (
            active &&
            (
                controls.contains(active) ||
                videoList.contains(active)
            )
        ) {
            return;
        }

        hideUI();

    }, 5000);

}


function hideUI() {

    // Focus থাকা অবস্থায় UI হাইড নয়
    const active = document.activeElement;

    if (
        active &&
        (
            controls.contains(active) ||
            videoList.contains(active)
        )
    ) {
        return;
    }

    controls.classList.add("ui-hidden");
    videoList.classList.add("ui-hidden");

    wakeLayer.style.display = "block";

}


wakeLayer.addEventListener("pointerdown", function () {

    showUI();

});


document.addEventListener("pointerdown", function () {

    showUI();

});


document.addEventListener("mousemove", function () {

    showUI();

});


document.addEventListener("keydown", function () {

    showUI();

});


/* =====================================
   FOCUS MANAGEMENT
   ===================================== */

function focusCard(index) {

    const card = videoList.children[index];

    if (!card) return;

    showUI();

    card.focus();

    card.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center"
    });

}


function focusPlayer() {

    if (!iframe) return;

    showUI();

    iframe.focus();

}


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

        if (match) return match[1];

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
        card.setAttribute("role", "button");

        card.setAttribute(
            "aria-label",
            video.title || "ভিডিও চালান"
        );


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

                img.remove();

                if (!thumb.querySelector(".drive-icon")) {

                    const icon = document.createElement("span");

                    icon.className = "drive-icon";
                    icon.textContent = "▶";

                    thumb.prepend(icon);

                }

            };


            thumb.appendChild(img);

        } else {

            const icon = document.createElement("span");

            icon.className = "drive-icon";
            icon.textContent = "▶";

            thumb.appendChild(icon);

        }


        /* EQUALIZER */

        const equalizer = document.createElement("div");

        equalizer.className = "equalizer";
        equalizer.setAttribute("aria-hidden", "true");


        for (let i = 0; i < 5; i++) {

            const bar = document.createElement("span");

            equalizer.appendChild(bar);

        }


        thumb.appendChild(equalizer);


        /* TITLE */

        const title = document.createElement("div");

        title.className = "video-title";
        title.textContent = video.title || "ভিডিও";


        /* SUBTITLE */

        const subtitle = document.createElement("div");

        subtitle.className = "video-subtitle";

        subtitle.textContent =
            video.subtitle || "Google Drive";


        card.appendChild(thumb);
        card.appendChild(title);
        card.appendChild(subtitle);


        /* CLICK */

        card.addEventListener("click", function () {

            playVideo(index, true);

        });


        /* ENTER */

        card.addEventListener("keydown", function (event) {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                playVideo(index, true);

            }

        });


        videoList.appendChild(card);

    });


    updateActiveCard();

}


/* =====================================
   PLAY VIDEO
   ===================================== */

function playVideo(index, remoteFocus = true) {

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


    // আগের iframe সরানো
    player.innerHTML = "";

    iframe = document.createElement("iframe");


    iframe.src =
        "https://drive.google.com/file/d/" +
        encodeURIComponent(fileId) +
        "/preview";


    iframe.allow =
        "autoplay; fullscreen; picture-in-picture";


    iframe.allowFullscreen = true;

    iframe.referrerPolicy = "no-referrer";

    iframe.title = video.title || "Google Drive Video";


    // Android TV Remote-এর জন্য iframe focusযোগ্য
    iframe.tabIndex = 0;

    iframe.setAttribute(
        "aria-label",
        "Google Drive Video Player"
    );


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


    /*
       ভিডিও লোড হওয়ার পর iframe-এ
       কিবোর্ড / রিমোট ফোকাস পাঠানো।
       iframe-এর ভেতরের Play বাটন
       সরাসরি নিয়ন্ত্রণ করা যায় না।
    */

    iframe.addEventListener("load", function () {

        if (remoteFocus) {

            setTimeout(function () {

                iframe.focus();

            }, 300);

        }

    });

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
            (
                currentIndex +
                direction * i +
                videos.length
            ) % videos.length;


        if (getDriveId(videos[index].url)) {

            playVideo(index, true);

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
   BUTTON FOCUS NAVIGATION
   ===================================== */

previousBtn.addEventListener("keydown", function (event) {

    if (event.key === "ArrowRight") {

        event.preventDefault();

        nextBtn.focus();

    }

    if (event.key === "ArrowDown") {

        event.preventDefault();

        focusCard(currentIndex);

    }

});


nextBtn.addEventListener("keydown", function (event) {

    if (event.key === "ArrowLeft") {

        event.preventDefault();

        previousBtn.focus();

    }

    if (event.key === "ArrowDown") {

        event.preventDefault();

        focusCard(currentIndex);

    }

});


/* =====================================
   ANDROID TV REMOTE NAVIGATION
   ===================================== */

document.addEventListener("keydown", function (event) {

    const key = event.key;

    const active = document.activeElement;


    // INPUT / IFRAME-এর নিজস্ব কন্ট্রোল
    if (
        active &&
        (
            active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA" ||
            active.tagName === "IFRAME"
        )
    ) {
        return;
    }


    const cards = Array.from(
        videoList.querySelectorAll(".video-card")
    );


    const focusedIndex = cards.indexOf(active);


    // RIGHT
    if (key === "ArrowRight") {

        if (focusedIndex >= 0) {

            event.preventDefault();

            if (cards[focusedIndex + 1]) {

                cards[focusedIndex + 1].focus();

            }

            return;

        }

    }


    // LEFT
    if (key === "ArrowLeft") {

        if (focusedIndex >= 0) {

            event.preventDefault();

            if (cards[focusedIndex - 1]) {

                cards[focusedIndex - 1].focus();

            }

            return;

        }

    }


    // UP: CARD TO CONTROL
    if (key === "ArrowUp") {

        if (focusedIndex >= 0) {

            event.preventDefault();

            previousBtn.focus();

            return;

        }

    }


    // DOWN: CONTROL TO CARD
    if (key === "ArrowDown") {

        if (
            active === previousBtn ||
            active === nextBtn
        ) {

            event.preventDefault();

            focusCard(currentIndex);

            return;

        }

    }


    // BACK / ESCAPE: LIST-এ ফিরে আসা
    if (
        key === "Escape" ||
        key === "Backspace"
    ) {

        event.preventDefault();

        showUI();

        focusCard(currentIndex);

    }

});


/* =====================================
   FOCUS UI MANAGEMENT
   ===================================== */

document.addEventListener("focusin", function (event) {

    if (
        controls.contains(event.target) ||
        videoList.contains(event.target)
    ) {

        showUI();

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

        playVideo(firstValidIndex, true);

    } else {

        message.textContent =
            "ভিডিও লিস্টে Google Drive File ID যোগ করুন।";

    }

} else {

    message.textContent =
        "কোনো ভিডিও পাওয়া যায়নি।";

}
