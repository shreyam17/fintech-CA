# Fintech CA Platform

Full-stack fintech web application for Chartered Accountants and Clients.

## Stack
- Frontend: React, React Router, Axios, SheetJS
- Backend: FastAPI
- Database: MySQL
- Excel: pandas, openpyxl

## Features
- JWT authentication
- CA-client mapping via MySQL
- Real Excel workbook storage per client
- Read-only browser rendering of the real `.xlsx` file
- CA-side Excel editing through Python `openpyxl`
- AI-style financial chatbot over workbook summaries

## Backend API Highlights
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/ca/clients`
- `GET /api/ca/client/{client_id}`
- `GET /api/ca/client/{client_id}/excel`
- `PATCH /api/ca/client/{client_id}/excel/update-row`
- `POST /api/ca/client/{client_id}/excel/add-row`
- `PUT /api/ca/client/{client_id}/excel/replace-sheet`
- `DELETE /api/ca/client/{client_id}/excel/delete-row`
- `GET /api/client/dashboard`
- `GET /api/client/excel`
- `POST /api/chatbot`

## Notes
- The `data` folder does not include binary `.xlsx` files yet.
- Use `backend/services/sample_excel_generator.py` to generate real sample Excel workbooks after dependencies are installed.
