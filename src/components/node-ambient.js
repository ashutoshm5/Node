/* NODE ambient field. Dependency-free, WebGL2. */
(function (global) {
  'use strict';
  const defaults = Object.freeze({
    speed: 1, brightness: 1, colorIntensity: 1, distortion: 1,
    noiseFrequency: 1, grain: 0.85, maxDpr: 1.5,
    resolutionScale: 0.7, mobileResolutionScale: 0.5,
    highlightX: 0.82, highlightY: 0.68, highlightStrength: 0.18
  });
  const vertex = `#version 300 es
  in vec2 aPosition;
  out vec2 vUv;
  void main(){ vUv=aPosition*.5+.5; gl_Position=vec4(aPosition,0.,1.); }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uResolution;
  uniform float uTime, uBrightness, uColor, uDistortion, uFrequency, uGrain;
  uniform vec3 uHighlight;
  vec4 permute(vec4 x){return mod(((x*34.)+1.)*x,289.);}
  vec4 invSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
  // 3D simplex noise, Ashima Arts / Stefan Gustavson (MIT).
  float snoise(vec3 v){
    const vec2 C=vec2(1./6.,1./3.);
    const vec4 D=vec4(0.,.5,1.,2.);
    vec3 i=floor(v+dot(v,C.yyy));
    vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz), l=1.-g;
    vec3 i1=min(g.xyz,l.zxy), i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx, x2=x0-i2+C.yyy, x3=x0-D.yyy;
    i=mod(i,289.);
    vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))
      +i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
    float n_=1./7.; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z), y_=floor(j-7.*x_);
    vec4 x=x_*ns.x+ns.yyyy, y=y_*ns.x+ns.yyyy;
    vec4 h=1.-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy), b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.+1., s1=floor(b1)*2.+1.;
    vec4 sh=-step(h,vec4(0.));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
    vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x),p1=vec3(a0.zw,h.y);
    vec3 p2=vec3(a1.xy,h.z),p3=vec3(a1.zw,h.w);
    vec4 norm=invSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
    m*=m;
    return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
  float fbm(vec3 p){
    float f=0.; float a=.57;
    mat2 r=mat2(.8,-.6,.6,.8);
    for(int i=0;i<4;i++){
      f+=a*snoise(p); p.xy=r*p.xy*1.83; p.z=p.z*1.61+3.7;
      p+=vec3(9.2,4.3,1.8); a*=.32;
    }
    return f;
  }
  float hash(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
    float aspect=uResolution.x/uResolution.y;
    // Bounded aspect correction retains large fields in both tall and wide sections.
    vec2 p=(vUv-.5)*vec2(sqrt(aspect),inversesqrt(aspect));
    p*=1.55*uFrequency;
    float t=uTime*.24;
    vec2 drift=vec2(t*.15,-t*.12);
    vec2 warp=vec2(
      snoise(vec3(p*.63+vec2(4.1,1.7),t*.44)),
      snoise(vec3(p*.61+vec2(-3.7,8.2),-t*.37)));
    vec2 q=p+warp*.58*uDistortion;
    float a=fbm(vec3(q*.82+drift+vec2(3.8,1.2),t*.56));
    float b=fbm(vec3(q*.64+vec2(-t*.13,t*.1)+vec2(-2.1,6.8),-t*.43));
    float c=snoise(vec3(p*.49+warp*.24+vec2(8.4,-5.3),t*.29));
    float field=smoothstep(-.48,.67,a*.64+b*.42+c*.13);
    float depth=smoothstep(-.7,.8,b);
    float light=pow(smoothstep(-.12,.55,a*.54+b*.4),1.6);
    vec3 base=vec3(12.,14.,13.)/255.;
    vec3 midnight=vec3(7.,28.,25.)/255.;
    vec3 emerald=vec3(0.,61.,53.)/255.;
    vec3 teal=vec3(0.,107.,94.)/255.;
    vec3 turquoise=vec3(34.,211.,186.)/255.;
    vec3 mint=vec3(128.,255.,234.)/255.;
    vec3 col=mix(base,midnight,field*.67);
    col=mix(col,emerald,pow(field,2.1)*.39*uColor);
    col=mix(col,teal,light*.23*uColor);
    // A very broad, irregular illumination bias; no geometric emitter is drawn.
    vec2 anchor=vec2(uHighlight.x,1.-uHighlight.y);
    vec2 distanceToAnchor=(vUv-anchor)*vec2(sqrt(aspect),inversesqrt(aspect));
    float local=exp(-dot(distanceToAnchor,distanceToAnchor)*3.2);
    float glint=light*(.72+.28*depth)*(1.+local*uHighlight.z);
    col=mix(col,turquoise,glint*.14*uColor);
    col=mix(col,mint,pow(light,3.)*.024*uColor);
    col=base+(col-base)*uBrightness;
    // Smoothly evolving monochrome grain makes motion legible without hard flicker.
    float dither=(hash(gl_FragCoord.xy)-.5)/255.;
    vec2 grainPosition=floor(gl_FragCoord.xy*.63);
    float grainTime=uTime*6.;
    float grainStep=floor(grainTime);
    float grainBlend=smoothstep(0.,1.,fract(grainTime));
    float grainA=hash(grainPosition+vec2(grainStep*17.13,grainStep*9.71)+41.7);
    float grainB=hash(grainPosition+vec2((grainStep+1.)*17.13,(grainStep+1.)*9.71)+41.7);
    float grain=(mix(grainA,grainB,grainBlend)-.5)*uGrain*.014;
    col+=vec3(dither+grain);
    fragColor=vec4(clamp(col,0.,1.),1.);
  }`;

  class NodeAmbient {
    constructor(parent, options={}) {
      if(typeof parent==='string') parent=document.querySelector(parent);
      if(!(parent instanceof HTMLElement)) throw new TypeError('NodeAmbient requires a parent element.');
      this.parent=parent; this.options={...defaults}; this.destroyed=false;
      this.elapsed=0; this.last=0; this.raf=0; this.inView=true; this.paused=false;
      this.saved={position:parent.style.position,isolation:parent.style.isolation};
      if(getComputedStyle(parent).position==='static') parent.style.position='relative';
      parent.style.isolation='isolate';
      this.canvas=document.createElement('canvas');
      this.canvas.setAttribute('aria-hidden','true');
      this.canvas.className='node-ambient-canvas';
      Object.assign(this.canvas.style,{
        position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',
        pointerEvents:'none',zIndex:'0',borderRadius:'inherit',
        background:'linear-gradient(135deg,#0c0e0d 5%,#0b1916 47%,#0a1210 78%,#0c0e0d)'
      });
      parent.prepend(this.canvas);
      this.motion=matchMedia('(prefers-reduced-motion: reduce)');
      this.frame=this.frame.bind(this); this.sync=this.sync.bind(this);
      this.resize=this.resize.bind(this);
      this.onLost=e=>{e.preventDefault();this.stop();this.ready=false;};
      this.onRestored=()=>{this.init();this.resize();this.sync();};
      this.canvas.addEventListener('webglcontextlost',this.onLost);
      this.canvas.addEventListener('webglcontextrestored',this.onRestored);
      document.addEventListener('visibilitychange',this.sync);
      this.motion.addEventListener('change',this.sync);
      this.observer=new ResizeObserver(this.resize); this.observer.observe(parent);
      this.intersection=new IntersectionObserver(entries=>{
        this.inView=entries[0].isIntersecting;this.sync();
      });
      this.intersection.observe(parent);
      window.addEventListener('resize',this.resize,{passive:true});
      this.setOptions(options); this.init(); this.resize(); this.sync();
    }
    init(){
      const gl=this.canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
      this.gl=gl;
      if(!gl){this.fail('WebGL2 unavailable; static ambient fallback is active.');return;}
      const shaders=[]; let program=null; let buffer=null;
      try{
        for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
          const shader=gl.createShader(type);shaders.push(shader);
          gl.shaderSource(shader,source);gl.compileShader(shader);
          if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        }
        program=gl.createProgram();shaders.forEach(s=>gl.attachShader(program,s));gl.linkProgram(program);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);
        buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
        const attr=gl.getAttribLocation(program,'aPosition');
        gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
        this.uniforms={};
        for(const name of ['uResolution','uTime','uBrightness','uColor','uDistortion','uFrequency','uGrain','uHighlight']){
          this.uniforms[name]=gl.getUniformLocation(program,name);
        }
        this.program=program;this.buffer=buffer;this.ready=true;
        this.parent.dataset.nodeAmbient='ready';
      }catch(error){
        if(program)gl.deleteProgram(program);if(buffer)gl.deleteBuffer(buffer);
        this.fail(error.message);
      }finally{shaders.forEach(s=>gl.deleteShader(s));}
    }
    fail(message){
      this.ready=false;this.parent.dataset.nodeAmbient='fallback';
      console.warn('[NodeAmbient]',message);
      this.parent.dispatchEvent(new CustomEvent('nodeambienterror',{detail:{message}}));
    }
    setOptions(values={}){
      const limits={speed:[0,3],brightness:[0,2],colorIntensity:[0,1.5],distortion:[0,2],
        noiseFrequency:[.35,2],grain:[0,2],maxDpr:[.5,2],resolutionScale:[.25,1],
        mobileResolutionScale:[.25,1],highlightX:[0,1],highlightY:[0,1],highlightStrength:[0,.5]};
      for(const [key,value] of Object.entries(values)){
        if(limits[key]&&Number.isFinite(value))this.options[key]=Math.min(limits[key][1],Math.max(limits[key][0],value));
      }
      if(this.ready){this.resize();this.sync();}
      return this;
    }
    resize(){
      if(this.destroyed)return;
      const bounds=this.parent.getBoundingClientRect();
      const o=this.options;
      const scale=bounds.width<768?o.mobileResolutionScale:o.resolutionScale;
      let ratio=Math.min(devicePixelRatio||1,o.maxDpr)*scale;
      // Limit fragment workload to about one megapixel; diffusion benefits from upsampling.
      ratio=Math.min(ratio,Math.sqrt(1048576/Math.max(1,bounds.width*bounds.height)));
      const w=Math.max(1,Math.round(bounds.width*ratio)),h=Math.max(1,Math.round(bounds.height*ratio));
      if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
      if(this.ready){this.gl.viewport(0,0,w,h);this.draw();}
    }
    draw(){
      if(!this.ready||this.destroyed)return;
      const gl=this.gl,u=this.uniforms,o=this.options;
      gl.useProgram(this.program);
      gl.uniform2f(u.uResolution,this.canvas.width,this.canvas.height);
      gl.uniform1f(u.uTime,this.elapsed);
      gl.uniform1f(u.uBrightness,o.brightness);gl.uniform1f(u.uColor,o.colorIntensity);
      gl.uniform1f(u.uDistortion,o.distortion);gl.uniform1f(u.uFrequency,o.noiseFrequency);
      gl.uniform1f(u.uGrain,o.grain);gl.uniform3f(u.uHighlight,o.highlightX,o.highlightY,o.highlightStrength);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    frame(now){
      this.raf=0;
      if(!this.canAnimate())return;
      if(this.last)this.elapsed+=Math.min((now-this.last)/1000,.05)*this.options.speed;
      this.last=now;this.draw();this.raf=requestAnimationFrame(this.frame);
    }
    canAnimate(){return this.ready&&!this.destroyed&&!this.paused&&!document.hidden&&this.inView&&!this.motion.matches&&this.options.speed>0;}
    stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;this.last=0;}
    sync(){this.stop();if(this.destroyed)return;if(this.canAnimate())this.raf=requestAnimationFrame(this.frame);else if(!document.hidden)this.draw();}
    pause(){this.paused=true;this.sync();return this;}
    resume(){this.paused=false;this.sync();return this;}
    destroy(){
      if(this.destroyed)return;this.stop();this.destroyed=true;
      this.observer.disconnect();this.intersection.disconnect();
      document.removeEventListener('visibilitychange',this.sync);
      this.motion.removeEventListener('change',this.sync);
      window.removeEventListener('resize',this.resize);
      this.canvas.removeEventListener('webglcontextlost',this.onLost);
      this.canvas.removeEventListener('webglcontextrestored',this.onRestored);
      if(this.gl){if(this.buffer)this.gl.deleteBuffer(this.buffer);if(this.program)this.gl.deleteProgram(this.program);}
      this.canvas.remove();this.parent.style.position=this.saved.position;this.parent.style.isolation=this.saved.isolation;
      delete this.parent.dataset.nodeAmbient;
    }
  }
  NodeAmbient.defaults=defaults;
  global.NodeAmbient=NodeAmbient;
})(window);
