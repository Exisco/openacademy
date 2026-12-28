"""Makes the sounds and music of the games: python3 scripts/game-sounds.py <folder>. Needs numpy and ffmpeg.

The folder holds the recordings listed in src/games/sounds/README.md, and a/ in it those from ESC-50. They are cut, filtered and evened out here.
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
save('metal',hit('impactMetal_light.ogg',.5),peak=.45)
save('glass',hit('impactGlass_light.ogg',.5),peak=.5)
save('plate',hit('impactPlate_light.ogg',.5),peak=.55)
save('soft',hit('impactSoft_medium.ogg',.4),peak=.6)
# Drops of water, for the soap
d=read('a/5-257349-A-15.wav'); save('bubbles',cut(band(d,200,9000),.3,1.7,.01,.3),peak=.6)
s=read('a/2-96904-A-27.wav'); save('scrub',loop(cut(band(s,350,8000),1.8,3.8,.001,.001)),rms=.12)
save('wipe',loop(cut(band(s,200,1500),1.8,3.8,.001,.001)),rms=.1)
w=read('a/3-154439-A-17.wav'); save('water',loop(cut(band(w,180,11000),.7,4.4,.001,.001)),rms=.13)
# Music: 16 bars of ukulele and marimba, written for Mulat. Its end runs into its beginning.
rng=np.random.default_rng(12); beat=60/84; N=int(16*4*beat*SR); buf=np.zeros(N)
hz=lambda m:440*2**((m-69)/12)
def pluck(m,sec):
    f=hz(m); n=int(SR/f); b=rng.uniform(-1,1,n); b=np.convolve(np.r_[b,b],np.ones(7)/7,'same')[:n]; b-=b.mean(); b/=abs(b).max(); d=.001**(n/SR/sec); out=[]
    for _ in range(int(sec*SR/n)+2): out.append(b); b=d*(.7*b+.3*np.roll(b,1))
    y=np.concatenate(out); t=np.arange(int(sec*SR))*(f*n/SR); y=np.interp(t,np.arange(len(y)),y); a=int(.004*SR); y[:a]*=np.linspace(0,1,a); y[-3000:]*=np.linspace(1,0,3000); return y
def mallet(m,sec=1.4):
    x=np.arange(int(sec*SR))/SR; f=hz(m); return np.minimum(1,x/.004)*(np.sin(2*np.pi*f*x)*np.exp(-x*4)+.2*np.sin(8*np.pi*f*x)*np.exp(-x*15))*np.minimum(1,(sec-x)/.05)
def add(y,t,g): np.add.at(buf,(int(t*SR)+np.arange(len(y)))%N,y*g)
C=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67])]
P=[C[0],C[1],C[2],C[3],C[0],C[1],C[2],C[3],C[2],C[3],(40,[59,64,67]),C[1],C[2],C[3],C[0],C[0]]
T=[[(0,76),(1.5,79),(3,76)],[(0,72),(2,76)],[(0,77),(1.5,76),(3,72)],[(0,74)],[(0,76),(1.5,79),(2,84)],[(0,81),(2,79)],[(0,77),(1,76),(2,74)],[(0,71),(2,74)],
   [(0,81),(2,77)],[(0,79),(2,74)],[(0,76),(1.5,74),(2,71)],[(0,72)],[(0,69),(1,72),(2,77)],[(0,76),(2,74)],[(0,72)],[(2,79)]]
for b,(root,ch) in enumerate(P):
    t=b*4*beat; h=lambda:rng.normal(0,.006)+.02
    add(pluck(root,2.2),t+h(),.3); add(pluck(root+7 if root<45 else root-5,1.6),t+2*beat+h(),.2)
    for q,k in ((.5,0),(1,1),(1.5,2),(2.5,1),(3,2),(3.5,1)): add(pluck(ch[k]+(12 if k==0 and ch[0]<60 else 0),1.1),t+q*beat+h(),.13)
    for q,m in T[b]: add(mallet(m),t+q*beat+h(),.13)
F=np.fft.rfftfreq(N,1/SR); lp=1/np.sqrt(1+(F/4200)**4)/np.sqrt(1+(75/np.maximum(F,1))**4); buf=np.fft.irfft(np.fft.rfft(buf)*lp,N)
save('music',buf,rms=.13,rate='32k',out=24000)
y=np.zeros(int(1.5*SR))
for i,m in enumerate((79,84,88)): p=mallet(m,1.1); a=int((.02+i*.09)*SR); y[a:a+len(p)]+=p
save('done',y,peak=.5)
print(N/SR)
