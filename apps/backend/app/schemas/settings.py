from typing import Literal

from pydantic import BaseModel


class SettingsPatchRequest(BaseModel):
    theme: Literal["light", "dark", "system"] | None = None
    notifications_enabled: bool | None = None
    reduced_motion: bool | None = None
    default_self_report_tag: Literal["rested", "tired", "stressed", "neutral"] | None = None
