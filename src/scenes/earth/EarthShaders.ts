/**
 * Physically inspired GLSL shaders for EarthLab's upgraded planetary Earth.
 * - Normal-mapped terrain relief (cotangent frame via screen-space derivatives)
 * - Ocean & river Fresnel specular glint strictly masked by NASA water map
 * - Geographically accurate NASA Black Marble city-light extraction (removes raw blue moonlight)
 * - Subtle cloud shadow projection onto sunlit terrain
 * - Gradual twilight terminator scattering
 * - Thin two-layer Rayleigh atmospheric scattering (inner limb + subtle outer halo)
 */

export const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uNormalMap;
  uniform sampler2D uSpecularMap;
  uniform sampler2D uCloudMap;
  uniform sampler2D uBordersMap;
  uniform vec3 uSunDir;
  uniform float uCloudOffsetU;
  uniform float uShowClouds;
  uniform float uShowCityLights;
  uniform float uShowAtmosphere;
  uniform float uShowBorders;
  uniform float uAmbientBoost;
  uniform float uNormalStrength;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  // Screen-space cotangent frame normal perturbation (Christian Schüler)
  vec3 perturbNormal(vec3 N, vec3 V, vec2 uv, vec3 mapN) {
    vec3 dp1 = dFdx(-V);
    vec3 dp2 = dFdy(-V);
    vec2 duv1 = dFdx(uv);
    vec2 duv2 = dFdy(uv);

    vec3 dp2perp = cross(dp2, N);
    vec3 dp1perp = cross(N, dp1);
    vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
    vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;

    float invmax = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-8);
    mat3 TBN = mat3(T * invmax, B * invmax, N);
    return normalize(TBN * mapN);
  }

  void main() {
    vec3 geomN = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Sample satellite maps
    vec3 dayRaw = texture2D(uDayMap, vUv).rgb;
    vec3 nightRaw = texture2D(uNightMap, vUv).rgb;
    float specMask = texture2D(uSpecularMap, vUv).r; // White = ocean/river/lake, Black = land
    float landMask = 1.0 - smoothstep(0.18, 0.72, specMask);

    // Apply tangent-space terrain normal relief primarily on land (keeps oceans glass-smooth)
    vec3 mapN = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;
    mapN.xy *= uNormalStrength * (0.12 + 0.88 * landMask);
    vec3 N = perturbNormal(geomN, V, vUv, normalize(mapN));

    // Geometric ndotl governs planetary day/night terminator; perturbed N adds micro-relief
    float geomNdotL = dot(geomN, L);
    float microNdotL = dot(N, L);

    // Gradual realistic twilight transition
    float dayFactor = smoothstep(-0.11, 0.14, geomNdotL);
    float diffuse = max(microNdotL, 0.0);
    float directLight = pow(diffuse, 0.88);

    // Subtle cloud shadows projected onto sunlit ground/ocean
    float cloudShadow = 1.0;
    if (uShowClouds > 0.5 && geomNdotL > -0.05) {
      vec2 shadowUv = vec2(fract(vUv.x - uCloudOffsetU - 0.0028), clamp(vUv.y + 0.0014, 0.0, 1.0));
      float cDens = texture2D(uCloudMap, shadowUv).a;
      cloudShadow = 1.0 - smoothstep(0.14, 0.78, cDens) * 0.22 * smoothstep(-0.02, 0.22, geomNdotL);
    }

    // Vibrant Google Earth-inspired daylight color grading (lush land, rich cerulean oceans, crisp snow)
    float luma = dot(dayRaw, vec3(0.299, 0.587, 0.114));
    vec3 vividDay = mix(vec3(luma), dayRaw, 1.24);
    // Lift ocean blues subtly so deep water reads rich sapphire rather than near-black
    vec3 oceanBoost = mix(vividDay, vividDay * vec3(1.06, 1.26, 1.52) + vec3(0.0, 0.015, 0.042), specMask * 0.72);
    float shade = uAmbientBoost + (1.0 - uAmbientBoost) * pow(directLight, 0.78) * cloudShadow;
    vec3 sunTint = mix(vec3(1.0, 0.94, 0.86), vec3(1.0, 1.0, 0.98), smoothstep(0.0, 0.42, geomNdotL));
    vec3 dayColor = oceanBoost * sunTint * shade * 1.38;

    // Gentle filmic shoulder so polar ice sheets stay crisp without blowing out
    dayColor = dayColor / (dayColor + vec3(0.88)) * 1.62;

    // Crisp restrained ocean specular glint (water + rivers/lakes only)
    vec3 H = normalize(L + V);
    float specBase = max(dot(geomN, H), 0.0);
    float oceanSunGlint = pow(specBase, 52.0) * 0.34 + pow(specBase, 12.0) * 0.05;
    float fresnel = pow(1.0 - max(dot(geomN, V), 0.0), 3.6);
    float glintMask = specMask * smoothstep(-0.02, 0.22, geomNdotL) * cloudShadow;
    dayColor += vec3(0.88, 0.95, 1.0) * oceanSunGlint * glintMask;

    // Subtle dark-side visibility (Google Earth deep blue nightside so coastlines stay legible)
    vec3 nightBase = oceanBoost * vec3(0.065, 0.095, 0.155);

    // Extract REAL golden-amber NASA Black Marble city lights (strips raw blue moonlight artifact!)
    vec3 cityEmission = vec3(0.0);
    if (uShowCityLights > 0.5) {
      // Raw night map uses sRGB-decoded warm clusters (red >= green > blue); moonlight tint is blue-dominant
      float warmExcess = max(0.0, nightRaw.r - nightRaw.b * 0.56);
      float warmRatio = smoothstep(0.012, 0.12, warmExcess);
      float brightness = smoothstep(0.04, 0.52, max(nightRaw.r, nightRaw.g * 0.95));
      float intensity = brightness * warmRatio;
      intensity = clamp(pow(intensity, 0.88) * 1.45, 0.0, 1.0);
      // Strictly mask to land + dark hemisphere
      float nightMask = smoothstep(0.05, -0.18, geomNdotL);
      vec3 lightColor = mix(vec3(1.0, 0.66, 0.26), vec3(1.0, 0.93, 0.74), smoothstep(0.28, 0.86, intensity));
      cityEmission = lightColor * intensity * landMask * nightMask * 2.55;
    }

    vec3 darkSide = nightBase + cityEmission;

    // Blend day and night smoothly across twilight
    vec3 surface = mix(darkSide, dayColor, dayFactor);

    // Crisp anti-aliased Natural Earth 50m international borders & coastlines (Google Earth style)
    if (uShowBorders > 0.5) {
      vec4 borderSample = texture2D(uBordersMap, vUv);
      float bAlpha = borderSample.a * (0.38 + 0.52 * dayFactor);
      surface = mix(surface, borderSample.rgb, clamp(bAlpha, 0.0, 0.82));
    }

    // Subtle solar refraction glow right along the dawn/dusk terminator line
    if (uShowAtmosphere > 0.5) {
      float terminator = exp(-pow((geomNdotL + 0.005) / 0.085, 2.0));
      surface += vec3(0.95, 0.48, 0.20) * terminator * 0.085;

      // Crisp Google Earth-style Rayleigh horizon haze on the sunlit limb
      float limbScatter = pow(fresnel, 0.85);
      float sunLimb = smoothstep(-0.22, 0.45, geomNdotL);
      surface += mix(vec3(0.22, 0.50, 0.92), vec3(0.48, 0.82, 1.0), sunLimb) * limbScatter * (0.08 + 0.48 * sunLimb);
    }

    gl_FragColor = vec4(surface, 1.0);
  }
`;

export const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uIntensity;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    // Tight BackSide horizon rim — thin orbital blue veil like ISS imagery (no thick neon outline)
    float viewDot = max(0.0, dot(-N, V));
    float rim = pow(clamp(viewDot, 0.0, 1.0), 4.6);
    float sunFactor = smoothstep(-0.28, 0.5, dot(N, L));

    // Faint warm dusk tint right where sunset crosses the atmospheric edge
    float terminator = exp(-pow((dot(N, L) + 0.02) / 0.16, 2.0));
    vec3 blueAir = mix(vec3(0.14, 0.38, 0.78), vec3(0.42, 0.78, 1.0), sunFactor);
    vec3 color = mix(blueAir, vec3(0.85, 0.56, 0.34), terminator * 0.18);

    float alpha = rim * (0.04 + 0.96 * sunFactor) * uIntensity;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.75));
  }
`;

export const CLOUDS_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const CLOUDS_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDir;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    // Smooth RGBA cloud texture stores crisp anti-aliased density in alpha channel
    float cloudAlpha = texture2D(uCloudMap, vUv).a;

    float ndotl = dot(normalize(vWorldNormal), normalize(uSunDir));
    float lit = smoothstep(-0.14, 0.24, ndotl);

    // Subtle warm sunlight on cloud tops, cool soft blue-grey on twilight/night side
    vec3 sunlitCol = mix(vec3(0.84, 0.89, 0.95), vec3(0.99, 0.99, 1.0), smoothstep(0.2, 0.8, cloudAlpha));
    vec3 duskCol = vec3(0.94, 0.66, 0.46);
    float twilight = exp(-pow((ndotl + 0.01) / 0.10, 2.0));
    vec3 nightCol = vec3(0.06, 0.09, 0.14);

    vec3 color = mix(nightCol, sunlitCol, lit) + duskCol * twilight * 0.14;
    // Keep nightside clouds nearly invisible so NASA Black Marble city lights shine clearly underneath
    float finalAlpha = cloudAlpha * uOpacity * (0.04 + 0.96 * lit);

    gl_FragColor = vec4(color, finalAlpha);
  }
`;
