# Makes engines.mp3 (every engine loop one after another) and engines.json (where each one is).
# Each engine is built the way a real one makes its noise: every cylinder fires its own slightly different pulse of gas, the pulses echo down an exhaust pipe,
# and the knock of the block, the valves and the gears are laid on top. idle: ticking over. run: pulling hard. Everything wraps round, so a loop has no seam
import numpy as np, json, subprocess, wave, sys
SR=44100; PI=np.pi; R=np.random.default_rng(19)
def circ(x,k): return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(k,len(x)),len(x))
def shape(x,f): # any frequency curve, without a seam
    q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(np.fft.rfft(x)*f(q),len(x))
def band(lo,hi,o=2): return lambda q:1/np.sqrt(1+(lo/np.maximum(q,1))**(2*o))/np.sqrt(1+(q/hi)**(2*o))
def noise(n,lo,hi,o=2): x=shape(R.standard_normal(n),band(lo,hi,o)); return x/x.std()
def slow(n,hz): # a slow wander between about -1 and 1
    x=shape(R.standard_normal(n),lambda q:(q<hz)&(q>0)); return np.clip(x/x.std()/2,-1,1)
def unit(x): return x/(np.sqrt((x**2).mean())+1e-12)
def ring(fs,ds,vs,d=.12): t=np.arange(int(d*SR))/SR; return sum(v*np.sin(2*PI*f*t+R.random()*6)*np.exp(-t/k) for f,k,v in zip(fs,ds,vs))
def put(n,at,amp): # pulses that fall between two samples
    x=np.zeros(n); i=np.floor(at).astype(int); f=at-i; np.add.at(x,i%n,amp*(1-f)); np.add.at(x,(i+1)%n,amp*f); return x
def engine(cyl,rpm,load,d=3.2,pipe=2.2,pipes=2,order=None,rough=.25,diesel=0,size=1.,blat=1.5,gear=(23,37),whine=.05,valve=.12,fan=.2):
    per=rpm/120; cycles=max(1,round(per*d)); n=int(round(cycles/per*SR)); N=cycles*cyl; order=order or [i%pipes for i in range(cyl)]
    a_c=1+rough*R.uniform(-1,1,cyl); t_c=R.normal(0,.03*(1.6-load),cyl); k=np.arange(N)
    hunt=slow(n,2.2)*(.006 if load>.5 else .025)*SR/per/8 # the revs never sit quite still
    at=(k+t_c[k%cyl]+R.normal(0,.008+.03*(1-load),N))/N*n; at=at+hunt[at.astype(int)%n]
    amp=a_c[k%cyl]*(1+R.normal(0,.1+.12*(1-load),N)); 
    if load<.5: amp*=np.where(R.random(N)<.03,.35,1) # now and then one barely catches
    bank=np.array(order)[k%cyl]; gap=n/N/SR; t=np.arange(int(.09*SR))/SR
    td=min(.0052*size,gap*.9); puls=(t/.0009)*np.exp(1-t/.0009)*.35+np.exp(-t/td)*(1-np.exp(-t/.0005)); puls-=.55*np.exp(-((t-td*2.6)/(td*.9))**2)
    hiss=np.exp(-t/(td*1.5))*(1-np.exp(-t/.0008)); out=np.zeros(n)
    for b in range(pipes):
        p=put(n,at[bank==b],amp[bank==b]); x=circ(p,puls); tur=circ(p,hiss); x=unit(x)+noise(n,240,1900+700*load,1)*(tur/tur.std()/2.2+.06)*(.2+.13*load)
        ir=np.zeros(int(.3*SR)); L=pipe*(1+.17*b)*2/380*SR; g=1.
        for j in range(12):
            i=int(L*j); w=2+3*j
            if i+w*4<len(ir): kk=np.exp(-np.arange(w*4)/w); ir[i:i+w*4]+=g*kk/kk.sum()
            g*=-.58
        out+=unit(circ(x,ir))*(1 if b==0 else .8)
    x=unit(out)*.5
    # the block and hull shake with every stroke
    p=put(n,at,amp); x+=unit(circ(p,ring(np.array([64,97,148,231,362,540])/size**.5,[.05,.045,.03,.022,.014,.009],[1,.9,.8,.6,.4,.25])))*.22
    if diesel: # hard, dry knock as each charge lights. Every cylinder sits somewhere else in the block, so each knocks at its own pitch
        y=np.zeros(n)
        for c in range(cyl):
            w=k%cyl==c; y+=circ(put(n,at[w]-.0012*SR,amp[w]*R.uniform(.3,1.3,w.sum())),ring(np.array([760,1180,1750,2500,3600])*R.uniform(.72,1.32,5),[.0026,.0022,.0017,.0013,.0009],[1,.9,.7,.45,.25],.03))
        x+=unit(y)*diesel*(.8-.25*load)
    v=put(n,np.sort(R.normal(0,.06,2*N)+np.arange(2*N))/(2*N)*n,R.uniform(.2,1,2*N)); x+=unit(circ(v,ring([2900,4300,6100],[.0018,.0013,.0008],[1,.8,.5],.02)))*valve*(1-.45*load)
    # gears: a whine that moves with the engine and is never quite pure
    ph=2*PI*np.arange(n)/SR; sh=hunt/(SR/per/8+1e-9)
    for z,w in zip(gear,(1,.55)):
        f=round(rpm/60*z/2.1*n/SR)/(n/SR); x+=np.sin(ph*f+6*sh*2+.5*slow(n,18))*(.6+.4*slow(n,9))*whine*w*load
    x+=noise(n,300,1500,1)*fan*.1*(.3+load); x*=1+.1*slow(n,3.5)
    x=np.tanh((unit(x)*.5+.08)*blat)-np.tanh(.08*blat)
    # ground and armour throw a little of it back
    for ms,g in((6.3,.28),(15.7,.2),(29.1,.13)): x=x+g*np.roll(shape(x,band(90,2400,1)),int(ms*SR/1000))
    return x
def tracks(rate,d=4.,heavy=0.,squeal=.2):
    N=round(rate*d); n=int(d*SR); k=np.arange(N); links=round(d*.9); wear=1+.45*R.uniform(-1,1,N)
    at=(k+R.normal(0,.09,N))/N*n; x=np.zeros(n)
    # links slapping down and going over the sprocket: many dull plates, no two alike
    for j in range(7):
        m=np.array([310,520,835,1270,1930,2860,4150])*R.uniform(.84,1.18,7)*(1-.22*heavy); w=R.random(N)<.32
        x+=unit(circ(put(n,at[w]+R.uniform(0,.3)*n/N,wear[w]*R.uniform(.3,1,w.sum())**1.6),ring(m,np.array([.02,.017,.013,.009,.006,.004,.0025])*(1+.5*heavy),[.8,1,.9,.7,.45,.28,.15],.14)))*.3
    x=unit(x)*.55; g=circ(put(n,at,wear),np.exp(-np.arange(int(.05*SR))/(.012*SR))); g=g/g.mean()
    x+=noise(n,160,1500,1)*(.35+.65*g)*.3 # earth and stones under them
    x+=unit(circ(put(n,at+.4*n/N,wear),ring([58,92,140],[.03,.022,.016],[1,.8,.6])))*(.22+.25*heavy)
    # dry pins squeal in bursts
    if squeal:
        for f0 in R.uniform(950,2100,3):
            on=np.clip(slow(n,1.6)*2.2-.75,0,1)**1.3; f0=round(f0*d)/d; ph=2*PI*f0*np.arange(n)/SR+14*slow(n,2.5)+1.6*slow(n,26); s=np.sin(ph)+.5*np.sin(2*ph+1)+.3*np.sin(3*ph+2)
            x+=s*on*(.55+.45*np.clip(g/2,0,1.4))*squeal*(.7+.3*noise(n,20,90))
    x*=1+.16*slow(n,2.5); x=np.tanh(unit(x)*.62)
    for ms,g in((8.1,.22),(21.3,.14)): x=x+g*np.roll(x,int(ms*SR/1000))
    return x
def tyres(d=3.):
    n=int(d*SR); x=noise(n,220,1700,1)*(1+.3*slow(n,7)); m=170; x+=circ(put(n,R.random(m)*n,R.random(m)**3),ring([1500,2600,4200],[.003,.002,.0012],[1,.8,.5],.03)*6); return unit(x)
V8=[0,1,1,0,1,0,0,1] # the uneven beat of a V8
S={}
def add(k,x,bass=.35,level=.5):
    # phones and laptops can't play the deepest notes, so those give way and the growl above them comes forward
    x=shape(x,lambda q:(1-bass/(1+(q/85)**3))*(1+.55*np.exp(-(np.log2(np.maximum(q,1)/330)/1.1)**2))*band(38,9500,2)(q)); S[k]=x*level/np.sqrt((x**2).mean())
#               cyl rpm  load
add('dslI',engine(12, 560,.15,pipe=2.0,rough=.34,diesel=.5,size=1.25,whine=.02),level=.13)
add('dslR',engine(12,1500,.95,pipe=2.0,rough=.2,diesel=.42,size=1.15,blat=2.1,whine=.07),level=.16)
add('radI',engine(9, 620,.15,pipe=1.5,pipes=1,rough=.42,size=1.15,valve=.16),level=.13)
add('radR',engine(9,2050,1.,pipe=1.5,pipes=1,rough=.27,size=1.,blat=2.2,whine=.05),level=.16)
add('petI',engine(12, 640,.15,pipe=2.9,rough=.24,size=1.1,fan=.35),level=.13)
add('petR',engine(12,2050,.95,pipe=2.9,rough=.15,size=.95,blat=1.9,whine=.1,fan=.5,gear=(19,31)),level=.16)
add('v8I',engine(8, 560,.15,pipe=2.4,order=V8,rough=.25,size=1.3),level=.13)
add('v8R',engine(8,1900,1.,pipe=2.4,order=V8,rough=.18,size=1.1,blat=2.1,whine=.06),level=.16)
add('hvyI',engine(12, 400,.15,pipe=3.6,rough=.3,diesel=.34,size=1.7,fan=.35),bass=.25,level=.14)
add('hvyR',engine(12,1020,1.,pipe=3.6,rough=.22,diesel=.28,size=1.6,blat=2.3,whine=.09,fan=.5,gear=(29,47)),bass=.25,level=.17)
add('carI',engine(6, 720,.15,pipe=1.9,pipes=1,rough=.2,size=.8,blat=1.2),level=.12)
add('carR',engine(6,2500,.85,pipe=1.9,pipes=1,rough=.13,size=.72,blat=1.5,whine=.1,gear=(13,21)),level=.14)
add('bikI',engine(2, 900,.15,pipe=1.1,pipes=1,rough=.3,size=.8),level=.12)
add('bikR',engine(2,3500,.95,pipe=1.1,pipes=1,rough=.15,size=.62,blat=2.),level=.14)
add('trk',tracks(21,squeal=.17),bass=.2,level=.13); add('trkH',tracks(13,heavy=1,squeal=.24),bass=.15,level=.15); add('tyr',tyres(),level=.1)
if __name__=='__main__':
    G=int(.06*SR); mark=np.zeros(int(.4*SR)); mark[int(.1*SR):int(.1*SR)+40]=.9; parts=[mark]; pos=len(mark); J={}; P=int(.1*SR)
    for k,x in S.items():
        m=np.abs(x).max(); x=x if m<.92 else np.tanh(x/.8)*.8; S[k]=x; y=np.concatenate([x[-P:],x,x[:P]]); J[k]=[round((pos+P)/SR,4),round(len(x)/SR,5)]; parts+=[y,np.zeros(G)]; pos+=len(y)+G
    A=np.concatenate(parts); w=wave.open('engines.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(A,-1,1)*32000).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','engines.wav','-c:a','libmp3lame','-b:a','96k','engines.mp3'],check=True); json.dump(J,open('engines.json','w'),separators=(',',':'))
    print('seconds',round(len(A)/SR,1))
    for k,x in S.items():
        f=np.abs(np.fft.rfft(x))**2; q=np.fft.rfftfreq(len(x),1/SR); b=[f[(q>=a)&(q<c)].sum()/f.sum()*100 for a,c in((0,80),(80,250),(250,700),(700,2000),(2000,20000))]; print(f'{k:5s} {len(x)/SR:.2f}s rms {x.std():.3f} peak {np.abs(x).max():.2f} seam {abs(x[0]-x[-1])/np.abs(np.diff(x)).max():.2f}  <80/250/700/2k/up '+' '.join(f'{v:3.0f}' for v in b))
