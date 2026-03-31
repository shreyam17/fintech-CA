from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from database import get_db
from models import ClientMapping, User
from schemas import (
    ClientDetail,
    ClientSummary,
    ExcelAddRowRequest,
    ExcelMutationResponse,
    ExcelReplaceSheetRequest,
    ExcelUpdateRowRequest,
    UserResponse,
)
from services.excel_service import (
    append_sheet_row,
    delete_sheet_row,
    ensure_excel_exists,
    get_excel_summary,
    read_excel_workbook,
    replace_sheet_rows,
    resolve_excel_path,
    update_sheet_row,
)
from utils.auth_utils import require_role

router = APIRouter()


def get_client_mapping_for_ca(db: Session, ca_id: int, client_id: int) -> tuple[ClientMapping, User]:
    mapping = (
        db.query(ClientMapping)
        .filter(ClientMapping.ca_id == ca_id, ClientMapping.client_id == client_id)
        .first()
    )
    if not mapping:
        raise HTTPException(status_code=404, detail="Client not found")

    client = db.query(User).filter(User.id == mapping.client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client user not found")
    return mapping, client


@router.get("/clients", response_model=list[ClientSummary])
def get_clients(
    current_ca: User = Depends(require_role("CA")),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(ClientMapping, User)
        .join(User, ClientMapping.client_id == User.id)
        .filter(ClientMapping.ca_id == current_ca.id)
        .all()
    )
    return [
        ClientSummary(
            mapping_id=mapping.id,
            client_id=client.id,
            client_name=client.name,
            client_email=client.email,
            excel_file_path=mapping.excel_file_path,
        )
        for mapping, client in rows
    ]


@router.get("/client/{client_id}", response_model=ClientDetail)
def get_client_detail(
    client_id: int,
    current_ca: User = Depends(require_role("CA")),
    db: Session = Depends(get_db),
):
    mapping, client = get_client_mapping_for_ca(db, current_ca.id, client_id)
    excel_path = ensure_excel_exists(mapping.excel_file_path, client.name)
    return ClientDetail(
        mapping_id=mapping.id,
        ca_id=mapping.ca_id,
        client=UserResponse.model_validate(client),
        excel_file_path=mapping.excel_file_path,
        excel_preview=get_excel_summary(excel_path),
        workbook_data=read_excel_workbook(excel_path),
    )


@router.get("/client/{client_id}/excel")
def get_client_excel(
    client_id: int,
    current_ca: User = Depends(require_role("CA")),
    db: Session = Depends(get_db),
):
    mapping, client = get_client_mapping_for_ca(db, current_ca.id, client_id)
    excel_path = ensure_excel_exists(mapping.excel_file_path, client.name)
    return FileResponse(
        path=excel_path,
        filename=resolve_excel_path(mapping.excel_file_path).split("\\")[-1].split("/")[-1],
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )


@router.patch("/client/{client_id}/excel/update-row", response_model=ExcelMutationResponse)
def update_client_excel_row(
    client_id: int,
    payload: ExcelUpdateRowRequest,
    current_ca: User = Depends(require_role("CA")),
    db: Session = Depends(get_db),
):
    mapping, client = get_client_mapping_for_ca(db, current_ca.id, client_id)
    excel_path = ensure_excel_exists(mapping.excel_file_path, client.name)
    try:
        update_sheet_row(excel_path, payload.sheet_name, payload.row_number, payload.values)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ExcelMutationResponse(
        message=f"Updated row {payload.row_number} in {payload.sheet_name}",
        excel_preview=get_excel_summary(excel_path),
        workbook_data=read_excel_workbook(excel_path),
    )


@router.post("/client/{client_id}/excel/add-row", response_model=ExcelMutationResponse)
def add_client_excel_row(
    client_id: int,
    payload: ExcelAddRowRequest,
    current_ca: User = Depends(require_role("CA")),
    db: Session = Depends(get_db),
):
    mapping, client = get_client_mapping_for_ca(db, current_ca.id, client_id)
    excel_path = ensure_excel_exists(mapping.excel_file_path, client.name)
    try:
        append_sheet_row(excel_path, payload.sheet_name, payload.values)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ExcelMutationResponse(
        message=f"Added new row to {payload.sheet_name}",
        excel_preview=get_excel_summary(excel_path),
        workbook_data=read_excel_workbook(excel_path),
    )


@router.put("/client/{client_id}/excel/replace-sheet", response_model=ExcelMutationResponse)
def replace_client_excel_sheet(
    client_id: int,
    payload: ExcelReplaceSheetRequest,
    current_ca: User = Depends(require_role("CA")),
    db: Session = Depends(get_db),
):
    mapping, client = get_client_mapping_for_ca(db, current_ca.id, client_id)
    excel_path = ensure_excel_exists(mapping.excel_file_path, client.name)
    try:
        replace_sheet_rows(excel_path, payload.sheet_name, [row.values for row in payload.rows])
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ExcelMutationResponse(
        message=f"Replaced all rows in {payload.sheet_name}",
        excel_preview=get_excel_summary(excel_path),
        workbook_data=read_excel_workbook(excel_path),
    )


@router.delete("/client/{client_id}/excel/delete-row", response_model=ExcelMutationResponse)
def delete_client_excel_row(
    client_id: int,
    sheet_name: str = Query(..., pattern="^(Expenses|Income|GST)$"),
    row_number: int = Query(..., ge=2),
    current_ca: User = Depends(require_role("CA")),
    db: Session = Depends(get_db),
):
    mapping, client = get_client_mapping_for_ca(db, current_ca.id, client_id)
    excel_path = ensure_excel_exists(mapping.excel_file_path, client.name)
    try:
        delete_sheet_row(excel_path, sheet_name, row_number)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ExcelMutationResponse(
        message=f"Deleted row {row_number} from {sheet_name}",
        excel_preview=get_excel_summary(excel_path),
        workbook_data=read_excel_workbook(excel_path),
    )
