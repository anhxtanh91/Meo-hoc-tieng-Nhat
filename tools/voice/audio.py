# Tạo sẵn file âm thanh cho app bằng VOICEVOX (chạy trong GitHub Actions).
#   plan            : so tools/voice/texts.json với audio/ đã có, ghi todo.json (các câu còn thiếu)
#   synth I N       : đọc phần I trong N phần của todo.json, ghi out/<key>.mp3 (cần VOICEVOX ở cổng 50021)
#   finish          : chép out/ vào audio/, xóa file thừa, ghi audio/index.json
import json, os, re, shutil, subprocess, sys, urllib.parse, urllib.request

API = 'http://localhost:50021'
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
AUDIO = os.path.join(ROOT, 'audio')
VOICES = json.load(open(os.path.join(HERE, 'voices.json')))
# Đổi số này khi đổi cách tạo âm thanh để tạo lại toàn bộ
RULE = 2
SETUP = {'voices': VOICES, 'rule': RULE}


def load_texts():
    return json.load(open(os.path.join(HERE, 'texts.json')))


def meta_path():
    return os.path.join(AUDIO, 'meta.json')


def plan():
    texts = load_texts()
    old = json.load(open(meta_path())) if os.path.exists(meta_path()) else {}
    same_voice = old.get('voices') == VOICES
    same_rule = old.get('rule') == RULE
    # Cùng giọng: chỉ tạo câu còn thiếu; đổi cách tạo: tạo lại thêm các từ có cách đọc cần kiểm tra
    todo = [t for t in texts if not same_voice or not os.path.exists(os.path.join(AUDIO, t['key'] + '.mp3'))
            or (not same_rule and t.get('kana'))]
    json.dump(todo, open(os.path.join(ROOT, 'todo.json'), 'w'), ensure_ascii=False)
    print('texts', len(texts), 'todo', len(todo), 'same_voice', same_voice, 'same_rule', same_rule)


def kata(s):
    return ''.join(chr(ord(c) + 0x60) if 'ぁ' <= c <= 'ゖ' else c for c in s)


def norm_reading(s):
    # Bỏ dấu ngữ điệu, ranh giới cụm, dấu câu; trường âm viết kiểu nào cũng như nhau
    s = re.sub(r"[\s'/_、。，,？?！!・「」ー〜]", '', kata(s))
    s = s.replace('ヲ', 'オ').replace('ヅ', 'ズ').replace('ヂ', 'ジ')
    # Trường âm: こう = コオ, せい = セエ (VOICEVOX viết theo nguyên âm)
    s = re.sub('([オコゴソゾトドノホボポモヨョロ])ウ', r'\1オ', s)
    s = re.sub('([エケゲセゼテデネヘベペメレ])イ', r'\1エ', s)
    return s


fixed = 0


def query(text, sid):
    return json.loads(urllib.request.urlopen(urllib.request.Request(
        API + '/audio_query?' + urllib.parse.urlencode({'text': text, 'speaker': sid}), method='POST')).read())


def synth_one(text, sid, kana=''):
    global fixed
    q = query(text, sid)
    # Máy đọc chữ Hán khác cách đọc trong bài: đọc theo kana cho đúng
    if kana and norm_reading(q.get('kana', '')) != norm_reading(kana):
        print('reading', text, q.get('kana'), '->', kana, flush=True)
        fixed += 1
        q = query(kana, sid)
    q['prePhonemeLength'] = 0.05
    q['postPhonemeLength'] = 0.15
    q['outputSamplingRate'] = 24000
    q['outputStereo'] = False
    req = urllib.request.Request(API + '/synthesis?' + urllib.parse.urlencode({'speaker': sid}),
                                 data=json.dumps(q).encode(), headers={'Content-Type': 'application/json'}, method='POST')
    return urllib.request.urlopen(req, timeout=120).read()


def synth(i, n):
    todo = json.load(open(os.path.join(ROOT, 'todo.json')))[i::n]
    out = os.path.join(ROOT, 'out')
    os.makedirs(out, exist_ok=True)
    bad = 0
    for j, t in enumerate(todo):
        sid = VOICES['B' if t['who'] == 'B' else 'A']['id']
        try:
            wav = synth_one(t['text'], sid, t.get('kana', ''))
        except Exception as e:
            bad += 1
            print('fail', t['key'], t['text'][:30], e)
            continue
        wp = os.path.join(out, t['key'] + '.wav')
        open(wp, 'wb').write(wav)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wp, '-ac', '1', '-b:a', '40k', wp[:-4] + '.mp3'], check=True)
        os.remove(wp)
        if j % 200 == 0:
            print(f'shard {i}: {j}/{len(todo)}', flush=True)
    print(f'shard {i} done, {len(todo) - bad} ok, {bad} failed, {fixed} read by kana')


def finish():
    texts = load_texts()
    old = json.load(open(meta_path())) if os.path.exists(meta_path()) else {}
    os.makedirs(AUDIO, exist_ok=True)
    if old.get('voices') != VOICES:
        for f in os.listdir(AUDIO):
            if f.endswith('.mp3'):
                os.remove(os.path.join(AUDIO, f))
    out = os.path.join(ROOT, 'out')
    if os.path.isdir(out):
        for f in os.listdir(out):
            if f.endswith('.mp3'):
                shutil.move(os.path.join(out, f), os.path.join(AUDIO, f))
    keep = {t['key'] for t in texts}
    for f in os.listdir(AUDIO):
        if f.endswith('.mp3') and f[:-4] not in keep:
            os.remove(os.path.join(AUDIO, f))
    have = sorted(f[:-4] for f in os.listdir(AUDIO) if f.endswith('.mp3'))
    credit = ', '.join(dict.fromkeys('VOICEVOX:' + v['name'] for v in VOICES.values()))
    json.dump({'credit': credit, 'ver': f'{credit}|{RULE}', 'keys': have}, open(os.path.join(AUDIO, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump({**SETUP, 'count': len(have)}, open(meta_path(), 'w'), ensure_ascii=False)
    print('audio files', len(have), 'of', len(texts))


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'plan': plan()
    elif cmd == 'synth': synth(int(sys.argv[2]), int(sys.argv[3]))
    elif cmd == 'finish': finish()
