const DEVTOOLS_CONFIG = {
    aktif: true,
    warningAudio: SITE_CDN + 'assets/music/salak.mp3',
    loop: true,
    videos: [
        'assets/video/video1.mp4',
        'assets/video/video2.mp4',
        'assets/video/video3.mp4',
        'assets/video/video4.mp4',
        'assets/video/video5.mp4',
        'assets/video/video6.mp4',
        'assets/video/video7.mp4',
        'assets/video/video8.mp4'
    ],
    rgbHizi: 10,
    rgbAralik: 70,
    deprem: {
        hafif: { min: 2, max: 6 },
        normal: { min: 6, max: 14 },
        sert: { min: 10, max: 18 },
        rotasyon: { min: -0.8, max: 0.8 }
    },
    mesaj: 'SALAK HERİF SİTEYİ Mİ ÇALCAN SEN BENİM YARAMI YE SAGAHGFDSDFGHSAGSFDASFA',
    altMesaj: '- gel insan gibi rica et veririm zaten adam ol.',
    koruma: {
        boyutEsigi: 160,
        izinliHostlar: ['localhost', '127.0.0.1', '', 'martinistan.com']
    }
};
