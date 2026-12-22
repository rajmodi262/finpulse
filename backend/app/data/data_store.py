"""
FinPulse Data Store:
Loads, indexes, and provides fast query access to the SAP FICO data tables.
Supports dynamic filtering by Company Code, Document Type, Fiscal Period, and Date range.
"""

from typing import Dict, List, Any, Optional
from app.data.sap_generator import generate_sap_enterprise_dataset

class DataStore:
    def __init__(self):
        self.reload()
        
    def reload(self, seed: int = 42):
        self.raw_data = generate_sap_enterprise_dataset(seed)
        self.bkpf = self.raw_data["BKPF"]
        self.bseg = self.raw_data["BSEG"]
        self.bsik = self.raw_data["BSIK"]
        self.bsak = self.raw_data["BSAK"]
        self.coa = self.raw_data["COA"]
        self.vendors = self.raw_data["VENDORS"]
        self.company_codes = self.raw_data["COMPANY_CODES"]
        self.close_tasks = self.raw_data["CLOSE_TASKS"]
        self.combinatorial_cases = self.raw_data.get("COMBINATORIAL_CASES", [])
        
        # Build indexes for fast lookups
        self.bkpf_by_belnr = {doc["BELNR"]: doc for doc in self.bkpf}
        self.bseg_by_belnr: Dict[str, List[Dict[str, Any]]] = {}
        for item in self.bseg:
            belnr = item["BELNR"]
            if belnr not in self.bseg_by_belnr:
                self.bseg_by_belnr[belnr] = []
            self.bseg_by_belnr[belnr].append(item)

    def get_document(self, belnr: str) -> Optional[Dict[str, Any]]:
        header = self.bkpf_by_belnr.get(belnr)
        if not header:
            return None
        items = self.bseg_by_belnr.get(belnr, [])
        return {
            "header": header,
            "items": items,
            "total_debit": sum(it["WRBTR"] for it in items if it["SHKZG"] == "S"),
            "total_credit": sum(it["WRBTR"] for it in items if it["SHKZG"] == "H"),
            "is_balanced": round(sum(it["WRBTR"] if it["SHKZG"] == "S" else -it["WRBTR"] for it in items), 2) == 0.0
        }

    def filter_documents(self, bukrs: Optional[str] = None, blart: Optional[str] = None, search: Optional[str] = None) -> List[Dict[str, Any]]:
        results = []
        for header in self.bkpf:
            if bukrs and bukrs != "ALL" and header["BUKRS"] != bukrs:
                continue
            if blart and blart != "ALL" and header["BLART"] != blart:
                continue
            if search:
                term = search.lower()
                matched = (
                    term in header["BELNR"].lower() or 
                    term in header["BKTXT"].lower() or 
                    term in header["XBLNR"].lower() or 
                    term in header["USNAM"].lower()
                )
                if not matched:
                    continue
            results.append(header)
        return results

store = DataStore()
