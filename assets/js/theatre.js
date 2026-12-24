/*
 * MateCheck - the board you touch
 * Copyright (c) 2026 Swayam Shakya.
 * All rights reserved.
 * See LICENSE for usage and redistribution terms.
   The clock never waits on speech, media decoding or autoplay permission. */
(function (root) {
  'use strict';
  const S=root.MateCheckSound, book=root.MateCheckStory, Stage=root.MateCheckStage;
  const $=id=>document.getElementById(id);
  const {chapters,cues,duration}=book;
  const endOf=i=>cues[i+1]?.at ?? duration;

  class Theatre {
    constructor(){
      this.node=$('theatre');
      this.menu=$('storyMenu');
      this.running=false;
      this.time=0;
      this.images={};
      this.draw=Stage.create($('paperStage').getContext('2d',{alpha:false}),this.images);
      this.reduce=root.matchMedia('(prefers-reduced-motion: reduce)');
      this.music=new Audio();
      this.music.preload='auto';
      const score='assets/story/bells.mp3';
      this.music.src=score;
      // Some static servers ignore byte ranges. Cache a seekable copy for
      // those streams only. Direct file playback stays on the local URL.
      this.music.addEventListener('loadedmetadata',async()=>{
        if(!/^https?:$/.test(location.protocol) || this.canSeek(duration-1))return;
        try{
          const response=await fetch(score,{cache:'force-cache'});
          if(!response.ok || response.status===206)return;
          const data=await response.blob();
          if(this.canSeek(duration-1))return;
          this.music.src=URL.createObjectURL(data);
          if(this.running)this.sync(true);
        }catch(_){ /* Direct playback and captions remain available. */ }
      },{once:true});
      this.music.addEventListener('playing',()=>{
        if(this.stopped())this.music.pause();
        else if(Math.abs(this.time-this.music.currentTime)>=.75)this.alignScore();
      });
      this.tick=this.tick.bind(this);
      this.buildIndex();
      this.bind();
    }

    preload(){
      if(this.ready)return this.ready;
      // Load sets separately. A missing backdrop must never trap the player.
      const loads=Stage.names.map(name=>new Promise(resolve=>{
        const img=new Image();
        img.onload=()=>{
          this.images[name]=img;
          if(this.running)this.paint(true);
          resolve();
        };
        img.onerror=()=>{console.warn('Missing theatre art:',name);resolve()};
        img.src='assets/story/'+name+'.webp';
      }));
      this.ready=Promise.all(loads);
      return this.ready;
    }

    buildIndex(){
      this.bars=chapters.map((chapter,i)=>{
        const bar=document.createElement('span'),fill=document.createElement('i');
        bar.style.flex=(chapters[i+1]?.at ?? duration)-chapter.at;
        bar.append(fill);$('storyProgress').append(bar);
        const item=document.createElement('button');
        item.type='button';item.dataset.chapter=i;
        const art=new Image();art.src='assets/story/'+chapter.art+'.webp';art.alt='';
        const title=document.createElement('span'),label=document.createElement('small');
        label.textContent=chapter.label;title.append(label,chapter.title);item.append(art,title);
        item.addEventListener('click',()=>{
          this.menu.close();
          this.paused=false;
          this.seek(chapter.at);
        });
        $('storyIndex').append(item);
        return fill;
      });
    }

    bind(){
      const on=(id,fn)=>$(id).addEventListener('click',fn);
      on('skipStoryBtn',()=>this.skip());
      on('storyStage',()=>this.advance());
      on('storyNextBtn',()=>this.advance());
      on('storyBack',()=>this.back());
      on('storyPause',()=>this.pause());
      on('storySound',()=>{
        S.setMuted(!S.prefs.muted);
        this.sync(true);this.speak();
      });
      on('narratorBtn',()=>{
        S.setNarrator(!S.narrator.on);
        if(S.narrator.on && S.prefs.muted)S.setMuted(false);
        this.sync();this.speak();
      });
      on('storyMode',()=>{
        this.manual=!this.manual;
        this.waiting=false;
        this.sync();
      });
      on('storyChapters',()=>{
        this.menu.showModal();
        this.sync();
        this.menu.querySelector('[aria-current=true]')?.focus();
      });
      on('closeChapters',()=>this.menu.close());
      this.menu.addEventListener('close',()=>{
        if(this.running){this.sync();this.node.focus({preventScroll:true})}
      });
      document.addEventListener('visibilitychange',()=>{
        if(this.running){this.sync();if(!document.hidden)this.speak()}
      });
      document.addEventListener('keydown',event=>{
        if(!this.running||this.menu.open||event.ctrlKey||event.metaKey||event.altKey)return;
        const key=event.key;
        if(event.target.closest('button') && (key===' '||key==='Enter'))return;
        if(!['Escape','ArrowLeft','ArrowRight',' ','Enter','p','P'].includes(key))return;
        event.preventDefault();event.stopPropagation();
        if(event.repeat)return;
        if(key==='Escape')this.skip();
        else if(key==='p'||key==='P')this.pause();
        else if(key==='ArrowLeft')this.back();
        else this.advance();
      },true);
    }

    stopped(){
      return !this.running||this.waiting||this.paused||this.menu.open||document.hidden;
    }

    play(){
      if(this.running)return this.finished;
      this.finished=new Promise(resolve=>{this.resolve=resolve});
      this.time=0;this.cue=-1;this.lastDraw=-1;
      this.running=true;this.waiting=false;this.manual=false;this.paused=false;
      S.stopMusic(.32);S.hush();
      $('soundHint').hidden=true;
      $('landing').inert=true;$('game').inert=true;
      this.node.hidden=false;
      this.node.focus({preventScroll:true});
      this.preload();
      this.seek(0);
      return this.finished;
    }

    canSeek(t){
      const ranges=this.music.seekable;
      for(let i=0;i<ranges.length;i++){
        if(ranges.start(i)<=t && t<ranges.end(i))return true;
      }
      return false;
    }

    alignScore(){
      if(!this.music.seeking && Math.abs(this.time-this.music.currentTime)>.22 && this.canSeek(this.time)){
        try{this.music.currentTime=this.time}catch(_){/* Non-seekable stream. */}
      }
    }

    sync(seek=false){
      cancelAnimationFrame(this.frame);
      const stopped=this.stopped(),audio=this.music;
      audio.muted=S.prefs.muted;
      audio.volume=Math.min(1,S.prefs.music*(S.narrator.on ? .42 : 1));
      if(seek)this.alignScore();
      if(stopped){audio.pause();S.hush()}
      else{
        this.last=performance.now();
        this.lastScore=audio.currentTime;
        if(audio.paused && !audio.error)audio.play().catch(()=>{ /* Caption-only fallback. */ });
        this.frame=requestAnimationFrame(this.tick);
      }
      const pause=$('storyPause'),action=this.waiting?'Continue':this.paused?'Resume':'Pause';
      pause.title=action;pause.setAttribute('aria-label',action);
      $('pauseMark').setAttribute('d',this.paused||this.waiting?'M6 4l12 8-12 8Z':'M8 5v14M16 5v14');
      $('storyMode').textContent=this.manual?'Storybook':'Cinematic';
      $('storyMode').setAttribute('aria-pressed',String(this.manual));
      $('storySound').setAttribute('aria-pressed',String(!S.prefs.muted));
      $('narratorBtn').textContent=S.narrator.on?'Voice on':'Voice off';
      $('narratorBtn').setAttribute('aria-pressed',String(S.narrator.on));
      $('narratorBtn').disabled=!root.speechSynthesis;
      $('narratorBtn').title=root.speechSynthesis?'Browser narration':'Browser narration unavailable';
    }

    pause(){
      if(this.waiting){this.advance();return}
      this.paused=!this.paused;
      this.sync(true);
      if(!this.paused)this.speak();
    }

    speak(){
      S.hush();
      const cue=cues[this.cue];
      if(!this.stopped() && cue?.text && cue.role!=='title') S.speak(cue.text,cue.role);
    }

    paint(force){
      const t=this.time,now=book.cueAt(t),ch=book.chapterAt(t);
      const changed=now!==this.cue;
      if(changed){
        this.cue=now;
        const line=cues[now],chapter=chapters[ch];
        $('storyAct').textContent=chapter.label;
        $('storyTitle').textContent=chapter.title;
        this.node.dataset.voice=line.role;
        $('storySpeaker').textContent=book.speakers[line.role]||'';
        $('storyLine').textContent=line.text;
        $('storyBack').disabled=now===0;
        $('storyNextBtn').textContent=now===cues.length-1?'Play':'Next';
        [...$('storyIndex').children].forEach((item,i)=>item.setAttribute('aria-current',String(i===ch)));
        this.speak();
      }
      if(!force && !changed && t-this.lastDraw<1/32)return;
      $('storyLoading').hidden=!!this.images[chapters[ch].art] || t>2;
      this.node.dataset.wide=String((t>=30.78&&t<40)||t>=96);
      if(force || changed || !this.reduce.matches)this.draw(t,this.reduce.matches);
      this.lastDraw=t;
      this.bars.forEach((bar,i)=>{
        const at=chapters[i].at, span=(chapters[i+1]?.at??duration)-at;
        bar.style.transform='scaleX('+Math.max(0,Math.min(1,(t-at)/span))+')';
      });
    }

    tick(){
      if(this.stopped())return;
      const ts=performance.now();
      const delta=Math.max(0,ts-this.last)/1000;
      this.last=ts;
      // During continuous playback let the picture follow the music. Seeking
      // the recording to correct a late frame interrupts the sound on slow devices.
      // Keep the independent clock for unavailable, stalled or non-seekable media.
      const audio=this.music, position=audio.currentTime, next=this.time+delta;
      const following=!audio.paused && !audio.seeking && !audio.error && audio.readyState>=3 &&
        position>this.lastScore && Math.abs(position-next)<.75;
      this.lastScore=position;
      this.time=following ? Math.max(this.time,position) : next;
      // Hold the illustrated frame before the blackout. The silent reversal plays through.
      const end=endOf(this.cue);
      const hold=end-(end===duration || chapters.some(ch=>ch.at===end) ? .65 : .06);
      if(this.manual && cues[this.cue].text && this.time>=hold){
        this.time=hold;this.waiting=true;
        this.paint(true);this.sync();return;
      }
      if(this.time>=duration){this.skip();return}
      this.paint(false);
      this.frame=requestAnimationFrame(this.tick);
    }

    seek(t){
      if(!this.running)return;
      if(t>=duration){this.skip();return}
      this.time=Math.max(0,t);
      this.waiting=false;
      this.cue=-1;
      this.paint(true);this.sync(true);
    }

    advance(){
      if(!this.running)return;
      this.paused=false;
      this.seek(endOf(this.cue));
    }
    back(){
      this.paused=false;
      this.seek(cues[Math.max(0,this.cue-1)].at);
    }
    skip(){
      if(!this.running)return;
      this.running=false;
      if(this.menu.open)this.menu.close();
      this.sync();
      this.resolve();
    }
    hide(){
      this.node.hidden=true;
      $('landing').inert=false;$('game').inert=false;
    }
  }
  root.MateCheckTheatre=Theatre;
})(window);
