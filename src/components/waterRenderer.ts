export function water(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext('webgl', {alpha:true, depth:false, antialias:false,premultipliedAlpha:false});
  if (!gl) return;
  const program=gl.createProgram()!;
  const buffer=gl.createBuffer();
  const texture=gl.createTexture();
  const shaders: WebGLShader[]=[];
  const dispose=()=>{shaders.forEach(s=>gl.deleteShader(s));gl.deleteProgram(program);gl.deleteBuffer(buffer);gl.deleteTexture(texture)};
  const sources = [
    'attribute vec2 point;void main(){gl_Position=vec4(point,0.,1.);}',
    `precision mediump float;
    uniform sampler2D poster;
    uniform vec2 size,photo;
    uniform float clock,tier,depth;
    void main(){
      vec2 p=gl_FragCoord.xy/size; p.y=1.-p.y;
      vec2 fit=min(vec2(1.),vec2(size.x*photo.y/(size.y*photo.x),size.y*photo.x/(size.x*photo.y)));
      float a=sin(p.y*124.+p.x*8.-clock*1.32);
      float b=sin(p.y*219.-p.x*13.+clock*.79);
      float w=(a*.00116+b*.00072)*(.57+.43*smoothstep(.56,.78,p.y));
      if(tier>0.)w+=sin(p.y*378.+p.x*31.+clock*.53)*.00048;
      vec3 c=texture2D(poster,(p-.5)*fit+.5+vec2(w+depth,w*.12)).rgb;
      float fresnel=pow(clamp(1.-(p.y-.54)*3.,0.,1.),3.);
      c+=vec3(.58,.46,.73)*max(0.,a*b)*(.006+fresnel*.012);
      float mask=smoothstep(.575,.625,p.y)*(1.-smoothstep(.73,.81,p.y))*smoothstep(.015,.09,p.x)*(1.-smoothstep(.52,.69,p.x));
      gl_FragColor=vec4(c,mask*.87);
    }`
  ];
  for(const [index,source] of sources.entries()){
    const shader=gl.createShader(index ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!;
    shaders.push(shader);gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){dispose();return;}
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){dispose();return;}
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const point=gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  const uniform = (name:string)=>gl.getUniformLocation(program,name);
  const size=uniform('size'), clock=uniform('clock'), quality=uniform('tier'), depth=uniform('depth');
  gl.uniform2f(uniform('photo'),image.naturalWidth,image.naturalHeight);
  let width=1,height=1,tier=1,previous=0,elapsed=0,id=0,goal=1000/60,good=0,bad=0;
  let intervals:number[]=[];
  const calibration:number[]=[];
  const requested=new URLSearchParams(location.search).get('waterTier');
  const fixed= requested!==null && /^[012]$/.test(requested) ? Number(requested) : undefined;
  if(fixed!==undefined) tier=fixed;
  function resize(){
    const scale=Math.min(devicePixelRatio,[.40,.61,.84][tier]);
    canvas.width=Math.max(1,Math.round(width*scale)); canvas.height=Math.max(1,Math.round(height*scale));
    gl!.viewport(0,0,canvas.width,canvas.height);gl!.uniform2f(size,canvas.width,canvas.height);
    gl!.uniform1f(quality,tier);canvas.dataset.tier=String(tier);
  }
  function tick(now:number){
    if(gl!.isContextLost()){stop();canvas.hidden=true;return;}
    if(previous){
      const delta=now-previous;
      elapsed+=Math.min(delta,50)/1000;
      if(calibration.length<60 && delta>4 && delta<25){
        calibration.push(delta);
        if(calibration.length===60){
          const fast=calibration.slice().sort((a,b)=>a-b)[15];
          goal=fast<=10.5 ? 1000/120 : Math.min(1000/60,fast);
          canvas.dataset.targetMs=goal.toFixed(2);
        }
      }
      if(fixed===undefined && (calibration.length===60 || elapsed>3) && delta>4) intervals.push(delta);
      if(intervals.length===120){
        const misses=intervals.filter(x=>x>goal*1.5).length/intervals.length;
        good=misses<.035 ? good+1 : 0;bad=misses>.14 ? bad+1 : 0;
        const next=bad>=2 ? Math.max(0,tier-1) : good>=4 ? Math.min(2,tier+1) : tier;
        if(next!==tier){tier=next;resize();good=bad=0;}
        intervals=[];
      }
    }
    previous=now;gl!.uniform1f(clock,elapsed);gl!.drawArrays(gl!.TRIANGLES,0,3);
    id=requestAnimationFrame(tick);
  }
  function stop(){cancelAnimationFrame(id);id=previous=good=bad=0;intervals=[];}
  return {
    size(w:number,h:number){width=w;height=h;resize();},
    scroll(y:number){gl.uniform1f(depth,Math.min(y,600)*.0000015);},
    start(){if(!id&&!gl.isContextLost())id=requestAnimationFrame(tick);},
    stop,
    dispose(){stop();dispose();}
  };
}
