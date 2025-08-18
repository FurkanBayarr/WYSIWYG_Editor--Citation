# Projenin istediği PHP 8.3 versiyonunu temel alıyoruz.
FROM php:8.3-fpm-alpine

# Paket listesini GÜNCELLE ve UYGULAMANIN ÇALIŞMASI İÇİN GEREKLİ TEMEL KÜTÜPHANELERİ KUR
# 'libpq' yerine doğru paket adı olan 'postgresql-libs' kullanıldı.
RUN apk update && apk add --no-cache icu-libs postgresql-libs

# EKLENTİLERİ DERLEMEK İÇİN GEREKLİ GELİŞTİRİCİ PAKETLERİNİ KUR, DERLE VE SİL
RUN apk add --no-cache --virtual .build-deps $PHPIZE_DEPS postgresql-dev icu-dev linux-headers \
    && pecl install xdebug \
    && docker-php-ext-enable xdebug \
    && docker-php-ext-install pdo pdo_pgsql intl opcache \
    && apk del .build-deps

# Gerekli diğer araçları ve Composer'ı kur
RUN apk add --no-cache git zip unzip
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Çalışma dizini
WORKDIR /var/www/symfony
