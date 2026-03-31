from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import ClientMapping, User
from schemas import ChatbotRequest, ChatbotResponse
from services.excel_service import ensure_excel_exists, get_excel_summary
from utils.auth_utils import get_current_user

router = APIRouter()


@router.post("/chatbot", response_model=ChatbotResponse)
def chatbot_query(
    payload: ChatbotRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mapping = db.query(ClientMapping).filter(ClientMapping.client_id == payload.client_id).first()
    if not mapping:
        raise HTTPException(status_code=404, detail="Client mapping not found")

    if current_user.role == "CA" and mapping.ca_id != current_user.id:
        raise HTTPException(status_code=403, detail="You cannot access this client's data")
    if current_user.role == "CLIENT" and payload.client_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only access your own data")

    client = db.query(User).filter(User.id == payload.client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    excel_path = ensure_excel_exists(mapping.excel_file_path, client.name)
    summary = get_excel_summary(excel_path)
    query_lower = payload.query.lower()

    if "gst" in query_lower:
        answer = (
            f"Net GST payable is {summary['net_gst']:.2f}. "
            f"Input tax is {summary['input_tax']:.2f} and output tax is {summary['output_tax']:.2f}."
        )
    elif "expense" in query_lower:
        answer = f"Total expenses recorded are {summary['total_expenses']:.2f}."
    elif "income" in query_lower or "profit" in query_lower:
        answer = (
            f"Total income is {summary['total_income']:.2f} and "
            f"profit before tax is {summary['profit_before_tax']:.2f}."
        )
    else:
        answer = (
            f"Financial overview: income {summary['total_income']:.2f}, "
            f"expenses {summary['total_expenses']:.2f}, "
            f"profit {summary['profit_before_tax']:.2f}, "
            f"net GST {summary['net_gst']:.2f}."
        )

    return ChatbotResponse(answer=answer, summary=summary)
