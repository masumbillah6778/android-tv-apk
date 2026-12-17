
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
let selectedIndex = 0;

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


wakeLayer.addEventListener("pointerdown", showUI);

document.addEventListener("pointerdown", showUI);
document.addEventListener("mousemove", showUI);


/* =====================================
   SELECTION SOUND
   ===================================== */

function playSelectionSound() {

    const sound = document.getElementById("moveSound");

    if (!sound) return;

    try {

        sound.pause();
        sound.currentTime = 0;

        const result = sound.play();

        if (result && result.catch) {
            result.catch(() => {});
        }

    } catch(e) {}

}


/* =====================================
   FOCUS MANAGEMENT
   ===================================== */

function focusCard(index) {

    const card = videoList.children[index];

    if (!card) return;

    showUI();

    selectedIndex = index;

    updateSelection();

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


function focusControl(button) {

    if (!button) return;

    showUI();

    button.focus();

}


/* =====================================
   GOOGLE DRIVE FILE ID
   ===================================== */

function getDriveId(url) {

    if (!url || url === "#") return "";

    url = String(url).trim();

    if (!url.includes("/") && !url.includes("?")) {
        return url;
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

        card.dataset.index = index;


        /* THUMBNAIL */

        const thumb = document.createElement("div");

        thumb.className = "video-thumb";


        if (id) {

            const img = document.createElement("img");

            img.src =
                "https://drive.google.com/thumbnail?id=" +
                encodeURIComponent(id) +
                "&sz=w320";

            img.alt = video.title || "ভিডিও";

            img.onerror = function() {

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

        card.addEventListener("click", function() {

            playVideo(index, true);

        });


        /* KEYBOARD */

        card.addEventListener("keydown", function(event) {

            if (
                event.key === "Enter" ||
                event.key === " " ||
                event.keyCode === 23
            ) {

                event.preventDefault();

                playVideo(index, true);

            }

        });


        videoList.appendChild(card);

    });


    updateActiveCard();

    updateSelection();

}


/* =====================================
   VIDEO SELECTION
   ===================================== */

function updateSelection() {

    const cards = videoList.children;

    Array.from(cards).forEach((card, index) => {

        card.classList.toggle(
            "selected",
            index === selectedIndex
        );

    });

}


function updateActiveCard() {

    const cards = videoList.children;

    Array.from(cards).forEach((card, index) => {

        card.classList.toggle(
            "active",
            index === currentIndex
        );

    });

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
    selectedIndex = index;

    message.textContent = "";


    /* REMOVE OLD PLAYER */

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

    iframe.tabIndex = 0;

    iframe.setAttribute(
        "aria-label",
        "Google Drive Video Player"
    );


    player.appendChild(iframe);


    updateActiveCard();

    updateSelection();


    const activeCard = videoList.children[index];

    if (activeCard) {

        activeCard.scrollIntoView({

            behavior: "smooth",
            block: "nearest",
            inline: "center"

        });

    }


    showUI();


    /* PLAYER LOAD */

    iframe.addEventListener("load", function() {

        if (remoteFocus) {

            setTimeout(function() {

                focusPlayer();

            }, 500);

        }

    });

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


previousBtn.addEventListener("click", function() {

    changeVideo(-1);

});


nextBtn.addEventListener("click", function() {

    changeVideo(1);

});


/* =====================================
   TV REMOTE NAVIGATION
   ===================================== */

function moveSelection(direction) {

    const cards = Array.from(
        videoList.querySelectorAll(".video-card")
    );

    if (!cards.length) return;

    let nextIndex = selectedIndex;


    if (direction === "right") {

        nextIndex = Math.min(
            selectedIndex + 1,
            cards.length - 1
        );

    }

    else if (direction === "left") {

        nextIndex = Math.max(
            selectedIndex - 1,
            0
        );

    }

    else if (direction === "down") {

        nextIndex = Math.min(
            selectedIndex + 1,
            cards.length - 1
        );

    }

    else if (direction === "up") {

        nextIndex = Math.max(
            selectedIndex - 1,
            0
        );

    }


    if (nextIndex !== selectedIndex) {

        playSelectionSound();

        focusCard(nextIndex);

    }

}


/* =====================================
   BUTTON FOCUS NAVIGATION
   ===================================== */

function handleButtonNavigation(event, button) {

    if (event.key === "ArrowRight") {

        event.preventDefault();

        if (button === previousBtn) {

            focusControl(nextBtn);

        } else {

            focusCard(currentIndex);

        }

    }


    if (event.key === "ArrowLeft") {

        event.preventDefault();

        if (button === nextBtn) {

            focusControl(previousBtn);

        } else {

            focusCard(currentIndex);

        }

    }


    if (event.key === "ArrowDown") {

        event.preventDefault();

        focusCard(currentIndex);

    }

}


previousBtn.addEventListener("keydown", function(event) {

    handleButtonNavigation(event, previousBtn);

});


nextBtn.addEventListener("keydown", function(event) {

    handleButtonNavigation(event, nextBtn);

});


/* =====================================
   ANDROID TV REMOTE KEYBOARD
   ===================================== */

document.addEventListener("keydown", function(event) {

    const key = event.key;
    const code = event.keyCode;

    const active = document.activeElement;


    /* MODAL / INPUT */

    if (
        active &&
        (
            active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA"
        )
    ) {
        return;
    }


    /*
       IFRAME-এর ভেতরের Google Drive
       কন্ট্রোলকে বাধা দেওয়া হবে না।
    */

    if (active && active.tagName === "IFRAME") {

        if (
            key === "Escape" ||
            key === "Backspace" ||
            key === "BrowserBack" ||
            key === "GoBack" ||
            code === 4 ||
            code === 10009
        ) {

            event.preventDefault();

            focusCard(currentIndex);

        }

        return;

    }


    const cards = Array.from(
        videoList.querySelectorAll(".video-card")
    );

    const focusedIndex = cards.indexOf(active);


    /* RIGHT */

    if (key === "ArrowRight") {

        if (focusedIndex >= 0) {

            event.preventDefault();

            moveSelection("right");

            return;

        }

    }


    /* LEFT */

    if (key === "ArrowLeft") {

        if (focusedIndex >= 0) {

            event.preventDefault();

            moveSelection("left");

            return;

        }

    }


    /* UP */

    if (key === "ArrowUp") {

        if (focusedIndex >= 0) {

            event.preventDefault();

            focusControl(previousBtn);

            return;

        }

    }


    /* DOWN */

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


    /* ENTER / OK */

    if (
        key === "Enter" ||
        key === " " ||
        code === 13 ||
        code === 23
    ) {

        if (focusedIndex >= 0) {

            event.preventDefault();

            playVideo(focusedIndex, true);

            return;

        }

    }


    /* BACK */

    if (
        key === "Escape" ||
        key === "Backspace" ||
        key === "BrowserBack" ||
        key === "GoBack" ||
        code === 4 ||
        code === 10009
    ) {

        event.preventDefault();

        showUI();

        focusCard(currentIndex);

        return;

    }

});


/* =====================================
   FOCUS UI MANAGEMENT
   ===================================== */

document.addEventListener("focusin", function(event) {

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

        currentIndex = firstValidIndex;

        selectedIndex = firstValidIndex;

        playVideo(firstValidIndex, true);

    } else {

        message.textContent =
            "ভিডিও লিস্টে Google Drive File ID যোগ করুন।";

    }

} else {

    message.textContent =
        "কোনো ভিডিও পাওয়া যায়নি।";

}
