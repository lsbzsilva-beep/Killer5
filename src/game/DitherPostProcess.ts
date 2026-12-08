import * as THREE from 'three';

/**
 * Atmospheric Survival Horror Post-Processing Shader
 * Modes (`uGraphicsMode`):
 *   0.0 = Modern / Padrão (Full ACES PBR + 16mm grain + threat vignette)
 *   1.0 = PS1 Classic (320px/chunky raster, 15-bit RGB555 quantization + 4x4 Bayer dither)
 *   2.0 = PS2 Survival Horror (Soft CRT raster, Silent-Hill-style halation bloom, scanlines & phosphor tint)
 *   3.0 = Found Footage (2000s MiniDV camcorder: subtle lens curvature, autofocus pulse, CCD halation & chroma bleed)
 */
export const DitherShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uResolution: { value: new THREE.Vector2(640, 360) },
    uPixelScale: { value: 1.0 },
    uGraphicsMode: { value: 3.0 },
    uFilmGrain: { value: 1.0 },
    uCamcorder: { value: 0.0 },
    uFocusBlur: { value: 0.0 },
    uDamagePulse: { value: 0.0 },
    uMuzzleBoost: { value: 0.0 },
    uSonarWave: { value: 0.0 },
    uSonarPulse: { value: 0.0 },
    uSonarProximity: { value: 0.0 },
    uFlashInvert: { value: 0.0 },
    uThreat: { value: 0.0 },
    uExhaustion: { value: 0.0 },
    uTime: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uPixelScale;
    uniform float uGraphicsMode;
    uniform float uFilmGrain;
    uniform float uCamcorder;
    uniform float uFocusBlur;
    uniform float uDamagePulse;
    uniform float uMuzzleBoost;
    uniform float uSonarWave;
    uniform float uSonarPulse;
    uniform float uSonarProximity;
    uniform float uFlashInvert;
    uniform float uThreat;
    uniform float uExhaustion;
    uniform float uTime;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float bayer4x4(vec2 p) {
      vec2 f = floor(mod(p, 4.0));
      float x0 = mod(f.x, 2.0);
      float y0 = mod(f.y, 2.0);
      float x1 = floor(f.x * 0.5);
      float y1 = floor(f.y * 0.5);
      float fine = mod(x0 + y0 * 2.0 + x0 * 2.0, 4.0); // 0,3,2,1 pattern
      float coarse = mod(x1 + y1 * 2.0 + x1 * 2.0, 4.0);
      return (fine * 4.0 + coarse) * 0.0625;
    }

    vec3 sampleLinearToSrgb(vec2 uv) {
      vec3 lin = texture2D(tDiffuse, clamp(uv, 0.001, 0.999)).rgb;
      return pow(max(lin, vec3(0.0)), vec3(1.0 / 2.2));
    }

    void main() {
      bool isPs1 = uGraphicsMode > 0.5 && uGraphicsMode < 1.5;
      bool isPs2 = uGraphicsMode >= 1.5 && uGraphicsMode < 2.5;
      bool isFoundFootage = uGraphicsMode >= 2.5;

      float effScale = uPixelScale;
      if (isPs1 || isPs2 || isFoundFootage) {
        effScale = max(uPixelScale, 1.0);
      }

      vec2 baseUv = vUv;
      if (isFoundFootage) {
        // Gentle 2000s MiniDV camcorder lens edge curvature (keeps center readable)
        vec2 lensOff = vUv - 0.5;
        float rSq = dot(lensOff, lensOff);
        baseUv = clamp(0.5 + lensOff * (1.0 + 0.048 * rSq), 0.001, 0.999);
      }

      vec2 gridRes = max(vec2(120.0), floor(uResolution / max(1.0, effScale)));
      vec2 cell = floor(baseUv * gridRes);
      vec2 sampleUv = effScale > 1.05 ? (cell + 0.5) / gridRes : baseUv;

      vec2 centered = baseUv - 0.5;
      float radial = length(centered);

      // Subtle lens aberration & horizontal shake during damage or high threat
      float chromShift = (
        uDamagePulse * 0.009 +
        uThreat * 0.0022 +
        (isPs2 ? 0.0008 : 0.0) +
        (isFoundFootage ? (0.0011 + radial * 0.0020 + uFocusBlur * 0.0016) : 0.0)
      ) * max(radial, isFoundFootage ? 0.28 : 0.0);
      if (uDamagePulse > 0.01) {
        sampleUv.x += sin(sampleUv.y * 84.0 + uTime * 34.0) * 0.01 * uDamagePulse * radial;
      }

      if (isFoundFootage) {
        // Occasional subtle MiniDV head-switch tracking shimmer near stress/damage
        float dvBandChance = 0.992 - (uThreat * 0.025 + uDamagePulse * 0.05);
        float dvBand = step(dvBandChance, fract(sin(floor(uTime * 15.0) * 54.17 + floor(sampleUv.y * 42.0) * 19.3) * 43758.5));
        sampleUv.x += dvBand * 0.0038 * sin(uTime * 52.0);
      }

      if (uCamcorder > 0.5) {
        float scanBand = step(0.994, fract(sin(floor(uTime * 12.0) * 78.233 + sampleUv.y * 19.0) * 43758.5));
        sampleUv.x += scanBand * 0.006 * sin(uTime * 60.0);
      }

      // Sonar Lens + Radio/Sensor threat distortion (intensifies with killer proximity & pulse beats)
      float sonarDistort = uCamcorder * clamp(uSonarProximity * 0.72 + uSonarPulse * (0.42 + uSonarProximity * 0.78), 0.0, 1.5);
      float sonarTear = 0.0;
      if (uCamcorder > 0.5 && sonarDistort > 0.01) {
        float bandFreq = 26.0 + uSonarProximity * 34.0;
        float bandTime = floor(uTime * (14.0 + uSonarProximity * 22.0));
        float rowHash = fract(sin(floor(sampleUv.y * bandFreq) * 91.7 + bandTime * 17.3) * 43758.5);
        sonarTear = step(0.93 - sonarDistort * 0.24, rowHash);
        sampleUv.x += sonarTear * sin(uTime * 68.0 + sampleUv.y * 110.0) * (0.008 + sonarDistort * 0.032);
        if (uSonarPulse > 0.02) {
          vec2 radialDir = radial > 0.0001 ? centered / radial : vec2(0.0);
          sampleUv += radialDir * sin(radial * 40.0 - uTime * 24.0) * 0.0055 * uSonarPulse * (0.3 + uSonarProximity);
        }
      }

      vec3 col;
      if (chromShift > 0.0004) {
        col.r = sampleLinearToSrgb(sampleUv + vec2(chromShift, 0.0)).r;
        col.g = sampleLinearToSrgb(sampleUv).g;
        col.b = sampleLinearToSrgb(sampleUv - vec2(chromShift, 0.0)).b;
      } else {
        col = sampleLinearToSrgb(sampleUv);
      }

      // Dynamic MiniDV camcorder autofocus hunting + CCD sensor curve
      if (isFoundFootage) {
        if (uFocusBlur > 0.01) {
          vec2 fStep = (2.8 * uFocusBlur) / gridRes;
          vec3 blurCol = (
            sampleLinearToSrgb(sampleUv + vec2(fStep.x, fStep.y)) +
            sampleLinearToSrgb(sampleUv + vec2(-fStep.x, fStep.y)) +
            sampleLinearToSrgb(sampleUv + vec2(fStep.x, -fStep.y)) +
            sampleLinearToSrgb(sampleUv + vec2(-fStep.x, -fStep.y))
          ) * 0.25;
          col = mix(col, blurCol, clamp(uFocusBlur * 0.72, 0.0, 0.72));
        }

        // Subtle horizontal DV 4:1:1 chroma bleed & CCD highlight halation
        vec3 sideCol = sampleLinearToSrgb(sampleUv + vec2(2.2 / gridRes.x, 0.0));
        float sideLum = dot(sideCol, vec3(0.299, 0.587, 0.114));
        float centerLum = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col, vec3(centerLum) + (sideCol - sideLum), 0.28);

        float ccdBlowout = smoothstep(0.46, 0.96, centerLum);
        col += col * ccdBlowout * vec3(0.32, 0.34, 0.30);

        // Cool-slate low-light CCD shadow floor + crisp contrast curve
        vec3 dvShadow = vec3(centerLum * 0.84, centerLum * 0.96, centerLum * 1.04);
        col = mix(col, dvShadow, (1.0 - smoothstep(0.06, 0.45, centerLum)) * 0.36);
        col = max(col, vec3(0.012, 0.016, 0.020));
      } else if (isPs2) {
        // PS2 genuine Silent Hill 2 / CRT Survival-Horror post-process:
        // 5-tap highlight halation bloom + muted olive/teal phosphor palette + subtle 16-bit fog dither
        vec2 texel = 2.6 / gridRes;
        vec3 linGlow = (
          texture2D(tDiffuse, clamp(sampleUv + vec2(texel.x, texel.y), 0.001, 0.999)).rgb +
          texture2D(tDiffuse, clamp(sampleUv + vec2(-texel.x, texel.y), 0.001, 0.999)).rgb +
          texture2D(tDiffuse, clamp(sampleUv + vec2(texel.x, -texel.y), 0.001, 0.999)).rgb +
          texture2D(tDiffuse, clamp(sampleUv + vec2(-texel.x, -texel.y), 0.001, 0.999)).rgb +
          texture2D(tDiffuse, clamp(sampleUv + vec2(0.0, texel.y * 1.4), 0.001, 0.999)).rgb
        ) * 0.2;
        vec3 glow = pow(max(linGlow, vec3(0.0)), vec3(1.0 / 2.2));
        float glowLum = dot(glow, vec3(0.299, 0.587, 0.114));
        float halation = smoothstep(0.28, 0.88, glowLum);
        col += glow * halation * vec3(1.06, 0.98, 0.88) * 0.44;

        // Signature moody olive/cyan shadows + warm tungsten highlights
        float ps2Lum = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 coolShadow = vec3(ps2Lum * 0.78, ps2Lum * 0.94, ps2Lum * 0.88);
        vec3 warmHighlight = vec3(ps2Lum * 1.04, ps2Lum * 0.97, ps2Lum * 0.86);
        vec3 graded = mix(coolShadow, warmHighlight, smoothstep(0.18, 0.72, ps2Lum));
        col = mix(col, graded, 0.34);
        // Deep ink-black PS2 contrast curve
        col = pow(clamp(col * 1.08, 0.0, 1.0), vec3(1.14));
      } else {
        // Atmospheric subterranean color grading
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col, vec3(lum * 0.86, lum * 0.96, lum * 1.08), (1.0 - smoothstep(0.05, 0.55, lum)) * 0.22);
      }

      col = clamp(col + vec3(uMuzzleBoost * 0.24), 0.0, 1.0);

      // Sonar Lens night-vision optics & expanding scan ring
      float sonarRing = 0.0;
      if (uSonarWave > 0.01) {
        float waveR = (1.0 - uSonarWave) * 0.88;
        sonarRing = smoothstep(0.065, 0.0, abs(radial - waveR)) * uSonarWave;
      }

      float threatRing = 0.0;
      if (uCamcorder > 0.5) {
        float nvLum = dot(col, vec3(0.299, 0.587, 0.114));
        float scan = mod(floor(vUv.y * uResolution.y), 2.0) > 0.5 ? -0.032 : 0.022;
        float irNoise = (hash12(cell + floor(uTime * 24.0)) - 0.5) * (0.045 + sonarDistort * 0.11);
        float nvVal = clamp(pow(nvLum, 0.88) * 1.18 + scan + irNoise, 0.0, 1.0);
        vec3 nvTint = mix(vec3(0.02, 0.10, 0.11), vec3(0.32, 0.95, 0.86), nvVal);
        col = mix(col, nvTint, 0.78);

        if (uSonarPulse > 0.01) {
          float pulseR = (1.0 - uSonarPulse) * 0.92;
          threatRing = smoothstep(0.085, 0.0, abs(radial - pulseR)) * uSonarPulse * (0.42 + uSonarProximity * 0.58);
        }
      }

      if (sonarRing > 0.02) {
        col += vec3(0.22, 0.85, 0.96) * sonarRing * 0.48;
      }

      // 1-bit digital interference pulse ONLY on Sonar Lens when killer is detected nearby
      if (uCamcorder > 0.5 && (uSonarProximity > 0.01 || uSonarPulse > 0.01)) {
        float curLum = dot(col, vec3(0.299, 0.587, 0.114));
        float crushScale = 1.0 + floor(sonarDistort * 2.2);
        vec2 coarseCell = floor(cell / crushScale);
        float pulseFlicker = (hash12(coarseCell + floor(uTime * 32.0)) - 0.5) * (0.14 + uSonarProximity * 0.28);
        float crushedLum = clamp((curLum - 0.44) * (1.16 + sonarDistort * 0.45) + 0.5 + pulseFlicker, 0.0, 1.0);
        float bit1 = step(bayer4x4(coarseCell) * 0.92 + 0.04, crushedLum);
        vec3 dither1BitCol = mix(vec3(0.02, 0.04, 0.05), vec3(0.76, 0.97, 1.0), bit1);

        float edgeZone = smoothstep(0.24 - uSonarProximity * 0.14, 0.74, radial);
        float pulseBurst = uSonarPulse * (0.36 + uSonarProximity * 0.62);
        float bitMix = clamp(
          uSonarProximity * 0.55 * edgeZone +
          pulseBurst * 0.62 +
          sonarTear * (0.55 + uSonarProximity * 0.45) +
          threatRing * 0.82,
          0.0,
          0.95
        );
        col = mix(col, dither1BitCol, bitMix);

        if (threatRing > 0.12) {
          col = mix(col, vec3(1.0, 0.24, 0.22), threatRing * 0.72);
        }
        if (sonarTear > 0.5 && uSonarPulse > 0.25) {
          col = mix(col, vec3(1.0, 0.28, 0.24), 0.35 * uSonarPulse);
        }
      }

      // PS1 15-bit RGB555 quantization + ordered 4x4 Bayer dithering
      if (isPs1) {
        float dither = bayer4x4(cell) - 0.5;
        col = floor(clamp(col, 0.0, 1.0) * 24.0 + dither * 0.85 + 0.5) / 24.0;
      } else if (isPs2) {
        // PS2 16-bit framebuffer dither + 480i interlaced CRT scanlines + phosphor aperture mask
        float dither16 = (bayer4x4(cell) - 0.5) * 0.65;
        col = floor(clamp(col, 0.0, 1.0) * 38.0 + dither16 + 0.5) / 38.0;
        float interlacePhase = mod(floor(uTime * 30.0), 2.0) * 1.57;
        float crtScan = sin(vUv.y * 448.0 * 3.14159 + interlacePhase) * 0.026;
        float aperture = mix(0.975, 1.025, step(0.5, fract(vUv.x * gridRes.x * 0.5)));
        float crtNoise = (hash12(cell + floor(uTime * 22.0)) - 0.5) * 0.032;
        col = clamp((col * aperture) + crtScan + crtNoise, 0.0, 1.0);
      } else if (isFoundFootage) {
        // Subtle 2000s MiniDV interlaced shimmer & low-light sensor noise
        float dvScan = sin(baseUv.y * 480.0 * 3.14159 + mod(floor(uTime * 24.0), 2.0) * 1.57) * 0.014;
        float noiseAmp = (uFilmGrain > 0.5 ? 0.038 : 0.020) + uThreat * 0.032;
        float dvNoise = (hash12(floor(baseUv * gridRes * 0.85) + floor(uTime * 24.0)) - 0.5) * noiseAmp;
        col = clamp(col + dvScan + dvNoise, 0.0, 1.0);
      } else if (uFilmGrain > 0.5) {
        float grainAmt = 0.018 + uThreat * 0.028;
        float grain = (hash12(floor(vUv * uResolution) + floor(uTime * 18.0)) - 0.5) * grainAmt;
        col += grain;
      }

      // Tunnel-vision vignette, camcorder lens hood falloff, fatigue narrowing & red blood damage border
      float vigOuter = (isFoundFootage ? 0.89 : 0.94) - uCamcorder * 0.05 - uThreat * 0.14 - uExhaustion * 0.14;
      float vigInner = (isFoundFootage ? 0.24 : 0.28) - uThreat * 0.05 - uExhaustion * 0.04;
      float vig = smoothstep(vigOuter, vigInner, radial);
      col *= mix((isPs1 ? 0.34 : isPs2 ? 0.30 : isFoundFootage ? 0.26 : 0.42) - uThreat * 0.14 - uExhaustion * 0.1, 1.0, vig);

      if (uDamagePulse > 0.01) {
        float edgeMask = smoothstep(0.24, 0.72, radial);
        col = mix(col, vec3(0.62, 0.04, 0.04), clamp(edgeMask * uDamagePulse * 0.75, 0.0, 0.82));
      }

      // Strobe Flash blinding peak
      if (uFlashInvert > 0.01) {
        vec3 flashWhite = vec3(0.95, 0.98, 1.0);
        col = mix(col, flashWhite, clamp(uFlashInvert * 0.88, 0.0, 0.95));
      }

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};
