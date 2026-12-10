// Tandai bahwa JavaScript aktif (dipakai CSS untuk animasi muncul saat scroll)
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {

    const $ = function (id) { return document.getElementById(id); };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const opening = $("opening");
    const mainContent = $("mainContent");

    const surpriseBtn = $("surpriseBtn");
    const backBtn = $("backBtn");

    const music = $("birthdayMusic");
    const musicBtn = $("musicBtn");

    const letterBtn = $("letterBtn");
    const letterModal = $("letterModal");
    const closeModal = $("closeModal");
    const finishLetter = $("finishLetter");

    const flame = $("flame");
    const candleBtn = $("candleBtn");
    const micBtn = $("micBtn");
    const candleMessage = $("candleMessage");

    const MIC_LABEL = "Tiup Pakai Mikrofon 🎤";
    const CANDLE_LABEL = "Tiup Lilin ✨";

    let candleBlown = false;


    /* =========================================================
       MUSIK
       Satu sumber kebenaran: tampilan tombol mengikuti
       event play/pause milik elemen audio itu sendiri.
    ========================================================= */

    function setMusicUI(playing) {
        musicBtn.textContent = playing ? "⏸" : "🎵";
        musicBtn.classList.toggle("playing", playing);
        musicBtn.setAttribute("aria-label", playing ? "Jeda musik" : "Putar musik");
        musicBtn.title = playing ? "Jeda musik" : "Putar musik";
    }

    music.addEventListener("play", function () { setMusicUI(true); });
    music.addEventListener("pause", function () { setMusicUI(false); });

    function playMusic() {
        const result = music.play();
        if (result && typeof result.catch === "function") {
            result.catch(function (error) {
                console.log("Musik gagal diputar:", error);
            });
        }
    }

    musicBtn.addEventListener("click", function () {
        if (music.paused) {
            playMusic();
        } else {
            music.pause();
        }
    });


    /* =========================================================
       ANIMASI MUNCUL SAAT SCROLL
    ========================================================= */

    const revealEls = document.querySelectorAll(".reveal");
    let revealObserver = null;

    function initReveal() {

        if (revealObserver) {
            revealObserver.disconnect();
        }

        revealEls.forEach(function (el) {
            el.classList.remove("in-view");
        });

        if (reduceMotion || !("IntersectionObserver" in window)) {
            revealEls.forEach(function (el) {
                el.classList.add("in-view");
            });
            return;
        }

        revealObserver = new IntersectionObserver(function (entries) {

            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in-view");
                    revealObserver.unobserve(entry.target);
                }
            });

        }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

        revealEls.forEach(function (el) {
            revealObserver.observe(el);
        });
    }


    /* =========================================================
       BUKA KEJUTAN / KEMBALI KE AWAL
    ========================================================= */

    surpriseBtn.addEventListener("click", function () {

        opening.classList.add("hidden");
        mainContent.classList.remove("hidden");

        window.scrollTo({ top: 0, behavior: "smooth" });

        initReveal();
        createConfetti(120);
        playMusic();

    });

    backBtn.addEventListener("click", function () {

        closeLetter();
        closeLightbox();
        stopListening();
        resetQuiz();
        resetCandle();

        music.pause();
        music.currentTime = 0;

        mainContent.classList.add("hidden");
        opening.classList.remove("hidden");

        window.scrollTo({ top: 0, behavior: "smooth" });

    });


    /* =========================================================
       SURAT RAHASIA + EFEK MENGETIK
    ========================================================= */

    const letterContent = $("letterContent");
    const skipHint = $("skipHint");
    const letterCard = letterModal.querySelector(".modal-card");

    const letterChars = Array.from(
        (letterContent.dataset.text || "").replace(/\r\n?/g, "\n")
    );

    // "typed" = teks yang sudah diketik, "rest" = sisa teks yang
    // disembunyikan agar tinggi surat tetap dan tidak melompat-lompat.
    const typedSpan = document.createElement("span");
    typedSpan.className = "typed";

    const restSpan = document.createElement("span");
    restSpan.className = "rest";

    letterContent.appendChild(typedSpan);
    letterContent.appendChild(restSpan);

    let typeTimer = null;
    let typing = false;

    function renderLetter(count) {
        typedSpan.textContent = letterChars.slice(0, count).join("");
        restSpan.textContent = letterChars.slice(count).join("");
    }

    function keepTypedVisible() {
        const cardRect = letterCard.getBoundingClientRect();
        const typedRect = typedSpan.getBoundingClientRect();
        const margin = 90;

        if (typedRect.bottom > cardRect.bottom - margin) {
            letterCard.scrollTop += typedRect.bottom - cardRect.bottom + margin;
        }
    }

    function finishTyping() {
        clearTimeout(typeTimer);
        typing = false;
        letterContent.classList.remove("typing");
        skipHint.classList.add("is-hidden");
        renderLetter(letterChars.length);
    }

    function startTyping() {

        clearTimeout(typeTimer);

        if (reduceMotion) {
            finishTyping();
            return;
        }

        let count = 0;

        typing = true;
        letterContent.classList.add("typing");
        skipHint.classList.remove("is-hidden");
        renderLetter(0);

        (function step() {

            count++;
            renderLetter(count);
            keepTypedVisible();

            if (count >= letterChars.length) {
                finishTyping();
                return;
            }

            const ch = letterChars[count - 1];
            let delay = 24;

            if (ch === "\n") {
                delay = 220;
            } else if (ch === "." || ch === "!" || ch === "?") {
                delay = 260;
            } else if (ch === ",") {
                delay = 120;
            }

            typeTimer = setTimeout(step, delay);

        })();
    }

    function resetLetter() {
        clearTimeout(typeTimer);
        typing = false;
        letterContent.classList.remove("typing");
        skipHint.classList.add("is-hidden");
        renderLetter(0);
        letterCard.scrollTop = 0;
    }

    function openLetter() {
        letterModal.classList.add("active");
        createConfetti(35);
        resetLetter();
        // Beri jeda singkat supaya animasi modal selesai dulu
        typeTimer = setTimeout(startTyping, 400);
    }

    function closeLetter() {
        letterModal.classList.remove("active");
        resetLetter();
    }

    letterBtn.addEventListener("click", openLetter);
    closeModal.addEventListener("click", closeLetter);
    finishLetter.addEventListener("click", closeLetter);

    letterContent.addEventListener("click", function () {
        if (typing) {
            finishTyping();
        }
    });

    letterModal.addEventListener("click", function (event) {
        if (event.target === letterModal) {
            closeLetter();
        }
    });

    resetLetter();


    /* =========================================================
       TIUP LILIN (tombol + mikrofon)
    ========================================================= */

    // Pengaturan deteksi tiupan. Ubah angkanya jika terlalu sensitif / kurang sensitif.
    const BLOW = {
        calibrateMs: 700,   // lama "mendengarkan" suasana sekitar dulu
        holdMs: 350,        // berapa lama tiupan harus bertahan
        minLevel: 0.06,     // batas minimum volume (0 - 1)
        factor: 3,          // tiupan harus sekian kali lebih keras dari suasana sekitar
        timeoutMs: 15000    // berhenti mendengarkan setelah sekian milidetik
    };

    let mic = null;
    let micRequest = 0;
    let savedVolume = 1;

    function setCandleMessage(text) {
        candleMessage.textContent = text;
    }

    function blowOut() {
        flame.classList.add("off");
        setCandleMessage("Semoga semua harapan baikmu menjadi kenyataan! ✨");
        candleBtn.textContent = "Lilin Sudah Ditiup ♡";
        candleBlown = true;
        createConfetti(50);
    }

    function relight(message) {
        flame.classList.remove("off");
        setCandleMessage(message || "");
        candleBtn.textContent = CANDLE_LABEL;
        candleBlown = false;
    }

    function resetCandle() {
        relight("");
    }

    candleBtn.addEventListener("click", function () {

        stopListening();

        if (!candleBlown) {
            blowOut();
        } else {
            relight("Lilin dinyalakan kembali! 🎂");
        }

    });

    function stopListening() {

        micRequest++;

        if (!mic) {
            return;
        }

        cancelAnimationFrame(mic.raf);

        mic.stream.getTracks().forEach(function (track) {
            track.stop();
        });

        mic.ctx.close().catch(function () {});

        mic = null;

        music.volume = savedVolume;

        flame.style.scale = "";
        flame.style.translate = "";

        micBtn.textContent = MIC_LABEL;
        micBtn.disabled = false;
    }

    async function startListening() {

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setCandleMessage("Browser ini belum mendukung mikrofon. Pakai tombol Tiup Lilin ya ✨");
            return;
        }

        if (!window.isSecureContext) {
            setCandleMessage("Mikrofon hanya bisa dipakai lewat HTTPS atau localhost. Pakai tombol Tiup Lilin ya ✨");
            return;
        }

        const AudioCtx = window.AudioContext || window.webkitAudioContext;

        if (!AudioCtx) {
            setCandleMessage("Browser ini belum mendukung mikrofon. Pakai tombol Tiup Lilin ya ✨");
            return;
        }

        const myRequest = ++micRequest;

        micBtn.disabled = true;
        setCandleMessage("Mohon izinkan akses mikrofon... 🎤");

        let stream;

        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: false,  // supaya suara tiupan tidak ikut dibuang
                    autoGainControl: false
                }
            });
        } catch (error) {
            micBtn.disabled = false;

            if (myRequest === micRequest) {
                setCandleMessage(
                    error && error.name === "NotAllowedError"
                        ? "Izin mikrofon ditolak. Tidak apa-apa, pakai tombol Tiup Lilin ya ✨"
                        : "Mikrofon tidak ditemukan. Pakai tombol Tiup Lilin ya ✨"
                );
            }
            return;
        }

        // Pengguna sudah menekan tombol lain / kembali ke awal saat menunggu izin
        if (myRequest !== micRequest) {
            stream.getTracks().forEach(function (track) { track.stop(); });
            micBtn.disabled = false;
            return;
        }

        const ctx = new AudioCtx();

        if (ctx.state === "suspended") {
            try { await ctx.resume(); } catch (e) { /* diabaikan */ }
        }

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.2;

        ctx.createMediaStreamSource(stream).connect(analyser);

        const buffer = new Float32Array(analyser.fftSize);

        mic = { stream: stream, ctx: ctx, raf: 0 };

        // Kecilkan musik sementara supaya tidak dianggap tiupan
        savedVolume = music.volume;
        music.volume = Math.min(savedVolume, 0.15);

        micBtn.disabled = false;
        micBtn.textContent = "Batal ✕";
        setCandleMessage("Diam sebentar... 🤫");

        const startTime = performance.now();
        let lastTime = startTime;
        let baseSum = 0;
        let baseCount = 0;
        let threshold = null;
        let loudMs = 0;

        function tick(now) {

            if (!mic) {
                return;
            }

            analyser.getFloatTimeDomainData(buffer);

            let sum = 0;
            for (let i = 0; i < buffer.length; i++) {
                sum += buffer[i] * buffer[i];
            }
            const level = Math.sqrt(sum / buffer.length);

            const dt = now - lastTime;
            lastTime = now;

            if (threshold === null) {

                // Tahap 1: ukur suara sekitar
                baseSum += level;
                baseCount++;

                if (now - startTime >= BLOW.calibrateMs) {
                    const baseline = baseSum / baseCount;
                    threshold = Math.max(BLOW.minLevel, baseline * BLOW.factor);
                    setCandleMessage("Sekarang tiup lilinnya! 💨");
                }

            } else {

                // Tahap 2: tunggu tiupan yang cukup keras dan cukup lama
                if (level > threshold) {
                    loudMs += dt;
                } else {
                    loudMs = Math.max(0, loudMs - dt * 2);
                }

                const progress = Math.min(1, loudMs / BLOW.holdMs);

                // Api mengecil dan miring mengikuti kekuatan tiupan
                flame.style.scale = String(1 - progress * 0.6);
                flame.style.translate = (progress * 3) + "px 0";

                if (loudMs >= BLOW.holdMs) {
                    stopListening();
                    blowOut();
                    return;
                }

                if (now - startTime > BLOW.timeoutMs) {
                    stopListening();
                    setCandleMessage("Belum kedengaran... coba tiup lebih dekat ke mikrofon, atau pakai tombol Tiup Lilin ✨");
                    return;
                }
            }

            mic.raf = requestAnimationFrame(tick);
        }

        mic.raf = requestAnimationFrame(tick);
    }

    micBtn.addEventListener("click", function () {

        if (mic) {
            stopListening();
            setCandleMessage("Dibatalkan. Coba lagi kapan saja ya ♡");
            return;
        }

        if (candleBlown) {
            relight("");
        }

        startListening();

    });


    /* =========================================================
       LIGHTBOX GALERI
    ========================================================= */

    const lightbox = $("lightbox");
    const lbImg = $("lbImg");
    const lbCaption = $("lbCaption");
    const lbCounter = $("lbCounter");
    const lbPrev = $("lbPrev");
    const lbNext = $("lbNext");
    const lbClose = $("lbClose");

    const galleryImgs = Array.from(document.querySelectorAll(".gallery-item img"));

    let lbList = [];
    let lbIndex = 0;
    let lbLastFocus = null;

    function lbShow(index) {

        lbIndex = (index + lbList.length) % lbList.length;

        const img = lbList[lbIndex];

        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCaption.textContent = img.alt;
        lbCounter.textContent = (lbIndex + 1) + " / " + lbList.length;

        lbImg.classList.remove("swap");
        void lbImg.offsetWidth;
        lbImg.classList.add("swap");
    }

    function openLightbox(img) {

        // Hanya foto yang berhasil dimuat
        lbList = galleryImgs.filter(function (item) {
            return item.style.display !== "none";
        });

        const start = lbList.indexOf(img);

        if (start === -1) {
            return;
        }

        const single = lbList.length < 2;
        lbPrev.classList.toggle("hidden", single);
        lbNext.classList.toggle("hidden", single);
        lbCounter.classList.toggle("hidden", single);

        lbLastFocus = document.activeElement;

        lbShow(start);

        lightbox.classList.add("active");
        document.body.style.overflow = "hidden";
        lbClose.focus();
    }

    function closeLightbox() {

        if (!lightbox.classList.contains("active")) {
            return;
        }

        lightbox.classList.remove("active");
        document.body.style.overflow = "";
        lbImg.removeAttribute("src");

        if (lbLastFocus && typeof lbLastFocus.focus === "function") {
            lbLastFocus.focus();
        }
    }

    galleryImgs.forEach(function (img) {

        img.tabIndex = 0;
        img.setAttribute("role", "button");

        img.addEventListener("click", function () {
            openLightbox(img);
        });

        img.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openLightbox(img);
            }
        });

    });

    lbPrev.addEventListener("click", function () { lbShow(lbIndex - 1); });
    lbNext.addEventListener("click", function () { lbShow(lbIndex + 1); });
    lbClose.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    // Geser jari kiri / kanan di layar sentuh
    let touchStartX = null;

    lightbox.addEventListener("touchstart", function (event) {
        touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener("touchend", function (event) {

        if (touchStartX === null || lbList.length < 2) {
            return;
        }

        const diff = event.changedTouches[0].clientX - touchStartX;
        touchStartX = null;

        if (Math.abs(diff) > 50) {
            lbShow(diff < 0 ? lbIndex + 1 : lbIndex - 1);
        }

    }, { passive: true });

    document.addEventListener("keydown", function (event) {

        if (lightbox.classList.contains("active")) {

            if (event.key === "Escape") {
                closeLightbox();
            } else if (event.key === "ArrowLeft" && lbList.length > 1) {
                lbShow(lbIndex - 1);
            } else if (event.key === "ArrowRight" && lbList.length > 1) {
                lbShow(lbIndex + 1);
            }
            return;
        }

        if (event.key === "Escape" && letterModal.classList.contains("active")) {
            closeLetter();
        }

    });


    /* =========================================================
       KUIS TEBAK HADIAH
    ========================================================= */

    const quizBox = $("quizOptions");
    const quizFeedback = $("quizFeedback");
    const quizButtons = Array.from(quizBox.querySelectorAll(".quiz-option"));

    quizButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const answer = Number(quizBox.dataset.jawaban);
            const chosen = Number(button.dataset.index);

            if (chosen === answer) {

                button.classList.add("correct");

                quizButtons.forEach(function (item) {
                    item.disabled = true;
                });

                quizFeedback.textContent = quizBox.dataset.benar;
                quizFeedback.className = "quiz-feedback ok";

                createRoses(34);

            } else {

                button.classList.add("wrong");
                button.disabled = true;

                quizFeedback.textContent = quizBox.dataset.salah;
                quizFeedback.className = "quiz-feedback no";

            }

        });

    });

    function resetQuiz() {

        quizButtons.forEach(function (button) {
            button.disabled = false;
            button.classList.remove("correct", "wrong");
        });

        quizFeedback.textContent = "";
        quizFeedback.className = "quiz-feedback";
    }


    /* =========================================================
       FORM BALAS UCAPAN (disimpan lewat balasan.php)
    ========================================================= */

    const replyForm = $("replyForm");
    const replyPesan = $("replyPesan");
    const replyCount = $("replyCount");
    const replyStatus = $("replyStatus");
    const replySubmit = $("replySubmit");

    function updateReplyCount() {
        replyCount.textContent = replyPesan.value.length + " / " + replyPesan.maxLength;
    }

    replyPesan.addEventListener("input", updateReplyCount);

    function setReplyStatus(text, type) {
        replyStatus.textContent = text;
        replyStatus.className = "reply-status" + (type ? " " + type : "");
    }

    replyForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (replyPesan.value.trim() === "") {
            setReplyStatus("Tulis pesannya dulu ya 🙂", "err");
            replyPesan.focus();
            return;
        }

        replySubmit.disabled = true;
        setReplyStatus("Mengirim...", "");

        try {

            const response = await fetch(replyForm.action, {
                method: "POST",
                body: new FormData(replyForm),
                headers: { "Accept": "application/json" }
            });

            let data = null;

            try {
                data = await response.json();
            } catch (e) { /* respons bukan JSON */ }

            if (response.ok && data && data.ok) {

                setReplyStatus(data.pesan || "Terima kasih, pesanmu sudah tersimpan ♡", "ok");
                replyPesan.value = "";
                updateReplyCount();
                createConfetti(40);

            } else {

                setReplyStatus(
                    (data && data.pesan) || "Maaf, pesan belum bisa dikirim. Coba lagi ya.",
                    "err"
                );

            }

        } catch (error) {

            setReplyStatus("Koneksi bermasalah, pesan belum terkirim. Coba lagi ya.", "err");

        } finally {

            replySubmit.disabled = false;

        }

    });

    updateReplyCount();


    /* =========================================================
       HUJAN MAWAR + MAWAR BESAR (saat kuis dijawab benar)
    ========================================================= */

    function createRoses(amount) {

        const bloom = document.createElement("div");
        bloom.className = "rose-bloom";
        bloom.textContent = "🌹";
        document.body.appendChild(bloom);

        setTimeout(function () { bloom.remove(); }, 2600);

        for (let i = 0; i < amount; i++) {

            const rose = document.createElement("div");

            rose.className = "rose-fall";
            rose.textContent = "🌹";
            rose.style.left = Math.random() * 100 + "vw";
            rose.style.fontSize = (20 + Math.random() * 22) + "px";
            rose.style.animationDuration = (3 + Math.random() * 3) + "s";
            rose.style.animationDelay = (Math.random() * 1.6) + "s";

            document.body.appendChild(rose);

            setTimeout(function () { rose.remove(); }, 8000);

        }

    }


    /* =========================================================
       CONFETTI
    ========================================================= */

    function createConfetti(amount) {

        const colors = [
            "#ff8fb1",
            "#b79af5",
            "#8ecbff",
            "#ffe28a",
            "#ffffff"
        ];

        for (let i = 0; i < amount; i++) {

            const piece = document.createElement("div");

            piece.className = "confetti";

            piece.style.left = Math.random() * 100 + "vw";

            piece.style.backgroundColor =
                colors[Math.floor(Math.random() * colors.length)];

            piece.style.animationDuration =
                (2 + Math.random() * 3) + "s";

            piece.style.animationDelay =
                Math.random() * 1.5 + "s";

            piece.style.borderRadius =
                Math.random() > 0.5 ? "50%" : "2px";

            document.body.appendChild(piece);

            setTimeout(function () {
                piece.remove();
            }, 6000);

        }

    }


    /* =========================================================
       BINTANG BERKELIP
    ========================================================= */

    const starsContainer = $("stars");

    for (let i = 0; i < 35; i++) {

        const star = document.createElement("span");

        star.className = "star";
        star.textContent = "✦";

        star.style.left = Math.random() * 100 + "%";
        star.style.top = Math.random() * 100 + "%";

        star.style.fontSize =
            (8 + Math.random() * 15) + "px";

        star.style.animationDelay =
            Math.random() * 3 + "s";

        starsContainer.appendChild(star);

    }


    /* =========================================================
       KELOPAK BUNGA JATUH
    ========================================================= */

    const petalsBox = $("petals");

    if (petalsBox && !reduceMotion) {

        for (let i = 0; i < 16; i++) {

            const petal = document.createElement("span");

            petal.className = "petal";
            petal.style.left = Math.random() * 100 + "%";
            petal.style.animationDuration = (9 + Math.random() * 9) + "s";
            petal.style.animationDelay = (-Math.random() * 16) + "s";
            petal.style.scale = String(0.6 + Math.random() * 0.9);

            petalsBox.appendChild(petal);

        }

    }

});
