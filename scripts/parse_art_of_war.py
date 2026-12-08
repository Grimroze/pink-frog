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

def clean_commentary_and_text(raw_block):
    # Remove footnote lines e.g. '1[1] "Words on Wellington"...' or '3"Aids to Scouting"...'
    raw_block = re.sub(r'(?:\n|^)\s*\d+(?:\[\d+\])?\s*["“\'].*?(?:\n|$)', '\n', raw_block)
    
    # Fix hyphens across linebreaks
    raw_block = re.sub(r'(\b[a-zA-Z]+)-\s*\n\s*([a-zA-Z]+)', r'\1\2', raw_block)
    # Fix intra-word hyphen spaces like "be- lieve" -> "believe"
    raw_block = re.sub(r'(\b[a-zA-Z]+)-\s+([a-zA-Z]+)\b', r'\1\2', raw_block)
    raw_block = ' '.join(raw_block.split())
    
    # Extract Sun Tzu text by stripping bracketed commentary [ ... ]
    clean_sun_tzu = re.sub(r'\[.*?\]', '', raw_block)
    # Strip any leading brackets, punctuation, digits, dashes: e.g. "] 18. "
    clean_sun_tzu = re.sub(r'^[\]\)\s\d\.,\-–]+', '', clean_sun_tzu).strip()
    # Strip trailing footnote quote citations attached to end of text
    clean_sun_tzu = re.sub(r'\s*\d+\s*["“\'].*$', '', clean_sun_tzu).strip()
    clean_sun_tzu = re.sub(r'([.!?])\s*\d+\s*$', r'\1', clean_sun_tzu).strip()
    clean_sun_tzu = ' '.join(clean_sun_tzu.split())
    
    # Extract commentary text
    commentaries = re.findall(r'\[(.*?)\]', raw_block)
    clean_commentary = ' '.join([' '.join(c.split()) for c in commentaries if c.strip()])
    
    return clean_sun_tzu, clean_commentary

def parse_art_of_war():
    reader = pypdf.PdfReader(r'D:\ArtOfWar.pdf')
    
    chapter_defs = [
        (1, 'Laying Plans', 30, 34, 26, 'CALCULATION & ESTIMATION'),
        (2, 'Waging War', 34, 38, 20, 'OPERATIONS & RESOURCES'),
        (3, 'Attack by Stratagem', 38, 44, 18, 'VICTORY WITHOUT CONFLICT'),
        (4, 'Tactical Dispositions', 44, 48, 20, 'INVINCIBILITY & TIMING'),
        (5, 'Energy', 48, 54, 23, 'DIRECT & INDIRECT FORCE'),
        (6, 'Weak Points and Strong', 54, 61, 34, 'VOID & SUBSTANCE'),
        (7, 'Maneuvering', 61, 70, 37, 'THE ART OF DIVERSION'),
        (8, 'Variation in Tactics', 70, 76, 14, 'TACTICAL ADAPTATION'),
        (9, 'The Army on the March', 76, 87, 45, 'OBSERVATION & TERRAIN'),
        (10, 'Terrain', 87, 94, 31, 'STRATEGIC GEOGRAPHY'),
        (11, 'The Nine Situations', 94, 116, 68, 'GROUND & PSYCHOLOGY'),
        (12, 'The Attack by Fire', 116, 122, 22, 'WEAPONS & TIMING'),
        (13, 'The Use of Spies', 122, 131, 27, 'DIVINE FOREKNOWLEDGE')
    ]
    
    entries = []
    global_counter = 1
    
    for ch_num, ch_title, start_p, end_p, total_axioms, theme in chapter_defs:
        text = ''
        for p in range(start_p - 1, min(end_p - 1, len(reader.pages))):
            text += reader.pages[p].extract_text() + '\n'
            
        text = re.sub(r'CHAPTER\s+\d+\..*?\d+\n', '\n', text)
        text = re.sub(r'Chapter\s+\d+\s*\n\s*[A-Z\s]+\n', '\n', text)
        text = re.sub(r'(?:^|\n)\s*\d+\s*(?:\n|$)', '\n', text)
        # Strip footnote lines
        text = re.sub(r'(?:\n|^)\s*\d+(?:\[\d+\])?\s*["“\'].*?(?:\n|$)', '\n', text)
        # Fix hyphens across linebreaks
        text = re.sub(r'(\b[a-zA-Z]+)-\s*\n\s*([a-zA-Z]+)', r'\1\2', text)
        
        # Locate positions of axioms
        pos_list = []
        last_idx = 0
        curr_n = 1
        while curr_n <= total_axioms:
            candidates = []
            
            # Check grouped
            m_g = re.search(rf'(?:^|\n|[.!?\]]\s*)\s*({curr_n}\.?\s*,\s*{curr_n+1}\.?\s+)', text[last_idx:])
            if m_g:
                candidates.append((m_g.start(1), m_g, 'grouped', [curr_n, curr_n+1]))
                
            # Check single
            m_s = re.search(rf'(?:^|\n|[.!?\]]\s*)\s*({curr_n}\.\s+)', text[last_idx:])
            if not m_s:
                m_s = re.search(rf'\b({curr_n}\.\s+)', text[last_idx:])
            if m_s:
                candidates.append((m_s.start(1), m_s, 'single', [curr_n]))
                
            if candidates:
                candidates.sort(key=lambda x: x[0])
                earliest_start, m, match_type, nums_cov = candidates[0]
                abs_start = last_idx + earliest_start
                pos_list.append((curr_n, abs_start, nums_cov))
                last_idx = abs_start + len(m.group(1))
                curr_n += len(nums_cov)
            else:
                print(f"Warning: Ch {ch_num} missed {curr_n}")
                curr_n += 1
                
        # Extract blocks between positions
        for i, (n, start_pos, nums_covered) in enumerate(pos_list):
            end_pos = pos_list[i+1][1] if i + 1 < len(pos_list) else len(text)
            block = text[start_pos:end_pos].strip()
            
            clean_sun_tzu, clean_commentary = clean_commentary_and_text(block)
            if not clean_sun_tzu:
                clean_sun_tzu = ' '.join(block.split())
                
            # Quote
            sentences = re.split(r'(?<=[.!?])\s+', clean_sun_tzu)
            quote = sentences[0] if sentences else clean_sun_tzu
            if len(sentences) >= 2 and len(quote) < 80:
                quote = f"{sentences[0]} {sentences[1]}"
            if len(quote) > 240:
                quote = sentences[0]
                
            # Clean quote of any residual footnote citations
            quote = re.sub(r'\s*\d+\s*["“\'].*$', '', quote).strip()
            quote = re.sub(r'([.!?])\s*\d+\s*$', r'\1', quote).strip()
                
            # Reflection: Core text + Commentary
            if clean_commentary:
                reflection = f"{clean_sun_tzu}\n\n[Historical Commentary: {clean_commentary}]"
            else:
                reflection = clean_sun_tzu
                
            # Takeaway
            takeaway = sentences[0] if sentences else clean_sun_tzu
            takeaway = re.sub(r'\s*\d+\s*["“\'].*$', '', takeaway).strip()
            takeaway = re.sub(r'([.!?])\s*\d+\s*$', r'\1', takeaway).strip()
            if len(takeaway) > 160:
                takeaway = takeaway[:157] + '...'
                
            for num_val in nums_covered:
                source_str = f"THE ART OF WAR, Chapter {to_roman(ch_num)} §{num_val}"
                if len(nums_covered) > 1:
                    source_str = f"THE ART OF WAR, Chapter {to_roman(ch_num)} §§{nums_covered[0]}–{nums_covered[-1]}"
                    
                entry = {
                    "id": f"artofwar-stratagem-{global_counter}",
                    "num": global_counter,
                    "book": ch_num,
                    "bookRoman": f"CH. {to_roman(ch_num)}",
                    "chapter": ch_num,
                    "chapterTitle": ch_title.upper(),
                    "section": num_val,
                    "sectionRoman": to_roman(num_val),
                    "title": f"CH. {to_roman(ch_num)}: {ch_title.upper()}",
                    "discipline": f"The Art of War: Chapter {ch_num} — {ch_title}",
                    "theme": theme,
                    "author": "Sun Tzu",
                    "source": source_str,
                    "quote": quote,
                    "reflection": reflection,
                    "takeaway": takeaway
                }
                entries.append(entry)
                global_counter += 1

    print(f"Total Art of War stratagems extracted: {len(entries)}")
    out_path = r"C:\Users\Goldi Soni\.gemini\antigravity\scratch\daily-stoic\src\data\artOfWarData.json"
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(entries, f, indent=2, ensure_ascii=False)
        
    print(f"Wrote {len(entries)} entries to {out_path}")

if __name__ == "__main__":
    parse_art_of_war()
