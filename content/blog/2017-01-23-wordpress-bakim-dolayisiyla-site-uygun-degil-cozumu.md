---
title: "Wordpress Bakım Dolayısıyla Site Uygun Değil Çözümü"
date: 2017-01-23
lang: tr
section: notes
description: "Wordpress'de kimi zamanlar bakım sebebi ile kendi sisteminin güncellenmesi gerekiyor, dosyalarınızın yedeğini alıyor, tema - plugin kayıtlarınızı indiriyor ve database'inizi arşivliyorsunuz, sonra…"
categories: [blog/bilisim, blog/bilisim/genel]
tags: ["bakım", "çözüm", "hata", "problem", "wordpress"]
---

Wordpress'de kimi zamanlar bakım sebebi ile kendi sisteminin güncellenmesi gerekiyor, dosyalarınızın yedeğini alıyor, tema - plugin kayıtlarınızı indiriyor ve database'inizi arşivliyorsunuz, sonra güncelle düğmesine basıyorsunuz, biraz vakit geçiyor, sayfa boşa dönmeye başlıyor, not responding hatası ile karşılaşıyorsnuz, yenile'ye basınca (f5) ise karşınıza şöyle bir yazı çıkıveriyor:

> Zamanlanmış bakım dolayısıyla site uygun değil. Bir kaç dakika içinde tekrar kontrol edin.

Eğer wordpress'i ingilizce kullanmayı tercih ediyorsanız, aynı hata mesajı şu şekilde okunmakta:

> Briefly unavailable for scheduled maintenance

Çözüm olarak yapmanız gereken şey çok basit. FTP ile sitenizin server'ina bağlanıyorsunuz ve ana dizinde yer alan **.maintenance** adlı dökümanı siliyorsunuz. Sayfanızı yenilediğinizde siteniz çalışır hale geliyor.

### Peki neden?

Merak edenler için bilgi vermek istiyorum. Wordpress kendisini güncellerken öyle herhangi bir plugin güncellemesi kadar basit bir işe girişmiyor, bu işlem sırasında güvenlik açığı oluşmaması gibi konular sebebi ile siteye "bakımdayım" mesajını verecek bir düzenleme getiriyor. Sonrasında ise güncelleme için gerekli dosyaların değişiklikleri filan o bu derken aslında server tarafında o işlerine devam ediyor, ancak client olan sizin pencerenizde bağlantı kopuyor. Sıkıntı ise, anladığımız kadarıyla "bakımdayım" şeklinde verilen ayarın silinmesi komutunu wordpress kendi kendisine işlemler bitince vermiyor, bunu yine güvenlik sebepli akıllıca bir uygulama olarak değerlendirebiliriz. Client'tan - sizin pencerenizden bu komutu bekliyor, ancak geçen süre sebebi ile kopan pencereniz de bu komutu veremiyor. Çözüm olarak ise işte biz ftp'den bağlanıp bu komutun uyguladığı şeyi, yani o dosyayı silme işlemini yapmış bulunuyoruz...
