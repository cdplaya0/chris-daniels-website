/**
 * Adapted from Subframe Motion "Ribbon gallery".
 *
 * MIT License
 * Copyright (c) 2026 Subframe
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

const VERTEX = `precision highp float;attribute vec2 aPosition;attribute vec2 aUv;attribute float aBand;uniform float uProgress;uniform vec2 uScale;varying vec2 vUv;varying float vBand;void main(){vUv=aUv;vBand=aBand;float envelope=sin(uProgress*3.14159265);float edge=pow(abs(aPosition.x),2.5);float wave=sin(aPosition.x*4.0+aBand*1.15+uProgress*4.0);float x=aPosition.x+edge*wave*envelope*.16;float y=aPosition.y+edge*sin(aBand*.63+uProgress*5.0)*envelope*.16;float z=edge*cos(aBand*.72+uProgress*4.0)*envelope*.38;float perspective=1.0/(1.0-z*.35);gl_Position=vec4(x*uScale.x*perspective,y*uScale.y*perspective,0.0,1.0);}`;
const FRAGMENT = `precision highp float;uniform sampler2D uFrom;uniform sampler2D uTo;uniform float uProgress;varying vec2 vUv;varying float vBand;void main(){float boundary=uProgress*1.5-.25;float edge=smoothstep(boundary-.11,boundary+.11,vUv.x+sin(vBand*.72)*.09);float blend=1.0-edge;if(uProgress<.001)blend=0.0;if(uProgress>.999)blend=1.0;vec4 color=mix(texture2D(uFrom,vUv),texture2D(uTo,vUv),blend);gl_FragColor=color;}`;

export function enhanceRibbonGallery(gallery) {
  const stage = gallery.querySelector('.gallery-stage');
  const track = gallery.querySelector('.gallery-track');
  const controls = gallery.querySelector('.gallery-controls');
  if (!stage || !track || !controls) return;

  const slides = [...track.querySelectorAll('img')];
  const previous = controls.querySelector('.gallery-prev');
  const next = controls.querySelector('.gallery-next');
  const count = controls.querySelector('.gallery-count');
  const announcement = controls.querySelector('.gallery-announcement');
  if (slides.length < 2 || !previous || !next || !count || !announcement) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'gallery-webgl';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  stage.prepend(canvas);

  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) {
    canvas.remove();
    return;
  }

  let current = 0;
  let destination = 1;
  let progress = 0;
  let request = 0;
  let ready = false;
  let failed = false;
  let alive = true;
  let dragged = null;
  let program = null;
  let buffer = null;
  let draw = () => {};
  const shaders = [];
  const textures = [];
  const loadedImages = [];
  const loaded = new Set();
  const aspects = [];

  const setStaticState = (index, announce = false) => {
    current = Math.max(0, Math.min(slides.length - 1, index));
    track.scrollTo({ left: current * track.clientWidth, behavior: 'instant' });
    count.textContent = `${current + 1} / ${slides.length}`;
    previous.setAttribute('aria-disabled', String(current === 0));
    next.setAttribute('aria-disabled', String(current >= slides.length - 1));
    slides.forEach((slide, imageIndex) => {
      slide.setAttribute('aria-hidden', String(imageIndex !== current));
    });
    const slide = slides[current];
    const width = Number(slide.getAttribute('width')) || slide.naturalWidth;
    const height = Number(slide.getAttribute('height')) || slide.naturalHeight;
    if (width && height) track.style.setProperty('--gallery-ratio', `${width} / ${height}`);
    if (announce) announcement.textContent = `Image ${current + 1} of ${slides.length}: ${slide.alt}`;
  };

  const fallback = () => {
    if (failed) return;
    failed = true;
    cancelAnimationFrame(request);
    stage.classList.remove('is-webgl-ready');
    canvas.hidden = true;
    setStaticState(current);
  };

  try {
    const compileShader = (kind, source) => {
      const shader = gl.createShader(kind);
      if (!shader) throw new Error('Shader unavailable');
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Shader compilation failed');
      return shader;
    };

    program = gl.createProgram();
    if (!program) throw new Error('WebGL program unavailable');
    gl.attachShader(program, compileShader(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('WebGL link failed');
    gl.useProgram(program);

    const data = [];
    const bands = 26;
    const segments = 44;
    for (let band = 0; band < bands; band += 1) {
      for (let segment = 0; segment < segments; segment += 1) {
        const push = (x, y) => {
          const u = x / segments;
          const v = (band + y) / bands;
          data.push(u * 2 - 1, 1 - v * 2, u, 1 - v, band);
        };
        push(segment, 0);
        push(segment + 1, 0);
        push(segment, 1);
        push(segment, 1);
        push(segment + 1, 0);
        push(segment + 1, 1);
      }
    }

    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    for (const [name, length, offset] of [['aPosition', 2, 0], ['aUv', 2, 8], ['aBand', 1, 16]]) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, length, gl.FLOAT, false, 20, offset);
    }

    const progressUniform = gl.getUniformLocation(program, 'uProgress');
    const scaleUniform = gl.getUniformLocation(program, 'uScale');
    const fromUniform = gl.getUniformLocation(program, 'uFrom');
    const toUniform = gl.getUniformLocation(program, 'uTo');

    draw = () => {
      if (!alive || failed || !program || !loaded.has(current) || !loaded.has(destination)) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform1f(progressUniform, progress);
      const imageAspect = aspects[current] + (aspects[destination] - aspects[current]) * progress;
      const canvasAspect = canvas.width / canvas.height;
      gl.uniform2f(
        scaleUniform,
        0.98 * Math.min(1, imageAspect / canvasAspect),
        0.98 * Math.min(1, canvasAspect / imageAspect),
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[current]);
      gl.uniform1i(fromUniform, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textures[destination]);
      gl.uniform1i(toUniform, 1);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 5);
    };

    slides.forEach((slide, index) => {
      const texture = gl.createTexture();
      if (!texture) throw new Error('WebGL texture unavailable');
      textures.push(texture);
      const image = new Image();
      loadedImages.push(image);
      image.decoding = 'async';
      image.onload = () => {
        if (!alive) return;
        try {
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          aspects[index] = image.naturalWidth / image.naturalHeight;
          loaded.add(index);
          if (loaded.size === slides.length) {
            ready = true;
            canvas.hidden = false;
            stage.classList.add('is-webgl-ready');
            track.tabIndex = 0;
            resize();
          }
        } catch {
          fallback();
        }
      };
      image.onerror = fallback;
      image.src = slide.dataset.ribbonSrc || slide.currentSrc || slide.src;
    });
  } catch {
    fallback();
  }

  const commit = (index, announce = true) => {
    cancelAnimationFrame(request);
    progress = 0;
    destination = Math.max(0, Math.min(slides.length - 1, index));
    setStaticState(destination, announce);
    draw();
  };

  const transition = (index, instant = false) => {
    const target = Math.max(0, Math.min(slides.length - 1, index));
    if (target === current) return;
    cancelAnimationFrame(request);
    if (instant || motionPreference.matches || failed || !ready) {
      commit(target);
      return;
    }
    destination = target;
    progress = 0;
    let start = 0;
    const tick = (time) => {
      if (!alive || document.hidden || failed) return;
      if (!start) start = time;
      const fraction = Math.min(1, (time - start) / 650);
      progress = fraction * fraction * (3 - 2 * fraction);
      draw();
      if (fraction < 1) request = requestAnimationFrame(tick);
      else commit(target);
    };
    request = requestAnimationFrame(tick);
  };

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const maximumPixels = 3600000;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(maximumPixels / Math.max(1, rect.width * rect.height)));
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    draw();
  };

  previous.addEventListener('click', (event) => transition(current - 1, event.detail === 0));
  next.addEventListener('click', (event) => transition(current + 1, event.detail === 0));
  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      transition(current - 1, true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      transition(current + 1, true);
    }
  });
  track.addEventListener('scroll', () => {
    if (ready && !failed) return;
    const index = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    if (index !== current) setStaticState(index, true);
  }, { passive: true });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !ready || failed || motionPreference.matches) return;
    dragged = { id: event.pointerId, x: event.clientX };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragged || dragged.id !== event.pointerId) return;
    const target = current + (dragged.x - event.clientX > 0 ? 1 : -1);
    if (Math.abs(dragged.x - event.clientX) > Math.max(40, canvas.clientWidth * 0.12)) {
      dragged = null;
      transition(target);
    }
  });
  canvas.addEventListener('pointerup', () => { dragged = null; });
  canvas.addEventListener('pointercancel', () => { dragged = null; });
  canvas.addEventListener('lostpointercapture', () => { dragged = null; });

  const onMotionChange = () => {
    if (motionPreference.matches && progress > 0) commit(destination);
  };
  const onVisibilityChange = () => {
    if (document.hidden) cancelAnimationFrame(request);
    else if (progress > 0) commit(destination);
  };
  const onContextLost = (event) => {
    event.preventDefault();
    fallback();
  };

  motionPreference.addEventListener('change', onMotionChange);
  document.addEventListener('visibilitychange', onVisibilityChange);
  canvas.addEventListener('webglcontextlost', onContextLost);
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  track.classList.add('is-enhanced');
  controls.hidden = false;
  setStaticState(0);

  return () => {
    alive = false;
    cancelAnimationFrame(request);
    observer.disconnect();
    window.removeEventListener('resize', resize);
    motionPreference.removeEventListener('change', onMotionChange);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    loadedImages.forEach((image) => {
      image.onload = null;
      image.onerror = null;
    });
    textures.forEach((texture) => gl.deleteTexture(texture));
    shaders.forEach((shader) => gl.deleteShader(shader));
    if (buffer) gl.deleteBuffer(buffer);
    if (program) gl.deleteProgram(program);
  };
}
