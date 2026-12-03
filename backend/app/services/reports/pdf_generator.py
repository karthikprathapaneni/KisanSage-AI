import os
import uuid
import datetime
from pathlib import Path
from typing import Dict, Any, Optional
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage, HRFlowable
from reportlab.lib.units import inch

from backend.app.core.config import settings

class CropReportGenerator:
    @staticmethod
    def generate_crop_health_report(
        observation: Dict[str, Any],
        farm: Optional[Dict[str, Any]] = None,
        crop: Optional[Dict[str, Any]] = None,
        image_path: Optional[Path] = None
    ) -> Path:
        """
        Builds a comprehensive, university-grade Crop Health Advisory Report in PDF format.
        """
        report_id = f"KSR-{datetime.datetime.utcnow().strftime('%Y%m%d-%H%M%S')}-{uuid.uuid4().hex[:4].upper()}"
        filename = f"{report_id}.pdf"
        output_path = settings.REPORTS_DIR / filename
        settings.REPORTS_DIR.mkdir(parents=True, exist_ok=True)
        
        doc = SimpleDocTemplate(
            str(output_path),
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )
        
        styles = getSampleStyleSheet()
        
        # Custom styles
        title_style = ParagraphStyle(
            'ReportTitle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=22,
            leading=26,
            textColor=colors.HexColor('#14532d'),  # Forest green
            alignment=0
        )
        subtitle_style = ParagraphStyle(
            'ReportSubtitle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=13,
            textColor=colors.HexColor('#4b5563')
        )
        section_heading = ParagraphStyle(
            'SectionHeading',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=13,
            leading=17,
            textColor=colors.HexColor('#166534'),
            spaceBefore=10,
            spaceAfter=4
        )
        body_style = ParagraphStyle(
            'ReportBody',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9.5,
            leading=13.5,
            textColor=colors.HexColor('#1f2937')
        )
        bold_label = ParagraphStyle(
            'BoldLabel',
            parent=body_style,
            fontName='Helvetica-Bold',
            textColor=colors.HexColor('#111827')
        )
        alert_style = ParagraphStyle(
            'AlertStyle',
            parent=body_style,
            fontName='Helvetica-Bold',
            textColor=colors.HexColor('#b91c1c')
        )
        disclaimer_style = ParagraphStyle(
            'DisclaimerStyle',
            parent=body_style,
            fontName='Helvetica-Oblique',
            fontSize=8,
            leading=10.5,
            textColor=colors.HexColor('#6b7280')
        )

        elements = []
        
        # Header Banner Table
        header_data = [
            [
                Paragraph("<b>KISANSAGE AI</b><br/><font size=8 color='#15803d'>INTELLIGENT PRECISION AGRICULTURE & ADVISORY SYSTEM</font>", title_style),
                Paragraph(f"<b>Report No:</b> {report_id}<br/><b>Date:</b> {datetime.datetime.utcnow().strftime('%d %B %Y')}<br/><b>Source:</b> KisanSage Precision Engine", subtitle_style)
            ]
        ]
        header_table = Table(header_data, colWidths=[3.8*inch, 3.4*inch])
        header_table.setStyle(TableStyle([
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6)
        ]))
        elements.append(header_table)
        elements.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#16a34a'), spaceAfter=10))

        # Farm & Crop Overview Table
        farmer_name = farm.get("farmer_name", "Farmer Field") if farm else "Farmer Field"
        village = farm.get("village", "Amaravati") if farm else "Amaravati"
        district = farm.get("district", "Guntur, Andhra Pradesh") if farm else "Andhra Pradesh"
        crop_name = crop.get("crop_name", observation.get("crop_identified", "Crop")) if crop else observation.get("crop_identified", "Rice / Paddy")
        growth_stage = crop.get("growth_stage", observation.get("growth_stage", "Vegetative")) if crop else observation.get("growth_stage", "Vegetative")
        
        overview_data = [
            [Paragraph("<b>Farmer Name:</b>", bold_label), Paragraph(farmer_name, body_style), Paragraph("<b>Crop & Variety:</b>", bold_label), Paragraph(crop_name, body_style)],
            [Paragraph("<b>Location:</b>", bold_label), Paragraph(f"{village}, {district}", body_style), Paragraph("<b>Growth Stage:</b>", bold_label), Paragraph(growth_stage, body_style)],
            [Paragraph("<b>Plant Part:</b>", bold_label), Paragraph(observation.get("affected_plant_part", "Leaf"), body_style), Paragraph("<b>Diagnosis Type:</b>", bold_label), Paragraph(observation.get("diagnosis_type", "PROBABLE_DIAGNOSIS"), body_style)]
        ]
        ov_table = Table(overview_data, colWidths=[1.3*inch, 2.3*inch, 1.4*inch, 2.2*inch])
        ov_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f8fafc')),
            ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#e2e8f0')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e2e8f0')),
            ('TOPPADDING', (0,0), (-1,-1), 4),
            ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ]))
        elements.append(ov_table)
        elements.append(Spacer(1, 10))

        # Diagnosis & Assessment Section
        elements.append(Paragraph("1. DIAGNOSTIC ASSESSMENT & OBSERVATIONS", section_heading))
        disease_name = observation.get("disease_name", "Undetermined Condition")
        scientific_name = observation.get("scientific_name", "")
        conf_score = observation.get("confidence_score", 0.85)
        conf_label = observation.get("confidence_label", "High")
        severity = observation.get("severity_level", "Moderate")
        
        diag_data = [
            [
                Paragraph(f"<b>Suspected Problem:</b> <font size=11 color='#166534'><b>{disease_name}</b></font><br/><i>{scientific_name}</i>", body_style),
                Paragraph(f"<b>Estimated Confidence:</b> {int(conf_score * 100)}% ({conf_label})<br/><b>Severity Rating:</b> <b>{severity}</b>", body_style)
            ]
        ]
        diag_table = Table(diag_data, colWidths=[4.2*inch, 3.0*inch])
        diag_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f0fdf4')),
            ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#bbf7d0')),
            ('TOPPADDING', (0,0), (-1,-1), 5),
            ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ]))
        elements.append(diag_table)
        elements.append(Spacer(1, 6))

        # Symptoms Observed & Probable Cause
        symptoms = observation.get("symptoms_observed", [])
        sym_text = " • " + "<br/> • ".join(symptoms) if symptoms else "Symptoms consistent with foliar pathogen infection."
        elements.append(Paragraph(f"<b>Observed Symptoms:</b><br/>{sym_text}", body_style))
        elements.append(Spacer(1, 4))
        elements.append(Paragraph(f"<b>Probable Cause:</b> {observation.get('probable_cause', 'Environmental incubation.')}", body_style))
        elements.append(Spacer(1, 8))

        # Recommended Treatment Plan
        elements.append(Paragraph("2. RECOMMENDED MULTI-TIER TREATMENT PLAN", section_heading))
        
        # A. Immediate Actions
        imm_actions = observation.get("immediate_actions", [])
        imm_text = " • " + "<br/> • ".join(imm_actions) if imm_actions else "Inspect nearby crop perimeter."
        elements.append(Paragraph(f"<b>A. Immediate Remedial Actions:</b><br/>{imm_text}", body_style))
        elements.append(Spacer(1, 5))

        # B. Organic & Natural Methods
        org_methods = observation.get("organic_methods", [])
        org_text = " • " + "<br/> • ".join(org_methods) if org_methods else "Foliar neem oil spray (3 ml/L)."
        elements.append(Paragraph(f"<b>B. Organic / Biological Controls:</b><br/>{org_text}", body_style))
        elements.append(Spacer(1, 5))

        # C. Scientific Chemical Treatment
        sci = observation.get("scientific_treatment", {})
        sci_text = (
            f"<b>Active Ingredient:</b> {sci.get('active_ingredient', 'Recommended CIBRC Fungicide')}<br/>"
            f"<b>Class & Suitability:</b> {sci.get('treatment_type', 'Systemic Treatment')} — {sci.get('suitability_reason', 'Targets pathogen spore development.')}<br/>"
            f"<b>Restrictions & PHI:</b> {sci.get('crop_restrictions', 'Observe pre-harvest safety interval.')}<br/>"
            f"<i>Caution: {sci.get('disclaimer', 'Follow product container label instructions strictly.')}</i>"
        )
        elements.append(Paragraph(f"<b>C. Scientific / Chemical Intervention:</b><br/>{sci_text}", body_style))
        elements.append(Spacer(1, 8))

        # 3. Recovery Timeline
        elements.append(Paragraph("3. FOUR-STAGE RECOVERY PROTOCOL", section_heading))
        rec = observation.get("recovery_plan", {})
        rec_data = [
            [Paragraph("<b>Today</b>", bold_label), Paragraph("<br/>".join(rec.get("today", ["Sanitize affected debris."])), body_style)],
            [Paragraph("<b>Day 3</b>", bold_label), Paragraph("<br/>".join(rec.get("day_3", ["Apply bio-agent or recommended spray."])), body_style)],
            [Paragraph("<b>Day 7</b>", bold_label), Paragraph("<br/>".join(rec.get("day_7", ["Scout for lesion arrest."])), body_style)],
            [Paragraph("<b>Day 14</b>", bold_label), Paragraph("<br/>".join(rec.get("day_14", ["Evaluate new shoot health."])), body_style)]
        ]
        rec_table = Table(rec_data, colWidths=[1.2*inch, 6.0*inch])
        rec_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#fafaf9')),
            ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#e7e5e4')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e7e5e4')),
            ('TOPPADDING', (0,0), (-1,-1), 4),
            ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ]))
        elements.append(rec_table)
        elements.append(Spacer(1, 8))

        # 4. Evidence Citations & Agronomic Grounding
        elements.append(Paragraph("4. EVIDENCE SOURCES & UNIVERSITY CITATIONS", section_heading))
        citations = observation.get("citations", [])
        if citations:
            cite_lines = []
            for c in citations:
                cite_lines.append(f"• <b>{c.get('source_title')}</b> — {c.get('organization')} ({c.get('section')})")
            elements.append(Paragraph("<br/>".join(cite_lines), body_style))
        else:
            elements.append(Paragraph("• ICAR Package of Practices & Agricultural University Extension Bulletins.", body_style))
        elements.append(Spacer(1, 10))

        # Disclaimer
        elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#cbd5e1'), spaceAfter=6))
        elements.append(Paragraph(
            "<b>LEGAL DISCLAIMER & FIELD GUIDANCE:</b> KisanSage AI provides automated decision-support information based on multimodal image observation, agronomic modeling, and university reference literature. It does not replace on-site physical inspection by an accredited agricultural officer or pathologist. Always verify pesticide brand formulations and state-specific statutory label recommendations before purchase or application.",
            disclaimer_style
        ))
        
        doc.build(elements)
        return output_path
