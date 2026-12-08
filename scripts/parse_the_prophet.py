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

def clean_ocr(text):
    # Remove URLs
    text = re.sub(r'https?://[^\s]+', '', text)
    # Remove soft hyphens
    text = text.replace('\xad\n', '').replace('\xad', '').replace('­\n', '').replace('­', '')
    # Remove page numbers
    text = re.sub(r'(?:^|\n)\s*\d+\s*(?:\n|$)', '\n', text)
    
    # Specific OCR corrections from scan
    fixes = [
        ('Almi tra', 'Almitra'),
        ('Almitm', 'Almitra'),
        ('saymg', 'saying'),
        ('saymg,', 'saying,'),
        ('Drinkmg', 'Drinking'),
        ('Drinkmg.', 'Drinking.'),
        ('pnestess', 'priestess'),
        ('we3 ver', 'weaver'),
        ('SelfKnow ledge', 'Self-Knowledge'),
        ('Self-Know ledge', 'Self-Knowledge'),
        ('stan<l', 'stand'),
        ('nakd', 'naked'),
        ('ecstacy', 'ecstasy'),
        ('possess10ns', 'possessions'),
        ('b-:ickward', 'backward'),
        ('se·nt', 'sent'),
        ('1s', 'is'),
        ('1t', 'it'),
        ('s1crnn', 'physician'),
        ('wmdows', 'windows'),
        ('moorint!;s', 'moorings'),
        ('agam', 'again'),
        ('-Religion', 'Religion'),
        ('the ref ore', 'therefore'),
        ('ram.', 'rain.'),
        ('v01ce', 'voice'),
        ('sevet1th', 'seventh'),
        ("regret'?", "regret?"),
        ("them'?", "them?"),
        ("cups'?", "cups?"),
        ("master'?", "master?"),
        ("Time'?", "Time?"),
        ("sky'?", "sky?"),
        ("attainable'?", "attainable?"),
        ("souls'?", "souls?"),
        ("decay'?", "decay?"),
        ("drink =t", "drink it"),
        ('Almitm', 'Almitra')
    ]
    for old, new in fixes:
        text = text.replace(old, new)
        
    return text

def parse_the_prophet():
    reader = pypdf.PdfReader(r'D:\The Prophet Ebook by Kahlil Gibran.pdf')
    
    discourses_def = [
        (1, 'The Coming of the Ship', 10, 19, 'SEEKING & DEPARTURE',
         "A seeker of silences am I, and what treasure have I found in silences that I may dispense with confidence? If this is my day of harvest, in what fields have I sowed the seed, and in what unremembered seasons?"),
        
        (2, 'On Love', 19, 24, 'SACRED LOVE',
         "Love gives naught but itself and takes naught but from itself. Love possesses not nor would it be possessed; for love is sufficient unto love."),
        
        (3, 'On Marriage', 24, 27, 'UNION & SPACE',
         "Let there be spaces in your togetherness, and let the winds of the heavens dance between you. Love one another, but make not a bond of love: let it rather be a moving sea between the shores of your souls."),
        
        (4, 'On Children', 27, 30, 'ANCESTRY & BECOMING',
         "Your children are not your children. They are the sons and daughters of Life's longing for itself. They come through you but not from you, and though they are with you yet they belong not to you."),
        
        (5, 'On Giving', 30, 35, 'GENEROSITY & DETACHMENT',
         "You give but little when you give of your possessions. It is when you give of yourself that you truly give."),
        
        (6, 'On Eating and Drinking', 35, 38, 'COMMUNION & NOURISHMENT',
         "Would that you could live on the fragrance of the earth, and like an air plant be sustained by the light. But since you must kill to eat, and rob the young of its mother's milk to quench your thirst, let it then be an act of worship."),
        
        (7, 'On Work', 38, 43, 'LOVE MADE VISIBLE',
         "Work is love made visible. And if you cannot work with love but only with distaste, it is better that you should leave your work and sit at the gate of the temple and take alms of those who work with joy."),
        
        (8, 'On Joy and Sorrow', 43, 45, 'MASKS OF THE HEART',
         "Your joy is your sorrow unmasked. And the selfsame well from which your laughter rises was oftentimes filled with your tears. The deeper that sorrow carves into your being, the more joy you can contain."),
        
        (9, 'On Houses', 45, 49, 'SANCTUARY & DESIRE',
         "Your house is your larger body. It grows in the sun and sleeps in the stillness of the night; and it is not dreamless. Does your house not dream? and dreaming, leave the city for grove or hilltop?"),
        
        (10, 'On Clothes', 49, 51, 'VEILS OF PURITY',
         "Your clothes conceal much of your beauty, yet they hide not the unbeautiful. And though you seek in garments the freedom of privacy you may find in them a harness and a chain."),
        
        (11, 'On Buying and Selling', 51, 53, 'JUSTICE & EXCHANGE',
         "To you the earth yields her fruit, and you shall not want if you but know how to fill your hands. It is in exchanging the gifts of the earth that you shall find abundance and be satisfied."),
        
        (12, 'On Crime and Punishment', 53, 60, 'GUILT & FORGIVENESS',
         "You cannot separate the just from the unjust and the good from the wicked; for they stand together before the face of the sun even as the black thread and the white are woven together."),
        
        (13, 'On Laws', 60, 63, 'FREEDOM BEYOND RULES',
         "You delight in laying down laws, yet you delight more in breaking them. Like children playing by the ocean who build sand-towers and then destroy them with laughter."),
        
        (14, 'On Freedom', 63, 66, 'CHAINS OF LONGING',
         "You can only be free when even the desire of seeking freedom becomes a harness to you, and when you cease to speak of freedom as a goal and a fulfillment."),
        
        (15, 'On Reason and Passion', 66, 69, 'RUDDER & SAILS',
         "Your reason and your passion are the rudder and the sails of your seafaring soul. If either your sails or your rudder be broken, you can but toss and drift, or else be held at a standstill in mid-seas."),
        
        (16, 'On Pain', 69, 72, 'THE BREAKING OF THE SHELL',
         "Your pain is the breaking of the shell that encloses your understanding. Even as the stone of the fruit must break, that its heart may stand in the sun, so must you know pain."),
        
        (17, 'On Self-Knowledge', 72, 74, 'THE UNCHARTED SEA',
         "Say not, 'I have found the truth,' but rather, 'I have found a truth.' Say not, 'I have found the path of the soul.' Say rather, 'I have met the soul walking upon my path.' For the soul walks upon all paths."),
        
        (18, 'On Teaching', 74, 76, 'THRESHOLD OF WISDOM',
         "No man can reveal to you aught but that which already lies half asleep in the dawning of your knowledge. The teacher if he is indeed wise does not bid you enter the house of his wisdom, but rather leads you to the threshold of your own mind."),
        
        (19, 'On Friendship', 76, 78, 'NEEDS & COMFORT',
         "Your friend is your needs answered. He is your field which you sow with love and reap with thanksgiving. And he is your board and your fireside."),
        
        (20, 'On Talking', 78, 80, 'SILENCE & SPEECH',
         "You talk when you cease to be at peace with your thoughts; and when you can no longer dwell in the solitude of your heart you live in your lips, and sound is a diversion and a pastime."),
        
        (21, 'On Time', 80, 82, 'THE MEASURELESS ETERNAL',
         "You would measure time the measureless and the immeasurable. You would adjust your conduct and even direct the course of your spirit according to hours and seasons. Yet the timeless in you is aware of life's timelessness."),
        
        (22, 'On Good and Evil', 82, 86, 'THE GIANT WITHIN',
         "Of the good in you I can speak, but not of the evil. For what is evil but good tortured by its own hunger and thirst? Truly when good is hungry it seeks food even in dark caves, and when it thirsts it drinks even of dead waters."),
        
        (23, 'On Prayer', 86, 90, 'THE EXPANSION OF SPIRIT',
         "You pray in your distress and in your need; would that you might pray also in the fullness of your joy and in your days of abundance. For what is prayer but the expansion of yourself into the living ether?"),
        
        (24, 'On Pleasure', 90, 94, 'FLOWER & BEE',
         "Pleasure is a freedom-song, but it is not freedom. It is the blossoming of your desires, but it is not their fruit. And now you ask in your heart, 'How shall we distinguish that which is good in pleasure from that which is not good?'"),
        
        (25, 'On Beauty', 94, 98, 'ETERNITY IN THE MIRROR',
         "Beauty is not a need but an ecstasy. It is not a mouth thirsting nor an empty hand stretched forth, but rather a heart enflamed and a soul enchanted. Beauty is eternity gazing at itself in a mirror. But you are eternity and you are the mirror."),
        
        (26, 'On Religion', 98, 101, 'DAILY LIFE AS TEMPLE',
         "Your daily life is your temple and your religion. Whenever you enter into it take with you your all. Take the plough and the forge and the mallet and the lute, the things you have fashioned in necessity or for delight."),
        
        (27, 'On Death', 101, 104, 'MELTING INTO THE SUN',
         "For what is it to die but to stand naked in the wind and to melt into the sun? And what is it to cease breathing, but to free the breath from its restless tides, that it may rise and expand and seek God unencumbered?"),
        
        (28, 'The Farewell', 104, 122, 'THE RETURNING SEED',
         "A little while, a moment of rest upon the wind, and another woman shall bear me. Farewell to you and the youth I have spent with you. It was but yesterday we met in a dream. You have sung to me in my aloneness, and I of your longings have built a tower in the sky.")
    ]
    
    entries = []
    
    for num, title, start_p, end_p, theme, curated_quote in discourses_def:
        raw_pages = []
        for p in range(start_p - 1, end_p - 1):
            raw_pages.append(reader.pages[p].extract_text())
            
        full_text = '\n'.join(raw_pages)
        cleaned = clean_ocr(full_text)
        
        # Clean leading prompt lines if starting with 'speak save of that' for Love
        if num == 2 and 'speak save of that' in cleaned:
            idx = cleaned.find('Then said Almitra, Speak to us of Love')
            if idx != -1:
                cleaned = cleaned[idx:]
                
        # Split into paragraphs and reconstruct cleanly
        paragraphs = [p.strip() for p in cleaned.split('\n\n') if p.strip()]
        cleaned_reflection = ' '.join(cleaned.split())
        
        # Takeaway
        sentences = re.split(r'(?<=[.!?])\s+', curated_quote)
        takeaway = sentences[0] if sentences else curated_quote
        if len(takeaway) > 160:
            takeaway = takeaway[:157] + '...'
            
        entry = {
            "id": f"prophet-discourse-{num}",
            "num": num,
            "book": num,
            "bookRoman": f"DISCOURSE {to_roman(num)}",
            "section": num,
            "sectionRoman": to_roman(num),
            "title": title.upper(),
            "discipline": f"The Prophet: Kahlil Gibran — {title}",
            "theme": theme,
            "author": "Kahlil Gibran",
            "source": f"THE PROPHET, {title}",
            "quote": curated_quote,
            "reflection": cleaned_reflection,
            "takeaway": takeaway
        }
        entries.append(entry)
        
    print(f"Generated {len(entries)} entries for The Prophet.")
    out_path = r"C:\Users\Goldi Soni\.gemini\antigravity\scratch\daily-stoic\src\data\theProphetData.json"
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(entries, f, indent=2, ensure_ascii=False)
        
    print(f"Wrote {len(entries)} entries to {out_path}")

if __name__ == "__main__":
    parse_the_prophet()
