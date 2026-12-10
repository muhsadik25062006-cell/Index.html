<?php
session_start();
date_default_timezone_set('Asia/Makassar');

// Token keamanan untuk form balasan
if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(16));
}
$csrf = $_SESSION['csrf'];

$nama_awal = "Aswida Rahmah Aulia";
$nama = "Sayangg";

$ucapan = "Selamatt ulangg tahunn sayangg! Semoga setiap langkahtaa selalu
dipenuhi kebahagiaan, setiap harapan menemukan jalannya,
dan setiap hari membawa alasan untuk tetap tersenyum.";

$foto = [
    [
        'file' => 'fotok1.jpeg',
        'caption' => 'Kenangan pertama ♡'
    ],
    [
        'file' => 'foto2.jpeg',
        'caption' => 'Momen yang indah'
    ],
    [
        'file' => 'fot3.jpeg',
        'caption' => 'Senyum kebahagiaan'
    ],
    [
        'file' => 'foto4.jpeg',
        'caption' => 'Senyum kebahagiaan'
    ],
    [
        'file' => 'foto5.jpeg',
        'caption' => 'Senyum kebahagiaan'
    ],
    [
        'file' => 'foto6.jpeg',
        'caption' => 'Senyum kebahagiaan'
    ],
];

$surat = "Untuk seseorang yang istimewa...

Selamat bertambah usia!

Terima kasih sudah menjadi bagian dari cerita
yang indah. Semoga di usia yang baru ini,
kamu selalu diberikan kesehatan, kebahagiaan,
kemudahan dalam segala urusan, dan kekuatan
untuk meraih semua impianmu.

Jangan pernah berhenti menjadi pribadi yang
baik dan teruslah tersenyum.

Semoga hal-hal baik selalu menghampirimu.

Dengan penuh doa dan harapan terbaik. ❤️";

// KUIS "TEBAK HADIAHNYA"
// Ini hanya contoh. Ganti pertanyaan, pilihan, dan jawaban sesuai hadiah aslinya.
// 'jawaban' = nomor pilihan yang benar, dihitung mulai dari 0
// (0 = pilihan pertama, 1 = kedua, dst).
$kuis = [
    'pertanyaan' => 'Ada satu hadiah kecil yang sudah disiapkan untukmu. Coba tebak, apa ya isinya?',
    'pilihan' => [
        'Sebuah buku 📚',
        'Makan malam bareng 🍽️',
        'Sepasang sepatu 👟',
        'Seikat bunga 💐'
    ],
    'jawaban' => 3,
    'benar' => 'Tebakanmu benar! 🌹 Seikat bunga mawar akan segera sampai padamu ♡',
    'salah' => 'Hmm, bukan itu 😆 coba tebak lagi ya!'
];
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Happy Birthday | <?= htmlspecialchars($nama) ?></title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=DM+Sans:wght@400;500;600;700&family=Great+Vibes&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">

    <link rel="stylesheet" href="style.css">
</head>
<body>

    <div class="background-effects" id="stars"></div>

    <div class="petals" id="petals" aria-hidden="true"></div>

    <div class="balloons">
        <span>🎈</span>
        <span>🎈</span>
        <span>🎈</span>
        <span>🎈</span>
    </div>

    <!-- HALAMAN PEMBUKA -->
    <section class="opening" id="opening">

        <div class="opening-content">

            <div class="top-label">
                ✨ A SPECIAL DAY FOR SOMEONE SPECIAL ✨
            </div>

            <div class="birthday-icon">🎂</div>

            <h1 class="main-title">
                Happy <span>Birthday!</span>
            </h1>

            <p class="opening-text">
                Today is all about you...
            </p>

            <h2 class="person-name">
                <?= htmlspecialchars($nama_awal) ?>
            </h2>

            <p class="opening-description">
                Ada sebuah kejutan kecil yang sudah disiapkan
                khusus untuk hari istimewamu.
            </p>

            <button class="primary-btn" id="surpriseBtn">
                Buka Kejutan <span>♡</span>
            </button>

            <p class="bottom-note">
                Made with love, just for you.
            </p>

        </div>

    </section>


    <!-- HALAMAN UTAMA -->
    <main class="main-content hidden" id="mainContent">

        <section class="hero-section">

            <div class="hero-content">

                <div class="hero-photo">
                    <img src="<?= htmlspecialchars($foto[2]['file']) ?>" alt="" onerror="this.parentNode.style.display='none'">
                </div>

                <span class="section-label">
                    ✨ YOUR SPECIAL DAY ✨
                </span>

                <h1>
                    Happy Birthday,
                    <span><?= htmlspecialchars($nama) ?>!</span>
                </h1>

                <p>
                    <?= nl2br(htmlspecialchars($ucapan)) ?>
                </p>

                <div class="hero-decoration">♡</div>

            </div>

        </section>


        <!-- KUE ULANG TAHUN -->
        <section class="cake-section reveal">

            <span class="section-label">A LITTLE CELEBRATION</span>

            <h2>Make a Wish! 🎂</h2>

            <p>
                Tiup lilinnya dan buat satu harapan terbaikmu.
            </p>

            <div class="cake-container">

                <div class="candle" id="candle">
                    <div class="flame" id="flame"></div>
                </div>

                <div class="cake-top"></div>
                <div class="cake-middle"></div>
                <div class="cake-bottom"></div>

            </div>

            <div class="candle-actions">
                <button class="secondary-btn" id="candleBtn">
                    Tiup Lilin ✨
                </button>

                <button class="ghost-btn" id="micBtn" type="button">
                    Tiup Pakai Mikrofon 🎤
                </button>
            </div>

            <p class="candle-message" id="candleMessage" aria-live="polite"></p>

        </section>


        <!-- UCAPAN -->
        <section class="message-section">

            <div class="message-card reveal">

                <div class="message-icon">💌</div>

                <span class="section-label">
                    A MESSAGE FOR YOU
                </span>

                <h2>Untuk Kamu yang Istimewa</h2>

                <p>
                    Di hari yang spesial ini, semoga kamu selalu
                    dikelilingi hal-hal baik. Semoga semua impian
                    yang sedang kamu perjuangkan perlahan menjadi
                    kenyataan.
                </p>

                <p>
                    Tetaplah menjadi dirimu sendiri, terus tumbuh,
                    terus belajar, dan jangan pernah kehilangan
                    senyum terbaikmu.
                </p>

                <button class="primary-btn" id="letterBtn">
                    Buka Surat Rahasia 💌
                </button>

            </div>

        </section>


        <!-- GALERI FOTO -->
        <section class="gallery-section">

            <div class="section-head reveal">

                <span class="section-label">LITTLE MOMENTS</span>

                <h2>Memories Gallery</h2>

                <p>
                    Beberapa foto untuk menyimpan cerita dan kenangan.
                    Ketuk foto untuk melihatnya lebih besar.
                </p>

            </div>

            <div class="gallery-grid">

                <?php foreach ($foto as $i => $item): ?>

                    <div class="gallery-item reveal" style="--d: <?= $i * 0.15 ?>s">

                        <img
                            src="<?= htmlspecialchars($item['file']) ?>"
                            alt="<?= htmlspecialchars($item['caption']) ?>"
                            loading="lazy"
                            onerror="this.style.display='none';
                            this.nextElementSibling.style.display='flex';"
                        >

                        <div class="photo-placeholder">
                            📷
                            <span>Tambahkan foto</span>
                        </div>

                        <p><?= htmlspecialchars($item['caption']) ?></p>

                    </div>

                <?php endforeach; ?>

            </div>

        </section>


        <!-- KUIS TEBAK HADIAH -->
        <section class="quiz-section">

            <div class="quiz-card reveal">

                <span class="section-label">A LITTLE GAME</span>

                <h2>Tebak Hadiahnya! 🎁</h2>

                <p><?= htmlspecialchars($kuis['pertanyaan']) ?></p>

                <div
                    class="quiz-options"
                    id="quizOptions"
                    data-jawaban="<?= (int) $kuis['jawaban'] ?>"
                    data-benar="<?= htmlspecialchars($kuis['benar']) ?>"
                    data-salah="<?= htmlspecialchars($kuis['salah']) ?>"
                >
                    <?php foreach ($kuis['pilihan'] as $i => $pilihan): ?>
                        <button class="quiz-option" type="button" data-index="<?= $i ?>">
                            <?= htmlspecialchars($pilihan) ?>
                        </button>
                    <?php endforeach; ?>
                </div>

                <p class="quiz-feedback" id="quizFeedback" aria-live="polite"></p>

            </div>

        </section>


        <!-- BALAS UCAPAN -->
        <section class="reply-section">

            <div class="reply-card reveal">

                <span class="section-label">YOUR REPLY</span>

                <h2>Balas Ucapan 💌</h2>

                <p>
                    Mau menulis sesuatu? Pesan atau balasanmu
                    akan tersimpan dan bisa dibaca nanti.
                </p>

                <form class="reply-form" id="replyForm" action="balasan.php" method="post" novalidate>

                    <input type="hidden" name="csrf" value="<?= htmlspecialchars($csrf) ?>">

                    <!-- Kolom jebakan untuk bot, jangan diisi -->
                    <div class="hp-field" aria-hidden="true">
                        <label>Website
                            <input type="text" name="website" tabindex="-1" autocomplete="off">
                        </label>
                    </div>

                    <label for="replyNama">Namamu (boleh dikosongkan)</label>
                    <input type="text" id="replyNama" name="nama" maxlength="60" placeholder="Siapa namamu?">

                    <label for="replyPesan">Pesanmu</label>
                    <textarea id="replyPesan" name="pesan" rows="5" maxlength="1000" placeholder="Tulis ucapan atau balasanmu di sini..." required></textarea>

                    <div class="reply-meta"><span id="replyCount">0 / 1000</span></div>

                    <div class="reply-actions">
                        <button class="secondary-btn" id="replySubmit" type="submit">
                            Kirim Pesan ♡
                        </button>
                    </div>

                    <p class="reply-status" id="replyStatus" role="status" aria-live="polite"></p>

                </form>

            </div>

        </section>


        <!-- PENUTUP -->
        <section class="closing-section">

            <div class="closing-content reveal">

                <div class="closing-icon">🌷</div>

                <h2>Once Again, Happy Birthday!</h2>

                <p>
                    Semoga hari ini menjadi awal dari banyak
                    kebahagiaan yang akan datang.
                </p>

                <p class="closing-wish">
                    Sehat selalu, bahagia selalu, dan semoga
                    segala doa baikmu dikabulkan. ❤️
                </p>

                <div class="signature">
                    With love, always ♡
                </div>

                <button class="secondary-btn" id="backBtn">
                    Kembali ke Awal ↺
                </button>

            </div>

        </section>

        <footer>
            Made specially for <?= htmlspecialchars($nama) ?> ♡
        </footer>

    </main>


    <!-- MODAL SURAT RAHASIA -->
    <div class="modal" id="letterModal">

        <div class="modal-card">

            <button class="close-btn" id="closeModal" aria-label="Tutup surat">
                &times;
            </button>

            <div class="modal-icon">💌</div>

            <h2>A Little Letter For You</h2>

            <!-- Teks surat diketik oleh script.js. Tanpa JavaScript, isi di bawah ini yang tampil. -->
            <p class="letter-content" id="letterContent" data-text="<?= htmlspecialchars($surat) ?>"></p>
            <noscript>
                <p class="letter-content"><?= nl2br(htmlspecialchars($surat)) ?></p>
            </noscript>

            <small class="skip-hint is-hidden" id="skipHint">Ketuk surat untuk melewati efek mengetik</small>

            <button class="primary-btn" id="finishLetter">
                Terima Kasih ♡
            </button>

        </div>

    </div>


    <!-- LIGHTBOX GALERI -->
    <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Galeri foto">

        <button class="lb-close" id="lbClose" aria-label="Tutup foto">&times;</button>

        <button class="lb-nav lb-prev" id="lbPrev" aria-label="Foto sebelumnya">&#8249;</button>

        <figure class="lb-figure">
            <img id="lbImg" src="" alt="">
            <figcaption id="lbCaption"></figcaption>
        </figure>

        <button class="lb-nav lb-next" id="lbNext" aria-label="Foto berikutnya">&#8250;</button>

        <div class="lb-counter" id="lbCounter"></div>

    </div>


    <!-- MUSIK -->
    <audio id="birthdayMusic" loop>
        <source src="ilove.mp3" type="audio/mpeg">
    </audio>

    <button class="music-btn" id="musicBtn" aria-label="Putar musik" title="Putar musik">
        🎵
    </button>

    <script src="script.js"></script>

</body>
</html>
