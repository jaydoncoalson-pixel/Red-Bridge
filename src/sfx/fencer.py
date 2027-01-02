# Makes fencer.mp3 (the Fencer's sounds one after another) and fencer.json (where each one is).
# Steel rings like a real bar of steel: each blow sets off its own set of bending tones, high ones die first, and pairs of nearly equal tones beat against each other
import numpy as np, json, subprocess, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; R=np.random.default_rng(23); PI=np.pi; S={}
T=lambda d:np.arange(int(d*SR))/SR
N=lambda d:R.standard_normal(int(d*SR))
def flt(x,k,f,o=2): return sosfilt(butter(o,np.clip(np.array(f)/(SR/2),1e-4,.98),k,output='sos'),x)
lp=lambda x,f,o=2:flt(x,'low',f,o); hp=lambda x,f,o=2:flt(x,'high',f,o); bp=lambda x,a,b,o=2:flt(x,'band',[a,b],o)
U=R.uniform
def put(a,b,at=0,v=1):
    i=int(at*SR); n=max(len(a),i+len(b)); o=np.zeros(n); o[:len(a)]=a; o[i:i+len(b)]+=b*v; return o
# noise through a narrow band that moves: f0 and q per sample (state variable filter)
def sweep(x,f,q):
    lo=bd=0.; o=np.empty(len(x)); g=2*np.sin(PI*np.minimum(f,SR/6.5)/SR)
    for i in range(len(x)):
        lo+=g[i]*bd; hi=x[i]-lo-bd/q; bd+=g[i]*hi; o[i]=bd
    return o
BAR=[1,2.756,5.404,8.933,13.34,18.64]
def steel(d,f0,ring,bright=1.,damp=1.,low=1.):
    t=T(d); x=np.zeros(len(t))
    for i,m in enumerate(BAR):
        f=f0*m*U(.99,1.01)
        if f>15500: break
        k=ring/(1+(f/2600)**1.25)/damp; a=bright**i*U(.55,1)/(1+.25*i)*(low if i==0 else 1)
        for b in(0,U(2.5,9)): x+=a*np.sin(2*PI*(f+b)*t+U(0,6))*np.exp(-t/(k*U(.8,1.2)))*(1 if b==0 else .6)
    return x
def click(d=.012,lo=2500,hi=14000): return bp(N(.06),lo,hi)*np.exp(-T(.06)/d)
# air torn by a thin blade: the note follows how fast the tip moves, rising as it nears and falling as it passes
def swish(d,top,body=.35,peak=.45,q=3.2,sharp=2.2):
    t=T(d); u=t/d; s=np.where(u<peak,u/peak,(1-u)/(1-peak)); s=np.sin(s*PI/2)**sharp; dop=1+.16*np.tanh((peak-u)*9)
    f=(260+top*s)*dop; x=sweep(N(d),f,q)*s**1.6; x/=x.std()+1e-9; y=sweep(N(d),f*2.1,2.)*s**2.4; y/=y.std()+1e-9; z=lp(N(d),420)*s**1.3; z/=z.std()+1e-9
    return x+.42*y+body*z
def cloth(d,v=1.,flaps=5):
    x=np.zeros(int(d*SR))
    for i in range(flaps):
        w=U(.05,.1); a=bp(N(w),160,U(900,2200))*np.sin(PI*T(w)/w)**2; x=put(x,a,U(0,1)**1.3*(d-w),U(.4,1))[:len(x)]
    return x*v
def thud(d,f0,f1,k): t=T(d); return np.sin(2*PI*np.cumsum(f1+(f0-f1)*np.exp(-t/.025))/SR)*np.exp(-t/k)
def grit(d,n,lo,hi,sp=1.5):
    x=np.zeros(int(d*SR))
    for _ in range(n):
        f=U(lo,hi); w=.03; a=(np.sin(2*PI*f*T(w)+U(0,6))*.5+bp(N(w),f*.6,min(f*1.9,15000)))*np.exp(-T(w)/U(.002,.007)); x=put(x,a,U(0,1)**sp*(d-w),U(.15,1))[:len(x)]
    return x
def air(x,wet,d=.9,dark=4200):
    ir=lp(N(d)*np.exp(-T(d)/(d*.2)),dark)*(1-np.exp(-T(d)/.012)); ir/=np.sqrt((ir**2).sum()); w=fftconvolve(x,ir); o=np.zeros(len(w)); o[:len(x)]=x; return o+w*wet
def keep(k,x,level,peak=.86,bass=.5): # small speakers can't play the deepest notes
    # loudness is set over the loudest tenth of a second, so every take of a sound is equally strong
    x=hp(x,55); x=x-bass*lp(x,190); n=len(x); w=int(.1*SR); e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same').max()); x=x*level/e; m=np.abs(x).max()
    if m>peak: x=np.tanh(x/m*1.5)/np.tanh(1.5)*peak
    a=np.abs(x); q=np.nonzero(a>.0016)[0]; x=x[:min(n,q[-1]+1)]; f=min(len(x)//4,int(.03*SR)); x[-f:]*=np.linspace(1,0,f); x[:44]*=np.linspace(0,1,44); S[k]=x
for i in range(4):
    keep(f'cut{i}',air(swish(U(.2,.25),U(2300,3000))+0,.12),.15)
    keep(f'cutB{i}',air(put(swish(U(.3,.36),U(2700,3300),body=.7,peak=.55,sharp=2.6),cloth(.26,1.2),.02),.16),.2)
for i in range(5): # blade on blade or on a rocket: a hard ring and the blades sliding apart
    f=U(520,690); x=steel(1.25,f,.62,1.05,low=.3)*.5; x=put(x,steel(.9,f*U(1.31,1.47),.4,1.05,low=.3),.0008,.36); x=put(x,click(.004),0,2.4); x=put(x,click(.02,1400,7000),.001,.5); sl=sweep(N(.2),np.linspace(3600,6800,int(.2*SR)),7.)*np.sin(PI*T(.2)/.2)**2; x=put(x,sl/(sl.std()+1e-9),.02,.16); keep(f'clash{i}',air(x,.16),.19)
for i in range(6): # a bullet off the blade
    f=U(1250,1900); x=steel(.5,f,.24,.8)*.5; x=put(x,click(.0022,3500,15000),0,2.6); keep(f'ting{i}',air(x,.1,.5),.12)
for i in range(4): # and away it goes, tumbling
    d=U(.38,.55); t=T(d); f=np.linspace(0,1,len(t)); f=(U(4200,5200)*(1-f)**1.2+U(1100,1500)); tum=1+.03*np.sin(2*PI*np.cumsum(70-40*t/d)/SR); x=np.sin(2*PI*np.cumsum(f*tum)/SR)*.6+sweep(N(d),f*tum,9.)*.25; x*=np.minimum(1,t/.02)*(1-t/d)**1.7*(1+.35*np.sin(2*PI*np.cumsum(70-40*t/d)/SR)); keep(f'whiz{i}',air(x,.3),.06)
for i in range(4): # a whole tank shell: the blow goes through her arm, then the steel sings
    f=U(185,235); x=steel(2.,f,1.15,1.02,low=.6)*.55; x=put(x,steel(1.5,f*U(2.05,2.2),.8,.95),.001,.4); x=put(x,thud(.35,150,58,.09),0,2.2); x=put(x,click(.006,900,9000),0,3.); x=put(x,lp(N(.3),900)*np.exp(-T(.3)/.05),0,1.2); keep(f'gong{i}',air(x,.3,1.2),.25)
for i in range(4): # the point going through armour plate
    x=put(thud(.3,240,80,.06)*1.5,click(.005,1200,11000),0,3.); x=put(x,steel(.6,U(330,460),.16,.9,1.4),.002,.55); sc=sweep(N(.16),np.linspace(5200,2100,int(.16*SR)),5.)*np.exp(-T(.16)/.06); x=put(x,sc/(sc.std()+1e-9),.012,.6); x=put(x,grit(.45,16,1800,7000),.05,.5); keep(f'hitM{i}',air(x,.18),.23,bass=.6)
for i in range(4): # a light blow: cloth, leather, kit
    x=put(thud(.22,170,70,.055)*2.,bp(N(.14),300,2400)*np.exp(-T(.14)/.024),0,3.6); x=put(x,bp(N(.07),1800,7000)*np.exp(-T(.07)/.014),.006,.8); x=put(x,cloth(.22,.9,4),.02); x=put(x,steel(.3,U(900,1200),.09,.75),.001,.1); keep(f'hitS{i}',air(x,.1,.5),.2,bass=.65)
for i in range(2): # out of the scabbard
    d=.42; n=int(d*SR); t=T(d); f=3000+3800*(t/d)**1.4; x=sweep(N(d),f,5.); x/=x.std(); x=x*(.25+.75*(t/d))*np.minimum(1,t/.03)*(1+.25*np.sin(2*PI*(95+60*t/d)*t)); x*=np.minimum(1,(d-t)/.02); x=put(x*.5,steel(1.1,U(760,860),.55,.93)*np.minimum(1,T(1.1)/.01),d-.05,.3); keep(f'draw{i}',air(x,.2),.12)
for i in range(3): # the dash: a rush of air and the cape cracking behind her
    d=.55; x=swish(d,1500,body=1.5,peak=.5,q=1.4,sharp=1.6); x=put(x,swish(.34,3300,body=.1,peak=.6),.14,.55); x=put(x,cloth(.5,2.,9),.05); keep(f'dash{i}',air(x,.2),.19)
# the sword as a propeller: two passes of the blade every turn. It winds up, holds, and winds down, in step with the animation
d=2.35; t=T(d); w=np.interp(t,[0,.34,1.84,2.29,2.35],[5,34,34,7,5]); ph=np.cumsum(w)/SR; sp=w/34; b=(.5+.5*np.cos(2*ph))**2.2; b2=(.5+.5*np.cos(ph+.6))**6
f=(420+1900*sp)*(1+.22*np.sin(2*ph)); x=sweep(N(d),f,2.6)*b; x/=x.std(); y=sweep(N(d),f*2.3,2.)*b2; y/=y.std(); z=lp(N(d),300)*(.4+.6*b); z/=z.std(); x=(x+.45*y+.5*z)*sp**1.5*np.minimum(1,t/.05)*np.clip((d-t)/.25,0,1)
keep('whirl',air(x,.12),.15)
for i in range(6): # boots: heel, then toe
    x=put(thud(.09,U(190,240),95,.014)*.8,bp(N(.05),700,4200)*np.exp(-T(.05)/.006),0,1.6); x=put(x,bp(N(.07),500,3500)*np.exp(-T(.07)/.012),U(.028,.045),.55); x=put(x,grit(.13,9,1500,6000),.01,.22); keep(f'boot{i}',x,.07,bass=.7)
for i in range(4): # up the rocks: a scrape and loose stones
    x=put(bp(N(.12),500,3800)*np.sin(PI*T(.12)/.12)**1.5,thud(.08,160,80,.018),.02,1.4); x=put(x,grit(.6,15,900,4200,.9),.06,.7); keep(f'rock{i}',air(x,.1,.5),.1)
for i in range(2): x=put(cloth(.42,2.,8),lp(hp(N(.4),150),900)*np.sin(PI*T(.4)/.4)**2,0,.7); keep(f'cape{i}',x,.085)
for i in range(3): x=put(thud(.22,150,62,.05)*1.3,bp(N(.16),300,2600)*np.exp(-T(.16)/.03),0,1.2); x=put(x,grit(.3,14,1100,5000),.02,.35); x=put(x,cloth(.25,.8,4),.03); keep(f'land{i}',air(x,.08,.5),.14,bass=.6)
if __name__=='__main__':
    G=int(.07*SR); mark=np.zeros(int(.4*SR)); mark[int(.1*SR):int(.1*SR)+40]=.9; parts=[mark]; pos=len(mark); J={}
    for k,x in S.items(): J[k]=[round(pos/SR,4),round(len(x)/SR,4)]; parts+=[x,np.zeros(G)]; pos+=len(x)+G
    A=np.concatenate(parts); w=wave.open('fencer.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(A,-1,1)*32000).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','fencer.wav','-c:a','libmp3lame','-b:a','88k','fencer.mp3'],check=True); json.dump(J,open('fencer.json','w'),separators=(',',':'))
    print('seconds',round(len(A)/SR,1))
    for k,x in S.items():
        if k[-1]not in'123456789':
            f=np.abs(np.fft.rfft(x))**2; q=np.fft.rfftfreq(len(x),1/SR); b=[f[(q>=a)&(q<c)].sum()/f.sum()*100 for a,c in((0,250),(250,1000),(1000,3000),(3000,7000),(7000,20000))]; w=int(.05*SR); e=[np.sqrt((x[i:i+w]**2).mean())*1000 for i in range(0,len(x)-w//2,w)]; print(f'{k:6s} {len(x)/SR:.2f}s pk {np.abs(x).max():.2f} <250/1k/3k/7k/up '+' '.join(f'{v:3.0f}' for v in b),'| env',' '.join(f'{v:.0f}' for v in e[:14]))
