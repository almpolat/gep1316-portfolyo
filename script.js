// script.js – Alimert Polat tanıtım sayfasının etkileşimleri (GEP1316 Ödev 6)

// ===== (a) KARANLIK / AYDINLIK MOD =====
// Tema düğmesini sayfadan bulup bir değişkende tutuyoruz
const temaDugmesi = document.getElementById("tema-dugmesi");

// AÇIKLAMAM: Düğmeye basınca sayfayı açık temaya geçirir, tekrar basınca koyuya döndürür; düğmenin yazısını
// ve ekran okuyucunun okuduğu aria-pressed durumunu da değiştirir.
function temayiDegistir() {
  // body'de "acik-tema" sınıfı varsa kaldırır, yoksa ekler; sonuç true ise artık açık temadayız
  const acikMi = document.body.classList.toggle("acik-tema");
  // Koşul: açık temadaysak düğme karanlığa dönmeyi, koyu temadaysak aydınlığa geçmeyi önersin
  if (acikMi) {
    temaDugmesi.textContent = "🌙 Karanlık mod";
  } else {
    temaDugmesi.textContent = "☀️ Aydınlık mod";
  }
  // Ekran okuyuculara düğmenin şu an basılı (açık tema) olup olmadığını bildiriyoruz
  temaDugmesi.setAttribute("aria-pressed", String(acikMi));
}

// Olay dinleyici: düğmeye tıklanınca temayiDegistir fonksiyonu çalışır
temaDugmesi.addEventListener("click", temayiDegistir);


// ===== (b) FORM DOĞRULAMA =====
// Formu ve sonuç mesajının yazılacağı alanı değişkenlerde tutuyoruz
const form = document.getElementById("iletisim-formu");
const formSonuc = document.getElementById("form-sonuc");
// Basit e-posta kalıbı: boşluksuz bir metin + @ + alan adı + nokta + uzantı (ör. ali@ornek.com)
const epostaKalibi = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// AÇIKLAMAM: Hatalı alanın altına uyarı mesajını düz metin olarak yazar ve alanı hatalı diye işaretler;
// mesaj boş verilirse eski uyarıyı ve işareti temizler.
function uyariGoster(alan, mesaj) {
  // Alanın hemen altındaki uyarı paragrafını id'sinden buluyoruz (ör. "ad" → "ad-hata")
  const uyariAlani = document.getElementById(alan.id + "-hata");
  // textContent kullanıyoruz: mesaj HTML olarak değil düz metin olarak yazılır
  uyariAlani.textContent = mesaj;
  // Koşul: mesaj varsa alan hatalı olarak işaretlenir, yoksa işaret kaldırılır
  if (mesaj) {
    alan.setAttribute("aria-invalid", "true");
  } else {
    alan.removeAttribute("aria-invalid");
  }
}

// AÇIKLAMAM: Formu kontrol eder (ad, e-posta, mesaj ve onay kutusu); hata varsa uyarı gösterip ilk hatalı alana gider,
// doğruysa mesajı hiçbir yere göndermeden yalnızca bu sekmeye kaydeder.
function formuDogrula(olay) {
  // Bu sayfa veriyi hiçbir yere göndermediği için sayfanın yenilenmesini durduruyoruz
  olay.preventDefault();
  // Alanları ve içlerindeki metni (baştaki/sondaki boşluklar silinmiş hâlde) alıyoruz
  const adAlani = document.getElementById("ad");
  const epostaAlani = document.getElementById("eposta");
  const mesajAlani = document.getElementById("mesaj");
  const ad = adAlani.value.trim();
  const eposta = epostaAlani.value.trim();
  const mesaj = mesajAlani.value.trim();
  const onayKutusu = document.getElementById("onay");
  // İlk hatalı alanı tutacağımız değişken; sonunda imleci oraya götüreceğiz
  let ilkHatali = null;

  // Ad boşsa ne yapılması gerektiğini söyleyen uyarı
  if (ad === "") {
    uyariGoster(adAlani, "Lütfen adınızı yazın.");
    ilkHatali = ilkHatali || adAlani;
  } else {
    uyariGoster(adAlani, "");
  }

  // E-posta boşsa ya da kalıba uymuyorsa örnek vererek uyar
  if (eposta === "") {
    uyariGoster(epostaAlani, "Lütfen e-posta adresinizi yazın.");
    ilkHatali = ilkHatali || epostaAlani;
  } else if (!epostaKalibi.test(eposta)) {
    uyariGoster(epostaAlani, "E-posta adresi eksik görünüyor. ornek@alanadi.com biçiminde yazın.");
    ilkHatali = ilkHatali || epostaAlani;
  } else {
    uyariGoster(epostaAlani, "");
  }

  // Mesaj boşsa uyar
  if (mesaj === "") {
    uyariGoster(mesajAlani, "Lütfen göndermek istediğiniz mesajı yazın.");
    ilkHatali = ilkHatali || mesajAlani;
  } else {
    uyariGoster(mesajAlani, "");
  }

  // Aydınlatma metni okunmadan kayıt yapılmasın
  if (!onayKutusu.checked) {
    uyariGoster(onayKutusu, "Devam etmek için \"Verileriniz hakkında\" metnini okuyup kutuyu işaretleyin.");
    ilkHatali = ilkHatali || onayKutusu;
  } else {
    uyariGoster(onayKutusu, "");
  }

  // Koşul: hata varsa imleci ilk hatalı alana götür; yoksa yalnızca ad ve mesajı güvenli şekilde kaydet
  if (ilkHatali) {
    formSonuc.textContent = "";
    ilkHatali.focus();
  } else {
    mesajiKaydet(ad, mesaj);
    formSonuc.textContent = "Teşekkürler! Mesajınız yalnızca bu sekmede kaydedildi; bana gönderilmedi.";
    form.reset();
  }
}

// Olay dinleyici: form gönderilmek istendiğinde (Gönder'e tıklama veya Enter) formuDogrula çalışır
form.addEventListener("submit", formuDogrula);


// ===== (c) RASTGELE OYUN MEKANİĞİ FİKRİ (kendi seçtiğim etkileşim) =====
// Game jam'lerde kullanılabilecek mekanik fikirlerinin listesi (dizi)
const fikirler = [
  "Yerçekimi her 10 saniyede tersine dönüyor.",
  "Oyuncu yalnızca zıplarken ateş edebiliyor.",
  "Her ölümde harita aynada çevrilmiş gibi yansıyor.",
  "Düşmanlar sen bakmadığında hareket ediyor.",
  "Can barı aynı zamanda süre sayacı: zaman geçtikçe azalıyor.",
  "İki karakteri tek kontrolle aynı anda yönetiyorsun.",
  "Işık kapandığında platformlar görünür oluyor.",
  "Topladığın her para seni biraz daha yavaşlatıyor.",
  "Ses çıkardıkça düşmanlar seni duyup yaklaşıyor.",
  "Bir önceki denemendeki hayaletin sana yardım ediyor."
];
// Düğmeyi, fikrin ve sayacın yazılacağı alanları değişkenlerde tutuyoruz
const fikirDugmesi = document.getElementById("fikir-dugmesi");
const fikirMetni = document.getElementById("fikir-metni");
const fikirSayac = document.getElementById("fikir-sayac");
// Son gösterilen fikrin sırası (başta hiçbiri gösterilmedi: -1) ve görülen fikir sayısı
let sonSira = -1;
let gorulenSayisi = 0;

// AÇIKLAMAM: Listeden rastgele bir oyun fikri seçip gösterir ve sayacı bir artırır;
// seçilen fikir bir öncekiyle aynıysa farklısı çıkana kadar yeniden seçer.
function fikirGoster() {
  // 0 ile liste uzunluğu arasında rastgele bir sıra numarası seçiyoruz
  let yeniSira = Math.floor(Math.random() * fikirler.length);
  // Koşul: seçilen fikir bir öncekiyle aynıysa farklı bir sıra çıkana kadar yeniden seçiyoruz
  while (yeniSira === sonSira) {
    yeniSira = Math.floor(Math.random() * fikirler.length);
  }
  // Seçilen sırayı bir sonraki tıklamada karşılaştırmak için saklıyoruz
  sonSira = yeniSira;
  // Sayacı bir artırıyoruz
  gorulenSayisi = gorulenSayisi + 1;
  // Fikri ve sayacı düz metin olarak (textContent) ekrana yazıyoruz
  fikirMetni.textContent = fikirler[yeniSira];
  fikirSayac.textContent = "Görülen fikir: " + gorulenSayisi;
}

// Olay dinleyici: düğmeye her tıklandığında fikirGoster çalışır
fikirDugmesi.addEventListener("click", fikirGoster);



// ===== (d) FORM KAYDI – GÜVENLİK İNCELEMESİNDEN SONRA DÜZELTİLMİŞ SÜRÜM =====
// Kayıtların yazılacağı liste ve silme düğmesi
const mesajListesi = document.getElementById("mesaj-listesi");
const kayitSilDugmesi = document.getElementById("kayit-sil");
// Kayıtların saklandığı anahtarın adı
const KAYIT_ANAHTARI = "mesajlar";

// AÇIKLAMAM: Bu sekmede kaydedilmiş mesajları sessionStorage'dan liste olarak getirir;
// hiç kayıt yoksa ya da kayıt bozuksa boş liste döndürür.
function mesajlariGetir() {
  try {
    return JSON.parse(sessionStorage.getItem(KAYIT_ANAHTARI)) || [];
  } catch (hata) {
    return [];
  }
}

// AÇIKLAMAM: Yalnızca ad, mesaj ve günü bu sekmeye (sessionStorage) kaydeder; e-postayı kaydetmez.
// Kaydettikten sonra listeyi yeniler.
function mesajiKaydet(ad, mesaj) {
  const mesajlar = mesajlariGetir();
  mesajlar.push({
    ad: ad.slice(0, 60),
    mesaj: mesaj.slice(0, 500),
    gun: new Date().toLocaleDateString("tr-TR")
  });
  // sessionStorage: sekme kapanınca kendiliğinden silinir
  sessionStorage.setItem(KAYIT_ANAHTARI, JSON.stringify(mesajlar));
  mesajlariListele();
}

// AÇIKLAMAM: Kayıtlı mesajları sayfadaki listeye textContent ile düz metin olarak yazar (XSS'e karşı);
// kayıt yoksa "Henüz kayıt yok." yazar.
function mesajlariListele() {
  const mesajlar = mesajlariGetir();
  // Listeyi boşaltıyoruz (eski öğeleri tek tek kaldırarak)
  mesajListesi.replaceChildren();
  // Koşul: kayıt yoksa bunu söyle, varsa her birini ayrı bir liste öğesi olarak ekle
  if (mesajlar.length === 0) {
    const bos = document.createElement("li");
    bos.textContent = "Henüz kayıt yok.";
    mesajListesi.appendChild(bos);
  }
  mesajlar.forEach(function (m) {
    const satir = document.createElement("li");
    const isim = document.createElement("strong");
    isim.textContent = m.ad;
    const govde = document.createElement("p");
    govde.textContent = m.mesaj;
    satir.append(isim, " – " + m.gun, govde);
    mesajListesi.appendChild(satir);
  });
}

// AÇIKLAMAM: Kullanıcının bu sekmedeki kayıtlarını siler, listeyi boşaltır ve silindiğini bildirir.
function kayitlariSil() {
  sessionStorage.removeItem(KAYIT_ANAHTARI);
  mesajlariListele();
  formSonuc.textContent = "Kayıtlarınız silindi.";
}

// Olay dinleyici: silme düğmesine tıklanınca kayitlariSil çalışır
kayitSilDugmesi.addEventListener("click", kayitlariSil);
// Sayfa açılınca bu sekmedeki kayıtları göster
mesajlariListele();
