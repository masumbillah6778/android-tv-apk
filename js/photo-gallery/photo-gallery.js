
/*=======================================
          GALLERY IMAGE DATABASE
=======================================*/

const galleryImages = [

    {
        id: "image-1",
        src: "https://github.com/masumbillah6778bd/family-photos/raw/main/tania3.jpg",
        caption: "Images Caption 1"
    },

    {
        id: "image-2",
        src: "https://github.com/masumbillah6778bd/family-photos/raw/main/tania3.jpg",
        caption: "Images Caption 2"
    },

    {
        id: "image-3",
        src: "YOUR_IMAGE_URL_HERE",
        caption: "Images Caption 3"
    }

];


/*=======================================
             CREATE GALLERY
=======================================*/

document.addEventListener("DOMContentLoaded", function () {

    const gallery = document.getElementById("imageGallery");

    if (!gallery) return;

    galleryImages.forEach(image => {

        if (!image.src || image.src === "YOUR_IMAGE_URL_HERE") return;

        const card = document.createElement("div");
        card.className = "card";

        const cardImage = document.createElement("div");
        cardImage.className = "card-image";

        const link = document.createElement("a");
        link.href = image.src;
        link.setAttribute("data-fancybox", "gallery");
        link.setAttribute("data-caption", image.caption || "");

        const img = document.createElement("img");
        img.src = image.src;
        img.alt = image.caption || "Image Gallery";
        img.loading = "lazy";

        link.appendChild(img);
        cardImage.appendChild(link);
        card.appendChild(cardImage);

        gallery.appendChild(card);

    });


    /*=======================================
              FANCYBOX CONFIGURATION
    =======================================*/

    if (!window.jQuery || !$.fn.fancybox) {
        console.error("Fancybox library not loaded!");
        return;
    }

    $('#imageGallery a[data-fancybox="gallery"]').fancybox({

        loop: true,
        arrows: true,
        infobar: true,
        toolbar: true,

        smallBtn: false,

        buttons: [
            "zoom",
            "slideShow",
            "thumbs",
            "close"
        ],

        keyboard: false,

        clickContent: false,
        clickSlide: false,
        clickOutside: false,

        animationEffect: "fade",
        transitionEffect: "fade",
        transitionDuration: 300,

        image: {
            preload: true
        },

        slideShow: {
            autoStart: false,
            speed: 3000
        },

        thumbs: {
            autoStart: false,
            hideOnClose: true
        },

        caption: function (instance, item) {
            return item.opts.$orig.attr("data-caption") || "";
        },

        afterShow: function (instance) {

            prepareViewer(instance);

        }

    });


    /*=======================================
              PREPARE VIEWER
    =======================================*/

    function prepareViewer(instance) {

        const stage = document.querySelector(".fancybox-stage");

        if (stage) {
            stage.setAttribute("tabindex", "-1");
            stage.focus();
        }

        const buttons = document.querySelectorAll(
            ".fancybox-toolbar .fancybox-button"
        );

        buttons.forEach(button => {
            button.setAttribute("tabindex", "0");
        });

        const thumbs = document.querySelectorAll(
            ".fancybox-thumbs__list a"
        );

        thumbs.forEach(thumb => {
            thumb.setAttribute("tabindex", "0");
        });

    }


    /*=======================================
             TV REMOTE CONTROLLER
    =======================================*/

    document.addEventListener("keydown", function (event) {

        const instance = $.fancybox.getInstance();

        if (!instance) return;

        const key = event.key;
        const code = event.keyCode;

        const active = document.activeElement;

        const stage = document.querySelector(".fancybox-stage");

        const toolbar = document.querySelector(
            ".fancybox-toolbar"
        );

        const buttons = toolbar
            ? Array.from(toolbar.querySelectorAll(".fancybox-button"))
            : [];

        const thumbs = Array.from(
            document.querySelectorAll(".fancybox-thumbs__list a")
        );

        const toolbarIndex = buttons.indexOf(active);
        const thumbIndex = thumbs.indexOf(active);

        const inToolbar = toolbarIndex !== -1;
        const inThumbs = thumbIndex !== -1;

        const stop = () => {
            event.preventDefault();
            event.stopImmediatePropagation();
        };


        /* BACK BUTTON */

        if (
            key === "Escape" ||
            key === "Backspace" ||
            key === "BrowserBack" ||
            key === "GoBack" ||
            code === 4
        ) {
            stop();
            $.fancybox.close();
            return;
        }


        /* THUMBNAIL GRID NAVIGATION */

        if (inThumbs) {

            let next = thumbIndex;

            if (key === "ArrowRight") next++;
            else if (key === "ArrowLeft") next--;
            else if (key === "ArrowDown") next += 5;
            else if (key === "ArrowUp") next -= 5;
            else next = -1;

            if (next !== -1) {

                stop();

                if (thumbs[next]) {
                    thumbs[next].focus();
                }

                return;
            }

            if (
                key === "Enter" ||
                key === " " ||
                code === 23 ||
                code === 66
            ) {
                stop();
                active.click();
                return;
            }

        }


        /* TOOLBAR NAVIGATION */

        if (inToolbar) {

            if (key === "ArrowRight" || key === "ArrowLeft") {

                stop();

                const direction = key === "ArrowRight" ? 1 : -1;

                const next =
                    (toolbarIndex + direction + buttons.length)
                    % buttons.length;

                if (buttons[next]) buttons[next].focus();

                return;
            }

            if (key === "ArrowUp") {

                stop();

                const next =
                    (toolbarIndex - 1 + buttons.length)
                    % buttons.length;

                if (buttons[next]) buttons[next].focus();

                return;
            }

            if (key === "ArrowDown") {

                stop();

                if (stage) stage.focus();

                return;
            }

            if (
                key === "Enter" ||
                key === " " ||
                code === 23 ||
                code === 66
            ) {

                stop();
                active.click();
                return;
            }

        }


        /* VIEWER NAVIGATION */

        if (key === "ArrowLeft") {

            stop();
            instance.previous();
            return;

        }

        if (key === "ArrowRight") {

            stop();
            instance.next();
            return;

        }

        /* UP: OPEN TOOLBAR */

        if (key === "ArrowUp") {

            stop();

            if (buttons.length) {
                buttons[0].focus();
            }

            return;

        }

        /* DOWN: RETURN TO IMAGE */

        if (key === "ArrowDown") {

            stop();

            if (stage) stage.focus();

            return;

        }

        /* OK: KEEP NORMAL FOCUS ACTIVATION */

    }, true);

});
