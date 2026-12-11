export function water(canvas: HTMLCanvasElement | OffscreenCanvas, image: HTMLImageElement | null, compact = false) {
  const element = 'dataset' in canvas ? canvas : undefined;
  const gl = canvas.getContext('webgl', {alpha:true, depth:false, antialias:false,premultipliedAlpha:false,failIfMajorPerformanceCaveat:compact}) as WebGLRenderingContext | null;
  if (!gl) return;
  const program=gl.createProgram()!;
  const buffer=gl.createBuffer();
  const texture=gl.createTexture();
  let gatewayTexture: WebGLTexture | null = null;
  const shaders: WebGLShader[]=[];
  const dispose=()=>{shaders.forEach(s=>gl.deleteShader(s));gl.deleteProgram(program);gl.deleteBuffer(buffer);gl.deleteTexture(texture);gl.deleteTexture(gatewayTexture)};
  const sources = [
    'attribute vec2 point;void main(){gl_Position=vec4(point,0.,1.);}',
    `precision mediump float;
    uniform sampler2D poster,gateway;
    uniform vec2 size,photo,gatewaySize;
    uniform float clock,tier,depth,arrival;

    // Ray projections onto photographic planes, measured in scene units.
    vec2 plane(vec2 p,vec2 fit,float z,vec3 camera,vec2 framing){
      return ((p-.5)*(1.-camera.z/z)+camera.xy/z)*fit+framing;
    }
    vec4 cinematic(vec2 screen){
      float doors=smoothstep(4.,5.94,arrival);
      float side=step(.5,screen.x)*2.-1.;
      vec2 p=screen;
      p.x-=side*doors*.516;
      float edge=side*(p.x-.5);
      float panel=mix(1.,smoothstep(-.005,.004,edge),step(.0001,doors));
      if(panel<=.001)return vec4(0.);
      p.y=(p.y-.5)*(1.+doors*.10)+.5;
      vec2 fit=min(vec2(1.),vec2(size.x*gatewaySize.y/(size.y*gatewaySize.x),size.y*gatewaySize.x/(size.x*gatewaySize.y)));
      fit*=.90;
      vec2 framing=vec2(clamp(mix(.225,.5,smoothstep(.45,.68,fit.x)),fit.x*.5+.025,1.-fit.x*.5-.025),.5);
      float approach=smoothstep(.0,2.5,arrival);
      vec3 cam=vec3(mix(-.018,.016,approach),mix(-.008,.007,approach),mix(-.12,.008,approach));
      vec2 farUV=plane(p,fit,5.1,cam,framing);
      vec2 midUV=plane(p,fit,2.7,cam,framing);
      vec2 nearUV=plane(p,fit,1.5,cam,framing);
      vec3 distant=texture2D(gateway,farUV).rgb;
      vec3 city=texture2D(gateway,midUV).rgb;
      // The animated masks are in artwork UV space, anchored to the waterfall and pool.
      float fall=smoothstep(.065,.103,nearUV.x)*(1.-smoothstep(.235,.278,nearUV.x))
        *smoothstep(.203,.265,nearUV.y)*(1.-smoothstep(.713,.782,nearUV.y));
      float speed=.72+1.14*sqrt(max(0.,nearUV.y-.177));
      float lane=sin(nearUV.x*577.+nearUV.y*8.);
      float stream=sin(nearUV.y*156.-arrival*speed*17.+lane*2.3);
      float fine=sin(nearUV.y*263.-arrival*speed*23.+nearUV.x*427.);
      vec2 distorted=nearUV+fall*vec2(stream*.0017,(stream+fine*.37)*.010);
      float river=smoothstep(.62,.83,nearUV.y)*smoothstep(.19,.36,nearUV.x);
      float ripple=sin(nearUV.y*204.+nearUV.x*17.-arrival*4.8)
        +.54*sin(nearUV.y*381.-nearUV.x*24.+arrival*3.7);
      float impact=length((nearUV-vec2(.195,.772))*vec2(1.15,3.2));
      float rings=sin(impact*255.-arrival*9.)*(1.-smoothstep(.02,.28,impact));
      distorted+=river*vec2(ripple*.0026+rings*.002,0.);
      vec3 foreground=texture2D(gateway,distorted).rgb;
      // Only the bright existing strands gain moving water highlights.
      float strands=smoothstep(.33,.73,max(foreground.b,foreground.r))*fall;
      foreground+=vec3(.064,.042,.11)*strands*max(0.,stream*.65+fine*.35);
      float mist=1.-smoothstep(.034,.154,length((nearUV-vec2(.194,.754))*vec2(1.,2.2)));
      float plume=.61+.22*sin(nearUV.x*72.+nearUV.y*48.-arrival*1.61)+.17*sin(nearUV.x*114.-arrival*2.2);
      foreground=mix(foreground,vec3(.66,.54,.81),mist*plume*.145);
      foreground+=vec3(.043,.032,.064)*river*max(0.,ripple*.45+rings*.34);
      float horizon=smoothstep(.35,.61,p.y);
      float foregroundMix=max(smoothstep(.55,.78,nearUV.y),1.-smoothstep(.22,.36,nearUV.x));
      vec3 color=mix(mix(distant,city,horizon),foreground,foregroundMix);
      float warmth=(1.-smoothstep(0.,.37,length((p-vec2(.5,.64))*vec2(1.,2.4))))
        *smoothstep(2.32,3.55,arrival)*(1.-smoothstep(4.1,5.55,arrival));
      color+=warmth*vec3(.083,.045,.014);
      float rim=(1.-smoothstep(.001,.012,edge))*doors;
      color+=rim*vec3(.17,.125,.27);
      return vec4(color,panel*(1.-smoothstep(5.75,6.,arrival)));
    }
    void main(){
      vec2 p=gl_FragCoord.xy/size; p.y=1.-p.y;
      if(arrival>=0.){gl_FragColor=cinematic(p);return;}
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
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){dispose();return;}
  for (const shader of shaders) { gl.detachShader(program, shader); gl.deleteShader(shader); }
  shaders.length = 0;
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const point=gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if (image) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  const uniform = (name:string)=>gl.getUniformLocation(program,name);
  const size=uniform('size'), clock=uniform('clock'), quality=uniform('tier'), depth=uniform('depth'), arrival=uniform('arrival');
  gl.uniform1f(arrival,-1);
  gl.uniform1i(uniform('gateway'),1);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texture);gl.activeTexture(gl.TEXTURE0);
  gl.uniform2f(uniform('photo'),image?.naturalWidth ?? 1,image?.naturalHeight ?? 1);
  let width=1,height=1,tier=1,previous=0,elapsed=0,id=0,goal=1000/60,good=0,bad=0;
  let startTime: number | undefined;
  let onArrivalEnd: (()=>void) | undefined;
  let samples=0, misses=0;
  const calibration:number[]=[];
  const requested=new URLSearchParams(location.search).get('waterTier');
  const fixed= requested!==null && /^[012]$/.test(requested) ? Number(requested) : undefined;
  if(fixed!==undefined) tier=fixed;
  function resize(){
    const scale=Math.min(globalThis.devicePixelRatio || 1, (compact ? [.31,.42,.54] : [.40,.61,.84])[tier], 2048/width);
    const nextWidth=Math.max(1,Math.round(width*scale)), nextHeight=Math.max(1,Math.round(height*scale));
    if (canvas.width !== nextWidth) canvas.width=nextWidth;
    if (canvas.height !== nextHeight) canvas.height=nextHeight;
    gl!.viewport(0,0,canvas.width,canvas.height);gl!.uniform2f(size,canvas.width,canvas.height);
    gl!.uniform1f(quality,tier);if(element) element.dataset.tier=String(tier);
  }
  function tick(now:number){
    if(gl!.isContextLost()){stop();if(element) element.hidden=true;return;}
    id=requestAnimationFrame(tick);
    if(previous){
      const delta=now-previous;
      elapsed+=Math.min(delta,50)/1000;
      if(calibration.length<60 && delta>4 && delta<25){
        calibration.push(delta);
        if(calibration.length===60){
          const fast=calibration.slice().sort((a,b)=>a-b)[15];
          goal=fast<=10.5 ? 1000/120 : Math.min(1000/60,fast);
          if(element) element.dataset.targetMs=goal.toFixed(2);
        }
      }
      if(fixed===undefined && (calibration.length===60 || elapsed>3) && delta>4){
        samples++;
        if(delta>goal*1.5) misses++;
      }
      if(samples===(compact?48:120)){
        const ratio=misses/samples;
        good=ratio<.035 ? good+1 : 0;bad=ratio>.14 ? bad+1 : 0;
        const next=bad>=2 ? Math.max(0,tier-1) : good>=4 ? Math.min(2,tier+1) : tier;
        if(next!==tier){tier=next;resize();good=bad=0;}
        samples=misses=0;
      }
    }
    previous=now;
    if(startTime!==undefined){
      const duration=(now-startTime)/1000;
      if(duration>=6) {finishArrival(); if(!id) return;}
      else gl!.uniform1f(arrival,duration);
    }
    gl!.uniform1f(clock,elapsed);
    gl!.drawArrays(gl!.TRIANGLES,0,3);
  }
  function finishArrival(){
    if(startTime===undefined)return;
    startTime=undefined;
    gl!.uniform1f(arrival,-1);
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D,texture);
    gl!.deleteTexture(gatewayTexture);
    gatewayTexture=null;
    gl!.activeTexture(gl!.TEXTURE0);
    const done=onArrivalEnd;
    onArrivalEnd=undefined;
    done?.();
  }
  function stop(){cancelAnimationFrame(id);id=previous=good=bad=0;samples=misses=0;finishArrival();}
  return {
    size(w:number,h:number){width=w;height=h;resize();},
    scroll(y:number){gl.uniform1f(depth,Math.min(y,600)*.0000015);},
    start(){if(!id&&!gl.isContextLost())id=requestAnimationFrame(tick);},
    arrive(scene: HTMLImageElement | ImageBitmap, done:()=>void){
      const width='naturalWidth' in scene ? scene.naturalWidth : scene.width;
      const height='naturalHeight' in scene ? scene.naturalHeight : scene.height;
      if(gl.isContextLost() || !width)return false;
      gatewayTexture=gl.createTexture();
      if(!gatewayTexture)return false;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,gatewayTexture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,scene);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(uniform('gatewaySize'),width,height);
      startTime=performance.now();
      onArrivalEnd=done;
      gl.uniform1f(arrival,0);
      return true;
    },
    beginAt(epoch: number){ startTime=epoch-performance.timeOrigin; },
    finishArrival,
    stop,
    dispose(){stop();dispose();}
  };
}
