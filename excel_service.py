import os
from typing import Any

import pandas as pd
from openpyxl import Workbook, load_workbook

from config import get_settings

settings = get_settings()

ALLOWED_SHEETS: dict[str, list[str]] = {
    "Expenses": ["Category", "Amount"],
    "Income": ["Source", "Amount"],
    "GST": ["Input Tax", "Output Tax", "Net GST"],
}


def resolve_excel_path(file_path: str) -> str:
    if os.path.isabs(file_path):
        return file_path
    return os.path.normpath(os.path.join(settings.data_dir, os.path.basename(file_path)))


def create_sample_excel(file_path: str, client_name: str) -> None:
    absolute_path = resolve_excel_path(file_path)
    os.makedirs(os.path.dirname(absolute_path), exist_ok=True)

    workbook = Workbook()

    expenses_sheet = workbook.active
    expenses_sheet.title = "Expenses"
    expenses_sheet.append(["Category", "Amount"])
    expenses_sheet.append(["Rent", 15000])
    expenses_sheet.append(["Travel", 4500])
    expenses_sheet.append(["Utilities", 3200])

    income_sheet = workbook.create_sheet("Income")
    income_sheet.append(["Source", "Amount"])
    income_sheet.append(["Consulting", 80000])
    income_sheet.append(["Services", 25000])

    gst_sheet = workbook.create_sheet("GST")
    gst_sheet.append(["Input Tax", "Output Tax", "Net GST"])
    gst_sheet.append([5000, 8000, 3000])

    profile_sheet = workbook.create_sheet("Profile")
    profile_sheet.append(["Field", "Value"])
    profile_sheet.append(["Client Name", client_name])
    profile_sheet.append(["Created By", "Fintech CA Platform"])

    workbook.save(absolute_path)


def ensure_excel_exists(file_path: str, client_name: str) -> str:
    absolute_path = resolve_excel_path(file_path)
    if not os.path.exists(absolute_path):
        create_sample_excel(absolute_path, client_name)
    return absolute_path


def read_excel_workbook(file_path: str) -> dict[str, list[dict[str, Any]]]:
    absolute_path = resolve_excel_path(file_path)
    workbook = pd.read_excel(absolute_path, sheet_name=None)
    parsed: dict[str, list[dict[str, Any]]] = {}
    for sheet_name, dataframe in workbook.items():
        parsed[sheet_name] = dataframe.fillna("").to_dict(orient="records")
    return parsed


def get_excel_summary(file_path: str) -> dict[str, float]:
    workbook_data = read_excel_workbook(file_path)

    total_expenses = sum(
        float(row.get("Amount", 0) or 0) for row in workbook_data.get("Expenses", [])
    )
    total_income = sum(
        float(row.get("Amount", 0) or 0) for row in workbook_data.get("Income", [])
    )

    gst_rows = workbook_data.get("GST", [])
    gst_row = gst_rows[0] if gst_rows else {}
    input_tax = float(gst_row.get("Input Tax", 0) or 0)
    output_tax = float(gst_row.get("Output Tax", 0) or 0)
    net_gst = float(gst_row.get("Net GST", output_tax - input_tax) or 0)

    return {
        "total_expenses": total_expenses,
        "total_income": total_income,
        "profit_before_tax": total_income - total_expenses,
        "input_tax": input_tax,
        "output_tax": output_tax,
        "net_gst": net_gst,
    }


def _validate_sheet_name(sheet_name: str) -> list[str]:
    headers = ALLOWED_SHEETS.get(sheet_name)
    if not headers:
        raise ValueError(f"Unsupported sheet '{sheet_name}'")
    return headers


def _normalize_row(headers: list[str], values: dict[str, Any]) -> list[Any]:
    return [values.get(header) for header in headers]


def _recalculate_gst_sheet(workbook) -> None:
    if "GST" not in workbook.sheetnames:
        return
    sheet = workbook["GST"]
    if sheet.max_row < 2:
        return
    input_tax = float(sheet["A2"].value or 0)
    output_tax = float(sheet["B2"].value or 0)
    sheet["C2"] = output_tax - input_tax


def replace_sheet_rows(file_path: str, sheet_name: str, rows: list[dict[str, Any]]) -> None:
    absolute_path = resolve_excel_path(file_path)
    headers = _validate_sheet_name(sheet_name)
    workbook = load_workbook(absolute_path)
    if sheet_name not in workbook.sheetnames:
        raise ValueError(f"Sheet '{sheet_name}' not found")
    sheet = workbook[sheet_name]
    if sheet.max_row > 1:
        sheet.delete_rows(2, sheet.max_row - 1)
    for row in rows:
        sheet.append(_normalize_row(headers, row))
    if sheet_name == "GST":
        _recalculate_gst_sheet(workbook)
    workbook.save(absolute_path)


def update_sheet_row(file_path: str, sheet_name: str, row_number: int, values: dict[str, Any]) -> None:
    absolute_path = resolve_excel_path(file_path)
    headers = _validate_sheet_name(sheet_name)
    workbook = load_workbook(absolute_path)
    if sheet_name not in workbook.sheetnames:
        raise ValueError(f"Sheet '{sheet_name}' not found")
    sheet = workbook[sheet_name]
    if row_number > sheet.max_row:
        raise ValueError("Row number does not exist")
    column_map = {header: index + 1 for index, header in enumerate(headers)}
    for key, value in values.items():
        if key not in column_map:
            raise ValueError(f"Invalid column '{key}' for sheet '{sheet_name}'")
        sheet.cell(row=row_number, column=column_map[key], value=value)
    if sheet_name == "GST":
        _recalculate_gst_sheet(workbook)
    workbook.save(absolute_path)


def append_sheet_row(file_path: str, sheet_name: str, values: dict[str, Any]) -> None:
    absolute_path = resolve_excel_path(file_path)
    headers = _validate_sheet_name(sheet_name)
    workbook = load_workbook(absolute_path)
    if sheet_name not in workbook.sheetnames:
        raise ValueError(f"Sheet '{sheet_name}' not found")
    workbook[sheet_name].append(_normalize_row(headers, values))
    if sheet_name == "GST":
        _recalculate_gst_sheet(workbook)
    workbook.save(absolute_path)


def delete_sheet_row(file_path: str, sheet_name: str, row_number: int) -> None:
    absolute_path = resolve_excel_path(file_path)
    _validate_sheet_name(sheet_name)
    workbook = load_workbook(absolute_path)
    if sheet_name not in workbook.sheetnames:
        raise ValueError(f"Sheet '{sheet_name}' not found")
    sheet = workbook[sheet_name]
    if row_number < 2:
        raise ValueError("Header row cannot be deleted")
    if row_number > sheet.max_row:
        raise ValueError("Row number does not exist")
    sheet.delete_rows(row_number, 1)
    if sheet_name == "GST":
        _recalculate_gst_sheet(workbook)
    workbook.save(absolute_path)
