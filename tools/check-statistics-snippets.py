# /// script
# requires-python = ">=3.13"
# dependencies = ["scipy==1.18.1", "statsmodels==0.15.0"]
# ///
"""Execute the actual published Python fences, not a second copy of them."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
files = sorted(root.glob('content/courses/statistics-*/units/u01/l[0-9][0-9].md'))
assert len(files) == 12, len(files)
count = 0
for path in files:
    text = path.read_text(encoding='utf-8')
    snippets = re.findall(r'^```python\s*\n(.*?)^```\s*$', text, flags=re.M | re.S)
    assert len(snippets) >= 2, str(path)
    for index, snippet in enumerate(snippets, 1):
        name = f'{path.relative_to(root)}:python-{index}'
        print(f'RUN {name}')
        exec(compile(snippet, name, 'exec'), {'__name__': '__lesson_check__'})
        count += 1
print(f'PASS: {len(files)} lessons, {count} actual Python fences executed with assertions.')
