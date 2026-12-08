import pypdf
import json
import re

def to_roman(num):
    val = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1]
    syms = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"]
    roman = ""
    i = 0
    while num > 0:
        for _ in range(num // val[i]):
            roman += syms[i]
            num -= val[i]
        i += 1
    return roman

def clean_text(raw_text):
    # Remove footnotes section
    if '___________________________' in raw_text:
        raw_text = raw_text.split('___________________________')[0]
    
    # Remove header page numbers
    raw_text = re.sub(r'(?:^|\n)\s*\d+\s*(?:\n|$)', '\n', raw_text)
    
    # Fix broken hyphenated words at linebreaks: e.g. "fo l-\nlows" -> "follows"
    raw_text = re.sub(r'(\b[a-zA-Z]+)\s+([a-zA-Z])-\s*\n\s*([a-zA-Z]+)', r'\1\2\3', raw_text)
    # Fix standard hyphenation at linebreaks: e.g. "im-\npure" -> "impure"
    raw_text = re.sub(r'(\b[a-zA-Z]+)-\s*\n\s*([a-zA-Z]+)', r'\1\2', raw_text)
    
    # Specific known kerning artifacts in this PDF
    fixes = [
        ('ea ting', 'eating'),
        ('stea dfastly', 'steadfastly'),
        ('co nquest', 'conquest'),
        ('plea sures', 'pleasures'),
        ('ca rries', 'carries'),
        ('ser ious', 'serious'),
        ('t otally', 'totally'),
        ('a ttachment', 'attachment'),
        ('r esort', 'resort'),
        ('Kno wing', 'Knowing'),
        ('hea ven', 'heaven'),
        ('rea ding', 'reading'),
        ('i nsight', 'insight'),
        ('Un create', 'Uncreate'),
        ('un create', 'uncreate'),
        ('u nessential', 'unessential'),
        ('h atred', 'hatred'),
        ('d efilements', 'defilements'),
        ('d elight', 'delight'),
        ('b eholds', 'beholds'),
        ('b oth', 'both'),
        ('r epents', 'repents'),
        ('r esents', 'resents'),
        ('r ejoice', 'rejoice'),
        ('r ejoices', 'rejoices'),
        ('c alm', 'calm'),
        ('n ature', 'nature'),
        ('l ying', 'lying'),
        ('e stablished', 'established'),
        ('f letchers', 'fletchers'),
        ('u tterance', 'utterance'),
        ('s pread', 'spread'),
        ('a ttracted', 'attracted'),
        ('a fflicted', 'afflicted'),
        ('e xults', 'exults'),
        ('su ffers', 'suffers'),
        ('hee dlessness', 'heedlessness'),
        ('heedfu lness', 'heedfulness'),
        ('transcen ding', 'transcending'),
        ('exi stence', 'existence'),
        ('conti nued', 'continued'),
        ('tra nquility', 'tranquility'),
        ('welcom e', 'welcome'),
        ('r emove', 'remove'),
        ('ot hers', 'others'),
        ('attai nment', 'attainment'),
    ]
    for old, new in fixes:
        raw_text = raw_text.replace(old, new)
        
    # Fix words with space hyphen: "mind -wrought" -> "mind-wrought"
    raw_text = re.sub(r'(\b[a-zA-Z]+)\s+-\s*([a-zA-Z]+)\b', r'\1-\2', raw_text)

    # Remove superscript numbers right after punctuation or words e.g. "!26", ".3", ",2"
    raw_text = re.sub(r'([.?!,:;’”])(\d{1,2})\b', r'\1', raw_text)
    
    return raw_text

def parse_dhammapada():
    reader = pypdf.PdfReader(r'D:\scrndhamma.pdf')
    
    # Read pages 25 (index 24) to 89 (index 88)
    pages_text = []
    for p in range(24, 89):
        txt = reader.pages[p].extract_text()
        cleaned = clean_text(txt)
        pages_text.append(cleaned)
        
    full_text = '\n'.join(pages_text)
    
    # 26 Chapters
    chapter_defs = [
        (1, "The Pairs", 1, 20),
        (2, "Heedfulness", 21, 32),
        (3, "The Mind", 33, 43),
        (4, "Flowers", 44, 59),
        (5, "The Fool", 60, 75),
        (6, "The Wise Man", 76, 89),
        (7, "The Arahat: The Perfected One", 90, 99),
        (8, "The Thousands", 100, 115),
        (9, "Evil", 116, 128),
        (10, "Violence", 129, 145),
        (11, "Old Age", 146, 156),
        (12, "The Self", 157, 166),
        (13, "The World", 167, 178),
        (14, "The Buddha", 179, 196),
        (15, "Happiness", 197, 208),
        (16, "Affection", 209, 220),
        (17, "Anger", 221, 234),
        (18, "Impurity", 235, 255),
        (19, "The Just", 256, 272),
        (20, "The Path", 273, 289),
        (21, "Miscellaneous", 290, 305),
        (22, "The State of Woe", 306, 319),
        (23, "The Elephant", 320, 333),
        (24, "Craving", 334, 359),
        (25, "The Monk", 360, 382),
        (26, "The Holy Man", 383, 423),
    ]
    
    # Find all verse markers: either single "1. " or range "87-88. "
    # Regex for verse start: \n(\d+)(?:[\-–](\d+))?\.?\s+
    pattern = re.compile(r'(?:\n|^)\s*(\d+)(?:\s*[\-–]\s*(\d+))?\.?\s+')
    
    matches = list(pattern.finditer(full_text))
    # Filter matches: first number should be <= 423, and in increasing order
    filtered_matches = []
    last_num = 0
    for m in matches:
        start_v = int(m.group(1))
        end_v = int(m.group(2)) if m.group(2) else start_v
        if 1 <= start_v <= 423 and start_v >= last_num:
            filtered_matches.append((start_v, end_v, m.start(), m.end()))
            last_num = end_v
            
    print(f"Total verse blocks found: {len(filtered_matches)}")
    
    verse_entries = {}
    
    for idx, (v_start, v_end, pos_start, text_start) in enumerate(filtered_matches):
        next_pos = filtered_matches[idx + 1][2] if idx + 1 < len(filtered_matches) else len(full_text)
        block_text = full_text[text_start:next_pos].strip()
        
        # Clean block text: remove internal newlines and compress spaces
        # But also remove any Chapter headings that might be trapped inside
        block_text = re.sub(r'Chapter\s+\d+\s*\n\s*[^\n]+\n', '', block_text)
        cleaned_block = ' '.join(block_text.split())
        
        # Determine which chapter this belongs to
        chap_num = 1
        chap_title = "The Pairs"
        for c_num, c_title, c_start, c_end in chapter_defs:
            if c_start <= v_start <= c_end:
                chap_num = c_num
                chap_title = c_title
                break
                
        # Split into sentences for quote and takeaway
        sentences = re.split(r'(?<=[.!?])\s+', cleaned_block)
        quote = ' '.join(sentences[:2]) if len(sentences) >= 2 else cleaned_block
        if len(quote) > 220:
            quote = sentences[0]
            
        takeaway = sentences[0] if sentences else cleaned_block
        if len(takeaway) > 160:
            takeaway = takeaway[:157] + '...'
            
        # For each verse in range (e.g. 87 and 88)
        for v in range(v_start, v_end + 1):
            source_str = f"THE DHAMMAPADA, Verse {v}" if v_start == v_end else f"THE DHAMMAPADA, Verses {v_start}–{v_end}"
            range_str = f"VERSES {v_start}–{v_end}" if v_start != v_end else f"VERSE {v}"
            
            entry = {
                "id": f"dhammapada-verse-{v}",
                "num": v,
                "book": chap_num,
                "bookRoman": f"CH. {to_roman(chap_num)}",
                "verseRange": range_str,
                "section": v,
                "sectionRoman": to_roman(v),
                "title": chap_title.upper(),
                "discipline": f"The Dhammapada: Chapter {chap_num} — {chap_title}",
                "theme": chap_title.upper(),
                "author": "The Buddha",
                "source": source_str,
                "quote": quote,
                "reflection": cleaned_block,
                "takeaway": takeaway
            }
            verse_entries[v] = entry
            
    print(f"Generated {len(verse_entries)} verse entries.")
    missing = [i for i in range(1, 424) if i not in verse_entries]
    if missing:
        print(f"Warning: Missing verses: {missing}")
    else:
        print("All 423 verses successfully extracted!")
        
    out_list = [verse_entries[i] for i in range(1, 424)]
    
    out_path = r"C:\Users\Goldi Soni\.gemini\antigravity\scratch\daily-stoic\src\data\dhammapadaData.json"
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(out_list, f, indent=2, ensure_ascii=False)
        
    print(f"Wrote {len(out_list)} entries to {out_path}")

if __name__ == "__main__":
    parse_dhammapada()
