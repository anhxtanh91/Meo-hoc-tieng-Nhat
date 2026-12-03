# Tạo giọng mẫu từ VOICEVOX engine (chạy trong GitHub Actions) để chủ app nghe và chọn.
import json, os, subprocess, urllib.parse, urllib.request

API = 'http://localhost:50021'
TEXT = 'はじめまして。今日から一緒に日本語を勉強しましょう。毎日少しずつ頑張れば、きっと上手になりますよ。'
WANT = ['No.7', '九州そら', '冥鳴ひまり', 'もち子さん', '春日部つむぎ', '四国めたん', '雨晴はう', '小夜/SAYO', '青山龍星', '玄野武宏']
OUT = 'audio-samples'
os.makedirs(OUT, exist_ok=True)


def get(path):
    return json.load(urllib.request.urlopen(API + path))


def synth(text, sid):
    q = urllib.request.urlopen(urllib.request.Request(
        API + '/audio_query?' + urllib.parse.urlencode({'text': text, 'speaker': sid}), method='POST')).read()
    req = urllib.request.Request(API + '/synthesis?' + urllib.parse.urlencode({'speaker': sid}), data=q,
                                 headers={'Content-Type': 'application/json'}, method='POST')
    return urllib.request.urlopen(req).read()


print('version', get('/version'))
speakers = get('/speakers')
print('all:', [(s['name'], [(t['name'], t['id']) for t in s['styles']]) for s in speakers])
items = []
for sp in speakers:
    if sp['name'] not in WANT:
        continue
    st = next((t for t in sp['styles'] if t['name'] in ('ノーマル', 'ふつう')), sp['styles'][0])
    sid = st['id']
    base = f'{OUT}/v{sid}'
    open(base + '.wav', 'wb').write(synth(TEXT, sid))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', base + '.wav', '-ac', '1', '-b:a', '48k', base + '.mp3'], check=True)
    os.remove(base + '.wav')
    items.append((sp['name'], st['name'], sid))
    print('ok', sp['name'], st['name'], sid)

rows = ''.join(f'<li><b>Giọng {i + 1}</b> ({n}, mã {sid})<br><audio controls preload="none" src="v{sid}.mp3"></audio></li>'
               for i, (n, s, sid) in enumerate(items))
open(f'{OUT}/index.html', 'w').write(f'''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chọn giọng đọc</title><style>body{{font-family:sans-serif;max-width:560px;margin:24px auto;padding:0 16px;background:#fdf6e3}}li{{margin:14px 0}}audio{{width:100%}}</style>
<h1>Chọn giọng đọc</h1><p>Câu mẫu: {TEXT}</p><ol style="list-style:none;padding:0">{rows}</ol>
<p style="color:#777">Giọng tạo bằng VOICEVOX.</p>''')
json.dump(items, open(f'{OUT}/voices.json', 'w'), ensure_ascii=False)
