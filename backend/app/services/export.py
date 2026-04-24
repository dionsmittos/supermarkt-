"""Export shopping plans as plain text or PDF."""
import io
from datetime import datetime

from ..schemas import OptimalPlan


def plan_to_text(plan: OptimalPlan, list_name: str = "Boodschappenlijst") -> str:
    lines = [
        f"{'=' * 50}",
        f"  {list_name}",
        f"  {datetime.now().strftime('%d-%m-%Y %H:%M')}",
        f"{'=' * 50}",
        "",
    ]
    for stop in plan.stops:
        lines.append(f">> {stop.supermarket_name}")
        for product in stop.products:
            unit = f" ({product.unit})" if product.unit else ""
            sale = " [AANBIEDING]" if product.on_sale else ""
            lines.append(f"   • {product.name}{unit}  €{product.price:.2f}{sale}")
        lines.append(f"   Subtotaal: €{stop.subtotal:.2f}")
        lines.append("")

    lines += [
        f"{'─' * 50}",
        f"Subtotaal boodschappen:  €{plan.subtotal:.2f}",
    ]
    if plan.travel_cost > 0:
        lines.append(f"Reiskosten ({len(plan.stops) - 1}x extra stop):   €{plan.travel_cost:.2f}")
    lines += [
        f"TOTAAL:                  €{plan.total:.2f}",
        "",
        f"Besparing t.o.v. duurste winkel: €{plan.savings_vs_single_most_expensive:.2f}",
    ]
    return "\n".join(lines)


def plan_to_pdf(plan: OptimalPlan, list_name: str = "Boodschappenlijst") -> bytes:
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import cm
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
    from reportlab.lib.enums import TA_CENTER

    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm,
                             topMargin=2 * cm, bottomMargin=2 * cm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("title", parent=styles["Title"], textColor=colors.HexColor("#0072CE"),
                                  fontSize=20, spaceAfter=4)
    heading_style = ParagraphStyle("heading", parent=styles["Heading2"],
                                    textColor=colors.HexColor("#004F9E"), spaceBefore=12, spaceAfter=4)
    body = styles["Normal"]
    small = ParagraphStyle("small", parent=body, fontSize=9, textColor=colors.grey)

    story = [
        Paragraph(list_name, title_style),
        Paragraph(datetime.now().strftime("%d-%m-%Y %H:%M"), small),
        Spacer(1, 0.4 * cm),
        HRFlowable(width="100%", color=colors.HexColor("#0072CE"), thickness=1.5),
        Spacer(1, 0.3 * cm),
    ]

    for stop in plan.stops:
        story.append(Paragraph(f"🛒  {stop.supermarket_name}", heading_style))
        table_data = [["Product", "Hoeveelheid", "Prijs"]]
        for p in stop.products:
            sale_marker = " ★" if p.on_sale else ""
            table_data.append([p.name + sale_marker, p.unit or "–", f"€{p.price:.2f}"])
        table_data.append(["", "Subtotaal", f"€{stop.subtotal:.2f}"])

        t = Table(table_data, colWidths=[9 * cm, 3.5 * cm, 3 * cm])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E8F0FB")),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 10),
            ("ALIGN", (2, 0), (2, -1), "RIGHT"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -2), [colors.white, colors.HexColor("#F9F9F9")]),
            ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
            ("LINEABOVE", (0, -1), (-1, -1), 0.5, colors.grey),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.lightgrey),
            ("INNERGRID", (0, 0), (-1, -1), 0.25, colors.lightgrey),
            ("LEFTPADDING", (0, 0), (-1, -1), 6),
            ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ]))
        story += [t, Spacer(1, 0.4 * cm)]

    story.append(HRFlowable(width="100%", color=colors.lightgrey, thickness=0.5))

    summary_data = [
        ["Subtotaal boodschappen", f"€{plan.subtotal:.2f}"],
    ]
    if plan.travel_cost > 0:
        summary_data.append([f"Reiskosten ({len(plan.stops) - 1}× extra stop)", f"€{plan.travel_cost:.2f}"])
    summary_data.append(["TOTAAL", f"€{plan.total:.2f}"])
    summary_data.append(["Besparing t.o.v. duurste winkel", f"€{plan.savings_vs_single_most_expensive:.2f}"])

    st = Table(summary_data, colWidths=[11 * cm, 4.5 * cm])
    st.setStyle(TableStyle([
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("FONTNAME", (0, -2), (-1, -2), "Helvetica-Bold"),
        ("FONTSIZE", (0, -2), (-1, -2), 11),
        ("TEXTCOLOR", (0, -1), (-1, -1), colors.HexColor("#2E7D32")),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("LINEABOVE", (0, -2), (-1, -2), 1, colors.black),
    ]))
    story += [Spacer(1, 0.3 * cm), st]

    doc.build(story)
    return buf.getvalue()
