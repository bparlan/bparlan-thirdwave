---
title: "Font Awesome - Icon Derdine Son"
date: 2014-12-27
lang: tr
section: notes
description: "Font Awesome, ortalama bir web sitesinde kullanımı mümkün olan bütün icon görsellerini bir font olarak kaydedilip kullanıma sunulması projesidir."
categories: [blog/teknolog]
tags: ["awesome", "font", "ikon", "sembol", "wordpress"]
---

Duyanların "neden daha önce hiç düşünemedik lan bunu" dediği, ve hemen kullanmaya başladığı Font Awesome, özette bütün icon taleplerinizi sona erdiren bir font tipi. Dökümanı siteniz ile kullanmaya başlıyorsunuz, sonrasında ise mevcut yüzlerce sosyal medya - web site tasarımı için olmazsa olmaz diyebileceğiniz ikon, simgle, sembol, bu font dosyası ile birlikte elinizin altında bulunuyor. Font'lara renk verebildiğinizden bu ikonlara da renk verebiliyorsunuz. Mevcut yazıyı okuduğunuz sayfamdaki "arama" ve diğer bütün sosyal medya ikonları, esasta bu font dökümanından çekilmekte... Mutlaka incelemenizi ve bir deneme yapmanızı tavsiye edeceğim, web tasarımı konseptinde yep yeni bir standart olmaya aday FontAwesome hakkında daha fazla bilgiyi [bu linke tıklayarak](http://fontawesome.io/) alabilirsiniz. Kendisi, GitHub ([FontAwesomeGitHub](https://web.archive.org/web/20141226115250/http://fortawesome.github.io/Font-Awesome/)) üzerinden geliştirilen OpenSource bir sistemdir...

#### Chrome Gözükmüyor mu?

Ayrıca, Heuman vb. wordpress teması kullanıyor, ve fakat browserinizde FontAwesome ikonları kare şeklinde, yani arızalı gözüküyorsa, farklı browserlarda deneme yapınız. Eğer Chrome vs. dahil bütün browserlarda arıza mevcut ise, aşağıdaki satırları, Child Theme'nizin function.php kodunun başına ekleyiniz:

```
//* Load Font Awesome
add_action( 'wp_enqueue_scripts', 'enqueue_font_awesome' );
function enqueue_font_awesome() {
wp_enqueue_style( 'font-awesome', '//netdna.bootstrapcdn.com/font-awesome/4.1.0/css/font-awesome.min.css'); }
```

Eğer sadece Firefox'da arıza alıyorsanız, aşağıdaki satırları .htaccess dökümanınıza ekleyiniz:

```
<FilesMatch ".(ttf|otf|eot|woff)$">
<IfModule mod_headers.c> Header set Access-Control-Allow-Origin "*"
</IfModule> </FilesMatch>
```
