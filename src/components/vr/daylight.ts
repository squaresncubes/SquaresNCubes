import * as T from 'three';

// Ambient cubes sampled offline in the 8-foot ADU. Each axis is stored as
// a channel, with the negative directions in the bottom half of the atlas.
// Coordinates align to the model at 4 cm intervals, including the wall thickness.
const fields=`
    uniform float reveal;
    uniform sampler2D probes;
    varying vec3 roomPoint;
    vec3 probeAt(vec3 p,float level,float offset){
        vec2 tile=vec2(mod(level,9.),floor(level/9.)+offset);
        vec2 uv=(tile+(p.xz+.5)/vec2(200.,124.))/vec2(9.,16.);
        vec3 energy=texture2D(probes,uv).rgb*1.5;
        return energy*energy;
    }
    float lightAt(vec3 pos,vec3 n){
        vec3 p=clamp((pos-vec3(13.35,0.,-10.55))*25.+n*1.28,vec3(.05),vec3(198.95,70.95,122.95));
        float level=floor(p.y);
        vec3 a=mix(probeAt(p,level,0.),probeAt(p,level+1.,0.),fract(p.y));
        vec3 b=mix(probeAt(p,level,8.),probeAt(p,level+1.,8.),fract(p.y));
        return dot(n*n,mix(b,a,step(vec3(0.),n)));
    }
    // Project diffused daylight through the original glazing onto interior surfaces.
    float windowLight(vec2 uv,vec2 radius,float softness) {
        vec2 fade=smoothstep(-vec2(softness),vec2(softness),radius-abs(uv));
        float mullion=.24+.76*smoothstep(.012,.046+softness*.42,abs(uv.x));
        return fade.x*fade.y*mullion;
    }
`;

const surface=`
    vec3 wn=inverseTransformDirection(normal,viewMatrix);
    float energy=lightAt(roomPoint,wn);
    // Keep the original materials. Give even the darkest samples some bounced light.
    float ambient=clamp(1.65*pow(energy,1.35),.43,1.83);
    outgoingLight*=ambient;
    outgoingLight+=max(0.,energy-.82)*diffuseColor.rgb*vec3(.16,.22,.29);
    float west=roomPoint.x-13.47, south=-5.75-roomPoint.z;
    float daylight=0.;
    if(west>0. && roomPoint.z < -7.39 && roomPoint.x < 16.99) {
        vec2 uv=roomPoint.zy+vec2(.34,.57)*west-vec2(-8.91,1.444);
        daylight=windowLight(uv,vec2(.595,.59),.036+.072*west)
            *max(0.,dot(wn,normalize(vec3(-1.,.57,.34))));
    }else if(south>0. && roomPoint.x>17.15){
        vec2 uv=roomPoint.xy+vec2(.52,.59)*south-vec2(20.02,1.595);
        daylight=windowLight(uv,vec2(.595,.48),.033+.053*south)
            *max(0.,dot(wn,normalize(vec3(.52,.59,1.))));
    }
    outgoingLight+=diffuseColor.rgb*daylight*vec3(1.62,1.24,.83)*min(1.,ambient);
    // Filmic highlight roll-off keeps the white surfaces and lamps legible together.
    vec3 c=max(outgoingLight*vec3(.665,.679,.698),vec3(.0));
    outgoingLight=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
    float d=reveal*9.8-.85-(roomPoint.x-13.4)-.35*(roomPoint.y-1.2);
    float grid=max(step(.987,fract((roomPoint.x+roomPoint.z)*3.)),step(.987,fract(roomPoint.y*3.)));
    vec3 draft=vec3(.014,.012,.009)+.027*outgoingLight+vec3(.04,.03,.02)*grid;
    outgoingLight=mix(draft,outgoingLight,smoothstep(-.28,.28,d));
    outgoingLight+=vec3(.8,.5,.22)*exp(-abs(d)*15.);
    #include <opaque_fragment>
`;

export function lighting(probes:T.Texture) {
    probes.flipY=false;
    probes.generateMipmaps=false;
    probes.minFilter=T.LinearFilter;
    const progress={value:0};
    function apply(m:T.MeshStandardMaterial){
        m.onBeforeCompile=shader=>{
            Object.assign(shader.uniforms,{reveal:progress,probes:{value:probes}});
            shader.vertexShader='varying vec3 roomPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
                '#include <begin_vertex>\nroomPoint=(modelMatrix*vec4(position,1.)).xyz;');
            shader.fragmentShader=fields+shader.fragmentShader.replace('#include <opaque_fragment>',surface);
        };
    }
    return {apply,progress,dispose(){probes.dispose();}};
}
