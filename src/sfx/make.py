# Makes sfx.mp3 (every sound one after another) and sfx.json (where each one is)
import numpy as np, json, subprocess, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; R=np.random.default_rng(7); PI=np.pi
def T(d): return np.arange(int(d*SR))/SR
def N(d): return R.standard_normal(int(d*SR))
def flt(x,k,f,o=2): return sosfilt(butter(o,np.clip(np.array(f)/(SR/2),1e-4,.98),k,output='sos'),x)
lp=lambda x,f,o=2:flt(x,'low',f,o); hp=lambda x,f,o=2:flt(x,'high',f,o); bp=lambda x,a,b,o=2:flt(x,'band',[a,b],o)
def E(d,a,dec): t=T(d); return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/dec)
def sw(d,f0,f1,tau): t=T(d); return np.sin(2*PI*np.cumsum(f1+(f0-f1)*np.exp(-t/tau))/SR)
def norm(x,p=1): return x*p/(np.abs(x).max()+1e-9)
def u(x): return x/(x.std()+1e-9)*.36
def sat(x,g): return np.tanh(x*g)/np.tanh(g)
def add(a,b,at=0,v=1):
    i=int(at*SR); n=max(len(a),i+len(b)); o=np.zeros(n); o[:len(a)]=a; o[i:i+len(b)]+=b*v; return o
def modes(d,fs,ds,vs): t=T(d); return sum(v*np.sin(2*PI*f*t+R.random()*6)*np.exp(-t/k) for f,k,v in zip(fs,ds,vs))
# an open field: a few slaps off hills and trees, then a dark tail
def field(x,wet=.35,size=1.,dark=1800):
    d=1.5*size; out=[]
    for ch in range(2):
        ir=lp(N(d)*np.exp(-T(d)/(.33*size)),dark)*(1-np.exp(-T(d)/.05)); ir/=np.sqrt((ir**2).sum())
        for t0,v in [(.09,.5),(.17,.4),(.29,.3),(.46,.2)]:
            i=int((t0*size+R.random()*.02)*SR)
            if i<len(ir)-400: ir[i:i+400]+=lp(R.standard_normal(400),dark)*np.exp(-np.arange(400)/90)*v*.12
        w=fftconvolve(x,ir)
        o=np.zeros(len(w)); o[:len(x)]=x; out.append(o+w*wet)
    return np.stack(out)
def hall(x,wet=.3,d=1.8,dark=5000):
    out=[]
    for ch in range(2):
        ir=lp(N(d)*np.exp(-T(d)/(d*.24)),dark); ir/=np.sqrt((ir**2).sum()); w=fftconvolve(x,ir); o=np.zeros(len(w)); o[:len(x)]=x; out.append(o+w*wet)
    return np.stack(out)
def debris(d,n,lo,hi,start=.12):
    o=np.zeros(int(d*SR))
    for _ in range(n):
        at=start+(R.random()**1.6)*(d-start-.12); f=R.uniform(lo,hi); m=modes(.09,[f,f*1.71,f*2.6],[.02,.012,.006],[1,.6,.3])+bp(N(.09),f*.6,min(f*2,16000))*np.exp(-T(.09)/.012)*.8
        o=add(o,m,at,R.uniform(.15,1)*(1-at/d)**1.3)[:len(o)]
    return norm(o)
def boom(k):
    d=1.1+1.5*k; x=sw(d,95-20*k,30-4*k,.1+.05*k)*E(d,.004,.2+.28*k)*1.1
    x+=u(lp(N(d),170))*E(d,.006,.22+.35*k)*1.5+u(bp(N(d),150,900))*E(d,.003,.11+.16*k)*1.25+u(bp(N(d),900,4500))*E(d,.001,.045+.05*k)*.9
    x[:int(.012*SR)]+=hp(N(.012),1500)*np.exp(-T(.012)/.003)*.5
    # the fireball rolls and breaks up
    t=T(d); x+=u(bp(N(d),90,600))*np.exp(-((t-.16-.12*k)/(.13+.14*k))**2)*(.6+.4*np.sin(2*PI*11*t+R.random()*6))*.6
    x=sat(norm(x),2.4); x+=debris(d,int(10+26*k),700,3800,.14)*(.13+.05*k); return field(x,.3+.12*k,.8+.6*k,1500)
def shot(kind):
    d=.3; r=R.uniform(.94,1.06); g={'rifle':(1.,2600*r,.02,170*r),'mg':(1.,1700*r,.028,120*r)}[kind]
    x=np.zeros(int(d*SR)); n=int(.0011*SR); x[:n]+=np.linspace(1,-1,n)*1.4
    x+=u(hp(N(d),g[1]))*E(d,.0003,g[2]*.55)*1.1+u(bp(N(d),350,1500))*E(d,.0005,g[2]*1.3)*1.3+sw(d,g[3],55,.02)*E(d,.001,.045)*1.2
    x=sat(norm(x),2.8)
    if kind=='mg': x+=modes(d,[2350*r,3710*r,5200*r],[.014,.01,.007],[.12,.08,.05])
    return field(x,.3 if kind=='rifle' else .2,.75,2600)
def cannon(k):
    d=.8+.7*k; x=np.zeros(int(d*SR)); n=int(.002*SR); x[:n]+=np.linspace(1,-1,n)*1.5
    x+=u(hp(N(d),1800))*E(d,.0004,.022+.012*k)*.9+u(bp(N(d),220,1300))*E(d,.0006,.06+.05*k)*1.4+u(lp(N(d),200))*E(d,.002,.1+.14*k)*1.3+sw(d,150-45*k,42-8*k,.045+.03*k)*E(d,.0015,.13+.16*k)*1.6
    x=sat(norm(x),3); x+=modes(d,[410/(.8+k*.4),655/(.8+k*.4),1130,1720],[.16,.12,.07,.05],[.05,.05,.03,.02]); return field(x,.34+.1*k,.95+.45*k,1700)
def thump():  # mortar or gun lobbing a shell
    d=.6; r=R.uniform(.95,1.05); x=sw(d,190*r,70*r,.05)*E(d,.002,.09)*1.4+u(bp(N(d),180,800))*E(d,.001,.05)+modes(d,[330*r,540*r],[.09,.06],[.35,.2]); return field(sat(norm(x),2),.35,.9,1500)
def rocket():
    d=1.05; t=T(d); r=R.uniform(.93,1.07); amp=np.minimum(1,t/.02)*np.exp(-np.maximum(0,t-.12)/.3); tur=1+.35*u(lp(N(d),38))
    x=u(bp(N(d),500*r,2600*r))*amp*tur+u(bp(N(d),2500,8000))*amp*np.exp(-t/.16)*.5+u(lp(N(d),240))*amp*.9
    x+=sw(d,130,60,.05)*E(d,.002,.06)*1.1; return field(sat(norm(x),1.8),.28,.9,2600)
def clang():
    r=R.uniform(.82,1.2); d=.7; x=modes(d,np.array([523,867,1289,1911,2741,3860])*r,[.2,.15,.11,.08,.05,.03],[.8,1,.8,.6,.45,.3]); x+=u(hp(N(d),2200))*E(d,.0004,.012)*1.6+sw(d,170,70,.03)*E(d,.001,.06)*1.2; return field(sat(norm(x),1.6),.22,.7,4000)
def circ(x,k): return np.real(np.fft.ifft(np.fft.fft(x)*np.fft.fft(k,len(x))))
def cn(d,lo,hi): # noise that loops
    n=int(d*SR); f=np.fft.rfftfreq(n,1/SR); s=R.standard_normal(len(f))+1j*R.standard_normal(len(f)); s*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); return u(np.fft.irfft(s,n))
def engine(f,track,body,whine=0):
    d=2.; n=int(d*SR); p=np.zeros(n); fires=round(f*d); amps=[1,.72,.9,.66]
    for i in range(fires): p[int(((i+R.normal()*.035)/fires%1)*n)]+=amps[i%4]*R.uniform(.85,1.1)
    k=modes(.2,np.array([62,118,205,340])*body,[.04,.03,.02,.012],[1,.9,.6,.35]); x=u(circ(p,k))*1.
    x+=circ(p,bp(N(.05),250,1400)*np.exp(-T(.05)/.01))*0+u(circ(p,bp(N(.06),200,1200)*np.exp(-T(.06)/.012)))*.4+cn(d,60,420)*.22
    if track:
        q=np.zeros(n); m=round(track*d)
        for i in range(m): q[int(((i+R.normal()*.07)/m%1)*n)]+=R.uniform(.3,1)
        x+=u(circ(q,modes(.12,np.array([690,1130,1870,2900])*body**.5,[.018,.014,.01,.006],[1,.8,.5,.3])))*.34+cn(d,900,2600)*.05
    if whine: t=T(d); x+=np.sin(2*PI*whine*t+1.5*np.sin(2*PI*2*t))*.05
    x=sat(norm(x),1.7); y=np.roll(x,int(.011*SR)); return np.stack([x,.6*x+.4*y])
def heli():
    d=2.; n=int(d*SR); p=np.zeros(n); m=24
    for i in range(m): p[int(i/m*n)]=1 if i%2 else .82
    k=(u(lp(N(.12),260))*.8+sw(.12,120,48,.02)*1.2)*E(.12,.008,.03)+u(bp(N(.12),500,2200))*E(.12,.006,.014)*.35
    x=u(circ(p,k))+cn(d,120,700)*.12; t=T(d); x+=(np.sin(2*PI*1180*t)*.5+np.sin(2*PI*1770*t)*.3)*.035; x=sat(norm(x),1.6); return np.stack([x,.65*x+.35*np.roll(x,int(.009*SR))])
def plane():
    d=2.9; t=T(d); v=(t-1.35)/.42; dop=1-.17*np.tanh(v); g=1/(1+v**2*.8); ph=2*PI*np.cumsum(98*dop)/SR
    x=sum(np.sin(ph*h+h)*h**-.75 for h in range(1,15)); x+=sum(np.sin(ph*1.013*h)*h**-.8 for h in range(1,12)); x=u(x)*.8+u(bp(N(d),250,2200))*.5*g; x=sat(norm(x*g),1.8); pan=.5+.42*np.tanh(v*.8); o=field(x,.25,1.2,1400); e=np.pad(pan,(0,o.shape[1]-len(pan)),mode='edge'); return np.stack([o[0]*np.cos(e*PI/2),o[1]*np.sin(e*PI/2)])*1.3
def whistle():
    d=.95; t=T(d); f=2100*(1-t/d)**.9+620; ph=2*PI*np.cumsum(f*(1+.006*np.sin(2*PI*23*t)))/SR; g=(t/d)**1.4*np.minimum(1,(d-t)/.05); x=(np.sin(ph)+.3*np.sin(2*ph))*.55*g+u(bp(N(d),900,3200))*g*.5; return field(norm(x),.2,.8,3000)
def step(): 
    d=.16; r=R.uniform(.85,1.15); x=u(bp(N(d),180*r,900*r))*E(d,.004,.022)+u(bp(N(d),1800,5000))*E(d,.012,.02)*.35+sw(d,110*r,60,.02)*E(d,.003,.025)*.9; return field(norm(x),.08,.5)
def flame():
    d=1.5; t=T(d); g=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.5); x=u(bp(N(d),120,900))*(1+.4*u(lp(N(d),14)))+u(bp(N(d),900,4200))*.45*(1+.5*u(lp(N(d),30))); x=norm(x*g)+debris(d,50,1500,6000,.02)*.16*g; return field(sat(x,1.6),.22,.8,2600)
def charge():
    d=2.; t=T(d); k=t/d; f=55*2**(k*3.4); ph=2*PI*np.cumsum(f)/SR; x=sum(np.sin(ph*h*(1+.004*j)+j)/h for h in range(1,9) for j in(-1,1)); x=u(x)*(.35+.65*k); trem=.6+.4*np.sin(2*PI*np.cumsum(6+34*k**2)/SR); y=u(bp(N(d),1800,7000))*k**2.2*.5*trem; g=np.minimum(1,t/.15)*(.25+.75*k**1.5)*np.minimum(1,(d-t)/.02); return hall(sat(norm((x*trem+y)*g),1.6),.22,1.)
def rail():
    d=2.4; t=T(d); x=u(hp(N(d),2500))*E(d,.0003,.03)*1.3+u(bp(N(d),300,2200))*E(d,.0006,.12)*1.3+sw(d,130,24,.16)*E(d,.002,.55)*1.9+u(lp(N(d),150))*E(d,.004,.5)*1.3
    z=sw(d,5200,140,.09)*E(d,.001,.13)+sw(d,3700,90,.07)*E(d,.001,.1); x=sat(norm(x+z*.9),2.8); cr=np.zeros(len(t)); 
    for _ in range(46): cr=add(cr,hp(N(.012),2600)*np.exp(-T(.012)/.0025),.12+R.random()**1.7*1.6,R.uniform(.1,1))[:len(t)]
    return field(x+norm(cr)*.16*np.exp(-t/.7),.45,1.6,2200)
def thunder():
    d=3.6; t=T(d); g=sum(a*np.exp(-((t-c)/w)**2) for a,c,w in[(1,.25,.2),(.8,.8,.35),(.6,1.6,.5),(.4,2.5,.5)]); return field(sat(norm(u(lp(N(d),140))*g+u(bp(N(d),120,600))*g*.35),1.6),.5,1.8,900)
# ---- tuned sounds
nt=lambda m:440*2**((m-69)/12)
def brass(m,d,v=1,br=1.):
    t=T(d); f=nt(m); vib=1+.004*np.sin(2*PI*5.2*t)*np.minimum(1,t/.4); ph=2*PI*np.cumsum(f*vib*(1-.02*np.exp(-t/.03)))/SR; g=np.minimum(1,t/.045)*np.minimum(1,(d-t)/.12)*(.72+.28*np.exp(-t/.15)); c=np.minimum(1,t/.09)*br
    return v*g*sum(np.sin(ph*h*(1+.0015*j)+j*2)*h**-1.*np.exp(-h/(2.2+7*c)) for h in range(1,15) for j in(-1,0,1))/3
def bell(m,d,v=1): f=nt(m); return v*modes(d,[f,f*2.0,f*2.76,f*4.07,f*5.4],[d*.3,d*.2,d*.13,d*.08,d*.05],[1,.45,.3,.16,.1])*np.minimum(1,T(d)/.002)
def pad(m,d,v=1): t=T(d); f=nt(m); g=np.minimum(1,t/(d*.25))*np.minimum(1,(d-t)/(d*.35)); return v*g*sum(np.sin(2*PI*f*h*(1+.003*j)*t+j*3+h)*h**-1.4 for h in range(1,7) for j in(-1,0,1))/3
def drum(v=1,m=95): d=.7; return v*sat(norm(sw(d,m*1.7,m*.62,.04)*E(d,.002,.2)*1.4+u(bp(N(d),120,900))*E(d,.001,.05)*.6),1.8)
def snare(v=1): d=.22; return v*norm(u(bp(N(d),900,7000))*E(d,.0008,.055)+sw(d,240,170,.02)*E(d,.001,.05)*.8)
def seq(d,L): 
    o=np.zeros(int(d*SR))
    for at,x in L:o=add(o,x,at)
    return o
def riser(d,lo,hi): t=T(d); return u(bp(N(d),lo,hi))*(t/d)**2.2*np.minimum(1,(d-t)/.03)
S={}
CUT=dict(rifle=.85,mg=.85,gunL=.75,gunH=.7,boomS=.7,boomM=.65,boomL=.55,thump=.4,clang=.4,step=.7,rocket=.6,rail=.65,reapHit=.6,reapTap=.6,reapRoar=.5,reapRise=.45,reapDie=.5,reap=.4,crBolt=.75,horn=.5,flag=.4,lose=.3,engM=.4,engH=.4,heli=.5)
def put(name,x,peak): 
    if x.ndim==2:x=x.mean(0)
    # small speakers cannot play deep bass, so it is held back and the crack and body come forward
    c=next((v for k,v in CUT.items() if name.startswith(k)),0); x=hp(x,32)
    if c: x=norm(x-c*lp(x,190,1)); x=x+c*.8*bp(x,500,4500,1); x=sat(norm(x),1+c)
    x=(x*peak/np.abs(x).max())[None]
    # leave out a tail nobody hears
    e=np.abs(x).max(0); w=np.where(e>peak*.009)[0][-1]+1; x=x[:,:w]; f=min(w//4,int(.06*SR)); x[:,-f:]*=np.linspace(1,0,f); S[name]=(x,0)
def loop(name,x,peak):
    x=x.mean(0); c=CUT.get(name,0); n=x.shape[0]; F=np.fft.rfft(x); q=np.fft.rfftfreq(n,1/SR); F*=1-c/(1+(q/130)**2); x=np.fft.irfft(F,n)[None]; x=x*peak/np.abs(x).max(); p=int(.1*SR); S[name]=(np.concatenate([x[:,-p:],x,x[:,:p]],1),1)
for i in range(3): put(f'boomS{i}',boom(.1+.05*i),.8); put(f'boomM{i}',boom(.5+.08*i),.9); put(f'gunL{i}',cannon(.15+.08*i),.8); put(f'gunH{i}',cannon(.75+.12*i),.95); put(f'clang{i}',clang(),.6); put(f'step{i}',step(),.4)
for i in range(2): put(f'boomL{i}',boom(1.05+.15*i),.98); put(f'thump{i}',thump(),.8); put(f'rocket{i}',rocket(),.7)
for i in range(4): put(f'rifle{i}',shot('rifle'),.7); put(f'mg{i}',shot('mg'),.7)
loop('engL',engine(46,0,1.35,310),.5); loop('engM',engine(31,13,1.),.6); loop('engH',engine(22,9,.74),.7); loop('heli',heli(),.6)
put('plane',plane(),.75); put('whistle',whistle(),.45); put('flame',flame(),.7); put('charge',charge(),.55); put('rail',rail(),.98); put('thunder',thunder(),.6)
# interface
d=.09; put('click',norm(modes(d,[1450,2300,3600],[.009,.006,.003],[1,.6,.4])+hp(N(d),2500)*E(d,.0003,.0025)*.5+sw(d,300,160,.01)*E(d,.001,.012)*.9),.32)
d=.2; put('sel',hall(norm(modes(d,[880,1320,2640],[.045,.03,.012],[1,.5,.2])+u(hp(N(d),3000))*E(d,.0003,.003)*.4+sw(d,240,120,.02)*E(d,.001,.02)*.6),.12,.5),.34)
put('bad',seq(.4,[(0,sat(sw(.16,150,95,.04)*E(.16,.003,.05),2)),(.1,sat(sw(.2,120,74,.05)*E(.2,.003,.07),2))]),.45)
def rat(v): return v*norm(modes(.07,[2100,3300,4700],[.01,.007,.004],[1,.7,.4])+u(hp(N(.07),1800))*E(.07,.0004,.004))
put('fix',hall(seq(.9,[(0,rat(.5)),(.05,rat(.6)),(.1,rat(.55)),(.15,rat(.7)),(.3,norm(modes(.5,[620,1010,1640,2480],[.12,.09,.05,.03],[1,.8,.6,.3])+u(hp(N(.5),1500))*E(.5,.0005,.008))*.9)]),.12,.7),.45)
put('tick',modes(.07,[1900,2850],[.01,.006],[1,.5]),.2)
put('combo',hall(seq(.9,[(0,bell(76,.8)),(.0,drum(.5,120)),(.07,bell(83,.8,.8)),(.14,bell(88,.8,.7))]),.2,1.),.4)
put('medal',hall(seq(1.3,[(0,drum(.9,110)),(0,norm(modes(.3,[900,1500,2400],[.03,.02,.01],[1,.7,.5]))*.6),(.03,bell(79,1.2,.8)),(.03,bell(86,1.2,.45))]),.25,1.4),.5)
put('flag',hall(seq(1.7,[(i*.045,snare(.12+.03*i)) for i in range(7)]+[(.3,drum(.8)),(.3,sum(brass(m,.28,.5) for m in(60,64,67))),(.6,drum(.6)),(.6,sum(brass(m,.8,.55) for m in(64,67,72)))]),.28,1.6),.6)
put('win',hall(seq(4.2,[(0,drum()),(.0,sum(brass(m,.3,.5) for m in(55,62,67))),(.34,sum(brass(m,.3,.5) for m in(59,62,67))),(.34,drum(.6)),(.68,sum(brass(m,.3,.5) for m in(62,67,71))),(.68,drum(.7)),(1.02,sum(brass(m,2.4,.5,1.2) for m in(43,55,62,67,71,74))),(1.02,drum(1.2)),(1.36,drum(.5)),(1.53,drum(.6)),(1.7,drum(1))]+[(1.02+i*.12,bell(m,1.8,.16)) for i,m in enumerate((79,83,86,91))]),.35,2.4),.7)
put('lose',hall(seq(4.4,[(0,drum(1,70)),(0,sum(brass(m,1.1,.5,.45) for m in(50,57,62,65))),(1.1,drum(.7,66)),(1.1,sum(brass(m,1.1,.5,.4) for m in(48,55,60,63))),(2.2,drum(1.1,60)),(2.2,sum(brass(m,1.9,.55,.35) for m in(38,45,53,57)))]),.42,2.6,3000),.62)
put('horn',hall(seq(1.6,[(0,sum(brass(m,1.2,.5,.8) for m in(38,45,50))),(0,drum(.7,80))]),.4,2.2),.55)
# crates
def wood(v,r=1): d=.35; return v*sat(norm(modes(d,np.array([112,187,316,540,890])*r,[.06,.045,.03,.018,.01],[1,.8,.7,.45,.3])+u(bp(N(d),300,2600))*E(d,.0006,.014)*.8),1.6)
for i in range(3): put(f'knock{i}',hall(seq(.5,[(0,wood(1,1+.06*i)),(.07,wood(.35,1.3)),(.12,rat(.18))]),.16,.6),.65)
def creak(d=.35): t=T(d); f=95+60*t/d; p=(np.sin(2*PI*np.cumsum(f)/SR)>.97).astype(float); return norm(fftconvolve(p,modes(.05,[720,1240,2050],[.008,.006,.004],[1,.7,.5]))[:len(t)])*np.sin(PI*t/d)
put('open',hall(seq(1.5,[(0,rat(.8)),(.03,creak()*.4),(.26,wood(1,.85)),(.27,u(bp(N(.9),700,5000))*E(.9,.05,.22)*.3),(.3,bell(84,1,.12)),(.38,bell(91,1,.1))]),.25,1.3),.7)
put('crUp_epic',hall(seq(1.3,[(0,riser(1.25,500,5000)*.5)]+[(i*.15,pad(m,1.25-i*.15,.4)) for i,m in enumerate((57,64,69,76))]),.3,1.4),.4)
put('cr_epic',hall(seq(2.2,[(0,drum(1,85)),(0,u(hp(N(.7),3000))*E(.7,.001,.16)*.35)]+[(i*.06,bell(m,1.8,.5)) for i,m in enumerate((69,73,76,81,88))]+[(0,sum(brass(m,1.3,.3) for m in(57,64,69)))]),.35,2.),.65)
put('crUp_legendary',hall(seq(1.9,[(0,riser(1.85,700,7000)*.45)]+[(i*.28,pad(m,1.85-i*.28,.45)) for i,m in enumerate((50,57,62,66,69))]+[(1.85-.07*i*(1+i*.06),snare(.28-.015*i)) for i in range(1,13)]),.32,1.8),.45)
put('cr_legendary',hall(seq(3.2,[(0,drum(1.3,70)),(0,u(hp(N(1.2),2600))*E(1.2,.001,.3)*.4),(0,sum(brass(m,2.2,.42,1.2) for m in(38,50,57,62,66,69)))]+[(i*.08,bell(m,2.4,.35)) for i,m in enumerate((74,78,81,86,90,93,98))]),.42,2.8),.8)
def drone(d,m,v): t=T(d); return v*sat(sum(np.sin(2*PI*nt(m)*h*(1+.006*j)*t+j)/h for h in range(1,9) for j in(-1,0,1))/3,1.6)
put('crBolt',field(sat(norm(u(hp(N(.9),2500))*E(.9,.0004,.05)*1.3+u(bp(N(.9),300,2500))*E(.9,.001,.12)+sw(.9,90,30,.1)*E(.9,.002,.25)*1.4),2.6),.45,1.5,2600),.85)
t=T(2.55); put('crUp_mythic',hall(seq(2.6,[(0,drone(2.55,26,.8)*(t/2.55)**1.3),(0,riser(2.55,200,6000)*.7)]+[(.3+i*(.42-.03*i),drum(.4+.09*i,58)) for i in range(6)]+[(.4,pad(50,2.1,.4)),(.9,pad(53,1.6,.4)),(1.4,pad(56,1.1,.45))]),.35,2.),.65)
put('cr_mythic',field(sat(norm(boom(1.2)[0][:int(3.*SR)]*1.),1.2),.3,1.6,1600)[:, :int(3.4*SR)]*1.0,.9)
x=np.repeat(S['cr_mythic'][0],2,0); y=hall(seq(3.8,[(0.1,sum(brass(m,2.8,.42,1.3) for m in(38,45,50,57,62,65,69)))]+[(.25+i*.09,bell(m,2.6,.3)) for i,m in enumerate((74,77,81,86,89,93))]),.45,3.); y=y/np.abs(y).max()*.8; z=np.zeros((2,max(x.shape[1],y.shape[1]))); z[:,:x.shape[1]]+=x; z[:,:y.shape[1]]+=y; put('cr_mythic',z,.95)
# the Reaper
def voice(d,f0,f1,v): t=T(d); f=f0+(f1-f0)*(t/d)**.7; ph=2*PI*np.cumsum(f*(1+.03*u(lp(N(d),24))))/SR; x=sum(np.sin(ph*h)/h**.6 for h in range(1,26)); return v*norm(sum(bp(x,a,b)*g for a,b,g in[(260,520,1),(700,1100,.8),(2100,2900,.35)])*(1+.6*np.sin(2*PI*31*t))*np.minimum(1,t/.12)*np.minimum(1,(d-t)/.5))
def swish(d,v=1,lo=700,hi=6500): t=T(d); m=np.exp(-((t-d*.45)/(d*.2))**2); return v*u(bp(N(d),lo,hi))*m*(1+.3*np.sin(2*PI*60*t))
def steel(d,v): return v*modes(d,[2480,3310,4720,6150,7900],[d*.28,d*.24,d*.16,d*.1,d*.06],[1,.8,.6,.4,.25])
put('reap',hall(seq(1.8,[(0,swish(.42)),(0,swish(.4,.7,150,900)),(.16,steel(1.3,.16)),(.18,sw(.9,90,40,.1)*E(.9,.004,.25)*.7)]),.35,1.8),.8)
x=boom(.75)[0]; put('reapHit',hall(add(x*.95,steel(1.2,.12),.01)[:int(2.4*SR)],.2,1.4),.95)
put('reapRoar',hall(seq(2.2,[(0,voice(1.9,96,52,1)),(.02,voice(1.8,143,70,.6)),(0,u(bp(N(1.9),300,1800))*np.sin(PI*T(1.9)/1.9)**1.2*.35),(0,sw(1.9,60,34,.6)*np.sin(PI*T(1.9)/1.9)*.6)]),.5,2.6,3200),.8)
put('reapUp',hall(seq(1.1,[(0,swish(.95,.6,120,900)),(.1,steel(.8,.05)),(0,drone(.95,29,.35)*(T(.95)/.95))]),.35,1.4),.45)
put('reapTap',hall(seq(.9,[(0,drum(.9,62)),(0,wood(.5,.6)),(.01,steel(.7,.08))]),.4,1.6),.6)
put('reapHeal',hall(seq(2.8,[(0,sum(pad(m,2.4,.35) for m in(50,57,62,66)))]+[(i*.11,bell(m,2.,.35)) for i,m in enumerate((74,78,81,86,90))]),.45,2.6),.5)
t=T(2.2); put('reapRise',hall(seq(2.6,[(0,drone(2.2,26,.8)*(t/2.2)**1.2),(0,riser(2.2,90,900)*.9),(.3,voice(1.8,48,92,.45)),(2.15,drum(1.2,55))]),.45,2.6,3000),.75)
put('reapDie',hall(seq(2.6,[(0,voice(2.2,130,38,.8)),(.1,u(bp(N(2.2),500,3000))*E(2.2,.3,.6)*.3),(.9,drum(1,52))]),.55,2.8,2600),.65)
t=T(2.); g=.5+.5*cn(2.,.01,3)/1.; loop('reapGo',np.stack([norm(cn(2.,180,900)*(.7+.3*np.sin(2*PI*t))+np.sin(2*PI*55*t)*.12)]*2),.4)
# the eagle: the long falling scream, rough at the edges, and a beat of the wings
def scream(d,f0,f1,v):
    t=T(d); k=t/d; f=f0*(1+.1*np.minimum(1,t/.07))*(1-(1-f1/f0)*k**1.25); ph=2*PI*np.cumsum(f*(1+.012*u(lp(N(d),60))+.008*np.sin(2*PI*33*t)))/SR
    x=np.sin(ph)+.42*np.sin(2*ph)+.24*np.sin(3*ph)+.1*np.sin(4*ph); x=x*(.78+.22*np.sin(2*PI*41*t+u(lp(N(d),20))))+u(bp(N(d),2200,6500))*.55
    return v*norm(x)*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.3)*(1-.35*k)
put('eagle',field(seq(1.25,[(0,scream(1.15,2900,1850,1))]),.4,1.2,4200),.62)
for i in range(3): put(f'flap{i}',seq(.24,[(0,u(bp(N(.2),110,700*R.uniform(.85,1.2)))*np.sin(PI*T(.2)/.2)**2),(.03,u(bp(N(.14),1500,5200))*np.sin(PI*T(.14)/.14)**2*.16)]),.4)
# ---- one file. It begins with a click, so the game can tell how far the decoder has shifted it
GAP=int(.09*SR); mark=np.zeros((1,int(.4*SR))); mark[:,int(.1*SR):int(.1*SR)+40]=.9; parts=[mark]; pos=mark.shape[1]; J={}
for k,(x,l) in S.items():
    p=int(.1*SR) if l else 0; J[k]=[round((pos+p)/SR,4),round((x.shape[1]-2*p)/SR,4)]+([1] if l else []); parts+=[x,np.zeros((1,GAP))]; pos+=x.shape[1]+GAP
A=np.concatenate(parts,1); print('seconds',round(A.shape[1]/SR,1),'sounds',len(S),'peak',np.abs(A).max(),'nan',np.isnan(A).any())
w=wave.open('sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(A.T,-1,1)*32000).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','sfx.wav','-c:a','libmp3lame','-b:a','112k','sfx.mp3'],check=True)
json.dump(J,open('sfx.json','w'),separators=(',',':'))
for k,(x,l) in S.items():
    m=x.mean(0); f=np.abs(np.fft.rfft(m))**2; q=np.fft.rfftfreq(len(m),1/SR); b=[f[(q>=a)&(q<c)].sum()/f.sum() for a,c in((0,120),(120,500),(500,2000),(2000,20000))]; print(f"{k:15s} {x.shape[1]/SR:5.2f}s peak {np.abs(x).max():.2f} rms {m.std():.3f}  bass/lowmid/mid/high "+' '.join(f'{v*100:3.0f}' for v in b))
