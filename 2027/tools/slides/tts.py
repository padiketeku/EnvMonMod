import sys, wave, subprocess, os
from piper import PiperVoice, SynthesisConfig
CFG = {('female','US'): SynthesisConfig(length_scale=1.0, sentence_silence=0.15), ('male','US'): SynthesisConfig(length_scale=0.95, sentence_silence=0.15), ('female','GB'): SynthesisConfig(length_scale=1.18, sentence_silence=0.25), ('male','GB'): SynthesisConfig(length_scale=1.28, sentence_silence=0.3)}
VO = {('female','US'):'en_US-kristin-medium',('male','US'):'en_US-john-medium',('female','GB'):'en_GB-southern_english_female-low',('male','GB'):'en_GB-northern_english_male-medium'}
_cache = {}
def synth(text, key, mp3):
    v = _cache.get(key) or _cache.setdefault(key, PiperVoice.load(f'/tmp/pv/{VO[key]}.onnx'))
    wav = mp3 + '.wav'
    with wave.open(wav, 'wb') as w:
        v.synthesize_wav(text, w, syn_config=CFG[key])
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ar', '48000', '-ac', '1', '-b:a', '56k', mp3], check=True)
    os.remove(wav)
if __name__ == '__main__':
    for k in VO:
        synth('Week 6, Wednesday 25 August. Change detection: your transition matrix, and assessment one in the last hour of the lab.', k, f'/tmp/pv/test_{k[0]}_{k[1]}.mp3')
    print('ok')
