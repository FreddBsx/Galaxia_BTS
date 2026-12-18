// Galaxia BTS para ARMY. Personaliza textoAnillo, mensajesBonitos y mensajesImagen.
let escena, camara, renderizador, emblemaBTS, controles, fuente;
let lluviaEmblemasActiva = false, ultimaImagenBTS = -1;
let objetosMensaje = [];
let objetosTextoAnillo = [];
let sistemaParticulas = null;
let particulas = [];
let imagenCentro = null;
let puntosEmblemaBTS = null;
let tituloBTS = null;
let eraVertical = null;
let ultimoFrame = performance.now();
const emblemasCayendo = [];
// Detecta móviles y tablets (incluye iPad, que se anuncia como Mac con pantalla táctil).
const ES_MOVIL = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 1100);

const cargadorTexturas = new THREE.TextureLoader();
const cargadorFuentes = new THREE.FontLoader();

const textoAnillo = "BTS Y ARMY, SIETE ESTRELLAS, UN MISMO UNIVERSO   ";

const mensajesBonitos = [
  "BTS", "ARMY", "BTS & ARMY", "PURPLE YOU", "BORahae", "SIETE ESTRELLAS",
  "SIETE VOCES, UN UNIVERSO", "BRILLA CON BTS", "ARMY, AQUÍ HAY LUZ",
  "QUE TU DÍA TENGA MÚSICA", "UN RINCÓN PARA SOÑAR", "TU LUZ TAMBIÉN CUENTA",
  "SIEMPRE HAY UN NUEVO COMIENZO", "CELEBRA LO QUE ERES", "SIGUE A TU RITMO",
  "MERECES ALEGRÍA", "TU HISTORIA IMPORTA", "ARMY BRILLA EN TODAS PARTES",
  "BTS EN EL CORAZÓN", "UNIVERSO MORADO", "QUE NUNCA FALTE ESPERANZA",
  "SIETE CAMINOS, UN MISMO CIELO", "SIÉNTETE ORGULLOSA DE TI",
  "PEQUEÑOS PASOS, GRANDES SUEÑOS", "ERES PARTE DE ESTA GALAXIA",
  "DESCANSA, RESPIRA Y VUELVE A BRILLAR", "HAY LUZ EN TI", "ARMY CON AMOR",
  "BORAHAE", "BTS X ARMY", "SIGUE SIENDO TÚ", "UN DÍA A LA VEZ"
];

const mensajesImagen = [
  "Gracias por ponerle un poco más de luz a tantos días. Con cariño, ARMY.",
  "Siete artistas, una galaxia de recuerdos y una comunidad que acompaña.",
  "Que siempre encuentres una canción de BTS para hacerte compañía.",
  "Tu brillo también forma parte de este universo morado."
];

const mensajesDelDia = [
  "ARMY: recuerda darte el mismo cariño que compartes con los demás.",
  "Que hoy encuentres un motivo pequeño para sonreír.",
  "Tu esfuerzo cuenta, incluso cuando nadie lo ve.",
  "Sigue a tu ritmo; cada paso merece celebrarse.",
  "Que la música de BTS te acompañe en un día bonito.",
  "No tienes que tener todo resuelto para sentir orgullo de ti.",
  "Tu historia importa y merece espacio para crecer.",
  "Respira, descansa y vuelve cuando tengas energía.",
  "Un día difícil no define todo lo que eres.",
  "Que nunca te falten personas que te hagan sentir en casa.",
  "Gracias por compartir este universo con ARMY.",
  "Date permiso para disfrutar tus pequeños logros.",
  "Sigue brillando a tu manera; no hay prisa.",
  "BTS y ARMY: recuerdos, música y compañía.",
  "Ojalá hoy recibas un poco de la alegría que das.",
  "Tu luz también cuenta en esta galaxia."
];

const cancionesBTS = [
  { titulo: "Dynamite", id: "gdZLi9oWNZg" },
  { titulo: "Butter", id: "WMweEpGlu_U" },
  { titulo: "Boy With Luv", id: "XsX3ATc3FbA" },
  { titulo: "Spring Day", id: "xEeFrLSkMm8" },
  { titulo: "Permission to Dance", id: "CuklIb9d3fI" },
  { titulo: "DNA", id: "MBdVXkSdhwU" },
  { titulo: "IDOL", id: "pBuZEGYXA6E" },
  { titulo: "Fake Love", id: "7C2z4GqqS5E" },
  { titulo: "Life Goes On", id: "-5q5mZbe3V8" }
];

function crearEstrellasCSS(cantidad) {
    const cielo = document.getElementById('cielo-estrellas');
    for (let i = 0; i < cantidad; i++) {
        const estrella = document.createElement('div');
        estrella.classList.add('estrella');
        const tamaño = Math.random() * 2 + 1;
        estrella.style.width = tamaño + 'px';
        estrella.style.height = tamaño + 'px';
        estrella.style.left = Math.random() * 100 + '%';
        estrella.style.top = Math.random() * 100 + '%';
        estrella.style.setProperty('--retraso', Math.random() * 5 + 's');
        estrella.style.setProperty('--duracion', (Math.random() * 4 + 2) + 's');
        cielo.appendChild(estrella);
    }
}

function cargarRecursos() {
    // La fuente viene incluida como script (lib/fuente-gentilis.js): funciona también sin servidor.
    if (window.FUENTE_GENTILIS) {
        fuente = new THREE.Font(window.FUENTE_GENTILIS);
        return Promise.resolve();
    }
    return Promise.race([new Promise(r => setTimeout(r, 10000)), Promise.all([
        new Promise((resolver) => {
            cargadorFuentes.load(
                'lib/gentilis_regular.typeface.json',
                (fuenteCargada) => {
                    fuente = fuenteCargada;
                    resolver();
                },
                undefined,
                (error) => {
                    console.error('Error cargando la fuente:', error);
                    resolver();
                }
            );
        })
    ])]);
}

function simularCarga() {
    const textoProgreso = document.getElementById('texto-progreso');
    let progreso = 0;

    const intervalo = setInterval(() => {
        progreso += 1;
        if (progreso <= 100) {
            textoProgreso.textContent = progreso + '%';
        } else {
            clearInterval(intervalo);
            animacionFinalCarga();
        }
    }, 30);
}

function animacionFinalCarga() {
    const textoProgreso = document.getElementById('texto-progreso');

    textoProgreso.textContent = '¡La galaxia BTS está lista!';
    textoProgreso.style.color = '#bb86fc';
    textoProgreso.style.fontSize = '20px';

    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            crearDestelloBTS();
        }, i * 100);
    }

    setTimeout(() => {
        document.getElementById('cargando').style.display = 'none';
        try { inicializarEscena(); } catch (err) { console.error(err); mostrarErrorWebGL(); }
    }, 1500);
}

function mostrarErrorWebGL() {
    document.getElementById('cargando').style.display = 'flex';
    document.querySelector('#cargando h2').textContent = 'No se pudo mostrar la galaxia';
    document.getElementById('puntos-cargando').style.display = 'none';
    const t = document.getElementById('texto-progreso');
    t.style.fontSize = '16px';
    t.textContent = 'Tu navegador no permite gráficos 3D (WebGL). Prueba abrirlo en Chrome o Safari.';
}

function crearDestelloBTS() {
    const emblemaBTS = document.createElement('div');
    emblemaBTS.innerHTML = '💜';
    emblemaBTS.style.position = 'absolute';
    emblemaBTS.style.fontSize = (Math.random() * 20 + 15) + 'px';
    emblemaBTS.style.left = Math.random() * 100 + 'vw';
    emblemaBTS.style.top = Math.random() * 100 + 'vh';
    emblemaBTS.style.color = '#c7a6ff';
    emblemaBTS.style.textShadow = '0 0 10px #bb86fc';
    emblemaBTS.style.zIndex = '101';
    emblemaBTS.style.pointerEvents = 'none';
    emblemaBTS.style.animation = `explosionBTS 1.5s ease-out forwards`;

    document.getElementById('cargando').appendChild(emblemaBTS);

    setTimeout(() => {
        if (emblemaBTS.parentNode) emblemaBTS.parentNode.removeChild(emblemaBTS);
    }, 1500);
}



function inicializarEscena() {
    escena = new THREE.Scene();
    escena.background = null;

    camara = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camara.position.set(0, 8, 30);

    const contenedor = document.getElementById('contenedor-escena');
    renderizador = new THREE.WebGLRenderer({
        antialias: (window.devicePixelRatio || 1) < 2,
        alpha: true,
        powerPreference: "high-performance"
    });
    renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, ES_MOVIL ? 1.75 : 2));
    renderizador.setSize(contenedor.clientWidth, contenedor.clientHeight);
    renderizador.toneMapping = THREE.ACESFilmicToneMapping;
    renderizador.toneMappingExposure = 1.2;
    renderizador.setClearColor(0x000000, 0);

    contenedor.appendChild(renderizador.domElement);

    controles = new THREE.OrbitControls(camara, renderizador.domElement);
    controles.enableDamping = true;
    controles.dampingFactor = 0.05;
    controles.rotateSpeed = 0.5;
    controles.enableZoom = true;
    controles.autoRotate = true;
    controles.autoRotateSpeed = 0.2;
    controles.minDistance = 15;
    controles.maxDistance = 50;
    controles.enablePan = false;


    const luzAmbiental = new THREE.AmbientLight(0x57427a, 0.4);
    escena.add(luzAmbiental);

    const luzDireccional = new THREE.DirectionalLight(0xffffff, 1.5);
    luzDireccional.position.set(10, 10, 5);
    escena.add(luzDireccional);

    const luzPunto = new THREE.PointLight(0xc7a6ff, 0.8, 50);
    luzPunto.position.set(0, 0, 10);
    escena.add(luzPunto);

    const luzTrasera = new THREE.DirectionalLight(0x523d83, 0.6);
    luzTrasera.position.set(-5, -5, -5);
    escena.add(luzTrasera);

    crearTituloBTS();
    crearEmblemaBTS();
    crearAnilloTexto();
    crearCampoEstrellas();
    crearMensajesBonitos();
    crearPalabrasExtra();
    crearParticulasFlotantes();

    aplicarEncuadre(true);
    configurarEventos();

    animar();
}

function crearTituloBTS() {
    if (fuente) {
        const geometriaTexto = new THREE.TextGeometry("BTS & ARMY", {
            font: fuente,
            size: 1.15,
            height: 0.5,
            curveSegments: ES_MOVIL ? 6 : 12,
            bevelEnabled: true,
            bevelThickness: 0.1,
            bevelSize: 0.1,
            bevelSegments: 5
        });

        const materialTexto = new THREE.MeshPhongMaterial({
            color: 0xc7a6ff,
            emissive: 0x32105c,
            specular: 0xf3e9ff,
            shininess: 100,
            transparent: true,
            opacity: 0.9
        });

        tituloBTS = new THREE.Mesh(geometriaTexto, materialTexto);

        geometriaTexto.computeBoundingBox();
        const centro = new THREE.Vector3();
        geometriaTexto.boundingBox.getCenter(centro);
        tituloBTS.position.x = -centro.x;
        tituloBTS.position.y = 15;
        tituloBTS.position.z = -5;

        tituloBTS.rotation.x = -0.2;

        escena.add(tituloBTS);
    } else {
        crearTituloBTSRespaldo();
    }
}

function crearTituloBTSRespaldo() {
    tituloBTS = crearTextoRespaldo('BTS & ARMY');
    tituloBTS.position.set(0, 15, -5);
    escena.add(tituloBTS);
}

// Emblema 3D original inspirado en las puertas del universo BTS.
let modeloEmblemaBTS;
function construirEmblemaBTS() {
    const grupo = new THREE.Group();
    const materialPanel = new THREE.MeshPhongMaterial({ color: 0x9c6de8, emissive: 0x291044, specular: 0xf2e5ff, shininess: 95 });
    const materialBrillo = new THREE.MeshPhongMaterial({ color: 0xe7d4ff, emissive: 0x7443aa, shininess: 120 });
    const opciones = { depth: 0.42, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 3, curveSegments: 8 };
    function crearPanel(puntos) {
        const forma = new THREE.Shape();
        forma.moveTo(puntos[0][0], puntos[0][1]);
        for (let i = 1; i < puntos.length; i++) forma.lineTo(puntos[i][0], puntos[i][1]);
        forma.closePath();
        const panel = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, opciones), materialPanel);
        panel.position.z = -0.21;
        grupo.add(panel);
    }
    crearPanel([[-2.45, -2.8], [-0.28, -2.8], [-0.82, 2.8], [-2.45, 2.8]]);
    crearPanel([[0.28, -2.8], [2.45, -2.8], [2.45, 2.8], [0.82, 2.8]]);

    const aro = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.055, 10, 96), materialBrillo);
    aro.position.z = 0.15;
    grupo.add(aro);
    for (let i = 0; i < 7; i++) {
        const angulo = -Math.PI / 2 + i * Math.PI * 2 / 7;
        const estrella = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), materialBrillo);
        estrella.position.set(Math.cos(angulo) * 3.95, Math.sin(angulo) * 3.95, 0.38);
        grupo.add(estrella);
    }

    if (fuente && THREE.TextGeometry) {
        const geometria = new THREE.TextGeometry('BTS', { font: fuente, size: 1.28, height: 0.16, curveSegments: 8, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 3 });
        geometria.computeBoundingBox();
        geometria.center();
        const letras = new THREE.Mesh(geometria, new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0xb78cff, specular: 0xffffff, shininess: 130 }));
        letras.position.set(0, 0, 0.52);
        grupo.add(letras);
    } else {
        const letras = crearTextoRespaldo('BTS');
        letras.scale.set(3.4, 0.9, 1);
        letras.position.set(0, 0, 0.62);
        grupo.add(letras);
    }
    return grupo;
}
function crearEmblemaBTS() {
    modeloEmblemaBTS = construirEmblemaBTS();
    emblemaBTS = modeloEmblemaBTS.clone();
    emblemaBTS.scale.setScalar(1.35);
    escena.add(emblemaBTS);
}
function crearAnilloTexto() {
    const radio = 10;
    const totalLetras = textoAnillo.length;
    const pasoAngulo = (Math.PI * 2) / totalLetras;

    const geometriaAnilloInterno = new THREE.RingGeometry(6.8, 7.2, 64);
    const materialAnilloInterno = new THREE.MeshPhongMaterial({
        color: 0xc7a6ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.3,
        emissive: 0x251044
    });
    const anilloInterno = new THREE.Mesh(geometriaAnilloInterno, materialAnilloInterno);
    anilloInterno.rotation.x = Math.PI / 2 + 0.1;
    escena.add(anilloInterno);

    const geometriaAnilloExterno = new THREE.RingGeometry(12.8, 13.2, 64);
    const materialAnilloExterno = new THREE.MeshPhongMaterial({
        color: 0xc7a6ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.3,
        emissive: 0x251044
    });
    const anilloExterno = new THREE.Mesh(geometriaAnilloExterno, materialAnilloExterno);
    anilloExterno.rotation.x = Math.PI / 2 + 0.1;
    escena.add(anilloExterno);

    if (fuente) {
        for (let i = 0; i < totalLetras; i++) {
            const letra = textoAnillo[i];

            const geometriaTexto = new THREE.TextGeometry(letra, {
                font: fuente,
                size: 0.5,
                height: 0.05,
                curveSegments: ES_MOVIL ? 6 : 12,
                bevelEnabled: true,
                bevelThickness: 0.01,
                bevelSize: 0.02,
                bevelSegments: 3
            });

            const materialTexto = new THREE.MeshPhongMaterial({
                color: 0xc7a6ff,
                emissive: 0x32105c,
                specular: 0xf3e9ff,
                shininess: 100,
                transparent: true,
                opacity: 0.9
            });

            const mallaTexto = new THREE.Mesh(geometriaTexto, materialTexto);

            const angulo = -i * pasoAngulo;
            mallaTexto.position.x = Math.cos(angulo) * radio;
            mallaTexto.position.z = Math.sin(angulo) * radio;
            mallaTexto.position.y = 0;

            mallaTexto.rotation.y = angulo + Math.PI;
            mallaTexto.rotation.x = Math.PI / 2;

            escena.add(mallaTexto);
            objetosTextoAnillo.push(mallaTexto);
        }
    } else {
        crearAnilloRespaldo();
    }
}

function crearAnilloRespaldo() {
    const radio = 10;
    const totalEsferas = textoAnillo.length * 2;
    const pasoAngulo = (Math.PI * 2) / totalEsferas;

    for (let i = 0; i < totalEsferas; i++) {
        const geometriaEsfera = new THREE.SphereGeometry(0.12, 8, 8);
        const materialEsfera = new THREE.MeshPhongMaterial({
            color: 0xc7a6ff,
            emissive: 0x32105c,
            transparent: true,
            opacity: 0.9
        });

        const esfera = new THREE.Mesh(geometriaEsfera, materialEsfera);

        const angulo = i * pasoAngulo;
        esfera.position.x = Math.cos(angulo) * radio;
        esfera.position.z = Math.sin(angulo) * radio;
        esfera.position.y = 0;

        escena.add(esfera);
        objetosTextoAnillo.push(esfera);
    }
}

function crearCampoEstrellas() {
    const geometriaEstrellas = new THREE.BufferGeometry();
    const materialEstrellas = new THREE.PointsMaterial({
        color: 0xffffff, size: 0.2, transparent: true, sizeAttenuation: true
    });

    const verticesEstrellas = [];
    for (let i = 0; i < (ES_MOVIL ? 4000 : 10000); i++) {
        verticesEstrellas.push((Math.random() - 0.5) * 2000, (Math.random() - 0.5) * 2000, (Math.random() - 0.5) * 2000);
    }

    geometriaEstrellas.setAttribute('position', new THREE.Float32BufferAttribute(verticesEstrellas, 3));
    const campoEstrellas = new THREE.Points(geometriaEstrellas, materialEstrellas);
    escena.add(campoEstrellas);
}

function crearMensajesBonitos() {
    const mensajesMezclados = [...mensajesBonitos].sort(() => Math.random() - 0.5);
    const mensajesAUsar = mensajesMezclados.slice(0, ES_MOVIL ? 28 : 40);

    mensajesAUsar.forEach((mensaje, i) => {
        let mallaTexto;

        if (fuente) {
            const geometriaTexto = new THREE.TextGeometry(mensaje, {
                font: fuente, 
                size: 0.5, 
                height: 0.1, 
                curveSegments: ES_MOVIL ? 4 : 8,
                bevelEnabled: true, 
                bevelThickness: 0.02, 
                bevelSize: 0.03, 
                bevelSegments: 3
            });

            geometriaTexto.computeBoundingBox();
            geometriaTexto.center();

            mallaTexto = new THREE.Mesh(geometriaTexto, crearMaterialTexto());
        } else {
            mallaTexto = crearTextoRespaldo(mensaje);
        }

        const distancia = 15 + Math.random() * 10;
        const angulo = Math.random() * Math.PI * 2;
        const altura = (Math.random() - 0.5) * 15;

        mallaTexto.position.set(Math.cos(angulo) * distancia, altura, Math.sin(angulo) * distancia);

        escena.add(mallaTexto);
        objetosMensaje.push({
            malla: mallaTexto,
            alturaOriginal: altura,
            velocidad: 0.2 + Math.random() * 0.3,
            angulo: angulo,
            distancia: distancia
        });
    });
}

// Palabras ligeras (texto plano) para llenar más la galaxia sin cargar el celular.
// Para más o menos palabras, cambia estos números.
const PALABRAS_EXTRA = ES_MOVIL ? 24 : 45;
const palabrasExtra = [];
const muestraFps = { t: 0, n: 0, listo: false };

function crearPalabrasExtra() {
    const materiales = {};
    for (let i = 0; i < PALABRAS_EXTRA; i++) {
        const texto = mensajesBonitos[Math.floor(Math.random() * mensajesBonitos.length)];
        if (!materiales[texto]) {
            const lienzo = document.createElement('canvas');
            lienzo.width = 512; lienzo.height = 64;
            const ctx = lienzo.getContext('2d');
            ctx.font = 'bold 34px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.shadowColor = '#bb86fc'; ctx.shadowBlur = 8;
            ctx.fillStyle = '#e5cfff'; ctx.fillText(texto, 256, 32, 490);
            const textura = new THREE.CanvasTexture(lienzo);
            textura.generateMipmaps = false;
            textura.minFilter = THREE.LinearFilter;
            materiales[texto] = new THREE.SpriteMaterial({ map: textura, transparent: true, opacity: 0.75, depthWrite: false });
        }
        const sprite = new THREE.Sprite(materiales[texto]);
        sprite.scale.set(7, 0.875, 1);
        const distancia = 26 + Math.random() * 24;
        const angulo = Math.random() * Math.PI * 2;
        const altura = (Math.random() - 0.5) * 32;
        sprite.position.set(Math.cos(angulo) * distancia, altura, Math.sin(angulo) * distancia);
        escena.add(sprite);
        const obj = { malla: sprite, alturaOriginal: altura, velocidad: 0.15 + Math.random() * 0.25, angulo, distancia };
        objetosMensaje.push(obj);
        palabrasExtra.push(obj);
    }
}

// Si el dispositivo va lento (menos de 28 fps), oculta la mitad de las palabras extra.
function vigilarRendimiento(dt) {
    muestraFps.t += dt; muestraFps.n++;
    if (muestraFps.t < 2.5) return;
    const fps = muestraFps.n / muestraFps.t;
    const evaluar = muestraFps.listo;
    muestraFps.t = 0; muestraFps.n = 0; muestraFps.listo = true;
    if (!evaluar || fps >= 28) return;
    const visibles = palabrasExtra.filter(p => p.malla.visible);
    visibles.slice(0, Math.ceil(visibles.length / 2)).forEach(p => { p.malla.visible = false; });
}

function crearMaterialTexto() {
    return new THREE.MeshStandardMaterial({
        color: 0xc7a6ff, 
        emissive: 0x32105c,
        emissiveIntensity: 0.8,
        metalness: 0.3,
        roughness: 0.7,
        transparent: true, 
        opacity: 0.9
    });
}

function crearTextoRespaldo(mensaje) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 58px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e5cfff'; ctx.fillText(mensaje, 512, 64, 980);
    const texture = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
    sprite.scale.set(10, 1.25, 1);
    return sprite;
}

function crearParticulasFlotantes() {
    const geometriaParticulas = new THREE.BufferGeometry();
    const cantidadParticulas = ES_MOVIL ? 600 : 1200;

    const posiciones = new Float32Array(cantidadParticulas * 3);
    const colores = new Float32Array(cantidadParticulas * 3);

    for (let i = 0; i < cantidadParticulas * 3; i += 3) {
        posiciones[i] = (Math.random() - 0.5) * 200;
        posiciones[i + 1] = (Math.random() - 0.5) * 200;
        posiciones[i + 2] = (Math.random() - 0.5) * 200;

        colores[i] = Math.random() * 0.5 + 0.5;
        colores[i + 1] = Math.random() * 0.3 + 0.3;
        colores[i + 2] = Math.random() * 0.7 + 0.3;
    }

    geometriaParticulas.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
    geometriaParticulas.setAttribute('color', new THREE.BufferAttribute(colores, 3));

    const materialParticulas = new THREE.PointsMaterial({
        size: 0.1, 
        vertexColors: true, 
        transparent: true, 
        opacity: 0.7
    });

    const particulas = new THREE.Points(geometriaParticulas, materialParticulas);
    escena.add(particulas);
}

function configurarEventos() {
    const lienzo = renderizador.domElement;
    let inicio = null;
    lienzo.addEventListener('pointerdown', e => {
        inicio = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null;
    });
    lienzo.addEventListener('pointerup', e => {
        if (!inicio || inicio.id !== e.pointerId || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const esToque = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < 12 && performance.now() - inicio.t < 600;
        inicio = null;
        if (esToque) { manejarInteraccion(e); mostrarEfectoToque(e); }
    });
    lienzo.addEventListener('pointercancel', () => { inicio = null; });

    configurarMiniaturasBTS();
    document.querySelectorAll('.elemento-galeria').forEach(elemento => {
        elemento.addEventListener('click', seleccionarCancion);
    });
    document.querySelector('.boton-cerrar').addEventListener('click', cerrarModal);
    document.getElementById('modal-imagen').addEventListener('click', e => {
        if (e.target.id === 'modal-imagen') cerrarModal();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarModal(); });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) detenerCancion();
    });

    window.addEventListener('resize', manejarRedimensionamiento);
    window.addEventListener('orientationchange', () => setTimeout(manejarRedimensionamiento, 250));
    if ('ResizeObserver' in window) {
        new ResizeObserver(manejarRedimensionamiento).observe(document.getElementById('contenedor-escena'));
    }
}

function manejarInteraccion() {
    if (document.getElementById('cargando').style.display !== 'none') return;
    crearLluviaEmblemas();
    let indice = Math.floor(Math.random() * cancionesBTS.length);
    if (cancionesBTS.length > 1 && indice === ultimaImagenBTS) {
        indice = (indice + 1 + Math.floor(Math.random() * (cancionesBTS.length - 1))) % cancionesBTS.length;
    }
    ultimaImagenBTS = indice;
    mostrarImagenBTS(indice);
}
function mostrarEfectoToque(e) {
    if (e.target.closest('.elemento-galeria') || e.target.closest('.modal') || document.getElementById('cargando').style.display !== 'none') return;

    const indicador = document.getElementById('indicador-toque');
    const x = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    const y = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;

    indicador.style.left = x + 'px';
    indicador.style.top = y + 'px';
    indicador.style.opacity = '1';

    setTimeout(() => { indicador.style.opacity = '0'; }, 300);
}

function crearLluviaEmblemas() {
    if (lluviaEmblemasActiva) return;

    lluviaEmblemasActiva = true;

    for (let i = 0; i < (ES_MOVIL ? 14 : 25); i++) {
        setTimeout(() => crearLluviaIcono(), i * 80);
    }

    crearEmblemas3D();

    setTimeout(() => { lluviaEmblemasActiva = false; }, 3000);
}

function crearLluviaIcono() {
    const emblemaBTS = document.createElement('div');
    emblemaBTS.innerHTML = '💜';
    emblemaBTS.classList.add('emblemaBTS');
    emblemaBTS.style.left = Math.random() * 100 + 'vw';
    emblemaBTS.style.fontSize = (Math.random() * 20 + 18) + 'px';
    emblemaBTS.style.animationDuration = (Math.random() * 2 + 2) + 's';

    document.getElementById('superposicion-ui').appendChild(emblemaBTS);

    setTimeout(() => {
        if (emblemaBTS.parentNode) emblemaBTS.parentNode.removeChild(emblemaBTS);
    }, 5000);
}

function crearEmblemas3D() {
    const cantidad = ES_MOVIL ? 5 : 8;
    for (let i = 0; i < cantidad; i++) {
        const miniEmblema = modeloEmblemaBTS.clone();
        miniEmblema.scale.setScalar(0.10 + Math.random() * 0.06);
        miniEmblema.position.set((Math.random() - 0.5) * 20, 10 + Math.random() * 5, (Math.random() - 0.5) * 12);
        miniEmblema.userData.caida = (Math.random() * 0.05 + 0.02) * 60;
        miniEmblema.userData.giro = (Math.random() * 0.1 + 0.05) * 60;
        escena.add(miniEmblema);
        emblemasCayendo.push(miniEmblema);
    }
}

function actualizarEmblemas3D(dt) {
    for (let i = emblemasCayendo.length - 1; i >= 0; i--) {
        const miniEmblema = emblemasCayendo[i];
        miniEmblema.position.y -= miniEmblema.userData.caida * dt;
        miniEmblema.rotation.x += miniEmblema.userData.giro * dt;
        miniEmblema.rotation.z += miniEmblema.userData.giro * dt;
        if (miniEmblema.position.y <= -10) {
            escena.remove(miniEmblema);
            emblemasCayendo.splice(i, 1);
        }
    }
}

function cargarImagenBTS(imagen, videoId) {
    const calidades = ['maxresdefault', 'sddefault', 'hqdefault'];
    imagen.dataset.videoId = videoId;
    imagen.dataset.calidad = '0';
    const probarSiguiente = () => {
        const siguiente = Number(imagen.dataset.calidad || 0) + 1;
        if (siguiente >= calidades.length) { imagen.onerror = null; imagen.onload = null; return; }
        imagen.dataset.calidad = String(siguiente);
        imagen.src = 'https://i.ytimg.com/vi/' + imagen.dataset.videoId + '/' + calidades[siguiente] + '.jpg';
    };
    imagen.onerror = probarSiguiente;
    imagen.onload = () => {
        if (Number(imagen.dataset.calidad || 0) === 0 && imagen.naturalWidth < 800) probarSiguiente();
    };
    imagen.src = 'https://i.ytimg.com/vi/' + videoId + '/' + calidades[0] + '.jpg';
}

function configurarMiniaturasBTS() {
    document.querySelectorAll('.elemento-galeria img').forEach((imagen, indice) => {
        const cancion = cancionesBTS[indice];
        if (cancion) cargarImagenBTS(imagen, cancion.id);
    });
}
function mostrarImagenBTS(indice) {
    const cancion = cancionesBTS[indice];
    const imagen = document.getElementById('imagen-modal');
    const reproductor = document.getElementById('player-cancion');
    cargarImagenBTS(imagen, cancion.id);
    imagen.alt = 'Fotograma de BTS: ' + cancion.titulo;
    imagen.hidden = false;
    reproductor.src = 'about:blank';
    reproductor.hidden = true;
    document.getElementById('mensaje-modal').textContent = 'BTS · ' + cancion.titulo;
    document.getElementById('modal-imagen').style.display = 'flex';
}

function seleccionarCancion(e) {
    const indice = Number(e.currentTarget.dataset.indice);
    const cancion = cancionesBTS[indice];
    const imagen = document.getElementById('imagen-modal');
    const reproductor = document.getElementById('player-cancion');
    document.querySelectorAll('.elemento-galeria').forEach((boton, i) => {
        boton.setAttribute('aria-pressed', String(i === indice));
    });
    imagen.hidden = true;
    reproductor.title = 'Video musical oficial de BTS: ' + cancion.titulo;
    reproductor.hidden = false;
    reproductor.src = 'https://www.youtube-nocookie.com/embed/' + cancion.id + '?autoplay=1&rel=0&playsinline=1';
    document.getElementById('mensaje-modal').textContent = 'BTS · ' + cancion.titulo;
    document.getElementById('modal-imagen').style.display = 'flex';
}

function detenerCancion() {
    const reproductor = document.getElementById('player-cancion');
    if (reproductor && !reproductor.hidden) reproductor.src = 'about:blank';
}

function cerrarModal() {
    detenerCancion();
    document.getElementById('modal-imagen').style.display = 'none';
}
function aplicarEncuadre(forzar) {
    const c = document.getElementById('contenedor-escena');
    const aspecto = Math.max(c.clientWidth, 1) / Math.max(c.clientHeight, 1);
    const t = aspecto >= 1 ? 0 : Math.min(1, (1 - aspecto) / 0.6);
    const vertical = aspecto < 1;
    camara.aspect = aspecto;
    camara.fov = 60 + 18 * t;
    camara.updateProjectionMatrix();
    controles.maxDistance = 50 + 30 * t;
    if (forzar || vertical !== eraVertical) camara.position.setLength(31 + 17 * t);
    eraVertical = vertical;
}

function manejarRedimensionamiento() {
    if (!renderizador) return;
    const c = document.getElementById('contenedor-escena');
    renderizador.setSize(c.clientWidth, c.clientHeight);
    aplicarEncuadre(false);
}

function animar() {
    requestAnimationFrame(animar);

    const ahora = performance.now();
    const dt = Math.min((ahora - ultimoFrame) / 1000, 0.1);
    ultimoFrame = ahora;
    const tiempo = ahora * 0.001;
    actualizarEmblemas3D(dt);
    vigilarRendimiento(dt);

    emblemaBTS.rotation.y = Math.sin(tiempo * 0.35) * 0.35;
    emblemaBTS.rotation.z = Math.sin(tiempo * 0.22) * 0.07;
    emblemaBTS.rotation.x = Math.sin(tiempo) * 0.1;


    if (tituloBTS) {
        tituloBTS.position.y = 15 + Math.sin(tiempo * 0.3) * 0.5;
    }

    objetosTextoAnillo.forEach((obj, i) => {
        obj.rotation.y += 0.001;
        obj.position.y = Math.sin(tiempo + i * 0.1) * 0.2;

        obj.lookAt(camara.position);
    });

    objetosMensaje.forEach((obj, i) => {
        obj.malla.position.y = obj.alturaOriginal + Math.sin(tiempo * obj.velocidad + i) * 1.5;
        obj.angulo += 0.001 * obj.velocidad;
        obj.malla.position.x = Math.cos(obj.angulo) * obj.distancia;
        obj.malla.position.z = Math.sin(obj.angulo) * obj.distancia;

        obj.malla.lookAt(camara.position);
    });

    controles.update();
    renderizador.render(escena, camara);
}

cargarRecursos().then(() => {
    crearEstrellasCSS(ES_MOVIL ? 70 : 150);
    simularCarga();
});
