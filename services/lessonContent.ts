
import { LessonContent, QuizQuestion, Subject, SimulationGuide } from "../types";
import { IMAGES } from "./imageAssets";

const getRandomTip = () => {
    const tips = [
        "¡Toma nota de esto para el quiz!", 
        "¡Este concepto será clave en la simulación!", 
        "La ciencia nos ayuda a entender el universo.", 
        "¿Sabías esto? ¡Es fascinante!", 
        "¡Sigue así, vas muy bien!",
        "Recuerda relacionar esto con lo que ya sabes."
    ];
    return tips[Math.floor(Math.random() * tips.length)];
};

const createContent = (
    slides: {t: string, c: string, i: string, tip?: string}[], 
    questions: {q: string, o: string[], a: number}[],
    sim: SimulationGuide
): { theory: LessonContent, quiz: QuizQuestion[], simulation: SimulationGuide } => {
    return {
        theory: {
            slides: slides.map(s => ({
                title: s.t,
                content: s.c,
                imageUrl: s.i,
                fabiTip: s.tip || getRandomTip()
            }))
        },
        quiz: questions.map(q => ({
            question: q.q,
            options: q.o,
            correctAnswer: q.a,
            explanation: "Respuesta correcta basada en la teoría estudiada."
        })),
        simulation: sim
    };
};

const DATA: Record<string, { theory: LessonContent, quiz: QuizQuestion[], simulation: SimulationGuide }> = {
    // =========================================================================
    // PHYSICS: Intro Movimiento -> Aceleración -> Tiro Parabólico -> Vectores -> Gravedad Cero
    // =========================================================================
    
    // L1: INTRO MOVIMIENTO (EARTH)
    "physics_1": createContent(
        [
            { t: "La Gravedad", c: "Todo lo que sube tiene que bajar. En la Tierra, la **gravedad** (9.8 m/s²) jala los objetos hacia el centro del planeta constantemente.", i: IMAGES.physics.earth, tip: "Sin gravedad, ¡flotaríamos!" },
            { t: "Movimiento de Proyectiles", c: "Cuando lanzas algo, avanza hacia adelante mientras cae. Esta combinación crea una curva suave.", i: IMAGES.physics.trajectory }
        ],
        [
            { q: "¿Qué fuerza nos mantiene en el suelo?", o: ["Magnetismo", "Gravedad", "Viento", "Fricción"], a: 1 },
        ],
        {
            title: "CAMPO DE TIRO: TIERRA",
            objective: "Acierta al blanco usando gravedad estándar.",
            conceptExplanation: "Gravedad 9.8 m/s². Ajusta tu ángulo.",
            controlsExplanation: "Dispara con 45 grados para máximo alcance.",
            config: { gravity: 9.8, bgImage: IMAGES.physics.earth, theme: 'earth' }
        }
    ),

    // L2: ACELERACIÓN (MOON - SLOW MO)
    "physics_2": createContent(
        [
            { t: "Aceleración y Velocidad", c: "La gravedad no solo te mueve, te **acelera**. Cada segundo que pasas cayendo, vas más rápido. En la Luna, esta aceleración es menor.", i: IMAGES.physics.moon, tip: "Menos gravedad = Caída más lenta." },
        ],
        [
            { q: "¿En qué lugar caerías más lento?", o: ["Tierra", "Júpiter", "Luna", "Sol"], a: 2 },
        ],
        {
            title: "CAMPO DE TIRO: LUNA",
            objective: "Observa la aceleración lenta.",
            conceptExplanation: "Gravedad 1.6 m/s². Todo parece cámara lenta.",
            controlsExplanation: "Usa poca fuerza, ¡todo vuela lejos!",
            config: { gravity: 1.6, bgImage: IMAGES.physics.moon, theme: 'moon' }
        }
    ),

    // L3: TIRO PARABÓLICO (MARS - THE ARC)
    "physics_3": createContent(
        [
            { t: "La Parábola Perfecta", c: "La forma matemática del vuelo es una **parábola**. Es simétrica: sube, llega a un pico, y baja igual que como subió.", i: IMAGES.physics.trajectory },
            { t: "Ambiente Marciano", c: "En Marte (3.7 m/s²), las parábolas son más amplias que en la Tierra pero menos que en la Luna.", i: IMAGES.physics.mars }
        ],
        [
            { q: "¿Qué forma geométrica describe un proyectil?", o: ["Círculo", "Triángulo", "Parábola", "Línea"], a: 2 },
        ],
        {
            title: "CAMPO DE TIRO: MARTE",
            objective: "Calcula la parábola exacta.",
            conceptExplanation: "Gravedad 3.7 m/s². El punto medio.",
            controlsExplanation: "Apunta al rover lejano.",
            config: { gravity: 3.7, bgImage: IMAGES.physics.mars, theme: 'mars' }
        }
    ),

    // L4: VECTORES (JUPITER - FORCE)
    "physics_4": createContent(
        [
            { t: "Fuerza Bruta", c: "Un vector tiene **magnitud** (fuerza) y **dirección** (ángulo). En Júpiter, necesitas un vector de fuerza enorme para vencer su gravedad masiva.", i: IMAGES.physics.jupiter },
            { t: "Componentes", c: "Tu disparo se divide en dos: Velocidad Vertical (para subir) y Horizontal (para avanzar).", i: IMAGES.physics.force }
        ],
        [
            { q: "Un vector se compone de:", o: ["Color y Forma", "Magnitud y Dirección", "Peso y Masa", "Nada"], a: 1 },
        ],
        {
            title: "CAMPO DE TIRO: JÚPITER",
            objective: "Vence la gravedad aplastante.",
            conceptExplanation: "Gravedad 24.8 m/s². Requiere máxima potencia.",
            controlsExplanation: "¡Sube la potencia al 100%!",
            config: { gravity: 24.8, bgImage: IMAGES.physics.jupiter, theme: 'storm' }
        }
    ),

    // L5: GRAVEDAD CERO (SPACE)
    "physics_5": createContent(
        [
            { t: "Inercia Pura", c: "En el espacio profundo, lejos de planetas, la gravedad es casi cero. Según Newton, un objeto en movimiento se mantendrá en movimiento **rectilíneo** para siempre.", i: IMAGES.physics.void, tip: "¡Sin gravedad, no hay curva!" },
        ],
        [
            { q: "Sin gravedad, ¿cómo viaja un objeto?", o: ["En círculos", "Cae rápido", "Línea recta infinita", "Se detiene"], a: 2 },
        ],
        {
            title: "CAMPO DE TIRO: VACÍO",
            objective: "Dispara en línea recta.",
            conceptExplanation: "Gravedad 0 m/s². No hay caída.",
            controlsExplanation: "Apunta directo al blanco flotante.",
            config: { gravity: 0, bgImage: IMAGES.physics.void, theme: 'space' }
        }
    ),

    // =========================================================================
    // MATH: Plano Cartesiano -> Coordenadas -> Pendientes -> Interceptos -> Ecuación Recta
    // =========================================================================

    // L1: PLANO CARTESIANO (ORIGIN)
    "math_1": createContent(
        [
            { t: "El Mapa Matemático", c: "El Plano Cartesiano son dos líneas cruzadas. X es horizontal (suelo), Y es vertical (pared). Donde se cruzan es el **Origen (0,0)**.", i: IMAGES.math.origin },
        ],
        [
            { q: "¿Cómo se llama el punto (0,0)?", o: ["Centro", "Origen", "Inicio", "Base"], a: 1 },
        ],
        {
            title: "EL ORIGEN",
            objective: "Entiende el centro.",
            conceptExplanation: "Dibuja una línea simple.",
            controlsExplanation: "Mantén m=1, b=0.",
            config: { slopeRange: 1 }
        }
    ),

    // L2: COORDENADAS (PLOTTING)
    "math_2": createContent(
        [
            { t: "Direcciones Exactas", c: "Una coordenada **(x, y)** te dice dónde está un punto. (2, 3) significa: camina 2 a la derecha, sube 3.", i: IMAGES.math.grid },
        ],
        [
            { q: "En (2, 3), ¿cuál es la altura?", o: ["2", "3", "5", "0"], a: 1 },
        ],
        {
            title: "COORDENADAS",
            objective: "Ajusta la línea.",
            conceptExplanation: "La línea debe pasar por puntos específicos.",
            controlsExplanation: "Cambia la pendiente para rotar.",
            config: { slopeRange: 2 }
        }
    ),

    // L3: PENDIENTES (SLOPES)
    "math_3": createContent(
        [
            { t: "Inclinación (m)", c: "La pendiente **m** nos dice qué tan empinada es la línea. Si m=2, por cada paso que das, subes 2 pisos.", i: IMAGES.math.climb },
            { t: "Negativa", c: "Si m es negativa (ej: -1), vas cuesta abajo.", i: IMAGES.math.mountain }
        ],
        [
            { q: "Si la pendiente es alta, la línea es...", o: ["Plana", "Muy empinada", "Vertical", "Curva"], a: 1 },
        ],
        {
            title: "MAESTRO DE PENDIENTES",
            objective: "Iguala la inclinación.",
            conceptExplanation: "Positivo sube, Negativo baja.",
            controlsExplanation: "Usa números negativos.",
            config: { slopeRange: 4 } // Higher range allowing negatives
        }
    ),

    // L4: INTERCEPTOS (INTERCEPTS)
    "math_4": createContent(
        [
            { t: "El Intercepto (b)", c: "La pendiente inclina la línea, pero el intercepto **b** la mueve arriba o abajo. Es donde la línea corta al eje Y.", i: IMAGES.math.intercept },
        ],
        [
            { q: "Si b=5, ¿dónde cruza la línea el eje vertical?", o: ["En 0", "En 5", "En -5", "En 1"], a: 1 },
        ],
        {
            title: "EL ASCENSOR",
            objective: "Mueve la línea verticalmente.",
            conceptExplanation: "Cambia 'b' para subir o bajar.",
            controlsExplanation: "Ajusta el intercepto.",
            config: { slopeRange: 2 }
        }
    ),

    // L5: ECUACIÓN RECTA (FULL MASTERY)
    "math_5": createContent(
        [
            { t: "La Fórmula Maestra", c: "Juntando todo: **y = mx + b**. Con esta fórmula puedes dibujar cualquier línea recta en el universo.", i: IMAGES.math.formula },
        ],
        [
            { q: "En y = 2x + 1, ¿cuál es la pendiente?", o: ["1", "x", "2", "y"], a: 2 },
        ],
        {
            title: "ARQUITECTO MATEMÁTICO",
            objective: "Domina la ecuación completa.",
            conceptExplanation: "Combina m y b para el trazo perfecto.",
            controlsExplanation: "Control total desbloqueado.",
            config: { slopeRange: 5 }
        }
    ),

    // =========================================================================
    // CHEMISTRY: Átomos -> Enlaces -> Reacciones -> Balanceo -> Estequiometría
    // =========================================================================

    // L1: ÁTOMOS (WATER)
    "chemistry_1": createContent(
        [
            { t: "Bloques de Construcción", c: "Todo está hecho de átomos. El Hidrógeno (H) y el Oxígeno (O) son gases comunes, pero si los juntas...", i: IMAGES.chemistry.atom },
        ],
        [
            { q: "¿Qué símbolo representa al Oxígeno?", o: ["Ox", "O", "Og", "X"], a: 1 },
        ],
        {
            title: "SÍNTESIS: AGUA",
            objective: "Crea H₂O.",
            conceptExplanation: "Junta H y O.",
            controlsExplanation: "Necesitas 2 Hidrógenos por cada Oxígeno.",
            config: { moleculeType: 'water' }
        }
    ),

    // L2: ENLACES (AMMONIA)
    "chemistry_2": createContent(
        [
            { t: "Unión Química", c: "Los átomos se unen mediante **enlaces**. El Nitrógeno es muy sociable: le gusta unirse a 3 Hidrógenos para formar Amoniaco.", i: IMAGES.chemistry.ammonia },
        ],
        [
            { q: "¿Cuántos hidrógenos necesita el Nitrógeno en el Amoniaco?", o: ["1", "2", "3", "4"], a: 2 },
        ],
        {
            title: "SÍNTESIS: AMONIACO",
            objective: "Forma NH₃.",
            conceptExplanation: "Enlace triple del Nitrógeno.",
            controlsExplanation: "Busca la proporción 1:3.",
            config: { moleculeType: 'ammonia' }
        }
    ),

    // L3: REACCIONES (COMBUSTION - FIRE)
    "chemistry_3": createContent(
        [
            { t: "Reacción Química", c: "Una reacción es cuando las sustancias cambian de identidad. Quemar gas (Metano) lo convierte en CO₂ y Agua.", i: IMAGES.chemistry.fire },
        ],
        [
            { q: "¿Qué se produce al quemar metano?", o: ["Oro", "CO₂ y Agua", "Solo humo", "Oxígeno"], a: 1 },
        ],
        {
            title: "COMBUSTIÓN",
            objective: "Quema el gas metano.",
            conceptExplanation: "CH₄ + O₂ → CO₂ + H₂O",
            controlsExplanation: "El fuego necesita oxígeno.",
            config: { moleculeType: 'combustion' }
        }
    ),

    // L4: BALANCEO (PRACTICE)
    "chemistry_4": createContent(
        [
            { t: "Ley de Conservación", c: "La materia no se crea ni se destruye. Si entran 4 átomos de Hidrógeno a la reacción, deben salir 4. ¡Tienes que **balancear** la ecuación!", i: IMAGES.chemistry.reaction },
        ],
        [
            { q: "Si entran 10 átomos, ¿cuántos deben salir?", o: ["0", "5", "10", "20"], a: 2 },
        ],
        {
            title: "BALANCEO DE MATERIA",
            objective: "Perfecciona la combustión.",
            conceptExplanation: "Asegura que nada se pierda.",
            controlsExplanation: "Ajusta los números hasta que cuadren.",
            config: { moleculeType: 'combustion' } // Repetition for mastery
        }
    ),

    // L5: ESTEQUIOMETRÍA (PHOTOSYNTHESIS)
    "chemistry_5": createContent(
        [
            { t: "La Fórmula de la Vida", c: "La **Fotosíntesis** es la reacción más importante de la Tierra. Las plantas toman CO₂ y Agua para crear Azúcar (Glucosa) y aire limpio.", i: IMAGES.chemistry.plant, tip: "¡Es una ecuación gigante!" },
            { t: "Estequiometría Avanzada", c: "La glucosa es C₆H₁₂O₆. ¡Necesitas muchísimos átomos para construirla!", i: IMAGES.chemistry.atom },
        ],
        [
            { q: "¿Qué fabrican las plantas?", o: ["Sal", "Glucosa (Azúcar)", "Petróleo", "Rocas"], a: 1 },
        ],
        {
            title: "SÍNTESIS: FOTOSÍNTESIS",
            objective: "Crea vida vegetal.",
            conceptExplanation: "CO₂ + H₂O → C₆H₁₂O₆ + O₂",
            controlsExplanation: "Necesitas 6 de cada reactivo.",
            config: { moleculeType: 'photosynthesis' }
        }
    ),

    // HISTORY and GLOBAL PERSPECTIVE remain unchanged but mapped correctly
    "history_1": createContent(
        [{ t: "El Contrato Social", c: "Acordamos obedecer leyes a cambio de seguridad.", i: IMAGES.history.constitution }],
        [{ q: "¿Qué cambiamos por seguridad?", o: ["Libertad absoluta", "Dinero", "Comida", "Casas"], a: 0 }],
        { title: "EL GOBERNANTE", objective: "Mantén el equilibrio.", conceptExplanation: "Derechos vs Deberes.", controlsExplanation: "Toma decisiones.", config: { scenarioSet: 'ancient' } }
    ),
    "history_2": createContent(
        [{ t: "Poder y Equilibrio", c: "Para evitar tiranos, dividimos el poder.", i: IMAGES.history.government }],
        [{ q: "¿Por qué dividimos el poder?", o: ["Para ser lentos", "Para evitar abusos", "Para gastar más", "Por diversión"], a: 1 }],
        { title: "DEMOCRACIA", objective: "Gobierna justamente.", conceptExplanation: "Ejecutivo, Legislativo, Judicial.", controlsExplanation: "Equilibra las facciones.", config: { scenarioSet: 'modern' } }
    ),
    "history_3": createContent(
        [{ t: "Desinformación", c: "Las noticias falsas son un peligro moderno.", i: IMAGES.history.news }],
        [{ q: "¿Qué daña la democracia?", o: ["Votos", "Mentiras virales", "Debates", "Leyes"], a: 1 }],
        { title: "CRISIS DIGITAL", objective: "Filtra la verdad.", conceptExplanation: "Info War.", controlsExplanation: "Gestiona la crisis.", config: { scenarioSet: 'digital' } }
    ),
    "history_4": createContent(
        [{ t: "Derechos Humanos", c: "Reglas universales para la dignidad humana.", i: IMAGES.history.hands }],
        [{ q: "¿Quién tiene derechos humanos?", o: ["Solo ricos", "Todos", "Solo adultos", "Nadie"], a: 1 }],
        { title: "DEFENSOR", objective: "Protege a todos.", conceptExplanation: "Dignidad Universal.", controlsExplanation: "Prioriza la libertad.", config: { scenarioSet: 'modern' } }
    ),
    "global_perspective_1": createContent(
        [{ t: "Brecha Digital", c: "No todos tienen internet.", i: IMAGES.global.server }],
        [{ q: "¿Qué es la brecha digital?", o: ["Un virus", "Desigualdad de acceso", "Un cable roto", "Una app"], a: 1 }],
        { title: "ARQUITECTO DE RED", objective: "Conecta la región.", conceptExplanation: "Infraestructura básica.", controlsExplanation: "Invierte en torres.", config: {} }
    ),
    "global_perspective_2": createContent(
        [{ t: "Infraestructura", c: "Cables y torres son necesarios.", i: IMAGES.global.antenna }],
        [{ q: "¿Qué se necesita para internet?", o: ["Magia", "Infraestructura", "Solo celulares", "Nubes reales"], a: 1 }],
        { title: "EXPANSIÓN", objective: "Mejora la velocidad.", conceptExplanation: "Fibra óptica.", controlsExplanation: "Invierte en velocidad.", config: {} }
    ),
    "global_perspective_3": createContent(
        [{ t: "Impacto Social", c: "Internet mejora la educación y salud.", i: IMAGES.global.school }],
        [{ q: "¿Qué mejora con internet?", o: ["El clima", "Educación", "El tráfico", "Nada"], a: 1 }],
        { title: "CONEXIÓN TOTAL", objective: "Logra el 100%.", conceptExplanation: "Acceso universal.", controlsExplanation: "Subsidia el acceso.", config: {} }
    ),
};

export const getLessonData = (subject: Subject, lessonId: number) => {
    const key = `${subject}_${lessonId}`;
    return DATA[key] || DATA[`${subject}_1`]; 
};
