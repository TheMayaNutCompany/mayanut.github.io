from pathlib import Path
from urllib.parse import quote, urlsplit
from html import escape as e
from html.parser import HTMLParser
import json,re,hashlib
P=Path(__file__).parent
import sys
OUT=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else P.parent
OUT.mkdir(parents=True,exist_ok=True)
CONFIG = [('en', 'en', 'English', 'English', 'Search languages', 'No matching languages'), ('zh-hans', 'zh-Hans', '简体中文', 'Simplified Chinese Mandarin', '搜索语言', '找不到匹配的语言'), ('hi', 'hi', 'हिन्दी', 'Hindi', 'भाषा खोजें', 'कोई भाषा नहीं मिली'), ('es', 'es', 'Español', 'Spanish', 'Buscar idiomas', 'No hay idiomas que coincidan'), ('ar', 'ar', 'العربية', 'Arabic Modern Standard', 'البحث عن لغة', 'لا توجد لغة مطابقة'), ('fr', 'fr', 'Français', 'French', 'Rechercher une langue', 'Aucune langue ne correspond'), ('bn', 'bn', 'বাংলা', 'Bengali Bangla', 'ভাষা খুঁজুন', 'মিলে যায় এমন ভাষা নেই'), ('pt', 'pt-BR', 'Português (Brasil)', 'Portuguese Brazilian', 'Buscar idiomas', 'Nenhum idioma encontrado'), ('ru', 'ru', 'Русский', 'Russian', 'Поиск языка', 'Ничего не найдено'), ('id', 'id', 'Bahasa Indonesia', 'Indonesian', 'Cari bahasa', 'Tidak ada bahasa yang cocok'), ('ur', 'ur', 'اردو', 'Urdu', 'زبان تلاش کریں', 'کوئی مماثل زبان نہیں ملی'), ('de', 'de', 'Deutsch', 'German', 'Sprache suchen', 'Keine passende Sprache gefunden'), ('ja', 'ja', '日本語', 'Japanese', '言語を検索', '該当する言語がありません'), ('pcm', 'pcm', 'Naijá (Nigerian Pidgin)', 'Nigerian Pidgin Naija', 'Find language', 'We no find any language wey match'), ['mr', 'mr', 'मराठी', 'Marathi', 'भाषा शोधा', 'जुळणारी भाषा सापडली नाही'], ['vi', 'vi', 'Tiếng Việt', 'Vietnamese', 'Tìm ngôn ngữ', 'Không tìm thấy ngôn ngữ phù hợp'], ['te', 'te', 'తెలుగు', 'Telugu', 'భాషను వెతకండి', 'సరిపోలే భాష కనబడలేదు'], ['tr', 'tr', 'Türkçe', 'Turkish', 'Dil ara', 'Eşleşen dil bulunamadı'], ['sw', 'sw', 'Kiswahili', 'Swahili', 'Tafuta lugha', 'Hakuna lugha inayolingana'], ['tl', 'tl', 'Tagalog', 'Tagalog', 'Maghanap ng wika', 'Walang wikang tumutugma'], ['ta', 'ta', 'தமிழ்', 'Tamil', 'மொழியைத் தேடுங்கள்', 'பொருந்தும் மொழி இல்லை'], ['fa', 'fa', 'فارسی', 'Persian Farsi', 'جست\u200cوجوی زبان', 'زبانی مطابق جست\u200cوجو یافت نشد'], ['ko', 'ko', '한국어', 'Korean', '언어 검색', '일치하는 언어가 없습니다'], ['th', 'th', 'ไทย', 'Thai', 'ค้นหาภาษา', 'ไม่พบภาษาที่ตรงกัน'], ['it', 'it', 'Italiano', 'Italian', 'Cerca una lingua', 'Nessuna lingua corrispondente'], ['gu', 'gu', 'ગુજરાતી', 'Gujarati', 'ભાષા શોધો', 'મેળ ખાતી ભાષા મળી નથી'], ['pl', 'pl', 'Polski', 'Polish', 'Szukaj języka', 'Nie znaleziono pasujących języków'], ['uk', 'uk', 'Українська', 'Ukrainian', 'Знайти мову', 'Немає мов, що відповідають пошуку'], ('ht', 'ht', 'Kreyòl ayisyen', 'Haitian Creole Kreyol', 'Chèche yon lang', 'Pa gen lang ki koresponn')]
L={r[0]:r[2] for r in CONFIG}
TAG={r[0]:r[1] for r in CONFIG}
META={r[0]:r[3:] for r in CONFIG}
PATH=dict(zip('home store powder flour cookies about recipes nutrition tree faq gallery research contact feedback privacy terms accessibility sitemap'.split(), ['', 'store.html','mayanut-powder.html','mayanut-flour.html','mayanut-cookies.html','about.html','recipes.html','nutrition.html','alicastrum-brosimum-alicastrum.html','faq.html','gallery.html','research.html','contact.html','feedback.html','privacy.html','terms.html','accessibility.html','sitemap.html']))
MAIN=['home','store','recipes','nutrition','about']
FOOT={'company':['home','about','tree','gallery','contact','feedback'],'explore':['store','powder','flour','cookies','recipes','research'],'info':['faq','nutrition','accessibility','privacy','terms','sitemap']}
BASE='https://www.mayanut.com'
def path(l,k):
 return ('/' if l=='en' else '/'+l+'/')+PATH[k]
def disk(u):
 return u.lstrip('/')+('index.html' if u.endswith('/') else '')
def write(filename,data):
 t=OUT/filename;t.parent.mkdir(parents=True,exist_ok=True);t.write_text(data)
class Comments(HTMLParser):
 def __init__(self, text):
  super().__init__(convert_charrefs=False); self.r=[]; self.s=text; self.lines=[0]+[m.end() for m in re.finditer('\n',text)]; self.feed(text)
 def handle_comment(self,data):
  line,col=self.getpos(); i=self.lines[line-1]+col
  if self.s.startswith('<!--',i):
   j=self.s.find('-->',i+4)
   if j>=0:self.r.append((i,j+3))
def strip(s):
 for i,j in reversed(Comments(s).r):s=s[:i]+s[j:]
 return s
D={l:json.loads((P/(l+'.json')).read_text()) for l in L}
IMG='/assets/brand/maya-icon-512.png'
FOOD='/the-mayanut-company-product-pouch.png'
def alt(l,k):
 return '\n'.join('<link rel="alternate" hreflang="'+language+'" href="'+BASE+path(lang,k)+'">' for lang,language in [(x,TAG[x]) for x in L]+[('en','x-default')])
def langs(l,k,cls=''):
 d=D[l]
 english,search,empty=META[l]
 items=''.join(f'<a hreflang="{TAG[x]}" lang="{TAG[x]}" dir="auto" href="{path(x,k)}" data-lang-search="{e(n+" "+META[x][0]+" "+TAG[x])}"'+(' aria-current="page"' if l==x else '')+'>'+e(n)+'</a>' for x,n in L.items())
 return f'<details class="mn-language-picker {e(cls)}"><summary>{e(d["language"])}: <bdi lang="{TAG[l]}">{e(L[l])}</bdi></summary><div class="mn-language-panel"><label hidden class="mn-language-search">{e(search)} <input type="search" autocomplete="off"></label><nav class="mn-language-grid" aria-label="{e(d["language"])}">{items}</nav><p class="mn-language-empty" aria-live="polite" hidden>{e(empty)}</p></div></details>'
def link(l,k,label=None):
 return '<a href="'+path(l,k)+'">'+e(label or D[l][k][0])+'</a>'
def mail(l,key='emailFeedback',feedback=True):
 d=D[l]; q='?subject='+quote(d['feedbackSubject'] if feedback else d['siteUpdates'])
 return '<a class="cta" href="mailto:info@mayanut.com'+q+'">'+e(d[key])+'</a>'
ASSETS=[{'path':p.relative_to(OUT).as_posix()} for p in sorted((OUT/'assets/gallery/field-notes').glob('*.webp'))]
GALLERY=['/'+x['path'] for x in ASSETS if x['path'].startswith('assets/gallery/field-notes/') and x['path'].endswith('.webp') and 'august-' not in x['path']]
SOC=[('Instagram','https://www.instagram.com/mayanutcompany/'),('Facebook','https://www.facebook.com/profile.php?id=61586367136747'),('Threads','https://www.threads.com/@mayanutcompany'),('YouTube','https://www.youtube.com/@mayanutcompany'),('X','https://x.com/mayanutcompany')]
def new(l,k):
 d=D[l]; title,lead,*body=d[k]; label=d['feedback'][0]; text=''.join('<p>'+e(x)+'</p>' for x in body).replace('Brosimum alicastrum','<i><bdi lang="la" dir="ltr">Brosimum alicastrum</bdi></i>')
 if k in ('store','powder','flour','cookies'):text+='<p class="status">'+e(d['availability'])+': '+e(d['store'][-1])+'</p>'
 if k in ('feedback','contact','accessibility'):
  text+='<p>'+mail(l)+' <bdi><a href="mailto:info@mayanut.com">info@mayanut.com</a></bdi></p>'
 if k in ('privacy','terms'):
  text+='<p>'+link('en',k,d['viewOriginal'])+'</p>'
 extra=''
 if k in ('home','store','sitemap'):
  keys={'home':['store','recipes','nutrition','tree','about','feedback'],'store':['powder','flour','cookies'],'sitemap':list(PATH)}[k]
  extra='<section aria-label="'+e(d['explore'])+'" class="edition-cards">'+''.join('<article><h2>'+link(l,x)+'</h2><p>'+e(d[x][1])+'</p></article>' for x in keys if x!=k)+'</section>'
 if k=='gallery':
  extra='<section class="edition-cards gallery" aria-label="'+e(title)+'">'+''.join('<img loading="lazy" src="'+e(u)+'" alt="'+e(d.get('photos',[])[i] if len(d.get('photos',[]))>i else d['tree'][0])+'">' for i,u in enumerate(GALLERY))+'</section>'
 if k in ('home','powder','store','tree','about'):
  pic={'home':FOOD,'powder':FOOD,'store':FOOD,'tree':'/assets/gallery/field-notes/mayanut-fruit-and-seed.webp','about':IMG}[k]
  pic='<img class="edition-photo" src="'+pic+'" alt="">'
 else:pic=''
 if k not in ('home','store','feedback','privacy','terms','sitemap'):
  text+='<p class="edition-cross">'+link(l,'store',d['viewStore'])+' · '+link(l,'feedback')+'</p>'
 if k=='research':text+='<p>'+link('en','research',d['viewOriginal'])+'</p>'
 if k=='home':text+='<p>'+link(l,'store',d['viewStore'])+'</p>'
 direction='rtl' if l in ('ar','ur','fa','arz','apc','pnb','apd','arq','ary') else 'ltr'
 return f"""<!doctype html>
<html lang="{TAG[l]}" dir="{direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ff8800"><meta name="description" content="{e(lead)}"><title>{e(title)} | The MayaNut Company</title><link rel="canonical" href="{BASE+path(l,k)}">
{alt(l,k)}
<link rel="icon" href="/assets/brand/maya-icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/assets/brand/maya-icon-180.png"><link rel="stylesheet" href="/assets/mn-six-v1.css"><link rel="stylesheet" href="/assets/mn-language-picker-v2.css"><script src="/assets/mn-language-picker-v2.js" defer></script></head>
<body><a class="edition-skip" href="#main-content">{e(d['skip'])}</a>
<header class="edition-header"><div class="edition-head"><a class="edition-brand" href="{path(l,'home')}"><img src="{IMG}" alt=""><bdi>The MayaNut Company</bdi></a><nav class="edition-mainnav" aria-label="{e(d['menu'])}">{''.join(link(l,x) for x in MAIN)}{link(l,'feedback')}</nav></div>{langs(l,k)}</header>
<main id="main-content" tabindex="-1"><section class="edition-hero"><div><h1>{e(title)}</h1><p class="edition-lead">{e(lead)}</p>{text}</div>{pic}</section>{extra}</main>
<footer class="edition-footer"><section class="edition-update"><div><h2>{e(d['siteUpdates'])}</h2>{mail(l,'newsletter',False)}</div><div class="edition-social">{''.join(f'<a href="{u}" lang="en">{n}</a>' for n,u in SOC)}</div></section><div class="edition-columns">{''.join('<nav aria-label="'+e(d[heading])+'"><h2>'+e(d[heading])+'</h2><ul>'+''.join('<li>'+link(l,x)+'</li>' for x in keys)+'</ul></nav>' for heading,keys in FOOT.items())}</div><small dir="ltr">The MayaNut Company, Inc.</small></footer></body></html>"""

for l in L:
 for k in PATH:
  if l=='en' and k not in ('cookies','contact','feedback','sitemap'):continue
  if l=='es' and k=='about':continue
  write(disk(path(l,k)),new(l,k))
write('assets/mn-six-v1.css',(P/'mn-six-v1.css').read_text())
write('assets/mn-language-picker-v2.css',(P/'picker.css').read_text())
write('assets/mn-language-picker-v2.js',(P/'picker.js').read_text())
