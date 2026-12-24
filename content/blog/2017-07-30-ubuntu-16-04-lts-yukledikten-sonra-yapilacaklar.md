---
title: "Ubuntu 16.04 LTS Yükledikten Sonra Yapılacaklar"
date: 2017-07-30
lang: tr
section: notes
description: "Ubuntu 16.04 linux yükledikten sonra neler yapmanız gerektiğini adım adım terminal command komutları ile bir araya getirdim. Kaynaklarınız açık olsun!"
categories: [blog/bilisim/unix]
tags: ["linux", "lts", "rehber", "ubuntu", "yapılacaklar", "yardım", "yükleme"]
oldNames: ["ubuntu-16-04-yukledikten-sonra-yapilacaklar"]
---

Ubuntu 16.04 LTS (Long-Term Support / Uzun Süreli Destek) sürümünü bilgisayarınıza yükledikten sonra tam olarak neler yapmanız gerektiğine dair bir fikriniz yok ise, aşağıdaki listeyi adım adım takip ederek hem çok daha sağlıklı bir ubuntu işletim sistemine kavuşmuş olursunuz, hem de genel olarak linux bünyesinde işlerin nasıl yürüdüğüne dair rehber eşliğinde uygulama yaparak deneyim kazanma fırsatını değerlendirmiş olursunuz.

1.  **Güncelleme**

Yükleme sonrası Güncellemeleri yapmak ile işe başlamak önemli elbette. Software Updater aracını çalıştırıp check for updates düğmesine basıp, sonrasında da install diyerek yeni yüklenmiş ubuntu'yu bir de güncellemiş olursunuz.
Komut satırı kullanmak isteyenler için:

```
sudo apt update && sudo apt upgrade
```

4.  **Canonical Partners'i etkinleştirmek**

Üçüncü parti yazılım üreticilerinin repo'larına bağlanıp yazılım kaynakları listesini kullanarak Skype ve benzeri pek çok farklı popüler programa da erişiminiz kolaylaşmış olur. Bunu yapmak için Software & Updates'deki Other Software tab'ında bulunan Canonical Partners kutularına tik atmanız yeterlidir.

6.  **Additional Drivers Paneli**

Ekran kartı - CPU gibi diğer sürücüleri yüklemek için yine Software & Updates düğmesine basıp, açılan menüde Additional Drivers tab'ına geçip kısa bir beklemenin ardından Install ve Apply Changes diyerek gerekli güncellemeler sağlanır.

8.  **Ubuntu Restricted Extras yüklemek**

Ubuntu sistemi tarafından legal limitler yüzünden standart bir şekilde desteklenmeyen bir takım "kısıtlı extralar" diyebileceğimiz MP3, MP4, AVI gibi formatların desteklenmesini sağlayan media codec'ler söz konusu. Eğer yükleme sırasında bunların da dahil edilmesini sağlayan opsiyonu seçmeyi unuttuysanız komut satırı işinizi çözecektir:

```
sudo apt-get install ubuntu-restricted-extras
```

11.  **Synaptic Packet Management**

Paket yönetim sistemi olan Synaptic ile sisteminize yüklenen ve yükleyebileceğiniz bütün paketlerin muazzam listesine ulaşabilir, bütün paketlerin kontrolünü elinize alabilirsiniz:

```
sudo apt install synaptic
```

14.  **Guest Account silmek**

Bilgisayarınızda "Misafir hesabı" ile oturum açma opsiyonunu iptal ederek yabancı kişilerin şifre girmeden sisteminize erişmesini engelleyebilirsiniz, ve engellemelisiniz de. Öncelikle gksu paketini yüklüyoruz:

```
sudo apt-get install gksu
```

Sonra terminal'de aşağıdaki komutu girerek lightdm.conf dosyasını düzenlemek için açıyoruz:

```
gksu gedit /etc/lightdm/lightdm.conf
```

Aşağıdaki ayarları aynen copy+paste yapıyoruz dökümanın sonuna, kaydedip kapatıyoruz:

```
[SeatDefaults]
greeter-session=unity-greeter
allow-guest=false
```

Ve aşağıdaki komutu terminale girerek lightdm'i baştan başlatıyoruz (restart olayı, kaydedilmemiş dökümanlarınız gider):

```
sudo /etc/init.d/lightdm restart
```

Artık logout olduktan sonra Guest Account şeklinde bir login opsiyonu göremeyeceksiniz.

24.  **Dash üzerinden Online Search**

Dash eskisi gibi aramalarda internet üzerinden arama gerçekleştirmemekte. Her ne kadar güvenlik için kullanıcıların talep ettiği bir seçenek olsa da, online sonuçların direk oradan erişilebilmesi güzel bir özellikti. Online arama sonuçlarını Dash'da görebilmek için:
*Ubuntu System Settings > Security & Privacy > Search*
bölümüne gidiyoruz ve **Off** olan slider'ı **On** yapıyoruz.

26.  **Firewall kurulumu**

Elbette ki Ubuntu işletim sistemi, diğer bütün linux sistemler gibi hiç bir şekilde virüsler tarafından etkilenmezler. Ancak gelin görün ki konu saldırı olunca Firewall bütün sistemlerin ihtiyacı olduğu bir konu. Ubuntu kendi bünyesinde UFW adlı firewall ile gelse de bu program çalışır halde sunulmuyor. Firewall'ınızı çalıştırıp daha rahat kontrol edebilmenizi sağlayan GUFW'yi yükleyebilirsiniz:

```
sudo apt-get install gufw
```

29.  **Java Plugin**

Java, Ubuntu için sonradan yüklenmesi gereken bir plugin.

```
sudo apt install icedtea-8-plugin openjdk-8-jre
```

32.  **Telegram kurulumu**

Çok hızlı, güvenli ve basit bir mesajlaşma sistemi olan Telegram ile tanışmadıysanız eğer, gün bugündür:

```
sudo add-apt-repository ppa:atareao/telegram
sudo apt update
sudo apt install telegram
```

35.  **Unity Tweak Tool**

Unity Tweak Tool adlı programını kurmanız karşılığında Unity masaüstü ve menülerinin hem görünüş hem de işleyişine dair çok ciddi bir kontrol gücü elde etmiş olacaksınız.

37.  **Minimise on Click ayarlaması**

App launcher'da bir icon'a bastığınızda o program açılır. Peki tekrar bastığınızda? Minimize olması çok pratik duruyor değil mi? Evet ama default bir durum değil bu. Yapmak için Unity Teak Tool yükledikten sonra:
*Unity Tweak Tool > Unity > Launcher > Minimise*
ile bu ayarı gerçekleştirmiş olursunuz. Veya alternatif olarak aşağıdaki komutu da komut satırından girebilirsiniz:

```
gsettings set org.compiz.unityshell:/org/compiz/profiles/unity/plugins/unityshell/ launcher-minimize-window true
```

40.  **App Launcher'i aşağıya almak**

Windows kullanımından Ubuntu'ya geçenler için en pratik UI davranışlarından birisi de, App Launcher denilen sol taraftaki program icon'larının ekranın alt kısmına yatay olarak yerleşmesidir sanırım. Bunu yapmak için yine Unity Tweak Tool ile:
*Unity Tweak Tool > Unity > Launcher > Position*
ayarını uygulayabilir, veya aşağıdaki komutu girebilirsiniz:

```
gsettings set com.canonical.Unity.Launcher launcher-position Bottom
```

43.  **Video Oynatıcısı**

Standart olan gelenden daha güzel bir video player kurmanız şiddetle tavsiye edilir. VLC, Miro veya SMPlayer en popüler seçenekler arasında. Aşağıdaki komut ise VLC yüklemeye yarıyor:

```
sudo apt install vlc
```

46.  **Bulut Hesaplarını Senkronize Etmek**

Dropbox, OneDrive, Google Drive gibi hizmetlerden faydalanarak kişisel dosyalarınızın düzenli yedeğini tutmanızı ve gerekli gördüğünüz dosyalara her yerden erişebilmenizi sağlayan sistemlerin tamamı Ubuntu tarafından desteklenmektedir. Eğer Windows - Ubuntu dual boot yapmışsanız, dropbox'unuzun ortak bir harddiskten aynı anda nasıl sync olacağını çok yakında sizlerle paylaşacağım.

48.  **Online Hesaplar ile entegrasyon**

System Settings > Online Accounts bölümünden, sosyal medya vb. hesaplarınızın loginlerini yapıp bilgisayarınızın internet hesaplarınız ile maksimum entegre şekilde çalışmasını sağlayabilirsiniz.

50.  **BleachBit Sistem Temizleyici**

Sisteminizi temiz ve hızlı bir şekilde kullanmaya uzun süreler devam etmeniz için yapmanız gereken onlarca bakımı arka planda sizin için yapmayı hedefleyen BleachBit programı ile bütün sisteminizin kontrolünü ve temizliğini tek bir merkezden yapabilirsiniz.

52.  **Hayırlı Olsun**

Bundan sonrası düzenli aralıklarla aşağıdaki iki komutu çalıştırmak:

```
sudo apt-get update
sudo apt-get upgrade
```

55.  ***Başka insanlara Ubuntu'dan bahset!***

Ayrıca bu yazının size bir faydası dokunduğunu düşünüyorsanız bana teşekkür etmek için yazıyı paylaşmanız ve sitedeki mail listesine üye olmanız gayet yeterli olur (: Kaynaklarınız açık olsun!
