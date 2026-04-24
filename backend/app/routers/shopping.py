import asyncio
from fastapi import APIRouter
from fastapi.responses import Response, StreamingResponse
import io

from ..schemas import CompareRequest, CompareResponse, ExportRequest
from ..services.matcher import compare_product
from ..services.optimizer import optimize
from ..services.export import plan_to_text, plan_to_pdf

router = APIRouter(prefix="/shopping", tags=["shopping"])


@router.post("/compare", response_model=CompareResponse)
async def compare_shopping_list(req: CompareRequest):
    """
    Compare prices for a list of products across all supermarkets and
    calculate the optimal shopping plan (which store to visit for what).
    """
    tasks = [compare_product(item, limit_per_store=5) for item in req.items]
    comparisons = await asyncio.gather(*tasks)

    plan = optimize(list(comparisons), travel_penalty=req.travel_penalty)

    return CompareResponse(
        items=list(comparisons),
        optimal_plan=plan,
        travel_penalty=req.travel_penalty,
    )


@router.post("/export")
async def export_plan(req: ExportRequest):
    """Export an optimal plan as plain text or PDF."""
    if req.format == "pdf":
        pdf_bytes = plan_to_pdf(req.plan, req.list_name)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{req.list_name}.pdf"'},
        )
    text = plan_to_text(req.plan, req.list_name)
    return Response(
        content=text.encode("utf-8"),
        media_type="text/plain; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{req.list_name}.txt"'},
    )
