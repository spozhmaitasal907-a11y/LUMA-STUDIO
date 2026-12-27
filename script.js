/* =========================================
   LUMA STUDIO - GALLERY JAVASCRIPT
========================================= */


/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

menuToggle.addEventListener("click", () => {

    const isOpen = mainNav.classList.toggle("show");

    menuToggle.classList.toggle("open", isOpen);

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );

});


mainNav.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        mainNav.classList.remove("show");

        menuToggle.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    });

});



/* =========================================
   GALLERY FILTERS
========================================= */

const buttons = document.querySelectorAll(".filter");

const photos = document.querySelectorAll(".photo-card");

const status = document.getElementById("gallery-status");


buttons.forEach(button => {

    button.addEventListener("click", () => {

        const category = button.dataset.filter;

        buttons.forEach(item => {

            const selected = item === button;

            item.classList.toggle("active", selected);

            item.setAttribute(
                "aria-pressed",
                String(selected)
            );

        });


        let count = 0;

        photos.forEach(photo => {

            photo.hidden =
                category !== "all" &&
                photo.dataset.category !== category;

            if (!photo.hidden) {
                count++;
            }

        });


        status.textContent = `Showing ${count} photographs.`;

    });

});



/* =========================================
   LIGHTBOX ELEMENTS
========================================= */

const viewer = document.getElementById("lightbox");

const largePhoto = document.getElementById("large-photo");

const photoTitle = document.getElementById("photo-title");

const photoCount = document.getElementById("photo-count");

const thumbs = document.getElementById("photo-thumbnails");

const playButton = document.getElementById("slideshow");


let activePhotos = [];

let current = 0;

let timer = null;



/* =========================================
   SHOW SELECTED PHOTO
========================================= */

function showPhoto() {

    if (activePhotos.length === 0) return;

    const card = activePhotos[current];

    const image = card.querySelector("img");

    const title = card.querySelector("h2");

    largePhoto.src = image.src;

    largePhoto.alt = image.alt;

    photoTitle.textContent = title.textContent;

    photoCount.textContent =
        `${current + 1} / ${activePhotos.length}`;


    updateThumbnails();

}



/* =========================================
   UPDATE THUMBNAILS
========================================= */

function updateThumbnails() {

    thumbs.replaceChildren();

    activePhotos.forEach((card, index) => {

        const button = document.createElement("button");

        button.type = "button";

        button.setAttribute(
            "aria-label",
            card.querySelector("h2").textContent
        );

        button.setAttribute(
            "aria-current",
            String(index === current)
        );


        const img = document.createElement("img");

        img.src = card.querySelector("img").src;

        img.alt = "";


        button.append(img);


        button.addEventListener("click", () => {

            current = index;

            showPhoto();

        });


        thumbs.append(button);

    });

}



/* =========================================
   NEXT / PREVIOUS PHOTO
========================================= */

function movePhoto(direction) {

    if (activePhotos.length === 0) return;

    current =
        (current + direction + activePhotos.length)
        % activePhotos.length;

    showPhoto();

}



/* =========================================
   OPEN PHOTOS
========================================= */

photos.forEach(card => {

    const opener = card.querySelector(".photo-open");

    opener.setAttribute(
        "aria-label",
        "View " + card.querySelector("h2").textContent
    );


    opener.addEventListener("click", () => {

        activePhotos = Array.from(photos).filter(
            photo => !photo.hidden
        );

        current = activePhotos.indexOf(card);

        showPhoto();

        viewer.showModal();

    });

});



/* =========================================
   LIGHTBOX BUTTONS
========================================= */

document.getElementById("close-photo").onclick = () => {

    viewer.close();

};


document.getElementById("previous-photo").onclick = () => {

    movePhoto(-1);

};


document.getElementById("next-photo").onclick = () => {

    movePhoto(1);

};



/* =========================================
   KEYBOARD NAVIGATION
========================================= */

viewer.addEventListener("keydown", event => {

    if (event.key === "ArrowLeft") {

        movePhoto(-1);

    }

    if (event.key === "ArrowRight") {

        movePhoto(1);

    }

});



/* =========================================
   IMAGE TRANSITION
========================================= */

largePhoto.addEventListener("load", () => {

    largePhoto.classList.remove("swap");

    void largePhoto.offsetWidth;

    largePhoto.classList.add("swap");

});



/* =========================================
   SLIDESHOW
========================================= */

const stopSlideshow = () => {

    clearInterval(timer);

    timer = null;

    playButton.textContent = "▶ Slideshow";

};


playButton.addEventListener("click", () => {

    if (timer) {

        stopSlideshow();

        return;

    }


    timer = setInterval(() => {

        movePhoto(1);

    }, 3000);


    playButton.textContent = "❚❚ Pause";

});


viewer.addEventListener("close", stopSlideshow);



/* =========================================
   CLOSE LIGHTBOX OUTSIDE
========================================= */

viewer.addEventListener("click", event => {

    const rect = viewer.getBoundingClientRect();

    const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;

    if (event.target === viewer && outside) {

        viewer.close();

    }

});



/* =========================================
   MOBILE SWIPE
========================================= */

let startX = 0;


largePhoto.addEventListener("touchstart", event => {

    startX = event.touches[0].clientX;

}, { passive: true });


largePhoto.addEventListener("touchend", event => {

    const dx =
        event.changedTouches[0].clientX - startX;

    if (Math.abs(dx) > 50) {

        movePhoto(dx < 0 ? 1 : -1);

    }

});



/* =========================================
   FILTER COUNTS
========================================= */

buttons.forEach(button => {

    const filter = button.dataset.filter;

    const count = Array.from(photos).filter(photo => {

        return (
            filter === "all" ||
            photo.dataset.category === filter
        );

    }).length;


    button.append(` (${count})`);

});



/* =========================================
   FILTER ANIMATION
========================================= */

const calm = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;


buttons.forEach(button => {

    button.addEventListener("click", () => {

        if (calm) return;


        Array.from(photos)
            .filter(photo => !photo.hidden)
            .forEach((photo, index) => {

                photo.animate(

                    [
                        {
                            opacity: 0,
                            transform: "scale(.85) translateY(20px)"
                        },

                        {
                            opacity: 1,
                            transform: "none"
                        }

                    ],

                    {
                        duration: 420,
                        delay: index * 70,
                        easing: "ease-out",
                        fill: "backwards"
                    }

                );

            });

    });

});



/* =========================================
   RIPPLE EFFECT
========================================= */

document.querySelectorAll(".filter, .primary").forEach(element => {

    element.addEventListener("pointerdown", event => {

        const rect = element.getBoundingClientRect();

        const dot = document.createElement("span");

        dot.className = "ripple";

        dot.style.left =
            `${event.clientX - rect.left}px`;

        dot.style.top =
            `${event.clientY - rect.top}px`;


        element.append(dot);


        setTimeout(() => {

            dot.remove();

        }, 600);

    });

});



/* =========================================
   BACK TO TOP BUTTON
========================================= */

const topButton = document.createElement("button");

topButton.type = "button";

topButton.className = "to-top";

topButton.textContent = "↑";

topButton.setAttribute("aria-label", "Back to top");

topButton.hidden = true;


topButton.addEventListener("click", () => {

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

});


document.body.append(topButton);



/* =========================================
   SCROLL PROGRESS
========================================= */

const progressBar = document.createElement("div");

progressBar.className = "progress";

document.body.append(progressBar);



/* =========================================
   SCROLL EVENTS
========================================= */

window.addEventListener("scroll", () => {

    topButton.hidden = window.scrollY < 500;


    const max =
        document.documentElement.scrollHeight -
        window.innerHeight;


    const progress =
        max > 0 ? window.scrollY / max : 0;


    progressBar.style.transform =
        `scaleX(${progress})`;

}, { passive: true });



/* =========================================
   3D PHOTO HOVER EFFECT
========================================= */

photos.forEach(card => {

    card.addEventListener("pointermove", event => {

        if (calm || event.pointerType !== "mouse") return;


        const rect = card.getBoundingClientRect();


        const x =
            (event.clientX - rect.left) / rect.width;

        const y =
            (event.clientY - rect.top) / rect.height;


        card.style.setProperty(
            "--x",
            `${x * 100}%`
        );


        card.style.setProperty(
            "--y",
            `${y * 100}%`
        );


        card.style.transform =

            `perspective(800px)
             rotateX(${(0.5 - y) * 8}deg)
             rotateY(${(x - 0.5) * 8}deg)`;

    });


    card.addEventListener("pointerleave", () => {

        card.style.transform = "";

    });

});