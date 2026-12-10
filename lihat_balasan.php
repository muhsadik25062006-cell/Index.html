<?php
// Halaman untuk membaca semua balasan yang masuk.
// Cara buka: lihat_balasan.php?kunci=KUNCI_ANDA
//
// PENTING: ganti nilai $KUNCI di bawah dengan kata sandi pribadi Anda.
$KUNCI = 'GANTI-KUNCI-INI';

date_default_timezone_set('Asia/Makassar');

if ($KUNCI === 'GANTI-KUNCI-INI') {
    http_response_code(403);
    echo 'Ganti dulu nilai KUNCI di dalam file lihat_balasan.php, lalu buka lagi.';
    exit;
}

$input = isset($_GET['kunci']) ? $_GET['kunci'] : '';
if (!is_string($input) || !hash_equals($KUNCI, $input)) {
    http_response_code(403);
    echo 'Akses ditolak.';
    exit;
}

$berkas = __DIR__ . '/data/balasan.json';
$daftar = [];

if (is_file($berkas)) {
    $data = json_decode((string) file_get_contents($berkas), true);
    if (is_array($data)) {
        $daftar = array_reverse($data); // terbaru di atas
    }
}

function h($teks)
{
    return htmlspecialchars((string) $teks, ENT_QUOTES, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title>Balasan Masuk</title>
    <style>
        body { font-family: system-ui, sans-serif; background: #fff8fc; color: #30243e; margin: 0; padding: 30px 16px; }
        .wrap { max-width: 680px; margin: auto; }
        h1 { font-size: 26px; margin-bottom: 6px; }
        .sub { color: #897b91; margin-bottom: 26px; }
        .item { background: #fff; border-radius: 16px; padding: 18px 20px; margin-bottom: 14px; box-shadow: 0 8px 25px rgba(120,70,120,.08); }
        .meta { font-size: 12px; color: #a58aab; margin-bottom: 8px; }
        .meta strong { color: #a14d87; font-size: 14px; }
        .pesan { white-space: pre-wrap; line-height: 1.7; }
        .kosong { text-align: center; color: #a58aab; padding: 40px 0; }
    </style>
</head>
<body>
    <div class="wrap">
        <h1>💌 Balasan Masuk</h1>
        <p class="sub"><?= count($daftar) ?> pesan</p>

        <?php if (!$daftar): ?>
            <p class="kosong">Belum ada balasan.</p>
        <?php endif; ?>

        <?php foreach ($daftar as $item): ?>
            <div class="item">
                <div class="meta">
                    <strong><?= h(isset($item['nama']) ? $item['nama'] : 'Tanpa nama') ?></strong>
                    &middot; <?= h(isset($item['waktu']) ? date('d M Y, H:i', strtotime($item['waktu'])) : '') ?>
                </div>
                <div class="pesan"><?= h(isset($item['pesan']) ? $item['pesan'] : '') ?></div>
            </div>
        <?php endforeach; ?>
    </div>
</body>
</html>
