import { useState } from "react";
import "./App.css";

type ResultadoCobertura = {
  titulo: string;
  riesgos: string[];
  estrategia: string;
  criterio: string[];
  bloomberg: string;
};

type PerfilCaso = {
  esBloomberg: boolean;
  esImportador: boolean;
  esExportador: boolean;
  esComprador: boolean;
  esVendedor: boolean;
  esDeuda: boolean;
  esCommodity: boolean;
  esMoneda: boolean;
  esAccion: boolean;
  cajaLimitada: boolean;
  volumenIncierto: boolean;
  primaAlta: boolean;
  operacionGrande: boolean;
  quiereFlexibilidad: boolean;
  quiereCerteza: boolean;
  pideProxy: boolean;
  monedas: string[];
  commodities: string[];
};

function App() {
  const [pregunta, setPregunta] = useState<string>("");
  const [respuesta, setRespuesta] = useState<ResultadoCobertura | null>(null);

  const limpiarTexto = (texto: string): string => {
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[.,;:¿?¡!()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const escaparRegex = (valor: string): string => {
    return valor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  };

  const apareceComoTermino = (textoBase: string, clave: string): boolean => {
    const limpia = limpiarTexto(clave);

    /*
      Busca palabras completas o frases completas.
      Ejemplo:
      - Detecta "cad" si el usuario escribe "CAD".
      - NO detecta "cad" dentro de "cantidades".
      - Detecta "peso colombiano" como frase completa.
    */
    const patron = new RegExp(`(^|\\s)${escaparRegex(limpia)}(\\s|$)`, "i");
    return patron.test(textoBase);
  };

  const contiene = (texto: string, palabras: string[]): boolean => {
    return palabras.some((palabra) => apareceComoTermino(texto, palabra));
  };

  const contieneFlexible = (texto: string, palabras: string[]): boolean => {
    return palabras.some((palabra) => texto.includes(limpiarTexto(palabra)));
  };

  const detectarMonedas = (texto: string): string[] => {
    const mapaMonedas: Record<string, string[]> = {
      USD: ["usd", "dolar", "dolares", "dolar americano", "dolares americanos"],
      COP: ["cop", "peso colombiano", "pesos colombianos"],
      EUR: ["eur", "euro", "euros"],
      JPY: ["jpy", "yen", "yenes", "yen japones"],
      CHF: ["chf", "franco suizo", "francos suizos"],
      GBP: ["gbp", "libra esterlina", "libras esterlinas"],
      CAD: ["cad", "dolar canadiense", "dolares canadienses"],
      AUD: ["aud", "dolar australiano", "dolares australianos"],
      NZD: ["nzd", "dolar neozelandes"],
      MXN: ["mxn", "peso mexicano", "pesos mexicanos"],
      BRL: ["brl", "real brasileno", "reales brasilenos"],
      CNY: ["cny", "yuan", "renminbi"],
      HKD: ["hkd", "dolar de hong kong"],
      SGD: ["sgd", "dolar de singapur"],
      KRW: ["krw", "won coreano"],
      INR: ["inr", "rupia india", "rupias indias"],
      CLP: ["clp", "peso chileno", "pesos chilenos"],
      PEN: ["pen", "sol peruano", "soles peruanos"],
      ARS: ["ars", "peso argentino", "pesos argentinos"],
      UYU: ["uyu", "peso uruguayo"],
      ZAR: ["zar", "rand sudafricano"],
      NOK: ["nok", "corona noruega"],
      SEK: ["sek", "corona sueca"],
      DKK: ["dkk", "corona danesa"],
      PLN: ["pln", "zloty"],
      TRY: ["try", "lira turca"],
      AED: ["aed", "dirham"],
      SAR: ["sar", "riyal saudi"]
    };

    const detectadas: string[] = [];

    Object.entries(mapaMonedas).forEach(([codigo, claves]) => {
      const existe = claves.some((clave) => apareceComoTermino(texto, clave));

      if (existe && !detectadas.includes(codigo)) {
        detectadas.push(codigo);
      }
    });

    /*
      Detecta pares explícitos tipo USD/COP, EUR/JPY, CHF/MXN.
      No detecta palabras de 6 letras, para evitar errores como:
      "precio" => PRE/CIO.
    */
    const regexPares = /\b[a-z]{3}\/[a-z]{3}\b/g;
    const pares = texto.match(regexPares) || [];

    pares.forEach((par) => {
      const limpio = par.replace("/", "").toUpperCase();
      const m1 = limpio.slice(0, 3);
      const m2 = limpio.slice(3, 6);

      if (!detectadas.includes(m1)) detectadas.push(m1);
      if (!detectadas.includes(m2)) detectadas.push(m2);
    });

    return Array.from(new Set(detectadas));
  };

  const detectarCommodities = (texto: string): string[] => {
    const mapaCommodities: Record<string, string[]> = {
      petróleo: ["petroleo", "crudo", "brent", "wti", "oil"],
      combustible: ["combustible", "diesel", "gasolina", "jet fuel"],
      "gas natural": ["gas natural", "lng", "gnl", "natural gas"],
      energía: ["energia", "energia electrica", "electricidad", "power"],
      carbón: ["carbon", "coal"],

      oro: ["oro", "gold"],
      plata: ["plata", "silver"],
      cobre: ["cobre", "copper"],
      aluminio: ["aluminio", "aluminum"],
      acero: ["acero", "varilla", "steel"],
      hierro: ["hierro", "iron ore", "mineral de hierro"],
      níquel: ["niquel", "nickel"],
      zinc: ["zinc"],
      plomo: ["plomo", "lead"],
      estaño: ["estano", "tin"],
      platino: ["platino", "platinum"],
      paladio: ["paladio", "palladium"],
      litio: ["litio", "lithium"],

      café: ["cafe", "sacos de cafe", "agroandes"],
      cacao: ["cacao", "cocoa"],
      azúcar: ["azucar", "sugar"],
      algodón: ["algodon", "cotton"],
      palma: ["palma", "aceite de palma", "palm oil"],
      soya: ["soya", "soybean", "soybeans"],
      maíz: ["maiz", "corn"],
      trigo: ["trigo", "wheat", "harina"],
      arroz: ["arroz", "rice"],
      avena: ["avena", "oats"],
      naranja: ["naranja", "orange juice", "jugo de naranja"],
      madera: ["madera", "lumber"],
      caucho: ["caucho", "rubber"],

      flores: ["flores", "flor", "rosas", "tulipanes", "materia prima floral", "esencias florales"],
      "aceites esenciales": ["aceites esenciales", "aceite esencial", "esencias"],
      plásticos: ["plasticos", "plastico", "envases plasticos", "resina", "polietileno", "polipropileno"],

      ganado: ["ganado", "cattle", "ganado bovino", "carne bovina"],
      cerdo: ["cerdo", "pork", "lean hogs"],
      leche: ["leche", "milk", "lacteos"]
    };

    const detectados: string[] = [];

    Object.entries(mapaCommodities).forEach(([nombre, claves]) => {
      const existe = claves.some((clave) => apareceComoTermino(texto, clave));

      if (existe && !detectados.includes(nombre)) {
        detectados.push(nombre);
      }
    });

    return detectados;
  };

  const analizarPerfil = (texto: string): PerfilCaso => {
    const monedas = detectarMonedas(texto);
    const commodities = detectarCommodities(texto);

    return {
      esBloomberg: contieneFlexible(texto, [
        "bloomberg",
        "terminal",
        "comando",
        "funcion",
        "fxc",
        "curncy",
        "como encuentro",
        "como busco",
        "como buscar",
        "donde encuentro",
        "donde busco",
        "matriz de monedas",
        "monedas cruzadas",
        "ticker",
        "grafico",
        "grafica",
        "chart",
        "wacc",
        "comparables",
        "bonos",
        "acciones",
        "opciones en bloomberg"
      ]),

      esImportador: contieneFlexible(texto, [
        "importador",
        "importadora",
        "importamos",
        "importa",
        "importar",
        "insumos importados",
        "maquinaria",
        "proveedor extranjero",
        "compramos afuera",
        "compra internacional",
        "traemos del exterior"
      ]),

      esExportador: contieneFlexible(texto, [
        "exportador",
        "exportadora",
        "exportamos",
        "exporta",
        "exportar",
        "vendemos al exterior",
        "ventas al exterior",
        "recibimos divisas",
        "recibimos dolares",
        "recibimos euros",
        "ingresos en dolares",
        "ingresos en euros",
        "ventas en moneda extranjera"
      ]),

      esComprador: contieneFlexible(texto, [
        "compramos",
        "compra",
        "comprar",
        "debemos pagar",
        "debe pagar",
        "pagar",
        "pagamos",
        "costo",
        "costos",
        "insumo",
        "insumos",
        "materia prima",
        "consumimos",
        "consume",
        "producir",
        "produccion"
      ]),

      esVendedor: contieneFlexible(texto, [
        "vendemos",
        "vende",
        "vender",
        "recibimos",
        "ingresos",
        "exportamos",
        "exporta",
        "productor",
        "productora",
        "cosecha",
        "producimos"
      ]),

      esDeuda: contieneFlexible(texto, [
        "deuda",
        "prestamo",
        "credito",
        "tasa variable",
        "tasa de interes",
        "tasas de interes",
        "intereses",
        "ibr",
        "sofr",
        "dtf",
        "libor",
        "euribor",
        "financiacion",
        "financiamiento"
      ]),

      esCommodity:
        commodities.length > 0 ||
        contieneFlexible(texto, ["commodity", "commodities", "materia prima"]),

      esMoneda:
        monedas.length > 0 ||
        contieneFlexible(texto, ["moneda", "divisa", "tasa de cambio", "tipo de cambio"]),

      esAccion: contieneFlexible(texto, [
        "accion",
        "acciones",
        "equity",
        "bolsa",
        "precio de la accion",
        "stock"
      ]),

      cajaLimitada: contieneFlexible(texto, [
        "flujo de caja limitado",
        "caja limitada",
        "liquidez limitada",
        "poca caja",
        "no queremos pagar mucho",
        "sin afectar la liquidez",
        "no queremos asumir costos altos",
        "presionar la caja",
        "presionar liquidez"
      ]),

      volumenIncierto: contieneFlexible(texto, [
        "volumen incierto",
        "volumen no es seguro",
        "no sabemos el volumen",
        "cosecha",
        "factores climaticos",
        "demanda incierta",
        "monto incierto",
        "no es completamente seguro",
        "produccion incierta"
      ]),

      primaAlta: contieneFlexible(texto, [
        "prima alta",
        "prima costosa",
        "prima es alta",
        "opciones costosas",
        "reducir prima",
        "costo de la prima"
      ]),

      operacionGrande: contieneFlexible(texto, [
        "monto grande",
        "operacion grande",
        "gran volumen",
        "grandes cantidades",
        "alto volumen",
        "millones",
        "empresa grande"
      ]),

      quiereFlexibilidad: contieneFlexible(texto, [
        "flexibilidad",
        "beneficiarnos",
        "si el mercado se mueve a favor",
        "no queremos fijar completamente",
        "mantener upside",
        "ganar si",
        "aprovechar si"
      ]),

      quiereCerteza: contieneFlexible(texto, [
        "certeza",
        "fijar",
        "asegurar",
        "estabilidad",
        "estabilizar",
        "presupuesto",
        "precio fijo",
        "tasa fija",
        "costos estables"
      ]),

      pideProxy: contieneFlexible(texto, [
        "proxy",
        "cobertura proxy",
        "no todos tienen derivados",
        "no tienen derivados liquidos",
        "no hay mercado liquido",
        "sin derivados liquidos"
      ]),

      monedas,
      commodities
    };
  };

  const listaTexto = (items: string[], fallback: string): string => {
    return items.length > 0 ? items.join(", ") : fallback;
  };

  const generarRespuestaBloomberg = (perfil: PerfilCaso, texto: string): ResultadoCobertura => {
    if (contieneFlexible(texto, ["monedas cruzadas", "matriz de monedas", "fxc", "fx", "divisas"])) {
      return {
        titulo: "Búsqueda de matriz de monedas cruzadas en Bloomberg",
        riesgos: [
          "El usuario necesita comparar tasas de cambio entre varias monedas.",
          "Puede existir exposición cambiaria entre diferentes divisas.",
          "La información sirve como base para decidir una cobertura cambiaria."
        ],
        estrategia:
          "Para encontrar la matriz de monedas cruzadas en Bloomberg, la app recomienda escribir FXC <GO>. Esta función permite comparar divisas, revisar tasas spot y observar movimientos entre monedas.",
        criterio: [
          "FXC <GO> sirve para una vista general del mercado cambiario.",
          "Para un par específico se usa el ticker, por ejemplo USDCOP Curncy <GO>.",
          "La matriz permite comparar cruces y detectar exposición cambiaria.",
          "Esta información ayuda a decidir entre forwards, opciones o collars."
        ],
        bloomberg:
          "Comando sugerido: FXC <GO>. Para un par específico, escribir el ticker del par y Curncy <GO>."
      };
    }

    if (contieneFlexible(texto, ["forward", "forwards", "fwd", "curva forward", "plazos"])) {
      return {
        titulo: "Búsqueda de forwards en Bloomberg",
        riesgos: [
          "El cliente necesita analizar precios futuros de una moneda o activo.",
          "Puede existir riesgo de tasa de cambio o precio futuro.",
          "Es necesario comparar plazos antes de cerrar una cobertura."
        ],
        estrategia:
          "Para buscar forwards en Bloomberg, la app recomienda identificar el par de monedas y revisar la curva forward por plazo. Esto permite comparar tasas de 1M, 3M, 6M y 12M antes de cerrar la cobertura.",
        criterio: [
          "Los forwards sirven para fijar una tasa futura.",
          "Son útiles cuando el monto y la fecha futura son relativamente seguros.",
          "Comparar plazos ayuda a elegir el vencimiento correcto.",
          "El cliente debe decidir entre certeza total o flexibilidad."
        ],
        bloomberg:
          "Comando sugerido: escribir el par de monedas seguido de Curncy <GO>, luego revisar forwards, curvas y plazos disponibles."
      };
    }

    if (perfil.esCommodity || contieneFlexible(texto, ["commodity", "commodities", "precio internacional"])) {
      return {
        titulo: "Búsqueda de commodities en Bloomberg",
        riesgos: [
          "El cliente necesita consultar precios de materias primas.",
          "Puede existir riesgo de subida o caída del commodity.",
          "La empresa necesita datos de mercado para evaluar una cobertura."
        ],
        estrategia:
          "La app recomienda buscar el activo en Bloomberg, revisar precios spot, comportamiento histórico, curvas de futuros, volatilidad y liquidez. Esa información ayuda a decidir si conviene usar futuros, opciones o collars.",
        criterio: [
          "Los precios históricos ayudan a entender la volatilidad.",
          "Las curvas de futuros permiten observar expectativas del mercado.",
          "Si el mercado es líquido, los futuros pueden ser eficientes.",
          "Si la empresa tiene caja limitada, las opciones o collars pueden ser más convenientes."
        ],
        bloomberg:
          "Funciones sugeridas: buscar el commodity por nombre o ticker, revisar gráficos históricos, contratos de futuros, curvas y volatilidad. Para monedas relacionadas, usar FXC <GO>."
      };
    }

    if (contieneFlexible(texto, ["opcion", "opciones", "prima", "call", "put", "strike", "volatilidad"])) {
      return {
        titulo: "Búsqueda de opciones en Bloomberg",
        riesgos: [
          "El cliente necesita revisar precios, vencimientos y volatilidad de opciones.",
          "Puede existir riesgo de elegir un strike o vencimiento que no coincida con la exposición.",
          "La prima puede afectar el flujo de caja de la empresa."
        ],
        estrategia:
          "La app recomienda revisar cadenas de opciones, volatilidad implícita, strikes y vencimientos. Esta información permite comparar una opción directa frente a estrategias como collars.",
        criterio: [
          "Las opciones permiten protección con flexibilidad.",
          "La prima debe compararse contra el beneficio de la cobertura.",
          "Si la prima es alta, puede evaluarse un collar.",
          "La elección del vencimiento debe coincidir con la fecha de exposición."
        ],
        bloomberg:
          "Buscar el activo subyacente, entrar a funciones de opciones, revisar strikes, vencimientos, volatilidad implícita y prima estimada."
      };
    }

    if (contieneFlexible(texto, ["bono", "bonos", "yield", "duracion", "renta fija"])) {
      return {
        titulo: "Búsqueda de bonos y renta fija en Bloomberg",
        riesgos: [
          "El usuario necesita analizar precio, rendimiento o sensibilidad de un bono.",
          "Existe riesgo de tasa de interés y duración.",
          "Los cambios en tasas afectan el precio de los bonos."
        ],
        estrategia:
          "La app recomienda buscar el bono por ticker o emisor, revisar YTM, duración, cupón, vencimiento, precio limpio y precio sucio. Para curvas, revisar la curva soberana o corporativa correspondiente.",
        criterio: [
          "Duración alta implica mayor sensibilidad a tasas.",
          "Si las tasas suben, el precio del bono tiende a bajar.",
          "El rendimiento permite comparar bonos de diferentes vencimientos.",
          "La curva ayuda a entender expectativas del mercado."
        ],
        bloomberg:
          "Buscar el bono o emisor, revisar DES <GO>, YAS <GO>, curvas de rendimiento y comparables de renta fija."
      };
    }

    if (contieneFlexible(texto, ["acciones", "accion", "equity", "wacc", "comparables", "grafico", "chart"])) {
      return {
        titulo: "Búsqueda de acciones, gráficos y valoración en Bloomberg",
        riesgos: [
          "El usuario necesita analizar una empresa o acción.",
          "Puede necesitar precios históricos, comparables o valoración.",
          "La decisión depende de métricas de mercado y supuestos financieros."
        ],
        estrategia:
          "La app recomienda buscar el ticker de la acción, revisar descripción, estados financieros, gráficos históricos, comparables, múltiplos y WACC si se está haciendo valoración.",
        criterio: [
          "Gráficos ayudan a ver tendencia y volatilidad.",
          "Comparables permiten analizar valoración relativa.",
          "WACC se usa para valoración absoluta y descuento de flujos.",
          "Múltiplos como P/E, EV/EBITDA y dividend yield permiten comparar empresas."
        ],
        bloomberg:
          "Funciones útiles: DES <GO>, GP <GO>, FA <GO>, RV <GO>, WACC <GO>, COMP <GO> o funciones equivalentes de comparables."
      };
    }

    return {
      titulo: "Guía general para buscar información en Bloomberg",
      riesgos: [
        "El usuario necesita transformar una pregunta financiera en una búsqueda concreta.",
        "Puede necesitar datos de monedas, commodities, tasas, forwards, opciones, bonos o acciones.",
        "La calidad de la cobertura depende de consultar datos correctos."
      ],
      estrategia:
        "La app recomienda identificar primero el activo, luego buscar su ticker o función principal en Bloomberg y después revisar histórico, spot, curva forward, futuros, opciones, tasas o comparables según el caso.",
      criterio: [
        "Monedas: usar FXC <GO> o el par de monedas con Curncy <GO>.",
        "Forwards: revisar plazos y curva forward.",
        "Commodities: revisar spot, futuros, volatilidad e histórico.",
        "Opciones: revisar strikes, vencimientos y volatilidad implícita.",
        "Bonos y acciones: revisar precio, rendimiento, estados financieros, gráficos y comparables."
      ],
      bloomberg:
        "Comandos ejemplo: FXC <GO>, Curncy <GO>, DES <GO>, GP <GO>, FA <GO>, YAS <GO>, WACC <GO> y funciones de futuros/opciones según el activo."
    };
  };

  const generarRespuestaMoneda = (perfil: PerfilCaso): ResultadoCobertura => {
    const monedas = listaTexto(perfil.monedas, "la moneda extranjera");
    const esPago = perfil.esImportador || perfil.esComprador;
    const esIngreso = perfil.esExportador || perfil.esVendedor;

    if (esPago && !esIngreso) {
      return {
        titulo: `Cobertura para pagos futuros en ${monedas}`,
        riesgos: [
          `Riesgo cambiario: la empresa debe pagar ${monedas} en el futuro.`,
          "Si la moneda extranjera sube frente a la moneda local, el pago será más costoso.",
          "Riesgo de flujo de caja: derivados con primas altas o llamados de margen pueden afectar la liquidez."
        ],
        estrategia:
          `La app recomienda un forward de compra sobre ${monedas} para fijar la tasa futura del pago. Si la empresa quiere protegerse pero mantener flexibilidad si la moneda baja, puede usar una opción call sobre la moneda extranjera. Si la prima es alta, puede estructurar un collar cambiario.`,
        criterio: [
          "Forward: recomendado cuando el pago futuro es seguro y se busca certeza.",
          "Opción call: protege ante una subida de la moneda, pero permite beneficiarse si baja.",
          "Collar: reduce el costo de la prima a cambio de limitar parte del beneficio.",
          perfil.cajaLimitada
            ? "Como la caja es limitada, se priorizan estructuras simples y con bajo costo inicial."
            : "Si la empresa tiene buena caja, puede comparar forwards contra opciones según el costo.",
          perfil.volumenIncierto
            ? "Como el monto futuro no es totalmente seguro, no conviene cubrir el 100%."
            : "Si el pago es seguro, puede cubrirse un porcentaje alto de la exposición."
        ],
        bloomberg:
          "En Bloomberg, puede buscar el par de monedas correspondiente, revisar spot, forwards por plazo y usar FXC <GO> para comparar divisas."
      };
    }

    if (esIngreso) {
      return {
        titulo: `Cobertura para ingresos futuros en ${monedas}`,
        riesgos: [
          `Riesgo cambiario: la empresa recibirá ${monedas} en el futuro.`,
          "Si la moneda extranjera baja frente a la moneda local, los ingresos convertidos serán menores.",
          "Riesgo de sobrecobertura si el monto futuro no es completamente seguro."
        ],
        estrategia:
          `La app recomienda un forward de venta sobre ${monedas} para asegurar la tasa de conversión de una parte de los ingresos. Si la empresa quiere protegerse pero beneficiarse si la moneda sube, puede usar una opción put sobre la moneda extranjera o un collar cambiario.`,
        criterio: [
          "Forward de venta: útil cuando la empresa quiere certeza sobre ingresos futuros.",
          "Opción put: protege si la moneda cae, pero permite beneficiarse si sube.",
          "Collar: reduce el costo de la prima, aunque limita parte del beneficio.",
          perfil.volumenIncierto
            ? "Como los ingresos futuros no son totalmente seguros, se recomienda cobertura parcial."
            : "Si los ingresos son recurrentes y predecibles, puede cubrirse un porcentaje mayor.",
          "Una cobertura entre 60% y 80% suele dar protección sin eliminar toda la flexibilidad."
        ],
        bloomberg:
          "En Bloomberg, puede revisar el par cambiario correspondiente, comparar forwards por plazo y usar FXC <GO> para visualizar monedas cruzadas."
      };
    }

    return {
      titulo: `Análisis de riesgo cambiario en ${monedas}`,
      riesgos: [
        `La empresa está expuesta a movimientos en ${monedas}.`,
        "Si tiene pagos futuros, le afecta que la moneda extranjera suba.",
        "Si tiene ingresos futuros, le afecta que la moneda extranjera baje."
      ],
      estrategia:
        "La app recomienda definir primero si la empresa será compradora o vendedora de la moneda. Para pagos futuros, puede usar forwards de compra, calls o collars. Para ingresos futuros, puede usar forwards de venta, puts o collars.",
      criterio: [
        "Forward: cuando se busca certeza.",
        "Opciones: cuando se busca protección con flexibilidad.",
        "Collar: cuando se quiere reducir el costo de la prima.",
        "Cobertura parcial: cuando el monto futuro es incierto.",
        "La decisión depende del flujo de caja, plazo, monto y tolerancia al riesgo."
      ],
      bloomberg:
        "En Bloomberg, buscar el par de monedas relevante, revisar spot, forwards y comportamiento histórico. Para matriz de monedas, usar FXC <GO>."
    };
  };

  const generarRespuestaCommodity = (perfil: PerfilCaso): ResultadoCobertura => {
    const commodities = listaTexto(perfil.commodities, "el commodity");
    const esComprador = perfil.esComprador || perfil.esImportador;
    const esVendedor = perfil.esVendedor || perfil.esExportador;

    if (perfil.pideProxy) {
      return {
        titulo: `Cobertura proxy para ${commodities}`,
        riesgos: [
          `Riesgo de precio: algunos insumos como ${commodities} pueden subir y afectar los costos.`,
          "Riesgo de liquidez: no todos los insumos tienen futuros u opciones líquidos en el mercado.",
          "Riesgo de base: una cobertura proxy no se mueve exactamente igual que el activo real."
        ],
        estrategia:
          "La app recomienda combinar cobertura financiera y negociación comercial. Para insumos sin derivados líquidos, se pueden negociar contratos de precio fijo con proveedores, usar acuerdos de suministro, o cubrir activos relacionados como petróleo, energía, transporte, moneda de pago o materias primas sustitutas.",
        criterio: [
          "Si no existe derivado líquido directo, no se debe forzar una cobertura con un activo poco negociado.",
          "Para flores o aceites esenciales, puede ser mejor un contrato comercial de precio fijo con proveedores.",
          "Para plásticos y transporte, el petróleo o energía pueden servir como proxy.",
          "Para compras importadas, también debe cubrirse la moneda de pago.",
          "La cobertura proxy debe revisarse porque puede existir riesgo de base."
        ],
        bloomberg:
          "En Bloomberg, revisar históricos de los insumos, petróleo, energía, transporte y monedas relacionadas. La app debe comparar correlaciones para elegir el proxy más parecido."
      };
    }

    if (esComprador && !esVendedor) {
      return {
        titulo: `Cobertura para compras futuras de ${commodities}`,
        riesgos: [
          `Riesgo de precio: si sube el precio de ${commodities}, aumentan los costos de la empresa.`,
          perfil.esMoneda
            ? "Riesgo cambiario adicional: si el insumo se paga en moneda extranjera, una subida de esa moneda también encarece la compra."
            : "Riesgo de presupuesto: la volatilidad del commodity puede afectar márgenes y costos.",
          "Riesgo de flujo de caja: algunos derivados, especialmente futuros, pueden exigir márgenes."
        ],
        estrategia:
          `La app recomienda cubrir el precio de ${commodities} con futuros si el mercado es líquido y la empresa puede asumir márgenes. Si la caja es limitada o se quiere flexibilidad, convienen opciones call sobre el commodity. Si la prima es alta, puede usarse un collar para reducir el costo inicial.`,
        criterio: [
          "Futuros: adecuados si se quiere fijar precio y el activo tiene liquidez.",
          "Call sobre commodity: protege ante subidas del precio sin obligación de ejercer.",
          "Collar: reduce la prima, aunque limita parte del beneficio si el precio baja.",
          perfil.cajaLimitada
            ? "Como la caja es limitada, se recomienda evitar una cobertura totalmente basada en futuros."
            : "Si hay caja suficiente, puede evaluarse una mezcla de futuros y opciones.",
          perfil.operacionGrande
            ? "Por el tamaño de la operación, conviene cubrir por tramos."
            : "La cobertura puede ajustarse al calendario de compras."
        ],
        bloomberg:
          `En Bloomberg, revisar precios spot, curvas de futuros, volatilidad y liquidez de ${commodities}. Si también hay riesgo cambiario, revisar el par de monedas correspondiente.`
      };
    }

    if (esVendedor) {
      return {
        titulo: `Cobertura para ventas futuras de ${commodities}`,
        riesgos: [
          `Riesgo de precio: si baja el precio de ${commodities}, disminuyen los ingresos de la empresa.`,
          perfil.esMoneda
            ? "Riesgo cambiario adicional: si las ventas son en moneda extranjera, una caída de esa moneda reduce los ingresos convertidos."
            : "Riesgo de ingresos: la volatilidad puede afectar la rentabilidad esperada.",
          "Riesgo de sobrecobertura si el volumen futuro no es completamente seguro."
        ],
        estrategia:
          `La app recomienda usar futuros de venta si la empresa quiere fijar precio y el mercado es líquido. Si quiere protegerse sin perder completamente el beneficio si el precio sube, puede comprar opciones put. Si la prima es costosa, puede usar un collar.`,
        criterio: [
          "Futuro de venta: fija precio y da certeza, pero elimina beneficio si el precio sube.",
          "Put: protege ante caídas y mantiene upside.",
          "Collar: reduce la prima, pero limita parte de la ganancia.",
          perfil.volumenIncierto
            ? "Como el volumen futuro es incierto, se recomienda cubrir parcialmente."
            : "Si el volumen es predecible, puede cubrirse una proporción mayor.",
          "Una cobertura escalonada por tramos reduce el riesgo de entrar en un solo momento de mercado."
        ],
        bloomberg:
          `En Bloomberg, revisar histórico, curvas de futuros, volatilidad y liquidez de ${commodities}. Si hay ingresos en moneda extranjera, revisar también el par cambiario.`
      };
    }

    return {
      titulo: `Cobertura para exposición a ${commodities}`,
      riesgos: [
        `La empresa está expuesta a la volatilidad de ${commodities}.`,
        "Si compra el commodity, le afecta que el precio suba.",
        "Si vende o produce el commodity, le afecta que el precio baje."
      ],
      estrategia:
        "La app recomienda definir primero si la empresa es compradora o vendedora del commodity. Compradores pueden usar futuros de compra, calls o collars. Vendedores pueden usar futuros de venta, puts o collars.",
      criterio: [
        "Futuros: para fijar precio cuando hay liquidez y capacidad de margen.",
        "Opciones: para protegerse y mantener flexibilidad.",
        "Collar: para reducir el costo de la prima.",
        "Cobertura parcial: si el volumen futuro no es seguro.",
        "Cobertura por tramos: si la operación es grande o el horizonte es largo."
      ],
      bloomberg:
        `En Bloomberg, revisar spot, futuros, volatilidad e histórico de ${commodities}.`
    };
  };

  const generarRespuestaTasa = (): ResultadoCobertura => {
    return {
      titulo: "Cobertura para riesgo de tasa de interés",
      riesgos: [
        "Riesgo de tasa: si la empresa tiene deuda a tasa variable, sus pagos financieros pueden aumentar.",
        "Riesgo de flujo de caja por mayores gastos de intereses.",
        "Riesgo de oportunidad: fijar tasa puede ser desfavorable si después las tasas bajan."
      ],
      estrategia:
        "La app recomienda evaluar un swap de tasa de interés para convertir pagos variables en pagos fijos. Si la empresa quiere limitar el aumento de la tasa pero mantener beneficio si las tasas bajan, puede usar un cap de tasa de interés.",
      criterio: [
        "Swap: da estabilidad y previsibilidad en los pagos.",
        "Cap: limita la subida de la tasa sin eliminar el beneficio si las tasas bajan.",
        "Si la empresa busca certeza total, el swap es más adecuado.",
        "Si busca flexibilidad, el cap puede ser mejor.",
        "La elección depende del tamaño de la deuda, plazo, costo de cobertura y capacidad de pago."
      ],
      bloomberg:
        "En Bloomberg se pueden revisar curvas de tasas, expectativas del mercado, swaps y comportamiento histórico de tasas como IBR, SOFR, DTF, EURIBOR u otras referencias."
    };
  };

  const generarRespuestaAccion = (): ResultadoCobertura => {
    return {
      titulo: "Análisis para exposición a acciones",
      riesgos: [
        "Riesgo de precio: la acción puede caer y generar pérdidas en el portafolio.",
        "Riesgo de volatilidad: movimientos fuertes pueden afectar garantías o valoración.",
        "Riesgo de concentración si la empresa o inversionista depende demasiado de una sola acción."
      ],
      estrategia:
        "La app puede recomendar opciones put para proteger una posición larga en acciones, collars para reducir el costo de la protección o futuros sobre índices si la exposición es amplia y líquida.",
      criterio: [
        "Put protectora: protege contra caídas manteniendo upside.",
        "Collar: reduce costo, pero limita ganancia máxima.",
        "Futuros sobre índice: útiles para cobertura amplia de mercado.",
        "La cobertura depende del horizonte, volatilidad, liquidez y nivel de pérdida tolerado.",
        "Si la prima es alta, se evalúa collar o cobertura parcial."
      ],
      bloomberg:
        "En Bloomberg, buscar el ticker de la acción, revisar GP <GO> para gráficos, DES <GO> para descripción, FA <GO> para financieros y funciones de opciones para strikes y vencimientos."
    };
  };

  const analizarCaso = () => {
    const texto = limpiarTexto(pregunta);

    if (texto.trim().length === 0) {
      setRespuesta({
        titulo: "Escribe una consulta para iniciar",
        riesgos: [
          "La app necesita que el cliente describa empresa, activo expuesto, monto, plazo y riesgo principal.",
          "Puede ser una pregunta sobre Bloomberg o una situación empresarial.",
          "Entre más información entregue el cliente, más precisa será la recomendación."
        ],
        estrategia:
          "Ejemplo: Somos una empresa que importa insumos desde Japón y debemos pagar JPY en 4 meses. También estamos expuestos al precio del cobre. ¿Cómo podemos cubrirnos?",
        criterio: [
          "La app identifica si el riesgo es moneda, commodity, tasa, acción o bono.",
          "Luego determina si la empresa compra, vende, importa, exporta o tiene deuda.",
          "Finalmente recomienda forward, futuro, opción, collar, swap o cap."
        ],
        bloomberg:
          "También puedes preguntar: ¿Cómo encuentro la matriz de monedas cruzadas en Bloomberg?"
      });
      return;
    }

    const perfil = analizarPerfil(texto);

    if (perfil.esBloomberg) {
      setRespuesta(generarRespuestaBloomberg(perfil, texto));
      return;
    }

    if (perfil.esDeuda) {
      setRespuesta(generarRespuestaTasa());
      return;
    }

    if (perfil.esAccion) {
      setRespuesta(generarRespuestaAccion());
      return;
    }

    if (perfil.esCommodity && perfil.esMoneda) {
      const respuestaCommodity = generarRespuestaCommodity(perfil);
      const respuestaMoneda = generarRespuestaMoneda(perfil);

      setRespuesta({
        titulo: `Cobertura combinada: ${listaTexto(perfil.commodities, "commodity")} + riesgo cambiario`,
        riesgos: [
          ...respuestaCommodity.riesgos.slice(0, 2),
          ...respuestaMoneda.riesgos.slice(0, 2),
          "Riesgo de flujo de caja: combinar coberturas puede implicar primas, márgenes o costos de intermediación."
        ],
        estrategia:
          `${respuestaCommodity.estrategia} Además, para la exposición cambiaria, ${respuestaMoneda.estrategia}`,
        criterio: [
          "Separar los riesgos: uno corresponde al precio del commodity y otro a la tasa de cambio.",
          "Cubrir la moneda con forwards, opciones o collars según certeza y flexibilidad deseada.",
          "Cubrir el commodity con futuros, opciones o collars según liquidez y caja.",
          perfil.cajaLimitada
            ? "Como la caja es limitada, conviene evitar una estrategia basada 100% en futuros con margen."
            : "Si hay suficiente caja, se puede combinar futuros y opciones.",
          perfil.volumenIncierto
            ? "Como el volumen no es seguro, se recomienda cobertura parcial."
            : "Si el volumen es estable, se puede cubrir una proporción mayor."
        ],
        bloomberg:
          `En Bloomberg, revisar el par cambiario relevante, usar FXC <GO> para monedas y consultar precios históricos, curvas de futuros y volatilidad de ${listaTexto(perfil.commodities, "el commodity")}.`
      });
      return;
    }

    if (perfil.esCommodity) {
      setRespuesta(generarRespuestaCommodity(perfil));
      return;
    }

    if (perfil.esMoneda) {
      setRespuesta(generarRespuestaMoneda(perfil));
      return;
    }

    if (contieneFlexible(texto, ["opcion", "opciones", "collar", "prima", "put", "call", "strike", "vencimiento"])) {
      setRespuesta({
        titulo: "Estrategia con opciones o collar",
        riesgos: [
          "Riesgo de pagar una prima alta por la opción.",
          "Riesgo de limitar ganancias si se usa un collar.",
          "Riesgo de elegir strikes o vencimientos que no coincidan con la exposición real."
        ],
        estrategia:
          "La app recomienda opciones cuando la empresa quiere protegerse pero conservar la posibilidad de beneficiarse si el mercado se mueve a favor. Si la prima es alta, puede usar un collar: comprar una opción de protección y vender otra opción para financiar parte del costo.",
        criterio: [
          "Las opciones dan flexibilidad porque no obligan a ejercer.",
          "El collar reduce el costo de la prima.",
          "La venta de una opción limita parte de la ganancia potencial.",
          "Conviene cuando la empresa quiere protección sin afectar demasiado la caja.",
          "La estrategia debe definirse según plazo, volatilidad y nivel de riesgo aceptado."
        ],
        bloomberg:
          "En Bloomberg se pueden revisar precios de opciones, volatilidad implícita, vencimientos y strikes disponibles para el activo que se quiere cubrir."
      });
      return;
    }

    setRespuesta({
      titulo: "Análisis general de cobertura",
      riesgos: [
        "La app identifica primero el activo expuesto: moneda, commodity, tasa de interés, acción, bono u otro precio de mercado.",
        "Luego identifica si el riesgo viene de una subida, caída o volatilidad del activo.",
        "También revisa flujo de caja, liquidez del mercado, tamaño de empresa, horizonte y riesgo de contraparte."
      ],
      estrategia:
        "La estrategia depende del tipo de exposición. Para moneda, se usan forwards, opciones o collars. Para commodities, se usan futuros, opciones o collars. Para tasa de interés, se usan swaps o caps. Para acciones, se usan puts, collars o futuros sobre índices.",
      criterio: [
        "Certeza total: forward, futuro o swap.",
        "Protección con posibilidad de ganancia: opciones.",
        "Reducir costo de prima: collar.",
        "Caja limitada: evitar instrumentos con altos requerimientos de margen.",
        "Volumen incierto: evitar cubrir el 100%."
      ],
      bloomberg:
        "En Bloomberg, usar FXC <GO> para monedas cruzadas, Curncy <GO> para divisas, curvas de futuros para commodities, funciones de opciones para strikes y vencimientos, YAS <GO> para bonos y GP <GO> para gráficos."
    });
  };

  const ejemplos = [
    {
      titulo: "Monedas globales",
      texto: "Pagos o ingresos en USD, EUR, JPY, CHF, GBP, MXN, CAD, AUD, CNY o cualquier divisa."
    },
    {
      titulo: "Commodities",
      texto: "Petróleo, oro, plata, cobre, café, flores, palma, trigo, acero, aluminio, cacao, gas, soya o maíz."
    },
    {
      titulo: "Cobertura proxy",
      texto: "Para insumos sin derivados líquidos: flores, aceites esenciales, transporte, energía o plásticos."
    },
    {
      titulo: "Empresas importadoras",
      texto: "Deben pagar moneda extranjera y se afectan si esa moneda sube."
    },
    {
      titulo: "Deuda variable",
      texto: "Tienen deuda indexada a IBR, SOFR, DTF, EURIBOR u otra tasa variable."
    },
    {
      titulo: "Bloomberg",
      texto: "Busca monedas cruzadas, forwards, commodities, opciones, bonos, acciones o WACC."
    }
  ];

  return (
    <div className="app">
      <header className="hero">
        <div className="heroBadge">Fintech + IA + Derivados</div>
        <h1>HedgeMind Fintech</h1>
        <p>
          Una app que ayuda a empresas a buscar información en Bloomberg y a
          diseñar estrategias de cobertura con criterio financiero.
        </p>
      </header>

      <section className="cards">
        <div className="card">
          <h2>Bloomberg Assistant</h2>
          <p>
            Convierte preguntas en lenguaje natural en comandos y rutas dentro
            de Bloomberg Terminal.
          </p>
        </div>

        <div className="card">
          <h2>Hedge Advisor</h2>
          <p>
            Identifica riesgos financieros y recomienda forwards, futuros,
            opciones, swaps, caps o collars.
          </p>
        </div>

        <div className="card">
          <h2>Criterio financiero</h2>
          <p>
            Decide según flujo de caja, liquidez, tamaño de empresa, costo,
            transparencia y riesgo de contraparte.
          </p>
        </div>
      </section>

      <section className="section">
        <h2>Consulta de cliente</h2>
        <p className="intro">
          Escribe una situación empresarial o una pregunta sobre Bloomberg. La
          app identificará riesgos y propondrá una estrategia.
        </p>

        <textarea
          placeholder="Ejemplo: Somos una empresa que importa insumos desde Japón y debemos pagar JPY en 4 meses. También estamos expuestos al precio del cobre. ¿Cómo podemos cubrirnos?"
          value={pregunta}
          onChange={(event) => setPregunta(event.target.value)}
        />

        <button type="button" onClick={analizarCaso}>
          Analizar caso
        </button>
      </section>

      {respuesta && (
        <section className="section resultado">
          <h2>Respuesta de la app</h2>

          <div className="resultadoHeader">
            <h3>{respuesta.titulo}</h3>
          </div>

          <div className="grid">
            <div className="box">
              <h4>Riesgos identificados</h4>
              <ul>
                {respuesta.riesgos.map((riesgo) => (
                  <li key={riesgo}>{riesgo}</li>
                ))}
              </ul>
            </div>

            <div className="box">
              <h4>Estrategia recomendada</h4>
              <p>{respuesta.estrategia}</p>
            </div>
          </div>

          <div className="box full">
            <h4>Criterio de decisión</h4>
            <ul>
              {respuesta.criterio.map((criterio) => (
                <li key={criterio}>{criterio}</li>
              ))}
            </ul>
          </div>

          <div className="box full bloomberg">
            <h4>Apoyo en Bloomberg</h4>
            <p>{respuesta.bloomberg}</p>
          </div>
        </section>
      )}

      <section className="section">
        <h2>Casos que puedes probar</h2>

        <div className="examples">
          {ejemplos.map((ejemplo) => (
            <div key={ejemplo.titulo}>
              <h4>{ejemplo.titulo}</h4>
              <p>{ejemplo.texto}</p>
            </div>
          ))}
        </div>
      </section>

      <footer>
        <p>
          HedgeMind Fintech — Prototipo académico de IA aplicada a Bloomberg y
          coberturas financieras.
        </p>
      </footer>
    </div>
  );
}

export default App;