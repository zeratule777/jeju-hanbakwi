"""소개 영상에서 휙 바뀌는 곳을 부드럽게: 이음새 앞 마지막 멀쩡한 화면(a)을 붙잡아 두었다가 새 화면(b)부터 D초 동안 서서히 사라지게 겹침.
번쩍 프레임은 같은 방법으로 덮고(D 짧게). 소리는 그대로 복사해 해설 시각 · 영상 길이가 바뀌지 않음.
쓰는 법: python tools/smooth_video.py <고치기 전 영상> <결과 영상> <임시 폴더>  — 시각은 80bc892 판 jeju_intro.mp4(여권 3초를 붙인 뒤, 손보기 전) 기준"""
import subprocess, sys, glob, os
FF = sorted(glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\*\bin\ffmpeg.exe')))[-1]
SRC, OUT, TMP = sys.argv[1], sys.argv[2], sys.argv[3]
FIX = [  # (a 붙잡을 화면, b 새 화면 시작, D 겹침 초, 이유)
    (15.32, 15.44, 0.5, '여권 홈 → 영어 첫 화면'),
    (16.28, 16.60, 0.12, '영어 첫 화면에 음식 목록 번쩍'),
    (28.32, 28.52, 0.4, '인기 명소로 순간 이동'),
    (59.92, 59.96, 0.3, '명소 사진 창 열기'),
    (69.60, 69.64, 0.3, '명소 사진 창 닫기'),
    (70.24, 70.28, 0.4, '권역 → 음식으로 순간 이동'),
    (81.96, 82.00, 0.3, '음식 사진 창 열기'),
    (88.64, 88.68, 0.3, '음식 사진 창 닫기'),
    (101.76, 102.12, 0.5, '영어 → 일본어(중간 화면 두 장 번쩍)'),
    (113.72, 113.76, 0.5, '일본어 → 처리방침'),
    (114.68, 114.96, 0.12, '처리방침 맨 아래 번쩍'),
    (122.00, 122.84, 0.5, '처리방침 → 탐색(빈 화면 · 번쩍 덮음)'),
    (131.24, 131.84, 0.4, '탐색 맨 위로 순간 이동'),
    (133.24, 133.52, 0.5, '탐색 → 관리자(하얀 화면)'),
]
cmd = [FF, '-y', '-v', 'error', '-i', SRC]
for i, (a, b, d, _) in enumerate(FIX):
    png = os.path.join(TMP, f'still{i}.png')
    subprocess.run([FF, '-y', '-v', 'error', '-i', SRC, '-vf', f"select='eq(n,{round(a*25)})'", '-frames:v', '1', png], check=True)
    cmd += ['-loop', '1', '-framerate', '25', '-t', f'{b+d:.2f}', '-i', png]
g, last = [], '0:v'
for i, (a, b, d, _) in enumerate(FIX):
    g.append(f'[{i+1}:v]format=rgba,fade=t=out:st={b:.2f}:d={d:.2f}:alpha=1[s{i}]')
    g.append(f"[{last}][s{i}]overlay=eof_action=pass:enable='between(t,{a+0.02:.2f},{b+d:.2f})'[v{i}]")
    last = f'v{i}'
cmd += ['-filter_complex', ';'.join(g), '-map', f'[{last}]', '-map', '0:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20',
        '-preset', 'medium', '-r', '25', '-c:a', 'copy', '-movflags', '+faststart', OUT]
subprocess.run(cmd, check=True)
print('ok', len(FIX))
