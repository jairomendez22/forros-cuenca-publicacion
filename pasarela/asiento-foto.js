import*as u from"../js/vendor/three-0.186.1-extra.min.js";const U=()=>new Promise(v=>setTimeout(v));async function k(v){const n=new Blob([v]).stream().pipeThrough(new DecompressionStream("gzip")),a=await new Response(n).arrayBuffer(),t=new DataView(a),r=t.getUint32(4,!0),i=t.getUint32(8,!0),d=[0,1,2].map(e=>t.getFloat32(12+e*4,!0)),w=[0,1,2].map(e=>t.getFloat32(24+e*4,!0));let o=36;const p=(e,l)=>{const c=new Uint8Array(a,o,r),m=e>8?new Uint8Array(a,o+r,r):null,A=(1<<e)-1;o+=m?r*2:r;for(let y=0,F=0;y<r;y++){const C=m?c[y]|m[y]<<8:c[y];F=F+(C>>>1^-(C&1))&A,l(y,F)}},g=new Float32Array(r*3),h=new Int8Array(r*4),b=new Uint16Array(r*4),z=new Uint8Array(r*4);for(let e=0;e<3;e++){const l=(w[e]-d[e])*4/65535;p(14,(c,m)=>{g[c*3+e]=d[e]+m*l})}await U();for(let e=0;e<3;e++)p(8,(l,c)=>{h[l*4+e]=c});for(let e=0;e<2;e++)p(14,(l,c)=>{b[l*4+e]=c*4});for(let e=2;e<4;e++)p(16,(l,c)=>{b[l*4+e]=c});await U();for(let e=0;e<4;e++)p(8,(l,c)=>{z[l*4+e]=c});const x=i/3,s=[0,1,2,3,4,5].map(e=>new Uint8Array(a,o+e*x,x)),f=r>65535?new Uint32Array(i):new Uint16Array(i);for(let e=0,l=0,c=0;l<x;l++)for(let m=0;m<6;m+=2){const A=s[m][l]|s[m+1][l]<<8;f[e++]=c-A,A||c++}return M(g,h,b,z,f)}function M(v,n,a,t,r){const i=new u.BufferGeometry,d=o=>new u.InterleavedBuffer(o,4);i.setAttribute("position",new u.BufferAttribute(v,3)),i.setAttribute("normal",new u.InterleavedBufferAttribute(d(n),3,0,!0));const w=d(a);return i.setAttribute("uvFoto",new u.InterleavedBufferAttribute(w,2,0,!0)),i.setAttribute("uvCuero",new u.InterleavedBufferAttribute(w,2,2,!0)),i.setAttribute("lado",new u.InterleavedBufferAttribute(d(t),4,0,!0)),i.setIndex(new u.BufferAttribute(r,1)),i}export async function traer(v,n){for(let a=0;;a++)try{const t=await fetch(v,a?{cache:"reload"}:{});if(!t.ok)throw new Error(v+" "+t.status);return await t[n]()}catch(t){if(a>2)throw t;await new Promise(r=>setTimeout(r,500*2**a))}}export async function leerMalla(v){const n=await traer(v,"arrayBuffer"),a=new DataView(n);if(a.getUint16(0)===8075)return k(n);const t=a.getUint32(0,!0),r=a.getUint32(4,!0),i=a.getUint32(8,!0),d=[0,1,2].map(s=>a.getFloat32(12+s*4,!0)),w=[0,1,2].map(s=>a.getFloat32(24+s*4,!0));let o=40;const p=new Uint16Array(n,o,t*4);o+=t*8;const g=new Int8Array(n,o,t*4);o+=t*4;const h=new Uint16Array(n,o,t*4);o+=t*8;const b=new Uint8Array(n,o,t*4);o+=t*4;const z=i===4?new Uint32Array(n,o,r):new Uint16Array(n,o,r),x=new Float32Array(t*3);for(let s=0;s<t;s++)for(let f=0;f<3;f++)x[s*3+f]=d[f]+p[s*4+f]/65535*(w[f]-d[f]);return M(x,g,h,b,z)}export const ELEV=.313827;export function piel({foto:v,normal:n,grano:a,espalda:t,espaldaN:r,cuero:i}){return new u.ShaderMaterial({side:u.DoubleSide,uniforms:{tF:{value:v},tN:{value:n},tG:{value:a},tE:{value:t},tR:{value:r},tC:{value:i},uB:{value:1},uE:{value:1},uA:{value:1},uT:{value:1},uV:{value:new u.Vector3(0,Math.sin(ELEV),Math.cos(ELEV))}},vertexShader:`attribute vec2 uvFoto, uvCuero; attribute vec4 lado; varying vec2 vF, vC; varying vec4 vL; varying vec3 vN, vW, vP; varying mat3 vM;
      void main(){ vF = uvFoto; vC = uvCuero; vL = lado; vN = normal; vP = position; mat3 m = mat3(modelMatrix); vM = m; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`uniform sampler2D tF, tN, tG, tE, tR, tC; uniform float uB, uE, uA, uT; uniform vec3 uV; varying vec2 vF, vC; varying vec4 vL; varying vec3 vN, vW, vP; varying mat3 vM;
      vec3 lin(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
      // Luz del estudio: principal arriba a la izquierda, relleno a la derecha y contra roja muy leve.
      vec3 difusa(vec3 n){ return vec3(.34) + vec3(.62,.6,.57) * max(dot(n, normalize(vec3(-.45,.75,.75))), 0.) + vec3(.24,.26,.29) * max(dot(n, normalize(vec3(.9,.3,.45))), 0.); }
      float brillo(vec3 n, vec3 v, float p){ float a = max(dot(n, normalize(normalize(vec3(-.75,.7,.75)) + v)), 0.), b = max(dot(n, normalize(normalize(vec3(.95,.45,.4)) + v)), 0.); return pow(a, p) + .7 * pow(b, p); }
      // Grano de cuero real (muestrario del taller), pegado al asiento por sus tres caras. xyz = inclinación, w = altura.
      vec4 grano(vec3 p, vec3 n, float k){ vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z;
        vec3 a = texture2D(tG, p.zy * k).xyz - .5, b = texture2D(tG, p.xz * k + .37).xyz - .5, c = texture2D(tG, p.xy * k + .71).xyz - .5;
        return vec4(vec3(0., a.y, a.x) * w.x + vec3(b.x, 0., b.y) * w.y + vec3(c.x, c.y, 0.) * w.z, a.z * w.x + b.z * w.y + c.z * w.z); }
      // El mismo cuero liso de la foto, a su tamaño real (512 px del mosaico = 512 px de la foto).
      float liso(vec3 p, vec3 n){ const float k = 1293.5 / 512.; vec3 w = pow(abs(n), vec3(6.)); w /= w.x + w.y + w.z;
        return ((texture2D(tC, p.zy * k).r * w.x + texture2D(tC, p.xz * k + .37).r * w.y + texture2D(tC, p.xy * k + .71).r * w.z) - .502) * .75; }
      // Pendiente de un valor sobre la superficie (para hundir costuras y abultar la espuma)
      vec3 pend(float x, vec3 n){ vec3 q0 = dFdx(vW), q1 = dFdy(vW), r0 = cross(q1, n), r1 = cross(n, q0); float d = dot(q0, r0); return (r0 * dFdx(x) + r1 * dFdy(x)) / (abs(d) < 1e-12 ? 1e-12 : d); }
      float raya(float x, float c, float a){ float f = max(fwidth(x), 1e-4), s = sqrt(a * a + f * f * .35); float t = (x - c) / s; return exp(-t * t) * a / s; }
      // Cuero satinado como el de las fotos: luz de estudio cercana (cae de un lado al otro) y brillo ancho y suave, roto apenas por el grano.
      vec3 satin(vec3 base, vec3 n, vec3 v, float h, float mate){
        vec3 l1 = vec3(-1.15, 1.3, 1.6) - vW, l2 = vec3(1.5, .55, 1.35) - vW; float c1 = 4.4 / dot(l1, l1), c2 = 3. / dot(l2, l2); l1 = normalize(l1); l2 = normalize(l2);
        float d1 = max(dot(n, l1), 0.), d2 = max((dot(n, l2) + .15) / 1.15, 0.); d1 = d1 * d1 * (1.6 - .6 * d1);
        vec3 dif = vec3(.2) + vec3(.16) * (n.y * .5 + .5) + vec3(1.02,.99,.95) * d1 * c1 + vec3(.2,.215,.235) * d2 * c2;
        float a = max(dot(n, normalize(l1 + v)), 0.), b = max(dot(n, normalize(l2 + v)), 0.);
        float s = c1 * (pow(a, 9.) * .055 + pow(a, 34.) * .05) + c2 * (pow(b, 9.) * .022 + pow(b, 34.) * .03) + pow(1. - max(dot(n, v), 0.), 4.) * .03;
        vec3 tono = mix(vec3(1.,.98,.95), base / max(max(base.r, base.g), max(base.b, .02)), .45);
        return base * dif + tono * s * mate * clamp(1. + h * 5., .3, 1.9);
      }
      void main(){
        vec3 n0 = normalize(vN), up = vec3(0., uV.z, -uV.y), nb = normalize(vM * n0), v = normalize(cameraPosition - vW);
        float w = step(.5, vL.a); bool plas = vL.a > .1 && vL.a < .5, hecho = vC.y < .0004;
        float rev = 1.; if (!gl_FrontFacing) { if (w > .5 || hecho) { gl_FragColor = vec4(lin(vL.rgb) * .05 * uB * uE, uA); return; } n0 = -n0; nb = -nb; rev = .6; } // el molde visto por dentro no abre rendijas negras
        vec4 g = grano(vP, n0, plas ? 11. : 4.6); vec3 c;
        if (w < .5) {
          vec3 base = lin(vL.rgb); 
          vec3 n = nb + vM * (g.xyz * (plas ? .2 : .3));
          if (hecho && vC.x > .003) { // espalda: ribete, pieza superior, costuras dobles y arrugas (taller/espalda.py)
            vec2 e = (vF * vec2(1086., 1448.) - vec2(146., 0.)) / vec2(794., 1060.); vec2 r = texture2D(tR, e).xy - .5;
            float dentro = smoothstep(.003, .042, vC.x) * uT; base = mix(base, lin(texture2D(tE, e).rgb), smoothstep(.003, .02, vC.x) * uT); n += vM * vec3(r * 2. * dentro, 0.);
          } else if (hecho && vC.x > .0002) { // costado: unión con el frente y con la espalda
            float t = (vC.x - .0004) / .0024; float s = vP.y * 105., cerca = exp(-abs(t - .13) / .05); float hondo = raya(t, .13, .012), aire = 1. - smoothstep(.5, 1.6, fwidth(s) * 2.), pun = mix(.62, smoothstep(.16, .3, fract(s)) * smoothstep(1., .86, fract(s)), aire);
            vec3 u = pend(t, nb); u /= max(length(u), 1e-4); n += u * sign(t - .13) * -.5 * exp(-abs(t - .13) / .035) * smoothstep(0., .012, abs(t - .13));
            float hilo = raya(t, .175, .0075) * pun; base = mix(base * (1. - .7 * hondo) * (1. - .12 * cerca), base * .55 + vec3(.2,.195,.185), min(hilo * .85, 1.));
          }
float h = plas ? 0. : liso(vP, n0); base *= exp(h * 1.15);
          c = satin(base, normalize(n), v, h, plas ? .5 : 1.); if (plas) c *= mix(.6, 1., smoothstep(-.5, -.36, vP.y)); c *= rev;
        } else {
          vec3 t = texture2D(tN, vF).xyz * 2. - 1.; vec3 n = normalize(n0 + vec3(1.,0.,0.) * t.x + up * t.y + g.xyz * .5);
          vec3 fo = lin(texture2D(tF, vF).rgb), nw = normalize(vM * n);
          // Todo se mide contra la pose de la foto: de frente el factor vale 1 y el color no cambia.
          vec3 dif = difusa(nw) / difusa(n); float esp = brillo(nw, v, 26.) - brillo(n, uV, 26.), sat = brillo(nw, v, 7.) - brillo(n, uV, 7.);
          c = fo * mix(vec3(1.), dif, .85); float lum = dot(fo, vec3(.3,.6,.1));
          c += (max(esp, 0.) * .055 + max(sat, 0.) * .022) * (.3 + 2.2 * min(lum, .3)) * clamp(1. + g.w * 1.6, .3, 1.8); c *= 1. + min(esp, 0.) * .22;
        }
        gl_FragColor = vec4(max(c, 0.) * uB * uE, uA);
        #include <colorspace_fragment>
      }`})}
