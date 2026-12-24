---
title: "Kali Linux Yükledikten Sonra Yapılacaklar"
date: 2014-09-21
time: "20:49:35"
lang: tr
section: notes
description: "Bilgisayarınıza Kali Linux yükledikten sonra yapılacaklar şeklinde bir liste oluşturdum ki, başkaları faydalanabilsin bu rehberden..."
categories: [blog/bilgimerkezi, blog/bilisim/unix]
tags: ["hacking", "kali", "kurulum", "linux", "rehber"]
---

Bilgisayarınıza Kali Linux yükledikten sonra yapılacaklar şeklinde bir liste oluşturdum ki, hem kendim ihtiyaç hissettiğimde doğrudan danışayım, hem de başkaları faydalanabilsin bu rehberden. Eklenmesi gerektiğini düşündüğünüz maddeler veya güncellenmesi gerekenler olursa eğer, yazıya yorum olarak yazabilirsiniz.

#### Yapılacaklar Listesi

1.  "Device not managed" Hatası **/etc/NetworkManager/NetworkManager.conf** dökümanını açın, **managed=false** satırını **managed=true** yapıp kaydedin.
2.  Repository listesini düzenlemek **/etc/apt/sources.list** dökümanını açın, ve oradaki listeyi silip (veya comment'leyip), yerine aşağıdaki listeyi yazıp kaydedin.

    ```
    ## Regular repositories

     deb http://http.kali.org/kali kali main non-free contrib

     deb http://security.kali.org/kali-security kali/updates main contrib non-free

     ## Source repositories

     deb-src http://http.kali.org/kali kali main non-free contrib

     deb-src http://security.kali.org/kali-security kali/updates main contrib non-free
    ```

3.  Apt-Get Hızlandırmak **/etc/resolv.conf** dökümanını açın, Google'ın DNS'leri olan aşağıdaki ns bilgilerini, dökümanda bulunanlar ile değiştirin.

    ```
    nameserver 8.8.8.8

     nameserver 8.8.4.4
    ```

4.  Yapılanların Toparlanması

    ```
    apt-get clean

     apt-get update

     apt-get upgrade

     apt-get dist-upgrade
    ```

5.  PulseAudio Uyarısını Düzeltin **/etc/default/pulseaudio** dökümanını açın. **PULSEAUDIO\_SYSTEM\_START=0** değerini **1** olarak değiştirin. **reboot**
6.  Ses Sorununu Çözmek
    Boot sırasında Ses'in açılmasını sağlamak için öncelikle alsa-utils'i kurmalısınız.

    ```
    apt-get install alsa-utils -y
    ```

    Sağ üst köşedeki küçük ses kontrol ikonuna sağ tıklayıp **Sound Preferences**'i seçin.
    Output Volume slider'ini **ON'**a getirin. Pencereyi kapatın.
    Artık unix'inizin sesi açık.

8.  Kali Linux'e Java JDK Yüklemek
    Son java sürümünü Google'a "Oracle Java Download" arayarak bulun, uygun mimarideki linux sürümlü java tar.gz'yi download edin. Aşağıdaki komutlarla arşivi açıp /opt klasörüne yerleştirin:*tar -xzvf /root/jdk-7u45-linux-x64.tar.gz* *mv jdk1.7.0\_45 /opt* *cd /opt/jdk1.7.0\_45*Aşağıdaki komutlar ise, bu yüklediğiniz Java'yı default olarak kaydetmenize yarar (kod içerisinde Java versiyonunuza göre düzeltmeler yapmanız gerekebilir, lütfen copy+paste yapmayın, inceleyin, araştırın)

    ```
    update-alternatives --install /usr/bin/java java /opt/jdk1.7.0_45/bin/java 1

     update-alternatives --install /usr/bin/javac javac /opt/jdk1.7.0_45/bin/javac 1

     update-alternatives --install /usr/lib/mozilla/plugins/libjavaplugin.so mozilla-javaplugin.so /opt/jdk1.7.0_45/jre/lib/amd64/libnpjp2.so 1

     update-alternatives --set java /opt/jdk1.7.0_45/bin/java

     update-alternatives --set javac /opt/jdk1.7.0_45/bin/javac

     update-alternatives --set mozilla-javaplugin.so /opt/jdk1.7.0_45/jre/lib/amd64/libnpjp2.so
    ```

    Test etmek için aşağıdaki adrese gidin:
    *http://www.java.com/en/download/installed.jsp*

10.  Flash Yükleyin
     Flash yüklemesi, Kali için diğer bütün unix'lerde olduğu gibi, kolay bir işlemdir:

     ```
     apt-get install flashplugin-nonfree

      update-flashplugin-nonfree --install
     ```

11.  Tor Yükleyin
     Ne olduğunu bilen bilir.

     ```
     apt-get install tor

      service tor start

      proxychains iceweasel
     ```

12.  FileZilla Yükleyin

     ```
     apt-get install filezilla filezilla-common -y
     ```

13.  HTOP ve NetHogs Yükleyin *apt-get install htop nethogs -y*
     Yüklemeden sonra çalıştırmak için aşağıdaki komutları kullanabilirsiniz:

     ```
     htop

      nethogs eth0

      nethogs wlan0
     ```

14.  AutoLogin Ayarlaması **/etc/gdm3/daemon.conf** dökümanını açın,
     2 Satırın commentlerini silin, döküman şöyle görünmeli:

     ```
      [daemon]

      # Enabling automatic login

        AutomaticLoginEnable = true

        AutomaticLogin = root
     ```

     Çalışması için **reboot** yapın.

#### **Kendinizin çözmesi gereken, ama yapmanızı tavsiye ettiğim diğer notlar:**

-   NVidia / AMD Ekran Kartı Driverinizi yükleyin
-   GPU Processing Ayarlarını Yapın
-   Reminna Yüklemesi
-   GDebi Package Manager Yüklemesi
-   Theme Yüklemesi
-   XFCE Desktop Yüklemesi
