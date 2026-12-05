"""Rebuild the downloadable profile from public portfolio content."""
from pathlib import Path
import json
from xml.sax.saxutils import escape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
root=Path(__file__).resolve().parents[1]/'dist'
d=json.loads((root/'content.json').read_text())
styles=getSampleStyleSheet(); flow=[]
def add(text,style):
    flow.extend([Paragraph(escape(text),styles[style]),Spacer(1,10)])
add(d['name'],'Title'); add(d['location'],'Normal'); add(d['bio'],'BodyText')
add('Education','Heading2');add(d['degree']+' — '+d['university'],'BodyText')
add('Selected projects','Heading2')
for p in d['projects']: add(p['title']+' — '+p['summary'],'BodyText')
add('Currently learning','Heading2');add(d['learning'],'BodyText')
SimpleDocTemplate(str(root/'assets/profile.pdf'),title=d['name']+' — Profile').build(flow)
