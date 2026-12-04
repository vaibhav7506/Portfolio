from pathlib import Path
p=Path('dist/app.js');s=p.read_text()
s=s.replace('let last=0;function frame(ms){const dt=Math.min((ms-last)/1000,.05);last=ms;', 'let last=0,slow=0,quality=1,samples=[];function frame(ms){const elapsed=last?(ms-last)/1000:1/60;const dt=Math.min(elapsed,.05);last=ms;if(elapsed<.2){samples.push(elapsed);if(samples.length>90)samples.shift();if(elapsed>.028)slow++;else slow=Math.max(0,slow-1);if(slow>90&&quality>.5){quality-=.25;slow=0;}}')
s=s.replace('gl.uniform1f(u.glow,1);gl.drawArrays(gl.POINTS,0,count);','gl.uniform1f(u.glow,1);gl.drawArrays(gl.POINTS,0,Math.floor(count*quality*.35));')
s=s.replace('gl.drawArrays(gl.POINTS,0,count);window.portraitMetrics={particles:count,mode:current,frameMs:dt*1000};','gl.drawArrays(gl.POINTS,0,Math.floor(count*quality));window.portraitMetrics={particles:Math.floor(count*quality),mode:current,fps:Math.round(samples.length/samples.reduce((a,b)=>a+b,0)),quality};')
s=s.replace('count=raw.length/6;', 'count=Math.min(raw.length/6,innerWidth<700?52000:78000);')
s=s.replace('onclick=()=>{burstAt=clock;targetTilt=0;}', '''onclick=()=>{document.querySelector('[data-mode="0"]').click();burstAt=clock;targetTilt=0;}''')
p.write_text(s)
p=Path('dist/style.css');p.write_text(p.read_text()+ '\n@media(min-width:701px) and (max-width:1050px){.intro{top:14%;left:5%}.description{display:none}h1{font-size:27px}.eyebrow{font-size:7px;margin-bottom:8px}}\n')
