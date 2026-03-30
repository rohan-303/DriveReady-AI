from pydantic import BaseModel


class ExplanationGenerateRequest(BaseModel):
    session_id: str
