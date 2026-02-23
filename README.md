# Media Management API

## Kurulum

```bash
git clone <repo-url>
cd media-management-api
npm install
```

`.env.example` dosyasını kopyalayıp gerekli değerleri doldur:

```bash
cp .env.example .env
```

Uploads klasörünü oluştur:

```bash
mkdir -p uploads
```

Sunucuyu başlat:

```bash
npm run start:dev
```

Swagger arayüzüne `http://localhost:3000/api` adresinden ulaşabilirsiniz.

## Endpointler

### Auth

| Method | Endpoint         | Açıklama            |
| ------ | ---------------- | ------------------- |
| POST   | `/auth/register` | Kayıt ol            |
| POST   | `/auth/login`    | Giriş yap, token al |
| POST   | `/auth/refresh`  | Access token yenile |

### Users

| Method | Endpoint    | Açıklama                      |
| ------ | ----------- | ----------------------------- |
| GET    | `/users/me` | Giriş yapan kullanıcıyı getir |

### Media

Tüm medya endpointleri `Authorization: Bearer <token>` gerektirir.

| Method | Endpoint                 | Açıklama                                                 |
| ------ | ------------------------ | -------------------------------------------------------- |
| POST   | `/media/upload`          | JPEG yükle (max 5MB)                                     |
| GET    | `/media/my`              | Kendi dosyalarını listele                                |
| GET    | `/media/:id`             | Dosya bilgisini getir                                    |
| GET    | `/media/:id/download`    | Dosyayı indir                                            |
| GET    | `/media/:id/permissions` | İzin verilen kullanıcıları listele                       |
| POST   | `/media/:id/permissions` | Kullanıcı ekle veya kaldır (`action: "add" \| "remove"`) |
| DELETE | `/media/:id`             | Dosyayı sil                                              |

### Health

| Method | Endpoint  | Açıklama      |
| ------ | --------- | ------------- |
| GET    | `/health` | Sunucu durumu |
