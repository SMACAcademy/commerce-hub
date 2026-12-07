"""Business Studies XI Ch 10 — complete the Book-answers question whose book version depends on a table or passage.
Projects/Assignments 5 — the goods and services the book's GST activity table asks to classify.
Original wording; the book's text is not copied. Run: py -3.10 bookfigs_ch10.py   (re-runnable; updates ../frag/ch10_answers.html)
Uses qtab.py of the Economics generators (put_html / setq / vtab / block), which uses qfig.py of the Class 11 Applied Maths generators."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.normpath(os.path.join(HERE, '..', '..', '..', 'Economics', 'src', 'generators')))
from qtab import put_html, setq, vtab, block  # noqa: E402

frag = lambda n: os.path.join(HERE, '..', 'frag', n)

# ---- Ch 10, Projects/Assignments 5: the GST activity list --------------------------------------------------------
F10 = frag('ch10_answers.html')
ITEMS = ['Jute', 'Newspaper', 'Coffee/tea', 'Shampoo', 'Washing machine', 'Motorcycles', 'Vegetables', 'Milk', 'Curd', 'Salt',
         'Spices', 'Kerosene', 'Kites', 'Apparel above ₹1,000', 'Cheese', 'Ghee', 'Fruit juices', 'Bhujia',
         'Ayurvedic medicines', 'Sewing machine', 'Cell phones', 'Ketchup and sauces', 'Exercise books', 'Notebooks',
         'Spectacles', 'Luxury goods', 'Fertilisers', 'Biscuits', 'Pasta', 'Pastries and cakes', 'Jams', 'Mineral water',
         'Steel products', 'Camera', 'Speakers and monitors', 'Aluminium foil', 'CCTV', 'Telecom services', 'Branded garments']
assert len(ITEMS) == len(set(ITEMS)) == 39
C = 3
grid = [ITEMS[i:i + C] + [''] * (C - len(ITEMS[i:i + C])) for i in range(0, len(ITEMS), C)]
tab = vtab(['Items to classify'] + [''] * (C - 1), grid, nowrap_first=False).replace('<th>Items to classify</th><th></th><th></th>',
                                                                     f'<th colspan="{C}">Items to classify (39)</th>')
put_html(F10, 'project-q5', block(tab, 'The book\'s activity table ("Classification of GST rates of different goods and services") '
                                       'lists these items in rows with the columns No tax (0%), 5%, 12%, 18% and 28% to tick.'))
setq(F10, 'project-q5', 'GST was introduced in India on 1 July 2017 with rate slabs of 0%, 5%, 12%, 18% and 28%. Collect information '
     'on GST from newspapers, news media, the Internet and business magazines, and classify the goods and services listed below '
     'under the GST rates.')
print('ch10 data written')
