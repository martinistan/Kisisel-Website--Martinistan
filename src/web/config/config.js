const SITE_CDN = 'https://cdn.martinistan.com/';

const users = {
    martiny: "src/web/users/martiny.js"
};

const SITE_CONFIG = {
    cdn: SITE_CDN,
    aktifKullanici: 'martiny',
    users: users,
    genel: {
        muzikConfigDosyasi: SITE_CDN + 'web/config/music.js',
        kullanicıDosyasi: SITE_CDN + 'web/config/user.js',
        faviconKlasoru: SITE_CDN + 'assets/favicon/',
        muzikKlasoru: SITE_CDN + 'assets/music/',
        videoKlasoru: SITE_CDN + 'assets/video/',
        gorselKlasoru: SITE_CDN + 'assets/img/martinistan/'
    },
    f12Ekrani: {
        aktif: true,
        videoAktif: true,
        videolar: [
            'assets/video/video1.mp4',
            'assets/video/video2.mp4',
            'assets/video/video3.mp4',
            'assets/video/video4.mp4',
            'assets/video/video5.mp4',
            'assets/video/video6.mp4',
            'assets/video/video7.mp4',
            'assets/video/video8.mp4'
        ],
        sarki: SITE_CDN + 'assets/music/salak.mp3',
        loop: true,
        videoMute: true,
        deprem: {
            araliK: 70,
            hafif: { min: 2, max: 6 },
            normal: { min: 6, max: 14 },
            sert: { min: 10, max: 18 },
            rotasyon: { min: -0.8, max: 0.8 }
        },
        rgbHizı: 10,
        rgbAraliK: 70,
        trapMesaji: 'SALAK HERİF SİTEYİ Mİ ÇALCAN SEN BENİM YARAMI YE SAGAHGFDSDFGHSAGSFDASFA',
        trapAltMesaji: '- gel insan gibi rica et veririm zaten adam ol.'
    },
    koruma: {
        boyutEsigi: 160,
        izinliHostlar: ['localhost', '127.0.0.1', '', 'martinistan.com']
    },
    muzikOynatici: {
        varsayilanSes: 0.5,
        otomatikBaslat: true,
        barSayisi: 100
    },
    sayac: {
        baslangicDegeri: 61258,
        gunlukArtis: { min: 30, max: 100 }
    }
};
