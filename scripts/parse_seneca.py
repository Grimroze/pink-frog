import pymupdf
import re
import json

doc = pymupdf.open(r'D:\Letters+From+a+Stoic+-+Lucius+Seneca.pdf')

# 1. Extract front TOC (pages 5 to 10)
front_toc = ''
for p in range(4, 10):
    front_toc += doc[p].get_text('text') + '\n'

toc_items = []
lines = front_toc.split('\n')
curr_letter = None
curr_title = []

for line in lines:
    line = line.strip()
    if not line:
        continue
    m = re.match(r'^Letter\s+([IVXLCDM]+)\s*(.*)', line)
    if m:
        if curr_letter:
            toc_items.append((curr_letter, ' '.join(curr_title).strip()))
        curr_letter = m.group(1)
        curr_title = [m.group(2)] if m.group(2) else []
    elif curr_letter:
        if line.startswith('Greetings') or line.startswith('Title') or line.startswith('LETTERS'):
            continue
        curr_title.append(line)

if curr_letter:
    toc_items.append((curr_letter, ' '.join(curr_title).strip()))

toc_dict = dict(toc_items)

# 2. Collect letter positions in body (pages 12 to 581)
letter_positions = []
for p_idx in range(11, 581):
    text = doc[p_idx].get_text('text')
    matches = list(re.finditer(r'(?:^|\n)\s*(?:Letter|L[^\s\d\n]{3,7})\s+([IVXLCDM]+)\s*\n', text))
    for m in matches:
        rom = m.group(1)
        letter_positions.append((rom, p_idx, m.start(), m.end()))

def roman_to_int(s):
    rom_val = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
    int_val = 0
    for i in range(len(s)):
        if i > 0 and rom_val[s[i]] > rom_val[s[i - 1]]:
            int_val += rom_val[s[i]] - 2 * rom_val[s[i - 1]]
        else:
            int_val += rom_val[s[i]]
    return int_val

def assign_theme(title, text):
    t = title.lower()
    if any(k in t for k in ['time', 'shortness of life']): return 'TIME & MORTALITY'
    if any(k in t for k in ['death', 'dying', 'terrors of death', 'despising death', 'taking one\'s own life', 'immortality']): return 'MEMENTO MORI'
    if any(k in t for k in ['friend', 'friendship', 'kindred']): return 'TRUE FRIENDSHIP'
    if any(k in t for k in ['travel', 'abode', 'discontent']): return 'THE INNER CITADEL'
    if any(k in t for k in ['rich', 'riches', 'wealth', 'poverty', 'simple life', 'frugal']): return 'WEALTH & SIMPLICITY'
    if any(k in t for k in ['fear', 'hardship', 'suffering', 'grief', 'ill-health', 'healing']): return 'RESILIENCE & TRANQUILITY'
    if any(k in t for k in ['retire', 'crowd', 'seclusion', 'living to oneself', 'quiet']): return 'SOLITUDE & CLARITY'
    if any(k in t for k in ['read', 'reading', 'book', 'learning', 'studies', 'teacher', 'pupil', 'style']): return 'STUDY & WISDOM'
    if any(k in t for k in ['virtue', 'good', 'soul', 'god within', 'mind', 'ethics']): return 'VIRTUE & CHARACTER'
    if any(k in t for k in ['pleasure', 'joy', 'self-control', 'temperance']): return 'DESIRE & DISCIPLINE'
    if any(k in t for k in ['nature', 'universal will', 'cause']): return 'NATURE & PROVIDENCE'
    return 'PRACTICAL STOICISM'

def extract_quote_and_takeaway(text):
    sentences = re.split(r'(?<=[.!?])\s+', text)
    # Filter sentences
    valid_sentences = [s.strip() for s in sentences if len(s.strip()) > 30 and not s.strip().startswith('Greetings')]
    
    # Opening quote candidate
    quote = ''
    for s in valid_sentences[:4]:
        if len(s) >= 60 and len(s) <= 220:
            quote = s
            break
    if not quote and valid_sentences:
        quote = valid_sentences[0]
        if len(quote) > 240:
            quote = quote[:237] + '...'

    # Takeaway candidate (look near end before "Farewell")
    takeaway = ''
    tail_candidates = [s for s in valid_sentences[-5:] if 'Farewell' not in s and len(s) >= 40]
    if tail_candidates:
        takeaway = tail_candidates[-1]
        if len(takeaway) > 220:
            takeaway = takeaway[:217] + '...'
    else:
        takeaway = quote

    return quote, takeaway

seneca_data = []
for idx in range(len(letter_positions)):
    rom, start_p, start_char, end_char = letter_positions[idx]
    num = roman_to_int(rom)
    raw_title = toc_dict.get(rom, f'Letter {rom}')
    
    # Clean title
    clean_title = re.sub(r'^(?:Letter\s+[IVXLCDM]+\s+)?', '', raw_title).strip()
    clean_title = re.sub(r'\s+', ' ', clean_title)

    # Slice content
    if idx + 1 < len(letter_positions):
        next_rom, next_p, next_start_char, _ = letter_positions[idx + 1]
    else:
        next_rom, next_p, next_start_char = None, 581, 0

    content_parts = []
    for p in range(start_p, next_p + 1):
        p_text = doc[p].get_text('text')
        if p == start_p and p == next_p:
            chunk = p_text[end_char:next_start_char]
        elif p == start_p:
            chunk = p_text[end_char:]
        elif p == next_p:
            chunk = p_text[:next_start_char]
        else:
            chunk = p_text
        
        lines = chunk.split('\n')
        cleaned_lines = []
        for l in lines:
            if re.match(r'^\s*\d+\s*$', l):
                continue
            cleaned_lines.append(l)
        content_parts.append('\n'.join(cleaned_lines))

    raw_letter = '\n'.join(content_parts).strip()
    
    letter_lines = raw_letter.split('\n')
    body_lines = []
    passed_header = False
    for line in letter_lines:
        line_clean = line.strip()
        if not passed_header:
            if not line_clean:
                continue
            if re.search(r'[ʇʖʔʑʏʅʍʙʎʈʊ]', line_clean) or line_clean.lower().startswith('greetings from seneca'):
                continue
            passed_header = True
        body_lines.append(line)

    clean_content = re.sub(r'\s+', ' ', '\n'.join(body_lines)).strip()
    
    theme = assign_theme(clean_title, clean_content)
    quote, takeaway = extract_quote_and_takeaway(clean_content)

    # Book section partition (1-30, 31-65, 66-95, 96-124)
    if num <= 30:
        book_num = 1
    elif num <= 65:
        book_num = 2
    elif num <= 95:
        book_num = 3
    else:
        book_num = 4

    entry = {
        'id': f'seneca-letter-{num}',
        'num': num,
        'book': book_num,
        'bookRoman': f'LETTER {rom}',
        'section': num,
        'sectionRoman': rom,
        'title': clean_title.upper(),
        'discipline': 'Seneca: Letters from a Stoic',
        'theme': theme,
        'author': 'Seneca',
        'source': f'EPISTULAE MORALES, Letter {rom}',
        'quote': quote,
        'reflection': clean_content,
        'takeaway': takeaway
    }
    seneca_data.append(entry)

out_file = r'C:\Users\Goldi Soni\.gemini\antigravity\scratch\daily-stoic\src\data\senecaLettersData.json'
with open(out_file, 'w', encoding='utf-8') as f:
    json.dump(seneca_data, f, indent=2, ensure_ascii=False)

print(f'Successfully exported {len(seneca_data)} letters to {out_file}!')
