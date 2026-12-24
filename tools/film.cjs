// Render from the actual time-based stage. Requires @napi-rs/canvas and ffmpeg.
// Run the command in STORY.md from the project root. No build tools ship to players.
const fs=require('node:fs'), {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const show=global.MateCheckStory=require('../assets/js/story.js');
require('../assets/js/stage.js');
const {names,create}=global.MateCheckStage;
GlobalFonts.registerFromPath('assets/story/CormorantGaramond_700Bold.ttf','Story');
GlobalFonts.registerFromPath('assets/fonts/limelight-latin-400-normal.woff2','Limelight');
GlobalFonts.registerFromPath('assets/fonts/chakra-petch-latin-600-normal.woff2','Chakra');
const W=1280,H=720, fps=24, film=createCanvas(W,H), c=film.getContext('2d');
const stage=createCanvas(W,600),ctx=stage.getContext('2d');
const gold='#ffd996';
function text(str,x,y,face,size,color,kern=0){
  c.textAlign='center';c.font=size+'px '+face;c.letterSpacing=kern+'px';c.fillStyle=color;c.fillText(str,x,y);
}
function composite(t){
  const index=show.cueAt(t),cue=show.cues[index],chapter=show.chapters[show.chapterAt(t)];
  c.fillStyle='#110917';c.fillRect(0,0,W,H);c.drawImage(stage,0,0);
  const g=c.createLinearGradient(0,0,0,94);g.addColorStop(0,'#0a0415c9');g.addColorStop(1,'#09021000');
  c.fillStyle=g;c.fillRect(0,0,1280,94);
  c.save();
  c.globalAlpha=Math.min(1,(t-chapter.at)*2,Math.max(0,112-t));
  if(t<107.5)text(chapter.label.toUpperCase()+'   ·   '+chapter.title.toUpperCase(),640,41,'Chakra',17,gold,3);
  c.restore();
  if(cue.text){
    const end=show.cues[index+1]?.at||show.duration;
    c.save();c.globalAlpha=Math.min(1,(t-cue.at)*4,(end-t)*4);
    const color=cue.role==='shadow'?'#ff7152':gold;
    text(show.speakers[cue.role].toUpperCase(),640,635,'Chakra',16,color,4);
    c.fillStyle=color;c.fillRect(405,628,100,1);c.fillRect(775,628,100,1);
    let size=41;
    c.font=size+'px Story';c.letterSpacing='0px';
    if(c.measureText(cue.text).width>1170)size*=1170/c.measureText(cue.text).width;
    text(cue.text,640,687,'Story',size,'#fff3da');
    c.restore();
  }
}
(async()=>{
 const art={};for(const name of names){const src=await loadImage('assets/story/'+name+'.webp');const tile=createCanvas(src.width,src.height);tile.getContext('2d').drawImage(src,0,0);art[name]=tile;}
 const draw=create(ctx,art);
 const still=process.argv[2]==='stills';
 const frames=still?process.argv.slice(3).map(Number):null;
 const start=+process.argv[2]||0,end=+process.argv[3]||show.duration;
 for(let j=0;j<(still?frames.length:(end-start)*fps);j++){
  const t=still?frames[j]:start+j/fps;
  draw(t);composite(t);
  if(still)fs.writeFileSync('frame-'+t+'.jpg',film.toBuffer('image/jpeg',92));
  else {
   if(!process.stdout.write(film.data()))await new Promise(ok=>process.stdout.once('drain',ok));
   if(j%240===0)console.error('Frame at',t);
  }
 }
})().catch(e=>{console.error(e);process.exitCode=1});
