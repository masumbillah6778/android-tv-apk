
/* =========================================================
   FB & TIKTOK IMAGE GALLERY
   Mobile + Computer + Android TV / Google TV Remote
   Fancybox 3.5.7
========================================================= */


/* =========================================================
   IMAGE DATA
   নতুন ছবি যোগ বা পরিবর্তন করতে এই তালিকা সম্পাদনা করুন।
========================================================= */

const galleryImages = [
    {
        src: "https://github.com/masumbillah6778bd/family-photos/raw/main/tania3.jpg",
        thumb: "https://github.com/masumbillah6778bd/family-photos/raw/main/tania3.jpg",
        alt: "Image",
        caption: "Images Caption 1"
    },
    {
        src: "https://github.com/masumbillah6778bd/family-photos/raw/main/tania3.jpg",
        thumb: "https://github.com/masumbillah6778bd/family-photos/raw/main/tania3.jpg",
        alt: "Image",
        caption: "Images Caption 2"
    },
    {
        src: "YOUR_IMAGE_URL_HERE",
        thumb: "YOUR_IMAGE_URL_HERE",
        alt: "Image Gallery",
        caption: "Images Caption 3"
    }
];


/* =========================================================
   ELEMENTS
========================================================= */

const gallery = document.getElementById("imageGallery");

let selectedIndex = 0;
let viewerSelectedElement = null;


/* =========================================================
   RENDER GALLERY
========================================================= */

function renderGallery() {

    if (!gallery) {
        console.error("imageGallery element পাওয়া যায়নি");
        return;
    }

    gallery.innerHTML = "";

    galleryImages.forEach((item, index) => {

        const card = document.createElement("a");

        card.className = "card";
        card.href = item.src;
        card.dataset.index = index;
        card.dataset.fancybox = "gallery";
        card.dataset.caption = item.caption || "";

        const img = document.createElement("img");

        img.className = "card-image";
        img.src = item.thumb || item.src;
        img.alt = item.alt || "Image";
        img.loading = "lazy";

        card.appendChild(img);

        card.addEventListener("click", function(event) {

            event.preventDefault();

            selectedIndex = index;
            updateSelection();

            $.fancybox.open(
                galleryImages.map(image => ({
                    src: image.src,
                    opts: {
                        caption: image.caption || "",
                        thumb: image.thumb || image.src
                    }
                })),
                {
                    loop: true,
                    buttons: [
                        "zoom",
                        "slideShow",
                        "thumbs",
                        "close"
                    ],
                    toolbar: true,
                    infobar: true,
                    smallBtn: false,
                    arrows: true,
                    keyboard: true,
                    protect: false,
                    animationEffect: "zoom",
                    transitionEffect: "fade",
                    transitionDuration: 300,
                    idleTime: false,

                    thumbs: {
                        autoStart: false,
                        hideOnClose: true
                    },

                    afterShow: function(instance) {
                        prepareViewerRemote(instance);
                    },

                    afterClose: function() {
                        viewerSelectedElement = null;
                        updateSelection();

                        const cards = document.querySelectorAll(
                            "#imageGallery .card"
                        );

                        if (cards[selectedIndex]) {
                            cards[selectedIndex].focus();
                        }
                    }
                },
                index
            );

        });

        gallery.appendChild(card);

    });

    updateSelection();
}


/* =========================================================
   CARD SELECTION
========================================================= */

function updateSelection() {

    const elements = [
        ...document.querySelectorAll("#imageGallery .card")
    ];

    elements.forEach((element, index) => {

        element.classList.toggle(
            "selected",
            index === selectedIndex
        );

        element.setAttribute(
            "tabindex",
            index === selectedIndex ? "0" : "-1"
        );

    });

}


/* =========================================================
   GOOGLE TV SPATIAL NAVIGATION
   আপনার দেওয়া Dashboard JS-এর একই পদ্ধতি
========================================================= */

function getCardCenter(element) {

    const rect = element.getBoundingClientRect();

    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
    };

}


function findNextCard(direction, elements, currentIndex) {

    if (!elements.length) return -1;

    const current = elements[currentIndex];

    if (!current) return -1;

    const center = getCardCenter(current);

    let bestIndex = -1;
    let bestScore = Infinity;

    elements.forEach((element, index) => {

        if (index === currentIndex) return;

        const position = getCardCenter(element);

        const dx = position.x - center.x;
        const dy = position.y - center.y;

        let primary;
        let secondary;

        if (direction === "right") {

            if (dx <= 5) return;

            primary = dx;
            secondary = Math.abs(dy);

        } else if (direction === "left") {

            if (dx >= -5) return;

            primary = -dx;
            secondary = Math.abs(dy);

        } else if (direction === "down") {

            if (dy <= 5) return;

            primary = dy;
            secondary = Math.abs(dx);

        } else if (direction === "up") {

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


function moveGallerySelection(direction) {

    const elements = [
        ...document.querySelectorAll("#imageGallery .card")
    ];

    const next = findNextCard(
        direction,
        elements,
        selectedIndex
    );

    if (next !== -1) {

        selectedIndex = next;

        updateSelection();

        const card = elements[next];

        card.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "nearest"
        });

    }

}


/* =========================================================
   FANCYBOX VIEWER REMOTE SUPPORT
========================================================= */

function getViewerControls() {

    const selectors = [
        ".fancybox-toolbar .fancybox-button",
        ".fancybox-navigation .fancybox-button",
        ".fancybox-thumbs__list a"
    ];

    const elements = [
        ...document.querySelectorAll(selectors.join(","))
    ];

    return elements.filter(element => {

        const style = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();

        return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            rect.width > 0 &&
            rect.height > 0 &&
            !element.disabled
        );

    });

}


function prepareViewerRemote(instance) {

    if (!instance) return;

    const controls = getViewerControls();

    if (controls.length) {

        viewerSelectedElement = controls[0];

        controls.forEach(element => {
            element.setAttribute("tabindex", "0");
        });

        viewerSelectedElement.focus();

    }

}


function moveViewerSelection(direction) {

    const controls = getViewerControls();

    if (!controls.length) return;

    let currentIndex = controls.indexOf(
        document.activeElement
    );

    if (currentIndex === -1 && viewerSelectedElement) {
        currentIndex = controls.indexOf(viewerSelectedElement);
    }

    if (currentIndex === -1) currentIndex = 0;

    const next = findNextCard(
        direction,
        controls,
        currentIndex
    );

    if (next !== -1) {

        viewerSelectedElement = controls[next];

        viewerSelectedElement.focus();

        viewerSelectedElement.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "nearest"
        });

    }

}


/* =========================================================
   REMOTE KEY HANDLER
========================================================= */

document.addEventListener("keydown", function(event) {

    const key = event.key;
    const code = event.keyCode;

    const backKey = (
        key === "Escape" ||
        key === "Backspace" ||
        key === "BrowserBack" ||
        key === "GoBack" ||
        code === 4 ||
        code === 10009
    );

    const instance =
        typeof $ !== "undefined" &&
        $.fancybox &&
        $.fancybox.getInstance
            ? $.fancybox.getInstance()
            : null;


    /* -----------------------------------------
       FANCYBOX OPEN
    ----------------------------------------- */

    if (instance) {

        if (backKey) {

            event.preventDefault();
            event.stopImmediatePropagation();

            instance.close();

            return;

        }

        if (
            key === "ArrowRight" ||
            key === "ArrowLeft" ||
            key === "ArrowUp" ||
            key === "ArrowDown"
        ) {

            event.preventDefault();
            event.stopImmediatePropagation();

            const active = document.activeElement;

            const isViewerControl =
                active &&
                (
                    active.closest(".fancybox-toolbar") ||
                    active.closest(".fancybox-navigation") ||
                    active.closest(".fancybox-thumbs")
                );

            if (isViewerControl) {

                moveViewerSelection(
                    key.replace("Arrow", "").toLowerCase()
                );

            } else if (key === "ArrowUp") {

                const toolbar = document.querySelector(
                    ".fancybox-toolbar .fancybox-button"
                );

                if (toolbar) {
                    viewerSelectedElement = toolbar;
                    toolbar.focus();
                }

            } else if (key === "ArrowDown") {

                const thumb = document.querySelector(
                    ".fancybox-thumbs__list a"
                );

                if (thumb) {
                    viewerSelectedElement = thumb;
                    thumb.focus();
                }

            } else if (key === "ArrowRight") {

                instance.next();

                setTimeout(() => {
                    prepareViewerRemote(instance);
                }, 100);

            } else if (key === "ArrowLeft") {

                instance.previous();

                setTimeout(() => {
                    prepareViewerRemote(instance);
                }, 100);

            }

            return;

        }


        /* OK / ENTER */

        if (
            key === "Enter" ||
            key === " " ||
            code === 13 ||
            code === 23
        ) {

            const active = document.activeElement;

            if (
                active &&
                (
                    active.closest(".fancybox-toolbar") ||
                    active.closest(".fancybox-navigation") ||
                    active.closest(".fancybox-thumbs")
                )
            ) {

                event.preventDefault();
                event.stopImmediatePropagation();

                active.click();

                return;

            }

        }

        return;

    }


    /* -----------------------------------------
       GALLERY GRID
    ----------------------------------------- */

    if (backKey) {

        if (window.history.length > 1) {

            event.preventDefault();

            window.history.back();

        }

        return;

    }


    if (key === "ArrowRight") {

        event.preventDefault();
        moveGallerySelection("right");
        return;

    }

    if (key === "ArrowLeft") {

        event.preventDefault();
        moveGallerySelection("left");
        return;

    }

    if (key === "ArrowDown") {

        event.preventDefault();
        moveGallerySelection("down");
        return;

    }

    if (key === "ArrowUp") {

        event.preventDefault();
        moveGallerySelection("up");
        return;

    }


    if (
        key === "Enter" ||
        key === " " ||
        code === 13 ||
        code === 23
    ) {

        event.preventDefault();

        const cards = document.querySelectorAll(
            "#imageGallery .card"
        );

        if (cards[selectedIndex]) {
            cards[selectedIndex].click();
        }

    }

}, true);


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener("DOMContentLoaded", function() {

    renderGallery();

});
