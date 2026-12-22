"""
FinPulse Corporate Excel Service:
Generates multi-tab, beautifully styled executive Microsoft Excel workbooks:
- Tab 1: Executive RTR Summary
- Tab 2: Subledger vs GL Reconciliation Exceptions
- Tab 3: SOX Audit & Anomaly Register
- Tab 4: Period-End Close Checklist & Tracker
Uses OpenPyXL with professional styling (corporate navy palettes, borders, currency formats).
"""

import io
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from app.services.reconciliation import perform_subledger_reconciliation
from app.services.anomaly_detection import detect_ml_anomalies, analyze_benfords_law
from app.services.close_tracker import get_close_status

def generate_corporate_audit_workbook() -> io.BytesIO:
    wb = Workbook()
    
    # ------------------ STYLES ------------------
    header_fill = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid") # Slate-800
    accent_fill = PatternFill(start_color="0F766E", end_color="0F766E", fill_type="solid") # Teal-700
    stripe_fill = PatternFill(start_color="F8FAFC", end_color="F8FAFC", fill_type="solid") # Slate-50
    alert_fill = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")  # Red-100
    
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    title_font = Font(name="Calibri", size=16, bold=True, color="0F172A")
    subtitle_font = Font(name="Calibri", size=10, italic=True, color="64748B")
    bold_font = Font(name="Calibri", size=11, bold=True)
    normal_font = Font(name="Calibri", size=11)
    
    thin_border = Border(
        left=Side(style='thin', color='CBD5E1'),
        right=Side(style='thin', color='CBD5E1'),
        top=Side(style='thin', color='CBD5E1'),
        bottom=Side(style='thin', color='CBD5E1')
    )
    
    # ------------------ TAB 1: EXECUTIVE SUMMARY ------------------
    ws1 = wb.active
    ws1.title = "Executive Summary"
    ws1.views.sheetView[0].showGridLines = True
    
    recon = perform_subledger_reconciliation()
    close_info = get_close_status()
    benford = analyze_benfords_law()
    
    ws1["A1"] = "FINPULSE - ENTERPRISE SAP S/4HANA RTR EXECUTIVE REPORT"
    ws1["A1"].font = title_font
    ws1["A2"] = f"Fiscal Period 09 - 2026 Close Cycle | Generated: Automated System"
    ws1["A2"].font = subtitle_font
    
    kpis = [
        ("Trade AP GL Balance (HKONT 210000)", f"${recon['total_gl_balance']:,.2f}"),
        ("Subledger Open Payable Items (BSIK)", f"${recon['total_subledger_open']:,.2f}"),
        ("Subledger Cleared Invoices (BSAK)", f"${recon['total_subledger_cleared']:,.2f}"),
        ("Total Net Variance / Exceptions", f"${recon['variance_amount']:,.2f}"),
        ("Reconciliation Line Match Rate", f"{recon['match_rate_percent']}%"),
        ("Period-End Close Milestone Progress", f"{close_info['overall_progress_pct']}% Complete"),
        ("Benford's Law Chi-Square Statistic", f"{benford['chi_square_stat']} (p-val: {benford['p_value']})"),
        ("Benford Conformity Verdict", benford['audit_verdict'])
    ]
    
    ws1.append([])
    ws1.append(["Key Metric / Financial KPI", "Value / Status"])
    ws1.row_dimensions[4].height = 24
    for col in [1, 2]:
        cell = ws1.cell(row=4, column=col)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(vertical="center", horizontal="left")
        
    for r_idx, (kpi, val) in enumerate(kpis, start=5):
        ws1.append([kpi, val])
        ws1.cell(row=r_idx, column=1).font = bold_font
        ws1.cell(row=r_idx, column=2).font = normal_font
        for c in [1, 2]:
            ws1.cell(row=r_idx, column=c).border = thin_border
            if r_idx % 2 == 0:
                ws1.cell(row=r_idx, column=c).fill = stripe_fill
                
    ws1.column_dimensions['A'].width = 45
    ws1.column_dimensions['B'].width = 50

    # ------------------ TAB 2: RECONCILIATION EXCEPTIONS ------------------
    ws2 = wb.create_sheet(title="Reconciliation Exceptions")
    ws2.views.sheetView[0].showGridLines = True
    
    headers_ws2 = ["Document No", "Vendor ID", "Vendor Name", "Amount", "Currency", "Co Code", "Variance Type", "Risk Level", "Recommended Action"]
    ws2.append(headers_ws2)
    ws2.row_dimensions[1].height = 24
    for col_idx in range(1, len(headers_ws2) + 1):
        cell = ws2.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(vertical="center", horizontal="center")
        
    for r_idx, exc in enumerate(recon["exceptions"], start=2):
        ws2.append([
            exc["doc_no"],
            exc["vendor_id"],
            exc["vendor_name"],
            exc["amount"],
            exc["currency"],
            exc["company_code"],
            exc["variance_type"],
            exc["risk_level"],
            exc["recommended_action"]
        ])
        for c in range(1, len(headers_ws2) + 1):
            cell = ws2.cell(row=r_idx, column=c)
            cell.border = thin_border
            cell.font = normal_font
            if c == 4:
                cell.number_format = "$#,##0.00"
            if exc["risk_level"] == "HIGH":
                cell.fill = alert_fill
                
    for col_idx, h in enumerate(headers_ws2, 1):
        ws2.column_dimensions[get_column_letter(col_idx)].width = max(len(h) + 6, 18)

    # ------------------ TAB 3: SOX AUDIT ANOMALIES ------------------
    ws3 = wb.create_sheet(title="SOX Audit Register")
    ws3.views.sheetView[0].showGridLines = True
    
    anomalies = detect_ml_anomalies()
    headers_ws3 = ["Doc No", "Doc Type", "Posting Date", "User ID", "GL Account", "Account Name", "Amount", "Risk Severity", "Anomaly Score", "Trigger Reasons"]
    ws3.append(headers_ws3)
    ws3.row_dimensions[1].height = 24
    for col_idx in range(1, len(headers_ws3) + 1):
        cell = ws3.cell(row=1, column=col_idx)
        cell.fill = accent_fill
        cell.font = header_font
        cell.alignment = Alignment(vertical="center", horizontal="center")
        
    for r_idx, anom in enumerate(anomalies, start=2):
        ws3.append([
            anom["belnr"],
            anom["blart"],
            anom["posting_date"],
            anom["user"],
            anom["hkont"],
            anom["account_name"],
            anom["amount"],
            anom["risk_severity"],
            anom.get("ml_anomaly_score", 0.0),
            "; ".join(anom.get("risk_triggers", []))
        ])
        for c in range(1, len(headers_ws3) + 1):
            cell = ws3.cell(row=r_idx, column=c)
            cell.border = thin_border
            cell.font = normal_font
            if c == 7:
                cell.number_format = "$#,##0.00"
            if anom["risk_severity"] == "HIGH":
                cell.fill = alert_fill
                
    for col_idx, h in enumerate(headers_ws3, 1):
        ws3.column_dimensions[get_column_letter(col_idx)].width = max(len(h) + 6, 20)

    # ------------------ TAB 4: CLOSE TRACKER ------------------
    ws4 = wb.create_sheet(title="Month-End Close Tracker")
    ws4.views.sheetView[0].showGridLines = True
    
    headers_ws4 = ["Task ID", "SAP T-Code", "Title", "Category", "Assigned Owner", "Status", "Progress %", "Schedule", "Notes / Blockers"]
    ws4.append(headers_ws4)
    ws4.row_dimensions[1].height = 24
    for col_idx in range(1, len(headers_ws4) + 1):
        cell = ws4.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(vertical="center", horizontal="center")
        
    for r_idx, task in enumerate(close_info["tasks"], start=2):
        ws4.append([
            task["id"],
            task["code"],
            task["title"],
            task["category"],
            task["owner"],
            task["status"],
            f"{task['progress']}%",
            task["due_day"],
            task["notes"]
        ])
        for c in range(1, len(headers_ws4) + 1):
            cell = ws4.cell(row=r_idx, column=c)
            cell.border = thin_border
            cell.font = normal_font
            if task["status"] == "COMPLETED":
                cell.font = Font(name="Calibri", size=11, color="047857") # Emerald
            elif task.get("variance_flag"):
                cell.fill = alert_fill
                
    for col_idx, h in enumerate(headers_ws4, 1):
        ws4.column_dimensions[get_column_letter(col_idx)].width = max(len(h) + 6, 22)
        
    stream = io.BytesIO()
    wb.save(stream)
    stream.seek(0)
    return stream
