
/* =====================================
   VIDEO LIST
===================================== */

const videos = window.videos || [];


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

let currentMode = "youtube";
let driveFrame = null;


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
   VIDEO TYPE
===================================== */

function isDriveVideo(video) {

    if (!video) return false;

    if (video.type === "drive") return true;

    const url = String(video.url || "");

    return (
        url.includes("drive.google.com") ||
        url.includes("docs.google.com")
    );
}


/* =====================================
   GET YOUTUBE VIDEO ID
===================================== */

function getVideoId(url) {

    try {

        const cleanUrl = String(url || "")
            .trim()
            .replace(/\u00a0/g, "")
            .replace(/\s/g, "");

        if (!cleanUrl || cleanUrl === "#") return "";

        const parsed = new URL(cleanUrl);

        let id = "";

        if (parsed.hostname.includes("youtu.be")) {

            id = parsed.pathname
                .replace(/^\/+/, "")
                .split("/")[0];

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
   GET GOOGLE DRIVE VIDEO ID
===================================== */

function getDriveId(url) {

    const value = String(url || "").trim();

    if (!value || value === "#") return "";

    // Direct file ID
    if (
        !value.includes("/") &&
        !value.includes("?") &&
        !value.includes(" ")
    ) {
        return value;
    }

    try {

        const parsed = new URL(value);

        // /file/d/FILE_ID/view
        let match = parsed.pathname.match(
            /\/file\/d\/([^/?]+)/
        );

        if (match) return match[1];

        // open?id=FILE_ID
        const queryId = parsed.searchParams.get("id");

        if (queryId) return queryId;

        return "";

    } catch (error) {

        return "";
    }
}


/* =====================================
   VALID VIDEO CHECK
===================================== */

function isValidVideo(video) {

    if (!video) return false;

    if (isDriveVideo(video)) {
        return !!getDriveId(video.url);
    }

    return !!getVideoId(video.url);
}


/* =====================================
   YOUTUBE API CALLBACK
===================================== */

window.onYouTubeIframeAPIReady = function() {

    const firstYouTube = videos.find(function(video) {
        return !isDriveVideo(video) && getVideoId(video.url);
    });

    const firstYouTubeId = firstYouTube
        ? getVideoId(firstYouTube.url)
        : undefined;

    player = new YT.Player("player", {

        width: "100%",
        height: "100%",

        videoId: firstYouTubeId,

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

                startProgressTimer();

                // প্রথম ভিডিও চালু
                if (videos.length > 0) {

                    currentVideo = 0;
                    selectedCard = 0;

                    if (isDriveVideo(videos[0])) {

                        playDriveVideo(0, false);

                    } else {

                        const firstId = getVideoId(videos[0].url);

                        if (firstId) {

                            player.cueVideoById(firstId);

                            currentMode = "youtube";

                            updateCardFocus();

                        } else {

                            showMessage(
                                "প্রথম ভিডিওর YouTube লিংক সঠিক নয়"
                            );
                        }
                    }
                }

                focusCenterButton();
            },

            onStateChange: function(event) {

                // Drive চালু থাকলে YouTube event উপেক্ষা
                if (currentMode !== "youtube") return;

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

                if (currentMode !== "youtube") return;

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

        showMessage(
            "YouTube Player API লোড হয়নি। ইন্টারনেট পরীক্ষা করুন"
        );
    };

    document.head.appendChild(script);

})();


/* =====================================
   DRIVE PLAYER
===================================== */

function playDriveVideo(index, reveal = true) {

    if (index < 0 || index >= videos.length) return;

    const video = videos[index];

    const driveId = getDriveId(video.url);

    if (!driveId) {

        showMessage("Google Drive ভিডিও ID সঠিক নয়");

        return;
    }

    // YouTube ভিডিও বন্ধ
    if (player && playerReady) {

        try {
            player.pauseVideo();
        } catch (error) {}
    }

    // আগের Drive iframe সরানো
    if (driveFrame) {

        driveFrame.remove();

        driveFrame = null;
    }

    currentMode = "drive";

    currentVideo = index;
    selectedCard = index;

    updateEqualizer(false);

    // YouTube iframe লুকানো
    if (player && playerReady) {

        try {

            player.getIframe().style.display = "none";

        } catch (error) {}
    }

    // Drive iframe তৈরি
    driveFrame = document.createElement("iframe");

    driveFrame.src =
        "https://drive.google.com/file/d/" +
        encodeURIComponent(driveId) +
        "/preview";

    driveFrame.title = video.title || "Google Drive Video";

    driveFrame.allow =
        "autoplay; fullscreen; picture-in-picture";

    driveFrame.allowFullscreen = true;

    driveFrame.style.cssText = `
        position:absolute;
        inset:0;
        width:100%;
        height:100%;
        border:0;
        background:#000;
        pointer-events:auto;
    `;

    document.getElementById("player").appendChild(driveFrame);

    // Drive iframe-এ নিজস্ব কন্ট্রোল থাকবে
    progress.value = 0;

    progress.style.setProperty("--played", "0%");

    currentTimeText.textContent = "--:--";
    totalTimeText.textContent = "--:--";

    playBtn.textContent = "▶";

    playBtn.setAttribute("aria-label", "Drive ভিডিও");

    updateCardFocus();

    hideMessage();

    if (reveal) {
        showOverlay();
    }

    showMessage("Google Drive ভিডিও লোড হচ্ছে");

    setTimeout(function() {

        if (currentMode === "drive") {
            hideMessage();
        }

    }, 3000);
}


/* =====================================
   RETURN TO YOUTUBE
===================================== */

function removeDrivePlayer() {

    if (driveFrame) {

        driveFrame.remove();

        driveFrame = null;
    }

    if (player && playerReady) {

        try {

            player.getIframe().style.display = "block";

        } catch (error) {}
    }

    currentMode = "youtube";
}


/* =====================================
   RENDER VIDEO CARDS
===================================== */

function renderVideos() {

    videoList.innerHTML = "";

    videos.forEach((video, index) => {

        const drive = isDriveVideo(video);

        const id = drive
            ? getDriveId(video.url)
            : getVideoId(video.url);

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

            if (drive) {

                thumbnail.src =
                    "https://drive.google.com/thumbnail?id=" +
                    encodeURIComponent(id) +
                    "&sz=w480";

            } else {

                thumbnail.src =
                    "https://img.youtube.com/vi/" +
                    id +
                    "/mqdefault.jpg";
            }
        }

        thumbnail.onerror = function() {
            this.style.visibility = "hidden";
        };

        const icon = document.createElement("div");

        icon.className = "video-play-icon";

        icon.textContent = "▶";

        thumbWrap.appendChild(thumbnail);

        // Equalizer
        const equalizer = document.createElement("div");

        equalizer.className = "audio-equalizer";

        equalizer.setAttribute("aria-hidden", "true");

        for (let bar = 0; bar < 5; bar++) {

            equalizer.appendChild(
                document.createElement("span")
            );
        }

        thumbWrap.appendChild(equalizer);

        thumbWrap.appendChild(icon);

        // Video information
        const info = document.createElement("div");

        info.className = "video-info";

        const title = document.createElement("div");

        title.className = "video-title";

        title.textContent = video.title || "ভিডিওর নাম";

        const subtitle = document.createElement("div");

        subtitle.className = "video-subtitle";

        subtitle.textContent = video.subtitle || "ভিডিও";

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

        card.classList.toggle(
            "active",
            index === selectedCard
        );
    });
}


/* =====================================
   EQUALIZER
===================================== */

function updateEqualizer(isPlaying) {

    const cards = document.querySelectorAll(".video-card");

    cards.forEach((card, index) => {

        card.classList.toggle(
            "playing",
            isPlaying &&
            index === currentVideo &&
            currentMode === "youtube"
        );
    });
}


/* =====================================
   FOCUS CARD
===================================== */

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
===================================== */

function playVideo(index, focusAfter = null, reveal = true) {

    if (index < 0 || index >= videos.length) return;

    if (!isValidVideo(videos[index])) {

        showMessage("এই ভিডিওর লিংক বা ID সঠিক নয়");

        return;
    }

    const video = videos[index];

    if (isDriveVideo(video)) {

        playDriveVideo(index, reveal);

    } else {

        const videoId = getVideoId(video.url);

        if (!videoId) {

            showMessage("YouTube ভিডিও ID সঠিক নয়");

            return;
        }

        if (!playerReady || !player) {

            showMessage("YouTube Player প্রস্তুত হচ্ছে");

            return;
        }

        hideMessage();

        removeDrivePlayer();

        updateEqualizer(false);

        currentMode = "youtube";

        currentVideo = index;

        selectedCard = index;

        player.loadVideoById({
            videoId: videoId,
            startSeconds: 0
        });

        updateCardFocus();

        progress.value = 0;

        progress.style.setProperty("--played", "0%");

        currentTimeText.textContent = "00:00";

        totalTimeText.textContent = "00:00";

        if (reveal) {
            showOverlay();
        }
    }

    if (focusAfter !== null) {

        focusButton(focusAfter);
    }
}


/* =====================================
   FIND NEXT VALID VIDEO
===================================== */

function findPlayableVideo(startIndex, direction) {

    if (!videos.length) return -1;

    for (let i = 0; i < videos.length; i++) {

        startIndex =
            (startIndex + direction + videos.length) %
            videos.length;

        if (isValidVideo(videos[startIndex])) {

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

        showMessage("কোনো বৈধ ভিডিও লিংক পাওয়া যায়নি");

        return;
    }

    if (automatic) {

        playVideo(next, null, false);

    } else {

        playVideo(next, 2, true);
    }
}


function playPreviousVideo() {

    const previous = findPlayableVideo(currentVideo, -1);

    if (previous === -1) {

        showMessage("কোনো বৈধ ভিডিও লিংক পাওয়া যায়নি");

        return;
    }

    playVideo(previous, 0, true);
}


/* =====================================
   PLAY / PAUSE
===================================== */

function togglePlay() {

    if (currentMode === "drive") {

        showMessage(
            "Drive ভিডিওর Play/Pause কন্ট্রোল ভিডিওর নিজস্ব প্লেয়ারে ব্যবহার করুন"
        );

        return;
    }

    if (!playerReady || !player) return;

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

    if (
        !playerReady ||
        !player ||
        currentMode !== "youtube" ||
        isSeeking
    ) return;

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

    if (
        !playerReady ||
        !player ||
        currentMode !== "youtube"
    ) return;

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

    if (
        !playerReady ||
        !player ||
        currentMode !== "youtube"
    ) return;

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


/* =====================================
   PROGRESS INPUT
===================================== */

progress.addEventListener("input", function() {

    if (
        !playerReady ||
        !player ||
        currentMode !== "youtube"
    ) return;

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

    if (currentMode !== "youtube") {

        isSeeking = false;

        return;
    }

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

    if (!overlayVisible) return;

    // Drive Preview-এর ক্ষেত্রে স্বয়ংক্রিয়ভাবে
    // Overlay লুকানো হবে না
    if (currentMode === "drive") return;

    if (!playerReady || !player) return;

    if (player.getPlayerState() !== YT.PlayerState.PLAYING) {
        return;
    }

    overlayHideTimer = setTimeout(function() {

        if (
            playerReady &&
            player &&
            currentMode === "youtube" &&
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

    // Drive Preview-তে iframe-এর নিজস্ব
    // কন্ট্রোলের উপর ফোকাস থাকলে বাধা দেবেন না
    if (
        currentMode === "drive" &&
        driveFrame &&
        event.target === driveFrame
    ) {
        return;
    }

    event.preventDefault();

    if (!overlayVisible) {

        showOverlay();

        focusCenterButton();

        scheduleOverlayHide();

        return;
    }

    scheduleOverlayHide();


    /* ENTER / OK */

    if (isEnter) {

        if (focusZone === "buttons") {

            if (buttonIndex === 0) {

                playPreviousVideo();

            } else if (buttonIndex === 1) {

                togglePlay();

            } else if (buttonIndex === 2) {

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

            focusCard(
                Math.max(0, selectedCard - 1)
            );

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
