<?php
// Menerima pesan dari form "Balas Ucapan" dan menyimpannya ke data/balasan.json
session_start();
date_default_timezone_set('Asia/Makassar');

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function jawab($kode, $ok, $pesan)
{
    http_response_code($kode);
    echo json_encode(['ok' => $ok, 'pesan' => $pesan], JSON_UNESCAPED_UNICODE);
    exit;
}

function panjang($teks)
{
    return function_exists('mb_strlen') ? mb_strlen($teks, 'UTF-8') : strlen($teks);
}

function potong($teks, $maks)
{
    return function_exists('mb_substr') ? mb_substr($teks, 0, $maks, 'UTF-8') : substr($teks, 0, $maks);
}

function bersihkan($teks)
{
    $teks = trim((string) $teks);
    // Buang karakter kontrol, tapi biarkan baris baru dan tab
    $hasil = preg_replace('/[^\P{C}\n\r\t]+/u', '', $teks);
    return $hasil === null ? '' : $hasil;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jawab(405, false, 'Metode tidak diizinkan.');
}

// Token keamanan (anti kiriman palsu dari situs lain)
$token = isset($_POST['csrf']) ? (string) $_POST['csrf'] : '';
if (empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $token)) {
    jawab(403, false, 'Sesi sudah berakhir. Muat ulang halaman lalu coba lagi ya.');
}

// Kolom jebakan bot: manusia tidak akan mengisinya
if (!empty($_POST['website'])) {
    jawab(200, true, 'Terima kasih, pesanmu sudah tersimpan ♡');
}

// Batasi kecepatan kirim
$sekarang = time();
if (isset($_SESSION['terakhir_kirim']) && ($sekarang - $_SESSION['terakhir_kirim']) < 15) {
    jawab(429, false, 'Pelan-pelan ya, tunggu sebentar sebelum mengirim lagi.');
}

$nama = bersihkan(isset($_POST['nama']) ? $_POST['nama'] : '');
$pesan = bersihkan(isset($_POST['pesan']) ? $_POST['pesan'] : '');

if ($pesan === '') {
    jawab(422, false, 'Pesannya masih kosong, tulis dulu ya 🙂');
}

if (panjang($pesan) > 1000) {
    jawab(422, false, 'Pesannya terlalu panjang (maksimal 1000 karakter).');
}

$nama = potong($nama, 60);
if ($nama === '') {
    $nama = 'Tanpa nama';
}

$folder = __DIR__ . '/data';
$berkas = $folder . '/balasan.json';

if (!is_dir($folder) && !@mkdir($folder, 0755, true)) {
    jawab(500, false, 'Server belum bisa menyimpan pesan. Folder "data" tidak bisa dibuat.');
}

$fh = @fopen($berkas, 'c+');
if (!$fh) {
    jawab(500, false, 'Server belum bisa menyimpan pesan. Periksa izin tulis folder "data".');
}

flock($fh, LOCK_EX);

$isi = stream_get_contents($fh);
$daftar = json_decode($isi === false || $isi === '' ? '[]' : $isi, true);
if (!is_array($daftar)) {
    $daftar = [];
}

// Cegah file membengkak oleh kiriman berlebihan
if (count($daftar) >= 500) {
    flock($fh, LOCK_UN);
    fclose($fh);
    jawab(507, false, 'Kotak pesan sudah penuh.');
}

$daftar[] = [
    'waktu' => date('c'),
    'nama' => $nama,
    'pesan' => $pesan,
];

ftruncate($fh, 0);
rewind($fh);
fwrite($fh, json_encode($daftar, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
fflush($fh);
flock($fh, LOCK_UN);
fclose($fh);

$_SESSION['terakhir_kirim'] = $sekarang;

jawab(200, true, 'Terima kasih, pesanmu sudah tersimpan ♡');
