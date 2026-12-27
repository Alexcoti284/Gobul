// The fictional people of the demo data. Names, places and brands of gear are
// made up or generic; the coordinates are well-known public places.
import type { Locale } from "@/config/site";
import type { GearType, Modality, SpeciesId } from "@/data/catalog";
import type { Banner, Belonging, Frame, Hat, Item, Skin } from "@/data/rewards";
import type { Title } from "@/data/titles";

// A kind of outing this person repeats.
type Plan = {
  modality: Modality;
  spot?: string;
  gear: string[];
  species: SpeciesId[]; // those written twice come up more often
  baits: string[];
  startHour: number;
  hours: number;
  mostCatches: number;
  notes: string[]; // one per outing, newest first, until they run out
};

export type Angler = {
  username: string;
  name: string;
  locale: Locale;
  area: string;
  bio: string;
  // What comes from a chest, they have found, and a title has to be earned.
  look: {
    avatar?: Belonging;
    frame?: Frame;
    banner?: Banner;
    title?: Title;
    hat?: Hat;
    skin?: Skin;
  };
  daysBetween: number;
  spots: {
    name: string;
    lat: number;
    lng: number;
    isPublic: boolean;
    notes?: string;
  }[];
  gear: { type: GearType; name: string; brand?: string; notes?: string }[];
  plans: Plan[];
  blankNotes: string[]; // for outings without a single bite
};

export const demo: Angler = {
  username: "demo",
  name: "Marina Roca",
  locale: "es",
  area: "Barcelona",
  bio: "Spinning al amanecer y paciencia el resto del día. Casi todo vuelve al agua.",
  look: {
    avatar: "dicentrarchus-labrax",
    frame: "rope",
    banner: "sunset",
    title: "wholebook",
  },
  daysBetween: 5,
  spots: [
    {
      name: "Espigón del Bogatell",
      lat: 41.3922,
      lng: 2.2094,
      isPublic: true,
      notes:
        "Mejor la punta, con mar de fondo y antes de que lleguen los bañistas.",
    },
    {
      name: "Playa larga de Castelldefels",
      lat: 41.2632,
      lng: 1.9905,
      isPublic: true,
      notes: "Fondo de arena. Segunda canaleta a unos 80 metros.",
    },
    {
      name: "La repisa de Garraf",
      lat: 41.2506,
      lng: 1.9061,
      isPublic: false,
      notes: "Se baja por el camino viejo. Con mala mar, ni acercarse.",
    },
    {
      name: "Frente a Port Ginesta",
      lat: 41.2341,
      lng: 1.9312,
      isPublic: true,
      notes: "En la barca de Pau. Piedra suelta a 35 metros.",
    },
    {
      name: "Cola del embalse de Sau",
      lat: 41.9733,
      lng: 2.3897,
      isPublic: false,
      notes: "Árboles hundidos a la derecha del embarcadero.",
    },
    {
      name: "El Ter en Manlleu",
      lat: 41.9998,
      lng: 2.2829,
      isPublic: true,
      notes: "Agua lenta por encima del puente. Buena sombra en verano.",
    },
    {
      name: "El Llobregat en Guardiola",
      lat: 42.2326,
      lng: 1.8789,
      isPublic: false,
    },
    {
      name: "Embalse de Riba-roja",
      lat: 41.2561,
      lng: 0.4144,
      isPublic: true,
      notes: "Con Jordi, que se lo conoce de memoria.",
    },
  ],
  gear: [
    { type: "rod", name: "Escollera 270", brand: "Levante", notes: "7-28 g" },
    { type: "rod", name: "Surf 420", brand: "Levante", notes: "100-200 g" },
    { type: "rod", name: "Roca 210 L", brand: "Garbí" },
    { type: "rod", name: "Jigging 180 MH", brand: "Garbí", notes: "60-150 g" },
    { type: "rod", name: "Boloñesa 500", brand: "Ponent" },
    { type: "rod", name: "Mosca 9 pies, línea 4", brand: "Canigó" },
    { type: "reel", name: "Mistral 3000", brand: "Tramuntana" },
    { type: "reel", name: "Mistral 8000", brand: "Tramuntana" },
    { type: "line", name: "Trenzado 0,14 mm", notes: "150 m, gris" },
    { type: "line", name: "Nailon 0,30 mm" },
    { type: "lure", name: "Minnow 12 cm sardina" },
    { type: "lure", name: "Vinilo blanco de 10 cm" },
    { type: "lure", name: "Jibionera 3.0 naranja" },
    { type: "leader", name: "Fluorocarbono 0,28 mm" },
  ],
  plans: [
    {
      modality: "spinning",
      spot: "Espigón del Bogatell",
      gear: [
        "Escollera 270",
        "Mistral 3000",
        "Trenzado 0,14 mm",
        "Fluorocarbono 0,28 mm",
      ],
      species: [
        "dicentrarchus-labrax",
        "dicentrarchus-labrax",
        "sphyraena-sphyraena",
        "scomber-scombrus",
        "belone-belone",
        "pomatomus-saltatrix",
        "scomber-colias",
        "trachurus-trachurus",
        "lichia-amia",
      ],
      baits: [
        "Minnow 12 cm sardina",
        "Vinilo blanco de 10 cm",
        "Paseante 11 cm",
      ],
      startHour: 6,
      hours: 2.5,
      mostCatches: 3,
      notes: [
        "Mar de fondo y agua tomada. Las picadas, todas a primera hora.",
        "El señuelo nuevo nada muy bien con el viento de cara.",
        "Salida corta antes de trabajar. Ha merecido la pena.",
        "Mucho pez pequeño comiendo en superficie.",
      ],
    },
    {
      modality: "rockfishing",
      spot: "La repisa de Garraf",
      gear: ["Roca 210 L", "Mistral 3000"],
      species: [
        "serranus-scriba",
        "coris-julis",
        "diplodus-vulgaris",
        "scorpaena-porcus",
        "spondyliosoma-cantharus",
        "epinephelus-marginatus",
        "serranus-cabrilla",
        "diplodus-annularis",
        "muraena-helena",
        "diplodus-sargus",
        "scorpaena-scrofa",
        "oblada-melanurus",
        "diplodus-puntazzo",
        "sarpa-salpa",
        "boops-boops",
      ],
      baits: ["Vinilo de 5 cm con 5 g", "Gamba"],
      startHour: 8,
      hours: 3,
      mostCatches: 6,
      notes: [
        "Con 5 gramos engancha menos que con 7. Apuntado para la próxima.",
        "Agua clarísima. Todo peces pequeños, pero divertido.",
        "Hoy con Pau. Me ha ganado por goleada.",
      ],
    },
    {
      modality: "spinning",
      spot: "Cola del embalse de Sau",
      gear: ["Escollera 270", "Mistral 3000", "Trenzado 0,14 mm"],
      species: [
        "micropterus-salmoides",
        "esox-lucius",
        "perca-fluviatilis",
        "sander-lucioperca",
      ],
      baits: ["Vinilo blanco de 10 cm", "Spinnerbait"],
      startHour: 7,
      hours: 5,
      mostCatches: 3,
      notes: [
        "Niebla hasta las once. Todos pegados a los árboles hundidos.",
        "El agua ha bajado mucho desde el verano.",
      ],
    },
    {
      modality: "jigging",
      spot: "Frente a Port Ginesta",
      gear: ["Jigging 180 MH", "Mistral 8000"],
      species: [
        "dentex-dentex",
        "coryphaena-hippurus",
        "pagrus-pagrus",
        "balistes-capriscus",
        "sarda-sarda",
        "seriola-dumerili",
        "pagellus-erythrinus",
        "euthynnus-alletteratus",
      ],
      baits: ["Jig 80 g rosa", "Jig 60 g azul", "Vinilo de 12 cm"],
      startHour: 7,
      hours: 5,
      mostCatches: 4,
      notes: [
        "Pau al timón y yo a la caña. Buen equipo.",
        "Los pájaros nos han dicho dónde parar.",
        "Mucha deriva. Cien gramos y ni así.",
      ],
    },
    {
      modality: "surfcasting",
      spot: "Playa larga de Castelldefels",
      gear: ["Surf 420", "Mistral 8000", "Nailon 0,30 mm"],
      species: [
        "lithognathus-mormyrus",
        "lithognathus-mormyrus",
        "sparus-aurata",
        "mullus-surmuletus",
        "argyrosomus-regius",
        "solea-solea",
        "conger-conger",
        "trachinus-draco",
        "mugil-cephalus",
        "dicentrarchus-labrax",
      ],
      baits: ["Americana", "Coreana", "Navaja"],
      startHour: 19,
      hours: 4.5,
      mostCatches: 5,
      notes: [
        "Noche tranquila y sin algas. La americana ha funcionado mejor que la coreana.",
        "Garbí toda la tarde. Costaba ver la puntera.",
        "Con luna llena han entrado más tarde.",
      ],
    },
    {
      modality: "float",
      spot: "El Ter en Manlleu",
      gear: ["Boloñesa 500", "Mistral 3000"],
      species: [
        "cyprinus-carpio",
        "scardinius-erythrophthalmus",
        "luciobarbus-graellsii",
        "tinca-tinca",
        "squalius-laietanus",
        "rutilus-rutilus",
        "parachondrostoma-miegii",
        "anguilla-anguilla",
      ],
      baits: ["Maíz dulce", "Asticot", "Lombriz"],
      startHour: 9,
      hours: 4,
      mostCatches: 5,
      notes: [
        "El corcho no ha parado quieto en toda la mañana.",
        "Agua un poco tomada. Con lombriz, mucho mejor.",
      ],
    },
    {
      modality: "eging",
      spot: "Espigón del Bogatell",
      gear: ["Escollera 270", "Mistral 3000", "Jibionera 3.0 naranja"],
      species: ["sepia-officinalis", "loligo-vulgaris", "octopus-vulgaris"],
      baits: ["Jibionera 3.0 naranja"],
      startHour: 20,
      hours: 2,
      mostCatches: 2,
      notes: ["Frío, café y agua parada. La naranja, como siempre."],
    },
    {
      modality: "fly",
      spot: "El Llobregat en Guardiola",
      gear: ["Mosca 9 pies, línea 4"],
      species: ["salmo-trutta", "oncorhynchus-mykiss", "salmo-trutta"],
      baits: ["Ninfa de faisán del 14", "Tricóptero del 16"],
      startHour: 9,
      hours: 4,
      mostCatches: 3,
      notes: ["Agua baja y muy clara. Tocaba ir de rodillas."],
    },
    {
      modality: "bottom",
      spot: "Embalse de Riba-roja",
      gear: ["Surf 420", "Mistral 8000"],
      species: ["silurus-glanis", "sander-lucioperca", "silurus-glanis"],
      baits: ["Pellet de 30 mm", "Lombriz"],
      startHour: 17,
      hours: 6,
      mostCatches: 2,
      notes: ["Media hora de pelea. Suerte que Jordi trae la sacadera grande."],
    },
    {
      modality: "float",
      gear: ["Boloñesa 500", "Mistral 3000"],
      species: [
        "luciobarbus-comizo",
        "lepomis-gibbosus",
        "carassius-auratus",
        "ameiurus-melas",
        "alburnus-alburnus",
      ],
      baits: ["Maíz dulce", "Lombriz"],
      startHour: 8,
      hours: 3,
      mostCatches: 5,
      notes: [
        "En el pueblo de mi abuela, en Badajoz. Mucho calor y muchos barbos.",
        "Con mis primos. La sombra de la encina, más disputada que el puesto.",
      ],
    },
  ],
  blankNotes: [
    "Ni una picada, pero el amanecer ha sido de diez.",
    "Demasiada corriente y muchas algas. Otra vez será.",
    "Agua fría y parada.",
  ],
};

/** What the chests of the demo account that are still closed have inside. */
export const stillInside: Item[] = [
  "hooded",
  "pirate",
  "depths",
  "scales",
  "treasure",
];

export const anglers: Angler[] = [
  demo,
  {
    username: "pau_vidal",
    name: "Pau Vidal",
    locale: "es",
    area: "Cambrils",
    bio: "Rockfishing entre bloques. Si se engancha, es que iba bien.",
    look: {
      avatar: "face-cranc",
      frame: "seaweed",
      banner: "harbour",
      title: "gentlehands",
      hat: "barretina",
      skin: "cranc",
    },
    daysBetween: 5,
    spots: [
      {
        name: "Escollera de Cambrils",
        lat: 41.0609,
        lng: 1.0627,
        isPublic: true,
      },
      { name: "Rocas de Pau", lat: 41.0552, lng: 1.1714, isPublic: false },
    ],
    gear: [
      { type: "rod", name: "Micro 198 UL", brand: "Garbí" },
      { type: "reel", name: "Xaloc 1000", brand: "Tramuntana" },
      { type: "lure", name: "Gusanillo rosa de 4 cm" },
    ],
    plans: [
      {
        modality: "rockfishing",
        spot: "Escollera de Cambrils",
        gear: ["Micro 198 UL", "Xaloc 1000", "Gusanillo rosa de 4 cm"],
        species: [
          "serranus-scriba",
          "serranus-cabrilla",
          "scorpaena-porcus",
          "diplodus-annularis",
          "coris-julis",
          "diplodus-sargus",
          "scorpaena-scrofa",
        ],
        baits: ["Gusanillo rosa de 4 cm", "Gamba", "Jig de 7 g"],
        startHour: 16,
        hours: 2.5,
        mostCatches: 5,
        notes: [
          "Entre los bloques más grandes, a tres metros. No falla.",
          "Tarde de probar jigs pequeños. El de 7 gramos, un vicio.",
          "Tres cabezas perdidas. Precio razonable.",
        ],
      },
      {
        modality: "float",
        spot: "Rocas de Pau",
        gear: ["Micro 198 UL", "Xaloc 1000"],
        species: [
          "oblada-melanurus",
          "diplodus-sargus",
          "sarpa-salpa",
          "boops-boops",
          "mugil-cephalus",
        ],
        baits: ["Masilla de sardina", "Gamba pelada"],
        startHour: 7,
        hours: 3,
        mostCatches: 5,
        notes: ["Con espuma en la rompiente se han animado."],
      },
    ],
    blankNotes: ["Bolo. No pasa nada, no pasa nada."],
  },
  {
    username: "tom_fisher",
    name: "Tom Fisher",
    locale: "en",
    area: "Sitges",
    bio: "Came from Bristol for the sea bass. Still learning the local names.",
    look: {
      avatar: "lure",
      frame: "lifebuoy",
      banner: "storm",
      title: "aboard",
      hat: "rain",
      skin: "gavina",
    },
    daysBetween: 7,
    spots: [
      {
        name: "Aiguadolç breakwater",
        lat: 41.2328,
        lng: 1.8259,
        isPublic: true,
      },
      {
        name: "Vilanova, south pier",
        lat: 41.2068,
        lng: 1.7286,
        isPublic: true,
      },
    ],
    gear: [
      { type: "rod", name: "Shoreline 9ft", brand: "Levante" },
      { type: "reel", name: "Mistral 4000", brand: "Tramuntana" },
      { type: "lure", name: "Topwater 11 cm" },
    ],
    plans: [
      {
        modality: "spinning",
        spot: "Aiguadolç breakwater",
        gear: ["Shoreline 9ft", "Mistral 4000", "Topwater 11 cm"],
        species: [
          "dicentrarchus-labrax",
          "sphyraena-sphyraena",
          "sarda-sarda",
          "scomber-colias",
          "lichia-amia",
        ],
        baits: ["Topwater 11 cm", "White soft shad", "Metal jig 30 g"],
        startHour: 6,
        hours: 3,
        mostCatches: 3,
        notes: [
          "Flat calm at dawn. They only wanted it slow, right on the surface.",
          "Birds working a bit too far out, then five mad minutes.",
          "Learned a new word today: garbí. It means go home.",
        ],
      },
      {
        modality: "surfcasting",
        spot: "Vilanova, south pier",
        gear: ["Shoreline 9ft", "Mistral 4000"],
        species: [
          "sparus-aurata",
          "lithognathus-mormyrus",
          "pagellus-erythrinus",
          "conger-conger",
        ],
        baits: ["Ragworm", "Razor clam"],
        startHour: 18,
        hours: 4,
        mostCatches: 3,
        notes: ["Razor clam beat ragworm tonight, no contest."],
      },
    ],
    blankNotes: [
      "Blanked. Lovely sunset though.",
      "Weed everywhere. Gave up early.",
    ],
  },
  {
    username: "lucia_delta",
    name: "Lucía Ferrer",
    locale: "es",
    area: "Delta del Ebro",
    bio: "Surfcasting de noche, café de madrugada.",
    look: {
      avatar: "sparus-aurata",
      frame: "pearls",
      banner: "moonlight",
      title: "nightowl",
      hat: "beanie",
      skin: "candil",
    },
    daysBetween: 8,
    spots: [
      { name: "Playa de Riumar", lat: 40.7296, lng: 0.8479, isPublic: true },
      {
        name: "Barra del Trabucador",
        lat: 40.6122,
        lng: 0.7351,
        isPublic: true,
      },
    ],
    gear: [
      { type: "rod", name: "Surf 450", brand: "Levante" },
      { type: "rod", name: "Surf 420 T", brand: "Levante" },
      { type: "reel", name: "Mistral 10000", brand: "Tramuntana" },
      { type: "leader", name: "Bajo largo de dos anzuelos" },
    ],
    plans: [
      {
        modality: "surfcasting",
        spot: "Playa de Riumar",
        gear: ["Surf 450", "Mistral 10000", "Bajo largo de dos anzuelos"],
        species: [
          "sparus-aurata",
          "dicentrarchus-labrax",
          "lithognathus-mormyrus",
          "argyrosomus-regius",
          "solea-solea",
        ],
        baits: ["Americana", "Cangrejo", "Bibi"],
        startHour: 20,
        hours: 6,
        mostCatches: 4,
        notes: [
          "Dos cañas largas y una manta. Han entrado al subir la mar.",
          "El cangrejo aguanta mejor cuando hay mucho pez pequeño.",
        ],
      },
      {
        modality: "surfcasting",
        spot: "Barra del Trabucador",
        gear: ["Surf 420 T", "Mistral 10000"],
        species: [
          "dicentrarchus-labrax",
          "mugil-cephalus",
          "anguilla-anguilla",
        ],
        baits: ["Americana", "Coreana"],
        startHour: 19,
        hours: 5,
        mostCatches: 3,
        notes: ["Mestral fuerte. Plomo de 150 y a aguantar."],
      },
    ],
    blankNotes: ["Seis horas y ni un toque. Las estrellas, preciosas."],
  },
  {
    username: "jordi_segre",
    name: "Jordi Casals",
    locale: "es",
    area: "Lleida",
    bio: "Carpas y siluros sin muerte. Sacadera grande y moqueta siempre mojada.",
    look: {
      avatar: "cyprinus-carpio",
      frame: "scales",
      banner: "reservoir",
      title: "bigfish",
      hat: "straw",
      skin: "albino",
    },
    daysBetween: 9,
    spots: [
      { name: "El Segre en Lleida", lat: 41.6247, lng: 0.6392, isPublic: true },
      {
        name: "Embalse de Riba-roja",
        lat: 41.2561,
        lng: 0.4144,
        isPublic: true,
      },
      {
        name: "La curva de los chopos",
        lat: 41.5532,
        lng: 0.5871,
        isPublic: false,
      },
    ],
    gear: [
      { type: "rod", name: "Carpa 360 3 lb", brand: "Ponent" },
      { type: "rod", name: "Siluro 300 H", brand: "Ponent" },
      { type: "reel", name: "Mestral 12000", brand: "Ponent" },
      { type: "line", name: "Trenzado 0,50 mm" },
    ],
    plans: [
      {
        modality: "carpfishing",
        spot: "La curva de los chopos",
        gear: ["Carpa 360 3 lb", "Mestral 12000"],
        species: [
          "cyprinus-carpio",
          "cyprinus-carpio",
          "luciobarbus-graellsii",
          "tinca-tinca",
        ],
        baits: ["Boilie de fresa de 20 mm", "Maíz dulce", "Chufa"],
        startHour: 7,
        hours: 9,
        mostCatches: 3,
        notes: [
          "Cebado de tres días. La alarma no ha callado hasta el mediodía.",
          "Todas devueltas en menos de un minuto.",
        ],
      },
      {
        modality: "bottom",
        spot: "Embalse de Riba-roja",
        gear: ["Siluro 300 H", "Mestral 12000", "Trenzado 0,50 mm"],
        species: ["silurus-glanis", "silurus-glanis", "sander-lucioperca"],
        baits: ["Pellet de 30 mm", "Lombriz de río"],
        startHour: 17,
        hours: 7,
        mostCatches: 2,
        notes: [
          "Veinte minutos de pelea y los brazos que no me los siento.",
          "Agua subiendo. Cerca de la orilla, donde nadie mira.",
        ],
      },
    ],
    blankNotes: ["Un bocadillo muy bueno y ninguna carpa."],
  },
  {
    username: "emma_c",
    name: "Emma Clarke",
    locale: "en",
    area: "Girona",
    bio: "Fly rod in the Pyrenees, jigging when the sea allows it.",
    look: {
      avatar: "salmo-trutta",
      banner: "stream",
      title: "steadytide",
      hat: "captain",
      skin: "posidonia",
    },
    daysBetween: 8,
    spots: [
      {
        name: "River Ter, upper stretch",
        lat: 42.3101,
        lng: 2.3649,
        isPublic: false,
      },
      { name: "Off Palamós", lat: 41.8287, lng: 3.1702, isPublic: true },
    ],
    gear: [
      { type: "rod", name: "Pyrene 9ft #4", brand: "Canigó" },
      { type: "reel", name: "Canigó 4/5", brand: "Canigó" },
      { type: "leader", name: "Tapered leader 5X" },
      { type: "rod", name: "Slow jig 190", brand: "Garbí" },
    ],
    plans: [
      {
        modality: "fly",
        spot: "River Ter, upper stretch",
        gear: ["Pyrene 9ft #4", "Canigó 4/5", "Tapered leader 5X"],
        species: [
          "salmo-trutta",
          "salmo-trutta",
          "oncorhynchus-mykiss",
          "squalius-laietanus",
          "parachondrostoma-miegii",
        ],
        baits: ["Pheasant tail nymph #14", "Elk hair caddis #16"],
        startHour: 9,
        hours: 4,
        mostCatches: 4,
        notes: [
          "Low, clear water. Long leader and lots of crawling.",
          "Hatch at noon for exactly twenty minutes.",
          "All released, as always up here.",
        ],
      },
      {
        modality: "jigging",
        spot: "Off Palamós",
        gear: ["Slow jig 190"],
        species: [
          "dentex-dentex",
          "pagrus-pagrus",
          "seriola-dumerili",
          "pagellus-erythrinus",
          "scomber-scombrus",
        ],
        baits: ["Slow jig 80 g", "Slow jig 120 g"],
        startHour: 7,
        hours: 5,
        mostCatches: 3,
        notes: ["Good company, strong drift and a very sore back."],
      },
    ],
    blankNotes: ["Not a single rise. Good walk."],
  },
  {
    username: "iker_kayak",
    name: "Iker Otxoa",
    locale: "es",
    area: "Roses",
    bio: "Kayak, jigging y mucha crema solar.",
    look: {
      avatar: "sailboat",
      frame: "porthole",
      banner: "shoal",
      title: "firstlight",
      hat: "snorkel",
      skin: "bluecrab",
    },
    daysBetween: 7,
    spots: [
      { name: "Bahía de Roses", lat: 42.2288, lng: 3.1893, isPublic: true },
      { name: "La boya amarilla", lat: 42.2102, lng: 3.1614, isPublic: false },
    ],
    gear: [
      { type: "rod", name: "Kayak 180 MH", brand: "Garbí" },
      { type: "reel", name: "Xaloc 5000", brand: "Tramuntana" },
      { type: "lure", name: "Jig 60 g azul" },
    ],
    plans: [
      {
        modality: "jigging",
        spot: "La boya amarilla",
        gear: ["Kayak 180 MH", "Xaloc 5000", "Jig 60 g azul"],
        species: [
          "seriola-dumerili",
          "scomber-scombrus",
          "trachurus-trachurus",
          "dentex-dentex",
          "pagellus-erythrinus",
          "balistes-capriscus",
        ],
        baits: ["Jig 60 g azul", "Vinilo de 12 cm"],
        startHour: 6,
        hours: 4,
        mostCatches: 4,
        notes: [
          "Mar plato hasta las diez. Después, a remar.",
          "La sonda marcaba bolas de cebo a quince metros.",
        ],
      },
      {
        modality: "trolling",
        spot: "Bahía de Roses",
        gear: ["Kayak 180 MH", "Xaloc 5000"],
        species: [
          "sarda-sarda",
          "euthynnus-alletteratus",
          "coryphaena-hippurus",
          "pomatomus-saltatrix",
        ],
        baits: ["Minnow de 9 cm", "Pluma blanca"],
        startHour: 6,
        hours: 3.5,
        mostCatches: 2,
        notes: ["Doblete a la salida del puerto. Qué manera de correr."],
      },
    ],
    blankNotes: ["Tramontana. Vuelta a tierra sin mojar el señuelo."],
  },
];

// Sizes these species usually have when caught with a rod, and how heavy they
// are for their length: grams = factor × cm³ / 100. No legal sizes here.
export const sizes: Partial<
  Record<SpeciesId, [min: number, max: number, factor: number | null]>
> = {
  "dicentrarchus-labrax": [30, 66, 1],
  "sparus-aurata": [22, 48, 1.5],
  "diplodus-sargus": [17, 36, 1.7],
  "diplodus-vulgaris": [14, 26, 1.6],
  "diplodus-annularis": [11, 19, 1.7],
  "diplodus-puntazzo": [18, 38, 1.6],
  "oblada-melanurus": [16, 28, 1.3],
  "lithognathus-mormyrus": [18, 34, 1.2],
  "sarpa-salpa": [20, 36, 1.3],
  "boops-boops": [16, 28, 1],
  "spondyliosoma-cantharus": [18, 34, 1.5],
  "dentex-dentex": [34, 70, 1.4],
  "pagellus-erythrinus": [16, 32, 1.3],
  "pagrus-pagrus": [24, 48, 1.6],
  "mullus-surmuletus": [15, 30, 1.2],
  "mugil-cephalus": [30, 55, 1.1],
  "serranus-cabrilla": [12, 24, 1.2],
  "serranus-scriba": [12, 23, 1.3],
  "epinephelus-marginatus": [34, 72, 1.4],
  "scorpaena-scrofa": [18, 36, 1.8],
  "scorpaena-porcus": [12, 24, 2],
  "coris-julis": [12, 20, 0.9],
  "trachinus-draco": [18, 32, 0.8],
  "conger-conger": [70, 140, 0.16],
  "muraena-helena": [60, 108, 0.22],
  "solea-solea": [22, 38, 0.9],
  "sphyraena-sphyraena": [40, 76, 0.45],
  "belone-belone": [38, 62, 0.2],
  "pomatomus-saltatrix": [34, 68, 1],
  "trachurus-trachurus": [18, 35, 0.9],
  "scomber-scombrus": [22, 36, 0.9],
  "scomber-colias": [22, 36, 0.9],
  "sarda-sarda": [38, 62, 1.1],
  "euthynnus-alletteratus": [42, 70, 1.4],
  "seriola-dumerili": [36, 92, 1.3],
  "lichia-amia": [50, 95, 1],
  "coryphaena-hippurus": [42, 78, 0.8],
  "balistes-capriscus": [24, 40, 1.8],
  "argyrosomus-regius": [45, 95, 0.9],
  "sepia-officinalis": [14, 26, null],
  "loligo-vulgaris": [18, 32, null],
  "silurus-glanis": [95, 205, 0.7],
  "cyprinus-carpio": [46, 88, 1.7],
  "luciobarbus-graellsii": [35, 66, 1],
  "luciobarbus-comizo": [38, 74, 0.95],
  "micropterus-salmoides": [24, 50, 1.5],
  "esox-lucius": [48, 98, 0.7],
  "sander-lucioperca": [38, 80, 0.9],
  "perca-fluviatilis": [15, 32, 1.3],
  "salmo-trutta": [18, 42, 1.05],
  "oncorhynchus-mykiss": [22, 45, 1.15],
  "tinca-tinca": [22, 42, 1.5],
  "alburnus-alburnus": [9, 15, 0.8],
  "carassius-auratus": [13, 27, 1.9],
  "scardinius-erythrophthalmus": [13, 27, 1.3],
  "rutilus-rutilus": [13, 27, 1.2],
  "squalius-laietanus": [14, 30, 1.1],
  "ameiurus-melas": [15, 27, 1.3],
  "lepomis-gibbosus": [8, 15, 2],
  "anguilla-anguilla": [38, 70, 0.17],
  "parachondrostoma-miegii": [12, 24, 1],
};

// What the others write under a post, in their own language.
export const praise: Record<Locale, string[]> = {
  es: [
    "¡Vaya pieza! Enhorabuena.",
    "¿Con qué línea ibas?",
    "Ese sitio nunca falla.",
    "Qué envidia. Yo ayer, bolo.",
    "Preciosa. ¿Aguantó mucho?",
    "Un día tenemos que coincidir.",
    "Me apunto el cebo.",
  ],
  en: [
    "Beautiful fish, well done!",
    "What lure was it?",
    "Great session. Jealous over here.",
    "That is a proper one.",
    "I need to try that spot.",
  ],
};

export const comfort: Record<Locale, string[]> = {
  es: ["La próxima cae seguro.", "Esos días también cuentan."],
  en: ["Next time!", "Still better than the office."],
};
