# Software Requirements Specification (SRS)

# Product Recommendation System Using Content-Based Filtering

**Version:** 1.0  
**Project Name:** RecEngine AI  
**Course:** Machine Learning  
**Dataset:** Instacart Market Basket Analysis

---

# 1. Introduction

## 1.1 Purpose

Product Recommendation System is a web-based application that utilizes Machine Learning techniques to provide product recommendations based on product similarity using the Content-Based Filtering approach.

The system also provides an analytics dashboard that allows users to explore product and transaction insights derived from the dataset.

---

## 1.2 Scope

The system provides:

- Analytics Dashboard
- Product Recommendation Engine
- Product Search
- Product Detail Information
- Similarity Score Visualization
- Personalized Product Insight
- REST API Integration

The system does not provide:

- Online Transactions
- Shopping Cart
- Checkout Process
- Payment Gateway
- User Authentication

---

## 1.3 Definitions

| Term | Definition |
|------|------------|
| ML | Machine Learning |
| API | Application Programming Interface |
| CBF | Content-Based Filtering |
| KPI | Key Performance Indicator |
| SRS | Software Requirements Specification |

---

# 2. Overall Description

## 2.1 Product Perspective

The system is developed using a three-layer architecture:

```text
Presentation Layer
        ↓
Business Logic Layer
        ↓
Machine Learning Layer
```

---

## 2.2 User Characteristics

Target users include:

- Students
- Researchers
- Analysts
- General users

Users can:

- View analytics dashboards
- Search products
- Get recommendations
- View product insights

---

# 3. System Architecture

```text
Instacart Dataset
        ↓
Data Preparation
        ↓
Feature Engineering
        ↓
Content-Based Filtering
        ↓
Cosine Similarity
        ↓
Recommendation Engine
        ↓
FastAPI Backend
        ↓
Web Application
```

---

# 4. Functional Requirements

## Dashboard Module

### FR-01 Dashboard Overview

The system shall display:

- Total Orders
- Total Products
- Total Departments
- Total Aisles

Priority: High

---

### FR-02 Dashboard Filtering

The system shall provide the following filters:

- Department
- Aisle
- Day of Week
- Hour Range

Priority: High

---

### FR-03 Top Products Analytics

The system shall display Top 10 Most Purchased Products based on selected filters.

Priority: High

---

### FR-04 Category Analytics

The system shall display category distribution analytics.

Priority: Medium

---

### FR-05 Shopping Pattern Analytics

The system shall display:

- Orders by Day of Week
- Orders by Hour
- Purchase Distribution

Priority: Medium

---

### FR-06 Dashboard Insight Generator

The system shall generate analytics insights based on currently selected filters.

Priority: High

---

## Recommendation Module

### FR-07 Product Search

The system shall provide product search functionality.

Priority: High

---

### FR-08 Product Detail View

The system shall display:

- Product Name
- Product ID
- Department
- Aisle

Priority: Medium

---

### FR-09 Product Recommendation

The system shall generate at least five product recommendations.

Priority: Critical

---

### FR-10 Similarity Score

The system shall display similarity scores for recommended products.

Priority: High

---

### FR-11 Recommendation Explanation

The system shall explain recommendations using:

- Similarity Score
- Product Attributes
- Department Information

Priority: High

---

### FR-12 Personalized Product Insight

The system shall generate personalized insight for selected products.

Priority: High

---

## API Module

### FR-13 Recommendation API

Endpoints:

```text
GET  /products
POST /recommendation
POST /insight
```

Priority: Critical

---

### FR-14 Dashboard API

Endpoints:

```text
GET /dashboard
GET /dashboard/top-products
GET /dashboard/orders-by-hour
GET /dashboard/orders-by-day
GET /dashboard/insights
```

Priority: Critical

---

# 5. Non-Functional Requirements

### NFR-01 Performance

Recommendation response time shall be under 3 seconds.

---

### NFR-02 Availability

The application shall be accessible through:

- Google Chrome
- Microsoft Edge
- Mozilla Firefox

---

### NFR-03 Usability

The application shall provide a simple and user-friendly interface.

---

### NFR-04 Maintainability

Frontend, backend and machine learning modules shall be separated.

---

### NFR-05 Reliability

The system shall remain operational as long as the dataset and API service are available.

---

### NFR-06 Scalability

The recommendation engine shall support future model replacement without changing frontend components.

---

# 6. Dataset Specification

Dataset:

```text
Instacart Market Basket Analysis
```

Main files:

```text
products.csv
aisles.csv
departments.csv
orders.csv
order_products__prior.csv
```

---

# 7. Machine Learning Specification

## Recommendation Method

```text
Content-Based Filtering
```

## Similarity Algorithm

```text
Cosine Similarity
```

## Features Used

- Product Name
- Department
- Aisle

## Pipeline

```text
Product Data
      ↓
Feature Combination
      ↓
TF-IDF Vectorization
      ↓
Cosine Similarity Matrix
      ↓
Recommendation Engine
```

---

# 8. API Specification

## GET /products

Returns product list.

### Response

```json
[
  {
    "id": 1,
    "name": "Banana"
  }
]
```

---

## GET /dashboard

Returns dashboard KPI information.

### Response

```json
{
  "total_orders": 3214874,
  "total_products": 49688,
  "total_aisles": 134,
  "total_departments": 21
}
```

---

## POST /recommendation

### Request

```json
{
  "product_name": "Banana"
}
```

### Response

```json
{
  "recommendations": [
    {
      "product_name": "Bag of Organic Bananas",
      "similarity_score": 0.94
    }
  ]
}
```

---

## POST /insight

### Request

```json
{
  "product_name": "Banana"
}
```

### Response

```json
{
  "insight": "Banana belongs to the Produce department and shows strong similarity with other fruit products."
}
```

---

# 9. User Interface Specification

## Dashboard Page

Components:

- Sidebar Navigation
- Global Filter Panel
- KPI Cards
- Top Products Chart
- Orders by Hour Chart
- Orders by Day Analysis
- AI Dashboard Insight Section

---

## Recommendation Page

Components:

- Product Search
- Product Profile Card
- Recommended Product List
- Similarity Score Table
- Personalized Insight Section

---

# 10. Project Structure

```text
recengine-ai/
│
├── data/
│   ├── products.csv
│   ├── aisles.csv
│   ├── departments.csv
│   ├── orders.csv
│   └── order_products__prior.csv
│
├── models/
│   ├── recommendation_model.pkl
│   └── similarity_matrix.pkl
│
├── backend/
│   ├── routes/
│   │   ├── dashboard.py
│   │   ├── recommendation.py
│   │   └── insight.py
│   │
│   ├── services/
│   │   ├── dashboard_service.py
│   │   ├── recommendation_service.py
│   │   └── insight_service.py
│   │
│   ├── utils/
│   │   ├── preprocessing.py
│   │   └── feature_builder.py
│   │
│   └── main.py
│
├── frontend/
│   ├── dashboard.html
│   ├── recommendation.html
│   │
│   ├── css/
│   │   └── styles.css
│   │
│   ├── js/
│   │   ├── dashboard.js
│   │   └── recommendation.js
│   │
│   └── assets/
│
├── notebooks/
│   └── experimentation.ipynb
│
├── requirements.txt
├── README.md
├── .env
└── .gitignore
```

---

# 11. Deployment Architecture

```text
User
 ↓
Web Browser
 ↓
Frontend
 ↓
FastAPI Backend
 ↓
Recommendation Engine
 ↓
Similarity Matrix
 ↓
Instacart Dataset
```

---

# 12. Use Cases

## UC-01 View Dashboard

User opens dashboard and views analytics.

## UC-02 Filter Dashboard

User applies dashboard filters and views updated analytics.

## UC-03 Search Product

User searches for a product.

## UC-04 Generate Recommendation

User runs recommendation engine.

## UC-05 View Similarity Scores

User views similarity metrics of recommended products.

## UC-06 View Personalized Insight

User views automatically generated product insight.

---

# 13. Technology Stack

## Frontend

- HTML
- CSS
- JavaScript
- Bootstrap

## Backend

- Python
- FastAPI
- Uvicorn

## Machine Learning

- Pandas
- NumPy
- Scikit-Learn
- TF-IDF Vectorizer
- Content-Based Filtering
- Cosine Similarity

## Development Tools

- Visual Studio Code
- Git
- GitHub
- Thunder Client

---

# 14. UAS Deliverables

The final project deliverables include:

1. Machine Learning Recommendation Model
2. Content-Based Filtering Engine
3. FastAPI Backend Service
4. Analytics Dashboard
5. Recommendation Engine Page
6. Personalized Insight Module
7. Complete SRS Documentation
8. Source Code Repository
9. Final Presentation
