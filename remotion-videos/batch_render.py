#!/usr/bin/env python3
"""
批量渲染所有母卡为 Remotion 视频
用法: python batch_render.py [--limit N] [--start N]
"""

import json, os, sys, re, asyncio, subprocess, shutil, time
import edge_tts

TS_FILE = r"D:\智能体\msk-family-rehab-agent\src\features\plans\data\mskMasterCards.ts"
PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(PROJECT_DIR, "public")
OUT_DIR = os.path.join(PROJECT_DIR, "out")
EDGE_EXE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

os.makedirs(PUBLIC_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "zh-CN-XiaoxiaoNeural"

# ── Card extraction ──

def extract_cards(filepath: str) -> list[dict]:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    cards = []
    pattern = re.compile(r"\{\s*id\s*:\s*'([^']+)'")
    starts = [(m.start(), m.group(1)) for m in pattern.finditer(content)]
    for i, (start, cid) in enumerate(starts):
        end = starts[i+1][0] if i+1 < len(starts) else content.find('];', start)
        text = content[start:end].strip().rstrip(',')
        card = parse_card(text)
        if card: cards.append(card)
    return cards

def parse_card(text: str) -> dict | None:
    card = {}
    for field in ['id','name','condition','category','user','painRule','setsReps','frequency']:
        m = re.search(rf"{field}\s*:\s*'([^']*)'", text)
        if m: card[field] = m.group(1)
    m = re.search(r"mandatory\s*:\s*(true|false)", text)
    if m: card['mandatory'] = m.group(1) == 'true'
    m = re.search(r"content\s*:\s*'", text)
    if m:
        start = m.end()
        end_m = re.search(r"',\s*(?:painRule|setsReps|frequency|redFlags)\s*:", text[start:])
        content = text[start:start+end_m.start()] if end_m else text[start:]
        card['content'] = content.strip().rstrip("',")
    rf = re.search(r"redFlags\s*:\s*\[(.*?)\]", text, re.DOTALL)
    if rf:
        card['redFlags'] = re.findall(r"'([^']*)'", rf.group(1))
    else:
        card['redFlags'] = []
    return card if card.get('id') else None

# ── Audio generation ──

async def tts_with_retry(text: str, out_path: str, max_retries: int = 5):
    """Generate TTS with retry on network error."""
    for attempt in range(max_retries):
        try:
            communicate = edge_tts.Communicate(text, VOICE)
            await communicate.save(out_path)
            return True
        except Exception as e:
            if attempt < max_retries - 1:
                wait = (attempt + 1) * 5
                print(f"    TTS重试 {attempt+1}/{max_retries} ({wait}s后)...")
                await asyncio.sleep(wait)
            else:
                raise e
    return False

async def gen_card_audio(card: dict) -> dict:
    """Generate audio files for a card. Returns {audioKey: filename}."""
    cid = card['id']
    files = {}

    # Title audio
    title_text = card.get('name', '')
    fname = f"{cid}-title.mp3"
    await tts_with_retry(title_text, os.path.join(PUBLIC_DIR, fname))
    files['title'] = fname

    # Content points - split by numbered markers
    content = card.get('content', '')
    points = re.split(r'[①②③④⑤⑥⑦⑧]', content)
    points = [p.strip() for p in points if len(p.strip()) > 3]

    for i, pt in enumerate(points):
        fname = f"{cid}-p{i}.mp3"
        await tts_with_retry(pt, os.path.join(PUBLIC_DIR, fname))
        files[f'p{i}'] = fname

    # Safety audio
    pain = card.get('painRule', '')
    flags = card.get('redFlags', [])
    if pain or flags:
        safety_text = ""
        if pain:
            safety_text += f"安全规则：{pain}。"
        if flags:
            safety_text += f"出现以下情况请就医：{'、'.join(flags[:5])}。"
        fname = f"{cid}-safety.mp3"
        await tts_with_retry(safety_text, os.path.join(PUBLIC_DIR, fname))
        files['safety'] = fname

    # Exercise audio for training cards
    ex_map = {
        'cat_cow': '猫牛式：四肢着地，配合呼吸进行脊柱的屈曲和伸展。',
        'bridge': '桥式运动：仰卧，收紧臀部抬离床面。',
        'seated_knee_extension': '坐位伸膝：坐位，缓慢伸直小腿，感受大腿前侧收缩。',
        'clamshell': '蚌式开合：侧卧，膝盖像蚌壳一样打开和合上。',
    }
    card_exercises = {
        'LBP-01': ['cat_cow', 'bridge'],
        'KOA-02': ['seated_knee_extension', 'clamshell'],
    }.get(cid, [])

    for i, ex_id in enumerate(card_exercises):
        fname = f"{cid}-ex{i}.mp3"
        await tts_with_retry(ex_map.get(ex_id, ''), os.path.join(PUBLIC_DIR, fname))
        files[f'ex{i}'] = fname

    return files

# ── Calculate duration ──

def calc_duration(card: dict) -> int:
    """Calculate total frames for a card video."""
    cid = card['id']
    exercises = {
        'LBP-01': ['cat_cow', 'bridge'],
        'KOA-02': ['seated_knee_extension', 'clamshell'],
    }.get(cid, [])
    is_training = len(exercises) > 0 and card.get('category') != 'other'

    if is_training:
        return 90 + (len(exercises) * 540) + 120

    content = card.get('content', '')
    points = re.split(r'[①②③④⑤⑥⑦⑧]', content)
    points = [p for p in points if len(p.strip()) > 3]
    has_safety = bool(card.get('painRule') or card.get('redFlags'))
    return 90 + (len(points) * 240) + (150 if has_safety else 0) + 120

# ── Main ──

async def main():
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--limit', type=int, default=0)
    parser.add_argument('--start', type=int, default=0)
    parser.add_argument('--card', type=str, default='')
    args = parser.parse_args()

    cards = extract_cards(TS_FILE)
    print(f"📄 提取到 {len(cards)} 张母卡")

    if args.card:
        cards = [c for c in cards if c['id'] == args.card]
    if args.start:
        cards = cards[args.start:]
    if args.limit:
        cards = cards[:args.limit]

    total = len(cards)
    print(f"🎬 渲染 {total} 张")
    start_time = time.time()

    results = []
    for i, card in enumerate(cards):
        cid = card['id']
        card_start = time.time()

        # Skip if already rendered
        out_file = os.path.join(OUT_DIR, f"{cid}.mp4")
        if os.path.exists(out_file) and os.path.getsize(out_file) > 100000:
            print(f"\n[{i+1}/{total}] {cid}: {card['name']} — ⏭ 已存在，跳过")
            continue

        print(f"\n[{i+1}/{total}] {cid}: {card['name']}")

        try:
            # 1. Generate audio
            await gen_card_audio(card)

            # 2. Write card-data.json for Root.tsx
            with open(os.path.join(PROJECT_DIR, 'card-data.json'), 'w', encoding='utf-8') as f:
                json.dump(card, f, ensure_ascii=False)

            # 3. Calculate frames
            frames = calc_duration(card)

            # 4. Render with Remotion
            out_file = os.path.join(OUT_DIR, f"{cid}.mp4")
            npx_path = r"D:\Program Files\nodejs\npx.cmd"
            cmd = [
                npx_path, 'remotion', 'render', 'src/index.ts', 'Card', out_file,
                '--codec', 'h264', '--crf', '28',
                '--browser-executable', EDGE_EXE,
            ]
            env = os.environ.copy()
            env['PATH'] = r"D:\Program Files\nodejs;" + env.get('PATH', '')
            result = subprocess.run(cmd, cwd=PROJECT_DIR, env=env,
                                    capture_output=True, text=True, timeout=600)

            if result.returncode == 0 and os.path.exists(out_file):
                size = os.path.getsize(out_file) / (1024*1024)
                elapsed = time.time() - card_start
                print(f"  ✅ {size:.1f}MB ({elapsed:.0f}s)")
                results.append({'id': cid, 'status': 'ok', 'size_mb': round(size, 1)})
            else:
                print(f"  ❌ Render failed (exit={result.returncode})")
                if result.stderr:
                    print(f"  stderr: {result.stderr[-200:]}")
                if result.stdout:
                    print(f"  stdout: {result.stdout[-200:]}")
                results.append({'id': cid, 'status': 'error'})

        except Exception as e:
            print(f"  ❌ {e}")
            results.append({'id': cid, 'status': 'error', 'error': str(e)})

    # Summary
    elapsed = time.time() - start_time
    ok = [r for r in results if r['status'] == 'ok']
    print(f"\n{'='*50}")
    print(f"完成: {len(ok)}/{total} 成功, {elapsed/60:.1f}分钟")
    for r in ok:
        print(f"  ✅ {r['id']}: {r['size_mb']}MB")

    # Clean up temp files
    tmp = os.path.join(PROJECT_DIR, 'card-data.json')
    if os.path.exists(tmp): os.remove(tmp)

    # Clean audio files
    for f in os.listdir(PUBLIC_DIR):
        if f.endswith('.mp3') and not f.startswith('vo-beat'):
            os.remove(os.path.join(PUBLIC_DIR, f))

    print("🧹 临时文件已清理")

if __name__ == '__main__':
    asyncio.run(main())
