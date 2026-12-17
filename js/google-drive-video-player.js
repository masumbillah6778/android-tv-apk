/* =====================================
   GOOGLE DRIVE VIDEO SUPPORT
   ===================================== */

(function () {
    const originalPlayVideo = window.playVideo;

    function getDriveFileId(url) {
        if (!url) return "";

        // শুধু File ID দেওয়া থাকলে
        if (!url.includes("/") && !url.includes("?")) {
            return url.trim();
        }

        // Drive URL থেকে File ID বের করা
        const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);

        if (match) return match[1];

        const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);

        return idMatch ? idMatch[1] : "";
    }

    window.playDriveVideo = function (video) {
        const fileId = getDriveFileId(video.url);

        if (!fileId) {
            alert("Google Drive File ID পাওয়া যায়নি!");
            return;
        }

        // YouTube ভিডিও বন্ধ
        if (typeof player !== "undefined" && player.pauseVideo) {
            player.pauseVideo();
        }

        // আগের Drive iframe সরানো
        const oldFrame = document.getElementById("googleDrivePlayer");
        if (oldFrame) oldFrame.remove();

        // YouTube iframe লুকানো
        const ytFrame = document.querySelector("#player iframe");

        if (ytFrame) {
            ytFrame.style.visibility = "hidden";
        }

        // Drive iframe তৈরি
        const iframe = document.createElement("iframe");

        iframe.id = "googleDrivePlayer";
        iframe.src =
            "https://drive.google.com/file/d/" +
            fileId +
            "/preview";

        iframe.allow = "autoplay; fullscreen";
        iframe.allowFullscreen = true;

        Object.assign(iframe.style, {
            position: "absolute",
            inset: "0",
            width: "100%",
            height: "100%",
            border: "0",
            zIndex: "3",
            pointerEvents: "auto"
        });

        document.getElementById("player").appendChild(iframe);
    };

    window.removeDriveVideo = function () {
        const iframe = document.getElementById("googleDrivePlayer");

        if (iframe) iframe.remove();

        const ytFrame = document.querySelector("#player iframe");

        if (ytFrame) {
            ytFrame.style.visibility = "visible";
        }
    };
})();
