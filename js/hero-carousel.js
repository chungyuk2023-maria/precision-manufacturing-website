
document.addEventListener("DOMContentLoaded", () => {

    const hero = document.querySelector(".hero");
    const slides = document.querySelectorAll(".hero-slide");
    const video = document.getElementById("hero-video");

    const prevButton = document.querySelector(".hero-prev");
    const nextButton = document.querySelector(".hero-next");
    const pauseButton = document.querySelector(".hero-pause");
    const dots = document.querySelectorAll(".hero-dot");

    if (!hero || !slides.length) return;

    let currentSlide = 0;
    let slideTimer;
    let playbackId = 0;

    const photoDuration = 8000;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let isPaused = reducedMotion.matches;

    function nextSlide() {
        showSlide((currentSlide + 1) % slides.length);
    }

    function prevSlide() {
        showSlide(
            (currentSlide - 1 + slides.length) % slides.length
        );
    }

    function updateControls() {

        dots.forEach((dot, index) => {

            const active = index === currentSlide;

            dot.classList.toggle("active", active);

            if (active) {
                dot.setAttribute("aria-current", "true");
            } else {
                dot.removeAttribute("aria-current");
            }

        });

        if (pauseButton) {

            pauseButton.innerHTML = isPaused
                ? "&#9654;"
                : "&#10074;&#10074;";

            pauseButton.setAttribute(
                "aria-label",
                isPaused ? "Play carousel" : "Pause carousel"
            );

        }
    }

    function startPlayback() {

        clearTimeout(slideTimer);

        const id = ++playbackId;

        if (isPaused) return;

        const activeVideo =
            slides[currentSlide].querySelector("video");

        if (activeVideo) {

            activeVideo.muted = true;

            slideTimer = setTimeout(nextSlide, 12000);

            activeVideo.play().catch(() => {

                if (id !== playbackId || isPaused) return;

                clearTimeout(slideTimer);

                slideTimer = setTimeout(
                    nextSlide, photoDuration
                );

            });

        } else {

            slideTimer = setTimeout(
                nextSlide, photoDuration
            );

        }
    }

    function showSlide(index) {

        clearTimeout(slideTimer);
        playbackId++;

        if (video) {
            video.pause();
        }

        slides.forEach(slide => {
            slide.classList.remove("active");
        });

        currentSlide = index;

        slides[currentSlide].classList.add("active");

        const activeVideo =
            slides[currentSlide].querySelector("video");

        if (activeVideo) {
            activeVideo.currentTime = 0;
        }

        updateControls();
        startPlayback();

    }

    // Previous arrow
    prevButton?.addEventListener("click", prevSlide);

    // Next arrow
    nextButton?.addEventListener("click", nextSlide);

    // Slide indicator dots
    dots.forEach(dot => {

        dot.addEventListener("click", () => {
            showSlide(Number(dot.dataset.slide));
        });

    });

    // Pause and resume
    pauseButton?.addEventListener("click", () => {

        isPaused = !isPaused;

        if (isPaused) {

            clearTimeout(slideTimer);
            playbackId++;

            if (video) {
                video.pause();
            }

        } else {

            startPlayback();

        }

        updateControls();

    });

    // Click anywhere on hero background
    hero.addEventListener("click", event => {

        if (event.target.closest(
            "a, button, input, select, textarea"
        )) {
            return;
        }

        nextSlide();

    });

    // Advance after video finishes
    video?.addEventListener("ended", () => {

        if (!isPaused &&
            slides[currentSlide].contains(video)) {

            nextSlide();

        }

    });

    // Respect reduced-motion preferences
    reducedMotion.addEventListener("change", event => {

        if (event.matches) {

            isPaused = true;
            clearTimeout(slideTimer);
            playbackId++;
            video?.pause();
            updateControls();

        }

    });

    // Initialize carousel
    showSlide(0);

});
