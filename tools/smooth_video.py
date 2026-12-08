"""소개 영상에서 휙 바뀌는 곳을 부드럽게: 이음새 앞 마지막 멀쩡한 화면(a)을 붙잡아 두었다가 새 화면(b)부터 D초 동안 서서히 사라지게 겹침.
번쩍 프레임은 같은 방법으로 덮고(D 짧게). 소리는 그대로 복사해 해설 시각 · 영상 길이가 바뀌지 않음.
쓰는 법: python tools/smooth_video.py <고치기 전 영상> <결과 영상> <임시 폴더>  — 시각은 12-08 에 tools/make_video.py 로 다시 녹화한 tmp_video/jeju_intro.mp4(관리자 장면 포함, 175초) 기준.
녹화를 다시 하면 시각이 바뀌니, 프레임 변화량(scene)으로 큰 변화를 다시 찾아 이 표를 고칩니다"""
import subprocess, sys, glob, os
FF = sorted(glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\*\bin\ffmpeg.exe')))[-1]
SRC, OUT, TMP = sys.argv[1], sys.argv[2], sys.argv[3]
FIX = [  # (a 붙잡을 화면, b 새 화면 시작, D 겹침 초, 이유)
    (11.72, 11.92, 0.5, '여권 홈 → 영어 첫 화면(사진 뜨기 전 어두운 화면 덮음)'),
    (61.64, 61.68, 0.3, '명소 자세히 창 열기'),
    (68.40, 68.44, 0.3, '명소 자세히 창 닫기'),
    (81.04, 81.08, 0.3, '음식 사진 창 열기'),
    (87.68, 87.72, 0.3, '음식 사진 창 닫기'),
    (114.16, 114.20, 0.5, '일본어 → 처리방침'),
    (132.88, 133.08, 0.5, '탐색 → 관리자(하얀 화면 덮음)'),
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
