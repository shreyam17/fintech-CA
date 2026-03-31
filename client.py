from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from database import get_db
from models import ClientMapping, User
from schemas import ClientDashboardResponse, UserResponse
from services.excel_service import (
    ensure_excel_exists,
    get_excel_summary,
    read_excel_workbook,
    resolve_excel_path,
)
from utils.auth_utils import require_role

router = APIRouter()


@router.get("/dashboard", response_model=ClientDashboardResponse)
def client_dashboard(
    current_client: User = Depends(require_role("CLIENT")),
    db: Session = Depends(get_db),
):
    mapping = db.query(ClientMapping).filter(ClientMapping.client_id == current_client.id).first()

    assigned_ca = None
    excel_path = None
    excel_preview = None
    workbook_data = None

    if mapping:
        ca_user = db.query(User).filter(User.id == mapping.ca_id).first()
        if ca_user:
            assigned_ca = UserResponse.model_validate(ca_user)
        excel_path = mapping.excel_file_path
        absolute_path = ensure_excel_exists(excel_path, current_client.name)
        excel_preview = get_excel_summary(absolute_path)
        workbook_data = read_excel_workbook(absolute_path)

    return ClientDashboardResponse(
        user=UserResponse.model_validate(current_client),
        assigned_ca=assigned_ca,
        excel_file_path=excel_path,
        pdf_preview_url="/sample-statement.pdf",
        excel_preview=excel_preview,
        workbook_data=workbook_data,
    )


@router.get("/excel")
def client_excel(
    current_client: User = Depends(require_role("CLIENT")),
    db: Session = Depends(get_db),
):
    mapping = db.query(ClientMapping).filter(ClientMapping.client_id == current_client.id).first()
    if not mapping:
        raise HTTPException(status_code=404, detail="Financial sheet not found")

    absolute_path = ensure_excel_exists(mapping.excel_file_path, current_client.name)
    return FileResponse(
        path=absolute_path,
        filename=resolve_excel_path(mapping.excel_file_path).split("\\")[-1].split("/")[-1],
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )
