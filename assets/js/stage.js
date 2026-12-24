/* MateCheck • Paper theatre. World units: a 1280 x 600 proscenium.
   The pose of every element is a function of the playhead. This makes a
   chapter jump, a backwards step and a normal playback frame identical. */
(function (root) {
  'use strict';
  const names = ['shore','royals','sunset','sacrifice','night','dawn','shadow'];
  const {sin,cos,PI,abs} = Math;
  const clamp = x => Math.min(1,Math.max(0,x));
  const ease = x => clamp(x)**2*(3-2*clamp(x));
  const ramp = (t,a,b) => ease((t-a)/(b-a));
  const between = (t,a,b,c,d) => ramp(t,a,b)*(1-ramp(t,c,d));
  let seed = 13;
  const random = () => (seed=seed*16807%2147483647)/2147483647;
  const sparks = Array.from({length:320},()=>[random(),random(),random(),random()]);
  const gold='#ffc96d', cream='#fff6cc', ink='#18091a';

  function create(ctx, art) {
    const c = ctx;
    function path(points) {
      c.beginPath();c.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    }
    function shape(points,fill,stroke,w=1) {
      path(points);
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
    }
    function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function dot(x,y,r,col,ry=r){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,2*PI);c.fill();
    }
    function gradient(x,y,x2,y2,...colors) {
      const g=c.createLinearGradient(x,y,x2,y2);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
    }
    const vertical=(y,z,...cols)=>gradient(0,y,0,z,...cols);
    function glow(x,y,r,color) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
      rect(x-r,y-r,2*r,2*r,g);
    }
    function shine(x,y,r,col) {
      shape([[x,y-r],[x+.15*r,y-.16*r],[x+.7*r,y],[x+.15*r,y+.16*r],
        [x,y+r],[x-.15*r,y+.16*r],[x-.7*r,y],[x-.15*r,y-.16*r]],col);
    }
    function layer(amount,fn){
      if(amount<=0)return;
      c.save();c.globalAlpha*=clamp(amount);fn();c.restore();
    }
    function present(img){return img && img.width && img.height}
    function scenery(name,zoom=1,focus=.5,y=.4){
      const img=art[name];
      if(!present(img))return;
      const w=1280*zoom,h=w*img.height/img.width;
      c.drawImage(img,(1280-w)*focus,(600-h)*y,w,h);
    }
    function jewel(x,y,r,angle=0){
      c.save();c.translate(x,y);c.rotate(angle);
      glow(0,0,r*3,'#ff1f3b66');
      const p=[[0,-r],[.76*r,0],[0,r],[-.76*r,0]];
      shape(p,'#b9092b','#481329',6);shape(p,null,gold,3);
      p.forEach((v,i)=>shape([v,p[(i+1)%4],[-.16*r,-.24*r]],['#ff5672','#9a001a','#5b031e','#ec0139'][i]));
      shine(-r*.21,-r*.35,r*.4,cream);c.restore();
    }
    // A board built in perspective. All contact points and their reflections
    // share a baseline, including the ruby after it has bounced to a stop.
    function floor(warm){
      const width=[91,110,139,187,283,440],y=[395,408,428,460,523,630];
      for(let j=0;j<5;j++)for(let i=-8;i<8;i++){
        const a=width[j],b=width[j+1],v=y[j],z=y[j+1],dark=(i+j)%2;
        const tile=[[640+a*i,v],[640+a*(i+1),v],[640+b*(i+1),z],[640+b*i,z]];
        if(warm<1)shape(tile,dark?'#101c32':'#405a70','#14233a');
        if(warm>0)layer(warm,()=>shape(tile,dark?'#61203b':'#f5c07f','#e0a95e'));
      }
      rect(0,395,1280,206,vertical(395,600,'#170b26ba','#3c001619','#12061b82'));
      rect(0,394,1280,2,warm>.5?'#ffcd88':'#6889a6');
    }
    function royal(q,x,y,h,tilt=0){
      const img=art.royals;
      if(!present(img)){smallPiece('pawn',x,y,h,false);return}
      // Registered sprite bounds in the two-cell 1536 x 1024 atlas.
      const sy=q?42:15,sh=1002-sy,w=h*768/sh;
      c.save();c.translate(x,y);c.rotate(tilt);
      c.drawImage(img,q?768:0,sy,768,sh,-w*(q?366:401)/768,-h,w,h);
      c.restore();
    }
    function contact(x,y,h,q){
      dot(x,y,h*.345,'#10051880',h*.034);dot(x,y,h*.266,'#100415cd',h*.014);
      layer(.19,()=>{c.translate(0,y);c.scale(1,-.65);royal(q,x,0,h)});
    }
    function smallPiece(kind,x,y,h,dark){
      c.save();c.translate(x,y);c.scale(h/100,h/100);
      const outline=dark?'#f4bc68':'#46142a';
      const fill=dark?gradient(-30,0,28,0,'#160b22','#552449','#170c1d','#3f143c'):
        gradient(-32,0,31,0,'#f1b366','#fff9d6','#f7d6a3','#c77637','#ffdb91');
      function block(a){shape(a,fill,outline,2)}
      dot(0,0,42,'#0b021890',5);
      if(kind==='rook'){
        block([[-24,-14],[-18,-66],[-28,-76],[-28,-97],[-16,-97],[-16,-87],[-6,-87],[-6,-97],[6,-97],[6,-87],[16,-87],[16,-97],[28,-97],[28,-76],[18,-66],[24,-14]]);
        rect(-3,-59,6,18,outline);
      }else{
        block([[-24,-14],[-13,-36],[-10,-56],[10,-56],[13,-36],[24,-14]]);
        dot(0,-76,21,outline);dot(0,-76,19,fill);dot(-7,-83,4,cream);
      }
      for(const [k,b,w] of [[-16,8,28],[-8,7,33],[kind==='rook'?-72:-59,7,20]]){
        block([[-w,k],[w,k],[w+1,k+b],[-w-1,k+b]]);
        rect(-w,k+1,2*w,1,gold);
      }
      c.restore();
    }
    function motes(t,color,count,velocity){
      for(let i=0;i<count;i++){
        const [a,b,r,z]=sparks[i],y=558-((b+t*velocity*(.4+z))%1)*570;
        layer(.5+.4*sin(t*2+a*23),()=>shine(a*1280+13*sin(t+b*34),y,1+5*r*r,color));
      }
    }
    function bells(t){
      for(const dir of [-1,1])for(let i=0;i<3;i++){
        const x=640+dir*(448-93*i),y=120+70*(i%2)+i*5;
        c.save(); c.translate(x,-15);
        c.rotate(.08*sin(t*2.7+i+dir)*cos(.7*t+i));rect(-1,0,2,y,'#ffdb99');
        c.translate(0,y);c.scale(1-.18*i,1-.18*i);
        dot(0,0,7,'#963812');dot(0,0,5,gold);
        const metal=gradient(-30,0,32,0,'#602313','#c75f20','#fff2b1','#ffa936','#74310f','#ffe798');
        dot(0,54,8,gold);c.beginPath();c.moveTo(-33,51);c.bezierCurveTo(-14,35,-31,8,0,4);
        c.bezierCurveTo(31,8,14,35,33,51);c.closePath();c.fillStyle=metal;c.fill();c.strokeStyle='#601625';c.lineWidth=3;c.stroke();
        rect(-31,47,62,2,cream);shine(0,29,9,'#8d361d');c.restore();
      }
    }
    function prologue(t){
      scenery('shore',1.22-.16*ease(t/16),.05+.9*ease(t/16),.88-.59*ease(t/16));
      for(let i=0;i<9;i++){
        const x=(t*56+90*i)%1500-90,y=143+sin(i*34)*32+16*cos(t*.5+i*.3),f=7*sin(5*t+i);
        shape([[x-11,y-f],[x-3,y-2],[x,y],[x+5,y-4],[x+11,y-f]],null,'#411936',2.2);
      }
      layer(1-ramp(t,5,7),()=>bells(t));
      motes(t,cream,42,.056);
      // The 64 fields fold up into a board before the courts meet.
      layer(ramp(t,10.7,12),()=>{
        rect(0,0,1280,600,'#1d061f85');
        c.translate(640,302);c.rotate(-.13*(1-ramp(t,12,15)));
        for(let i=0;i<64;i++){
          const x=i%8,y=Math.floor(i/8),s=ramp(t,11.1+(x+y)*.19,11.8+(x+y)*.19);
          const k=(x+y)%2? '#542034':'#ffe0a8';
          rect((x-3.5)*51-24*s,(y-3.5)*51-24*s-112*(1-s),48*s,48*s,k);
        }
      });
    }
    function panels(t){
      const img=art.sacrifice;
      if(!present(img))return;
      const edges=[[-300,-300],[493,283],[886,637],[1600,1600]];
      for(let i=0;i<3;i++){
        const amount=ramp(t,30.78+i*.57,31.21+i*.57);
        if(!amount)continue;
        c.save();const a=edges[i],b=edges[i+1];
        const l=a[0]-4,d=a[1]-4;
        path([[l,0],[b[0]+3,0],[b[1]+3,600],[d,600]]);c.clip();
        rect(0,0,1280,600,'#150810');
        c.translate(0,(1-amount)*(i===1?620:-620));
        c.drawImage(img,0,0,1280,600);
        c.restore();
      }
      if(t>32.3)motes(t,'#fff0b9',68,.23);
    }
    function battle(t){
      scenery('sunset',1+.04*ease((t-16)/14));
      floor(1);
      const advance=ramp(t,26.8,29.35),attack=ramp(t,28.9,31.4);
      const k=460-100*advance,q=713-85*advance;
      const h=244+94*ramp(t,18,21);
      contact(k,488,h,false);contact(q,501,h*.96,true);
      for(let i=0;i<3;i++){
        smallPiece('pawn',141+96*i-125*advance,448,120,false);
        smallPiece('pawn',1012+85*i-76*advance,444,122,true);
      }
      smallPiece('rook',1060-55*ramp(t,16,25)-258*attack,510,268,true);
      royal(false,k,488,h,-.05*advance);
      royal(true,q,501,h*.96,.075*advance);
      motes(t,cream,45,.045);
      if(t>=30.78)panels(t);
      if(t>35.1){
        const u=ramp(t,35.1,39.1);
        layer(u,()=>rect(0,0,1280,600,ink));
        const jump=clamp((t-35.1)/2.55);
        const y=500-abs(sin(jump*PI*3))*(1-jump)**2*295;
        jewel(956-246*jump,y,26,8*jump);
      }
    }
    function storm(t){
      // Exact reversal around 75.7s, with a short zero-velocity hold.
      const dt=abs(t-75.7),v=clamp((dt-.28)/.8),phase=dt<.28?0:dt<1.08?(dt-.28)**2/.8/2:dt-.68;
      for(let i=0;i<sparks.length;i++){
        const [a,b,r,s]=sparks[i],p=(b-phase*(.6+.5*r)+80)%1;
        const y=p*704-76,x=a*1440-.2*y,L=v*(8+27*r);
        const color=t<75.7?'#d8f2ff70':'#fff4c899';
        shape([[x,y],[x+.2*L,y-L]],null,color,.55+1.15*s);
        if(v<.92)dot(x,y,1+r,color);
        if(i<85){
          const k=(b-phase*1.65+140)%1;
          c.strokeStyle='#c3deef55';c.lineWidth=.7;c.beginPath();
          c.ellipse(a*1280,400+r*171,k*19,k*3,0,0,PI*2);c.stroke();
        }
      }
    }
    function returnOfSeren(t,x,h){
      const progress=ramp(t,77,81.4),y=500-h*progress;
      const light=between(t,74.6,78,81.4,84.5);
      layer(light,()=>{
        glow(x,319,402,'#ffc66ac0');
        shape([[x-174,510],[x+174,510],[x+65,0],[x-65,0]],vertical(0,509,'#fff4b100','#fff0b953','#ffd570a0'));
      });
      if(progress>0){
        layer(progress,()=>contact(x,500,h,true));
        c.save();c.beginPath();c.rect(x-155,y-3,310,510-y);c.clip();royal(true,x,500,h);c.restore();
      }
      layer(light,()=>{
        glow(x,y,125,'#fff0b0db');
        for(let i=0;i<165;i++){
          const [a,b,r,s]=sparks[i],z=(b+t*(.4+s*.45))%1;
          const px=x+(55+115*z)*sin(t*3+24*a)*(.42+r*.77),py=y+8-208*z*z;
          layer((1-z)*.95,()=>{rect(px,py,1,18*r,'#fff5c357');shine(px,py,2+10*r*r,cream)});
        }
      });
    }
    function wish(t){
      const warm=ramp(t,76.6,81.1);
      const panorama=ramp(t,40,59);
      if(warm<1)scenery('night',1.04+.095*panorama,.39,.19);
      layer(warm,()=>scenery('dawn',1.06-.06*ramp(t,79,94),.5,.25));
      floor(warm);
      const lift=ramp(t,74.8,78.5),move=ramp(t,90.8,92.55);
      const x=515-188*move,y=500;
      const h=226+116*ramp(t,44,55)+25*ramp(t,70,78)-87*ramp(t,88,91);
      const qx=765,qh=352-88*ramp(t,88,91);
      layer(between(t,45,48,52,55)*.31,()=>{
        royal(true,qx,500,300);
        for(let i=0;i<4;i++)smallPiece(i%2?'pawn':'rook',[209,342,934,1074][i],497,150,false);
      });
      layer(between(t,63,66,74,77),()=>{
        const g=vertical(0,450,'#fff5c880','#fff5bf00');
        for(let i=-4;i<=4;i++){
          let s=615+sin(t*.65)*70;
          shape([[s+13*i,0],[s+13*i+13,0],[s+176*i+102,460],[s+176*i,460]],g);
        }
        glow(630,-45,425,'#fff2beac');
      });
      if(t>74.6)returnOfSeren(t,qx,qh);
      contact(x,y,h,false);
      royal(false,x,y,h,.07*between(t,42,51,57,63));
      if(t<80.4){
        const rx=710+55*lift,ry=500-qh*.648*lift;
        layer(1-ramp(t,79.7,80.4),()=>jewel(rx,ry,23-7*lift,8*(1-lift)));
        glow(rx,ry,50+13*sin(t*2),'#ff3b5175');
      }
      layer(1-ramp(t,77.2,79.45),()=>storm(t));
      layer(warm,()=>motes(t,'#ffe297',112,.069));
      if(t>92.1){
        const rise=ramp(t,92.1,93.8);
        glow(515,483,112*(rise+.01),'#ffda7abb');
        c.save();c.beginPath();c.rect(402,205,220,297);c.clip();
        smallPiece('pawn',515,500+181*(1-rise),167,false);c.restore();
        layer(sin(rise*PI),()=>glow(515,480,130,'#fff5afee'));
      }
    }
    function epilogue(t){
      rect(0,0,1280,600,'#060104');
      const u=ramp(t,96,100),push=ramp(t,100,106.7);
      const w=175+400*u;
      shape([[640-w,409],[640,409-w*.17],[640+w,409],[640,409+w*.17]],'#1a0310','#b92127',2);
      layer(ramp(t,97.6,100.4),()=>{
        const zoom=.85+.31*push;
        c.translate(640,300);c.scale(zoom,zoom);c.translate(-640,-300);
        if(present(art.shadow)){
          c.drawImage(art.shadow,107,0,1066,600);
          rect(107,0,1066,600,gradient(107,0,1173,0,'#060104','#06010400','#06010400','#06010400','#060104'));
        }
        layer(ramp(t,100.15,100.42),()=>{
          for(const d of [-1,1]){
            const x=640+30*d;glow(x,163,30,'#ff1717dd');dot(x,163,8,'#ff281c',5);dot(x,163,3,cream);
          }
        });
      });
      motes(t,'#fd533d',84,.078);
      layer(ramp(t,106,107.15),()=>rect(0,0,1280,600,'#10030d'));
      layer(ramp(t,107.5,108.5),()=>{
        glow(640,312,400,'#ae224249');
        c.textAlign='center';c.fillStyle=vertical(233,370,cream,gold,'#96332e');
        c.font='114px Limelight, Georgia, serif';c.fillText('MateCheck',640,355);
        for(const x of [405,875])shape([[x,235],[640,235]],null,gold);
        shine(640,235,16,cream);
      });
    }
    function drapes(t) {
      const open=ramp(t,0,1.8);
      for(let side=0;side<2;side++){
        c.save();
        if(side){c.translate(1280,0);c.scale(-1,1)}
        for(let i=0;i<12;i++){
          const edge=(1-open)*(646-55*i)+open*(43-8*i)+sin(t*1.4)*open;
          const top=edge+(116-i*8)*open;
          c.beginPath();c.moveTo(-5,0);c.lineTo(top,0);
          c.bezierCurveTo(top-27*open,94,edge,128,edge*.8,216);
          c.quadraticCurveTo(edge+14*open,390,edge+7*open,600);c.lineTo(-10,600);
          c.fillStyle=gradient(edge-65,342,edge+12,333,'#280519','#711130','#9e1d3f','#49091f','#220517');
          c.fill();c.strokeStyle=i?'#390922':'#dca958';c.lineWidth=i?1.2:3;c.stroke();
        }
        if(open>.99){
          shape([[0,199],[34,215],[34,226],[0,216]],gold,'#964016',2);
          dot(35,221,7,gold);shape([[35,225],[23,275],[45,275]],vertical(225,275,'#fc9','#9e501a',gold));
          for(let i=0;i<3;i++){
            const x=183+124*i,y=80+48*i+sin(t*1.7+i)*3;
            rect(x,0,1,y,'#fec87690');shine(x,y,16-i*3,gold);shine(x,y,9-i*2,cream);
          }
        }
        c.restore();
      }
    }
    function footlights(){
      rect(0,579,1280,21,vertical(579,600,'#300e19','#56162a','#100716'));
      rect(0,580,1280,3,gold);rect(0,585,1280,1,'#ac5523');
      for(let i=0;i<8;i++){
        const x=82+i*159;
        glow(x,578,65,'#ffb1348c');
        dot(x,578,19,'#6a281d',14);dot(x,577,17,gold,13);
        dot(x,576,12,cream,11);rect(x-21,579,42,6,'#812f17');
        rect(x-20,579,40,2,'#ffc760');
        for(let j=-2;j<=2;j++)shape([[x,580],[x+j*7,566+j*j]],null,'#d47b30',1.4);
      }
    }
    function draw(time,reduced=false) {
      const book=root.MateCheckStory;
      const i=book.cueAt(time),cue=book.cues[i];
      // Reduced motion gets a readable still for every beat, including the miracle.
      const end=book.cues[i+1]?.at || book.duration;
      const t=reduced? (cue.at===77?80.8:cue.at===30.4?32.65:Math.max(2,(cue.at+end)/2)):time;
      c.save();c.scale(c.canvas.width/1280,c.canvas.height/600);
      rect(0,0,1280,600,vertical(0,600,'#16102e','#5c2441'));
      if(t<16)prologue(t);
      else if(t<40)battle(t);
      else if(t<96)wish(t);
      else epilogue(t);
      rect(0,0,1280,112,vertical(0,112,'#0c041891','#0c041800'));
      if(t<96 && (t<30.78 || t>39.8)){
        drapes(t);footlights();
      }
      const transition=[16,40,96,112].reduce((f,at)=>Math.max(f,1-ramp(abs(t-at),0,.53)),0);
      if(!reduced)layer(transition,()=>rect(0,0,1280,600,'#100614'));
      c.restore();
    }
    return draw;
  }
  root.MateCheckStage={names,create};
})(typeof window==='object'?window:globalThis);
