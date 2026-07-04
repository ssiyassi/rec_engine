# Recommendation Engine Project

Recommendation Engine berbasis Content-Based Filtering untuk data produk retail (Instacart), dengan:

- FastAPI backend untuk API rekomendasi dan dashboard analytics
- Frontend web (HTML, CSS, JavaScript) untuk Dashboard dan Recommendation page
- Model machine learning tersimpan dalam file pickle

## Fitur Utama

### 1. Dashboard Analytics

- KPI cards:
  - Total Orders
  - Total Products
  - Total Departments
  - Total Aisles
- Filter aktif:
  - Department
  - Aisle
- Top 10 Most Purchased Products:
  - Progress-bar ranking (Bootstrap)
  - Ranking badge #1 (Gold), #2 (Silver), #3 (Bronze), lainnya Secondary
  - Progress dihitung relatif terhadap produk teratas (100%)
- Insight otomatis berdasarkan pola jam pembelian dan produk teratas

### 2. Recommendation Engine

- Dropdown produk (dibatasi maksimal 500 item untuk performa frontend)
- Rekomendasi produk serupa berbasis:
  - TF-IDF
  - Cosine Similarity
- Menampilkan:
  - Nama produk
  - Department
  - Aisle
  - Similarity score

### 3. Personalized Insight

- Endpoint insight untuk menjelaskan konteks produk dan kualitas kemiripan rekomendasi

---

## Arsitektur Singkat

- Backend memuat model dan data saat startup service
- Frontend memanggil API backend melalui fetch
- CORS backend sudah diizinkan untuk:
  - http://127.0.0.1:5500
  - http://localhost:5500

---

## Struktur Proyek

```text
rec_engine/
├── backend/
│   ├── main.py
│   ├── schemas.py
│   ├── routes/
│   │   ├── dashboard.py
│   │   ├── insight.py
│   │   └── recommendation.py
│   └── services/
│       ├── dashboard_service.py
│       ├── insight_service.py
│       └── recommendation_service.py
├── data/
│   ├── aisles.csv
│   ├── departments.csv
│   ├── orders.csv
│   ├── order_products__prior.csv
│   ├── order_products__train.csv
│   └── products.csv
├── doc/
│   └── SRS_RecEngine_AI_Complete.md
├── frontend/
│   ├── dashboard.html
│   ├── recommendation.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── dashboard.js
│       └── recommendation.js
├── models/
│   ├── product_dataset.pkl
│   ├── product_indices.pkl
│   ├── tfidf_matrix.pkl
│   └── tfidf_vectorizer.pkl
├── tests/
│   └── test_products_endpoint.py
└── inspect_models.py
```

---

## Prasyarat

- Python 3.10+
- pip
- (Opsional) VS Code + Live Server extension untuk menjalankan frontend di port 5500

---

## Cara Menjalankan Proyek

### 1. Masuk folder project

```powershell
cd "D:\1. MERCU\Semester Genap 20252026\5. Machine Learning\UAS\rec_engine"
```

### 2. Buat virtual environment (jika belum ada)

```powershell
python -m venv venv
```

### 3. Aktifkan virtual environment

```powershell
.\venv\Scripts\Activate.ps1
```

### 4. Install dependency

Karena belum ada requirements.txt, install paket utama berikut:

```powershell
python -m pip install fastapi uvicorn pandas numpy scikit-learn scipy
```

### 5. Jalankan backend

```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Cek health endpoint:

```powershell
Invoke-WebRequest -Uri http://127.0.0.1:8000/ -UseBasicParsing | Select-Object -ExpandProperty Content
```

Expected response:

```json
{ "message": "Recommendation Engine API is running" }
```

### 6. Jalankan frontend

Disarankan menggunakan Live Server pada port 5500.

Buka:

- Dashboard: http://127.0.0.1:5500/frontend/dashboard.html
- Recommendation: http://127.0.0.1:5500/frontend/recommendation.html

---

## API Endpoints

Base URL: http://127.0.0.1:8000

### Root

- GET /
  - Health check service

### Recommendation

- GET /products
  - Mengembalikan daftar nama produk (maks 500)
- POST /recommendation
  - Body:
    ```json
    { "product_name": "Banana" }
    ```
  - Response:
    ```json
    {
      "recommendations": [
        {
          "product_name": "...",
          "department": "...",
          "aisle": "...",
          "similarity_score": 0.87
        }
      ]
    }
    ```

### Insight

- POST /insight
  - Body:
    ```json
    { "product_name": "Banana" }
    ```
  - Response berisi insight naratif untuk produk terpilih

### Dashboard

- GET /dashboard
  - Query opsional: department, aisle, day, hour_start, hour_end
- GET /dashboard/top-products
  - Query opsional: department, aisle, day, hour_start, hour_end
- GET /dashboard/orders-by-hour
- GET /dashboard/orders-by-day
- GET /dashboard/insights
- GET /dashboard/filter-options

Catatan frontend saat ini:

- Dashboard UI aktif memakai filter Department dan Aisle
- Endpoint top-products dipakai untuk render progress-bar ranking Top 10

---

## Menjalankan Test

```powershell
python -m unittest tests/test_products_endpoint.py
```

Test ini memastikan:

- daftar produk dari service dibatasi <= 500
- daftar produk sudah terurut secara alfabetis (case-insensitive)

---

## Troubleshooting

### 1. Error: backend tidak bisa bind port 8000

Kemungkinan port sudah dipakai proses lain.

Cek proses pemakai port 8000:

```powershell
Get-NetTCPConnection -LocalPort 8000 -State Listen | Select-Object LocalAddress,LocalPort,OwningProcess
```

Matikan proses (ganti PID sesuai hasil):

```powershell
Stop-Process -Id <PID> -Force
```

### 2. Frontend gagal fetch API

- Pastikan backend aktif di http://127.0.0.1:8000
- Pastikan frontend dibuka via Live Server (http://127.0.0.1:5500), bukan file://

### 3. Warning InconsistentVersionWarning (scikit-learn)

Model pickle dapat dibuat dengan versi scikit-learn berbeda dari environment saat ini. Aplikasi bisa tetap jalan, namun untuk hasil paling konsisten gunakan versi scikit-learn yang sama dengan saat model dibuat.

---

## Dokumen Tambahan

Spesifikasi sistem lengkap tersedia pada:

- doc/SRS_RecEngine_AI_Complete.md

---

## Author

Setyaningsih
Proyek UAS Machine Learning - Recommendation Engine
