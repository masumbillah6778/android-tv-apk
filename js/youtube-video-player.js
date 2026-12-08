/* =====================================
   VIDEO LIST
===================================== */

const videos = window.videos;

/* =====================================
   ELEMENTS
===================================== */

const overlay = document.getElementById("overlay");
const videoList = document.getElementById("videoList");
const progress = document.getElementById("progress");

const currentTimeText = document.getElementById("currentTime");
const totalTimeText = document.getElementById("totalTime");
const playerMessage = document.getElementById("playerMessage");

const previousBtn = document.getElementById("previousBtn");
const playBtn = document.getElementById("playBtn");
const nextBtn = document.getElementById("nextBtn");

const buttons = [previousBtn, playBtn, nextBtn];


/* =====================================
   PLAYER VARIABLES
===================================== */

let player = null;
let playerReady = false;

let currentVideo = 0;
let selectedCard = 0;

let focusZone = "buttons";
let buttonIndex = 1;

let overlayVisible = true;
let progressTimer = null;
let overlayHideTimer = null;
let isSeeking = false;


/* =====================================
   MESSAGE
===================================== */

function showMessage(message) {
    playerMessage.textContent = message;
    playerMessage.classList.add("show");
}

function hideMessage() {
    playerMessage.textContent = "";
    playerMessage.classList.remove("show");
}


/* =====================================
   GET VIDEO ID
===================================== */

function getVideoId(url) {

    try {
        const cleanUrl = String(url || "")
            .trim()
            .replace(/\u00a0/g, "")
            .replace(/\s/g, "");

        const parsed = new URL(cleanUrl);

        let id = "";

        if (parsed.hostname.includes("youtu.be")) {
            id = parsed.pathname.replace(/^\/+/, "").split("/")[0];
        } else if (parsed.searchParams.get("v")) {
            id = parsed.searchParams.get("v");
        } else {
            const match = parsed.pathname.match(
                /\/(?:embed|shorts)\/([^/?]+)/
            );

            id = match ? match[1] : "";
        }

        if (!id || id.startsWith("VIDEO_ID_")) return "";

        return id;

    } catch (error) {
        return "";
    }
}


/* =====================================
   YOUTUBE API CALLBACK
===================================== */

window.onYouTubeIframeAPIReady = function() {

    player = new YT.Player("player", {

        width: "100%",
        height: "100%",

        videoId: getVideoId(videos[0].url),

        playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            playsinline: 1
        },

        events: {

            onReady: function() {

                playerReady = true;

                player.setVolume(80);

                renderVideos();

                const firstId = getVideoId(videos[0].url);

                if (firstId) {

                    player.cueVideoById(firstId);

                    currentVideo = 0;
                    selectedCard = 0;

                    updateCardFocus();

                } else {

                    showMessage("প্রথম ভিডিওর YouTube লিংক সঠিক নয়");
                }

                startProgressTimer();

                focusCenterButton();
            },

            onStateChange: function(event) {

                hideMessage();

                if (event.data === YT.PlayerState.ENDED) {
                    playNextVideo(true);
                }

                if (event.data === YT.PlayerState.PLAYING) {

                    playBtn.textContent = "Ⅱ";
                    playBtn.setAttribute("aria-label", "পজ");

                    updateEqualizer(true);
                    scheduleOverlayHide();
                }

                if (
                    event.data === YT.PlayerState.PAUSED ||
                    event.data === YT.PlayerState.CUED
                ) {

                    cancelOverlayHide();

                    updateEqualizer(false);
                    showOverlay();

                    playBtn.textContent = "▶";
                    playBtn.setAttribute("aria-label", "প্লে");
                }

                if (event.data === YT.PlayerState.BUFFERING) {
                    updateEqualizer(false);
                }

                if (
                    event.data === YT.PlayerState.BUFFERING ||
                    event.data === YT.PlayerState.PLAYING
                ) {
                    updateProgressDisplay();
                }
            },

            onError: function(event) {

                const errors = {
                    2: "ভিডিও আইডি বা লিংক সঠিক নয়",
                    5: "ভিডিওটি HTML5 প্লেয়ারে চালানো যাচ্ছে না",
                    100: "ভিডিওটি পাওয়া যায়নি বা মুছে ফেলা হয়েছে",
                    101: "এই ভিডিও Embed করার অনুমতি নেই",
                    150: "এই ভিডিও Embed করার অনুমতি নেই",
                    153: "YouTube প্লেয়ার Referer তথ্য পাচ্ছে না"
                };

                showMessage(
                    errors[event.data] ||
                    "ভিডিও চালাতে সমস্যা হয়েছে। Error: " + event.data
                );

                cancelOverlayHide();
                showOverlay();
            }
        }
    });
};


/* =====================================
   LOAD YOUTUBE API
===================================== */

(function loadYouTubeAPI() {

    const script = document.createElement("script");

    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;

    script.onerror = function() {
        showMessage("YouTube Player API লোড হয়নি। ইন্টারনেট পরীক্ষা করুন");
    };

    document.head.appendChild(script);

})();


/* =====================================
   RENDER VIDEO CARDS
===================================== */

function renderVideos() {

    videoList.innerHTML = "";

    videos.forEach((video, index) => {

        const id = getVideoId(video.url);

        const card = document.createElement("div");

        card.className = "video-card";
        card.tabIndex = 0;
        card.dataset.index = index;

        const thumbWrap = document.createElement("div");
        thumbWrap.className = "video-thumb-wrap";

        const thumbnail = document.createElement("img");

        thumbnail.className = "video-thumb";
        thumbnail.alt = "";
        thumbnail.loading = "lazy";

        if (id) {
            thumbnail.src =
                "https://img.youtube.com/vi/" + id + "/mqdefault.jpg";
        }

        const icon = document.createElement("div");

        icon.className = "video-play-icon";
        icon.textContent = "▶";

        thumbWrap.appendChild(thumbnail);

        /* Transparent equalizer graphic over the thumbnail */
        const equalizer = document.createElement("div");
        equalizer.className = "audio-equalizer";
        equalizer.setAttribute("aria-hidden", "true");

        for (let bar = 0; bar < 5; bar++) {
            equalizer.appendChild(document.createElement("span"));
        }

        thumbWrap.appendChild(equalizer);
        thumbWrap.appendChild(icon);

        const info = document.createElement("div");
        info.className = "video-info";

        const title = document.createElement("div");
        title.className = "video-title";
        title.textContent = video.title || "গানের নাম";

        const subtitle = document.createElement("div");
        subtitle.className = "video-subtitle";
        subtitle.textContent = video.subtitle || "শিল্পীর নাম";

        info.appendChild(title);
        info.appendChild(subtitle);

        card.appendChild(thumbWrap);
        card.appendChild(info);

        card.addEventListener("click", function() {

            showOverlay();
            playVideo(index, null, true);

            focusZone = "cards";
            focusCard(index);
        });

        videoList.appendChild(card);
    });

    updateCardFocus();
}


/* =====================================
   CARD FOCUS
===================================== */

function updateCardFocus() {

    const cards = document.querySelectorAll(".video-card");

    cards.forEach((card, index) => {
        card.classList.toggle("active", index === selectedCard);
    });
}

/* Show the equalizer only on the currently playing song card */
function updateEqualizer(isPlaying) {

    const cards = document.querySelectorAll(".video-card");

    cards.forEach((card, index) => {
        card.classList.toggle(
            "playing",
            isPlaying && index === currentVideo
        );
    });
}


function focusCard(index) {

    const cards = document.querySelectorAll(".video-card");

    if (!cards[index]) return;

    selectedCard = index;

    updateCardFocus();

    cards[index].focus();

    cards[index].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest"
    });
}


/* =====================================
   PLAY VIDEO
   focusAfter:
   0 = Previous
   1 = Play/Pause
   2 = Next
   null = ফোকাস পরিবর্তন নয়
===================================== */

function playVideo(index, focusAfter = null, reveal = true) {

    if (!playerReady) return;

    if (index < 0 || index >= videos.length) return;

    const videoId = getVideoId(videos[index].url);

    if (!videoId) {

        showMessage("এই ভিডিওর YouTube লিংক এখনো দেওয়া হয়নি");

        return;
    }

    hideMessage();

    updateEqualizer(false);

    currentVideo = index;
    selectedCard = index;

    player.loadVideoById({
        videoId: videoId,
        startSeconds: 0
    });

    updateCardFocus();

    if (reveal) {
        showOverlay();
    }

    progress.value = 0;
    progress.style.setProperty("--played", "0%");

    currentTimeText.textContent = "00:00";
    totalTimeText.textContent = "00:00";

    if (focusAfter !== null) {
        focusButton(focusAfter);
    }
}


/* =====================================
   FIND NEXT VALID VIDEO
===================================== */

function findPlayableVideo(startIndex, direction) {

    for (let i = 0; i < videos.length; i++) {

        startIndex =
            (startIndex + direction + videos.length) % videos.length;

        if (getVideoId(videos[startIndex].url)) {
            return startIndex;
        }
    }

    return -1;
}


/* =====================================
   NEXT / PREVIOUS
===================================== */

function playNextVideo(automatic = false) {

    const next = findPlayableVideo(currentVideo, 1);

    if (next === -1) {
        showMessage("কোনো বৈধ YouTube ভিডিও লিংক পাওয়া যায়নি");
        return;
    }

    if (automatic) {

        /* অটোমেটিক পরের গান: ফোকাস বদলাবে না */
        playVideo(next, null, false);

    } else {

        /* ম্যানুয়াল Next: Next বাটনেই ফোকাস */
        playVideo(next, 2, true);
    }
}


function playPreviousVideo() {

    const previous = findPlayableVideo(currentVideo, -1);

    if (previous === -1) {
        showMessage("কোনো বৈধ YouTube ভিডিও লিংক পাওয়া যায়নি");
        return;
    }

    /* Previous বাটনেই ফোকাস থাকবে */
    playVideo(previous, 0, true);
}


/* =====================================
   PLAY / PAUSE
===================================== */

function togglePlay() {

    if (!playerReady) return;

    cancelOverlayHide();
    showOverlay();

    const state = player.getPlayerState();

    if (state === YT.PlayerState.PLAYING) {

        player.pauseVideo();

    } else {

        player.playVideo();
    }
}


/* =====================================
   BUTTON CLICK
===================================== */

previousBtn.addEventListener("click", function() {
    showOverlay();
    playPreviousVideo();
});

playBtn.addEventListener("click", function() {
    togglePlay();
});

nextBtn.addEventListener("click", function() {
    showOverlay();
    playNextVideo(false);
});


/* =====================================
   TIME FORMAT
===================================== */

function formatTime(seconds) {

    seconds = Math.floor(seconds || 0);

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;

    if (hours > 0) {

        return (
            String(hours).padStart(2, "0") + ":" +
            String(minutes).padStart(2, "0") + ":" +
            String(remaining).padStart(2, "0")
        );
    }

    return (
        String(minutes).padStart(2, "0") + ":" +
        String(remaining).padStart(2, "0")
    );
}


/* =====================================
   PROGRESS UPDATE
===================================== */

function updateProgressDisplay() {

    if (!playerReady || isSeeking) return;

    const current = player.getCurrentTime() || 0;
    const duration = player.getDuration() || 0;

    currentTimeText.textContent = formatTime(current);
    totalTimeText.textContent = formatTime(duration);

    if (duration > 0) {

        const percent = Math.min(
            100,
            Math.max(0, (current / duration) * 100)
        );

        progress.value = Math.round(percent * 10);

        progress.style.setProperty(
            "--played",
            percent + "%"
        );

    } else {

        progress.value = 0;
        progress.style.setProperty("--played", "0%");
    }
}


function startProgressTimer() {

    if (progressTimer) {
        clearInterval(progressTimer);
    }

    progressTimer = setInterval(function() {
        updateProgressDisplay();
    }, 300);
}


/* =====================================
   SEEK
===================================== */

function seek(seconds) {

    if (!playerReady) return;

    const current = player.getCurrentTime() || 0;
    const duration = player.getDuration() || 0;

    if (duration <= 0) return;

    const newTime = Math.max(
        0,
        Math.min(duration, current + seconds)
    );

    player.seekTo(newTime, true);

    updateProgressDisplay();
}


function seekFromProgress() {

    if (!playerReady) return;

    const duration = player.getDuration() || 0;

    if (duration <= 0) return;

    const value = Number(progress.value);

    const newTime = (value / 1000) * duration;

    player.seekTo(newTime, true);

    progress.style.setProperty(
        "--played",
        (value / 10) + "%"
    );
}


progress.addEventListener("input", function() {

    if (!playerReady) return;

    isSeeking = true;

    const value = Number(progress.value);
    const percent = value / 10;

    progress.style.setProperty(
        "--played",
        percent + "%"
    );

    const duration = player.getDuration() || 0;

    if (duration > 0) {

        currentTimeText.textContent = formatTime(
            (value / 1000) * duration
        );
    }
});


progress.addEventListener("change", function() {

    seekFromProgress();

    isSeeking = false;

    updateProgressDisplay();
});


/* =====================================
   OVERLAY SHOW / HIDE
===================================== */

function showOverlay() {

    overlayVisible = true;

    overlay.classList.remove("hidden");
}


function hideOverlay() {

    overlayVisible = false;

    overlay.classList.add("hidden");
}


function cancelOverlayHide() {

    if (overlayHideTimer) {

        clearTimeout(overlayHideTimer);

        overlayHideTimer = null;
    }
}


function scheduleOverlayHide() {

    cancelOverlayHide();

    if (!playerReady || !overlayVisible) return;

    /* গান চললেই কেবল হাইডের টাইমার */
    if (player.getPlayerState() !== YT.PlayerState.PLAYING) {
        return;
    }

    overlayHideTimer = setTimeout(function() {

        if (
            playerReady &&
            player.getPlayerState() === YT.PlayerState.PLAYING
        ) {

            hideOverlay();
        }

    }, 5000);
}


/* =====================================
   FOCUS
===================================== */

function focusCenterButton() {

    buttonIndex = 1;
    focusZone = "buttons";

    playBtn.focus();
}


function focusButton(index) {

    buttonIndex = Math.max(0, Math.min(2, index));

    focusZone = "buttons";

    buttons[buttonIndex].focus();
}


/* =====================================
   REMOTE NAVIGATION
===================================== */

document.addEventListener("keydown", function(event) {

    const key = event.key;

    const isArrow = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight"
    ].includes(key);

    const isEnter = [
        "Enter",
        " ",
        "NumpadEnter"
    ].includes(key);

    if (!isArrow && !isEnter) return;

    event.preventDefault();

    /* হাইড থাকলে Arrow বা OK-তে আবার দেখাবে */
    if (!overlayVisible) {

        showOverlay();
        focusCenterButton();

        scheduleOverlayHide();

        return;
    }

    /* প্রতিটি রিমোট ইনপুটে ৫ সেকেন্ডের টাইমার নতুন হবে */
    scheduleOverlayHide();


    /* ENTER / OK */
    if (isEnter) {

        if (focusZone === "buttons") {

            if (buttonIndex === 0) {
                playPreviousVideo();
            }

            else if (buttonIndex === 1) {
                togglePlay();
            }

            else if (buttonIndex === 2) {
                playNextVideo(false);
            }

            return;
        }

        if (focusZone === "cards") {

            playVideo(selectedCard, null, true);

            focusZone = "cards";
            focusCard(selectedCard);

            return;
        }

        if (focusZone === "progress") {

            seekFromProgress();

            isSeeking = false;

            updateProgressDisplay();

            return;
        }
    }


    /* PROGRESS FOCUS */
    if (focusZone === "progress") {

        if (key === "ArrowLeft") {
            seek(-10);
            return;
        }

        if (key === "ArrowRight") {
            seek(10);
            return;
        }

        if (key === "ArrowDown") {
            focusCenterButton();
            return;
        }

        if (key === "ArrowUp") {
            hideOverlay();
            cancelOverlayHide();
            return;
        }

        return;
    }


    /* BUTTON FOCUS */
    if (focusZone === "buttons") {

        if (key === "ArrowLeft") {

            focusButton(buttonIndex - 1);

            return;
        }

        if (key === "ArrowRight") {

            focusButton(buttonIndex + 1);

            return;
        }

        if (key === "ArrowDown") {

            focusZone = "cards";

            focusCard(selectedCard);

            return;
        }

        if (key === "ArrowUp") {

            focusZone = "progress";

            progress.focus();

            return;
        }

        return;
    }


    /* VIDEO CARD FOCUS */
    if (focusZone === "cards") {

        if (key === "ArrowLeft") {

            focusCard(Math.max(0, selectedCard - 1));

            return;
        }

        if (key === "ArrowRight") {

            focusCard(
                Math.min(videos.length - 1, selectedCard + 1)
            );

            return;
        }

        if (key === "ArrowUp") {

            focusCenterButton();

            return;
        }
    }

});


/* =====================================
   INITIAL STATE
===================================== */

window.addEventListener("load", function() {

    renderVideos();

    focusCenterButton();

});
