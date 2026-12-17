
(function () {
    "use strict";

    const videos = window.videos || [];

    const player = document.getElementById("player");
    const videoList = document.getElementById("videoList");
    const message = document.getElementById("message");

    const previousBtn = document.getElementById("previousBtn");
    const nextBtn = document.getElementById("nextBtn");

    let currentIndex = 0;

    function getDriveId(url) {
        if (!url || url === "#") return "";

        // শুধু File ID
        if (!url.includes("/") && !url.includes("?")) {
            return url.trim();
        }

        // সম্পূর্ণ Drive URL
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

    function renderVideos() {
        videoList.innerHTML = "";

        videos.forEach((video, index) => {
            const id = getDriveId(video.url);

            const card = document.createElement("div");

            card.className = "video-card";
            card.tabIndex = 0;

            const image = document.createElement("img");

            if (id) {
                image.src =
                    "https://drive.google.com/thumbnail?id=" +
                    encodeURIComponent(id) +
                    "&sz=w320";
            }

            image.alt = video.title || "ভিডিও";

            image.onerror = function () {
                this.style.display = "none";
            };

            const title = document.createElement("div");
            title.className = "video-title";
            title.textContent = video.title || "ভিডিও";

            const subtitle = document.createElement("div");
            subtitle.className = "video-subtitle";
            subtitle.textContent = video.subtitle || "Google Drive";

            card.appendChild(image);
            card.appendChild(title);
            card.appendChild(subtitle);

            card.addEventListener("click", function () {
                playVideo(index);
            });

            card.addEventListener("keydown", function (event) {
                if (event.key === "Enter") {
                    playVideo(index);
                }
            });

            videoList.appendChild(card);
        });

        updateActiveCard();
    }

    function playVideo(index) {
        if (index < 0 || index >= videos.length) return;

        const video = videos[index];
        const id = getDriveId(video.url);

        if (!id) {
            message.textContent = "সঠিক Google Drive File ID পাওয়া যায়নি!";
            return;
        }

        currentIndex = index;

        message.textContent = "";

        const iframe = document.createElement("iframe");

        iframe.src =
            "https://drive.google.com/file/d/" +
            encodeURIComponent(id) +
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
    }

    function updateActiveCard() {
        Array.from(videoList.children).forEach((card, index) => {
            card.classList.toggle(
                "active",
                index === currentIndex
            );
        });
    }

    function findNext(direction) {
        if (!videos.length) return;

        for (let i = 1; i <= videos.length; i++) {
            const index =
                (currentIndex + direction * i + videos.length) %
                videos.length;

            if (getDriveId(videos[index].url)) {
                playVideo(index);
                return;
            }
        }
    }

    previousBtn.addEventListener("click", function () {
        findNext(-1);
    });

    nextBtn.addEventListener("click", function () {
        findNext(1);
    });

    // Android TV Remote Navigation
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

        const focusedIndex = cards.indexOf(document.activeElement);

        if (event.key === "ArrowRight" && focusedIndex >= 0) {
            event.preventDefault();

            const next = cards[focusedIndex + 1];

            if (next) next.focus();
        }

        if (event.key === "ArrowLeft" && focusedIndex >= 0) {
            event.preventDefault();

            const previous = cards[focusedIndex - 1];

            if (previous) previous.focus();
        }

        if (event.key === "ArrowUp" && focusedIndex >= 0) {
            event.preventDefault();
            previousBtn.focus();
        }

        if (event.key === "ArrowDown") {
            if (
                document.activeElement === previousBtn ||
                document.activeElement === nextBtn
            ) {
                event.preventDefault();

                if (cards.length) {
                    cards[currentIndex].focus();
                }
            }
        }
    });

    renderVideos();

    if (videos.length && getDriveId(videos[0].url)) {
        playVideo(0);
    }

})();
