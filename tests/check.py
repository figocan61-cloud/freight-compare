"""Run offline application tests using temporary data and Node.js."""

from html.parser import HTMLParser
from pathlib import Path
import zipfile, html

class Reader(HTMLParser):

    def __init__(self):
        super().__init__()
        self.ids = set()
        self.scripts = []
        self.on = False

    def handle_starttag(self, k, attrs):
        if k == 'script':
            self.on = True
        i = dict(attrs).get('id')
        if i:
            assert i not in self.ids
            self.ids.add(i)

    def handle_data(self, s):
        if self.on:
            self.scripts.append(s)

    def handle_endtag(self, k):
        if k == 'script':
            self.on = False
import os
import tempfile
import subprocess
root = Path(__file__).resolve().parents[1]

def check():
    p = Reader()
    p.feed((root / 'index.html').read_text(encoding='utf-8'))
    assert len(p.scripts) == 2, len(p.scripts)
    Path('scripts.js').write_text('\n;\n'.join(p.scripts), encoding='utf-8')
    Path('ids.txt').write_text(' '.join(p.ids))
    # Generate synthetic offers and equivalent compressed spreadsheet cells.
    rows = [['Strecke', 'Fahrten', 'MaxTage', 'IstEUR', 'Anbieter', 'GrundEUR', 'DieselProzent', 'MautEUR', 'Tage', 'Kapazitaet']]
    for i in range(500):
        for j, (cost, fuel, toll, days, cap) in enumerate([(2100, 10, 140, 6, 300), (2050, 15, 160, 5, 320), (1940, 8, 125, 7, 500)]):
            rows.append([f'Bursa & Köln {i}', 480, 6, 2650, f'Spedition {j}', cost, fuel, toll, days, cap])
    data = ['<worksheet><sheetData>']
    for r, line in enumerate(rows, 1):
        data.append(f'<row r="{r}">')
        for j, x in enumerate(line):
            a = chr(65 + j) + str(r)
            if r == 1:
                s = f'<c r="{a}" t="s"><v>{j}</v></c>'
            elif isinstance(x, str):
                s = f'<c r="{a}" t="inlineStr"><is><t>{html.escape(x)}</t></is></c>'
            else:
                s = f'<c r="{a}"><v>{x}</v></c>'
            data.append(s)
        data.append('</row>')
    data.append('</sheetData></worksheet>')
    with zipfile.ZipFile('fixture.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('xl/workbook.xml', '<workbook xmlns:r="dummy"><sheets><sheet name="Test" r:id="rId3"/></sheets></workbook>')
        z.writestr('xl/_rels/workbook.xml.rels', '<Relationships><Relationship Id="rId3" Target="worksheets/sheet2.xml"/></Relationships>')
        z.writestr('xl/sharedStrings.xml', '<sst>' + ''.join(('<si><t>' + v + '</t></si>' for v in rows[0])) + '</sst>')
        z.writestr('xl/worksheets/sheet2.xml', ''.join(data))
    import csv
    with open('fixture.csv', 'w', encoding='utf-8', newline='') as f:
        csv.writer(f, delimiter=';').writerows(rows)
    subprocess.run(['node', str(root / 'tests' / 'compare.cjs')], check=True)
if __name__ == '__main__':
    previous = Path.cwd()
    with tempfile.TemporaryDirectory() as work:
        try:
            os.chdir(work)
            check()
        finally:
            os.chdir(previous)
