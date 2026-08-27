# TrustCheck — AI Fake Review Detector for Responsible Commerce

AI-based fake review detection system using Chrome Extension + MERN + Python ML.

## Setup

1. Clone karo
   git clone https://github.com/Manas123-Agrawal/fake-review-detector

2. Environment variables set karo
   - backend/.env.example ko copy karke backend/.env banao
   - ml-service/.env.example ko copy karke ml-service/.env banao
   - Apni values fill karo

3. ML Service run karo
   cd ml-service
   pip install -r requirements.txt
   python train_model.py
   python app.py

4. Backend run karo
   cd backend
   npm install
   node server.js

5. Frontend run karo
   cd frontend
   npm install
   npm run dev

6. Chrome Extension load karo
   chrome://extensions → Developer Mode ON → Load unpacked → chrome-extension folder select karo

## Tech Stack
- React + Vite + Tailwind v4
- Node.js + Express + JWT + MongoDB
- Python + Flask + TF-IDF + Logistic Regression
- Google Gemini 1.5 Flash API
- Chrome Extension Manifest V3

## Note
Sensitive files like .env are not included. Use .env.example as reference.