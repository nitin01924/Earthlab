export const SUN_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = normalize(position);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const SUN_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.15 + vec3(0.3, -0.2, 0.4);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float t = uTime * 0.12;
    float n1 = fbm(vLocalPos * 4.5 + vec3(t, -t * 0.6, t * 0.4));
    float n2 = fbm(vLocalPos * 9.0 - vec3(t * 0.8, t * 0.5, -t));
    float plasma = n1 * 0.65 + n2 * 0.35;

    vec3 deepOrange = vec3(0.95, 0.38, 0.06);
    vec3 brightGold = vec3(1.0, 0.78, 0.28);
    vec3 whiteCore = vec3(1.0, 0.97, 0.84);

    vec3 col = mix(deepOrange, brightGold, smoothstep(0.28, 0.65, plasma));
    col = mix(col, whiteCore, smoothstep(0.62, 0.92, plasma));

    // Solar limb darkening
    vec3 V = normalize(cameraPosition - vWorldPos);
    float mu = max(dot(normalize(vNormal), V), 0.0);
    float limb = 0.58 + 0.42 * pow(mu, 0.55);
    vec3 limbGlow = vec3(1.0, 0.52, 0.12) * pow(1.0 - mu, 3.0) * 0.45;

    gl_FragColor = vec4(col * limb * 1.15 + limbGlow, 1.0);
  }
`;

export const CORONA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const CORONA_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float glow = pow(clamp(1.0 - d, 0.0, 1.0), 3.4);
    float core = pow(clamp(1.0 - d, 0.0, 1.0), 8.0) * 0.55;
    vec3 col = mix(vec3(0.98, 0.56, 0.16), vec3(1.0, 0.92, 0.68), core);
    gl_FragColor = vec4(col, (glow * 0.62 + core * 0.25));
  }
`;
