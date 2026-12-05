"""Build the single-page PDF from the same markup used for the résumé route."""
from pathlib import Path
from xml.etree import ElementTree as ET
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate,Paragraph,HRFlowable

dist=Path(__file__).resolve().parents[1]/'dist'
markup=(dist/'resume/index.html').read_text().split('<main>',1)[1].split('</main>',1)[0]
root=ET.fromstring('<main>'+markup+'</main>')
pdf=SimpleDocTemplate(str(dist/'assets/Jithin-Sai-Resume.pdf'),pagesize=A4,leftMargin=37,rightMargin=37,topMargin=28,bottomMargin=24,title='Jithin Sai | Developer Résumé',author='Jithin Sai')
styles={}
for name,size,leading,before,after,bold in [
 ('h1',28,29,0,2,True),('role',12,15,0,3,True),('contact',9.5,12,0,0,False),
 ('h2',11,13,8,2,True),('h3',10,13,3,1,True),('p',10,13,0,2,False),
 ('li',10,13,0,1,False),('stack',9,11,0,2,False)]:
 styles[name]=ParagraphStyle(name,fontName='Helvetica-Bold' if bold else 'Helvetica',fontSize=size,leading=leading,spaceBefore=before,spaceAfter=after,leftIndent=10 if name=='li' else 0,bulletIndent=0,textColor=colors.HexColor('#242729'))
flow=[]
def paragraph(e):
 key=e.get('class',e.tag)
 raw=(e.text or '')+''.join(ET.tostring(c,encoding='unicode') for c in e)
 flow.append(Paragraph(raw,styles[key],bulletText='•' if key=='li' else None))
for e in root:
 if e.tag=='ul':
  for li in e: paragraph(li)
 else:
  paragraph(e)
  if e.tag=='h2': flow.append(HRFlowable(width='100%',thickness=.35,color=colors.HexColor('#909595'),spaceAfter=3))
pdf.build(flow)
