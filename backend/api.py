"""工作台 API。开发服务器和本地演示共用这些路由。"""

from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel


router = APIRouter(prefix="/api")


class Health(BaseModel):
    status: Literal["ok"]


@router.get("/health", response_model=Health)
def health() -> Health:
    """检查当前 API 进程是否可用。"""
    return Health(status="ok")
