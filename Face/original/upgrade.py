from pathlib import Path
p=Path('dist/app.js');s=p.read_text()
s=s.replace('uniform vec2 pointer;', 'uniform vec2 pointer; uniform vec3 wake[6]; uniform float glow;')
s=s.replace('p+=vec3(sin(time*.65+s*70.),cos(time*.7+s*43.),sin(time*.5+s*99.))*.012;', 'p+=vec3(sin(time*.65+p.y*2.),cos(time*.7+p.x*2.),sin(time*.5+p.y+p.x))*.014;')
s=s.replace('p+=normalize(vec3(sin(s*312.),cos(s*213.),sin(s*791.)))*burst*(.8+fract(s*121.)*2.);', '''float swirl=burst*(1.+s*.7);p.xz=mat2(cos(swirl),-sin(swirl),sin(swirl),cos(swirl))*p.xz;
 p+=vec3(cos(phi)*1.3,cos(theta)*.8,sin(phi))*burst;''')
start=s.index(' vec2 delta=');end=s.index(' float depth=',start)
s=s[:start]+''' float force=0.;vec2 displacement=vec2(0.);
 for(int i=0;i<6;i++){vec2 delta=(screen-wake[i].xy)*vec2(aspect,1.);float f=exp(-dot(delta,delta)*48.)*wake[i].z;force+=f;displacement+=(delta+vec2(-delta.y,delta.x)*.7)*f;}
 screen+=displacement*1.7/vec2(aspect,1.);p.z+=force*.15;
'''+s[end:]
s=s.replace('1.4+fract(s*133.)*1.25','1.35+fract(s*133.)*.8').replace('*ratio*depth,1.,6.','*ratio*depth*(1.+glow*2.5),1.,12.')
s=s.replace('vec3(.62,.76,.65)*(lum*.65+.38)','mix(vec3(.10,.22,.30),vec3(.85,.94,1.),pow(lum,.65))')
s=s.replace('varying float vAlpha;void main()', 'varying float vAlpha;uniform float glow;void main()')
s=s.replace('gl_FragColor=vec4(vColor*light,smoothstep(1.,.65,r)*vAlpha);','gl_FragColor=glow>.5?vec4(vColor,exp(-r*5.)*.035):vec4(vColor*light+pow(1.-r,12.)*.08,smoothstep(1.,.65,r)*vAlpha);')
s=s.replace("'offset','pointer'","'offset','pointer','glow'")
s=s.replace('let mode=0,current=0,burst=2.6,mono=0,currentMono=0',"u.wake=gl.getUniformLocation(program,'wake[0]');\nconst trails=Array.from({length:6},()=>[9,9,0]),wakeData=new Float32Array(18);let pointerActive=false,burstAt=-10,clock=0,moved=0;\nlet mode=0,current=0,burst=0,mono=1,currentMono=1")
s=s.replace('Math.min(devicePixelRatio,1.7)','Math.min(devicePixelRatio,innerWidth<700?1.25:1.5)')
s=s.replace('innerWidth<700?.23:.39','innerWidth<700?.30:.35').replace('innerWidth<700?.10:.32','0').replace('innerWidth<700?-.23:-.015','-.02')
s=s.replace('pointer=[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2];','pointerActive=true;pointer=[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2];')
s=s.replace('if(drag){targetTilt=', 'if(drag){moved+=Math.abs(e.clientX-lastX);targetTilt=')
s=s.replace('pointer=[9,9];drag=false;','pointerActive=false;drag=false;').replace('drag=true;lastX=e.clientX','drag=true;moved=0;lastX=e.clientX')
s=s.replace("canvas.addEventListener('click',()=>{burst=1.9;});","canvas.addEventListener('click',()=>{if(moved<8)burstAt=clock;});canvas.addEventListener('pointercancel',()=>{drag=false;pointerActive=false;});")
s=s.replace('burst=2.5;targetTilt=0;','burstAt=clock;targetTilt=0;')
s=s.replace('burst*=Math.exp(-dt*2);', '''clock=ms/1000;const age=clock-burstAt;burst=reduced?0:age>=0&&age<4?Math.pow(Math.sin(Math.PI*age/4),2)*1.15:0;
for(let i=5;i>=0;i--){const source=i?trails[i-1]:[pointer[0],pointer[1],pointerActive?1:0];const k=1-Math.exp(-dt*10);for(let j=0;j<3;j++)trails[i][j]+=(source[j]-trails[i][j])*k;wakeData.set([trails[i][0],trails[i][1],trails[i][2]*(1-i*.12)/3],i*3);}gl.uniform3fv(u.wake,wakeData);''')
s=s.replace('gl.drawArrays(gl.POINTS,0,count);requestAnimationFrame(frame);', '''gl.depthMask(false);gl.disable(gl.DEPTH_TEST);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform1f(u.glow,1);gl.drawArrays(gl.POINTS,0,count);
gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(u.glow,0);gl.drawArrays(gl.POINTS,0,count);window.portraitMetrics={particles:count,mode:current,frameMs:dt*1000};requestAnimationFrame(frame);''')
p.write_text(s)
p=Path('dist/index.html');s=p.read_text().replace('EXPERIMENT 001','LIVING MATTER / 002').replace('LIVE PARTICLE STUDY','INTERACTIVE PORTRAIT').replace('A little<br>more <em>human.</em>','Made of<br><em>motion.</em>').replace('One portrait. Thousands of possibilities.<br>Move closer. Leave a little motion behind.','Move through the portrait.<br>Watch it find itself again.').replace('COLOR <span>ON','COLOR <span>OFF').replace('PHOTO-BASED DEPTH PORTRAIT <span>·</span> WEBGL','VAIBHAV <span>·</span> A STUDY IN LIVING MATTER');p.write_text(s)
