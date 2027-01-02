// ===== RULES ENGINE: plain-JSON state, no dice, no graphics =====
const E=(()=>{
const C=17,R=12,N=C*R,S3=Math.sqrt(3);
// atk = damage against [soft, light, armour]; arm = frontal armour; mv is in half-hexes
const T={
 rifles:{n:'Rifle squad',cls:'soft',hp:8,mv:6,r:[1,2],atk:[4,3,1],arm:0,v:3,foot:1,tip:'Cheap, tough in cover, best at holding ground.'},
 recon:{n:'Armoured car',run:1,cls:'light',hp:8,mv:12,r:[1,2],atk:[4,3,2],arm:0,v:4,tip:'Can keep moving after it fires.'},
 tank:{n:'T-34',real:'Soviet Union, 1940',tank:1,cls:'hard',hp:12,mv:8,r:[1,3],atk:[4,6,5],arm:1,v:7,tip:'Strong in front, fragile behind. Watch your facing.'},
 at:{n:'Anti-tank gun',cls:'soft',hp:7,mv:4,r:[1,3],atk:[2,7,7],arm:0,v:5,foot:1,tip:'Kills armour. Dies to anything that gets close.'},
 how:{n:'Howitzer',cls:'soft',hp:6,mv:4,r:[3,6],atk:[4,4,3],arm:0,v:6,foot:1,ind:1,tip:'Fires over anything, and does 2 to every enemy next to the target. Moves or fires, never both.'},
 bike:{n:'Motorbike scouts',cls:'light',hp:5,mv:16,r:[1,2],atk:[3,2,1],arm:0,v:2,run:1,tip:'The fastest unit there is. Can drive off again after it fires.'},
 mg:{n:'Machine-gun team',cls:'soft',hp:7,mv:4,r:[1,3],atk:[6,3,1],arm:0,v:4,foot:1,pin:1,tip:'Pins what it hits: troops and light vehicles move half as far next turn.'},
 zook:{n:'Bazooka team',cls:'soft',hp:7,mv:6,r:[1,2],atk:[2,5,6],arm:0,v:4,foot:1,tip:'Tank killers on foot. Lighter than an anti-tank gun, but they can keep up.'},
 medic:{n:'Medics',cls:'soft',hp:7,mv:8,r:[1,1],atk:[1,1,1],arm:0,v:3,foot:1,fix:5,fixf:1,tip:'Heals an adjacent unit on foot for 5 strength.'},
 mortar:{n:'Mortar team',cls:'soft',hp:6,mv:6,r:[2,4],atk:[4,3,2],arm:0,v:4,foot:1,ind:1,nimble:1,tip:'Fires over anything like a howitzer, but it can move first.'},
 officer:{n:'Field officer',cls:'soft',hp:6,mv:8,r:[1,2],atk:[2,1,1],arm:0,v:5,foot:1,lead:1,tip:'Friends next to the officer do 1 more damage.'},
 half:{n:'Half-track',cls:'light',hp:11,mv:10,r:[1,2],atk:[5,4,2],arm:0,v:5,tip:'Fast, sturdy and good against troops. Keep it away from big guns.'},
 big:{n:'Heavy anti-tank gun',cls:'soft',hp:8,mv:4,r:[1,5],atk:[3,9,9],arm:0,v:8,foot:1,set:1,tip:'Reaches 5 hexes and wrecks any tank. Moves or fires, never both.'},
 scout:{n:'Scout helicopter',cls:'air',hp:7,mv:16,r:[1,2],atk:[4,3,2],arm:0,v:5,air:1,run:1,tip:'Flies over anything and can move again after it fires. Fragile, so keep it moving.'},
 gunship:{n:'Attack helicopter',cls:'air',hp:13,mv:12,r:[1,3],atk:[6,8,8],arm:0,v:10,air:1,tip:'Hunts tanks from above, where their armour does not count. Machine guns are its worst enemy.'},
 lift:{n:'Rescue helicopter',cls:'air',hp:10,mv:14,r:[1,1],atk:[0,0,0],arm:0,v:5,air:1,no:1,fix:5,tip:'Unarmed. Flies in and restores 5 strength to any unit next to it.'},
 strike:{n:'Strike helicopter',cls:'air',hp:9,mv:14,r:[1,2],atk:[5,6,5],arm:0,v:6,air:1,run:1,tip:'A light all-rounder. Fires, then flies off again.'},
 minig:{n:'Minigun helicopter',cls:'air',hp:12,mv:12,r:[1,2],atk:[9,6,2],arm:0,v:8,air:1,pin:1,tip:'Door guns that mow down troops and pin whatever survives. Poor against tanks.'},
 chief:{n:'Command helicopter',cls:'air',hp:11,mv:14,r:[1,2],atk:[4,3,2],arm:0,v:9,air:1,lead:2,tip:'Friends next to it do 2 more damage, on the ground or in the air.'},
 crane:{n:'Flying workshop',cls:'air',hp:16,mv:12,r:[1,1],atk:[0,0,0],arm:0,v:8,air:1,no:1,fix:9,tip:'Unarmed. A big, sturdy helicopter that restores 9 strength to any unit next to it.'},
 rocketh:{n:'Rocket helicopter',cls:'air',hp:13,mv:12,r:[1,3],atk:[8,8,6],arm:0,v:13,air:1,splash:3,tip:'Its rockets also do 3 to enemies on the ground next to the target. Your own units are safe.'},
 lance:{n:'Tank-hunter helicopter',cls:'air',hp:11,mv:10,r:[1,5],atk:[3,9,11],arm:0,v:13,air:1,tip:'Guided missiles that kill tanks from 5 hexes away. Weak against troops.'},
 stealth:{n:'Stealth helicopter',cls:'air',hp:13,mv:16,r:[1,3],atk:[7,9,9],arm:0,v:16,air:1,sneak:1,tip:'Overwatch never sees it. Slip past the front line and hit what matters.'},
 skyfort:{n:'Sky fortress',cls:'air',hp:30,mv:10,r:[1,4],atk:[10,11,11],arm:0,v:28,air:1,splash:3,tip:'The biggest helicopter there is. Two rotors, four guns, and its shells also do 3 to enemies next to the target.'},
 truck:{n:'Repair truck',cls:'light',hp:8,mv:8,r:[1,1],atk:[2,1,1],arm:0,v:4,fix:4,tip:'Restores 4 strength to an adjacent unit.'},
 heavy:{n:'Tiger I',real:'Germany, 1942',tank:1,cls:'hard',hp:17,mv:6,r:[1,3],atk:[5,7,7],arm:2,v:11,tip:'Shrugs off frontal fire. Get behind it.'},
 eng:{n:'Engineers',cls:'soft',hp:8,mv:6,r:[1,1],atk:[3,4,5],arm:0,v:4,foot:1,mine:1,tip:'Lay mines on the next hex, and wreck armour up close.'},
 sniper:{n:'Marksmen',cls:'soft',hp:5,mv:6,r:[2,4],atk:[6,2,1],arm:0,v:4,foot:1,pierce:1,tip:'Cover does not help against them. Helpless up close.'},
 td:{n:'SU-100',real:'Soviet Union, 1944',cls:'hard',hp:10,mv:6,r:[1,4],atk:[3,7,8],arm:2,v:7,tip:'A tank destroyer with a long gun, thick in front. Hopeless when flanked.'},
 rocket:{n:'Rocket truck',cls:'light',hp:7,mv:8,r:[3,7],atk:[5,5,4],arm:0,v:8,ind:1,splash:3,cool:2,tip:'Also does 3 to every enemy next to the target. Move or fire, never both, then it reloads for a turn.'},
 flame:{n:'OT-34',real:'Soviet Union, 1942',tank:1,cls:'hard',hp:12,mv:8,r:[1,1],atk:[8,6,3],arm:1,v:6,pierce:1,tip:'A T-34 with a flamethrower. Burns infantry out of any cover, but only next door.'},
 bunker:{n:'Bunker',cls:'hard',hp:16,mv:0,r:[1,3],atk:[5,5,4],arm:1,v:6,tip:'Concrete. It cannot move and its door is at the back.'},
 supply:{n:'Convoy truck',cls:'light',hp:9,mv:8,r:[1,1],atk:[0,0,0],arm:0,v:9,no:1,tip:'Unarmed. Drive it to the flag to get it out.'},
 siege:{n:'The Long Gun',cls:'hard',hp:26,mv:0,r:[4,14],atk:[6,6,6],arm:0,v:40,ind:1,tip:'A railway gun that reaches the whole valley. Useless within 3 hexes.'},
 small:{n:'M3 Stuart',real:'United States, 1941',tank:1,cls:'hard',hp:9,mv:10,r:[1,2],atk:[3,5,3],arm:0,v:4,tip:'Quick and cheap. Get round the side of bigger tanks, never in front of them.'},
 twin:{n:'M3 Lee',real:'United States, 1941',cls:'hard',hp:16,mv:8,r:[1,3],atk:[6,8,7],arm:1,v:12,tank:1,tip:'One gun in the hull, one in the turret, and as quick as a T-34.'},
 titan:{n:'Tiger II',real:'Germany, 1944',cls:'hard',hp:28,mv:6,r:[1,4],atk:[7,9,9],arm:3,v:20,tank:1,tip:'The King Tiger. Nearly unbreakable from the front.'},
 raider:{n:'Crusader',real:'Britain, 1941',tank:1,cls:'hard',hp:10,mv:12,r:[1,2],atk:[4,5,4],arm:0,v:6,run:1,tip:'Shoots and drives off again. Made for getting behind bigger tanks.'},
 amph:{n:'Type 2 Ka-Mi',real:'Japan, 1942',tank:1,cls:'hard',hp:12,mv:8,r:[1,3],atk:[4,6,5],arm:1,v:8,swim:1,tip:'Swims across rivers, and can stop and fire from the water.'},
 quad:{n:'Wirbelwind',real:'Germany, 1944',tank:1,cls:'hard',hp:12,mv:8,r:[1,3],atk:[7,6,2],arm:1,v:8,pin:1,tip:'Four fast guns. Pins troops and light vehicles, and shreds helicopters.'},
 recov:{n:'M32 Recovery Vehicle',real:'United States, 1943',tank:1,cls:'hard',hp:15,mv:8,r:[1,1],atk:[2,2,1],arm:2,v:6,fix:6,tip:'A Sherman with a crane. Restores 6 strength to a neighbour, and is tough enough to do it at the front.'},
 assault:{n:'Brummbär',real:'Germany, 1943',tank:1,cls:'hard',hp:15,mv:6,r:[1,2],atk:[8,7,5],arm:3,v:9,pierce:1,tip:'A short, brutal gun. Cover does not help against it.'},
 rtank:{n:'T34 Calliope',real:'United States, 1944',tank:1,cls:'hard',hp:13,mv:6,r:[3,6],atk:[6,6,5],arm:1,v:11,ind:1,splash:3,cool:2,tip:'A Sherman with a rocket rack. Also does 3 to every enemy next to the target. Move or fire, never both, then it reloads for a turn.'},
 mtank:{n:'KV-2',real:'Soviet Union, 1940',tank:1,cls:'hard',hp:15,mv:6,r:[2,5],atk:[7,7,7],arm:1,v:12,ind:1,nimble:1,tip:'A huge howitzer in a tall turret. Moves first, then fires over anything.'},
 jumbo:{n:'Sherman Jumbo',real:'United States, 1944',tank:1,cls:'hard',hp:25,mv:6,r:[1,3],atk:[6,7,7],arm:4,v:15,tip:'A Sherman with the thickest front armour you can buy at this price. Lead with it.'},
 hunter:{n:'Jagdpanther',real:'Germany, 1944',tank:1,cls:'hard',hp:15,mv:6,r:[1,5],atk:[4,10,11],arm:2,v:14,tip:'Kills almost any tank from 5 hexes away. Weak against troops.'},
 storm:{n:'Sturmtiger',real:'Germany, 1944',tank:1,cls:'hard',hp:20,mv:6,r:[1,3],atk:[9,9,9],arm:2,v:17,splash:3,tip:'Fires a giant rocket that also does 3 to enemies next to the target. Your own units are safe.'},
 mammoth:{n:'T28 Super Heavy',real:'United States, 1945',tank:1,cls:'hard',hp:36,mv:6,r:[1,4],atk:[9,11,11],arm:3,v:27,tip:'Tougher than the Tiger II and hits harder. It rolls on four tracks.'},
 behemoth:{n:'Maus',real:'Germany, 1944',tank:1,cls:'hard',hp:48,mv:6,r:[1,5],atk:[11,13,13],arm:4,v:38,splash:3,tip:'The heaviest tank ever built, and the strongest here. Its shells also do 3 to enemies next to the target.'},
 rail:{n:'Railgun tank',tank:1,cls:'hard',hp:30,mv:6,r:[1,6],atk:[14,18,22],arm:2,v:33,pierce:1,mute:1,cool:2,splash:12,burst:1,tip:'The hardest hitting tank there is. Cover does not help against it, and the blast does up to 12 damage to every enemy next to the target. After each shot it needs a turn to recharge, and it never returns fire.'},
 flamer:{n:'Flamethrower team',cls:'soft',hp:8,mv:6,r:[1,1],atk:[9,6,3],arm:0,v:5,foot:1,pierce:1,tip:'Burns troops out of any cover, one hex away.'},
 guard:{n:'Guards',cls:'soft',hp:14,mv:6,r:[1,2],atk:[6,4,3],arm:0,v:6,foot:1,tip:'The toughest soldiers you can field. Put them on a flag and they stay there.'},
 jump:{n:'Jump troops',cls:'soft',hp:9,mv:8,r:[1,2],atk:[5,4,4],arm:0,v:6,foot:1,hop:1,tip:'Rocket packs carry them over rivers, mountains, mines and enemy lines.'},
 missile:{n:'Rocket rifle team',cls:'soft',hp:8,mv:6,r:[1,4],atk:[2,8,8],arm:0,v:7,foot:1,tip:'Hits tanks hard from 4 hexes away, and moves and fires in the same turn.'},
 hmort:{n:'Heavy mortar',cls:'soft',hp:8,mv:4,r:[2,5],atk:[6,5,4],arm:0,v:7,foot:1,ind:1,nimble:1,tip:'Fires over anything up to 5 hexes. Slow, but it can move first.'},
 general:{n:'General',cls:'soft',hp:10,mv:8,r:[1,2],atk:[4,3,2],arm:0,v:9,foot:1,lead:2,tip:'Friends next to the general do 2 more damage.'},
 pershing:{n:'M26 Pershing',real:'United States, 1945',tank:1,cls:'hard',hp:21,mv:8,r:[1,4],atk:[8,9,9],arm:2,v:15,tip:'Fast for its weight, with a gun that is good against everything.'},
 is3:{n:'IS-3',real:'Soviet Union, 1945',tank:1,cls:'hard',hp:27,mv:6,r:[1,4],atk:[8,10,11],arm:5,v:21,tip:'Its pointed nose turns shells away. The best frontal armour of any tank.'},
 karl:{n:'Karl-Gerät',real:'Germany, 1941',tank:1,cls:'hard',hp:34,mv:5,r:[2,9],atk:[12,12,11],arm:2,v:32,ind:1,splash:5,tip:'A giant mortar on tracks. It fires over anything, up to 9 hexes, and does 5 to every enemy next to the target. It cannot hit helicopters.'},
 hmgs:{n:'Machine-gun platoon',cls:'soft',hp:16,mv:6,r:[1,4],atk:[11,7,4],arm:0,v:10,foot:1,pin:1,tip:'A whole platoon of machine guns that can still march. Pins troops and light vehicles from 4 hexes away, and shreds helicopters.'},
 tkill:{n:'Tank killer platoon',cls:'soft',hp:13,mv:6,r:[1,5],atk:[4,12,13],arm:0,v:11,foot:1,tip:'Guided rockets that hit any tank from 5 hexes away, even after moving. Weak against troops, so guard them.'},
 pion:{n:'Siege pioneers',cls:'soft',hp:17,mv:6,r:[1,2],atk:[14,11,9],arm:0,v:10,foot:1,pierce:1,splash:3,tip:'Heavy flamethrowers. Cover does not help against them, and the fire does up to 3 to every enemy next to the target.'},
 steel:{n:'Steel Guard',cls:'soft',hp:30,mv:6,r:[1,3],atk:[13,9,7],arm:0,v:13,foot:1,pin:1,tip:'The toughest squad in the game, in steel armour, as strong as a heavy tank. Their guns pin what they hit. Put them on a flag and nobody takes it.'},
 lancer:{n:'Sky Lancers',cls:'soft',hp:19,mv:10,r:[1,3],atk:[11,12,12],arm:0,v:13,foot:1,hop:1,tip:'Fast rocket packs carry them over rivers, mountains, mines and enemy lines, and their lances hurt everything they land beside.'},
 thund:{n:'Thunder squad',cls:'soft',hp:18,mv:6,r:[1,4],atk:[12,12,12],arm:0,v:14,foot:1,splash:5,burst:1,tip:'Shoulder rockets with huge warheads. Each volley also does up to 5 to every enemy next to the target, helicopters too.'},
 cmdr:{n:'Commander',cls:'soft',hp:9,mv:7,r:[1,2],atk:[1,1,1],arm:0,v:13,foot:1,one:1,tip:'Carries only a pistol, which always does 1 damage. Every other turn he can call in a paradrop: a rifle squad that lands anywhere on the map. The enemy hunts him, so keep him guarded.'},
 signal:{n:'Signal team',cls:'soft',hp:6,mv:8,r:[1,2],atk:[3,2,1],arm:0,v:3,foot:1,tip:'Weak shots, but it marks targets so everyone else hits harder.'},
 lmort:{n:'Light mortar',cls:'soft',hp:6,mv:8,r:[2,3],atk:[4,2,1],arm:0,v:3,foot:1,ind:1,nimble:1,tip:'Small enough to run with. Moves first, then fires over anything.'},
 flak:{n:'Flak gun',cls:'soft',hp:7,mv:4,r:[1,4],atk:[5,4,1],arm:0,v:5,foot:1,tip:'Shoots helicopters out of the sky from 4 hexes away.'},
 mount:{n:'Mountain troops',cls:'soft',hp:8,mv:8,r:[1,2],atk:[4,3,2],arm:0,v:4,foot:1,wild:1,tip:'Forests and hills never slow them down.'},
 jeep:{n:'Jeep',real:'United States, 1941',cls:'light',hp:6,mv:14,r:[1,2],atk:[4,2,1],arm:0,v:3,run:1,tip:'A machine gun on four wheels. Fires, then drives off again.'},
 carrier:{n:'Universal Carrier',real:'Britain, 1940',cls:'light',hp:9,mv:10,r:[1,2],atk:[5,3,1],arm:0,v:4,pin:1,tip:'Small, open and quick. Pins what it hits, so troops and light vehicles move half as far.'},
 pz2:{n:'Panzer II',real:'Germany, 1937',tank:1,cls:'hard',hp:9,mv:10,r:[1,2],atk:[5,5,2],arm:0,v:4,tip:'A fast little cannon. Good against troops and helicopters, poor against real tanks.'},
 r35:{n:'Renault R35',real:'France, 1936',tank:1,cls:'hard',hp:10,mv:6,r:[1,2],atk:[4,4,3],arm:2,v:4,tip:'Slow, with a small gun, but very thick in front for its price.'},
 sherman:{n:'M4 Sherman',real:'United States, 1942',tank:1,cls:'hard',hp:14,mv:8,r:[1,3],atk:[6,6,5],arm:1,v:7,tip:'Good at everything and easy to like. Better against troops than a T-34.'},
 pz4:{n:'Panzer IV',real:'Germany, 1942',tank:1,cls:'hard',hp:11,mv:8,r:[1,3],atk:[4,7,7],arm:1,v:8,tip:'A long gun that hurts other tanks, on a medium tank.'},
 stug:{n:'StuG III',real:'Germany, 1942',cls:'hard',hp:11,mv:6,r:[1,3],atk:[5,6,7],arm:2,v:7,tip:'Low, tough in front and cheap. It has no turret, so guard its sides.'},
 puma:{n:'Puma',real:'Germany, 1943',cls:'light',hp:9,mv:12,r:[1,3],atk:[4,5,5],arm:0,v:7,run:1,tip:'Eight wheels and a tank gun. Fires, then drives off again.'},
 matilda:{n:'Matilda II',real:'Britain, 1939',tank:1,cls:'hard',hp:13,mv:6,r:[1,2],atk:[4,5,4],arm:3,v:7,tip:'Slow, but its front armour stops almost everything.'},
 hmg:{n:'Heavy machine gun',cls:'soft',hp:8,mv:4,r:[1,4],atk:[7,4,2],arm:0,v:6,foot:1,pin:1,tip:'Pins troops and light vehicles from 4 hexes away.'},
 ambul:{n:'Ambulance',cls:'light',hp:9,mv:12,r:[1,1],atk:[0,0,0],arm:0,v:4,no:1,fix:7,fixf:1,tip:'Unarmed. Races to a unit on foot and heals it for 7.'},
 priest:{n:'M7 Priest',real:'United States, 1942',cls:'hard',hp:10,mv:8,r:[2,5],atk:[5,5,4],arm:0,v:8,ind:1,nimble:1,tip:'A howitzer on a tank hull. Moves first, then fires over anything. Keep it out of sight.'},
 churchill:{n:'Churchill',real:'Britain, 1942',tank:1,cls:'hard',hp:20,mv:6,r:[1,3],atk:[6,6,6],arm:3,v:11,wild:1,tip:'A slow brute that climbs hills and pushes through forests as if they were open field.'},
 panther:{n:'Panther',real:'Germany, 1943',tank:1,cls:'hard',hp:19,mv:8,r:[1,4],atk:[5,9,9],arm:2,v:15,tip:'Fast, long-ranged and sloped in front. Its sides are its weak spot.'},
 is2:{n:'IS-2',real:'Soviet Union, 1944',tank:1,cls:'hard',hp:24,mv:6,r:[1,4],atk:[9,9,10],arm:3,v:18,pierce:1,tip:'A giant shell that goes through any cover. Built to break Tigers.'},
 reaper:{n:'The Reaper',cls:'hard',hp:500,mv:8,r:[1,3],atk:[28,28,28],arm:2,v:56,pierce:1,wild:1,splash:999,burst:1,sweep:1,reap:1,bare:1,lim:1,lead:3,rise:3,pas:['From Death You Rise','When the Reaper falls, it rises again 3 turns later at full strength, and fully heals every ally within 2 hexes.'],tip:'A giant wrapped in a tattered American flag, with a bald eagle at his shoulder. Its scythe destroys anything it hits within 3 hexes, even mission bosses, and every enemy next to the target or the Reaper goes down in the same swing. It also destroys whatever it strikes back at. Friends beside it do 3 more damage.'},
  /* the one that crates give: same look, much less power */reaper2:{n:'Lesser Reaper',cls:'hard',hp:42,mv:7,r:[1,2],atk:[18,18,18],arm:1,v:38,pierce:1,wild:1,splash:12,burst:1,sweep:1,bare:1,lim:1,lead:2,rise:5,pas:['From Death You Rise','When the Lesser Reaper falls, it rises again 5 turns later at full strength, and fully heals every ally within 2 hexes.'],tip:'A weaker Reaper, won only from Mythic crates. Its scythe hits for about 18 within 2 hexes, but does not destroy whatever it touches. The same swing does up to 12 to every enemy next to the target or the Reaper. Friends beside it do 2 more damage.'},
 /* roam: 40 hexes of movement, and nothing on the map stops her, so she gets anywhere */fencer:{n:'The Fencer',cls:'soft',hp:24,mv:80,roam:1,climb:1,r:[1,1],atk:[500,500,500],arm:0,v:60,foot:1,wild:1,pierce:1,parry:1,immortal:1,bare:1,lim:1,pas:['Immortal Parry','Nothing can hurt her. She knocks every shot away behind her, and it hits whoever is there, friend or foe. Flames go straight back.'],tip:'A duelist who can go anywhere on the map in one move, mountain tops included. She answers attacks from the next hex at full strength.'},
 fort:{n:'The Citadel',cls:'hard',hp:40,mv:0,r:[1,5],atk:[6,6,6],arm:1,v:40,tip:'A fortress with a naval turret. It never moves, and its gates are at the back.'},
 colossus:{n:'T-35',real:'Soviet Union, 1933',cls:'hard',hp:42,mv:4,r:[1,4],atk:[5,7,7],arm:2,v:40,tip:'A giant with five turrets. Its guns shell the marked hexes every turn.'}
};
const CI={soft:0,light:1,hard:2,air:3};
// Damage against helicopters: machine guns and fast guns are good at it, tank guns are not, shells and mines never reach them
const AA={fencer:500,reaper:28,reaper2:18,hmgs:9,tkill:10,pion:2,steel:8,lancer:12,thund:12,pershing:5,is3:5,rail:20,signal:2,flak:9,mount:4,jeep:4,carrier:5,pz2:5,r35:2,sherman:5,pz4:4,stug:2,puma:4,matilda:3,hmg:7,churchill:4,panther:4,is2:4,strike:4,minig:7,chief:4,rocketh:5,lance:6,stealth:7,skyfort:8,mg:6,big:6,half:5,gunship:5,fort:5,colossus:4,titan:4,twin:4,recon:4,sniper:4,heavy:4,tank:4,small:3,rifles:4,zook:3,bunker:4,scout:3,quad:9,storm:5,mammoth:6,behemoth:7,assault:3,raider:4,amph:4,jumbo:4,hunter:3,recov:2,guard:5,jump:5,missile:8,general:3,td:2,at:2,bike:2,flame:1};
const atkOf=(t,c)=>c==='air'?AA[t]||1:T[t].atk[CI[c]];
const TER={'.':['Open field',2,2,0],r:['Road',2,1,0],b:['Bridge',2,1,0],f:['Forest',3,5,1],h:['Hill',3,4,0],t:['Village',2,3,2],O:['Objective',2,2,2],F:['Ford',4,5,0],w:['River',0,0,0],M:['Mountain',0,0,0]}; // name, foot cost, vehicle cost, cover
const P={smoke:{n:'Smoke',cp:2,d:'Blocks sight across 7 hexes until your next turn'},press:{n:'Press on',cp:3,d:'One unit gets a fresh move and action'},air:{n:'Air strike',cp:4,d:'5 damage to a hex, 2 to everything around it. Helicopters are immune'},mend:{n:'Resupply',cp:2,d:'One unit recovers 4 strength'},para:{n:'Paradrop',cp:5,d:'A rifle squad joins you, ready next turn. You can never have more than 10 units'}};
const MIS=[
{name:'Red Bridge',goal:'capture',limit:11,brief:'The only crossing for forty miles is in enemy hands. Take both flags on the east bank and still hold them after the enemy has replied.',obj:'Hold both flags through an enemy turn',mood:0,res:0,won:'Both flags held. The crossing is yours.',bonus:['Win by turn 10',S=>S.turn<=10],
map:["MMf..f..w..f.hhMM","Mf...ff.w.ff.hhfM","f..h....ww..f..ff","..hh.f...F..t..f.","..h.....ww.ttO.ff","rrrrrrrrbrrrrtr..",".f....t.w...t.rr.","ff...tt.ww.f...rr","f..h.....w.ff.h..","..hhf.f..F..f.Ohh","Mf.hff..ww.ff.hhM","MMff...ww.ffffMMM"],
us:[['rifles',4,3],['rifles',4,8],['tank',3,5],['tank',2,6],['at',5,6],['how',1,5],['recon',4,4],['truck',1,6],['rifles',5,4]],
them:[['rifles',11,4,1],['rifles',13,9,1],['at',12,6,1],['tank',13,5,1],['rifles',10,3],['how',15,5,1],['recon',15,7]],
waves:{5:[['tank',16,7]],8:[['heavy',16,7]]},bar:0},
{name:'Last Light at Harrow',goal:'hold',limit:8,brief:'Your column needs eight turns to get clear. The village at Harrow is all that stands in the way, and everything they have left is coming for it.',obj:'Keep the village flag for 8 turns',mood:1,res:1,won:'The column got clear. Harrow held.',bonus:['Lose no more than 1 unit',S=>S.lost<=1],
map:["MMMff....rff..MMM","MMf..h...r.f...fM","ff..hh..r..ff....","f..f.h..r....h.f.","...f..t.r.f..hh..","w....ttr.f.....ff","ww..tOtrrrrrrrrrr",".ww.ttrt..f...f..","..ww..r..ff..h...","f..w.r..f..hh..ff","Mf..wr..f...h.ffM","MMf.wrf..ff..fMMM"],
us:[['rifles',6,5],['rifles',6,7],['rifles',5,6],['at',7,7],['at',6,4],['tank',7,6],['tank',4,7],['how',4,5],['truck',4,6],['recon',7,8]],
them:[['rifles',12,5],['rifles',12,7],['tank',14,6],['recon',13,8],['rifles',9,1]],
waves:{2:[['tank',9,0],['how',16,6]],3:[['rifles',5,11],['tank',16,6]],4:[['rifles',9,0],['recon',16,6]],5:[['heavy',16,6]],6:[['tank',9,0],['rifles',5,11]]},bar:1},
{name:'The T-35',goal:'kill',limit:12,brief:'It has walked through three armies. In the pass it cannot turn quickly, and its armour is thin at the back. Kill it before it breaks out.',obj:'Destroy the T-35',mood:2,res:1,boss:'colossus',won:'The T-35 is burning in the pass.',bonus:['Win by turn 12',S=>S.turn<=12],
map:["MMMMMff..ffMMMMMM","MMMff..h..ffMMMMM","MMf...hh...f..hMM","Mf..f..h.t...hhfM","f......f.tt.f.h..","..ffrrrrrrrrrr...","rrrr.f...w.f.trrr","..h..ff.wwwf.tt..",".hh.t..f.www..f..","Mfh.tt..F.w.ff.hM","MMf...ff.....hhMM","MMMff...fff.hMMMM"],
us:[['tank',2,5],['tank',2,6],['tank',3,7],['at',3,5],['at',3,8],['how',0,6],['how',0,7],['rifles',5,4],['rifles',5,8],['recon',4,9],['truck',1,6]],
them:[['colossus',13,5],['tank',11,4],['how',15,6],['rifles',9,4],['at',13,7,1],['recon',12,8],['rifles',11,6]],
waves:{4:[['tank',16,6]],7:[['tank',16,6],['rifles',16,5]]},bar:1},
{name:'The Salt Road',goal:'escort',need:2,limit:14,brief:'Three trucks of fuel have to cross forty hexes of nothing. They know the road, and they are waiting above it.',obj:'Get 2 of 3 trucks to the flag',mood:3,res:2,won:'The fuel is through.',bonus:['Get all three trucks out',S=>S.out>=3],
map:["MMMMM..hh..MMMMMM","MMh.....h....hMMM","Mh..f.....t...hMM","...ff..hh.tt...hM","......hhh....f...","rrrr......rrrr...","....rr.h.r...rrrO","..h...rrrr..h....",".hh.f...h..hh.f..","Mh.....ff.....f.M","MMh..t....hh..hMM","MMMM.tt..hhMMMMMM"],
us:[['supply',0,5],['supply',1,5],['supply',0,6],['tank',3,5],['tank',3,7],['recon',3,4],['rifles',2,4],['rifles',2,7],['td',2,6],['eng',1,7],['truck',0,7]],
them:[['rifles',8,3],['sniper',7,6,1],['tank',12,5],['rifles',11,8],['recon',12,4],['tank',14,7],['at',10,3,1],['rifles',13,8]],mines:[[9,6],[12,5]],
waves:{3:[['tank',8,0],['rifles',7,0]],5:[['tank',8,11],['rifles',7,11]],7:[['tank',16,4],['sniper',16,8]],9:[['tank',16,5],['flame',16,7]]},bar:0},
{name:'Blackwater',goal:'capture',limit:14,brief:'Three days of rain and the marsh is up to the axles. Three villages, one road, and no air cover worth the name.',obj:'Hold all three flags through an enemy turn',mood:4,res:2,won:'The marsh is yours, what there is of it.',bonus:['Win without an air strike',S=>!S.used?.air],
map:["MMff...w...ff.ffM","Mf..f..ww..f....f","f...ff..w.tO...ff","..f...ww...t..f..","..h...w....ff....","rrrrrrbrrrr...f..","..f..ww....rrrrrr",".ff..w.ff...tO...","..t..F...ff..t..f","f.tt.w.....f...ff","Mf....w..O.ff..fM","MMff...w.tt..ffMM"],
us:[['rifles',4,4],['rifles',3,8],['tank',3,5],['tank',2,5],['flame',4,6],['sniper',4,3],['how',1,5],['at',4,7],['eng',2,7],['truck',1,6],['recon',2,4]],
them:[['rifles',11,2,1],['rifles',9,10,1],['bunker',10,6],['sniper',12,7,1],['tank',13,6],['flame',12,4],['rifles',8,4],['at',11,6,1],['how',15,6,1],['tank',14,3]],mines:[[8,5],[7,5],[9,5]],
waves:{3:[['tank',16,6],['rifles',16,5]],5:[['td',16,6],['flame',16,4]],7:[['heavy',16,6],['rifles',16,5]],9:[['tank',16,5]]},bar:1},
{name:'The Long Gun',goal:'kill',boss:'siege',bhp:14,limit:13,brief:'It fires once every few minutes and a street disappears. The bunkers guard the road, so think twice about using it.',obj:'Destroy the Long Gun',mood:5,res:2,won:'The Long Gun is silent.',bonus:['Destroy every bunker',S=>!S.units.some(u=>u.t==='bunker'&&u.hp>0)],
map:["MMMMMMf...fMMMMMM","MMMf....h...fMMMM","MMf..ff.hh....hMM","Mf.......h..f..hM","f..h.f.....tt....","..hh...f.rrrrrr..","rrrr..rrrr....rr.","...rrrr..f.h..tr.",".f..f...ff.hh..f.","Mff..h......hf..M","MMf.hh..ff.....MM","MMMM....fMMMMMMMM"],
us:[['tank',3,6],['tank',2,6],['td',2,5],['flame',3,7],['rifles',4,4],['rifles',4,8],['sniper',1,5],['eng',3,8],['how',0,6],['recon',2,4],['truck',1,6]],
them:[['siege',15,5],['bunker',9,6],['bunker',11,9],['rifles',11,4,1],['at',12,4,1],['rifles',9,3,1],['tank',14,7],['td',13,5,1],['bunker',14,4],['sniper',9,8,1],['at',14,8,1]],mines:[[7,7],[8,6],[10,5],[8,7]],
waves:{3:[['tank',16,6]],5:[['rifles',16,5],['tank',16,7]],7:[['heavy',16,6]],10:[['tank',16,6]]},bar:2},
{name:'Midsummer at Carrow',goal:'hold',limit:9,brief:'Two villages, one of you. The wheat is high, the sky is perfect, and the whole horizon is moving.',obj:'Keep at least one flag for 9 turns',mood:6,res:3,won:'Carrow stands.',bonus:['Still hold both flags at the end',S=>Object.values(S.flags).every(f=>!f)],
map:["MMff...h..ff..MMM","Mf..h.....f..h.fM","f.....ff.....hh.f","..tt....h..f.....",".tOt..f....ff.h..","..trrrr..f....rrr","f.r...rrrrrrrrr..","..r.h...f...h....",".trt...ff..hh.f..",".tOt.h.....h..f..","Mf...hh..ff....fM","MMff....ff...ffMM"],
us:[['rifles',3,4],['rifles',3,9],['rifles',3,3],['eng',4,8],['at',4,5],['at',4,7],['tank',5,5],['tank',5,8],['td',3,6],['how',1,6],['rocket',0,7],['sniper',4,7],['truck',2,6]].map((a,i)=>i===11?['sniper',4,9]:a),
them:[['tank',14,5],['tank',14,6],['rifles',12,4],['rifles',12,8],['recon',13,3],['flame',13,7],['tank',13,4],['rifles',13,8]],
waves:{1:[['tank',16,6],['rifles',7,0]],2:[['rifles',16,5],['tank',16,7],['flame',16,4]],3:[['how',16,6],['sniper',16,4],['tank',16,8]],4:[['flame',16,5],['rifles',7,11],['tank',8,0]],5:[['heavy',16,5],['tank',16,7],['rifles',6,0]],6:[['heavy',16,6],['td',16,4]],7:[['tank',16,5],['flame',16,8],['tank',8,11]],8:[['tank',16,6],['recon',16,5]]},bar:2},
{name:'Iron Dawn',goal:'kill',boss:'colossus',bhp:6,limit:14,brief:'The foundry had a second one. Both are rolling west, and everything you have learned is about to be marked. Finish it.',obj:'Destroy both T-35s',mood:7,res:3,won:'Both giants are down. For one night, everyone thinks the war is over.',bonus:['Win by turn 12',S=>S.turn<=12],
map:["MMMMM.ff..hMMMMMM","MMM...f...hh..MMM","MMf..h...t....fMM","Mf..hh..ttt..h.fM","f.......ft..hh...","rrrrrr.....rrrrrr","..f..rrrrrrr..f..",".ff..w....f......","....www.h...tt.f.","Mh...ww.hh..t..hM","MMh.ff...f..f.hMM","MMMM.fff....MMMMM"],
us:[['tank',4,5],['tank',3,5],['tank',2,6],['td',3,4],['td',3,7],['at',5,4],['at',4,7],['rifles',5,3],['how',0,5],['rocket',1,5],['eng',4,4],['recon',2,4],['truck',1,6]],
them:[['colossus',15,5],['colossus',14,7],['tank',11,5],['rifles',9,3],['rifles',10,4],['flame',11,7],['sniper',10,2,1],['td',12,6],['at',9,4,1],['how',15,6]],mines:[[6,6],[7,6],[8,6],[5,5]],
waves:{3:[['tank',16,5],['rifles',16,6]],5:[['tank',16,5]],7:[['heavy',16,5],['rifles',16,6]],10:[['tank',16,5]]},bar:1},
{name:'Crossroads at Dunmere',tough:2,goal:'capture',limit:12,brief:'The peace lasted nine days. Their tanks are back on the Dunmere road, and yours are the only ones close enough to matter.',obj:'Hold both flags through an enemy turn',mood:0,res:3,won:'Dunmere is yours. So is the second half of the war.',bonus:['Win by turn 9',S=>S.turn<=9],
map:["MMff....h..ff.fMM","Mf...f....tt....M","f..h..f..tO...h.f","...hh...r..f..hh.","..f....r..ff.....","rrrr..r...f..rrrr","..f.rrrrrrrrrr...",".ff...f.r....f...","...h...rt...h....","f.hh..f.tO..hh..f","Mf...f...t..f..fM","MMff...hh..ff..MM"],
us:[['tank',3,5],['tank',3,6],['tank',2,5],['tank',2,7],['rifles',4,4],['rifles',4,7],['at',3,4],['how',0,5],['truck',1,6],['recon',4,8]],
them:[['rifles',10,2,1],['rifles',9,9,1],['at',11,1,1],['tank',12,5],['tank',12,6],['tank',13,5],['td',13,6],['recon',11,8],['flame',12,4]],
waves:{3:[['tank',16,5],['tank',16,6]],5:[['heavy',16,5],['rifles',16,6]],7:[['twin',16,5]]},bar:0},
{name:'The Frozen Lake',tough:3,goal:'hold',limit:9,brief:'Nothing crosses the ice, so everything will come around it. Two shores, one village, and nine turns until the thaw.',obj:'Keep the village flag for 9 turns',mood:2,res:3,won:'The ice breaks up. Nobody is coming now.',bonus:['Lose no more than 3 units',S=>S.lost<=3],
map:["MMMff..f...ffMMMM","MMf...hh....f..MM","Mf.f...h.ff...h.M","f...t....wwf..hh.","..tt.h..wwww...f.","..tOt..wwwww..rrr","rrrrrr.wwwwwrrr..","..tt.rr.wwwwr..f.","f..f..rrrrrr..ff.","Mf..hh...f...h..M","MMf..h.ff..f.hhMM","MMMff....ff.ffMMM"],
us:[['rifles',4,5],['rifles',4,3],['rifles',3,7],['at',5,4],['at',5,7],['tank',5,6],['tank',4,6],['td',5,9],['how',1,5],['eng',5,2],['sniper',3,4],['truck',2,6]],
them:[['tank',12,8],['tank',11,8],['rifles',12,2],['flame',11,2],['recon',12,9],['rifles',13,7],['td',13,6]],
waves:{2:[['tank',16,5],['rifles',10,0]],3:[['heavy',16,6],['sniper',16,4]],4:[['tank',9,0],['flame',16,7]],5:[['how',16,5],['tank',16,6]],6:[['twin',16,6],['rifles',7,11]],7:[['tank',9,0],['tank',16,7],['heavy',16,5]],8:[['heavy',16,6],['twin',16,5]]},bar:2},
{name:'Dust Devils',tough:2,goal:'capture',limit:14,brief:'Three wells, three flags. Whoever holds the water holds the desert, and right now that is not you.',obj:'Hold all three flags through an enemy turn',mood:3,res:3,won:'All three wells are yours.',bonus:['Lose no more than 3 units',S=>S.lost<=3],
map:["MMMM...hh...MMMMM","MMh..f....tO..hMM","Mh...ff..h.t...hM","......h.hh.......","..h.......ff..h..","rrrrrr...h...hh..","..f..rrrrrtOrrrrr",".hh.....h.tt.....","..h..f.hh....f...","Mh..ff...h.tt..hM","MMh.....f..O..hMM","MMMMM.hh...MMMMMM"],
us:[['tank',4,5],['tank',3,5],['tank',3,6],['flame',4,7],['recon',4,4],['recon',4,8],['rifles',5,3],['rifles',5,8],['at',3,4],['how',1,5],['rocket',0,6],['truck',2,5]],
them:[['rifles',11,1,1],['rifles',11,6,1],['rifles',11,10,1],['bunker',9,4],['at',12,2,1],['tank',13,6],['tank',13,7],['td',12,9,1],['sniper',9,2,1],['recon',13,3]],
waves:{3:[['tank',16,6]],5:[['twin',16,6],['rifles',16,5]],8:[['heavy',16,6],['flame',16,7]]},bar:1},
{name:'The Citadel',goal:'kill',boss:'fort',bhp:55,tough:3,limit:14,brief:'It has never been taken from the front. Nobody has said anything about the back, mostly because nobody got that far.',obj:'Destroy the Citadel',mood:1,res:3,won:'The Citadel is rubble and its gates are open.',bonus:['Win by turn 10',S=>S.turn<=10],
map:["MMMMMff...MMMMMMM","MMMf...h...hMMMMM","MMf..hhh..f..hMMM","Mf....h..ff...tMM","f..f.........tttM","..ff...h..h..r.tM","rrrrr....hh.rr.tM","..h.rrrrrrrrr.ttM",".hh...f..f....t.M","Mf..f...ff..h..MM","MMf...hh....hMMMM","MMMMff..ffMMMMMMM"],
us:[['tank',4,6],['tank',3,6],['tank',4,7],['td',3,7],['heavy',2,6],['at',4,4],['eng',4,5],['rifles',5,5],['how',0,6],['how',1,5],['rocket',1,7],['truck',2,7]],
them:[['fort',14,6],['bunker',11,7],['bunker',11,4],['rifles',13,4,1],['rifles',14,8,1],['at',12,6,1],['tank',12,8],['flame',12,5],['sniper',10,2,1],['how',15,8,1]],mines:[[8,7],[9,7],[7,7],[10,5],[8,8]],
waves:{2:[['tank',11,1],['flame',12,9]],4:[['heavy',12,9],['rifles',11,1]],6:[['twin',12,9]],8:[['heavy',12,9],['tank',11,1]]},bar:2},
{name:'Night Convoy',tough:1,goal:'escort',need:2,limit:15,brief:'Same trucks, same drivers, worse road. No headlights. If you can hear engines and they are not yours, shoot first.',obj:'Get 2 of 3 trucks to the flag',mood:5,res:3,won:'The trucks roll in before dawn.',bonus:['Get all three trucks out',S=>S.out>=3],
map:["MMMMff....ffMMMMM","MMf...hh....f.MMM","Mf...f..h..tt..fM","..h..ff....t...h.",".hh......f...rrrO","....f...ff..r..h.","rrrr...h...r.....","...rr.hh..rr.f...",".f..rrrrrrr..ff.h","Mf.t...f...h...hM","MMftt..ff.hh..fMM","MMMMM...f...MMMMM"],
us:[['supply',0,6],['supply',1,6],['supply',0,7],['tank',3,6],['tank',4,7],['tank',3,7],['td',2,7],['recon',4,5],['rifles',3,5],['rifles',4,9],['sniper',2,5],['eng',2,8],['truck',1,7]],
them:[['rifles',8,2],['sniper',7,6,1],['tank',12,5],['at',11,3,1],['rifles',11,9],['recon',12,4],['tank',14,6],['flame',10,6],['td',14,4,1]],mines:[[7,8],[11,6],[14,4],[9,8]].filter(a=>a[0]!==14),
waves:{3:[['tank',8,0],['rifles',7,0]],5:[['flame',8,11],['tank',7,11]],7:[['tank',16,5],['sniper',16,3]],9:[['twin',16,5]]},bar:0},
{name:'Floodwater',tough:4,goal:'hold',limit:10,brief:'One bridge, one ford, and a river nobody can swim. Whatever they send has to come through a door. Guard both.',obj:'Keep at least one flag for 10 turns',mood:4,res:3,won:'The river keeps rising. They have gone home.',bonus:['Still hold both flags at the end',S=>Object.values(S.flags).every(f=>!f)],
map:["MMff..w...ff..fMM","Mf.tt.w..f...h..M","..tOt.ww...f.hh.f","...t...w.ff......","f..r..ww....ff...","...r..w..h...rrrr","..hrrrbrrrrrrr...","f..r..w..f...f...","..tt..ww...h..f..",".tOt...F.f.hh...f","Mf.t..w...f....fM","MMff..w.ff...ffMM"],
us:[['tank',5,6],['tank',4,6],['at',5,5],['at',6,9],['rifles',5,7],['rifles',5,9],['rifles',4,2],['flame',5,8],['how',2,6],['how',2,7],['sniper',5,4],['eng',5,10],['truck',3,7]],
them:[['tank',10,6],['tank',11,6],['heavy',12,6],['rifles',10,8],['rifles',10,10],['flame',9,7],['how',14,6],['sniper',9,5]],
waves:{1:[['tank',16,5]],2:[['tank',16,6],['rifles',16,8]],3:[['rocket',16,5],['tank',16,8]],4:[['heavy',16,6],['flame',16,8]],5:[['tank',16,5],['td',16,6]],6:[['twin',16,6],['rifles',16,8]],7:[['heavy',16,5],['tank',16,7]],8:[['twin',16,6],['heavy',16,8]],9:[['tank',16,5]]},bar:2},
{name:'The Twin Guns',goal:'kill',boss:'siege',bhp:26,tough:3,limit:15,brief:'They built two more. One shell every turn from each side of the pass. Split your force or cross the open twice.',obj:'Destroy both Long Guns',mood:2,res:4,won:'Two more monuments for the snow to cover.',bonus:['Lose no more than 3 units',S=>S.lost<=3],
map:["MMMMM.f..f..MMMMM","MMMf...hh....t.MM","MMf..f..h.f.tt..M","Mf...ff....ff..hM","f..h...rrrrrrr...","...hh.rr...h..ff.","rrrrrrr..hh.f....","..f...rrrr....h..",".ff.h...f.rrrrr..","Mf..hh..ff...tt.M","MMf..h....h...tMM","MMMMff..ff..MMMMM"],
us:[['tank',5,6],['tank',4,6],['tank',4,7],['tank',5,7],['heavy',3,6],['flame',5,4],['recon',4,5],['recon',5,8],['rifles',6,3],['rifles',6,8],['at',3,7],['how',0,6],['rocket',1,6],['truck',2,6]],
them:[['siege',15,2],['siege',15,8],['bunker',11,4],['bunker',11,8],['rifles',12,2,1],['rifles',13,9,1],['at',12,3,1],['tank',13,5],['tank',13,7],['td',12,6],['sniper',10,2,1]],mines:[[9,4],[10,4],[9,7],[10,8]],
waves:{2:[['tank',16,5],['tank',16,6]],4:[['heavy',16,5],['rifles',16,6]],6:[['twin',16,6],['tank',16,5]],9:[['heavy',16,5]]},bar:1},
{name:'The Last Fortress',goal:'kill',boss:['colossus','siege','fort'],bhp:16,tough:3,limit:18,brief:'Everything they have left is on this one field: the last T-35, the last Long Gun, and a fortress built to outlive them both. Bring all of it down.',obj:'Destroy all three giants',mood:7,res:4,won:'The guns stop. This time they stay stopped.',bonus:['Win by turn 14',S=>S.turn<=14],
map:["MMMMff....hhMMMMM","MMf...h..f...t.MM","Mf...hh.ff..ttt.M","f..f.........t.hM","..ff..h..h.......","rrrrr.hh..h.rrr..","....rrrrrrrrr.r..",".f....f..w..f.rr.",".ff.h...www..f...","Mf..hh..ww..tt.fM","MMf..h.f....t.hMM","MMMMff..fff.MMMMM"],
us:[['tank',4,5],['tank',3,5],['tank',4,6],['tank',3,6],['heavy',4,7],['twin',5,6],['td',3,4],['td',3,7],['at',4,4],['rifles',5,4],['rifles',5,8],['how',0,5],['rocket',1,5],['truck',2,5]],
them:[['colossus',12,5],['siege',15,9],['fort',14,3],['bunker',11,2],['bunker',12,8],['rifles',12,3,1],['rifles',12,9,1],['tank',11,5],['tank',13,6],['td',14,6],['flame',11,7],['at',13,4,1],['sniper',9,2,1]],mines:[[8,6],[9,6],[10,5],[7,6]],
waves:{2:[['tank',16,6],['twin',16,5]],4:[['heavy',16,5],['rifles',16,6]],6:[['twin',16,6],['tank',16,5]],8:[['heavy',16,6],['td',16,5]],10:[['heavy',16,6],['flame',16,5]],13:[['twin',16,6]]},bar:1},
// ----- battles 17 to 50 -----
{name:"The Old Canal",goal:'capture',tough:2,limit:14,brief:"They blew the locks when they left. Two pump houses keep the whole district from drowning, and they still hold both.",obj:"Hold both flags through an enemy turn",mood:4,won:"Every flag is yours.",bonus:["Win by turn 10",S=>S.turn<=10],
map:["M.MMMM.MwM.M.MMMM","..hM.t..w...t..MM",".....tt.hF.tOf...",".....rrrrbrt.frrr","frrrrr...wfrrrr.r","rr......w......ff",".f.....ffw.......","..f..h..fw.......","..f..h...F..t....","..f.h...w.tOt....",".M.ffM..w..tt.M..","M..MMMMwM.MMMMMMM"],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["mg",12,2,1],["mortar",13,2,1],["rifles",11,9,1],["zook",12,9,1],["big",10,2],["mortar",12,3],["jump",12,5],["heavy",12,8],["mg",12,6,1],["bunker",11,8,1],["how",11,5],["recon",15,5],["recon",11,10,1],["zook",9,1,1],["bunker",12,1,1]],
waves:{"3":[["flame",16,5],["rifles",16,6]],"5":[["tank",16,7],["heavy",16,6]],"7":[["tank",16,4],["zook",16,5]],"9":[["flame",16,7],["rifles",16,6]]},mines:[[10,3],[11,4]],bar:1},
{name:"Harvest Road",goal:'rout',tough:2,limit:15,brief:"A raiding column is loose behind the lines, burning barns. No flags, no lines on a map. Find them all.",obj:"Destroy every enemy unit",mood:6,won:"Not one of them got away.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MM.MM....wMMMM..M","M......tw.M......","hh.....tF........",".......fwf.......","r....tt.fwf...f..","rrrrrtrrwfhh.ffff",".....rrrrr...frrr","....h...brr.rrfrr","....hh..F..rrrrrf",".....h..whh..f.f.","MM.......w...MM..","MM.MMMMMwM..M.MMM"],
us:[["tank",2,4],["rifles",3,4],["recon",2,5],["at",2,3],["heavy",1,4],["rifles",1,5],["truck",1,3],["mg",4,4],["tank",3,5],["rifles",3,3]],
them:[["flame",15,10],["mortar",12,8],["mortar",9,6],["zook",10,3],["bike",14,8],["zook",9,1],["guard",11,4],["half",9,2],["half",14,7],["jump",12,10],["rifles",10,7],["big",9,8],["at",13,7],["how",13,6],["rifles",13,9]],
waves:{"2":[["tank",16,6],["zook",16,5]],"4":[["tank",16,6],["rifles",16,7]],"6":[["td",16,5],["heavy",16,6]]},mines:[],bar:1},
{name:"Amber Wood",goal:'hold',tough:2,limit:8,brief:"One crossroads village in an ocean of trees. You will hear them long before you see them.",obj:"Keep the flag for 8 turns",mood:0,won:"They have stopped coming.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MMh....Mw...MMMMM","M.h..fMw.........","...f.ftfwf.......",".ffrr.tfF.r.r.ffr","rrrrhrrrbrrrrrfrr",".ff...ffwr.rrrrrr",".ff.Ot.fhw...rr..","f.f.t....w...r...","ffh......F.......","hf.......wf...f..","..M......w.M.MMM.",".M..MM..wMMfMMMM."],
us:[["tank",5,6],["rifles",4,5],["recon",4,7],["at",3,5],["heavy",3,6],["rifles",3,7],["truck",6,6],["mg",5,4],["tank",5,5],["rifles",5,7]],
them:[["jump",13,7],["recon",15,3],["tank",14,2],["how",15,9],["flame",14,8],["rocket",12,1],["heavy",14,5],["heavy",11,1],["zook",14,1],["rifles",15,2],["big",14,6],["half",14,9],["rifles",15,4],["bike",12,10],["bike",13,6]],
waves:{"1":[["flame",16,5],["guard",16,7]],"2":[["tank",16,4],["zook",16,7]],"3":[["tank",16,7],["heavy",16,4]],"4":[["half",16,7],["heavy",16,7]],"5":[["tank",16,5],["mg",16,4]],"6":[["flame",16,4],["zook",16,5]],"7":[["tank",16,7],["mg",16,4]],"8":[["td",16,4],["rifles",16,7]]},mines:[],bar:1},
{name:"Black Signal",goal:'kill',boss:"siege",bhp:32,tough:2,limit:15,brief:"Every night at ten the gun speaks, and every night the radio goes quiet a little closer to home.",obj:"Destroy the Long Gun",mood:5,won:"It will not be rebuilt a third time.",bonus:["Win by turn 11",S=>S.turn<=11],
map:["MMMM....MM..MMMMM","..MM.M....ffh.M..","....f.....f.f..h.","...f.r...rrhrrrrr",".fffrrrrrrrrrrr.r","rrrrffffrh...rrrr","r....fft......tr.","......f...f...th.",".....ffhh..ft...h","....f..h..fff..h.","..f....h..f.f...M","MffMM..M.....MMMM"],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["siege",15,3],["how",13,3],["tank",13,8,1],["zook",10,3,1],["rifles",13,2,1],["mg",14,6],["at",12,5,1],["tank",9,5],["half",13,5,1],["half",13,1,1],["big",14,5],["bunker",9,10,1],["tank",12,4,1],["mg",13,6],["td",12,6,1],["zook",11,5]],
waves:{"3":[["td",16,5],["zook",16,6]],"5":[["tank",16,5],["rifles",16,4]],"7":[["flame",16,6],["mg",16,6]],"9":[["tank",16,5],["heavy",16,6]]},mines:[[8,5],[9,4],[8,4],[9,3]],bar:2},
{name:"The Last Train",goal:'escort',need:2,tough:2,limit:16,brief:"The line is cut, so the train went by road. Three trucks, everything the hospital owns, one afternoon of light.",obj:"Get 2 of 3 trucks to the flag",mood:1,won:"The trucks are through.",bonus:["Get all three trucks out",S=>S.out>=3],
map:[".MMMM..M..MM.M.MM","MffMh...M..MM...M","..ffh.h..........","..r.hh..M......ff","rrrr.ff.fff.f..ff","...rrrrf..fff.f..",".......r.rrrrrrrO","hh.....rrtth.....","hh......M..htt...","h..h....Mfft.....","MMMM.....fff.....","MMMhMMM.MMM.M..MM"],
us:[["supply",0,4],["supply",1,4],["supply",0,5],["tank",2,4],["rifles",3,4],["recon",2,5],["at",2,3],["heavy",1,5],["rifles",1,3],["truck",4,4],["mg",3,5],["tank",3,3],["rifles",3,6]],
them:[["at",11,10],["twin",13,9],["flame",10,3],["mg",13,2],["zook",9,8],["rocket",13,1],["td",12,7],["jump",13,5],["tank",10,10],["mortar",15,10],["tank",12,2],["at",14,9],["jump",13,4],["rifles",11,9],["sniper",15,4]],
waves:{"3":[["td",16,5],["heavy",16,5]],"5":[["tank",16,4],["zook",16,5]],"7":[["tank",16,7],["zook",16,7]],"9":[["td",16,4],["guard",16,6]]},mines:[[7,6],[9,6],[10,6],[12,6]],bar:1},
{name:"Whitecap Ridge",goal:'capture',tough:2,limit:14,brief:"Three lookout posts on one frozen ridge. Whoever owns them sees every road for a day in each direction.",obj:"Hold all three flags through an enemy turn",mood:2,won:"Every flag is yours.",bonus:["Win without an air strike",S=>!S.used?.air],
map:["MMMMMMMM.MM.MM.MM","M.M......t...tMM.",".........ttttOtf.",".hhh...ff.t..fff.","..hff..fff....ff.","...f........frrrr",".hhfrrrrr.rrrOrhf","rrrr....rr.rrr.rr",".rh...hwww.tt.rr.",".h....hwwwtOt....","M.h....www..t...M","MMM..MMMMMMMMM.MM"],
us:[["tank",2,7],["rifles",3,7],["recon",3,8],["at",3,6],["heavy",2,8],["rifles",2,6],["truck",1,7],["mg",4,7],["tank",4,8],["rifles",4,6]],
them:[["rifles",13,2,1],["bunker",14,2,1],["guard",13,6,1],["bunker",12,6,1],["rifles",11,9,1],["mortar",10,9,1],["flame",10,3],["officer",10,5],["twin",12,3],["how",13,10,1],["sniper",13,5,1],["mg",9,4],["tank",11,7,1],["heavy",14,5],["big",13,4]],
waves:{"3":[["tank",16,7],["heavy",16,4]],"5":[["flame",16,4],["rifles",16,7]],"7":[["flame",16,6],["rifles",16,6]],"9":[["half",16,7],["heavy",16,5]]},mines:[[8,7],[8,6],[11,6]],bar:1},
{name:"Glass Desert",goal:'rout',tough:2,limit:15,brief:"Old proving ground, melted sand, no water. Their armour came here to hide and rest. Do not let it.",obj:"Destroy every enemy unit",mood:3,won:"Not one of them got away.",bonus:["Win by turn 11",S=>S.turn<=11],
map:["MMMMMMMM.M.MMMMMM","..MM......M...MMM",".hh.......M.....h",".rrrrrrrrrrr....h","rrf..r..rrr.rr.r.",".f.......hrr.rrr.","..........ffrrrrr","h..........f..h..","hh....f...M.f....","h....fff..M.f....","MM....hh......M..","MMMMM.MMMMMMMM.MM"],
us:[["tank",2,4],["rifles",3,4],["recon",2,5],["at",2,3],["heavy",1,4],["rifles",1,5],["truck",1,3],["mg",4,4],["tank",3,5],["rifles",3,3]],
them:[["heavy",9,7],["flame",13,3],["half",11,4],["mortar",13,9],["bike",11,3],["tank",11,8],["big",10,3],["td",9,4],["half",11,2],["at",11,6],["rifles",9,9],["officer",15,2],["td",12,5],["mortar",9,8],["tank",12,2]],
waves:{"2":[["td",16,5],["heavy",16,7]],"4":[["tank",16,7],["mg",16,7]],"6":[["half",16,4],["guard",16,7]]},mines:[],bar:1},
{name:"Cinder Pass",goal:'kill',boss:"colossus",bhp:32,tough:2,limit:15,brief:"They rebuilt one from the wrecks of the last two. It smokes more. It does not shoot less.",obj:"Destroy the T-35",mood:7,won:"It will not be rebuilt a third time.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MMM.MM.MMM..MMMMM","Mf............M..","fh..f........hh..","h...f.......hh...","....ff..ff.......","...ff..frr...rrrr","...rrrrrrrrrrr...","rrr.r........t...",".............h...","..tt...fff..hh...","M..t.M.ff..MMh.M.",".MMM.M..f.MM.M.M."],
us:[["tank",2,7],["rifles",3,7],["recon",3,8],["at",3,6],["heavy",2,8],["rifles",2,6],["truck",1,7],["mg",4,7],["tank",4,8],["rifles",4,6]],
them:[["colossus",15,2],["mg",10,10,1],["officer",13,4],["flame",11,5,1],["mortar",9,10],["rifles",14,9,1],["mg",10,1],["mortar",13,5],["td",12,6],["half",15,5],["tank",13,1],["jump",10,6,1],["at",15,9,1],["how",15,1],["bike",12,5],["half",9,6]],
waves:{"3":[["td",16,5],["heavy",16,7]],"5":[["half",16,6],["guard",16,7]],"7":[["tank",16,7],["mg",16,5]],"9":[["tank",16,6],["rifles",16,5]]},mines:[[9,5],[11,6]],bar:2},
{name:"Larkfield",goal:'hold',tough:2,limit:10,brief:"The field hospital cannot be moved for nine turns. Nobody has asked the enemy to wait.",obj:"Keep the flag for 10 turns",mood:6,won:"They have stopped coming.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MMMMMf..MMMM.M.M.","MMM.ff......t.t..",".ff...f....tt.t..","ffr..rr....t..tfr","ffrrrr.r.rrrrrr.r","rr.t...rrhh...rrf","...tOt...hh....f.","...tthhh.h.....ff",".........h.......",".................",".M........ff..M..","MfM.MM.M..MM.MMMM"],
us:[["tank",5,6],["rifles",4,5],["recon",4,7],["at",3,5],["heavy",3,6],["rifles",3,7],["truck",6,6],["mg",5,5],["tank",5,4],["rifles",5,7]],
them:[["half",15,9],["big",14,1],["zook",13,9],["rifles",12,4],["bike",14,4],["mg",14,9],["officer",14,8],["at",15,6],["at",14,5],["tank",13,7],["rifles",15,2],["recon",11,3],["rifles",13,1],["jump",13,5],["guard",15,5]],
waves:{"1":[["flame",16,6],["heavy",16,6]],"2":[["td",16,6],["heavy",16,7]],"3":[["half",16,7],["rifles",16,7]],"4":[["half",16,5],["mg",16,5]],"5":[["tank",16,4],["zook",16,4]],"6":[["tank",16,4],["mg",16,4]],"7":[["half",16,5],["mg",16,5]],"8":[["half",16,7],["mg",16,5]]},mines:[],bar:1},
{name:"The Drowned Mile",goal:'escort',need:2,tough:2,limit:16,brief:"The causeway floods at dusk. Three trucks, one mile, and guns on both sides of the water.",obj:"Get 2 of 3 trucks to the flag",mood:4,won:"The trucks are through.",bonus:["Get all three trucks out",S=>S.out>=3],
map:[".hMhMMMMw.MMMMM.M","MM.....w......MM.","........F........","......tw..hhh....","...rr.ttw..f..f..","rrr.rrrrbrrf.frr.","....t...w..rrrr.O","....tt.w........r",".....t.whff......","f..f...F.f...f...",".fMfM..w......fMM","MMMMM..w..MM.MMMM"],
us:[["supply",0,5],["supply",1,5],["supply",1,6],["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",4,5],["mg",4,6],["tank",4,4],["rifles",3,7]],
them:[["sniper",9,3],["jump",11,2],["bunker",11,8,1],["officer",9,9],["tank",9,8],["mg",12,3],["recon",15,3],["bike",14,9],["td",14,5],["tank",13,1],["bunker",11,10,1],["tank",9,5],["jump",10,1],["mg",9,1],["rifles",14,2]],
waves:{"3":[["td",16,5],["zook",16,5]],"5":[["flame",16,7],["rifles",16,4]],"7":[["tank",16,5],["zook",16,7]],"9":[["td",16,5],["guard",16,6]]},mines:[[10,5],[11,6]],bar:1},
{name:"Foxglove Hill",goal:'capture',tough:2,limit:14,brief:"Two villages that have changed hands eleven times. Make this the twelfth and the last.",obj:"Hold both flags through an enemy turn",mood:0,won:"Every flag is yours.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MMMMMM..M..tMhh..","Mhffff...M.Ot.MM.",".h..fft..M.tt....","....fff..........","..rr.f...........","rr.rrrr...rr.rt..",".......rrrr.rrrt.","..fff.........rr.","...fff...M......r","...ffff..Mthh....",".ffMf...fftOtMM..","MMMMMMM.fM..MM.M."],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["mg",11,1,1],["bunker",10,1,1],["mg",11,10,1],["at",10,10,1],["mortar",15,8],["tank",14,7],["how",15,4,1],["rifles",14,4],["officer",13,9,1],["rifles",13,3],["jump",14,9,1],["big",10,8],["bike",15,9,1],["recon",13,8,1],["td",14,3]],
waves:{"3":[["td",16,7],["mg",16,7]],"5":[["tank",16,4],["heavy",16,6]],"7":[["td",16,4],["rifles",16,5]],"9":[["flame",16,6],["zook",16,4]]},mines:[[8,6],[9,6],[10,5],[7,6]],bar:1},
{name:"Red Evening",goal:'rout',tough:3,limit:15,brief:"They are pulling out in good order. Good order is how armies come back. Break it.",obj:"Destroy every enemy unit",mood:1,won:"Not one of them got away.",bonus:["Win without an air strike",S=>!S.used?.air],
map:["MMMMM...MwMMMMMMM","MMM.M...wff.hhh..","...ffh..wf......h","...fh...Frr...hrr",".......rbr.rrrrrr","rrrrrrrhwf.htt...",".........whhhtfff",".........w...f.f.",".........w....f..","........F....ff..","...M..M.w..M..f..","M.MM.M.MwM.M.fMMM"],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["jump",12,2],["heavy",13,6],["half",10,3],["heavy",13,8],["tank",15,3],["tank",12,3],["sniper",13,9],["flame",10,8],["tank",14,3],["how",15,10],["recon",9,5],["rocket",11,1],["at",15,6],["mg",10,7],["mortar",9,4]],
waves:{"2":[["tank",16,7],["rifles",16,4]],"4":[["half",16,5],["rifles",16,6]],"6":[["tank",16,4],["heavy",16,5]]},mines:[],bar:2},
{name:"Lantern Fields",goal:'hold',tough:3,limit:9,brief:"Two farms, no moon. The flares will last nine turns if you are careful with them.",obj:"Keep at least one flag for 9 turns",mood:5,won:"They have stopped coming.",bonus:["Still hold both flags at the end",S=>Object.values(S.flags).every(f=>!f)],
map:["MffMMff..w.M.MMMM","fff.tf..w.fM...M.","ff..tOtt.Fff....h",".f....tf.wf....hh","..f.....fw.......","f.f...tf.w......r","frrrrf.tfw.r..rrr","rf.frrrrrbrrrr...",".f..t.....w..hh..","ffftOt.ffF..hh...","MhMMtt...fw...MfM","MhMMf....w...MfMM"],
us:[["tank",6,2],["rifles",5,8],["recon",5,9],["at",5,10],["heavy",5,3],["rifles",5,1],["truck",4,8],["mg",4,10],["tank",4,3],["rifles",4,2]],
them:[["big",15,10],["jump",13,3],["how",15,7],["at",12,9],["rifles",12,8],["flame",15,2],["at",13,10],["mortar",14,9],["td",13,8],["officer",13,6],["guard",13,5],["recon",13,1],["tank",12,1],["flame",12,7],["sniper",14,8]],
waves:{"1":[["half",16,7],["rifles",16,4]],"2":[["td",16,6],["heavy",16,5]],"3":[["tank",16,4],["heavy",16,7]],"4":[["tank",16,6],["rifles",16,4]],"5":[["td",16,4],["heavy",16,6]],"6":[["tank",16,4],["zook",16,6]],"7":[["half",16,5],["guard",16,5]],"8":[["half",16,4],["zook",16,6]]},mines:[],bar:1},
{name:"The Ice Fort",goal:'kill',boss:"fort",bhp:32,tough:3,limit:15,brief:"A fortress built into the glacier. Shells bounce off the front. The back door is only steel.",obj:"Destroy the Citadel",mood:2,won:"It will not be rebuilt a third time.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MMMMfMMMMfM.M.MMM",".hMf....Mf.....MM",".h.hf...Mt....fff","hhhh....Mt.hhhtrr","f..h.......h..rr.","ff.ff......rrr...",".f.frrrrr.rr.rr..","rrrr....rrrrr.r..","ff.......rr....rr","ff......M......hh",".ff.....M......hh","MMMMMMMMM..MfM.MM"],
us:[["tank",2,7],["rifles",3,7],["recon",3,8],["at",3,6],["heavy",2,8],["rifles",2,6],["truck",1,7],["mg",4,7],["tank",4,8],["rifles",4,6]],
them:[["fort",12,9],["mg",15,9],["tank",13,4],["td",12,8],["bunker",13,10,1],["zook",13,9],["jump",15,6],["td",12,2,1],["officer",14,10],["tank",9,7],["tank",13,5,1],["at",9,10],["jump",14,2],["rocket",13,6,1],["rifles",15,8],["recon",12,7]],
waves:{"3":[["tank",16,4],["mg",16,6]],"5":[["td",16,4],["guard",16,4]],"7":[["tank",16,7],["mg",16,6]],"9":[["half",16,6],["rifles",16,5]]},mines:[[11,6],[10,7],[10,8]],bar:1},
{name:"Mirage",goal:'capture',tough:3,limit:14,brief:"Three wells on the map, two in real life, all of them guarded. Take what is really there.",obj:"Hold both flags through an enemy turn",mood:3,won:"Every flag is yours.",bonus:["Win without an air strike",S=>!S.used?.air],
map:["MMMMMM..M..MMMfMM","M.Mhh.M....Mhhf.M","....h.......hhtff","........h.f.rOt..","........h.frrtr..","rr.....rrrr...r..","..rrrrrr.rrrrr.r.","...fffh.....trrrr","...hh.fhhh..tO..r","....h.......t..h.",".M..M......h.f..M","M.MMMM...MMMMMMMM"],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["rifles",13,3,1],["zook",12,3,1],["mg",13,8,1],["sniper",14,8,1],["twin",14,1],["td",11,10,1],["tank",14,0],["recon",10,8],["bunker",10,4,1],["rocket",11,4,1],["guard",14,4],["half",15,5],["sniper",9,8],["tank",10,5,1],["big",13,2]],
waves:{"3":[["tank",16,4],["mg",16,5]],"5":[["td",16,4],["heavy",16,7]],"7":[["half",16,7],["heavy",16,5]],"9":[["tank",16,6],["heavy",16,6]]},mines:[[9,5],[8,5],[11,6]],bar:1},
{name:"High Summer",goal:'kill',boss:["colossus"],bhp:18,tough:3,limit:15,brief:"Two giants resting in a wheat field, crews asleep in the shade. It will not stay this quiet.",obj:"Destroy both T-35s",mood:6,won:"The last of them goes down.",bonus:["Win by turn 11",S=>S.turn<=11],
map:[".M.MMfM.M..MMM..M","MMM.ff......f.M..",".....f......f..f.","...f.ff....trrrrr","....f......tr.rr.","..ttff..rr.rrr.rr","h......rrrrrrf.h.","r...rrr.....f...h","hrrrrfff...ff...h","...........ff...h","M.M....ff..MMf.MM","MMM.M.MfMM.MMMMMM"],
us:[["tank",2,7],["rifles",3,7],["recon",3,8],["at",3,6],["heavy",2,8],["rifles",2,6],["truck",1,7],["mg",4,7],["tank",4,8],["rifles",4,6]],
them:[["colossus",14,2],["colossus",13,9],["jump",13,6],["bunker",15,8,1],["twin",10,4],["mg",10,3],["bike",13,5,1],["half",9,3],["zook",14,5],["sniper",14,7,1],["at",12,1,1],["tank",11,4],["mortar",15,4],["bike",15,2],["bunker",14,10,1],["rifles",9,9,1],["half",15,6,1]],
waves:{"3":[["half",16,7],["rifles",16,7]],"5":[["td",16,4],["rifles",16,5]],"7":[["flame",16,5],["zook",16,7]],"9":[["flame",16,4],["rifles",16,6]]},mines:[[10,6],[11,5],[9,6]],bar:2},
{name:"Floodgate",goal:'hold',tough:3,limit:9,brief:"Hold the dam. If it goes, so do forty miles of road and everyone still on them.",obj:"Keep the flag for 9 turns",mood:4,won:"They have stopped coming.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MMMMM....MMMMMM.M","Mff.MM........MhM","..ff............h",".f.f......rrrrrr.",".frrrrrrrrrfft..r","rr.tt....rrrrrr..","..ftOt....t....rr","ff..t.....t......","f.......www......","f....f.wwwwf.....","MfM.Mf...wwff..M.","M.ffM.....fM.M..."],
us:[["tank",5,6],["rifles",4,5],["recon",4,7],["at",3,5],["heavy",3,6],["rifles",3,7],["truck",6,6],["mg",5,5],["tank",5,4],["rifles",5,7]],
them:[["sniper",12,9],["rifles",13,2],["rifles",12,3],["sniper",12,1],["jump",15,3],["rocket",13,9],["twin",15,1],["jump",13,7],["officer",15,5],["flame",13,4],["how",15,4],["bike",13,5],["td",11,1],["recon",14,4],["bike",12,10]],
waves:{"1":[["flame",16,5],["mg",16,6]],"2":[["tank",16,5],["zook",16,6]],"3":[["tank",16,5],["heavy",16,4]],"4":[["tank",16,6],["mg",16,7]],"5":[["half",16,4],["heavy",16,5]],"6":[["flame",16,7],["zook",16,6]],"7":[["flame",16,4],["guard",16,7]],"8":[["half",16,4],["mg",16,4]]},mines:[],bar:1},
{name:"The Inland Road",goal:'capture',tough:3,limit:14,brief:"The coast is yours. From here the road runs straight to their capital, and they have noticed.",obj:"Hold both flags through an enemy turn",mood:0,won:"Every flag is yours.",bonus:["Win without an air strike",S=>!S.used?.air],
map:["MMM.hhM..M.Mff.MM","M.Mhh......ft....","............Of...","....tt.....ttf...","ff..........f....","f.r.r.......f....","rrrrrrrrrrrrffrr.","...........rrrhr.","...ff......tO...r","..f.....ff.t.....","...Mf.hff.fhhM.MM","MM.MM.Mff.fM.MM.M"],
us:[["tank",2,6],["rifles",3,6],["recon",2,7],["at",2,5],["heavy",1,6],["rifles",1,7],["truck",1,5],["mg",4,6],["tank",3,7],["rifles",3,5]],
them:[["rifles",12,2,1],["at",13,2,1],["rifles",12,8,1],["zook",11,8,1],["flame",12,6,1],["zook",13,1,1],["tank",10,3],["officer",10,10],["td",11,9],["tank",11,3,1],["rifles",11,5],["half",12,9,1],["tank",14,5],["twin",13,9],["rocket",10,9]],
waves:{"3":[["half",16,7],["zook",16,4],["twin",16,5]],"5":[["half",16,5],["heavy",16,5]],"7":[["flame",16,4],["zook",16,5]],"9":[["flame",16,5],["rifles",16,4],["twin",16,5]]},mines:[[11,6],[7,6]],bar:1},
{name:"Salt and Iron",goal:'rout',tough:3,limit:15,brief:"A supply park the size of a town, guarded like one. Leave nothing they can drive away.",obj:"Destroy every enemy unit",mood:3,won:"Not one of them got away.",bonus:["Win by turn 11",S=>S.turn<=11],
map:["MMMMMMf.M..MMMMMM","MMM.f.f.....f.fhM","...............hh","...r..rrrr.....rr","...rrrrh..rrrrrr.","rrr.h.h........hh",".....hht........h","......htt........",".......ht..t.....","...........tt....","..M....ff.h....M.","MMMMMMMMfMMMMMMMM"],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["tank",11,1],["twin",15,2],["bike",14,9],["at",9,7],["at",15,7],["zook",9,6],["officer",12,10],["mg",9,1],["tank",14,1],["big",12,5],["mg",14,2],["mortar",12,6],["tank",15,1],["recon",10,6],["guard",13,6]],
waves:{"2":[["half",16,4],["heavy",16,6]],"4":[["tank",16,4],["rifles",16,7]],"6":[["half",16,5],["heavy",16,6],["twin",16,6]]},mines:[],bar:1},
{name:"The Long Wall",goal:'kill',boss:"fort",bhp:32,tough:3,limit:15,brief:"Forty miles of concrete with one gatehouse. Nobody goes around. You are going through.",obj:"Destroy the Citadel",mood:3,won:"It will not be rebuilt a third time.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["M.M.M.M..MMMMM.MM","...M..Mh..M.M.hM.","......hhh.M...hf.","...h......M..hhh.","...hh..........h.","rrr.h.tt.......r.","...rr..tt....rrrr","....rrrr.rrrrrr..","....frh.rrMrr.trr","....ffh.fh...t...",".MM.f.h.f.M....M.","MMMMhM.MM.M.MM.MM"],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["fort",15,6],["mg",15,8],["td",13,4],["how",13,7],["bike",14,7],["bike",9,3,1],["at",12,10,1],["half",13,2],["jump",11,2],["twin",11,1,1],["jump",13,1],["half",9,7],["rocket",9,1,1],["recon",12,2],["big",9,8],["at",11,7]],
waves:{"3":[["half",16,7],["rifles",16,6],["twin",16,6]],"5":[["half",16,5],["mg",16,6]],"7":[["flame",16,7],["mg",16,5]],"9":[["tank",16,5],["heavy",16,4],["twin",16,6]]},mines:[[7,7],[12,8]],bar:2},
{name:"Vesper",goal:'escort',need:2,tough:3,limit:16,brief:"Three trucks of bridge parts have to reach the river tonight. Without them the tanks stop here.",obj:"Get 2 of 3 trucks to the flag",mood:1,won:"The trucks are through.",bonus:["Get all three trucks out",S=>S.out>=3],
map:["M.MMMMM..M.MM.MMM","MM..hh...fM.h.fhM","f.....h..f...h.h.","f............h...","..hh..t.....hh...","..h...t.....ffrr.",".rrrr..ff..r.fr.O","r...rrrrrrrrrr..r",".................","..........h......","MfM.M......hh....","MMMM.MMM.M...MM.M"],
us:[["supply",0,7],["supply",1,7],["supply",1,8],["tank",2,7],["rifles",3,7],["recon",3,8],["at",3,6],["heavy",2,8],["rifles",2,6],["truck",4,7],["mg",4,8],["tank",4,6],["rifles",3,9]],
them:[["sniper",13,1],["td",10,9],["rocket",14,3],["heavy",11,8],["td",9,10],["tank",9,6],["heavy",14,6],["twin",12,6],["tank",15,9],["how",13,8],["recon",14,2],["big",12,2],["officer",13,2],["bike",9,2],["jump",15,10]],
waves:{"3":[["td",16,5],["heavy",16,5],["twin",16,5]],"5":[["tank",16,7],["heavy",16,5]],"7":[["half",16,7],["guard",16,4]],"9":[["td",16,7],["heavy",16,7],["twin",16,4]]},mines:[[11,6],[11,7]],bar:1},
{name:"Midnight Mile",goal:'capture',tough:3,limit:14,brief:"Three checkpoints, all awake. The password changed an hour ago and you do not have it.",obj:"Hold all three flags through an enemy turn",mood:5,won:"Every flag is yours.",bonus:["Win by turn 10",S=>S.turn<=10],
map:["MM.MMMMM.M...ftMM","..Mf....fM..tOt.M","....f.f.fMfffttf.","...ff.ff.M....ff.","..rrf..f......t..","rr.rr..t.....tOhh","ff...rrthrr....tf","......rrr.rr.rrrr",".........hhfrr...","......h..hftO....",".....Mfh.M..ff.M.",".MM.MfMh.M.M.fMMM"],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["rifles",13,1,1],["at",12,1,1],["mg",14,5,1],["mortar",13,5,1],["guard",12,9,1],["mortar",13,9,1],["rifles",9,9],["rocket",11,10],["flame",14,10],["mg",9,5],["zook",15,1],["flame",14,3],["rifles",14,9,1],["mortar",10,8],["half",12,5]],
waves:{"3":[["flame",16,6],["heavy",16,5],["twin",16,5]],"5":[["half",16,5],["rifles",16,7]],"7":[["td",16,4],["heavy",16,5]],"9":[["tank",16,5],["zook",16,4],["twin",16,6]]},mines:[[9,6],[10,7],[11,7],[10,6]],bar:1},
{name:"Scorched Orchard",goal:'hold',tough:3,limit:9,brief:"You took it at noon. By evening they will want it back, and there is nothing left to hide behind.",obj:"Keep the flag for 9 turns",mood:7,won:"They have stopped coming.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MMMM.M.MM..hMMMMM","..MM.......hfh.M.","........t.hhhff..","......rtr.h.hrrr.","......rrrr..rrf.r","rrrrrr...rrr.....","....rO......ff...","f.........w.f....","ff.ff...h.ww.....","f.f.ffhhhwww.....","..M....h.hww.....","M.MM........MMM.M"],
us:[["tank",6,6],["rifles",5,5],["recon",5,7],["at",4,5],["heavy",4,6],["rifles",4,7],["truck",6,5],["mg",6,4],["tank",6,7],["rifles",6,8]],
them:[["mg",12,4],["at",13,3],["jump",13,1],["rifles",15,5],["rocket",12,5],["officer",12,3],["heavy",14,10],["twin",12,10],["how",12,1],["heavy",15,2],["mortar",13,2],["sniper",14,1],["bike",14,8],["tank",12,8],["tank",14,5]],
waves:{"1":[["tank",16,6],["zook",16,7]],"2":[["flame",16,5],["rifles",16,7]],"3":[["tank",16,7],["mg",16,7],["twin",16,7]],"4":[["half",16,4],["heavy",16,5]],"5":[["half",16,6],["guard",16,4]],"6":[["tank",16,7],["heavy",16,4],["twin",16,7]],"7":[["flame",16,4],["zook",16,5]],"8":[["tank",16,7],["heavy",16,4]]},mines:[],bar:1},
{name:"Polar Station",goal:'rout',tough:4,limit:15,brief:"Their listeners sit out here in the white, hearing everything you say. Give them nothing to report.",obj:"Destroy every enemy unit",mood:2,won:"Not one of them got away.",bonus:["Win without an air strike",S=>!S.used?.air],
map:["MM..MMMMM.MMM.MMM",".........hf.Mf.MM",".....hhf.hww.f.hh","......ff.wwwhff.h",".rrrrr..fwwwrhrfr","rr...rrrrrrrrrrr.","ff.........rrrrf.","f.....hh......rrr","......h.......f..","...hhh.......ff..","...........hhhM..","MMM..M.M....hM.MM"],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["sniper",15,10],["tank",14,3],["bike",10,8],["bike",14,6],["rifles",9,2],["rifles",15,9],["tank",14,1],["jump",10,9],["heavy",9,1],["jump",15,7],["sniper",14,9],["mortar",10,5],["big",13,8],["tank",15,6],["half",13,5]],
waves:{"2":[["td",16,4],["guard",16,5]],"4":[["flame",16,5],["rifles",16,7]],"6":[["flame",16,6],["mg",16,6],["twin",16,4]]},mines:[],bar:2},
{name:"Avalanche",goal:'kill',boss:["siege"],bhp:18,tough:4,limit:15,brief:"Two railway guns on one mountain. Whoever thought of it has never seen what loud noises do up here.",obj:"Destroy both Long Guns",mood:2,won:"The last of them goes down.",bonus:["Win by turn 11",S=>S.turn<=11],
map:["MMMMM.MMMMfMMMMMM","..M......fff..M..","...........f....h","ff............hh.","fff............h.","fff..t......rrrhh","rr...tt...r.rt.rr",".rr.t..wfrrrt...r","ffrrrrbbrr.......","ff....wwf......hh",".f..M.h..f......h","MMMMMMMMMMMMMMMMM"],
us:[["tank",2,6],["rifles",3,6],["recon",2,7],["at",2,5],["heavy",1,6],["rifles",1,7],["truck",1,5],["mg",4,6],["tank",3,7],["rifles",3,5]],
them:[["siege",14,5],["siege",15,2],["sniper",15,8],["how",15,3],["guard",15,9,1],["mg",10,7],["jump",10,5],["tank",11,10],["officer",10,9,1],["tank",9,1],["rifles",13,9,1],["rifles",12,4],["sniper",12,3,1],["big",9,8],["bunker",9,9,1],["half",9,4,1],["td",9,3]],
waves:{"3":[["td",16,7],["mg",16,5],["twin",16,6]],"5":[["half",16,6],["guard",16,7]],"7":[["tank",16,5],["rifles",16,7]],"9":[["tank",16,7],["guard",16,5],["twin",16,4]]},mines:[[11,7],[12,5]],bar:1},
{name:"Reedwater",goal:'capture',tough:4,limit:14,brief:"Miles of reeds, three dry islands, a flag on each. The mud will take whatever you leave standing.",obj:"Hold all three flags through an enemy turn",mood:4,won:"Every flag is yours.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MMM.MMhhhw.M..MMM","..M.....hwM....M.","..........wtO....","...tt.....F......","...tff.rrrwfff..r","...ffrr..brrr.rr.","...rrr..fwftOrrr.","rrr.h..ffw.tt....","..rf.h..fF.......","...f.h..fw.tt....",".M.f.....w.tO...M","MM.M.MM.w.Mt..MMM"],
us:[["tank",2,7],["rifles",3,7],["recon",3,8],["at",3,6],["heavy",2,8],["rifles",2,6],["truck",1,7],["mg",4,7],["tank",4,8],["rifles",4,6]],
them:[["rifles",12,2,1],["zook",11,2,1],["rifles",12,6,1],["sniper",13,6,1],["rifles",12,10,1],["mortar",13,10,1],["bike",9,2],["rifles",9,4],["twin",14,8],["at",12,9],["at",9,5,1],["how",10,5,1],["rifles",14,2],["bunker",13,3,1],["flame",12,3]],
waves:{"3":[["tank",16,5],["zook",16,4],["twin",16,5]],"5":[["tank",16,5],["heavy",16,4]],"7":[["tank",16,5],["heavy",16,4]],"9":[["tank",16,7],["zook",16,5],["twin",16,5]]},mines:[[11,5],[7,4]],bar:1},
{name:"The Quiet Front",goal:'hold',tough:4,limit:10,brief:"Nothing has happened here for months. That is exactly why they picked it.",obj:"Keep at least one flag for 10 turns",mood:6,won:"They have stopped coming.",bonus:["Still hold both flags at the end",S=>Object.values(S.flags).every(f=>!f)],
map:["..MMM.MM...M...MM",".Mfff.....M....fM","f..hh.t...M......","ff..tOthh.M......",".....t.h..f......",".rrr.f..ft.......",".r..rrrrrtt.r..r.","r....hh.rrrrrrrrr","....tth...rrrrrrr","....Ottt..tt.f...","M...tthtt.M..ff..","M...MMhhMMM.Mf.MM"],
us:[["tank",6,4],["rifles",6,3],["recon",6,2],["at",5,8],["heavy",5,9],["rifles",5,10],["truck",5,4],["mg",5,2],["tank",4,8],["rifles",4,10]],
them:[["big",15,9],["recon",12,8],["how",13,5],["mortar",11,7],["flame",13,4],["mortar",13,8],["recon",12,1],["td",12,3],["twin",15,3],["rocket",15,2],["officer",15,4],["guard",14,4],["half",12,0],["td",13,3],["rifles",14,1]],
waves:{"1":[["tank",16,5],["mg",16,7]],"2":[["td",16,7],["heavy",16,4]],"3":[["tank",16,4],["zook",16,6],["twin",16,5]],"4":[["tank",16,6],["rifles",16,4]],"5":[["tank",16,6],["zook",16,5]],"6":[["td",16,7],["zook",16,6],["twin",16,5]],"7":[["tank",16,7],["zook",16,7]],"8":[["tank",16,5],["zook",16,7]]},mines:[],bar:2},
{name:"Oakfall",goal:'rout',tough:4,limit:15,brief:"Their best tank crews, dug into the prettiest valley in the country. No reinforcements for either side worth the name.",obj:"Destroy every enemy unit",mood:0,won:"Not one of them got away.",bonus:["Win by turn 11",S=>S.turn<=11],
map:["MM..Mfff.M.MMM.MM","hh..M.ffff..M..M.","..h...ffff..h....",".h.hh.f.f...hh...","....ff.ffff......","r.fff....f.......","frttf....rrr..rr.","frr.f.rrrttrrrfr.",".f.rrrr...t....fr","f.............ff.","..M...........MM.","MMMMMM.....MMfMMM"],
us:[["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",1,5],["mg",4,5],["tank",4,6],["rifles",4,4]],
them:[["tank",11,1],["how",14,3],["guard",9,3],["td",9,10],["half",12,7],["tank",13,3],["twin",13,6],["at",10,10],["at",13,9],["flame",13,8],["recon",11,7],["mortar",10,2],["mg",9,1],["sniper",12,6],["mg",15,5]],
waves:{"2":[["half",16,5],["heavy",16,5]],"4":[["td",16,5],["rifles",16,7]],"6":[["tank",16,7],["rifles",16,7],["twin",16,4]]},mines:[],bar:2},
{name:"The Dark Mile",goal:'escort',need:2,tough:4,limit:16,brief:"Same drivers as always. They asked for you by name.",obj:"Get 2 of 3 trucks to the flag",mood:5,won:"The trucks are through.",bonus:["Get all three trucks out",S=>S.out>=3],
map:["MfM.M.M..MMMMMMMM",".Mf......hf..hh..",".....tt.hM.ff.h..",".....t...M.ff....","...f.......fftt..","rrf.........f....","..rrh...hffr.....","..rrrr.hffrrrrr.O","..fhf.rrrrr....rr",".fftf..ff........",".MfMf....Mf..ff..",".MMM.M....MMMffMM"],
us:[["supply",0,5],["supply",1,5],["supply",1,6],["tank",2,5],["rifles",3,5],["recon",3,6],["at",3,4],["heavy",2,6],["rifles",2,4],["truck",4,5],["mg",4,6],["tank",4,4],["rifles",3,7]],
them:[["tank",13,7],["sniper",13,5],["officer",12,3],["recon",12,1],["heavy",11,6],["at",12,8],["tank",14,9],["how",15,6],["at",14,2],["rifles",12,7],["mortar",15,2],["sniper",10,2],["guard",11,7],["flame",12,4],["td",15,1]],
waves:{"3":[["flame",16,4],["mg",16,6],["twin",16,6]],"5":[["flame",16,7],["rifles",16,7]],"7":[["tank",16,7],["mg",16,6]],"9":[["tank",16,5],["rifles",16,4],["twin",16,5]]},mines:[[7,8],[9,8],[10,8],[10,7]],bar:2},
{name:"The Far Bank",goal:'kill',boss:["colossus","siege"],bhp:18,tough:4,limit:15,brief:"A T-35 on the far bank and a Long Gun behind it. One keeps you busy while the other takes aim.",obj:"Destroy the T-35 and the Long Gun",mood:1,won:"The last of them goes down.",bonus:["Win without an air strike",S=>!S.used?.air],
map:["MMMMMM.M.M..MM.MM","MMMM.....hh.Mt...",".........fhh..t..","......hhhf.......","rr.r...hh.f....rr",".rrrrrrrff..f.r..",".......frrrrrrrf.","....f....w..ffff.",".....f....ww...f.","....fft.www..h.ff","..MMff.......MMhf","M..MMM...MMhM..MM"],
us:[["tank",2,4],["rifles",3,4],["recon",2,5],["at",2,3],["heavy",1,4],["rifles",1,5],["truck",1,3],["mg",4,4],["tank",3,5],["rifles",3,3]],
them:[["colossus",15,5],["siege",15,2],["jump",12,8],["rocket",15,1],["sniper",14,2],["td",11,4],["bunker",15,10,1],["rifles",11,1,1],["mortar",14,1],["zook",13,1],["half",16,2],["zook",10,10,1],["at",13,2,1],["rifles",13,4],["tank",12,9],["jump",10,7,1],["sniper",9,5]],
waves:{"3":[["half",16,5],["guard",16,5],["twin",16,6]],"5":[["tank",16,6],["heavy",16,5]],"7":[["tank",16,4],["heavy",16,7]],"9":[["flame",16,5],["rifles",16,6],["twin",16,7]]},mines:[[7,5],[12,6],[11,6]],bar:2},
{name:"The White Gate",goal:'capture',tough:4,limit:14,brief:"The last mountain before the plain. Three flags, thin air, and no way back down.",obj:"Hold all three flags through an enemy turn",mood:2,won:"Every flag is yours.",bonus:["Win by turn 10",S=>S.turn<=10],
map:["MMMMfMM.MMh.MttMM","M..Mf.f..h..tOthM","....tfffhhffffhhh","...hfffhrrf..f.h.",".hhrrrrrrrrrrrrrr",".rr..h......t.ffr","rrh..h.ff...Ot.f.","hh..h.ff.w.t...ff",".h.......ww.....f","........w....t...","MM.M........MOtMM","MMMMMMMM.MM.t.MMM"],
us:[["tank",2,6],["rifles",3,6],["recon",2,7],["at",2,5],["heavy",1,6],["rifles",1,7],["truck",1,5],["mg",4,6],["tank",3,7],["rifles",3,5]],
them:[["mg",13,1,1],["bunker",12,1,1],["guard",12,6,1],["sniper",13,6,1],["mg",13,10,1],["zook",14,10,1],["zook",15,5],["rocket",12,8,1],["tank",10,7],["officer",11,3],["bike",10,2],["sniper",12,9],["mortar",15,4],["mortar",14,7],["sniper",11,9,1]],
waves:{"3":[["tank",16,6],["zook",16,5],["twin",16,7]],"5":[["td",16,4],["rifles",16,4]],"7":[["flame",16,6],["heavy",16,6]],"9":[["tank",16,7],["heavy",16,6],["twin",16,4]]},mines:[[9,4],[8,3]],bar:2},
{name:"Ashes of Carrow",goal:'hold',tough:4,limit:8,brief:"The village you saved in midsummer. It needs saving once more.",obj:"Keep the flag for 8 turns",mood:7,won:"They have stopped coming.",bonus:["Lose no more than 3 units",S=>S.lost<=3],
map:["MMMMMMM.MMwMM..MM","..M.t.M..wh.Mf.MM",".....thh..whhffff","....th.h.F.hhfff.","rr.rrrrrrrw.....r",".rr.tt.r.rbr.rrr.",".h..tOt...whrrff.","h..fttt...w...f..","....ff....fF.....","..........w......","..........w...MMM",".M.MM.MM.MwMMM..M"],
us:[["tank",6,6],["rifles",5,5],["recon",5,7],["at",4,5],["heavy",4,6],["rifles",4,7],["truck",6,4],["mg",6,5],["tank",6,7],["rifles",6,8]],
them:[["big",12,6],["heavy",15,2],["how",12,9],["mortar",15,3],["officer",14,1],["mg",12,4],["zook",14,4],["recon",13,7],["flame",14,8],["half",15,4],["at",12,8],["guard",13,10],["jump",15,8],["bike",16,2],["rifles",14,3]],
waves:{"1":[["flame",16,5],["guard",16,6]],"2":[["td",16,4],["rifles",16,4]],"3":[["tank",16,5],["heavy",16,7],["twin",16,5]],"4":[["flame",16,7],["rifles",16,7]],"5":[["tank",16,5],["rifles",16,7]],"6":[["half",16,6],["zook",16,5],["twin",16,7]],"7":[["tank",16,4],["mg",16,7]],"8":[["tank",16,4],["zook",16,7]]},mines:[],bar:2},
{name:"The Inner Ring",goal:'kill',boss:["fort"],bhp:18,tough:4,limit:15,brief:"Two citadels, built to cover each other. Take one and the other has a clear shot at you.",obj:"Destroy both Citadels",mood:7,won:"The last of them goes down.",bonus:["Win without an air strike",S=>!S.used?.air],
map:["MMM.M.M..Mw.MMMMM","ff..h....w....M.M","...hh....w.......","..h......F.......","rrrr...rrbr...ff.","...rr.rrrbrrrff..",".f...rr...wrrrrr.","ff.fffffhhw..rrrr","ff..ff.....w....r","..ffff....F....hh","M..f......w...MhM","M.MM....MMwMM.MMM"],
us:[["tank",2,4],["rifles",3,4],["recon",2,5],["at",2,3],["heavy",1,4],["rifles",1,5],["truck",1,3],["mg",4,4],["tank",3,5],["rifles",3,3]],
them:[["fort",12,4],["fort",12,9],["flame",9,4,1],["heavy",13,9,1],["big",10,1,1],["bunker",14,8,1],["jump",11,6],["flame",9,5],["bike",8,1],["mortar",12,8],["bike",12,1,1],["td",11,3],["mg",14,7],["tank",11,2,1],["rifles",15,4,1],["rocket",10,2,1],["guard",8,3,1]],
waves:{"3":[["tank",16,5],["zook",16,4],["twin",16,7]],"5":[["tank",16,5],["mg",16,7]],"7":[["tank",16,4],["rifles",16,4]],"9":[["tank",16,4],["mg",16,5],["twin",16,7]]},mines:[[10,4],[12,5],[11,5]],bar:2},
{name:"The Capital",goal:'kill',boss:["colossus","siege","fort"],bhp:18,tough:4,limit:15,brief:"Everything they ever built is parked in one square. Two giants, one gun, one fortress. After this there is no next battle.",obj:"Destroy all four giants",mood:7,won:"The last gun goes quiet, and nobody can remember the first. It is over.",bonus:["Win by turn 11",S=>S.turn<=11],
map:["M.MM.Mhh...M.ffMM","f..h.h.....ff....",".ffhh............","rrrr.r..hh..tt...","r...rrrr.h.rrrrrr",".......rr.r.....r",".........rr......",".................","...hf......tt....","...ff......t.....",".M.M........hMM..","MMMM.......hhfM.M"],
us:[["tank",2,3],["rifles",3,3],["recon",3,4],["at",3,2],["heavy",2,4],["rifles",2,2],["truck",1,3],["mg",4,3],["tank",4,4],["rifles",4,2]],
them:[["colossus",15,9],["colossus",12,5],["siege",14,2],["fort",12,9],["big",14,6],["mg",11,6],["tank",9,3],["at",15,1],["guard",13,7],["at",13,5],["tank",10,10,1],["jump",12,3],["flame",14,4],["recon",13,8,1],["jump",13,3],["flame",13,4],["rocket",15,10],["how",14,5,1],["bunker",10,6,1]],
waves:{"3":[["half",16,4],["zook",16,4],["twin",16,5]],"5":[["flame",16,5],["mg",16,5]],"7":[["td",16,5],["mg",16,7]],"9":[["tank",16,4],["heavy",16,6],["twin",16,5]]},mines:[[10,5],[7,4]],bar:2}
];
// Permanent upgrades. S.up holds the ids that were owned when the battle began.
const OLD={shop:{small:2,tank:3,flame:4,td:5,heavy:7,twin:9,titan:14,rifles:1,recon:1,at:2,eng:2,sniper:2,truck:2,how:3,rocket:5,bike:1,mg:2,zook:2,medic:2,ranger:3,mortar:3,officer:3,half:3,commando:4,big:5,scout:4,lift:5,gunship:9,strike:5,minig:7,chief:7,crane:8,rocketh:12,lance:12,stealth:15,skyfort:25,raider:4,amph:4,quad:5,recov:4,assault:6,rtank:8,mtank:8,jumbo:10,hunter:10,storm:12,mammoth:20,behemoth:30,shock:3,flamer:3,gren:3,atr:2,guard:4,jump:5,sab:5,missile:5,hmort:5,ghost:5,surgeon:4,general:6},tk:[3,4,4,6,8,10,14],up:{radio:2,charge:2,sap:2,net:2,hull:3,medic:3,spot:3,boots:3,ace:3,ap:4},lv:(t,l)=>Math.max(1,Math.ceil(OLD.shop[t]*.3))+l};
const UP={radio:['Better radios',3,'Start every battle with 2 more command points'],charge:['Hollow charges',3,'Rifles and engineers do 1 more damage to armour'],sap:['Machine shop',3,'Repair trucks restore 6 instead of 4'],net:['Camouflage nets',3,'Incoming shells do 2 less damage to your units'],hull:['Welded plate',5,'Your vehicles have 2 more strength'],medic:['Field medics',5,'Units on foot recover 1 strength each turn'],spot:['Forward spotters',5,'Howitzers and rocket trucks reach 1 hex further'],boots:['Light order',5,'Units on foot move 1 hex further'],ace:['Hard school',5,'Units become veterans after 1 kill, not 2'],ap:['Tungsten shells',6,'Tanks and tank destroyers do 1 more damage to vehicles']};
// ===== YOUR ARMY: owned units are bought with supply, and at most MAXA of them go to battle =====
const MAXA=10,START=['rifles','rifles','recon','small','truck'];
// ===== Rarity and crates. Units come out of crates, bought with supply that is only ever earned by playing. =====
const RARS=['common','uncommon','rare','epic','legendary','mythic','limited'];// limited: one of each per player, from Mythic crates only
const RAR={common:'signal lmort flak mount jeep carrier pz2 r35 rifles recon small bike at eng sniper truck mg zook medic',uncommon:'sherman pz4 stug puma matilda hmg ambul priest tank how mortar officer half flamer flame scout raider amph recov guard',rare:'churchill td rocket big lift strike quad jump missile hmort assault general heavy minig chief',epic:'pershing panther crane rtank mtank twin gunship jumbo hunter hmgs tkill pion',legendary:'cmdr is3 is2 rocketh lance storm titan stealth steel lancer thund',mythic:'rail karl mammoth skyfort behemoth',limited:'fencer reaper reaper2'};for(const r in RAR)RAR[r]=RAR[r].split(' ');
const rarOf=t=>RARS.find(r=>RAR[r].includes(t))||'common';
// what a crate unit sells for. Always well under what the crates cost, on average
const SCRAP={common:1,uncommon:3,rare:5,epic:9,legendary:14,mythic:20,limited:30};
// p: chances in percent, in RARS order. sure: out of this many crates in a row, the last one has that rarity if none before it did, or better. sure2: a second promise with its own count
const CRATE={common:{n:'Common crate',cost:3,p:[62,29,8,1,0,0]},rare:{n:'Rare crate',cost:8,p:[0,38,46.5,12,3,.5],sure:['epic',6],sure2:['legendary',50]},mythic:{n:'Mythic crate',cost:18,p:[0,0,18,59.99,18,4,.01],sure:['mythic',50]},attach:{n:'Attachment crate',cost:5,p:[44,28,16,8,3,1]}};
// ===== Attachments. Three groups (0 vehicles, 1 squads, 2 helicopters) with three places each (0 gun, 1 protection, 2 movement): nine kinds, one of each in every rarity, 54 in all.
// A unit's fit is [gun, protection, movement], each 0 (none) to 6 (Mythic). Kind = group*3 + place, and an attachment's number is kind*6 + rarity =====
const FKIND=['Barrel','Armour','Wheels','Sights','Vest','Boots','Gun pods','Plating','Rotor'],FGRP=['Tanks and other vehicles','Squads','Helicopters'],FNAME=[['Longer barrel','Rifled barrel','High-velocity barrel','Tapered barrel','Siege barrel','Thunder barrel'],['Sandbags','Bolted plates','Side skirts','Welded armour','Layered armour','Fortress armour'],['Greased wheels','Rubber wheels','Sprung wheels','Wide wheels','Racing wheels','Storm wheels'],
 ['Long sights','Field scope','Clear scope','Marksman scope','Hunter scope','Master scope'],['Canvas vest','Padded vest','Leather vest','Flak vest','Steel vest','Fortress vest'],['Laced boots','Field boots','Marching boots','Light boots','Runner boots','Storm boots'],
 ['Light gun pods','Twin gun pods','Long gun pods','Heavy gun pods','Rapid gun pods','Thunder gun pods'],['Thin plating','Riveted plating','Belly plating','Cockpit plating','Layered plating','Fortress plating'],['Balanced rotor','Wide rotor','Swept rotor','Turbo rotor','Racing rotor','Storm rotor']],
 FR=[[0,1,1,1,2,2,3],[0,1,1,1,1,2,2],[0,1,1,1,2,2,3]],FD=[[0,0,1,2,2,3,4],[0,0,1,2,3,3,4],[0,0,1,2,2,3,4]],FH=[[0,3,5,8,11,15,20],[0,2,3,5,7,9,12],[0,3,4,6,8,11,15]],FM=[0,2,3,4,5,6,7],FV=[0,.6,1,1.5,2,2.7,3.5],FSELL=[0,1,1,2,4,8,15];
const fitG=t=>T[t].air?2:T[t].foot?1:0,fitR=(t,f)=>f?FR[fitG(t)][f[0]]:0,fitD=(t,f)=>f?FD[fitG(t)][f[0]]:0,fitH=(t,f)=>f?FH[fitG(t)][f[1]]:0,fitM=(t,f)=>f?FM[f[2]]:0,fitA=(t,k,n)=>(fitG(t)*3+k)*6+n-1;
const fitOk=(t,k)=>!!SHOP[t]&&!T[t].bare&&(k>0||!T[t].no&&!T[t].one),fitClean=(t,f)=>[0,1,2].map(k=>fitOk(t,k)?Math.max(0,Math.min(6,(Array.isArray(f)?f[k]:0)|0)):0);
// d: a kind, 0 to 8
const fitText=(d,n)=>{const g=d/3|0,k=d%3;return k===0?`shoots ${FR[g][n]} hex${FR[g][n]>1?'es':''} farther${FD[g][n]?`, ${FD[g][n]} more damage`:''}`:k===1?`${FH[g][n]} more HP`:`moves ${FM[n]/2} hex${FM[n]>2?'es':''} farther`};
function fitOn(S,u,f){f=fitClean(u.t,f);if(f.some(x=>x)){u.fit=f;u.hp=u.max=u.max+fitH(u.t,f);u.mv=mvOf(S,u)}return u}
// a: 0..1 picks the rarity, b: 0..1 picks the kind. Gives kind*6 + rarity
function rollAtt(a,b,bag=[0,1,2,3,4,5,6,7,8]){const p=CRATE.attach.p;let x=a*100,i=0;while(i<p.length-1&&x>=p[i])x-=p[i++];return bag[Math.min(bag.length-1,b*bag.length|0)]*6+i}
// opens one crate. own: {type: copies}, miss and miss2: crates of this kind since the sure and sure2 rarity, rnd: 0..1. No third copy of a unit while another of its rarity is still short of two
function rollCrate(k,own,miss,rnd,miss2=0){const C=CRATE[k];let x=rnd()*100,i=0;while(i<C.p.length-1&&x>=C.p[i])x-=C.p[i++];const s=C.sure,s2=C.sure2;if(s&&miss>=s[1]-1)i=Math.max(i,RARS.indexOf(s[0]));if(s2&&miss2>=s2[1]-1)i=Math.max(i,RARS.indexOf(s2[0]));if(RARS[i]==='limited'&&RAR.limited.some(t=>t!=='fencer'&&own[t]))i--;const r=RARS[i],l=r==='limited'?['reaper2']:RAR[r],f=l.filter(t=>(own[t]||0)<(r==='limited'?1:2)),q=f.length?f:l;return{t:q[Math.min(q.length-1,Math.floor(rnd()*q.length))],r,miss:s?(i>=RARS.indexOf(s[0])?0:miss+1):0,miss2:s2?(i>=RARS.indexOf(s2[0])?0:miss2+1):0}}
const SHOP={fencer:60,reaper:60,reaper2:60,hmgs:15,tkill:16,pion:15,steel:21,lancer:21,thund:23,pershing:17,is3:25,karl:42,cmdr:17,rail:46,signal:3,lmort:3,flak:3,mount:3,jeep:2,carrier:3,pz2:3,r35:3,sherman:6,pz4:7,stug:6,puma:7,matilda:6,hmg:5,ambul:5,priest:7,churchill:11,panther:17,is2:22,small:3,tank:5,flame:7,td:9,heavy:12,twin:15,titan:24,rifles:2,recon:2,at:3,eng:3,sniper:3,truck:3,how:5,rocket:9,bike:2,mg:3,zook:3,medic:3,mortar:5,officer:5,half:5,big:9,scout:7,lift:9,gunship:15,strike:9,minig:12,chief:12,crane:14,rocketh:20,lance:20,stealth:26,skyfort:42,raider:7,amph:7,quad:9,recov:7,assault:10,rtank:14,mtank:14,jumbo:17,hunter:17,storm:20,mammoth:34,behemoth:50,flamer:5,guard:7,jump:9,missile:9,hmort:9,general:10};
// Tank Works: each step improves every unit with tank:1. S.tk is the level.
const TK=[['Long barrels',5,'All your tanks do 1 more damage'],['Thick armour',6,'3 more strength and 1 more frontal armour'],['New engines',6,'All your tanks move 1 hex further'],['Master gunsights',9,'1 more range and 1 more damage. Tanks that only fire at the next hex get the damage only'],['Reactive armour',12,'4 more strength and 1 more frontal armour'],['Heavy shells',16,'All your tanks do 2 more damage'],['Supreme command',22,'4 more strength, 1 more damage and 1 more hex of movement']];
const MK=['I','II','III','IV','V','VI','VII','VIII'],tkD=l=>(l>0)+(l>3)+2*(l>5)+(l>6);
const tkOf=(S,u)=>(u.side?S.tk2:S.tk)||0,tk=(S,u,n)=>!!T[u.t].tank&&tkOf(S,u)>=n;
const isBoss=(M,t)=>!!M.boss&&[].concat(M.boss).includes(t);
const has=(S,k,side=0)=>{const l=side?S.up2:S.up;return!!l&&l.includes(k)};
const mvOf=(S,u)=>T[u.t].mv+(T[u.t].foot&&has(S,'boots',u.side)?2:0)+(tk(S,u,3)?2:0)+(tk(S,u,7)?2:0)+lvMv(u.lvl|0)+fitM(u.t,u.fit)+redM(u.rd);
// attributes that red stars bring
const tr=(u,k)=>!!u.rd&&u.rd.includes(k),runs=u=>!!T[u.t].run||tr(u,'r'),saved=u=>tr(u,'l')&&!u.ls;
const id=(c,r)=>r*C+c,col=h=>h%C,row=h=>(h/C)|0;
const pos=h=>[S3*(col(h)+.5*(row(h)&1)),1.5*row(h)];
const DE=[[1,0],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]],DO=[[1,0],[1,1],[0,1],[-1,0],[0,-1],[1,-1]];
const NB=[];
for(let h=0;h<N;h++){const o=row(h)&1?DO:DE;NB[h]=o.map(([a,b])=>{const c=col(h)+a,r=row(h)+b;return c<0||r<0||c>=C||r>=R?-1:id(c,r)})}
const cube=h=>{const r=row(h),q=col(h)-((r-(r&1))>>1);return[q,r]};
const dist=(a,b)=>{const[q,r]=cube(a),[u,v]=cube(b),x=q-u,y=r-v;return(Math.abs(x)+Math.abs(y)+Math.abs(x+y))/2};
const RING=[];for(let h=0;h<N;h++){RING[h]=[];for(let g=0;g<N;g++){const d=dist(h,g);(RING[h][d]||(RING[h][d]=[])).push(g)}}
const dirTo=(a,b)=>{const[x,z]=pos(a),[u,v]=pos(b);return((Math.round(Math.atan2(v-z,u-x)/(Math.PI/3)+1e-9)%6)+6)%6};
const ch=(S,h)=>MIS[S.m].map[row(h)][col(h)];
const elev=(S,h)=>{const c=ch(S,h);return c==='h'?1:c==='M'?3:0};
const at=(S,h)=>S.units.find(u=>u.h===h&&u.hp>0);
const live=(S,s)=>S.units.filter(u=>u.side===s&&u.hp>0);
const flags=m=>{const o=[];MIS[m].map.forEach((l,r)=>[...l].forEach((c,i)=>c==='O'&&o.push(id(i,r))));return o};
const lineCache={};
function line(a,b){const k=a*N+b;if(lineCache[k])return lineCache[k];const n=dist(a,b),[x,z]=pos(a),[u,v]=pos(b),o=[];
 for(let i=1;i<n;i++){const t=i/n,px=x+(u-x)*t+1e-3,pz=z+(v-z)*t+2e-3;let q=S3/3*px-pz/3,r=2/3*pz,s=-q-r,Q=Math.round(q),Z=Math.round(r),W=Math.round(s);const dq=Math.abs(Q-q),dr=Math.abs(Z-r),ds=Math.abs(W-s);if(dq>dr&&dq>ds)Q=-Z-W;else if(dr>ds)Z=-Q-W;o.push(id(Q+((Z-(Z&1))>>1),Z))}
 return lineCache[k]=o}
function los(S,a,b,sky){if(a>b)[a,b]=[b,a];const top=Math.max(elev(S,a),elev(S,b),sky?2:0);const near=dist(a,b)<=1;
 if(!near&&S.smoke.length&&(S.smoke.includes(a)||S.smoke.includes(b)))return false;
 for(const h of line(a,b)){const c=ch(S,h);if(elev(S,h)+(c==='f'||c==='t'||c==='O'?1:0)>top)return false;if(S.smoke.includes(h))return false}return true}
const maxR=(S,u)=>T[u.t].r[1]+(T[u.t].ind&&has(S,'spot',u.side)?1:0)+(T[u.t].r[1]>1&&tk(S,u,4)?1:0)+fitR(u.t,u.fit)+redR(u.rd);
// guns that must stand still to fire
const planted=u=>!!(T[u.t].ind&&!T[u.t].nimble||T[u.t].set);
// the extra bite of enemy units on the top difficulty. Giants keep their own numbers
const foeAtk=(S,a)=>a.side&&!S.duel&&elite(S.m,S.d)?Math.round(eAt(ELITE[S.d].atk,S.m)):MIS[S.m].def?(a.side?Math.max(0,Math.floor((S.wv-7)/4)):S.bAtk||0):!a.side?S.duel?0:S.bAtk||0:a.side&&!S.duel&&!isBoss(MIS[S.m],a.t)&&tier(S.m)>=16?ez('eatk',S.d):0;
// a plain reason why u cannot hit d from where it stands, or '' if it can
function whyNot(S,u,d){const t=T[u.t],n=dist(u.h,d.h),x=n===1?'1 hex':n+' hexes';if(t.no)return'This unit has no weapon.';if(u.acted)return'This unit has already acted this turn.';if(u.cd)return'Reloading this turn.';if(t.ind&&T[d.t].air)return'It can\'t hit helicopters.';if(planted(u)&&u.moved)return'It moved, so it can\'t fire this turn.';if(n<t.r[0])return`Too close: ${x} away. It needs at least ${t.r[0]}.`;if(canHit(S,u,u.h,d.h,!!T[d.t].air))return'';if(n>maxR(S,u))return`Out of range: ${x} away. It reaches ${maxR(S,u)}.`;return'Something blocks the view.'}
// who else a shell or rocket salvo catches: enemies next to the target, never your own side
function splashOn(S,u,d){const A=T[u.t];return A.ind||A.splash?(A.sweep?[...new Set([...NB[d.h],...NB[u.h]])].filter(g=>g!==d.h):NB[d.h]).map(g=>g>=0&&at(S,g)).filter(x=>x&&x.side!==u.side&&(A.burst||!T[x.t].air)&&!T[x.t].immortal).map(x=>{const n=A.reap?x.hp:x.t==='colossus'?1:Math.max(1,(A.splash||2)-(TER[ch(S,x.h)][3]>1?1:0)-(tr(x,'k')?1:0));return{u:x,n,kill:n>=x.hp&&!saved(x)}}):[]}
function canHit(S,u,from,h,up){const t=T[u.t],d=dist(from,h);if(t.no||d<t.r[0])return false;if(up===undefined){const x=at(S,h);up=!!x&&!!T[x.t].air}if(up&&t.ind)return false;const mx=maxR(S,u)+(!t.ind&&!t.air&&!up&&t.r[1]>1&&elev(S,from)>elev(S,h)?1:0);return d<=mx&&(t.ind||los(S,from,h,t.air||t.reap||up))}
// ===== THE FENCER'S PARRY: which weapons she can knock away, and where the shot goes. The directions look random but come from the battle itself, so both sides of a live battle see the same ones =====
const undying=(S,u)=>!!T[u.t].immortal&&!(S.mortal||[]).includes(u.side),/* fire: she spins her sword and blows it straight back */FLAMES=new Set(['flame','flamer','pion']),NOPAR=new Set(['fencer','reaper','reaper2']),canParry=(a,d)=>!!T[d.t].parry&&!T[a.t].no&&!NOPAR.has(a.t);
// follows the shot from her hex, up to 75 degrees either side of straight back, to the first unit in the way, a mountain or the edge of the map. Another Fencer can knock it on again
const SHOTS={};for(const[n,l]of[[8,'rifles mg hmg guard jump eng officer general signal mount medic bike half recon truck quad recov scout minig chief jeep carrier pz2 flak rocket rtank rocketh skyfort'],[4,'gunship'],[3,'stealth'],[2,'strike sniper fort']])for(const t of l.split(' '))SHOTS[t]=n;
// every bullet and rocket gets a path of its own, and carries its share of the damage
const shotOn=(S,a,x,from,k)=>{const D=T[x.t];let n=(T[a.t].one?1:atkOf(a.t,D.cls))-(D.air||T[a.t].pierce?0:TER[ch(S,x.h)][3]);if(D.cls!=='soft'&&!D.air){let q=Math.abs(dirTo(x.h,from)-x.face);q=Math.min(q,6-q);n+=q===3?3:q===2?1:-D.arm}return Math.max(1,Math.round(n*k))};
const bounce=(S,a,d,k=1)=>{if(FLAMES.has(a.t)){const[x,z]=pos(a.h);return[[{x,z,v:a.id,n:shotOn(S,a,a,d.h,k),by:d.id}]]}S.pk=(S.pk|0)+1;let q=7;for(const x of[S.pk,S.turn,a.id,d.id,a.h,d.h,a.hp,d.hp,MIS[S.m].seed|0])q=(Math.imul(q^x,16777619)>>>0)+x>>>0;q=q%2147483646+1;const rn=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<4;i++)rn();return Array.from({length:SHOTS[a.t]||1},()=>bounce1(S,a,d,k,rn))};
function bounce1(S,a,d,k,rn){const o=[];let[x,z]=pos(a.h),me=d;for(let hop=0;hop<4;hop++){const[x1,z1]=pos(me.h),an=Math.atan2(z1-z,x1-x)+(rn()*2-1)*1.3,cx=Math.cos(an),cz=Math.sin(an);let hit=null,ex=x1,ez=z1;for(let s=.3;s<=10.5;s+=.15){const px=x1+cx*s,pz=z1+cz*s;let b=-1,bd=.95;for(let h=0;h<N;h++){const[u,v]=pos(h),q=Math.hypot(u-px,v-pz);if(q<bd){bd=q;b=h}}if(b<0)break;ex=px;ez=pz;if(elev(S,b)>2)break;const t=b!==me.h&&at(S,b);if(t&&bd<.75){hit=t;break}}
  if(!hit){o.push({x:ex,z:ez,v:null});break}const[hx,hz]=pos(hit.h);if(canParry(a,hit)&&hop<3){o.push({x:hx,z:hz,v:hit.id});x=x1;z=z1;me=hit;continue}
  o.push({x:hx,z:hz,v:hit.id,n:shotOn(S,a,hit,me.h,k),by:me.id});break}return o}
function landed(S,par,ev){const m=new Map();for(const l of par){const q=l[l.length-1];if(!q.n)continue;const e=m.get(q.v)||{n:0,by:q.by};e.n+=q.n/par.length;m.set(q.v,e)}for(const[v,e]of m){const x=S.units.find(u=>u.id===v);if(x&&x.hp>0&&!S.over)hurt(S,x,Math.max(1,Math.round(e.n)),S.units.find(u=>u.id===e.by),ev)}}
// Exact damage with a readable breakdown. No randomness anywhere.
function dmg(S,a,d,from=a.h,o={}){const A=T[a.t],D=T[d.t];if(canParry(a,d)){const q=A.one?1:atkOf(a.t,D.cls);return{n:0,par:1,parts:[['Base',q],['Parried',-q]]}}if(A.one)return{n:1,parts:[['Pistol, always 1',1]]};const p=[['Base',atkOf(a.t,D.cls)-(a.side&&isBoss(MIS[S.m],a.t)?ez('bdmg',S.d):0)]];if(tk(S,a,1))p.push(['Tank Works',tkD(tkOf(S,a))]);if(foeAtk(S,a))p.push([!a.side?'Better shells':MIS[S.m].def?`Wave ${S.wv}`:S.d>0?'Merciless':'Hard',foeAtk(S,a)]);
 if(lvD(a.lvl|0))p.push(['Level',lvD(a.lvl)]);if(ascD(a.asc))p.push(['Blue stars',ascD(a.asc)]);if(a.rd)p.push(['Red stars',redD(a.rd)]);if(tr(a,'f')&&d.hp<d.max)p.push(['Finisher',2]);if(tr(d,'k'))p.push(['Thick skin',-1]);if(fitD(a.t,a.fit))p.push([FKIND[fitG(a.t)*3],fitD(a.t,a.fit)]);if(a.vet)p.push(['Veteran',1]);if(D.cls==='hard'&&(a.t==='rifles'||a.t==='eng')&&has(S,'charge',a.side))p.push(['Hollow charge',1]);if(D.cls!=='soft'&&!D.air&&(A.tank||a.t==='td')&&has(S,'ap',a.side))p.push(['Tungsten',1]);
 if(!A.ind&&!A.air&&!D.air&&elev(S,from)>elev(S,d.h))p.push(['High ground',1]);
 let cov=D.air?0:TER[ch(S,d.h)][3];if(cov&&!A.pierce&&!tr(a,'b'))p.push([TER[ch(S,d.h)][0]+' cover',-cov]);
 if(d.dig&&D.foot)p.push(['Dug in',-1]);
 if(A.air&&D.cls==='hard')p.push(['From above',1]);else if(D.cls!=='soft'&&!D.air&&!A.ind){let q=Math.abs(dirTo(d.h,from)-d.face);q=Math.min(q,6-q);if(q===3)p.push(['Rear hit',3]);else if(q===2)p.push(['Side hit',1]);else if(D.arm&&!tr(a,'b'))p.push(['Front armour',-D.arm-(tk(S,d,2)?1:0)-(tk(S,d,5)?1:0)])}
 if(!o.ow&&!o.counter&&!A.ind&&NB[d.h].some(h=>{const x=h>=0&&h!==from&&at(S,h);return x&&x.side===a.side&&x.id!==a.id}))p.push(['Crossfire',1]);
 if(!A.lead){let L=0;for(const h of NB[from]){const x=h>=0&&at(S,h);if(x&&x.side===a.side&&x.id!==a.id)L=Math.max(L,T[x.t].lead||0)}if(L)p.push([L>2?'Reaper nearby':L>1?'General nearby':'Officer nearby',L])}if(A.wild&&ch(S,from)==='f')p.push(['Forest ambush',1]);
 if(o.ow)p.push(['Snap shot',-1]);if(o.tac==='aim')p.push(['Aimed shot',3]);if(o.tac==='lunge')p.push(['Lunge',4]);if(d.spot)p.push(['Spotted',2]);
 let n=Math.max(1,p.reduce((s,x)=>s+x[1],0));if(o.counter&&!A.parry)n=Math.max(1,n>>1);if(D.parry&&A.parry&&n>1){const q=n+1>>1;p.push(['Parried',q-n]);n=q}if((o.counter||o.ow)&&tr(d,'i')&&n>1){n--;p.push(['Iron nerve',-1])}if(A.reap&&n<d.hp){p.push(['Reaped',d.hp-n]);n=d.hp}if(undying(S,d)){p.push([A.parry||A.sweep?'Parried':'Immortal',-n]);n=0}return{n,parts:p}}
// ===== Special actions. Every unit has one. It takes the unit's action and is ready again on its third turn after. =====
const TAC={
 aim:['Aimed shot','3 more damage, if it has not moved yet this turn.'],
 dash:['Full throttle','3 more hexes of movement this turn, but it cannot fire.'],
 spot:['Spot target','Mark an enemy in sight within 6 hexes. Everyone does 2 more damage to it this turn.'],
 smoke:['Smoke shell','Smoke on a hex and everything around it. Nothing can see through it until your next turn.'],
 rally:['Rally','A neighbour that has already acted may move and act again.'],
 lunge:['Lunge','Dash up to 3 hexes to an enemy and strike for 4 more damage, with no return fire. Every enemy in her way is hit too. Overwatch is too slow to catch her.'],
 drop:['Call paradrop','A rifle squad lands on any open hex of the map and can act next turn. Ready again every other turn.']};
const TACS={aim:'pershing rail pz4 stug panther is2 tank td at sniper big zook missile hunter flame gunship strike lance stealth fort bunker tkill hmgs steel thund flak hmg mount sherman rifles mg guard flamer minig rocketh skyfort is3 matilda churchill r35 heavy twin jumbo assault titan storm mammoth behemoth',dash:'pion lancer jeep puma ambul small bike raider amph jump truck recov lift crane medic eng supply carrier pz2 half quad',spot:'signal recon scout',smoke:'karl lmort priest mortar hmort how mtank rocket rtank',rally:'officer general chief reaper reaper2',drop:'cmdr',lunge:'fencer'};
const TOF={};for(const k in TACS)for(const t of TACS[k].split(' '))TOF[t]=k;const tacOf=t=>TOF[t]||null,CD=3;
const immobile=t=>!T[t].mv;
// may the enemy use its special actions here? Never on Normal, later battles on Hard, soon on Merciless
const foeTac=S=>!!S.duel||S.d>=0&&S.turn>(S.d?0:1)&&tier(S.m)>=(S.d?4:8);
// a side can have this many units on the map before no more paratroops come
const DROPMAX=14,dropRoom=(S,side)=>live(S,side).filter(u=>u.t!=='supply').length<DROPMAX;
// where a Lunge ends: the free hex beside the target that is nearest to him, or -1
// every enemy on the ground that she runs through on the way to d, nearest first, and what it takes
function lungeHits(S,u,d,from=u.h){const g=lungeTo(S,u,d,from);if(g<0||g===from)return[];const[x,z]=pos(from),[p,q]=pos(g),L=Math.hypot(p-x,q-z),ax=(p-x)/L,az=(q-z)/L;return live(S,1-u.side).filter(e=>e.id!==d.id&&!T[e.t].air&&!T[e.t].immortal).map(e=>{const[a,b]=pos(e.h),t=(a-x)*ax+(b-z)*az;return{u:e,t,w:Math.abs((a-x)*az-(b-z)*ax)}}).filter(o=>o.t>.1&&o.t<L-.05&&o.w<.9).sort((a,b)=>Math.abs(a.t-b.t)>.01?a.t-b.t:a.u.id-b.u.id).map(o=>{const n=dmg(S,u,o.u,from,{tac:'lunge'}).n;return{...o,n,kill:n>=o.u.hp&&!saved(o.u)}})}
function lungeTo(S,u,d,from=u.h){const n=dist(from,d.h);if(n===1)return from;if(n>4||T[d.t].air||!los(S,from,d.h))return -1;const mn=mineSet(S,1-u.side),[x,z]=pos(from);let b=-1,bd=99;for(const g of NB[d.h]){if(g<0||dist(from,g)>3||at(S,g)||mn.has(g)||!TER[ch(S,g)][1]&&!(T[u.t].climb&&ch(S,g)==='M'))continue;const[p,q]=pos(g),k=Math.hypot(p-x,q-z);if(k<bd-.01){bd=k;b=g}}return b}
function tacT(S,u,from=u.h){const k=tacOf(u.t),o={k,units:[],hexes:[]};if(!k||u.acted||u.tc||u.cd)return o;const E1=live(S,1-u.side);
 if(k==='aim'){if(!u.moved&&from===u.h)o.units=targets(S,u,from)}
 else if(k==='lunge')o.units=E1.filter(e=>!T[e.t].air&&lungeTo(S,u,e,from)>=0);
 else if(k==='spot')o.units=E1.filter(e=>dist(from,e.h)<=6&&los(S,from,e.h,!!T[u.t].air||!!T[e.t].air)&&e.spot!==1);
 else if(k==='rally')o.units=NB[from].map(h=>h>=0&&at(S,h)).filter(x=>x&&x.side===u.side&&(x.acted||x.moved)&&!T[x.t].lead);
 else if(k==='smoke'){for(let d=1;d<=6;d++)o.hexes.push(...(RING[from][d]||[]))}
 else if(k==='drop'){if(dropRoom(S,u.side))for(let h=0;h<N;h++)if(h!==from&&(!at(S,h)||h===u.h)&&TER[ch(S,h)][1]>0)o.hexes.push(h)}
 else if(k==='dash')o.hexes=[u.h];return o}
function tactic(S,u,x,h){const k=tacOf(u.t),ev=[];u.tc=CD-(tr(u,'q')?1:0);if(k==='aim')return ev.concat(attack(S,u,x,k));
 if(k==='lunge'){const g=lungeTo(S,u,x);if(g!==u.h){const H=lungeHits(S,u,x);ev.push({k:'lunge',id:u.id,h:g,b:x.id,thru:H.map(o=>[o.u.id,+o.t.toFixed(2)])});u.h=g;u.moved=1;for(const o of H)if(!S.over)hurt(S,o.u,o.n,u,ev)}if(S.over||x.hp<=0){u.acted=1;u.mv=0;return ev}ev.push(...attack(S,u,x,k));if(u.hp>0&&!S.over)capture(S,u,ev);return ev}
 if(k==='dash'){u.acted=1;u.dash=1;u.mv+=6;ev.push({k:'dash',id:u.id});return ev}
 u.acted=1;u.ow=u.dig=0;if(k!=='spot'||!runs(u))u.mv=0;u.face=dirTo(u.h,x?x.h:h);ev.push({k:'face',id:u.id,face:u.face});
 if(k==='spot'){x.spot=1;ev.push({k:'spot',id:x.id})}
 if(k==='smoke'){S.smoke=[...new Set([...(S.smoke||[]),h,...NB[h].filter(g=>g>=0)])];ev.push({k:'smoke',hs:S.smoke});if(S.smk)S.smk[u.side]=[...new Set([...S.smk[u.side],h,...NB[h].filter(g=>g>=0)])]}
 if(k==='drop'){u.tc=tr(u,'q')?1:2;const q=star(S,mk(S,['rifles',col(h),row(h)],u.side),u.lvl|0);q.moved=q.acted=1;q.mv=0;q.drop=1;S.units.push(q);ev.push({k:'para',id:q.id});capture(S,q,ev)}
 if(k==='rally'){x.moved=x.acted=0;x.mv=mvOf(S,x);x.ow=x.dig=0;ev.push({k:'press',id:x.id})}
 return ev}
// what reaches the field when the enemy turn begins
function arrivals(S){if(MIS[S.m].def)return S.over||!waveDue(S)?[]:placeWave(S,S.wv+1).units.map(([t,h])=>({t,h}));const w=S.over?null:MIS[S.m].goal==='endless'?null:waves(S.m,S.d,S.turn);return(w||[]).map(a=>({t:a[0],h:id(a[1],a[2])}))}
function preview(S,a,d,from=a.h,tac=null){if(tac==='lunge'){const g=lungeTo(S,a,d,from);if(g>=0)from=g}const r=dmg(S,a,d,from,{tac}),hit=r.n,sv=hit>=d.hp&&saved(d),left=sv?1:d.hp-r.n;if(sv){r.parts.push(['Last stand',d.hp-1-hit]);r.n=d.hp-1}let c=0,cpar=0;if(left>0&&tac!=='lunge'&&!T[a.t].ind&&!T[d.t].ind&&!T[d.t].mute&&canHit(S,d,d.h,from,!!T[a.t].air)){const g={...a,h:from,face:dirTo(from,d.h),dig:0};const q=dmg(S,d,g,d.h,{counter:1});c=q.n;cpar=q.par||0}return{...r,hit,cpar,kill:left<=0,counter:c,dies:c>=a.hp&&!saved(a)}}
const sees=(S,e,u,h)=>e.ow&&!T[u.t].sneak&&!tr(u,'g')&&canHit(S,e,e.h,h,!!T[u.t].air); // a stealth helicopter slips past overwatch
function owCover(S,side){const m={};for(const e of live(S,1-side))if(e.ow)for(const g of[1,2,3,4,5,6,7,8].flatMap(d=>RING[e.h][d]||[]))if(canHit(S,e,e.h,g,false))(m[g]||(m[g]=[])).push(e);return m}
const mineSet=(S,side)=>new Set((S.mines||[]).filter(m=>m.s===side).map(m=>m.h));
function reach(S,u,free){const A=T[u.t],mv=free?mvOf(S,u):u.mv,fly=A.air||A.hop,mn=fly?new Set():mineSet(S,1-u.side),o={[u.h]:{c:0,k:0,p:-1}},ow=T[u.t].sneak||tr(u,'g')?{}:owCover(S,u.side),open=[u.h],occ={};for(const x of S.units)if(x.hp>0&&x.id!==u.id)occ[x.h]=x.side;
 while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(o[open[i]].k<o[open[bi]].k)bi=i;const h=open.splice(bi,1)[0];if(o[h].done)continue;o[h].done=1;
  for(const g of NB[h]){if(g<0||o[g]?.done)continue;const tc=TER[ch(S,g)],w=fly?2:A.swim&&ch(S,g)==='w'?4:A.wild&&'fh'.includes(ch(S,g))?2:A.climb&&ch(S,g)==='M'?5:A.foot?tc[1]:tc[2],shut=!w||(!fly&&occ[g]!==undefined&&occ[g]!==u.side);if(shut&&!A.roam)continue;const c=o[h].c+(w||2);if(c>mv)continue;/* she only leaps over water and enemies when there is no short way round */const k=o[h].k+(w||2)*10+(shut?90:0)+(ow[g]?4:0)+(mn.has(g)?25:0);if(!o[g]||k<o[g].k){if(!o[g])open.push(g);else open.push(g);o[g]={c,k,p:h}}}}
 for(const h in o)if(occ[h]!==undefined||(A.hop||A.roam)&&+h!==u.h&&!TER[ch(S,h)][1]&&!(A.climb&&ch(S,h)==='M'))o[h].pass=1;return o}
const path=(rc,h)=>{const p=[];while(h>=0){p.unshift(h);h=rc[h].p}return p};
function owRisk(S,u,p){let n=0;const used=new Set();for(const h of p.slice(1))for(const e of live(S,1-u.side))if(!used.has(e.id)&&sees(S,e,u,h)){used.add(e.id);n+=dmg(S,e,{...u,h,dig:0,face:u.face},e.h,{ow:1}).n}const mn=T[u.t].air?new Set():mineSet(S,1-u.side);for(const h of T[u.t].hop?p.slice(-1):p.slice(1))if(mn.has(h)&&!T[u.t].immortal)n+=4;return n}
// Difficulty d: -1 Normal, 0 Hard, 1 Merciless. All the tuning lives here, in that order.
const EASE={from:9,span:24,force:[.8,.88,.92],peak:[.8,.98,1.16],top:[9,1.2,1.35],hp:[3,1,0],ehp:[0,1,3],eatk:[0,0,0],boss:[-4,-2,0],cp:[4,3,2],turns:[4,4,4],late:[-2,0,1],shell:[2,0,-1],bdmg:[3,2,1]};
const ez=(k,d)=>EASE[k][d+1];
const limit=(m,d)=>MIS[m].duel?MIS[m].limit:MIS[m].limit+(MIS[m].goal!=='hold'?ez('turns',d):0);
// How much of each battle's full enemy force shows up, [Normal, Hard, Merciless], tuned by simulation for an army that grows from 5 units to 10
const FORCE=[/*F*/[0.4, 0.48, 0.48],[0.4, 0.4, 0.4],[0.4, 0.48, 0.48],[0.5, 0.56, 0.56],[0.6, 0.6, 0.6],[0.55, 0.56, 0.56],[0.6, 0.66, 0.66],[0.55, 0.55, 0.55],[0.88, 0.88, 0.88],[1, 1, 1],[1.1, 1.12, 1.12],[0.75, 0.75, 0.75],[0.6, 0.91, 0.91],[0.8, 0.86, 0.86],[0.52, 0.52, 0.54],[0.3, 0.32, 0.36],[0.9, 1.03, 1.03],[1.1, 1.23, 1.23],[0.6, 0.73, 0.73],[0.7, 0.76, 0.76],[0.3, 0.71, 0.71],[0.8, 0.86, 0.86],[0.8, 0.86, 0.86],[0.7, 0.76, 0.76],[0.9, 0.96, 0.96],[0.8, 1, 1],[1.1, 1.19, 1.19],[1.2, 1.29, 1.13],[0.9, 1.02, 0.94],[0.7, 0.76, 0.76],[0.9, 1.07, 1.07],[0.7, 0.81, 0.81],[0.8, 0.95, 0.95],[0.8, 0.86, 0.86],[1.1, 1.16, 1.16],[0.9, 0.96, 0.96],[0.5, 0.56, 0.56],[1, 1.11, 1.11],[1, 1.03, 0.94],[1.3, 1.41, 1.41],[0.8, 0.86, 0.86],[1.1, 1.16, 1.16],[1, 1.06, 1.06],[1.15, 1.36, 1.36],[0.6, 0.66, 0.66],[0.7, 0.76, 0.76],[1.1, 1.1, 1.1],[1, 1.06, 1.06],[0.8, 0.86, 0.86],[0.4, 0.48, 0.48]/*E*/];
const FSK=/*S*/{capture:[1.61, 1.69, 1.74],hold:[1.51, 1.6, 1.65],kill:[1.61, 1.69, 1.74],endless:[1.14, 1.35, 1.39]}/*T*/;
// Skirmishes match the strength of the army you bring; the campaign expects the size below
// Hard and Merciless start close to Normal and pull away over the first battles, once an army has had time to grow
const ramp=m=>MIS[m].sk?.5:Math.max(0,Math.min(1,(m-EASE.from)/EASE.span));
const force=(m,d)=>MIS[m].duel?1:elite(m,d)?1:Math.min(Math.max(ez('top',d),FORCE[m]?ez('force',d)*FORCE[m][d+1]:0),(ez('force',d)+(ez('peak',d)-ez('force',d))*ramp(m))*(MIS[m].sk?FSK[MIS[m].goal][d+1]*Math.max(.2,Math.min(1.3,(MIS[m].n||30)/62)):FORCE[m][d+1]));
const might=a=>a.reduce((s,t)=>s+T[t].v,0);
const size=m=>Math.min(MAXA,5+m);
const swap=(m,d,t)=>t==='heavy'&&(d<0&&(MIS[m].sk||m<8)||d<1&&m<3)?'tank':t==='tank'&&(MIS[m].sk?d<0:m<4&&(d<1||m<2))?'small':t; // lighter enemy tanks where yours are light
// ===== Enemy helicopters: they take the place of ground units worth about the same, so battles do not just grow =====
const AIRL=[['scout',6],['strike',8],['minig',13],['gunship',15],['rocketh',24],['lance',28],['stealth',38]],SWAPS=new Set(['tank','small','recon','flame','half','bike','td','heavy','twin']);
const tier=m=>{const M=MIS[m];if(M.duel)return 0;return M.sk?(M.n||30)<30?8:Math.min(45,(M.n||30)*.6):m};
const airFor=(tr,t,i)=>{const v=T[t].v,o=AIRL.filter(a=>tr>=a[1]&&T[a[0]].v<=v+1&&T[a[0]].v>=v-6);return o.length?o[(o.length-1-i%Math.min(3,o.length))][0]:null};
function flyFoes(m,d,L){const tr=tier(m);if(tr<6)return L;let n=1+(tr>=17)+(tr>=34);if(d<0)n=Math.min(2,n);if(d>0&&tr>=10)n++;const M=MIS[m],ok=a=>SWAPS.has(a[0])&&!isBoss(M,a[0]),c=L.filter(a=>ok(a)&&!a[3]).concat(L.filter(a=>ok(a)&&a[3])),big=m===49;
 let i=0;const out=new Map();for(const a of c){if(i>=n)break;const t=big&&!i?'rocketh':airFor(tr,a[0],i+(+m||0));if(!t)continue;out.set(a,t);i++}
 // a helicopter is worth more than what it replaces, so a larger force gives up another unit for it
 let cut=big?2:i>1||L.length>9?i-(d>0)-(i>2):0;for(const a of c.slice().reverse()){if(cut<1||L.length<6)break;if(!out.has(a)){L=L.filter(x=>x!==a);cut--}}
 return L.map(a=>out.has(a)?[out.get(a),a[1],a[2]]:a)}
const flyIn=(tr,t,i)=>tr>=6&&i%4===1&&SWAPS.has(t)&&airFor(tr,t,i)||t;
const hasAir=(m,d)=>ensure(m).goal==='endless'||foes(m,d).some(a=>T[a[0]].air)||Array.from({length:14},(_,t)=>t).some(t=>waves(m,d,t).some(a=>T[a[0]].air));
// ===== Hard and Merciless: a second and third war, for an army that has already won on Normal =====
// Every battle is filled up to a strength in points: units are swapped for better ones first, then more join them.
const ELITE=/*E*/[{v:[90,150],w:[34,78],hp:[2,7],atk:[1,1],boss:1.25,n:17},{v:[124,202],w:[47,103],hp:[5,10],atk:[1,2],boss:1.45,n:19}]/*F*/;
const NEXT={rifles:'guard',guard:'missile',small:'sherman',sherman:'pz4',tank:'pz4',pz4:'panther',panther:'is2',is2:'titan',recon:'puma',puma:'assault',assault:'jumbo',half:'quad',mg:'hmg',hmg:'quad',at:'stug',stug:'td',td:'hunter',hunter:'storm',flame:'assault',heavy:'jumbo',jumbo:'is2',twin:'titan',zook:'missile',how:'mtank',rocket:'rtank',big:'hunter',bike:'raider',raider:'amph',amph:'panther',scout:'strike',strike:'gunship',gunship:'rocketh',lift:'chief',chief:'lance',minig:'gunship',officer:'general',eng:'guard',mortar:'hmort'},JOIN=['pz4','guard','quad','panther','td','missile','jumbo','strike','puma','hunter','hmg','gunship'];
const EGOAL={escort:.58,hold:.9},EFIX={27:.84,18:.92,22:.88,15:.8,30:.84,48:.86,45:.92,13:.78,26:.78,49:.62,39:.84,17:.88,6:.88,38:.72,43:.82,24:.86,32:.85,33:.8,34:.81,40:.86,36:.8,42:.86,44:.7,47:.56},eGoal=m=>(EGOAL[MIS[m].goal]||1)*(EFIX[m]||1);
const elite=(m,d)=>d>=0&&typeof m==='number'&&!MIS[m].sk?ELITE[d]:null,eAt=(p,m)=>p[0]+(p[1]-p[0])*Math.min(1,m/49),eRnd=q=>()=>(q=q*16807%2147483647)/2147483647;
const sumV=L=>L.reduce((a,x)=>a+T[x[0]].v,0);
function upgrade(L,B,rn,M){let v=sumV(L),g=0;while(v<B&&g++<220){const i=rn()*L.length|0,a=L[i],n=a&&!isBoss(M,a[0])&&NEXT[a[0]];if(!n||!T[n])continue;const dv=T[n].v-T[a[0]].v;if(v+dv>B+4)continue;L[i]=[n,...a.slice(1)];v+=dv}return v}
const eCache={};
function eliteFoes(m,d,L){const k=m+'|'+d;if(eCache[k])return eCache[k];const e=ELITE[d],M=MIS[m],rn=eRnd(m*977+d*131+7),B=eAt(e.v,m)*eGoal(m),s={m,units:[]},used=new Set(L.map(a=>id(a[1],a[2]))),us=M.us.map(a=>id(a[1],a[2])),rch=field(s,us.slice(0,1),0);L=L.map(a=>a.slice());if(M.goal==='escort')while(sumV(L)>B&&L.length>6)L.splice(rn()*L.length|0,1);let v=upgrade(L,B*.8,rn,M),g=0;
 while(v<B&&L.length<e.n&&g++<80){const t=JOIN[rn()*JOIN.length|0],a=L[rn()*L.length|0],c=id(a[1],a[2]);if(T[t].v>B-v+5)continue;const h=[1,2,3].flatMap(r=>RING[c][r]||[]).filter(h=>!used.has(h)&&rch[h]<90&&TER[ch(s,h)][2]>0&&!'OF'.includes(ch(s,h))&&us.every(u=>dist(u,h)>5)&&NB[h].some(x=>x>=0&&TER[ch(s,x)][2]>0));if(!h.length)continue;const x=h[rn()*h.length|0];used.add(x);L.push([t,col(x),row(x)]);v+=T[t].v}
 upgrade(L,B,rn,M);return eCache[k]=L}
function eliteWaves(m,d){const k='w'+m+'|'+d;if(eCache[k])return eCache[k];const e=ELITE[d],rn=eRnd(m*613+d*97+5),L=Object.entries(MIS[m].waves).flatMap(([t,w])=>w.map(a=>[a[0],a[1],a[2],+t]));if(!L.length)return eCache[k]=L;const esc=MIS[m].goal==='escort';if(esc)while(sumV(L)>eAt(e.w,m)*eGoal(m)&&L.length>3)L.splice(rn()*L.length|0,1);const B=Math.max(sumV(L),eAt(e.w,m)*eGoal(m)),n0=L.length;for(let i=0;i<n0&&sumV(L)<B*.8&&L.length<16;i++)L.push(L[i].slice());upgrade(L,B,rn,MIS[m]);return eCache[k]=L}
// Battles where the enemy brings a railgun tank: a few on Normal, more on Hard and Merciless. It takes the place of their strongest tank and the weakest others stay home to pay for it
const RAILS=[[23,28,33,38,41,45,48],[13,17,21,24,28,31,34,38,41,44,46,48],[9,12,15,18,21,23,26,28,31,33,36,38,40,42,44,46,48]];
function railFoes(m,d,L){const M=MIS[m];if(M.sk||M.def||M.goal==='escort'||!RAILS[d+1]?.includes(m))return L;let k=-1;L.forEach((a,i)=>{if(!isBoss(M,a[0])&&T[a[0]].tank&&(k<0||T[a[0]].v>=T[L[k][0]].v))k=i});if(k<0){const s={m,units:[]},f=field(s,M.us.slice(0,1).map(a=>id(a[1],a[2])),0);L.forEach((a,i)=>{const h=id(a[1],a[2]),t=T[a[0]];if(!isBoss(M,a[0])&&!t.air&&!t.fixed&&a[0]!=='bunker'&&f[h]<90&&TER[ch(s,h)][2]>0&&(k<0||t.v>=T[L[k][0]].v))k=i})}if(k<0)return L;L=L.map(a=>a.slice());let owe=T.rail.v*.75-T[L[k][0]].v;L[k][0]='rail';const me=L[k];while(owe>0&&L.length>5){let w=-1;L.forEach((a,i)=>{if(a!==me&&!isBoss(M,a[0])&&(w<0||T[a[0]].v<T[L[w][0]].v))w=i});if(w<0)break;owe-=T[L[w][0]].v;L.splice(w,1)}return L}
function foes(m,d){const L=flyFoes(m,d,foes0(m,d));return railFoes(m,d,elite(m,d)?eliteFoes(m,d,L):L)}
function foes0(m,d){const M=MIS[m],B=M.them.filter(a=>isBoss(M,a[0])),L=M.them.filter(a=>!isBoss(M,a[0])).sort((a,b)=>(b[3]||0)-(a[3]||0));return B.concat(L.slice(0,Math.max(B.length?(m===2&&d<1?1:2):3,Math.round(L.length*force(m,d))))).map(a=>[swap(m,d,a[0]),...a.slice(1)])}
function waves(m,d,turn){// a force above 1 repeats part of the reinforcements and toughens every unit
 if(MIS[m].duel)return[];if(elite(m,d))return eliteWaves(m,d).filter(a=>a[3]===turn).map(a=>a.slice(0,3));const L=Object.entries(MIS[m].waves).flatMap(([t,w])=>w.map(a=>[+t,a])),k=Math.max(MIS[m].goal==='kill'?0:1,Math.round(L.length*force(m,d))-(MIS[m].goal==='hold'?1:0)),o=[];for(let i=0;i<k;i++){const[t,a]=L[Math.floor((i+.5)*L.length/k)];if(t===turn)o.push([flyIn(tier(m),swap(m,d,a[0]),i),a[1],a[2]])}return o}
function mk(S,a,side){const el=side&&!S.duel?elite(S.m,S.d):null,hp=T[a[0]].hp+(el&&!isBoss(MIS[S.m],a[0])?Math.round(eAt(el.hp,S.m)):el?Math.round((T[a[0]].hp+(MIS[S.m].bhp||0))*el.boss*(S.m===49?.7:S.m===15?.7:1))-T[a[0]].hp:side&&MIS[S.m].def?ez('ehp',S.d)+Math.floor(S.wv/4):!side||S.duel?(S.duel?0:ez('hp',S.d))+(!T[a[0]].foot&&has(S,'hull',side)?2:0)+(tk(S,{t:a[0],side},2)?3:0)+(tk(S,{t:a[0],side},5)?4:0)+(tk(S,{t:a[0],side},7)?4:0):isBoss(MIS[S.m],a[0])?Math.round((T[a[0]].hp+(MIS[S.m].bhp||0))*Math.min(1.5,MIS[S.m].sk?.15+.6*force(S.m,S.d):.5+.5*force(S.m,S.d)))-T[a[0]].hp:Math.min(ez('ehp',S.d),tier(S.m)>=20?2:tier(S.m)>=11?1:S.d>0?1:0)+Math.max(0,Math.round((force(S.m,S.d)-1)*7))+Math.round((MIS[S.m].tough||0)*force(S.m,S.d)));return{id:S.nid++,t:a[0],side,h:id(a[1],a[2]),hp,max:hp,face:side^(S.seat|0)?3:0,mv:mvOf(S,{t:a[0],side}),moved:0,acted:0,ow:0,dig:0,kills:0,vet:0,hold:a[3]||0}}
function free(S,h){return h>=0&&!at(S,h)&&TER[ch(S,h)][2]>0&&ch(S,h)!=='O'}
// Each unit takes the battle's starting hex that suits it best; the rest fill in around your base
// Each unit you own can be upgraded up to three times: strength, damage, then both again. Units that repair also restore more.
// units taken out of the game: [what stands in for them in a saved battle, last price, price before the rise]
const GONE={t26:['pz2',3,3],ski:['guard',6,6],hellcat:['td',12,12],atr:['zook',3,2],shock:['flamer',5,3],gren:['rifles',5,3],ranger:['rifles',5,3],commando:['zook',7,4],surgeon:['medic',7,4],sab:['eng',9,5],ghost:['sniper',9,5]};
// Units go from level 1 to level 20. l counts the upgrades, 0 to 19. Most levels add strength, every fourth adds 1 damage, and level 9 adds a hex of movement
// stars: a unit starts with as many as its rarity, 6 at most. every star is worth 10 levels, so 6 stars reach level 60
const starBase=t=>Math.min(6,RARS.indexOf(rarOf(t))+1),starCap=s=>Math.min(LVMAX,10*s-1),starMin=l=>Math.max(1,Math.ceil((l+1)/10));
const LVMAX=59,UPC={common:1,uncommon:2,rare:3,epic:4,legendary:5,mythic:6,limited:7},/* levels above 20 cost double, above 40 triple */lvCost=(t,l=0)=>UPC[rarOf(t)]*(l<19?1:l<39?2:3),/* up to level 20 as before. After that every 8th level adds damage and the others add strength */lvD=l=>l<20?Math.min(4,l+2>>2):4+(l-19>>3),hpSt=l=>l-lvD(l)-(l>7),lvHp=(t,l)=>T[t].one?l:l>19?lvHp(t,19)+Math.max(l-15-lvD(l),Math.ceil(T[t].hp*.03*(l-15-lvD(l)))):Math.max(hpSt(l),Math.ceil(T[t].hp*1.08*hpSt(l)/14)),lvMv=l=>l>7?2:0;
// before that there were 3 stars. Each turns into a level at least as strong
const STARLV=[0,4,9,13],starCost=(t,l)=>Math.max(1,Math.ceil(SHOP[t]*.4))+2*l;
// ascension: blue stars, bought with the points duels give. Each adds a tenth of the unit's own strength, and every second one adds 1 damage
const ASCMAX=6,ascCost=n=>10*(n+1),ascSum=n=>5*n*(n+1),ascHp=(t,n)=>n?Math.max(2*n,Math.ceil(T[t].hp*.1*n)):0,ascD=n=>(n|0)>>1,ascOn=(u,n)=>{n=Math.max(0,Math.min(ASCMAX,n|0));if(n){u.asc=n;u.hp=u.max=u.max+ascHp(u.t,n)}return u};
// red stars, laid over the blue ones and bought with the points a Champion's duels give. Each raises everything the unit has, and comes with an attribute of the player's choice.
// A unit's red stars are written as the letters of its attributes, in the order they were chosen: 'kl' is two red stars, Thick skin and Last stand
const TRAIT={k:['Thick skin','Every hit on it does 1 less damage.'],h:['Field repairs','Gets 2 strength back when your turn begins.'],l:['Last stand','Once a battle, a hit that would destroy it leaves it with 1 strength.'],g:['Ghost','Enemy overwatch never fires at it.'],i:['Iron nerve','It can\'t be pinned, and overwatch and return fire do 1 less damage to it.'],q:['Quick recovery','Its special action is ready one turn sooner.'],m:['Mender','Friends next to it get 1 strength back when your turn begins.'],r:['Hit and run','It can still drive or walk on after it fires.'],b:['Breaker','Ignores cover and front armour.'],f:['Finisher','2 more damage to anything that is already damaged.'],s:['Scavenger','Gets 3 strength back for every enemy it destroys.']};
const trOk=(t,k)=>{const u=T[t];return!!TRAIT[k]&&(k==='g'?!u.sneak:k==='r'?!u.no&&!u.ind&&!u.set&&!u.run:k==='b'||k==='f'?!u.no&&!u.one&&!u.reap:k==='s'?!u.no:k==='l'?!u.immortal:true)};
const redCost=n=>20*(n+1),redSum=n=>10*n*(n+1),redN=x=>typeof x==='string'?x.length:0,redHp=(t,x)=>{const n=redN(x);return n?Math.max(3*n,Math.ceil(T[t].hp*.15*n)):0},redD=redN,redM=redN,redR=x=>redN(x)/3|0;
// only attributes this unit can have, each once, and never more red stars than blue ones
const redClean=(t,x,bl)=>typeof x==='string'&&T[t]?[...new Set(x.slice(0,12))].filter(k=>Object.hasOwn(TRAIT,k)&&trOk(t,k)).slice(0,Math.max(0,Math.min(ASCMAX,bl|0))).join(''):'';
const redOn=(S,u,x)=>{if(x){u.rd=x;u.hp=u.max=u.max+redHp(u.t,x);u.mv=mvOf(S,u)}return u};
// puts stars on a fresh unit
const star=(S,u,l)=>{if(l){u.lvl=l;u.hp=u.max=u.max+lvHp(u.t,l);u.mv=mvOf(S,u)}return u};
function deploy(S,types,lvs=[],fits=[],bls=[],rds=[]){if(MIS[S.m].def){const f=flags(S.m)[0],L=[1,2,3,4,5].flatMap(d=>RING[f][d]||[]).filter(h=>free(S,h)&&TER[ch(S,h)][2]>0&&ch(S,h)!=='F');types.forEach((t,i)=>{const h=L.splice(Math.min(L.length-1,i<6?0:1),1)[0];if(h===undefined)return;const u=mk(S,[t,col(h),row(h)],0),l=Math.min(LVMAX,lvs[i]|0);S.units.push(redOn(S,fitOn(S,ascOn(star(S,u,l),bls[i]),fits[i]),rds[i]))});return}const M=MIS[S.m],sl=M.us.filter(a=>a[0]!=='supply').map(a=>[a[0],id(a[1],a[2])]),left=[];const put=([t,l,f,b,r],h)=>{const u=mk(S,[t,col(h),row(h)],0);S.units.push(redOn(S,fitOn(S,ascOn(star(S,u,l),b),f),r))};types=types.map((t,i)=>[t,Math.min(LVMAX,lvs[i]|0),fits[i],bls[i],rds[i]]);
 for(const t of types){const i=sl.findIndex(x=>x[0]===t[0]&&!at(S,x[1]));if(i>=0)put(t,sl.splice(i,1)[0][1]);else left.push(t)}
 for(const t of left){let i=sl.findIndex(x=>!!T[x[0]].foot===!!T[t[0]].foot&&!at(S,x[1]));if(i<0)i=sl.findIndex(x=>!at(S,x[1]));if(i>=0){put(t,sl.splice(i,1)[0][1]);continue}
  const c=id(2,5),h=[...Array(N).keys()].filter(h=>free(S,h)&&col(h)<6&&ch(S,h)!=='F').sort((a,b)=>dist(a,c)-dist(b,c))[0];if(h!==undefined)put(t,h)}}
function start(m,d=0,o={}){ensure(m);const S={up:o.up||[],tk:o.tk||0,mines:[],out:0,used:{},m,d,turn:1,side:0,units:[],cp:Math.min(6,ez('cp',d)+((o.up||[]).includes('radio')?2:0)),smoke:[],marks:[],flags:{},over:null,nid:1,lost:0,killed:0};if(o.foe){S.duel={...o.foe.who};S.tk2=o.foe.tk||0;S.up2=o.foe.up||[];S.cp=0}
 for(const f of flags(m))S.flags[f]=MIS[m].goal==='capture'||MIS[m].goal==='kill'?1:0;MIS[m].us.filter(a=>a[0]==='supply').forEach(a=>S.units.push(mk(S,a,0)));deploy(S,(o.army&&o.army.length?o.army:START).slice(0,MAXA),o.lv,o.fit,o.bl,o.rd);foes(m,d).forEach(a=>S.units.push(mk(S,a,1)));(MIS[m].mines||[]).forEach(([c,r])=>S.mines.push({h:id(c,r),s:1}));if(MIS[m].def){S.wv=0;S.wt=1;sendWave(S);for(const u of live(S,0)){const e=live(S,1)[0];if(e)u.face=dirTo(u.h,e.h)}}if(o.foe){deployFoe(S,o.foe);for(const k of[0,1])S.duel['hp'+(k+1)]=live(S,k).reduce((a,u)=>a+u.hp,0)}mark(S);return S}
const routed=S=>MIS[S.m].goal==='rout'&&!live(S,1).length&&!Object.keys(MIS[S.m].waves).some(t=>+t>=S.turn+(S.side?1:0)&&waves(S.m,S.d,+t).length);
// S.graves: units that will come back. n counts the owner's turns still to wait
function riseUp(S,side){const ev=[];for(const x of(S.graves||[]).filter(x=>x.side===side)){if(--x.n>0)continue;let u=S.units.find(q=>q.id===x.id);if(!u&&x.u){u={...x.u};S.units.push(u)}const ok=h=>!at(S,h)&&TER[ch(S,h)][2]>0;S.graves=S.graves.filter(q=>q!==x);if(!u)continue;/* fallen units are cleared from the field each turn, so the grave keeps its own copy */const h=[x.h,...[1,2,3,4,5].flatMap(d=>RING[x.h][d]||[])].find(ok);if(h===undefined){S.units=S.units.filter(q=>q!==u);x.n=1;S.graves.push(x);continue}
 S.mines=(S.mines||[]).filter(m=>m.h!==h);Object.assign(u,{h,hp:u.max,moved:0,acted:0,ow:0,dig:0,hold:0});for(const k of['spot','pin','cd','tc','dash','done','again'])delete u[k];u.mv=mvOf(S,u);const heal=live(S,side).filter(q=>q.id!==u.id&&dist(q.h,h)<=2&&q.hp<q.max).map(q=>{const n=q.max-q.hp;q.hp=q.max;return{id:q.id,n,hp:q.hp}});ev.push({k:'rise',id:u.id,h,heal});capture(S,u,ev)}return ev}
function hurt(S,u,n,by,ev){if(undying(S,u)){ev.push({k:'undying',id:u.id});return}if(n>=u.hp&&saved(u)){u.ls=1;n=u.hp-1}u.hp=Math.max(0,u.hp-n);ev.push({k:'hit',id:u.id,n,hp:u.hp});if(!u.hp){ev.push({k:'die',id:u.id});if(T[u.t].rise&&!(S.graves||[]).some(x=>x.id===u.id))(S.graves??=[]).push({id:u.id,side:u.side,h:u.h,n:T[u.t].rise,u:{...u}});if(u.side){S.killed++;const q=S.tal=S.tal||{},add=k=>q[k]=(q[k]||0)+1;add('v_'+T[u.t].cls);if(by&&!by.side){if(T[by.t].tank)add('b_tank');if(T[by.t].foot)add('b_foot');if(T[by.t].air)add('b_air')}if(!S.side){if(q.turn!==S.turn){q.turn=S.turn;q.n=0}q.best=Math.max(q.best||0,++q.n)}}else if(!u.drop)S.lost++;if(u.side&&S.cp<6&&!S.duel)S.cp++;if(by&&by.hp>0&&by.side!==u.side){if(tr(by,'s')&&by.hp<by.max){const q=Math.min(3,by.max-by.hp);by.hp+=q;ev.push({k:'fix',id:by.id,n:q,hp:by.hp})}by.kills++;S.best=Math.max(S.best||0,by.kills);if(by.kills>=(has(S,'ace',by.side)?1:2)&&!by.vet){by.vet=1;ev.push({k:'vet',id:by.id})}}const M=MIS[S.m];if(M.goal==='kill'&&isBoss(M,u.t)&&!live(S,1).some(x=>isBoss(M,x.t)))S.over={win:1,why:M.won};if(M.goal==='escort'&&u.t==='supply'&&S.out+live(S,0).filter(x=>x.t==='supply').length<M.need)S.over={win:0,why:'Too many trucks are burning on the road.'};if(!S.over&&routed(S))S.over={win:1,why:M.won};if(!S.over&&!live(S,0).length)S.over={win:0,why:'Your force has been destroyed.'};if(!S.over&&M.def&&u.side&&!live(S,1).length)S.drop=offer(S)}}
function move(S,u,h,rc=reach(S,u)){const p=path(rc,h),ev=[],step=[u.h];let hit=0;u.dig=0;u.ow=0;const from=u.h;
 for(let i=1;i<p.length&&u.hp>0;i++){u.face=dirTo(p[i-1],p[i]);u.h=p[i];step.push(p[i]);const mi=(S.mines||[]).findIndex(m=>m.h===u.h&&m.s!==u.side&&!T[u.t].air&&!(T[u.t].hop&&i<p.length-1));if(mi>=0){S.mines.splice(mi,1);hit=1;ev.push({k:'move',id:u.id,path:step.splice(0),face:u.face},{k:'blast',h:u.h});step.push(u.h);hurt(S,u,4,null,ev);if(u.hp<=0)break}for(const e of live(S,1-u.side))if(sees(S,e,u,u.h)){if(at(S,u.h)!==u)continue;e.ow=0;hit=1;ev.push({k:'move',id:u.id,path:step.splice(0),face:u.face});step.push(u.h);const par=canParry(e,u)?bounce(S,e,u):null;ev.push({k:'shot',a:e.id,b:u.id,ow:1,to:u.h,face:e.face,par});par?landed(S,par,ev):hurt(S,u,dmg(S,e,u,e.h,{ow:1}).n,e,ev);if(u.hp<=0)break}}
 if(step.length>1)ev.push({k:'move',id:u.id,path:step,face:u.face});
 u.mv-=rc[h].c;u.moved=1;if(u.hp>0)capture(S,u,ev);return{ev,hit,from}}
function capture(S,u,ev){if(MIS[S.m].goal==='escort'){if(u.t==='supply'&&u.h in S.flags){u.gone=1;u.hp=0;S.out++;ev.push({k:'exit',id:u.id});if(S.out>=MIS[S.m].need+(live(S,0).some(x=>x.t==='supply')?1:0)||(S.out>=MIS[S.m].need&&!live(S,0).some(x=>x.t==='supply')))S.over={win:1,why:MIS[S.m].won}}return}if(u.h in S.flags&&S.flags[u.h]!==u.side&&MIS[S.m].goal!=='kill'){S.flags[u.h]=u.side;ev.push({k:'flag',h:u.h,side:u.side})}}
function attack(S,u,d,tac=null){const ev=[],A=T[u.t],pv=preview(S,u,d,u.h,tac);u.face=dirTo(u.h,d.h);u.acted=1;u.ow=0;u.dig=0;if(A.cool)u.cd=A.cool;if(!runs(u))u.mv=0;const par=canParry(u,d)?bounce(S,u,d):null;ev.push({k:'shot',a:u.id,b:d.id,to:d.h,face:u.face,ind:A.ind,par});par?landed(S,par,ev):hurt(S,d,pv.hit,u,ev);if(!par&&A.pin&&d.hp>0&&!d.pin&&!tr(d,'i')&&(T[d.t].foot||T[d.t].cls==='light')){d.pin=1;ev.push({k:'pin',id:d.id})}
 if(!par)for(const s of splashOn(S,u,d))if(!S.over)hurt(S,s.u,s.n,u,ev);
 if((pv.counter||pv.cpar)&&d.hp>0&&u.hp>0&&!S.over){const par=pv.cpar?bounce(S,d,u,.5):null;ev.push({k:'shot',a:d.id,b:u.id,to:u.h,counter:1,face:d.face,par});par?landed(S,par,ev):hurt(S,u,pv.counter,d,ev)}
 d.hold=0;return ev}
const targets=(S,u,from=u.h)=>u.acted||u.cd||T[u.t].no||(planted(u)&&(u.moved||from!==u.h))?[]:live(S,1-u.side).filter(e=>canHit(S,u,from,e.h,!!T[e.t].air));
function watch(S,u){u.ow=T[u.t].mute||T[u.t].ind||T[u.t].no||u.t==='truck'?0:1;u.dig=T[u.t].foot?1:0;u.acted=1;u.mv=0;return[{k:'ow',id:u.id}]}
const fixable=(S,u,from=u.h)=>!T[u.t].fix||u.acted?[]:NB[from].map(h=>h>=0&&at(S,h)).filter(x=>x&&x.side===u.side&&x.hp<x.max&&(!T[u.t].fixf||T[x.t].foot));
const minable=(S,u,from=u.h)=>!T[u.t].mine||u.acted?[]:NB[from].filter(g=>free(S,g)&&!S.mines.some(m=>m.h===g));
function layMine(S,u,h){S.mines.push({h,s:u.side});u.acted=1;u.mv=0;u.face=dirTo(u.h,h);return[{k:'mine',a:u.id,h}]}
function repair(S,u,x){const n=Math.min(u.t==='truck'&&has(S,'sap',u.side)?6+lvD(u.lvl||0)+ascD(u.asc)+redD(u.rd):T[u.t].fix+lvD(u.lvl||0)+ascD(u.asc)+redD(u.rd),x.max-x.hp);x.hp+=n;u.acted=1;u.mv=0;u.face=dirTo(u.h,x.h);return[{k:'fix',a:u.id,id:x.id,n,hp:x.hp}]}
const canPow=(S,p,h)=>{if(S.duel)return false;const x=at(S,h);return p==='press'?!!x&&!x.side&&!!(x.moved||x.acted):p==='mend'?!!x&&!x.side&&x.hp<x.max:p==='para'?free(S,h)&&live(S,0).filter(u=>u.t!=='supply').length<MAXA:true};
function power(S,p,h){const ev=[],x=at(S,h);S.cp-=P[p].cp;(S.used||(S.used={}))[p]=(S.used[p]||0)+1;if(p==='mend'){const n=Math.min(4,x.max-x.hp);x.hp+=n;ev.push({k:'fix',id:x.id,n,hp:x.hp})}
 if(p==='para'){const u=mk(S,['rifles',col(h),row(h)],0);u.moved=u.acted=1;u.mv=0;S.units.push(u);ev.push({k:'para',id:u.id})}
 if(p==='smoke'){S.smoke=[...new Set([...(S.smoke||[]),h,...NB[h].filter(g=>g>=0)])];ev.push({k:'smoke',hs:S.smoke})}
 if(p==='press'){x.moved=x.acted=0;x.mv=mvOf(S,x);x.ow=x.dig=0;ev.push({k:'press',id:x.id})}
 if(p==='air'){ev.push({k:'air',h});if(x&&!T[x.t].air)hurt(S,x,5,null,ev);for(const g of NB[h]){const y=g>=0&&at(S,g);if(y&&!T[y.t].air)hurt(S,y,2,null,ev)}}return ev}
// Field repairs and Mender, when a side's turn begins
function redTurn(S,side){for(const u of live(S,side)){if(tr(u,'h'))u.hp=Math.min(u.max,u.hp+2);if(tr(u,'m'))for(const g of NB[u.h]){const x=g>=0&&at(S,g);if(x&&x.side===side)x.hp=Math.min(x.max,x.hp+1)}}}
// Telegraphed shelling: marked at the end of the enemy turn, lands when their next turn begins.
function mark(S){const M=MIS[S.m];S.marks=[];if(M.def&&(S.wv<4||S.wv%2||!live(S,1).length))return;const n=S.d<0?Math.min(1,M.bar||0):M.bar||0;if(M.goal==='kill'&&!live(S,1).some(u=>isBoss(M,u.t)))return;const us=live(S,0);
 for(let i=0;i<n;i++){let b=-1,bs=0;for(let h=0;h<N;h++){if(S.marks.some(m=>dist(m,h)<3))continue;let s=0;for(const g of[h,...NB[h]]){const x=g>=0&&at(S,g);if(x&&!T[x.t].air)s+=x.side?-9:T[x.t].v*(g===h?1.3:1)+(T[x.t].mv<5?2:0)}if(s>bs){bs=s;b=h}}if(b>=0)S.marks.push(b)}}
const startMv=(S,u)=>{const m=mvOf(S,u);if(!u.pin)return m;u.pin=0;return m>>1};
function endPlayer(S){const M=MIS[S.m],ev=[];for(const u of live(S,1)){delete u.spot;if(u.tc)u.tc--}for(const u of live(S,0))if(T[u.t].foot&&!u.acted&&!u.moved)u.dig=1;
 if((M.goal==='hold'||M.goal==='endless')&&Object.values(S.flags).every(f=>f===1)){S.over={win:0,why:(M.def?'The flag fell. ':'')+'They held '+(Object.keys(S.flags).length>1?'every flag':'the village flag')+' when your turn ended.'};return ev}
 S.side=1;for(const u of live(S,1)){if(T[u.t].foot&&has(S,'medic',1)&&u.hp<u.max)u.hp++;if(S.duel&&T[u.t].foot&&!u.moved&&!u.acted&&S.turn>1)u.dig=1;else u.dig=0;u.moved=u.acted=u.ow=0;u.mv=startMv(S,u);if(u.cd)u.cd--}redTurn(S,1);ev.push(...riseUp(S,1));
 for(const m of S.marks){ev.push({k:'shell',h:m});for(const g of[m,...NB[m]]){const x=g>=0&&at(S,g);if(x&&!S.over&&!T[x.t].air)hurt(S,x,(g===m?5:3)-(x.side?0:ez('shell',S.d))-(!x.side&&has(S,'net')?2:0),null,ev)}}S.marks=[];
 if(M.def&&!S.over&&waveDue(S)){S.drop=null;ev.push(...sendWave(S))}const w=M.def?null:M.goal==='endless'?horde(S):waves(S.m,S.d,S.turn);if(w&&!S.over)for(const a of w){let h=id(a[1],a[2]);if(at(S,h)){h=[1,2,3].flatMap(d=>RING[h][d]).find(g=>!at(S,g)&&(TER[ch(S,g)][T[a[0]].foot?1:2]>0)&&(col(g)>12||row(g)<3||row(g)>9))}if(h===undefined)continue;const u=mk(S,[a[0],col(h),row(h)],1);u.face=col(h)>12?3:row(h)<3?1:5;S.units.push(u);ev.push({k:'spawn',id:u.id})}
 return ev}
function endEnemy(S){const ev=endEnemy0(S);return S.over?[]:riseUp(S,0)}
function endEnemy0(S){const M=MIS[S.m];S.side=0;S.turn++;S.smoke=[];S.cp=S.duel?0:Math.min(6,S.cp+1);for(const u of live(S,0)){u.moved=u.acted=u.ow=0;u.mv=startMv(S,u);if(u.cd)u.cd--;if(u.tc)u.tc--;delete u.spot;delete u.dash;if(T[u.t].foot&&has(S,'medic')&&u.hp<u.max)u.hp++}redTurn(S,0);
 if(S.over)return;if(routed(S))S.over={win:1,why:M.won};else if(M.goal==='capture'&&Object.values(S.flags).every(f=>f===0))S.over={win:1,why:M.won};
 else if(M.duel){if(S.turn>limit(S.m,S.d)){const a=kept(S,0),b=kept(S,1),t=x=>Math.round(x*100)+'%';S.over=a>b?{win:1,why:`Time is up. You kept ${t(a)} of your army, they kept ${t(b)}.`}:{win:0,why:`Time is up. They kept ${t(b)} of their army, you kept ${t(a)}.`}}}
 else if(M.goal==='hold'&&S.turn>limit(S.m,S.d)&&Object.values(S.flags).some(f=>f===0))S.over={win:1,why:M.won};
 else if(M.goal!=='hold'&&M.goal!=='endless'&&S.turn>limit(S.m,S.d))S.over=M.goal==='escort'&&S.out>=M.need?{win:1,why:M.won}:{win:0,why:'You ran out of time.'};
 if(!S.over){S.units=S.units.filter(u=>u.hp>0);mark(S)}}
// ===== LIVE BATTLES between two people. Both games hold the same battle, each with its own player as side 0, and only the orders travel.
// seat: 0 for the one who sent the challenge, 1 for the other. Nothing here is random, so the same orders always give the same battle =====
const pvKey=m=>typeof m==='string'&&/^sk\|duel\|\d\|\d{1,4}\|0$/.test(m);
function pvStart(m,a,b,seat){const S=start(m,0,{army:a.army,lv:a.lv,fit:a.fit,bl:a.bl,rd:a.rd,foe:{army:b.army,lv:b.lv,fit:b.fit,bl:b.bl,rd:b.rd,who:{}}});S.seat=0;S.smk=[[],[]];S.first=S.side=MIS[m].seed&1;
 if(seat){for(const u of S.units)u.side^=1;S.seat=1;S.side^=1;S.first^=1;[S.duel.hp1,S.duel.hp2]=[S.duel.hp2,S.duel.hp1]}return S}
// the same end of turn for both sides, unlike endPlayer and endEnemy
function pvEnd(S){const s=S.side,n=1-s,ev=[];for(const u of live(S,s)){if(T[u.t].foot&&!u.acted&&!u.moved)u.dig=1}
 S.side=n;if(n===S.first)S.turn++;S.smk[n]=[];S.smoke=[...new Set([...S.smk[0],...S.smk[1]])].sort((a,b)=>a-b);
 for(const u of live(S,n)){delete u.spot;delete u.dash;u.moved=u.acted=u.ow=0;u.mv=startMv(S,u);if(u.cd)u.cd--;if(u.tc)u.tc--}redTurn(S,n);
 if(S.turn>limit(S.m,S.d)){const a=kept(S,0),b=kept(S,1),t=x=>Math.round(x*100)+'%';S.over=a===b?{win:0,draw:1,why:`Time is up, and you both kept ${t(a)} of your army.`}:{win:a>b?1:0,why:`Time is up. You kept ${t(a)} of your army, they kept ${t(b)}.`};return ev}
 S.units=S.units.filter(u=>u.hp>0);ev.push(...riseUp(S,n));return ev}
// one order, as [kind, unit, target]. Gives what happened, or null if the rules don't allow it
function pvAct(S,a){if(S.over||!Array.isArray(a))return null;const[k,i,x]=a;if(k==='e')return pvEnd(S);const u=live(S,S.side).find(q=>q.id===i);if(!u)return null;const q=S.units.find(z=>z.id===x&&z.hp>0);
 if(k==='m'){if(u.acted&&!(runs(u)||u.dash))return null;const rc=reach(S,u);return Object.hasOwn(rc,x)&&!rc[x].pass&&x!==u.h?move(S,u,x,rc).ev:null}
 if(u.acted)return null;
 if(k==='a')return q&&targets(S,u).includes(q)?attack(S,u,q):null;
 if(k==='t'){const t=tacOf(u.t),o=tacT(S,u);if(t==='dash')return o.hexes.length?tactic(S,u):null;if(t==='smoke'||t==='drop')return o.hexes.includes(x)?tactic(S,u,null,x):null;return q&&o.units.includes(q)?tactic(S,u,q):null}
 if(k==='f'){if(!(x>=0&&x<6))return null;u.face=x;return[{k:'face',id:u.id,face:x}]}
 if(k==='o')return T[u.t].mute?null:watch(S,u);
 if(k==='n')return minable(S,u).includes(x)?layMine(S,u,x):null;
 if(k==='r')return q&&fixable(S,u).includes(q)?repair(S,u,q):null;return null}
// a short fingerprint of the battle, the same from both seats
function pvHash(S){const z=S.seat|0,L=['side','h','face','hp','max','mv','moved','acted','ow','dig','cd','tc','pin','spot','dash','vet','ls'],j=JSON.stringify([S.turn,S.side^z,S.smoke,S.mines.map(m=>[m.h,m.s^z]),(S.graves||[]).map(g=>[g.id,g.h,g.n]),live(S,0).concat(live(S,1)).sort((a,b)=>a.id-b.id).map(u=>[u.id,u.t,...L.map(k=>k==='side'?u.side^z:u[k]|0),u.rd||''])]);let h=2166136261;for(let i=0;i<j.length;i++)h=Math.imul(h^j.charCodeAt(i),16777619)>>>0;return h.toString(36)}
// ===== Random battles. The key "sk|goal|mood|seed" always rebuilds the same map and enemy =====
const DUELT=18; // turns in a duel; after that the side that kept more of its army wins
// how strong an army is, with its stars, Tank Works and upgrades
const armyPower=o=>Math.round(o.army.reduce((s,t,i)=>s+T[t].v*(1+.04*((o.lv||[])[i]|0)+.07*((o.bl||[])[i]|0)+.14*redN((o.rd||[])[i]))*(T[t].tank?1+.05*(o.tk||0):1)+fitClean(t,(o.fit||[])[i]).reduce((a,x)=>a+FV[x],0),0)*(1+.012*(o.up||[]).length)*10);
const kept=(S,s)=>live(S,s).filter(u=>!u.drop).reduce((a,u)=>a+u.hp,0)/Math.max(1,s?S.duel.hp2:S.duel.hp1);
// a rival's army lines up on the far side, the same way yours does on this one
function deployFoe(S,o){const c=id(14,5);o.army.slice(0,MAXA).forEach((t,i)=>{const h=[...Array(N).keys()].filter(h=>free(S,h)&&col(h)>10&&ch(S,h)!=='F').sort((a,b)=>dist(a,c)-dist(b,c))[0];if(h===undefined)return;const u=mk(S,[t,col(h),row(h)],1),l=Math.min(LVMAX,(o.lv||[])[i]|0);S.units.push(redOn(S,fitOn(S,ascOn(star(S,u,l),(o.bl||[])[i]),(o.fit||[])[i]),(o.rd||[])[i]))})}
// ===== Endless: protect the flag from numbered waves. The key "sk|endless|mood|seed|army strength|d" =====
// S.wv: the wave on the field, S.wt: the turn it came, S.drop: three supply drops to choose from
const EDGE=[[],[],[],[]];for(let h=0;h<N;h++){const c=col(h),r=row(h);if(c===16&&r>1&&r<10)EDGE[0].push(h);if(r===0&&c>2&&c<14)EDGE[1].push(h);if(r===11&&c>2&&c<14)EDGE[2].push(h);if(c===0&&r>1&&r<10)EDGE[3].push(h)}
const SIDES=['east','north','south','west'],WGAP=3,isDef=S=>!!MIS[S.m].def;
const WPOOL=[[1,'rifles recon small mg bike jeep pz2 r35'],[2,'at tank lmort carrier'],[3,'flame sniper scout half zook'],[5,'td sherman stug mortar strike puma'],[7,'heavy pz4 chief rocket big hmg'],[9,'panther gunship churchill twin rtank'],[12,'pershing jumbo hunter lance rocketh is2'],[16,'is3 storm stealth titan']];
const GIANTS=['titan','mammoth','behemoth','skyfort','karl','rail'];
const WTUNE=/*W*/{base:[.11,.2,.28],step:[.031,.052,.072]}/*X*/;
const wrnd=(S,k)=>{let q=(MIS[S.m].seed*131+k*7919+17)%2147483646+1;for(let i=0;i<3;i++)q=q*16807%2147483647;return()=>(q=q*16807%2147483647)/2147483647};
// what a wave is made of: units and the hexes they arrive on. The same map always sends the same waves
function waveOf(S,n){const rn=wrnd(S,n),big=n%5===0,all=[0];if(n>=3)all.push(1+(MIS[S.m].seed&1));if(n>=6)all.push(2-(MIS[S.m].seed&1));if(n>=9)all.push(3);
 const from=big||n<3?all:all.filter((_,i)=>all.length<3||i!==(n+MIS[S.m].seed)%all.length),M=Math.max(45,Math.sqrt(MIS[S.m].n*95)),k=S.d+1;let b=Math.max(6,M*(WTUNE.base[k]+WTUNE.step[k]*(n-1)));const o=[];
 if(big){const G=GIANTS[Math.min(GIANTS.length-1,n/5-1)];o.push(G);b*=.75}
 else if(n>=14&&b>=T.rail.v*1.3&&rn()<.25){o.push('rail');b-=T.rail.v}// now and then a railgun tank turns up between the giants
 const all0=WPOOL.filter(w=>w[0]<=n+k*2).flatMap(w=>w[1].split(' ')).filter(t=>T[t]),L=all0.filter(t=>T[t].v>=Math.min(Math.max(...all0.map(t=>T[t].v))*.6,b/10));let g=0;while(b>=2.5&&o.length<9&&g++<60){const t=L[rn()*L.length|0];if(T[t].v>b+1||T[t].v>M*.35||o.filter(x=>x===t).length>2)continue;o.push(t);b-=T[t].v}
 return{n,big,from,units:o.map((t,i)=>{const E1=EDGE[from[i%from.length]];return[t,E1[rn()*E1.length|0]]})}}
const waveDue=S=>S.wv>0&&(!live(S,1).length||S.turn-S.wt>=WGAP);
const waveIn=S=>!live(S,1).length?0:Math.max(0,WGAP-(S.turn-S.wt));
function placeWave(S,n){const W=waveOf(S,n),out=[],used=new Set(),f=field(S,flags(S.m),0);for(const[t,h0]of W.units){if(live(S,1).length+out.length>=18)break;const ok=h=>!used.has(h)&&!at(S,h)&&!(h in S.flags)&&(T[t].air||f[h]<90&&TER[ch(S,h)][T[t].foot?1:2]>0)&&(col(h)<2||col(h)>14||row(h)<2||row(h)>9);const h=[h0,...[1,2,3,4].flatMap(d=>RING[h0][d]||[])].find(ok);if(h===undefined)continue;used.add(h);out.push([t,h])}return{...W,units:out}}
function sendWave(S){const W=placeWave(S,S.wv+1),ev=[{k:'wave',n:S.wv+1,from:W.from,big:W.big}];S.wv++;S.wt=S.turn;for(const[t,h]of W.units){const u=mk(S,[t,col(h),row(h)],1);const fl=flags(S.m)[0];u.face=dirTo(h,fl);S.units.push(u);ev.push({k:'spawn',id:u.id})}return ev}
// supply drops: clear every enemy off the map to earn one. They last until the battle ends
const DROPS={heal:['Field repairs','Every unit gets back up to 6 health.'],unit:['Reinforcements',''],atk:['Better shells','All your units do 1 more damage.'],hp:['Extra armour','All your units get 3 more health.'],cp:['Radio line','Command points filled to 6.'],mines:['Minefield','Four mines are laid around the flag.']};
const HELP=['tank','mg','sherman','heavy','zook','panther','flak','jumbo','churchill','hunter'];
const dropUnit=S=>HELP[Math.min(HELP.length-1,(S.wv/3|0)+(wrnd(S,S.wv+500)()*4|0))];
function offer(S){const rn=wrnd(S,S.wv+900),us=live(S,0),hurtN=us.reduce((a,u)=>a+Math.min(6,u.max-u.hp),0),L=Object.keys(DROPS).filter(k=>k==='heal'?hurtN>3:k==='unit'?us.length<13:k==='atk'?(S.bAtk||0)<3:k==='cp'?S.cp<4:k==='mines'?S.mines.length<9:true),o=[];while(o.length<3&&L.length)o.push(L.splice(rn()*L.length|0,1)[0]);if(hurtN>12&&!o.includes('heal'))o[2]='heal';return o}
const dropText=(S,k)=>k==='unit'?['Reinforcements',`One ${T[dropUnit(S)].n} joins you for this battle.`]:DROPS[k];
function takeDrop(S,k){if(!S.drop||!S.drop.includes(k))return[];S.drop=null;const ev=[],fl=flags(S.m)[0];
 if(k==='heal')for(const u of live(S,0)){const n=Math.min(6,u.max-u.hp);if(n>0){u.hp+=n;ev.push({k:'fix',id:u.id,n,hp:u.hp})}}
 if(k==='hp')for(const u of live(S,0)){u.max+=3;u.hp+=3;ev.push({k:'plate',id:u.id,hp:u.hp,max:u.max})}
 if(k==='atk')S.bAtk=(S.bAtk||0)+1;if(k==='cp')S.cp=6;
 if(k==='unit'){const t=dropUnit(S),h=[1,2,3,4].flatMap(d=>RING[fl][d]||[]).find(h=>free(S,h)&&TER[ch(S,h)][T[t].foot?1:2]>0);if(h!==undefined){const u=mk(S,[t,col(h),row(h)],0);S.units.push(u);ev.push({k:'spawn',id:u.id})}}
 if(k==='mines'){const rn=wrnd(S,S.wv+300),L=[2,3].flatMap(d=>RING[fl][d]||[]).filter(h=>free(S,h)&&!S.mines.some(m=>m.h===h));for(let i=0;i<4&&L.length;i++)S.mines.push({h:L.splice(rn()*L.length|0,1)[0],s:0})}
 return ev}
// how many waves the flag has outlasted
// supply for an Endless run: 1 for every 2 waves on Normal, 1 a wave on Hard, 2 a wave on Merciless
const wavePay=(w,d)=>d<0?Math.min(7,w/3|0):Math.min(d>0?14:10,w*(d+1)*2/3|0);
const heldWaves=S=>Math.max(0,(S.wv||1)-1+(live(S,1).length?0:1));
function ensure(m){if(MIS[m]||typeof m!=='string')return MIS[m];const[,goal,mood,seed,n,df]=m.split('|'),def=goal==='endless'&&!!df;let q=(+seed||1)%2147483646+1;const rn=()=>(q=q*16807%2147483647)/2147483647,ri=n=>rn()*n|0;let g,fl;
 for(let tr=0;tr<60;tr++){g=Array.from({length:R},()=>Array(C).fill('.'));const set=(c,r,k)=>{if(c>=0&&r>=0&&c<C&&r<R)g[r][c]=k};
  const clump=(k,n,sz)=>{for(let i=0;i<n;i++){let h=id(ri(C),ri(R));for(let j=0;j<sz;j++){if(g[row(h)][col(h)]==='.')set(col(h),row(h),k);const o=NB[h].filter(x=>x>=0);h=o[ri(o.length)]}}};
  clump('f',7+ri(3),4+ri(3));clump('h',4+ri(2),3+ri(3));for(const[c,r]of[[0,0],[16,0],[0,11],[16,11]]){const h=id(c,r);set(c,r,'M');for(const x of(RING[h][1]||[]))set(col(x),row(x),'M');for(const x of(RING[h][2]||[]))if(rn()<.5)set(col(x),row(x),'M')}
  const river=!def&&rn()<.6,fords=[];if(river){let h=id(7+ri(3),0);const p=[h];while(row(h)<R-1){const o=[NB[h][1],NB[h][2]].filter(x=>x>=0&&col(x)>5&&col(x)<12);h=o[ri(o.length)]??NB[h][1];p.push(h)}p.forEach(x=>set(col(x),row(x),'w'));fords.push(2+ri(2),8+ri(2));for(const f of fords)set(col(p[f]),row(p[f]),'F')}
  let r=4+ri(3),h=id(0,r);for(let i=0;i<40&&h>=0;i++){const k=g[row(h)][col(h)];set(col(h),row(h),k==='w'||k==='F'?'b':'r');const o=NB[h],w=rn();h=k==='w'||k==='F'||w<.62?o[0]:(row(h)<4||(w<.81&&row(h)<8))?o[1]:o[5]}
  fl=[];const spots=goal==='capture'?[[11+ri(3),1+ri(3)],[11+ri(3),8+ri(3)]]:goal==='kill'||goal==='duel'?[]:def?[[7+ri(2),5+ri(2)]]:[[4+ri(2),5+ri(2)]];
  for(const[c,r]of spots){set(c,r,'O');fl.push(id(c,r));for(const x of NB[id(c,r)])if(g[row(x)][col(x)]!=='r'&&rn()<.55)set(col(x),row(x),'t')}
  for(let i=0;i<2;i++){const x=id(3+ri(11),2+ri(8));if('.f'.includes(g[row(x)][col(x)])){set(col(x),row(x),'t');for(const y of NB[x])if(g[row(y)][col(y)]==='.'&&rn()<.35)set(col(y),row(y),'t')}}
  const s0={smoke:[],m:'_t',units:[]};MIS._t={map:g.map(x=>x.join(''))};const f=field(s0,[id(2,6),id(2,5),id(1,5)].filter(x=>TER[ch(s0,x)][2]),0);let open=0;for(let x=0;x<N;x++)if(col(x)>11&&f[x]<90)open++;if(open>30&&fl.every(x=>f[x]<90)&&f[id(13,5)]<90&&(!def||[0,1,2,3].every(k=>EDGE[k].filter(x=>f[x]<90).length>3)))break}
 const map=MIS._t.map;delete MIS._t;if(def)return MIS[m]={n:+n||60,name:'Endless',sk:1,def:1,goal,mood:+mood,limit:999,obj:'Protect your flag',won:'',boss:'',map,us:[],them:[],waves:{},bar:1,res:0,seed:+seed,brief:'The flag is in the middle of the map and they want it. They come in waves, from more and more sides, and every wave is stronger than the last.'};if(goal==='duel')return MIS[m]={n:0,name:'Duel',sk:1,duel:1,goal:'rout',mood:+mood,limit:DUELT,obj:'Destroy their army',won:'Their army is beaten.',boss:'colossus',map,us:[],them:[],waves:{},bar:0,res:0,seed:+seed,brief:''};const s0={m:'_u',units:[]};MIS._u={map};const them=[],used=new Set(fl.length&&goal!=='capture'?fl:[]);const put=(t,h,hold)=>{const c=[h,...[1,2,3,4].flatMap(d=>RING[h][d]||[])].find(x=>TER[ch(s0,x)][2]>0&&!used.has(x)&&col(x)>8);if(c!==undefined){used.add(c);them.push([t,col(c),row(c),hold?1:0])}};
 let bud=goal==='hold'||goal==='endless'?26:goal==='kill'?26:36;if(goal==='kill')put('colossus',id(13,5));for(const f of goal==='capture'?fl:[]){put('rifles',f,1);bud-=3}const pool=['rifles','rifles','tank','tank','recon','at','how','sniper','flame','td','rocket','bunker'].filter(t=>goal!=='hold'&&goal!=='endless'||t!=='bunker');let guard=0;while(bud>=3&&guard++<50){const t=pool[ri(pool.length)];if(T[t].v>bud+1||(t==='rocket'||t==='how')&&them.some(x=>x[0]===t))continue;put(t,id(goal==='hold'||goal==='endless'?12+ri(4):10+ri(6),1+ri(10)),t==='bunker'||(goal==='capture'&&rn()<.4));bud-=T[t].v}delete MIS._u;
 const waves={};if(goal==='hold')for(let t=2;t<8;t++)waves[t]=pick(rn,6+t*1.0,t);else if(goal!=='endless')for(const t of[4,7])waves[t]=pick(rn,9,t);
 const TX={capture:['Hold both flags through an enemy turn','Both flags held.',12],hold:['Keep the flag for 8 turns','You held.',8],kill:['Destroy the T-35','The T-35 is down.',13],endless:['Keep the flag. They never stop coming.','',99]}[goal];
 return MIS[m]={n:+n||0,name:goal==='endless'?'Last stand':'Skirmish',sk:1,goal,mood:+mood,limit:TX[2],obj:TX[0],won:TX[1],boss:'colossus',map,us:[],them,waves,bar:goal==='capture'?0:1,res:0,seed:+seed,brief:goal==='endless'?'No relief is coming. Every turn the attack grows. See how long the flag stays up.':'Ground nobody has fought over yet. Your army, your plan.'}}
function pick(rn,b,t){const o=[];const L=['rifles','rifles','tank','recon','at','flame','sniper','tank'];if(t>4)L.push('td','heavy');let g=0;while(b>=3&&g++<30){const k=L[rn()*L.length|0];if(T[k].v>b+1)continue;b-=T[k].v;o.push([k,16,3+(rn()*6|0)])}return o}
function horde(S){let q=(MIS[S.m].seed*31+S.turn*7919)%2147483646+1;const rn=()=>(q=q*16807%2147483647)/2147483647;return pick(rn,3+(6+S.turn*1.35)*force(S.m,S.d)*.8,S.turn).map((a,i)=>[flyIn(Math.min(45,3+S.turn*2),swap(S.m,S.d,a[0]),i+S.turn),a[1],a[2]])}
// ===== AI: scores every legal move+attack for every unit, plays the best one, re-reads the board, repeats =====
function threat(S,by){const m=[0,1,2,3].map(()=>new Float32Array(N));for(const e of live(S,by)){const A=T[e.t],seen=new Set(),st=A.ind&&!A.nimble||A.set?[e.h]:Object.entries(reach(S,e,1)).filter(x=>!x[1].pass).map(x=>+x[0]);for(const f of st)for(let d=A.r[0];d<=maxR(S,e)+1;d++)for(const g of RING[f][d]||[])if(!seen.has(g)&&canHit(S,e,f,g,false)){seen.add(g);for(let i=0;i<3;i++)m[i][g]+=A.atk[i];if(!A.ind)m[3][g]+=AA[e.t]||1}}return m}
function field(S,goals,foot){const f=new Float32Array(N).fill(99);const q=[...goals];q.forEach(g=>f[g]=0);while(q.length){const h=q.shift();for(const g of NB[h]){if(g<0)continue;const c=TER[ch(S,g)],w=(foot?c[1]:c[2]);if(!w)continue;if(f[h]+w<f[g]){f[g]=f[h]+w;q.push(g)}}}return f}
function aiStep(S,side){const M=MIS[S.m],mine=live(S,side),foe=live(S,1-side);if(S.over||!foe.length)return null;const pool=mine.filter(u=>!u.done);if(!pool.length){mine.forEach(u=>delete u.done);return null}
 const dropC={},drops=u=>u.id in dropC?dropC[u.id]:dropC[u.id]=bestDrop(u);
 // where paratroops do the most good: on a flag, or beside guns and soft targets, and out of the enemy's sight
 const bestDrop=u=>{let b=null;const n=foe.length;for(const h of tacT(S,u).hexes){let s=9-thr[0][h]*.55;if(h in S.flags)s+=S.flags[h]!==side?13:M.goal==='hold'||M.goal==='endless'?5:2;for(const e of foe){const d=dist(e.h,h);if(d<=2&&!T[e.t].air)s+=(T[e.t].ind?4:T[e.t].cls==='soft'?1.6:.3)}for(const f in S.flags)s-=dist(+f,h)*(S.flags[f]!==side||side?.35:.12);if(!n)s-=3;if(!b||s>b[1])b=[h,s]}return b?[b[0],Math.max(6,b[1])]:null};
 // the enemy goes after your Commander wherever he is
 const PR=side?foe.filter(e=>T[e.t].one):[],prey=PR.length?PR:null;
 const tacOn=foeTac(S),thr=threat(S,1-side),fl=Object.keys(S.flags).map(Number);
 let goals;if(M.goal==='hold'||M.goal==='endless')goals=fl;else if(M.goal==='escort')goals=side?foe.filter(e=>e.t==='supply').map(e=>e.h):foe.map(e=>e.h);else if(M.goal==='capture')goals=side?fl.filter(f=>S.flags[f]===0).concat(foe.map(e=>e.h)):(fl.some(f=>S.flags[f])?fl.filter(f=>S.flags[f]):fl);else goals=side?foe.map(e=>e.h):foe.filter(e=>isBoss(M,e.t)).map(e=>e.h);if(!goals.length)goals=foe.map(e=>e.h);
 const FX=M.goal==='escort'&&!side?field(S,fl,0):null;const FF=field(S,goals,1),FV=field(S,goals,0),RC=new Map(pool.map(u=>[u,reach(S,u)]));
 const AG=M.goal==='escort'&&side?goals:foe.map(e=>e.h),FA=mine.some(u=>T[u.t].air)?Float32Array.from({length:N},(_,h)=>2*Math.min(...AG.map(g=>dist(g,h)))):null;
 // how much damage could the rest of the side still pile on each foe (for kill planning)
 const pot={},potBy={};for(const e of foe){pot[e.id]=0;for(const u of pool){if(u.acted)continue;const rc=RC.get(u);let ok=0;if(T[u.t].ind&&!T[u.t].nimble||T[u.t].set)ok=!u.moved&&canHit(S,u,u.h,e.h,!!T[e.t].air);else for(const h in rc)if(!rc[h].pass&&canHit(S,u,+h,e.h,!!T[e.t].air)){ok=1;break}if(ok){const n=atkOf(u.t,T[e.t].cls);pot[e.id]+=n;potBy[u.id+'_'+e.id]=n}}}
 let best=null;
 for(const u of pool){const A=T[u.t],rc=RC.get(u),ci=CI[A.cls],F=A.air?FA:A.foot?FF:FV,frag=u.hp/u.max;
  const asleep=u.hold&&S.turn<5&&!foe.some(e=>dist(e.h,u.h)<=5)&&side;
  for(const hs in rc){const h=+hs;if(rc[h].pass)continue;const stay=h===u.h;if(asleep&&!stay)continue;
   const cov=A.air?0:TER[ch(S,h)][3],t=Math.max(0,thr[ci][h]-cov*1.5-(A.arm*1.2)),risk=Math.min(1.3,t/u.hp);
   let ps=-risk*A.v*(side?.42:.9)+cov*.5+elev(S,h)*.7;
   if(A.one&&!(h in S.flags)){const dn=foe.reduce((a,e)=>Math.min(a,dist(e.h,h)),9);ps+=Math.min(dn,7)*1.3}const w=u.hold?.15:(A.one?.04:A.ind||A.fix||A.set?.25:u.t==='at'?.3:.55);ps-=u.t==='supply'?FX[h]*(S.turn<4?.12:2):F[h]*w*(A.ind&&F[h]<7?-1:1);
   if(prey&&!u.hold&&!A.fix&&!A.no&&u.t!=='supply'){const pd=Math.min(...prey.map(p=>dist(p.h,h)));ps-=Math.max(0,pd-Math.max(1,A.r[1]-1))*.8}
   if(S.marks.some(m=>dist(m,h)<=1)&&!side)ps-=A.v*1.2;
   if(A.air&&h in S.flags&&(M.goal==='escort'||M.goal==='kill'))ps-=side?14:2;else if(h in S.flags&&M.goal==='escort'){if(u.t!=='supply')ps-=12;else ps+=20}else if(h in S.flags){ps+=M.goal==='hold'||M.goal==='endless'?(side?16:M.def?15:3):(S.flags[h]!==side?9:side?2:7);if(M.goal==='capture'&&!side&&S.turn>2)ps+=4}
   if(!stay){const k=owRisk(S,u,path(rc,h));if(k>=u.hp)continue;ps-=k/u.hp*A.v}
   let bs=ps-.5,bt=null,kind='wait',tq=null;const tk1=side&&!tacOn&&tacOf(u.t)!=='drop'?null:tacOf(u.t),tr=tk1&&!u.tc&&!u.cd&&!u.acted?tk1:null;
   if(!u.acted){for(const e of targets(S,u,h)){const p=preview(S,u,e,h),D=T[e.t],n=Math.min(p.n,e.hp);let s=ps+n/e.max*D.v*2.2+n*.35;
     if(p.kill)s+=D.v*1.5+3;else if(pot[e.id]-(potBy[u.id+'_'+e.id]||0)+p.n>=e.hp)s+=D.v*.7;
     if(p.par&&FLAMES.has(u.t))s+=4;/* flamethrowers never learn */else if(p.dies)s-=A.v*2;else s-=p.counter/u.hp*A.v*.8;if(e.h in S.flags)s+=M.goal==='escort'?12:4;if(A.ind||A.splash)for(const g of NB[e.h]){const x=g>=0&&at(S,g);if(x&&x.side!==side&&(A.burst||!T[x.t].air))s+=A.burst?Math.min(x.hp,A.splash)*(x.hp<=A.splash?1.6:.8):2}
     if(side&&T[e.t].one)s+=16+n*2;if(isBoss(M,e.t))s+=n*1.2;if(s>bs){bs=s;bt=e;kind='atk';tq=null}
     if(tr==='aim'&&stay&&!u.moved){const q=preview(S,u,e,h,tr),m=Math.min(q.n,e.hp);let v=ps+m/e.max*D.v*2.2+m*.35+(e.h in S.flags?4:0)+(isBoss(M,e.t)?m*1.2:0)+(side&&D.one?16+m*2:0)-1;if(q.kill)v+=D.v*1.5+3;if(q.dies)v-=A.v*2;else v-=q.counter/u.hp*A.v*.8;if(v>bs){bs=v;bt=e;kind='atk';tq=tr}}}
    if(tr==='lunge')for(const e of tacT(S,u,h).units){const q=preview(S,u,e,h,tr),D=T[e.t],m=Math.min(q.n,e.hp),v=ps+m/e.max*D.v*2.2+m*.35+(q.kill?D.v*1.5+3:0)+(e.h in S.flags?4:0)-1+lungeHits(S,u,e,h).reduce((s,o)=>s+Math.min(o.n,o.u.hp)/o.u.max*T[o.u.t].v*2.2+(o.kill?T[o.u.t].v*1.5:0),0);if(v>bs){bs=v;bt=e;kind='atk';tq=tr}}
    if(A.fix)for(const x of fixable(S,u,h)){const s=ps+Math.min(4,x.max-x.hp)*T[x.t].v*.25;if(s>bs){bs=s;bt=x;kind='fix'}}}
   if(tr==='drop'&&drops(u)){const s=ps+drops(u)[1];if(s>bs){bs=s;bt=null;kind='drop'}}
   if(!best||bs>best.s)best={s:bs,u,h,bt,kind,rc,tq}}}
 if(!best){pool.forEach(u=>u.done=1);return[]}
 const{u,h,bt,kind,rc,tq}=best;let ev=[];if(h!==u.h)ev=move(S,u,h,rc).ev;u.done=1;
 if(u.hp>0&&!S.over){if(kind==='drop'){const d=bestDrop(u);if(d)ev=ev.concat(tactic(S,u,null,d[0]))}else if(kind==='atk'&&bt.hp>0){ev=ev.concat(tq?tactic(S,u,bt):attack(S,u,bt));if(runs(u)&&u.hp>0&&u.mv>1&&!u.again){u.again=1;delete u.done}}
  else if(kind==='fix')ev=ev.concat(repair(S,u,bt));
  else if(!u.acted){const n=foe.reduce((a,e)=>dist(e.h,u.h)<dist(a.h,u.h)?e:a);u.face=dirTo(u.h,n.h);ev.push({k:'face',id:u.id,face:u.face});ev=ev.concat(watch(S,u))}}
 if(u.done)delete u.again;return ev}
return{FLAMES,lungeHits,TRAIT,trOk,redCost,redSum,redN,redHp,redD,redM,redR,redClean,runs,ASCMAX,ascCost,ascSum,ascHp,ascD,starBase,starCap,starMin,FKIND,FGRP,FNAME,FSELL,fitG,fitR,fitD,fitH,fitM,fitA,fitOk,fitClean,fitText,fitOn,rollAtt,mvOf,lvMv,star,ELITE,eCache,elite,wavePay,DROPMAX,dropRoom,EASE,dropUnit,isDef,waveOf,waveIn,waveDue,offer,dropText,takeDrop,heldWaves,SIDES,WTUNE,RAR,RARS,rarOf,SCRAP,CRATE,rollCrate,foeAtk,whyNot,splashOn,planted,maxR,armyPower,DUELT,kept,GONE,TAC,tacOf,tacT,tactic,arrivals,foeTac,OLD,LVMAX,STARLV,starCost,lvCost,lvHp,lvD,hasAir,tier,CI,MK,tkD,AA,might,size,ez,TK,isBoss,MAXA,START,SHOP,foes,waves,force,FORCE,FSK,free,ensure,UP,has,deploy,canPow,minable,layMine,limit,C,R,N,S3,T,TER,P,MIS,id,col,row,pos,NB,dist,dirTo,ch,elev,at,live,los,canHit,dmg,preview,reach,path,owRisk,owCover,start,move,attack,targets,watch,fixable,repair,power,endPlayer,endEnemy,aiStep,threat,mark,pvKey,pvStart,pvEnd,pvAct,pvHash}
})();
