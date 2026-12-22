from app.services.reconciliation import perform_subledger_reconciliation
from app.services.anomaly_detection import analyze_benfords_law, detect_ml_anomalies
from app.services.excel_service import generate_corporate_audit_workbook
from app.services.query_engine import parse_and_execute_query

r = perform_subledger_reconciliation()
b = analyze_benfords_law()
a = detect_ml_anomalies()
wb = generate_corporate_audit_workbook()
q1 = parse_and_execute_query("show blocked invoices")
q2 = parse_and_execute_query("show high risk anomalies")

print("Reconciliation matches:", r["matched_count"], "exceptions:", r["exception_count"])
print("Benford chi2:", b["chi_square_stat"], "p_value:", b["p_value"])
print("ML anomalies count:", len(a))
print("Excel workbook bytes:", wb.getbuffer().nbytes)
print("NLP query 1 intent:", q1["intent"], "results count:", len(q1["result"]))
print("NLP query 2 intent:", q2["intent"], "results count:", len(q2["result"]))
print("ALL BACKEND SERVICES VALIDATED SUCCESSFULLY!")
