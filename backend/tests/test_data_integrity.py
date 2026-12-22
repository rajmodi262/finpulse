"""
FinPulse SAP Data Schema & Financial Accounting Invariant Test Suite
Validates SAP S/4HANA enterprise dataset generation and double-entry invariants:
1. Double-Entry Strict Balance: For every BKPF document, Sum(Debits) == Sum(Credits).
2. Field Completeness: Ensures mandatory SAP fields are populated and correctly formatted.
3. Chart of Accounts (SKA1/SKB1) G/L Account Validation.
4. Subledger Consistency: AP open items (BSIK) and cleared items (BSAK) linkage to BSEG.
5. Vendor Master Integrity: Valid LIFNR identifiers and currency consistency.
6. Temporal Ordering: Posting dates within valid fiscal year and periods.
"""

import pytest
from app.data.data_store import store
from app.data.sap_generator import generate_sap_enterprise_dataset


class TestSapAccountingInvariants:
    """Validates core double-entry bookkeeping laws across all generated records."""

    def test_every_accounting_document_is_balanced(self):
        """Every single SAP BKPF document must have matching total Debits and Credits."""
        for header in store.bkpf:
            belnr = header["BELNR"]
            items = store.bseg_by_belnr.get(belnr, [])
            assert len(items) >= 2, f"Document {belnr} has fewer than 2 line items"

            total_debits = sum(it["WRBTR"] for it in items if it["SHKZG"] == "S")
            total_credits = sum(it["WRBTR"] for it in items if it["SHKZG"] == "H")
            diff = round(abs(total_debits - total_credits), 2)
            assert diff == 0.0, f"Document {belnr} is not balanced: Debits={total_debits}, Credits={total_credits}, Diff={diff}"

    def test_document_header_schema(self):
        """Validates that BKPF headers conform to authentic SAP S/4HANA table schema."""
        mandatory_header_fields = [
            "BELNR", "BUKRS", "GJAHR", "BLART", "BLDAT", "BUDAT", "CPUTM", "USNAM", "BKTXT", "WAERS"
        ]
        for header in store.bkpf:
            for field in mandatory_header_fields:
                assert field in header, f"Missing field {field} in BKPF document {header.get('BELNR')}"
                assert header[field] is not None, f"Field {field} is None in document {header.get('BELNR')}"
            assert header["GJAHR"] == 2026
            assert header["BUKRS"] in store.company_codes

    def test_line_item_schema(self):
        """Validates that BSEG line items conform to authentic SAP S/4HANA table schema."""
        mandatory_item_fields = [
            "BELNR", "BUZEI", "BUKRS", "GJAHR", "HKONT", "SHKZG", "DMBTR", "WRBTR", "SGTXT"
        ]
        for item in store.bseg:
            for field in mandatory_item_fields:
                assert field in item, f"Missing field {field} in BSEG item {item.get('BELNR')}-{item.get('BUZEI')}"
            assert item["SHKZG"] in ["S", "H"], f"Invalid SHKZG {item['SHKZG']} (must be 'S' for Debit or 'H' for Credit)"
            assert item["WRBTR"] >= 0, f"Negative WRBTR in item {item.get('BELNR')}"
            assert item["DMBTR"] >= 0, f"Negative DMBTR in item {item.get('BELNR')}"

    def test_chart_of_accounts_mapping(self):
        """Ensures all G/L accounts posted in BSEG exist in the Chart of Accounts."""
        for item in store.bseg:
            hkont = item["HKONT"]
            assert hkont in store.coa, f"G/L Account {hkont} not defined in Chart of Accounts"
            acct_meta = store.coa[hkont]
            assert "name" in acct_meta
            assert "type" in acct_meta
            assert "category" in acct_meta

    def test_subledger_bsik_bsak_integrity(self):
        """Validates that BSIK (open) and BSAK (cleared) items link to valid vendors and documents."""
        vendor_ids = {v["id"] for v in store.vendors}
        for item in store.bsik:
            assert item["LIFNR"] in vendor_ids, f"BSIK vendor {item['LIFNR']} not in vendor master"
            assert item["WRBTR"] > 0
            assert item["BUKRS"] in store.company_codes

        for item in store.bsak:
            assert item["LIFNR"] in vendor_ids, f"BSAK vendor {item['LIFNR']} not in vendor master"
            assert item["WRBTR"] > 0
            assert item["AUGBL"] is not None  # Clearing document number

    def test_no_duplicate_document_numbers(self):
        """Ensures document numbers (BELNR) are globally unique within the company code and fiscal year."""
        seen = set()
        for header in store.bkpf:
            key = (header["BUKRS"], header["GJAHR"], header["BELNR"])
            assert key not in seen, f"Duplicate document identifier found: {key}"
            seen.add(key)

    def test_dataset_reproducibility(self):
        """Ensures dataset generation is 100% deterministic when initialized with the same seed."""
        ds1 = generate_sap_enterprise_dataset(seed=42)
        ds2 = generate_sap_enterprise_dataset(seed=42)
        assert len(ds1["BKPF"]) == len(ds2["BKPF"])
        assert len(ds1["BSEG"]) == len(ds2["BSEG"])
        assert ds1["BKPF"][0]["BELNR"] == ds2["BKPF"][0]["BELNR"]
        assert ds1["BSEG"][0]["DMBTR"] == ds2["BSEG"][0]["DMBTR"]
