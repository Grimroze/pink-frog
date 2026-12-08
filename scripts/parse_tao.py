import pymupdf
import re
import json

doc = pymupdf.open(r'D:\tao_te_ching_en.pdf')
full_text = ''
for p in doc:
    full_text += p.get_text('text') + '\n'

matches = list(re.finditer(r'(?:^|\n)\s*Chapter\s+([^\n\r]+)', full_text))
print(f'Total chapters matched: {len(matches)}')

WORD_TO_NUM = {
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
    'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19,
    'twenty': 20, 'twenty-one': 21, 'twenty-two': 22, 'twenty-three': 23, 'twenty-four': 24, 'twenty-five': 25, 'twenty-six': 26, 'twenty-seven': 27, 'twenty-eight': 28, 'twenty-nine': 29,
    'twenty one': 21, 'twenty two': 22, 'twenty three': 23, 'twenty four': 24, 'twenty five': 25, 'twenty six': 26, 'twenty seven': 27, 'twenty eight': 28, 'twenty nine': 29,
    'thirty': 30, 'thirty-one': 31, 'thirty-two': 32, 'thirty-three': 33, 'thirty-four': 34, 'thirty-five': 35, 'thirty-six': 36, 'thirty-seven': 37, 'thirty-eight': 38, 'thirty-nine': 39,
    'thirty one': 31, 'thirty two': 32, 'thirty three': 33, 'thirty four': 34, 'thirty five': 35, 'thirty six': 36, 'thirty seven': 37, 'thirty eight': 38, 'thirty nine': 39,
    'forty': 40, 'forty-one': 41, 'forty-two': 42, 'forty-three': 43, 'forty-four': 44, 'forty-five': 45, 'forty-six': 46, 'forty-seven': 47, 'forty-eight': 48, 'forty-nine': 49,
    'forty one': 41, 'forty two': 42, 'forty three': 43, 'forty four': 44, 'forty five': 45, 'forty six': 46, 'forty seven': 47, 'forty eight': 48, 'forty nine': 49,
    'fifty': 50, 'fifty-one': 51, 'fifty-two': 52, 'fifty-three': 53, 'fifty-four': 54, 'fifty-five': 55, 'fifty-six': 56, 'fifty-seven': 57, 'fifty-eight': 58, 'fifty-nine': 59,
    'fifty one': 51, 'fifty two': 52, 'fifty three': 53, 'fifty four': 54, 'fifty five': 55, 'fifty six': 56, 'fifty seven': 57, 'fifty eight': 58, 'fifty nine': 59,
    'sixty': 60, 'sixty-one': 61, 'sixty-two': 62, 'sixty-three': 63, 'sixty-four': 64, 'sixty-five': 65, 'sixty-six': 66, 'sixty-seven': 67, 'sixty-eight': 68, 'sixty-nine': 69,
    'sixty one': 61, 'sixty two': 62, 'sixty three': 63, 'sixty four': 64, 'sixty five': 65, 'sixty six': 66, 'sixty seven': 67, 'sixty eight': 68, 'sixty nine': 69,
    'seventy': 70, 'seventy-one': 71, 'seventy-two': 72, 'seventy-three': 73, 'seventy-four': 74, 'seventy-five': 75, 'seventy-six': 76, 'seventy-seven': 77, 'seventy-eight': 78, 'seventy-nine': 79,
    'seventy one': 71, 'seventy two': 72, 'seventy three': 73, 'seventy four': 74, 'seventy five': 75, 'seventy six': 76, 'seventy seven': 77, 'seventy eight': 78, 'seventy nine': 79,
    'eighty': 80, 'eighty-one': 81, 'eighty one': 81
}

def int_to_roman(num):
    val = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1]
    syb = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"]
    roman_num = ''
    i = 0
    while num > 0:
        for _ in range(num // val[i]):
            roman_num += syb[i]
            num -= val[i]
        i += 1
    return roman_num

TITLES = {
    1: 'THE UNNAMEABLE TAO',
    2: 'BEAUTY AND UGLINESS',
    3: 'WITHOUT CONTENDING',
    4: 'THE UNEXHAUSTED SOURCE',
    5: 'HEAVEN AND EARTH ARE IMPARTIAL',
    6: 'THE MYSTERIOUS FEMININE',
    7: 'SELFLESS AND ENDURING',
    8: 'THE HIGHEST VIRTUE OF WATER',
    9: 'RETIRING WHEN WORK IS DONE',
    10: 'EMBRACING THE PRIMAL ONENESS',
    11: 'THE UTILITY OF EMPTINESS',
    12: 'FIVE COLORS BLIND THE EYE',
    13: 'FAVOR AND DISGRACE',
    14: 'THE FORMLESS MYSTERY',
    15: 'THE MASTERS OF ANTIQUITY',
    16: 'RETURNING TO STILLNESS',
    17: 'THE SHADOWY RULERS',
    18: 'DECLINE OF THE GREAT TAO',
    19: 'MANIFEST PLAINNESS',
    20: 'DRIFTING LIKE THE OPEN OCEAN',
    21: 'THE ESSENCE OF VIRTUE',
    22: 'YIELDING AND REMAINING WHOLE',
    23: 'SPARING OF WORDS',
    24: 'STANDING ON TIPTOE',
    25: 'THE FOUR GREAT SOVEREIGNS',
    26: 'HEAVINESS AND SERENITY',
    27: 'LEAVING NO TRACKS',
    28: 'KNOWING THE MASCULINE',
    29: 'DO NOT MEDDLE WITH THE WORLD',
    30: 'FORCE IS FOLLOWED BY LOSS',
    31: 'WEAPONS OF ILL OMEN',
    32: 'RIVERS RETURNING TO THE SEA',
    33: 'KNOWING ONESELF IS TRUE LIGHT',
    34: 'THE GREAT TAO OVERFLOWS',
    35: 'HOLDING THE GREAT EMBLEM',
    36: 'THE SUBTLE INWARD LIGHT',
    37: 'TAO ABIDES IN NON-ACTION',
    38: 'SUPERIOR VIRTUE SEEMS UNVIRTUOUS',
    39: 'THE SACRED WHOLENESS',
    40: 'RETURN IS THE MOTION OF TAO',
    41: 'THE WISE LISTEN TO TAO',
    42: 'OUT OF THE TAO COMES THE ONE',
    43: 'THE SOFTEST PENETRATES THE HARDEST',
    44: 'FAME OR LIFE',
    45: 'GREAT PERFECTION SEEMS DEFECTIVE',
    46: 'NO GREATER CURSE THAN DESIRE',
    47: 'WITHOUT GOING OUT THE DOOR',
    48: 'DAILY DECREASING',
    49: 'THE SAGE HAS NO FIXED MIND',
    50: 'BETWEEN BIRTH AND MORTALITY',
    51: 'NOURISHED BY THE SECRET VIRTUE',
    52: 'RETURNING TO THE ROOT MOTHER',
    53: 'THE GREAT PATH IS LEVEL',
    54: 'WHAT IS FIRMLY ROOTED',
    55: 'THE VIGOR OF AN INFANT',
    56: 'THOSE WHO KNOW DO NOT SPEAK',
    57: 'GOVERN WITHOUT CONTRIVANCE',
    58: 'MISFORTUNE RESTS UPON GOOD LUCK',
    59: 'FRUGALITY AND EARLY RESTRAINT',
    60: 'GOVERNING A GREAT STATE',
    61: 'THE GREAT REALM LIES LOW',
    62: 'THE SANCTUARY OF ALL BEINGS',
    63: 'ACT WITHOUT FORCING EFFORT',
    64: 'A JOURNEY OF A THOUSAND MILES',
    65: 'THE MYSTERIOUS VIRTUE',
    66: 'THE SEA REMAINS BELOW THE RIVERS',
    67: 'THE THREE SACRED TREASURES',
    68: 'THE VIRTUE OF NOT STRIVING',
    69: 'UNDERESTIMATING THE ADVERSARY',
    70: 'MY WORDS ARE SIMPLE AND CLEAR',
    71: 'TO RECOGNIZE IGNORANCE',
    72: 'WHEN MEN DO NOT FEAR AUTHORITY',
    73: 'HEAVEN\'S NET IS WIDE',
    74: 'THE SUPREME MASTER CARPENTER',
    75: 'HEAVY TAXES BRING HUNGER',
    76: 'THE SUPPLE OVERCOMES THE RIGID',
    77: 'THE BALANCING WAY OF HEAVEN',
    78: 'NOTHING SOFTER THAN WATER',
    79: 'SETTLING GREAT RESENTMENTS',
    80: 'A PEACEFUL COUNTRY OF SIMPLICITY',
    81: 'WORDS OF TRUTH DO NOT FLATTER'
}

THEMES = {
    1: 'THE UNNAMEABLE', 2: 'NON-DUALITY', 3: 'TRANQUILITY', 4: 'THE SOURCE',
    5: 'IMPARTIALITY', 6: 'THE MYSTERIOUS FEMININE', 7: 'SELFLESSNESS', 8: 'WATER & HUMILITY',
    9: 'MODERATION', 10: 'ONENESS', 11: 'EMPTINESS & SPACE', 12: 'SENSORY DETACHMENT',
    13: 'HUMILITY & FREEDOM', 14: 'THE FORMLESS', 15: 'STILLNESS', 16: 'RETURN TO THE ROOT',
    17: 'NATURAL LEADERSHIP', 18: 'DECLINE OF VIRTUE', 19: 'SIMPLICITY', 20: 'THE INNER SOLITUDE',
    21: 'THE HIDDEN ESSENCE', 22: 'YIELDING & INTEGRITY', 23: 'SPONTANEITY', 24: 'HUMILITY',
    25: 'THE COSMIC LAW', 26: 'GRAVITY & SERENITY', 27: 'SUBTLE GUIDANCE', 28: 'THE PRIMAL CARVED WOOD',
    29: 'ACCEPTANCE OF NATURE', 30: 'AGAINST FORCE', 31: 'PEACE & NON-VIOLENCE', 32: 'NATURE’S PROVIDENCE',
    33: 'SELF-KNOWLEDGE', 34: 'THE NOURISHING WAY', 35: 'THE GREAT HARMONY', 36: 'THE SUBTLE LIGHT',
    37: 'WU WEI (NON-ACTION)', 38: 'TRUE VIRTUE (DE)', 39: 'WHOLENESS', 40: 'THE MOTION OF TAO',
    41: 'THE PARADOX OF WISDOM', 42: 'HARMONY OF OPPOSITES', 43: 'NON-RESISTANCE', 44: 'CONTENTMENT',
    45: 'TRANQUIL PERFECTION', 46: 'SUFFICIENT CONTENTMENT', 47: 'INNER PERCEPTION', 48: 'DAILY DECREASING',
    49: 'THE COMPASSIONATE MIND', 50: 'INVULNERABILITY', 51: 'NOURISHMENT', 52: 'MOTHER OF ALL THINGS',
    53: 'THE CLEAR PATH', 54: 'DEEP ROOTS', 55: 'PRIMAL HARMONY', 56: 'THE CLOSED MOUTH',
    57: 'RULING WITH SIMPLICITY', 58: 'FORTUNE & MISFORTUNE', 59: 'FRUGAL RESTRAINT', 60: 'DELICATE GOVERNANCE',
    61: 'YIELDING POWER', 62: 'THE REFUGE', 63: 'THE EASY AND THE GREAT', 64: 'THE FIRST STEP',
    65: 'SUBTLE DEPTH', 66: 'THE LOWEST PLACE', 67: 'THE THREE TREASURES', 68: 'NON-CONTENTION',
    69: 'REVERENCE & CAUTION', 70: 'UNDERSTANDING THE ROOT', 71: 'HUMBLE INQUIRY', 72: 'NATURAL REVERENCE',
    73: 'HEAVEN’S BALANCE', 74: 'THE UNSEEN HAND', 75: 'FREEDOM FROM DESIRE', 76: 'SOFTNESS & FLEXIBILITY',
    77: 'THE UNIVERSAL ARCH', 78: 'THE STRENGTH OF WATER', 79: 'FORGIVENESS', 80: 'THE UTOPIAN VILLAGE',
    81: 'TRUE WORDS'
}

tao_data = []

for idx, m in enumerate(matches):
    raw_num_str = m.group(1).strip().lower()
    num = WORD_TO_NUM.get(raw_num_str, idx + 1)
    
    start_pos = m.end()
    end_pos = matches[idx + 1].start() if idx + 1 < len(matches) else len(full_text)
    raw_content = full_text[start_pos:end_pos].strip()
    
    # Clean text
    clean_lines = [l.strip() for l in raw_content.split('\n') if l.strip()]
    full_clean_text = ' '.join(clean_lines)
    full_clean_text = re.sub(r'\s+', ' ', full_clean_text).strip()
    
    # Roman representation
    rom = int_to_roman(num)
    
    # Extract opening quote
    sentences = re.split(r'(?<=[.!?])\s+', full_clean_text)
    quote = sentences[0] if sentences else full_clean_text[:120]
    if len(quote) < 70 and len(sentences) > 1:
        quote = quote + ' ' + sentences[1]
    if len(quote) > 230:
        quote = quote[:227] + '...'
        
    takeaway = sentences[-1] if len(sentences) > 1 else sentences[0]
    if len(takeaway) < 40 and len(sentences) > 2:
        takeaway = sentences[-2] + ' ' + takeaway
    if len(takeaway) > 220:
        takeaway = takeaway[:217] + '...'

    book_part = 1 if num <= 37 else 2
    discipline_title = 'Tao Te Ching: Book of the Way (Dao)' if book_part == 1 else 'Tao Te Ching: Book of Virtue (De)'
    
    entry = {
        'id': f'tao-chapter-{num}',
        'num': num,
        'book': book_part,
        'bookRoman': f'CHAPTER {rom}',
        'section': num,
        'sectionRoman': rom,
        'title': TITLES.get(num, f'CHAPTER {rom}'),
        'discipline': discipline_title,
        'theme': THEMES.get(num, 'TAO & VIRTUE'),
        'author': 'Lao Tzu',
        'source': f'TAO TE CHING, Chapter {num}',
        'quote': quote.strip(),
        'reflection': full_clean_text,
        'takeaway': takeaway.strip()
    }
    tao_data.append(entry)

out_file = r'C:\Users\Goldi Soni\.gemini\antigravity\scratch\daily-stoic\src\data\taoTeChingData.json'
with open(out_file, 'w', encoding='utf-8') as f:
    json.dump(tao_data, f, indent=2, ensure_ascii=False)

print(f'Successfully exported {len(tao_data)} Tao Te Ching chapters to {out_file}!')
