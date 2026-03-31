from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from database import Base


class ClientMapping(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    ca_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    client_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    excel_file_path = Column(String(255), nullable=False)

    ca = relationship("User", foreign_keys=[ca_id])
    client = relationship("User", foreign_keys=[client_id])
