// =====================================
// GOOGLE SHEETS DATABASE
// WEDDING FAIZ & VERGILIA
// =====================================

const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbwAhaeTFwwygtCMTaijiTr2_oPoPgtfDXjZk_QcCJ3SkjClsSt6lPyBhUiaTk3KcwYiVg/exec";

// Tanggal dan waktu akad: 14 Mei 2027, pukul 08.00 WIB.
const weddingDate = new Date("2027-05-14T08:00:00+07:00");

// =====================================
// PERSONALIZED GUEST NAME
// =====================================

const urlParams = new URLSearchParams(window.location.search);
const guestName = (urlParams.get("to") || "Bapak/Ibu/Saudara/i").replace(/\+/g, " ");
const guestElement = document.getElementById("guest-name");

if (guestElement) {
    guestElement.textContent = guestName;
}

// =====================================
// OPEN INVITATION & BACKGROUND MUSIC
// =====================================

const openButton = document.getElementById("open-invitation");
const openingSection = document.getElementById("opening");
const mainContent = document.getElementById("main-content");
const backgroundMusic = document.getElementById("background-music");
const musicToggle = document.getElementById("music-toggle");

function updateMusicButton() {
    if (!musicToggle || !backgroundMusic) return;

    const isPlaying = !backgroundMusic.paused;
    musicToggle.textContent = isPlaying ? "♫ Musik: ON" : "♫ Musik: OFF";
    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute(
        "aria-label",
        isPlaying ? "Jeda musik" : "Putar musik"
    );
}

if (openButton && openingSection && mainContent) {
    openButton.addEventListener("click", function () {
        openingSection.classList.add("is-opening");

        // Tampilkan konten setelah animasi cover selesai.
        window.setTimeout(function () {
            openingSection.style.display = "none";
            mainContent.hidden = false;
            initializeScrollReveals();
            window.scrollTo({ top: 0, behavior: "smooth" });
        }, 1380);

        // Audio hanya dimulai setelah tindakan pengguna.
        if (backgroundMusic) {
            backgroundMusic.play()
                .then(updateMusicButton)
                .catch(function (error) {
                    console.log("Musik belum dapat diputar:", error);
                    updateMusicButton();
                });
        }
    });
}

if (musicToggle && backgroundMusic) {
    musicToggle.addEventListener("click", function () {
        if (backgroundMusic.paused) {
            backgroundMusic.play()
                .then(updateMusicButton)
                .catch(function (error) {
                    console.log("Musik gagal diputar:", error);
                    updateMusicButton();
                });
        } else {
            backgroundMusic.pause();
            updateMusicButton();
        }
    });

    backgroundMusic.addEventListener("play", updateMusicButton);
    backgroundMusic.addEventListener("pause", updateMusicButton);
    updateMusicButton();
}

// =====================================
// COUNTDOWN
// =====================================

const countdownContainer = document.getElementById("countdown-container");

function updateCountdown() {
    if (!countdownContainer) return;

    const difference = weddingDate.getTime() - Date.now();

    if (difference <= 0) {
        countdownContainer.textContent = "Hari bahagia telah tiba!";
        return;
    }

    const units = [
        { label: "Hari", value: Math.floor(difference / 86400000) },
        { label: "Jam", value: Math.floor((difference / 3600000) % 24) },
        { label: "Menit", value: Math.floor((difference / 60000) % 60) },
        { label: "Detik", value: Math.floor((difference / 1000) % 60) }
    ];

    countdownContainer.innerHTML = units.map(function (unit) {
        return `
            <div class="countdown-box">
                <h3>${String(unit.value).padStart(2, "0")}</h3>
                <p>${unit.label}</p>
            </div>
        `;
    }).join("");
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

// =====================================
// RSVP & GUEST MESSAGE — GOOGLE SHEETS
// Satu kali pengisian untuk nama, kehadiran, dan pesan.
// =====================================

const rsvpForm = document.getElementById("rsvp-form");
const wishList = document.getElementById("wish-list");

if (rsvpForm) {
    rsvpForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("rsvp-name").value.trim();
        const attendance = document.getElementById("attendance").value;
        const message = document.getElementById("rsvp-message").value.trim();

        if (!name || !attendance || !message) {
            alert("Mohon lengkapi nama, konfirmasi kehadiran, dan pesan.");
            return;
        }

        const submitButton = rsvpForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.disabled = true;

        const formData = new URLSearchParams();
        formData.append("nama", name);
        formData.append("jenis", "RSVP");
        formData.append("kehadiran", attendance);
        formData.append("jumlahTamu", "");
        formData.append("ucapan", message);

        try {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: "POST",
                mode: "no-cors",
                body: formData
            });

            if (wishList) {
                const wishItem = document.createElement("article");
                wishItem.className = "wish-item";
                const nameElement = document.createElement("h4");
                nameElement.textContent = name;
                const messageElement = document.createElement("p");
                messageElement.textContent = message;
                wishItem.append(nameElement, messageElement);
                wishList.prepend(wishItem);
            }

            alert("Terima kasih, " + name + ". Konfirmasi dan pesan Anda telah dikirim.");
            rsvpForm.reset();
        } catch (error) {
            console.error("RSVP Error:", error);
            alert("Pengiriman gagal. Silakan coba kembali.");
        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });
}

// =====================================
// SOFT SCROLL REVEAL ANIMATIONS
// =====================================

let revealObserver;

function initializeScrollReveals() {
    const revealTargets = document.querySelectorAll(
        "main section .eyebrow, main section h2, main section .section-intro, " +
        ".couple-card, .story-card, .countdown-grid, .event-card, .location, " +
        ".dress-card, .gallery-item, #rsvp-form, .gift-card, footer > *"
    );

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
        revealTargets.forEach(function (element) { element.classList.add("is-visible"); });
        return;
    }

    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    revealTargets.forEach(function (element, index) {
        element.classList.add("reveal");
        if (index % 4 === 1) element.classList.add("reveal-delay-1");
        if (index % 4 === 2) element.classList.add("reveal-delay-2");
        if (index % 4 === 3) element.classList.add("reveal-delay-3");
        revealObserver.observe(element);
    });
}

// =====================================
// WEDDING GIFT — COPY ACCOUNT NUMBER
// =====================================

document.querySelectorAll(".copy-gift").forEach(function (button) {
    const target = document.getElementById(button.dataset.copyTarget);
    if (!target) return;

    const value = target.textContent.trim();
    if (value && !value.startsWith("[")) button.disabled = false;

    button.addEventListener("click", async function () {
        const textToCopy = target.textContent.trim();
        if (!textToCopy || textToCopy.startsWith("[")) return;
        try {
            await navigator.clipboard.writeText(textToCopy);
            const originalText = button.textContent;
            button.textContent = "COPIED";
            window.setTimeout(function () { button.textContent = originalText; }, 1600);
        } catch (error) {
            alert("Nomor rekening: " + textToCopy);
        }
    });
});

// =====================================
// GOOGLE MAPS
// =====================================

const mapsLink = document.getElementById("maps-link");

if (mapsLink && (!mapsLink.href || mapsLink.getAttribute("href") === "#")) {
    mapsLink.addEventListener("click", function (event) {
        event.preventDefault();
        alert("Link Google Maps belum diatur.");
    });
}

console.log("The Library of Our Love — Faiz & Vergilia berhasil dimuat.");
