"""Makes the sounds of the games: python3 scripts/game-sounds.py <folder>. Needs numpy and ffmpeg.

scripts/game-music.py makes the music. The folder holds the recordings listed in src/games/sounds/README.md, and a/ in it those from ESC-50. They are cut, filtered and evened out here.
"""
import numpy as np, subprocess, sys
SR=44100; E=sys.argv[1]+'/'; OUT='src/games/sounds'
def read(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',E+p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32).astype(float)
def band(y,lo,hi):
    F=np.fft.rfftfreq(len(y),1/SR); g=1/np.sqrt(1+(lo/np.maximum(F,1))**6)/np.sqrt(1+(F/hi)**6); return np.fft.irfft(np.fft.rfft(y)*g,len(y))
def cut(y,a,b,fi=.004,fo=.05):
    y=y[int(a*SR):int(b*SR)].copy(); n,m=int(fi*SR),int(fo*SR); y[:n]*=np.linspace(0,1,n); y[-m:]*=np.linspace(1,0,m); return y
def loop(y,x=.35):
    n=int(x*SR); w=np.linspace(0,1,n); y=y.copy(); y[:n]=y[:n]*np.sqrt(w)+y[-n:]*np.sqrt(1-w); return y[:-n]
def save(name,y,rms=None,peak=.7,rate='64k',out=SR):
    if rms: y=np.tanh(y*rms/np.sqrt((y**2).mean())/.8)*.8
    else: y=y/abs(y).max()*peak
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-ar',str(out),'-b:a',rate,f'{OUT}/{name}.mp3'],input=y.astype(np.float32).tobytes(),check=True)
def onset(y): 
    e=np.convolve(abs(y),np.ones(200)/200,'same'); return max(0,int(np.argmax(e>.08*e.max()))/SR-.01)
def hit(p,sec): y=read(p); a=onset(y); return cut(y,a,min(len(y)/SR,a+sec),.002,.08)
save('metal',hit('impactMetal_light_000.ogg',.5),peak=.45)
save('glass',hit('impactGlass_light_000.ogg',.5),peak=.5)
save('plate',hit('impactPlate_light_000.ogg',.5),peak=.55)
save('soft',hit('impactSoft_medium_000.ogg',.4),peak=.6)
# Drops of water, for the soap
d=read('a/5-257349-A-15.wav'); save('bubbles',cut(band(d,200,9000),.3,1.7,.01,.3),peak=.6)
s=read('a/2-96904-A-27.wav'); save('scrub',loop(cut(band(s,350,8000),1.8,3.8,.001,.001)),rms=.12)
save('wipe',loop(cut(band(s,200,1500),1.8,3.8,.001,.001)),rms=.1)
w=read('a/3-154439-A-17.wav'); save('water',loop(cut(band(w,180,11000),.7,4.4,.001,.001)),rms=.13)
# The coins are from Kenney's RPG Audio
save('coins',hit('handleCoins2.ogg',.9),peak=.5)
h=read('a/2-54086-A-43.wav'); save('horn',cut(h,onset(h),onset(h)+.7,.005,.12),peak=.4)
e=read('a/3-128160-A-44.wav'); save('engine',loop(cut(band(e,60,2500),.5,4.5,.001,.001),.5),rms=.1)
# Three notes of a marimba, for a step that is done
hz=lambda m:440*2**((m-69)/12)
def mallet(m,sec=1.4):
    x=np.arange(int(sec*SR))/SR; f=hz(m); return np.minimum(1,x/.004)*(np.sin(2*np.pi*f*x)*np.exp(-x*4)+.2*np.sin(8*np.pi*f*x)*np.exp(-x*15))*np.minimum(1,(sec-x)/.05)
y=np.zeros(int(1.5*SR))
for i,m in enumerate((79,84,88)): p=mallet(m,1.1); a=int((.02+i*.09)*SR); y[a:a+len(p)]+=p
save('done',y,peak=.5)
