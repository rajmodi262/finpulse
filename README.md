<h1 align="center">FinPulse</h1>
<p align="center"><b>Reconcile an SAP-style ledger, flag risky journal entries and track the month-end close, in one place.</b></p>
<p align="center">
<img alt="Python" src="https://img.shields.io/badge/Python-FastAPI-3776AB?logo=python&logoColor=white">
<img alt="React" src="https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black">
<img alt="Tests" src="https://img.shields.io/badge/tests-131%20passing-2ea44f">
<img alt="Data" src="https://img.shields.io/badge/data-synthetic-8250df">
</p>

![FinPulse home](docs/images/01.jpg)

Month-end close means comparing thousands of ledger lines by hand. FinPulse does that comparison, explains every difference, and suggests the SAP transaction that fixes it.

> All data is **synthetic**. It copies the shape of SAP S/4HANA tables, but there is no SAP connection. Company and vendor names are only illustrations.

## What it does

| Area | What you get |
|---|---|
| **Reconciliation** | Compares the Accounts Payable control account with the vendor subledger and labels each exception: missing posting, timing difference, blocked invoice or dispute |
| **Forensics** | Benford first-digit and two-digit tests, Isolation Forest, and control rules for weekend, off-hours and round-amount postings |
| **Deep reconciliation** | Matches one purchase order to many deliveries and many invoices, then splits the difference into price, quantity, currency and freight |
| **Money flow graph** | Finds circular payments and links accounts that move money together |
| **Close tracker** | Shows each close task, who owns it and what is blocking it |
| **Treasury stress** | 10,000-path Monte Carlo run with VaR and CVaR |
| **Audit** | SHA-256 Merkle tree that shows if a record was changed; Excel export with four sheets |

## Screens

| 3D observatory | Many-to-many matching |
|---|---|
| ![3D observatory](docs/images/02-observatory.jpg) | ![Deep reconciliation](docs/images/03-deeprecon.jpg) |
| **Circular payment found** | **Benford and SOX checks** |
| ![Money flow graph](docs/images/04-fingraph.jpg) | ![SOX studio](docs/images/05-sox.jpg) |

![Month-end close tracker](docs/images/06-close.jpg)

## How it fits together

```mermaid
flowchart LR
  G["Ledger generator<br/>fixed seed"] --> D["In-memory store"]
  D --> R["Reconciliation"] & A["Anomaly tests"] & N["Graph and netting"] & T["Close and treasury"]
  R & A & N & T --> API["FastAPI, 29 routes"]
  API --> UI["React dashboard"]
  API --> X["Excel report"]
```

## Data model

```mermaid
erDiagram
  T001 ||--o{ BKPF : "company code"
  BKPF ||--|{ BSEG : "document number"
  SKA1 ||--o{ BSEG : "GL account"
  VENDOR ||--o{ BSIK : "open items"
  VENDOR ||--o{ BSAK : "cleared items"
  BKPF ||--o| BSIK : "document number"
  BKPF { string BELNR PK
    string BUKRS FK
    string BLART "document type"
    date BUDAT "posting date"
    string USNAM "user" }
  BSEG { string BELNR FK
    string BUZEI "line"
    string SHKZG "S debit, H credit"
    string HKONT FK
    decimal DMBTR "amount" }
  BSIK { string BELNR FK
    string LIFNR FK
    string ZLSPR "payment block" }
```

There is no database: the ledger is generated at start-up from a fixed seed, so every run gives the same numbers.

## Run it

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

API docs are at `http://localhost:8000/docs`.

## Tests

```bash
cd backend
python -m pytest -q      # 131 passed
```

They cover every route, double-entry balance, security headers, SQL injection, path traversal, and random and extreme inputs.

## Known limits

- The dataset is small (about 165 documents). Benford and Isolation Forest mean more on thousands of entries.
- Two reconciliation exceptions are planted on purpose for the demo.
- The "Shapley" panel is an additive split of the variance, not a full coalition calculation.
- Nothing is saved after a restart.
