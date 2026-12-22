"""
FinPulse: SAP S/4HANA RTR & FICO Realistic Data Generator
Enhanced for Advanced Network Graph Topology & Combinatorial Reconciliation:
- Models BKPF & BSEG relational double-entry ledger flows
- Injects realistic circular wash-trade loops for topological graph analysis
- Injects multi-party M x N split procurement deliveries & partial billings
- Embeds PO pricing, GR quantities, Invoice receipts, and FX rates for Counterfactual Shapley variance decomposition
"""

import random
import datetime
from typing import Dict, List, Any

COMPANY_CODES = {
    "US01": {"name": "North American Advanced Materials Corp", "currency": "USD", "country": "US"},
    "EU02": {"name": "European Precision Glass & Substrates GmbH", "currency": "EUR", "country": "DE"},
    "AP03": {"name": "Asia-Pacific Optical Operations Ltd", "currency": "INR", "country": "IN"}
}

CHART_OF_ACCOUNTS = {
    "100100": {"name": "Operating Cash - Treasury Main", "type": "BS", "category": "Cash"},
    "110000": {"name": "Trade Accounts Receivable", "type": "BS", "category": "AR"},
    "120100": {"name": "Raw Materials Inventory (Silica & Quartz)", "type": "BS", "category": "Inventory"},
    "120200": {"name": "Work-in-Progress Inventory (Substrates)", "type": "BS", "category": "Inventory"},
    "120300": {"name": "Finished Goods Inventory (Fiber & Glass)", "type": "BS", "category": "Inventory"},
    "210000": {"name": "Trade Accounts Payable (Subledger Ctrl)", "type": "BS", "category": "AP"},
    "211000": {"name": "GR/IR Clearing Account (Goods/Inv Receipt)", "type": "BS", "category": "Clearing"},
    "215000": {"name": "Intercompany Suspense & Clearing", "type": "BS", "category": "Intercompany"},
    "220000": {"name": "Accrued Facility & Utility Expenses", "type": "BS", "category": "Accruals"},
    "220500": {"name": "Accrued Plant Bonuses & Payroll", "type": "BS", "category": "Accruals"},
    "400000": {"name": "Gross Product Revenue - Advanced Optical", "type": "PL", "category": "Revenue"},
    "500100": {"name": "COGS - Direct Raw Materials Consumption", "type": "PL", "category": "COGS"},
    "500200": {"name": "COGS - Plant Power & Energy Overhead", "type": "PL", "category": "COGS"},
    "600100": {"name": "Facility Maintenance & Cleanroom Upkeep", "type": "PL", "category": "OPEX"},
    "600200": {"name": "Global Ocean & Air Freight Logistics", "type": "PL", "category": "OPEX"},
    "600300": {"name": "Quality Assurance & Precision Metrology", "type": "PL", "category": "OPEX"}
}

VENDORS = [
    {"id": "VEND-1001", "name": "Heraeus Quarzglas GmbH", "country": "DE", "terms": "NT30", "spend_cat": "Raw Quartz"},
    {"id": "VEND-1002", "name": "Johnson Matthey Noble Metals", "country": "UK", "terms": "2/10 Net 30", "spend_cat": "Precious Metals"},
    {"id": "VEND-1003", "name": "Air Liquide Industrial Gases", "country": "FR", "terms": "NT45", "spend_cat": "Ultra-Pure Gases"},
    {"id": "VEND-1004", "name": "Applied Materials Precision Inc", "country": "US", "terms": "NT30", "spend_cat": "Equipment"},
    {"id": "VEND-1005", "name": "Schenker Global Logistics", "country": "DE", "terms": "NT15", "spend_cat": "Freight"},
    {"id": "VEND-1006", "name": "ABB Robotics & Automation", "country": "CH", "terms": "NT30", "spend_cat": "Automation"},
    {"id": "VEND-1007", "name": "DuPont Cleanroom Materials", "country": "US", "terms": "2/10 Net 30", "spend_cat": "Cleanroom"},
    {"id": "VEND-1008", "name": "BASF High-Purity Acids", "country": "DE", "terms": "NT30", "spend_cat": "Chemicals"}
]

COST_CENTERS = ["CC-PUNE-01", "CC-BERLIN-02", "CC-BOSTON-01", "CC-SEOUL-03", "CC-CORP-FIN"]
USERS = ["FIN_ANALYST_1", "SR_ACCT_RTR", "CONTROLLER_02", "BATCH_JOB_AUTO", "SAP_RFC_INTERFACE", "EXT_AUDIT_USER"]

def generate_sap_enterprise_dataset(seed: int = 42) -> Dict[str, Any]:
    random.seed(seed)
    
    fiscal_year = 2026
    fiscal_period = 9
    base_date = datetime.date(2026, 9, 1)
    
    bkpf_headers = []
    bseg_items = []
    bsik_open_items = []
    bsak_cleared_items = []
    
    doc_seq = 100000000

    # 1. Standard Invoices & Journal Vouchers
    for i in range(120):
        doc_seq += 1
        belnr = str(doc_seq)
        bukrs = random.choice(["US01", "EU02", "AP03"])
        currency = COMPANY_CODES[bukrs]["currency"]
        vendor = random.choice(VENDORS)
        
        day_offset = random.randint(1, 28)
        doc_date = base_date + datetime.timedelta(days=day_offset)
        posting_date = doc_date
        
        is_weekend = doc_date.weekday() >= 5
        if i % 15 == 0:
            hour = random.choice([22, 23, 1, 2, 3])
            user = random.choice(["FIN_ANALYST_1", "EXT_AUDIT_USER"])
        else:
            hour = random.randint(8, 18)
            user = random.choice(["SR_ACCT_RTR", "BATCH_JOB_AUTO", "FIN_ANALYST_1"])
            
        time_str = f"{hour:02d}:{random.randint(0, 59):02d}:{random.randint(0, 59):02d}"
        
        if i % 18 == 0:
            amount = float(random.choice([10000, 25000, 50000, 75000, 100000]))
        else:
            amount = round(random.uniform(1240.50, 89450.75), 2)
            
        rate = 1.0 if currency == "USD" else (0.92 if currency == "EUR" else 83.5)
        dmbtr = round(amount * rate, 2)
        
        expense_gl = random.choice(["120100", "500100", "500200", "600100", "600200", "600300"])
        ap_gl = "210000"
        cost_center = random.choice(COST_CENTERS)
        
        header = {
            "BELNR": belnr,
            "BUKRS": bukrs,
            "GJAHR": fiscal_year,
            "BLART": "KR",
            "BLDAT": doc_date.isoformat(),
            "BUDAT": posting_date.isoformat(),
            "CPUTM": time_str,
            "MONAT": fiscal_period,
            "USNAM": user,
            "WAERS": currency,
            "BKTXT": f"PO Mat Inv - {vendor['spend_cat']}",
            "XBLNR": f"INV-{random.randint(10000, 99999)}",
            "IS_WEEKEND": is_weekend,
            "IS_OFF_HOURS": hour < 6 or hour >= 21
        }
        bkpf_headers.append(header)
        
        line1 = {
            "BELNR": belnr,
            "BUKRS": bukrs,
            "GJAHR": fiscal_year,
            "BUZEI": 1,
            "SHKZG": "S",
            "HKONT": expense_gl,
            "ACCOUNT_NAME": CHART_OF_ACCOUNTS[expense_gl]["name"],
            "WRBTR": amount,
            "DMBTR": dmbtr,
            "WAERS": currency,
            "KOSTL": cost_center,
            "LIFNR": "",
            "SGTXT": f"Direct procurement {vendor['name']}",
            "AUGBL": ""
        }
        line2 = {
            "BELNR": belnr,
            "BUKRS": bukrs,
            "GJAHR": fiscal_year,
            "BUZEI": 2,
            "SHKZG": "H",
            "HKONT": ap_gl,
            "ACCOUNT_NAME": CHART_OF_ACCOUNTS[ap_gl]["name"],
            "WRBTR": amount,
            "DMBTR": dmbtr,
            "WAERS": currency,
            "KOSTL": "",
            "LIFNR": vendor["id"],
            "VENDOR_NAME": vendor["name"],
            "SGTXT": f"Payable voucher for {header['XBLNR']}",
            "AUGBL": ""
        }
        bseg_items.extend([line1, line2])
        
        is_cleared = (i % 3 != 0)
        is_blocked = (i % 11 == 0)
        
        subledger_entry = {
            "BUKRS": bukrs,
            "LIFNR": vendor["id"],
            "VENDOR_NAME": vendor["name"],
            "BELNR": belnr,
            "GJAHR": fiscal_year,
            "BLDAT": doc_date.isoformat(),
            "ZFBDT": (doc_date + datetime.timedelta(days=30)).isoformat(),
            "WRBTR": amount,
            "WAERS": currency,
            "ZTERM": vendor["terms"],
            "ZLSPR": "R" if is_blocked else "",
            "BLOCK_REASON": "Price / Quantity Variance" if is_blocked else "None",
            "XBLNR": header["XBLNR"],
            "STATUS": "CLEARED" if is_cleared else "OPEN"
        }
        
        if is_cleared:
            clearing_doc = str(int(belnr) + 5000)
            subledger_entry["AUGBL"] = clearing_doc
            subledger_entry["AUGDT"] = (doc_date + datetime.timedelta(days=14)).isoformat()
            bsak_cleared_items.append(subledger_entry)
        else:
            subledger_entry["AUGBL"] = ""
            subledger_entry["AUGDT"] = ""
            bsik_open_items.append(subledger_entry)

    # 2. Manual Journal Entries (SA)
    for j in range(45):
        doc_seq += 1
        belnr = str(doc_seq)
        bukrs = random.choice(["US01", "EU02", "AP03"])
        currency = COMPANY_CODES[bukrs]["currency"]
        
        day_offset = random.randint(20, 30)
        doc_date = base_date + datetime.timedelta(days=min(day_offset, 29))
        
        is_suspicious = (j in [7, 14, 23, 31])
        if is_suspicious:
            amount = float(random.choice([50000, 100000, 250000, 480000]))
            hour = 23
            user = "EXT_AUDIT_USER"
            is_weekend = True
            header_text = "Urgent Manual MJE Adjustment"
        else:
            amount = round(random.uniform(3500.00, 62000.00), 2)
            hour = random.randint(9, 17)
            user = random.choice(["FIN_ANALYST_1", "SR_ACCT_RTR", "CONTROLLER_02"])
            is_weekend = doc_date.weekday() >= 5
            header_text = "Month-End Expense Accrual Allocation"
            
        rate = 1.0 if currency == "USD" else (0.92 if currency == "EUR" else 83.5)
        dmbtr = round(amount * rate, 2)
        
        header = {
            "BELNR": belnr,
            "BUKRS": bukrs,
            "GJAHR": fiscal_year,
            "BLART": "SA",
            "BLDAT": doc_date.isoformat(),
            "BUDAT": doc_date.isoformat(),
            "CPUTM": f"{hour:02d}:15:00",
            "MONAT": fiscal_period,
            "USNAM": user,
            "WAERS": currency,
            "BKTXT": header_text,
            "XBLNR": f"MJE-{fiscal_year}-{fiscal_period}-{j:03d}",
            "IS_WEEKEND": is_weekend,
            "IS_OFF_HOURS": hour < 6 or hour >= 21
        }
        bkpf_headers.append(header)
        
        dr_gl = "220000" if j % 2 == 0 else "600100"
        cr_gl = "100100" if j % 2 == 0 else "215000"
        
        line1 = {
            "BELNR": belnr,
            "BUKRS": bukrs,
            "GJAHR": fiscal_year,
            "BUZEI": 1,
            "SHKZG": "S",
            "HKONT": dr_gl,
            "ACCOUNT_NAME": CHART_OF_ACCOUNTS[dr_gl]["name"],
            "WRBTR": amount,
            "DMBTR": dmbtr,
            "WAERS": currency,
            "KOSTL": random.choice(COST_CENTERS),
            "LIFNR": "",
            "SGTXT": header_text,
            "AUGBL": ""
        }
        line2 = {
            "BELNR": belnr,
            "BUKRS": bukrs,
            "GJAHR": fiscal_year,
            "BUZEI": 2,
            "SHKZG": "H",
            "HKONT": cr_gl,
            "ACCOUNT_NAME": CHART_OF_ACCOUNTS[cr_gl]["name"],
            "WRBTR": amount,
            "DMBTR": dmbtr,
            "WAERS": currency,
            "KOSTL": "",
            "LIFNR": "",
            "SGTXT": "Offset balancing entry",
            "AUGBL": ""
        }
        bseg_items.extend([line1, line2])

    # 3. NOVELTY INJECTION 1: Injected Circular Wash-Trade Flow (G/L Topology Loop)
    # Circular sequence: 100100 (Cash) -> 215000 (Intercompany) -> 120200 (WIP) -> 220000 (Accruals) -> 100100 (Cash)
    # Routed through 4 consecutive documents by user EXT_AUDIT_USER
    wash_amount = 350000.00
    wash_chain = [
        ("100100", "215000", "Step 1: Intercompany Transfer from Cash"),
        ("215000", "120200", "Step 2: Capitalize to WIP Inventory"),
        ("120200", "220000", "Step 3: Transfer WIP to Accruals"),
        ("220000", "100100", "Step 4: Return Accruals to Operating Cash")
    ]
    for step_idx, (dr_acct, cr_acct, step_desc) in enumerate(wash_chain):
        doc_seq += 1
        belnr = str(doc_seq)
        wash_date = datetime.date(2026, 9, 26) + datetime.timedelta(days=step_idx)
        bkpf_headers.append({
            "BELNR": belnr,
            "BUKRS": "US01",
            "GJAHR": fiscal_year,
            "BLART": "SA",
            "BLDAT": wash_date.isoformat(),
            "BUDAT": wash_date.isoformat(),
            "CPUTM": "23:45:10",
            "MONAT": fiscal_period,
            "USNAM": "EXT_AUDIT_USER",
            "WAERS": "USD",
            "BKTXT": f"WASH-CYCLE: {step_desc}",
            "XBLNR": f"CYCLE-NODE-{step_idx+1}",
            "IS_WEEKEND": True,
            "IS_OFF_HOURS": True,
            "IS_WASH_CYCLE": True
        })
        bseg_items.append({
            "BELNR": belnr,
            "BUKRS": "US01",
            "GJAHR": fiscal_year,
            "BUZEI": 1,
            "SHKZG": "S",
            "HKONT": dr_acct,
            "ACCOUNT_NAME": CHART_OF_ACCOUNTS[dr_acct]["name"],
            "WRBTR": wash_amount,
            "DMBTR": wash_amount,
            "WAERS": "USD",
            "KOSTL": "CC-CORP-FIN",
            "LIFNR": "",
            "SGTXT": step_desc,
            "AUGBL": ""
        })
        bseg_items.append({
            "BELNR": belnr,
            "BUKRS": "US01",
            "GJAHR": fiscal_year,
            "BUZEI": 2,
            "SHKZG": "H",
            "HKONT": cr_acct,
            "ACCOUNT_NAME": CHART_OF_ACCOUNTS[cr_acct]["name"],
            "WRBTR": wash_amount,
            "DMBTR": wash_amount,
            "WAERS": "USD",
            "KOSTL": "",
            "LIFNR": "",
            "SGTXT": f"Offset for {step_desc}",
            "AUGBL": ""
        })

    # 4. NOVELTY INJECTION 2: Combinatorial M x N Procurement & Split Delivery Dataset
    # Real-world scenario: 1 Multi-PO Blanket Order with 3 separate Goods Receipts and 2 Aggregated Supplier Invoices
    combinatorial_reconciliation_cases = [
        {
            "case_id": "RECON-MXN-901",
            "title": "Heraeus High-Purity Fused Silica Split Deliveries (PO 450008812)",
            "vendor_id": "VEND-1001",
            "vendor_name": "Heraeus Quarzglas GmbH",
            "currency": "EUR",
            "po_baseline": {
                "po_number": "450008812",
                "unit_price_po": 420.00,
                "fx_rate_po": 1.08,
                "ordered_qty": 300,
                "total_commitment": 126000.00
            },
            # 3 Goods Receipts (Partial deliveries at plant)
            "goods_receipts": [
                {"gr_number": "50001001", "delivery_date": "2026-09-04", "received_qty": 100, "unit_price": 420.00, "total_value": 42000.00},
                {"gr_number": "50001002", "delivery_date": "2026-09-12", "received_qty": 120, "unit_price": 420.00, "total_value": 50400.00},
                {"gr_number": "50001003", "delivery_date": "2026-09-22", "received_qty": 70,  "unit_price": 420.00, "total_value": 29400.00}
            ],
            # 2 Invoices received from vendor with slight price escalation, freight fee, and FX drift
            "invoices": [
                {
                    "invoice_number": "INV-DE-88912",
                    "invoice_date": "2026-09-15",
                    "billed_qty": 220,  # Covers GR 50001001 (100) + GR 50001002 (120)
                    "unit_price_billed": 435.00, # +$15/unit price variance
                    "subtotal": 95700.00,
                    "freight_surcharge": 1250.00,
                    "fx_rate_posting": 1.11,
                    "total_invoice_amount": 96950.00
                },
                {
                    "invoice_number": "INV-DE-89104",
                    "invoice_date": "2026-09-26",
                    "billed_qty": 75,   # +5 units over-billed vs GR 50001003 (70)
                    "unit_price_billed": 435.00,
                    "subtotal": 32625.00,
                    "freight_surcharge": 600.00,
                    "fx_rate_posting": 1.12,
                    "total_invoice_amount": 33225.00
                }
            ]
        },
        {
            "case_id": "RECON-MXN-902",
            "title": "Air Liquide Industrial Helium & Argon Gas Cylinders (PO 450009450)",
            "vendor_id": "VEND-1003",
            "vendor_name": "Air Liquide Industrial Gases",
            "currency": "USD",
            "po_baseline": {
                "po_number": "450009450",
                "unit_price_po": 185.00,
                "fx_rate_po": 1.0,
                "ordered_qty": 500,
                "total_commitment": 92500.00
            },
            "goods_receipts": [
                {"gr_number": "50002011", "delivery_date": "2026-09-08", "received_qty": 250, "unit_price": 185.00, "total_value": 46250.00},
                {"gr_number": "50002012", "delivery_date": "2026-09-18", "received_qty": 250, "unit_price": 185.00, "total_value": 46250.00}
            ],
            "invoices": [
                {
                    "invoice_number": "INV-US-4410",
                    "invoice_date": "2026-09-24",
                    "billed_qty": 500,
                    "unit_price_billed": 185.00,
                    "subtotal": 92500.00,
                    "freight_surcharge": 2400.00, # Unapproved delivery fuel surcharge
                    "fx_rate_posting": 1.0,
                    "total_invoice_amount": 94900.00
                }
            ]
        }
    ]

    close_tasks = [
        {
            "id": "TASK-101",
            "code": "F-02 / FB50",
            "title": "Subledger AP/AR Cutoff Verification",
            "category": "Pre-Close",
            "owner": "Finance Analyst - RTR",
            "status": "COMPLETED",
            "progress": 100,
            "due_day": "WD -2",
            "variance_flag": False,
            "notes": "AP cutoff executed. All invoices received prior to 25th validated."
        },
        {
            "id": "TASK-102",
            "code": "MRBR / F.19",
            "title": "GR/IR Clearing & Unbilled Goods Receipt Reconciliation",
            "category": "Reconciliation",
            "owner": "SAP FICO Lead",
            "status": "IN_PROGRESS",
            "progress": 78,
            "due_day": "WD -1",
            "variance_flag": True,
            "notes": "4 unbilled POs flagged with price tolerance mismatch > $5,000."
        },
        {
            "id": "TASK-103",
            "code": "AFAB",
            "title": "Fixed Asset Depreciation Posting Run",
            "category": "Asset Accounting",
            "owner": "Asset Accountant",
            "status": "COMPLETED",
            "progress": 100,
            "due_day": "WD 0",
            "variance_flag": False,
            "notes": "Depreciation successfully posted across all manufacturing plant assets."
        },
        {
            "id": "TASK-104",
            "code": "FBS1 / F.81",
            "title": "Operating Accruals & Auto-Reversal Schedule",
            "category": "General Ledger",
            "owner": "Finance Analyst - RTR",
            "status": "IN_PROGRESS",
            "progress": 65,
            "due_day": "WD +1",
            "variance_flag": True,
            "notes": "Awaiting utility consumption meters for APAC facility."
        },
        {
            "id": "TASK-105",
            "code": "FAGL_FCV",
            "title": "Foreign Currency Valuation & Intercompany Revaluation",
            "category": "FX & Treasury",
            "owner": "Corporate Treasury",
            "status": "PENDING",
            "progress": 25,
            "due_day": "WD +2",
            "variance_flag": False,
            "notes": "Closing currency exchange rates uploaded to table TCURR."
        },
        {
            "id": "TASK-106",
            "code": "F.01",
            "title": "Financial Statement Version (FSV) & Trial Balance Review",
            "category": "Reporting",
            "owner": "Finance Controller",
            "status": "PENDING",
            "progress": 0,
            "due_day": "WD +3",
            "variance_flag": False,
            "notes": "Final trial balance generation pending completion of accruals."
        }
    ]

    return {
        "BKPF": bkpf_headers,
        "BSEG": bseg_items,
        "BSIK": bsik_open_items,
        "BSAK": bsak_cleared_items,
        "COA": CHART_OF_ACCOUNTS,
        "VENDORS": VENDORS,
        "COMPANY_CODES": COMPANY_CODES,
        "CLOSE_TASKS": close_tasks,
        "COMBINATORIAL_CASES": combinatorial_reconciliation_cases
    }
