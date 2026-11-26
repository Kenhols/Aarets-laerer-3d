const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// === SPILDATA & KONSTANTER ===
const playerColors = [
    'var(--p1-color)', 'var(--p2-color)', 'var(--p3-color)',
    'var(--p4-color)', 'var(--p5-color)', 'var(--p6-color)'
];

const gangTiles = [2, 4, 7, 9, 12, 14, 16, 20, 23];

const boardTrack = [
    { type: "tech", col: 1, row: 1, isCorner: true },
    { type: "gang", col: 2, row: 1, label: "GANG" },
    { type: "chance", col: 3, row: 1, label: "❓ CHANCE" },
    { type: "gang", col: 4, row: 1, label: "GANG" },
    { type: "busstop", col: 5, row: 1, label: "🚌 BUSSTOP" },
    { type: "repos", col: 6, row: 1, label: "📚 REPOS" },
    { type: "gang", col: 7, row: 1, label: "GANG" },
    { type: "toilet", col: 8, row: 1, label: "🚽 TOILET" },
    { type: "gang", col: 9, row: 1, label: "GANG" },
    { type: "nat", col: 10, row: 1, isCorner: true },
    { type: "chance", col: 10, row: 2, label: "❓ CHANCE" },
    { type: "gang", col: 10, row: 3, label: "GANG" },
    { type: "it", col: 10, row: 4, isCorner: true },
    { type: "gang", col: 9, row: 4, label: "GANG" },
    { type: "p-plads", col: 8, row: 4, label: "🚲 P-PLADS" },
    { type: "gang", col: 7, row: 4, label: "GANG" },
    { type: "repos", col: 6, row: 4, label: "📚 REPOS" },
    { type: "kantine-felt", col: 5, row: 4, label: "🍔 KANTINE" },
    { type: "chance", col: 4, row: 4, label: "❓ CHANCE" },
    { type: "gang", col: 3, row: 4, label: "GANG" },
    { type: "vandpost", col: 2, row: 4, label: "🚰 VANDPOST" },
    { type: "mat", col: 1, row: 4, isCorner: true },
    { type: "gang", col: 1, row: 3, label: "GANG" },
    { type: "chance", col: 1, row: 2, label: "❓ CHANCE" }
];

const dadJokesHTX = [
    "Hvorfor er fysiklærere altid så rolige? Fordi de har masser af potentiel energi!",
    "Hvad kalder man en computer, der synger? En Dell!",
    "Hvorfor kan man ikke stole på atomer? Fordi de udgør alting!",
    "Hvad sagde den ene celle til den anden, da den trådte den over tæerne? Mitose!",
    "Hvorfor blev bogen indlagt? Fordi den havde blindtarm-betændelse i sit appendiks!"
];

const dadJokesLaerer = [
    "Hvad kalder man en lærer uden elever? ...Lykkelig!",
    "Er der mere kaffe på kanden, eller har matematiklærerne taget det hele igen?",
    "Husk, der findes ikke dumme spørgsmål – kun dumme afleveringer!",
    "Jeg rettede opgaver hele weekenden... Altså i tankerne.",
    "Hvorfor tog læreren solbriller på? Fordi klassen var fuld af lyse hoveder!"
];

const chanceCardsHTX = [
    { text: "Du har opdaget et ormehul ved cykelskuret og rejser gennem tid og rum. Ryk 4 felter frem!", action: "move", val: 4, mood: "positive" },
    { text: "Du brød termodynamikkens 2. lov, og dit værelse blev kun mere rodet. Ryk 2 felter tilbage.", action: "move", val: -2, mood: "negative" },
    { text: "Du har glemt at sætte enheder på dit facit! Din fysiklærer græder. Ryk 1 felt tilbage.", action: "move", val: -1, mood: "negative" },
    { text: "Du falder, og din potentielle energi omsættes... Hov vent, I har ikke haft om mekanisk energi endnu! Du falder bare. Ryk 2 felter tilbage.", action: "move", val: -2, mood: "negative" },
    { text: "Du danner et perfekt termisk isoleret system med din dyne og kan ikke komme ud af sengen. Stå over en tur.", action: "skip", val: 0, mood: "negative" },
    { text: "Kaffe-overload i kantinen! Du har masser af energi og spurter afsted. Ryk 3 felter frem!", action: "move", val: 3, mood: "positive" },
    { text: "Du finder en superleder og mister al elektrisk modstand. Glid direkte frem til næste REPOS-felt.", action: "teleport", val: 6, mood: "positive" },
    { text: "Du bytter taske med en medstuderende for at demonstrere Newtons 3. lov (Aktion lig reaktion). Byt dine point med en valgfri spiller.", action: "swap_points", val: 0, mood: "neutral" },
    { text: "Du hældte vand på din computer og observerede et uønsket fase-skift i elektronikken. Du mister ALLE dine noter!", action: "lose_all", val: 0, mood: "negative" },
    { text: "Du har ladet dig inspirere af Ohms lov og yder absolut nul modstand mod lektierne. Ryk 3 felter frem!", action: "move", val: 3, mood: "positive" },
    { text: "Du finder en tabt formelsamling på gangen og forstår pludselig alt! Ryk 2 felter frem.", action: "move", val: 2, mood: "positive" }
];

const chanceCardsLaerer = [
    { text: "Kopimaskinen er nede (igen!), og du skal undervise om 2 minutter! Panik. Ryk 2 felter tilbage.", action: "move", val: -2, mood: "negative" },
    { text: "Du opdager en perfekt gamificeret Kahoot lavet af en kollega. Kæmpe tidsbesparelse! Ryk 4 felter frem.", action: "move", val: 4, mood: "positive" },
    { text: "Du har glemt dit kodeord til Lectio og skal forbi IT-support. Stå over en tur.", action: "skip", val: 0, mood: "negative" },
    { text: "Eleverne har faktisk læst lektier og stiller kloge spørgsmål! Du svæver på en sky. Ryk 3 felter frem.", action: "move", val: 3, mood: "positive" },
    { text: "Der er friskbagt kage og kaffe på lærerværelset! Ryk direkte frem til næste REPOS-felt.", action: "teleport", val: 6, mood: "positive" },
    { text: "Ledelsen har indkaldt til et 'kort' uvarslet pædagogisk møde... Stå over en tur.", action: "skip", val: 0, mood: "negative" },
    { text: "Du bytter rettebyrde med en kollega. Byt dine point med en valgfri spiller.", action: "swap_points", val: 0, mood: "neutral" },
    { text: "Skolens netværk er nede, og du har ikke gemt lokalt! Du mister alle dine noter.", action: "lose_all", val: 0, mood: "negative" },
    { text: "Du får rettet 30 opgaver på rekordtid med din bedste røde kuglepen. Ryk 3 felter frem!", action: "move", val: 3, mood: "positive" },
    { text: "En forælder ringer midt i din forberedelsestid for at diskutere en karakter. Ryk 1 felt tilbage.", action: "move", val: -1, mood: "negative" },
    { text: "Du fanger en elev i at bruge ChatGPT ukritisk til en aflevering og giver en solid pædagogisk opsang. Ryk 2 felter frem.", action: "move", val: 2, mood: "positive" }
];

const toiletEvents = [
    { title: "🚽 Stoppet!", text: "Åh nej, toilettet er stoppet, og vandet stiger! Du flygter i panik. Ryk 2 felter tilbage.", action: "move", val: -2, sfx: "sad" },
    { title: "🚽 Toilet-åbenbaring", text: "Der er ro på kummen, og pludselig forstår du en svær ligning! Fuld af selvtillid rykker du 2 felter frem.", action: "move", val: 2, sfx: "happy" },
    { title: "🚽 Intet toiletpapir!", text: "Klassisk problem... Du er strandet og må pænt vente på, at en kollega kommer med papir. Stå over næste tur.", action: "skip", val: 0, sfx: "sad" },
    { title: "🚽 Gemmeleg", text: "Du gemmer dig for eleverne for at undgå spørgsmål, men læreren finder dig! Ryk 1 felt tilbage.", action: "move", val: -1, sfx: "sad" }
];

const ppladsEvents = [
    { title: "🚲 Tunet El-cykel!", text: "El-cyklen er blevet tunet og flyver afsted! Ryk 4 felter frem.", action: "move", val: 4, sfx: "fanfare" },
    { title: "🚲 Punkteret!", text: "Åh nej, din cykel er punkteret. Du trækker den og må rykke 2 felter tilbage.", action: "move", val: -2, sfx: "sad" },
    { title: "🚲 Fladt Batteri", text: "Du har glemt at oplade din el-bil! Stå over næste tur mens du venter på at den lader.", action: "skip", val: 0, sfx: "sad" },
    { title: "🚲 Medvind på cykelstien", text: "Der er dejlig medvind i dag, og du træder godt i pedalerne! Ryk 2 felter frem.", action: "move", val: 2, sfx: "happy" }
];

const busstopEvents = [
    { title: "🚌 Express Bussen", text: "Du fangede express-bussen og skyder genvej. Ryk 4 felter frem!", action: "move", val: 4, sfx: "fanfare" },
    { title: "🚌 Forsinket...", text: "Bussen er forsinket... Stå over næste tur mens du venter i regnen.", action: "skip", val: 0, sfx: "sad" },
    { title: "🚌 Forkert Bus!", text: "Du kom med den forkerte bus og kører den gale vej! Ryk 3 felter tilbage.", action: "move", val: -3, sfx: "sad" },
    { title: "🚌 Bus-ven", text: "Du møder en kollega i bussen, som giver dig et hurtigt tip til opgaveretning. Ryk 2 felter frem.", action: "move", val: 2, sfx: "happy" }
];

const gameModes = {
    laerer: {
        names: { tech: "Almen Viden", nat: "Naturvidenskab", it: "Samfundsfag", mat: "Dansk & Engelsk" },
        labels: { tech: "🧠 ALMEN", nat: "🔬 NATUR", it: "🌍 SAMF", mat: "📚 SPROG" },
        icons: { tech: "🧠", nat: "🔬", it: "🌍", mat: "📚" },
        questions: {
            tech: [
                { q: "Hvilket år faldt Berlinmuren?", options: ["1985", "1989", "1991", "1993"], answer: 1 },
                { q: "Hvem var Danmarks undervisningsminister i 2024?", options: ["Pernille Rosenkrantz-Theil", "Mattias Tesfaye", "Jakob Engel-Schmidt", "Merete Riisager"], answer: 1 },
                { q: "Hvad er hovedstaden i Canada?", options: ["Toronto", "Vancouver", "Montreal", "Ottawa"], answer: 3 },
                { q: "Hvilket britisk rockband står bag hittet 'Bohemian Rhapsody'?", options: ["The Beatles", "Rolling Stones", "Queen", "Pink Floyd"], answer: 2 },
                { q: "Hvor mange brikker er der på brættet i starten af et skakspil?", options: ["24", "30", "32", "36"], answer: 2 },
                { q: "Hvilket hav er verdens største?", options: ["Atlanterhavet", "Stillehavet", "Det Indiske Ocean", "Ishavet"], answer: 1 },
                { q: "Hvad hedder den romerske krigsgud?", options: ["Jupiter", "Apollon", "Ares", "Mars"], answer: 3 },
                { q: "Hvilket land vandt EM i fodbold for herrer i 1992?", options: ["Tyskland", "Danmark", "Sverige", "Frankrig"], answer: 1 },
                { q: "Hvad er verdens højeste bjerg?", options: ["K2", "Mount Everest", "Kilimanjaro", "Mont Blanc"], answer: 1 },
                { q: "Hvem malede 'Mona Lisa'?", options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"], answer: 2 }
            ],
            nat: [
                { q: "Hvad er det kemiske symbol for Jern?", options: ["Je", "Fe", "Ir", "Au"], answer: 1 },
                { q: "Hvilken planet er tættest på Solen?", options: ["Venus", "Mars", "Merkur", "Jorden"], answer: 2 },
                { q: "Hvad kaldes den proces, hvor planter omdanner sollys, vand og CO2 til ilt og sukker?", options: ["Respiration", "Osmose", "Fotosyntese", "Katalyse"], answer: 2 },
                { q: "Hvad er den mest udbredte gasart i Jordens atmosfære?", options: ["Nitrogen", "Oxygen", "Kuldioxid", "Argon"], answer: 0 },
                { q: "Hvor mange kromosomer har en typisk menneskecelle?", options: ["23", "44", "46", "48"], answer: 2 },
                { q: "Hvad er vands kogepunkt ved 1 atmosfæres tryk?", options: ["50 grader", "90 grader", "100 grader", "120 grader"], answer: 2 },
                { q: "Hvilket organ producerer insulin i menneskekroppen?", options: ["Leveren", "Nyrerne", "Bugspytkirtlen", "Milten"], answer: 2 },
                { q: "Hvad er lysets hastighed i et vakuum (cirka)?", options: ["150.000 km/s", "300.000 km/s", "1.000.000 km/s", "30.000 km/s"], answer: 1 },
                { q: "Hvilket af følgende er et pattedyr?", options: ["Haj", "Blåhval", "Pingvin", "Krokodille"], answer: 1 },
                { q: "Hvilken syre findes naturligt i maven for at hjælpe med fordøjelsen?", options: ["Svovlsyre", "Citronsyre", "Saltsyre", "Eddikesyre"], answer: 2 }
            ],
            it: [
                { q: "Hvor mange medlemmer er der i det danske Folketing?", options: ["175", "179", "181", "185"], answer: 1 },
                { q: "Hvad står forkortelsen BNP for?", options: ["Bruttonationalprodukt", "Bankernes Nationale Pulje", "Brutto Netto Profit", "Borgerligt Nationalt Parti"], answer: 0 },
                { q: "Hvilken institution udgør den øverste dømmende magt i Danmark?", options: ["Folketinget", "Højesteret", "Statsministeriet", "Landsretten"], answer: 1 },
                { q: "Hvad kaldes Montesquieus princip, der deler magten i lovgivende, udøvende og dømmende?", options: ["Magtens tredeling", "Parlamentarisme", "Demokratisk centralisme", "Ministeransvar"], answer: 0 },
                { q: "Hvilket af følgende lande er IKKE medlem af EU?", options: ["Sverige", "Finland", "Norge", "Danmark"], answer: 2 },
                { q: "Hvor ofte afholdes der senest folketingsvalg i Danmark?", options: ["Hvert 2. år", "Hvert 3. år", "Hvert 4. år", "Hvert 5. år"], answer: 2 },
                { q: "Hvad kaldes det økonomiske system, hvor staten ejer produktionsmidlerne?", options: ["Markedsøkonomi", "Planøkonomi", "Blandingsøkonomi", "Kapitalisme"], answer: 1 },
                { q: "Hvem var USA's første præsident?", options: ["Abraham Lincoln", "Thomas Jefferson", "John Adams", "George Washington"], answer: 3 },
                { q: "Hvad står NATO for?", options: ["North Atlantic Treaty Organization", "National Alliance for Territorial Order", "North American Trade Organization", "Nordic Allied Treaty Organization"], answer: 0 },
                { q: "Hvilken dansk konge indførte enevælden i 1660?", options: ["Christian 4.", "Frederik 3.", "Christian 5.", "Frederik 7."], answer: 1 }
            ],
            mat: [
                { q: "Hvad er den latinske/grammatiske betegnelse for 'udsagnsord'?", options: ["Substantiv", "Adjektiv", "Verbum", "Adverbium"], answer: 2 },
                { q: "Hvem har skrevet det berømte skuespil 'Hamlet'?", options: ["H.C. Andersen", "William Shakespeare", "Henrik Ibsen", "Charles Dickens"], answer: 1 },
                { q: "I hvilken dystopisk roman af George Orwell overvåger 'Big Brother' alt?", options: ["Fagre Nye Verden", "Animal Farm", "1984", "Fahrenheit 451"], answer: 2 },
                { q: "Hvad betyder det engelske ord 'Procrastination'?", options: ["At være forud for sin tid", "At udskyde ting", "At argumentere", "At læse korrektur"], answer: 1 },
                { q: "Hvilken sproglig figur er udtrykket 'bittersød' et eksempel på?", options: ["Metafor", "Besjæling", "Oxymoron", "Allitteration"], answer: 2 },
                { q: "Hvad er det modsatte af et 'synonym'?", options: ["Homonym", "Antonym", "Akronym", "Pseudonym"], answer: 1 },
                { q: "Hvad kalder man et ord, der læses ens forfra og bagfra (f.eks. 'regninger')?", options: ["Anagram", "Palindrom", "Paradoks", "Pleonasme"], answer: 1 },
                { q: "Hvad er den danske oversættelse af det engelske ord 'Serendipity'?", options: ["En ulykke", "Et lykketræf", "En hemmelighed", "En forventning"], answer: 1 },
                { q: "I hvilken by foregår Shakespeares 'Romeo og Julie'?", options: ["Venedig", "Rom", "Firenze", "Verona"], answer: 3 },
                { q: "Hvilket bogstav i det engelske alfabet bruges hyppigst i almindelig tekst?", options: ["A", "E", "S", "T"], answer: 1 }
            ]
        }
    },
    htx: {
        names: { tech: "Teknologi", nat: "Naturvidenskab", it: "Kom/IT", mat: "Matematik" },
        labels: { tech: "⚙️ TECH", nat: "🔬 NAT", it: "💻 IT", mat: "📐 MAT" },
        icons: { tech: "⚙️", nat: "🔬", it: "💻", mat: "📐" },
        questions: {
            tech: [
                { q: "Hvilket letvægtsmateriale bruges ofte til emballage og sodavandsflasker?", options: ["Glas", "Metal", "Plastik", "Pap"], answer: 2 },
                { q: "Hvilken trådløs teknologi er opkaldt efter en vikingekonge?", options: ["Wi-Fi", "Bluetooth", "NFC", "Infrarød"], answer: 1 },
                { q: "Hvad kalder man den allerførste fysiske test-model af et produkt?", options: ["En skitse", "En prototype", "En skabelon", "En kopi"], answer: 1 },
                { q: "Hvilken geometrisk form er mest stabil at bygge broer med?", options: ["Firkanten", "Cirklen", "Trekanten", "Sekskanten"], answer: 2 },
                { q: "Hvad kalder man en tegning, hvor linjerne forsvinder ind mod et punkt?", options: ["Stregtegning", "Perspektivtegning", "Plantegning", "Portræt"], answer: 1 }
            ],
            nat: [
                { q: "Hvilken organisme bruger man i køkkenet til at få brød til at hæve?", options: ["Bakterier", "Skimmel", "Gær", "Alger"], answer: 2 },
                { q: "Hvilken gasart puster vi ud, som træer suger til sig for at vokse?", options: ["Ilt (O2)", "Kuldioxid (CO2)", "Kvælstof", "Helium"], answer: 1 },
                { q: "Hvilket organ fungerer som en stor muskelpumpe for vores blod?", options: ["Lungerne", "Maven", "Hjertet", "Leveren"], answer: 2 },
                { q: "Når du bremser på en cykel, hvilken energi bliver din fart så omdannet til?", options: ["Kinetisk energi", "Elektrisk energi", "Varmeenergi", "Kemisk energi"], answer: 2 },
                { q: "Hvad kalder man det, når vand går fra flydende form til gas (vanddamp)?", options: ["Kondensering", "Fordampning", "Smeltning", "Sublimering"], answer: 1 }
            ],
            it: [
                { q: "Hvad kaldes det, når man laver beskeder om til hemmelig kode?", options: ["Kryptering", "Komprimering", "Formatering", "Sletning"], answer: 0 },
                { q: "Hvilket af disse filformater bruges oftest til almindelige billeder?", options: [".mp3", ".docx", ".jpg", ".exe"], answer: 2 },
                { q: "Hvad kalder man samlet set de fysiske dele af en computer?", options: ["Software", "Freeware", "Malware", "Hardware"], answer: 3 },
                { q: "Hvad er en 'algoritme' inden for programmering?", options: ["En farlig virus", "En trin-for-trin opskrift", "En skærmtype", "Et bundkort"], answer: 1 },
                { q: "Hvad står de tre W'er i en internetadresse for?", options: ["World Wide Web", "World Wild West", "Web World Wide", "Word Web World"], answer: 0 }
            ],
            mat: [
                { q: "Hvor stor er chancen for at slå en 6'er med en almindelig terning?", options: ["50%", "25%", "ca. 16,7%", "10%"], answer: 2 },
                { q: "Hvad består 'binær kode' udelukkende af?", options: ["A og B", "Plus og minus", "0 og 1", "Prikker"], answer: 2 },
                { q: "Hvor mange grader er de indvendige vinkler tilsammen i en trekant?", options: ["90 grader", "180 grader", "270 grader", "360 grader"], answer: 1 },
                { q: "Hvordan udregner man rumfanget af en kasse?", options: ["Længde + bredde + højde", "Længde x bredde x højde", "Længde / højde", "Alle sider gange Pi"], answer: 1 },
                { q: "Du køber materialer for 1000 kr. og får 20% rabat. Hvor mange penge sparer du?", options: ["20 kr.", "100 kr.", "200 kr.", "800 kr."], answer: 2 }
            ]
        }
    },
    fysik: {
        names: { tech: "Energi (Varmelære)", nat: "Ellære", it: "Tryk & Opdrift", mat: "Kræfter & Enh." },
        labels: { tech: "⚡ ENERGI", nat: "💡 ELLÆRE", it: "🌊 TRYK", mat: "🚀 KRAFT" },
        icons: { tech: "⚡", nat: "💡", it: "🌊", mat: "🚀" },
        questions: {
            tech: [
                { q: "Hvad er SI-enheden for energi (og arbejde)?", options: ["Newton (N)", "Joule (J)", "Watt (W)", "Pascal (Pa)"], answer: 1 },
                { q: "Hvad beskriver begrebet 'Nyttevirkning' (eta)?", options: ["Forholdet mellem udnyttet og tilført energi", "Forholdet mellem totalt forbrug og tab", "Mængden af kinetisk energi og friktion", "Forholdet mellem effekt og spænding"], answer: 0 },
                { q: "Kan nyttevirkningen i praksis være over 100% (eller over 1)?", options: ["Ja, altid", "Nej, aldrig", "Kun i vakuum", "Kun om vinteren"], answer: 1 }
            ],
            nat: [
                { q: "Hvad udtrykker Ohms lov?", options: ["U = R * I", "P = U * I", "F = m * a", "E = m * c^2"], answer: 0 },
                { q: "Hvad måles elektrisk spænding (U) i?", options: ["Ampere", "Joule", "Volt", "Ohm"], answer: 2 },
                { q: "Hvad måles elektrisk strømstyrke (I) i?", options: ["Volt", "Ampere", "Watt", "Pascal"], answer: 1 }
            ],
            it: [
                { q: "Hvad er formlen for tryk (p)?", options: ["p = m / V", "p = F / A", "p = m * g", "p = U * I"], answer: 1 },
                { q: "Hvad er SI-enheden for tryk?", options: ["Newton", "Pascal (Pa)", "Joule", "Bar"], answer: 1 },
                { q: "Hvad svarer 1 Pascal (Pa) til?", options: ["1 N/m^2", "1 N/cm^2", "1 kg/m^3", "1 J/s"], answer: 0 }
            ],
            mat: [
                { q: "Hvad er SI-enheden for kraft?", options: ["Joule (J)", "Pascal (Pa)", "Newton (N)", "Watt (W)"], answer: 2 },
                { q: "Hvad beskriver Newtons 1. lov (Inertiloven)?", options: ["Kraft er lig masse gange acceleration", "Aktion er altid lig med en modsat reaktion", "Et legeme forbliver i ro eller jævn bevægelse", "Tyngdekraften tiltrækker alle fysiske legemer"], answer: 2 },
                { q: "Hvad er formlen for Newtons 2. lov?", options: ["F_res = m * a", "E = m * c^2", "F = k * x", "U = R * I"], answer: 0 }
            ]
        }
    }
};

// === RUM & TILSTAND ===
const rooms = new Map();

function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return rooms.has(code) ? generateRoomCode() : code;
}

function getNextQuestion(room, subject) {
    const mode = gameModes[room.modeKey];
    const qIndex = room.questionDecks[subject].shift();
    room.questionDecks[subject].push(qIndex);
    return mode.questions[subject][qIndex];
}

function getPublicRoomState(room) {
    return {
        code: room.code,
        hostId: room.hostId,
        modeKey: room.modeKey,
        modeMeta: {
            names: gameModes[room.modeKey].names,
            labels: gameModes[room.modeKey].labels,
            icons: gameModes[room.modeKey].icons
        },
        started: room.started,
        players: room.players,
        currentPlayerIndex: room.currentPlayerIndex,
        teacher: room.teacher,
        phase: room.phase
    };
}

function broadcastState(room, extra = {}) {
    io.to(room.code).emit('state_sync', {
        room: getPublicRoomState(room),
        ...extra
    });
}

function moveTeacherServer(room) {
    let maxScore = -1;
    let leaderPos = room.teacher.pos;
    room.players.forEach(p => {
        const s = p.scores.tech + p.scores.nat + p.scores.it + p.scores.mat;
        if (s > maxScore) {
            maxScore = s;
            leaderPos = p.pos === 0 ? 18 : p.pos;
        }
    });

    let currentIndex = gangTiles.indexOf(room.teacher.pos);
    if (currentIndex === -1) currentIndex = 0;

    const distForward = (leaderPos >= room.teacher.pos)
        ? (leaderPos - room.teacher.pos)
        : (24 - room.teacher.pos + leaderPos);
    const distBackward = (room.teacher.pos >= leaderPos)
        ? (room.teacher.pos - leaderPos)
        : (24 - leaderPos + room.teacher.pos);

    const preferredDirection = distForward <= distBackward ? 1 : -1;
    const actualDirection = (Math.random() < 0.75) ? preferredDirection : (preferredDirection * -1);

    let nextIndex = currentIndex + actualDirection;
    if (nextIndex < 0) nextIndex = gangTiles.length - 1;
    if (nextIndex >= gangTiles.length) nextIndex = 0;

    room.teacher.pos = gangTiles[nextIndex];
}

function advanceTurn(room) {
    if (room.turnTimer) {
        clearTimeout(room.turnTimer);
        room.turnTimer = null;
    }
    room.pendingAction = null;
    room.phase = 'awaiting_roll';

    moveTeacherServer(room);

    let safety = 0;
    do {
        room.currentPlayerIndex = (room.currentPlayerIndex + 1) % room.players.length;
        if (room.players[room.currentPlayerIndex].skipTurn) {
            room.players[room.currentPlayerIndex].skipTurn = false;
        } else {
            break;
        }
        safety++;
    } while (safety < room.players.length + 2);

    io.to(room.code).emit('turn_changed', {
        room: getPublicRoomState(room)
    });
}

function checkWinner(room, playerIdx) {
    const p = room.players[playerIdx];
    if (p && p.scores.tech === 3 && p.scores.nat === 3 && p.scores.it === 3 && p.scores.mat === 3) {
        room.phase = 'finished';
        io.to(room.code).emit('game_won', {
            winnerIndex: playerIdx,
            room: getPublicRoomState(room)
        });
        return true;
    }
    return false;
}

function startServerQuestionTimer(room, onTimeout) {
    if (room.turnTimer) clearTimeout(room.turnTimer);
    room.turnTimer = setTimeout(() => {
        room.turnTimer = null;
        onTimeout();
    }, 61500);
}

// === BEGIVENHEDS-FLOW PÅ SERVER ===
function movePlayerStepsServer(room, playerIdx, stepsToMove, onComplete) {
    const p = room.players[playerIdx];
    const styles = ['walking', 'hopping', 'rolling'];
    const moveStyle = styles[Math.floor(Math.random() * styles.length)];
    let remaining = stepsToMove;

    room.phase = 'moving';
    io.to(room.code).emit('move_started', {
        playerIdx,
        moveStyle,
        steps: stepsToMove,
        startPos: p.pos
    });

    function step() {
        if (remaining === 0) {
            io.to(room.code).emit('move_finished', {
                playerIdx,
                finalPos: p.pos
            });
            setTimeout(() => onComplete(), 1000);
            return;
        }

        if (remaining > 0) {
            if (p.pos === 0) p.pos = 18;
            else {
                p.pos++;
                if (p.pos > 24) p.pos = 1;
            }
            remaining--;
        } else {
            if (p.pos === 0) remaining = 0;
            else {
                p.pos--;
                if (p.pos < 1) p.pos = 24;
            }
            remaining++;
        }

        io.to(room.code).emit('player_stepped', {
            playerIdx,
            pos: p.pos,
            remaining: Math.abs(remaining),
            moveStyle
        });

        setTimeout(step, 480);
    }

    setTimeout(step, 260);
}

function evaluateTileLanding(room) {
    const pIdx = room.currentPlayerIndex;
    const p = room.players[pIdx];

    // 1. Tjek kollision med anden spiller (Snyd & Chikane)
    const otherPlayerIndex = room.players.findIndex(
        (other, idx) => idx !== pIdx && other.pos === p.pos && p.pos !== 0
    );

    if (otherPlayerIndex !== -1) {
        const victim = room.players[otherPlayerIndex];
        const stealableSubjects = ['tech', 'nat', 'it', 'mat'].filter(s => victim.scores[s] > 0);
        if (stealableSubjects.length === 0) {
            room.phase = 'awaiting_ack';
            room.pendingAction = { type: 'ack_tile_content', actorIdx: pIdx };
            io.to(room.code).emit('show_modal_event', {
                actorIdx: pIdx,
                title: "Tomme hæfter!",
                text: `Du stødte ind i ${victim.avatar} ${victim.name}, men der er intet at skrive af!`,
                buttons: [{ id: 'proceed_tile', text: "Fortsæt til feltets handling" }],
                waitingText: `${p.avatar} ${p.name} kigger i ${victim.name}s tomme hæfte...`
            });
        } else {
            room.phase = 'awaiting_steal_choice';
            room.pendingAction = { type: 'steal_choice', actorIdx: pIdx, victimIdx: otherPlayerIndex };
            const mode = gameModes[room.modeKey];
            const buttons = stealableSubjects.map(sub => ({
                id: `steal_${sub}`,
                sub,
                text: `Stjæl et point i ${mode.names[sub]}!`,
                danger: true
            }));
            buttons.push({ id: 'play_honest', text: "Spil ærligt (Få feltets handling)" });

            io.to(room.code).emit('show_steal_prompt', {
                actorIdx: pIdx,
                victimIdx: otherPlayerIndex,
                buttons,
                waitingText: `🚨 ${p.avatar} ${p.name} overvejer at stjæle noter fra ${victim.avatar} ${victim.name}...`
            });
        }
        return;
    }

    // 2. Tjek kollision med KA
    if (p.pos === room.teacher.pos) {
        triggerTeacherEncounterServer(room);
        return;
    }

    // 3. Udfør selve feltets handling
    executeTileContentServer(room);
}

function triggerTeacherEncounterServer(room) {
    const pIdx = room.currentPlayerIndex;
    const p = room.players[pIdx];
    const mode = gameModes[room.modeKey];
    const jokes = room.modeKey === 'laerer' ? dadJokesLaerer : dadJokesHTX;
    const rand = Math.random();

    if (rand < 0.20) {
        const joke = jokes[Math.floor(Math.random() * jokes.length)];
        room.phase = 'awaiting_ack';
        room.pendingAction = { type: 'end_turn', actorIdx: pIdx };
        io.to(room.code).emit('show_modal_event', {
            actorIdx: pIdx,
            sfx: 'fanfare',
            title: "🧑‍🏫 KA fanger dig!",
            text: `KA smiler skævt og siger:<br><br><i>"${joke}"</i><br><br>Du griner høfligt og går videre.`,
            buttons: [{ id: 'ack', text: "Afslut tur" }],
            waitingText: `🧑‍🏫 ${p.avatar} ${p.name} hører på en far-joke fra KA...`
        });
    } else if (rand < 0.40) {
        room.phase = 'awaiting_ack';
        room.pendingAction = { type: 'extra_roll', actorIdx: pIdx };
        io.to(room.code).emit('show_modal_event', {
            actorIdx: pIdx,
            sfx: 'fanfare',
            title: "🧑‍🏫 KA fanger dig!",
            text: "KA kan se, du kæmper lidt, og hjælper dig med at forstå et svært emne! Du er fyldt med ny energi og <b>får lov til at slå igen!</b>",
            buttons: [{ id: 'ack', text: "Slå igen" }],
            waitingText: `🧑‍🏫 KA giver ${p.avatar} ${p.name} et ekstra terningeslag!`
        });
    } else {
        const subjects = ['tech', 'nat', 'it', 'mat'];
        const randSub = subjects[Math.floor(Math.random() * subjects.length)];
        const qData = getNextQuestion(room, randSub);
        room.phase = 'awaiting_ack';
        room.pendingAction = {
            type: 'start_teacher_quiz',
            actorIdx: pIdx,
            subject: randSub,
            question: qData
        };
        io.to(room.code).emit('show_modal_event', {
            actorIdx: pIdx,
            sfx: 'fanfare',
            title: "🧑‍🏫 Lyn-Quiz!",
            text: `KA vil lige teste din viden i <b>${mode.names[randSub]}</b>, før du får lov til at gå videre!<br><br>Svarer du rigtigt, får du et ekstra slag. Svarer du forkert, skal du sidde over næste tur for at lytte til KA's forklaring.`,
            buttons: [{ id: 'ack', text: "Lad os gøre det!" }],
            waitingText: `🧑‍🏫 KA gør klar til lyn-quiz med ${p.avatar} ${p.name}...`
        });
    }
}

function executeTileContentServer(room) {
    const pIdx = room.currentPlayerIndex;
    const p = room.players[pIdx];
    const mode = gameModes[room.modeKey];
    const cell = boardTrack[p.pos === 0 ? 17 : p.pos - 1];

    if (cell.type === 'gang') {
        setTimeout(() => advanceTurn(room), 350);
        return;
    }

    if (cell.type === 'kantine-felt') {
        room.phase = 'awaiting_ack';
        room.pendingAction = { type: 'enter_canteen', actorIdx: pIdx };
        io.to(room.code).emit('show_modal_event', {
            actorIdx: pIdx,
            sfx: 'wrong',
            title: "🍔 Kantinen",
            text: "Du har sat dig for at spise en burger i kantinen og glemmer tiden! Næste tur skal du slå over 3 for at komme ud.",
            buttons: [{ id: 'ack', text: "Okay" }],
            waitingText: `🍔 ${p.avatar} ${p.name} er gået i kantinen!`
        });
        return;
    }

    if (cell.type === 'p-plads' || cell.type === 'busstop' || cell.type === 'toilet') {
        const pool = cell.type === 'p-plads' ? ppladsEvents : (cell.type === 'busstop' ? busstopEvents : toiletEvents);
        const ev = pool[Math.floor(Math.random() * pool.length)];
        room.phase = 'awaiting_ack';
        room.pendingAction = { type: 'apply_event', actorIdx: pIdx, event: ev };
        io.to(room.code).emit('show_modal_event', {
            actorIdx: pIdx,
            sfx: ev.sfx,
            title: ev.title,
            text: ev.text,
            buttons: [{ id: 'ack', text: "Forstået" }],
            waitingText: `${ev.title} (${p.avatar} ${p.name})`
        });
        return;
    }

    if (cell.type === 'chance') {
        const deck = room.modeKey === 'laerer' ? chanceCardsLaerer : chanceCardsHTX;
        let cardIndex;
        if (Math.random() < 0.05) {
            cardIndex = deck.findIndex(c => c.action === 'lose_all');
        } else {
            const normal = deck.map((c, i) => ({ c, i })).filter(x => x.c.action !== 'lose_all');
            cardIndex = normal[Math.floor(Math.random() * normal.length)].i;
        }
        const card = deck[cardIndex];
        room.phase = 'awaiting_ack';
        room.pendingAction = { type: 'resolve_chance', actorIdx: pIdx, card };
        io.to(room.code).emit('show_chance_card', {
            actorIdx: pIdx,
            card,
            waitingText: `❓ ${p.avatar} ${p.name} trækker et Chance-kort...`
        });
        return;
    }

    if (cell.type === 'vandpost') {
        const badLuck = Math.random() > 0.5;
        let text = "";
        let effect = { type: 'skip' };

        if (badLuck) {
            const subs = ['tech', 'nat', 'it', 'mat'].filter(s => p.scores[s] > 0);
            if (subs.length > 0) {
                const randomSub = subs[Math.floor(Math.random() * subs.length)];
                text = `Du spilder vand på dine noter i ${mode.names[randomSub]} og mister 1 point!`;
                effect = { type: 'lose_point', sub: randomSub };
            } else {
                text = "Du falder i snak ved vandposten og glemmer tiden. Stå over næste tur!";
            }
        } else {
            text = "Du falder i snak ved vandposten og glemmer tiden. Stå over næste tur!";
        }

        room.phase = 'awaiting_ack';
        room.pendingAction = { type: 'resolve_vandpost', actorIdx: pIdx, effect };
        io.to(room.code).emit('show_vandpost_card', {
            actorIdx: pIdx,
            text,
            waitingText: `🚰 ${p.avatar} ${p.name} står ved vandposten...`
        });
        return;
    }

    if (cell.type === 'repos') {
        room.phase = 'awaiting_repos';
        room.pendingAction = { type: 'choose_repos', actorIdx: pIdx };
        io.to(room.code).emit('show_repos_overlay', {
            actorIdx: pIdx,
            subjects: ['tech', 'nat', 'it', 'mat'],
            isBonus: false,
            waitingText: `📚 ${p.avatar} ${p.name} vælger et fag i studiezonen (REPOS)...`
        });
        return;
    }

    // Fag-felt (tech, nat, it, mat)
    const subject = cell.type;
    if (p.scores[subject] >= 3) {
        const neededSubjects = ['tech', 'nat', 'it', 'mat'].filter(s => p.scores[s] < 3);
        if (neededSubjects.length > 0) {
            room.phase = 'awaiting_repos';
            room.pendingAction = { type: 'choose_repos', actorIdx: pIdx };
            io.to(room.code).emit('show_repos_overlay', {
                actorIdx: pIdx,
                subjects: neededSubjects,
                isBonus: true,
                originalSubject: subject,
                waitingText: `🎓 ${p.avatar} ${p.name} har fagligt overskud og vælger et manglende fag...`
            });
            return;
        }
    }

    sendQuestionToRoom(room, pIdx, subject, false);
}

function sendQuestionToRoom(room, pIdx, subject, isTeacherQuiz) {
    const qData = getNextQuestion(room, subject);
    room.phase = 'awaiting_answer';
    room.pendingAction = {
        type: 'answer_question',
        actorIdx: pIdx,
        subject,
        correctAnswer: qData.answer,
        isTeacherQuiz
    };

    // Send spørgsmålet UDEN facit-indekset til klienterne
    io.to(room.code).emit('show_question', {
        actorIdx: pIdx,
        subject,
        isTeacherQuiz,
        q: qData.q,
        options: qData.options,
        waitingText: `❓ ${room.players[pIdx].avatar} ${room.players[pIdx].name} svarer på et spørgsmål i ${gameModes[room.modeKey].names[subject]}...`
    });

    startServerQuestionTimer(room, () => {
        if (!room.pendingAction || room.pendingAction.type !== 'answer_question') return;
        room.phase = 'awaiting_ack';
        room.pendingAction = { type: 'end_turn', actorIdx: pIdx };
        io.to(room.code).emit('question_timeout', {
            actorIdx: pIdx,
            waitingText: `⏳ Tiden løb ud for ${room.players[pIdx].name}!`
        });
    });
}

// === SOCKET.IO HÆNDELSER ===
io.on('connection', (socket) => {
    socket.on('create_room', ({ name, avatar, modeKey }) => {
        const code = generateRoomCode();
        const selectedMode = gameModes[modeKey] ? modeKey : 'laerer';
        const room = {
            code,
            hostId: socket.id,
            modeKey: selectedMode,
            started: false,
            players: [{
                id: socket.id,
                name: (name || 'Spiller 1').trim().slice(0, 20),
                avatar: avatar || '🧑‍🔬',
                color: playerColors[0],
                pos: 1,
                skipTurn: false,
                scores: { tech: 0, nat: 0, it: 0, mat: 0 }
            }],
            currentPlayerIndex: 0,
            teacher: { pos: gangTiles[Math.floor(Math.random() * gangTiles.length)] },
            questionDecks: { tech: [], nat: [], it: [], mat: [] },
            phase: 'lobby',
            pendingAction: null,
            turnTimer: null
        };

        rooms.set(code, room);
        socket.join(code);
        socket.data.roomCode = code;

        socket.emit('room_joined', {
            playerId: socket.id,
            room: getPublicRoomState(room)
        });
    });

    socket.on('join_room', ({ code, name, avatar }) => {
        const cleanCode = (code || '').trim().toUpperCase();
        const room = rooms.get(cleanCode);

        if (!room) {
            socket.emit('error_msg', 'Rumkoden findes ikke. Tjek koden og prøv igen.');
            return;
        }
        if (room.started) {
            socket.emit('error_msg', 'Spillet i dette rum er allerede gået i gang.');
            return;
        }
        if (room.players.length >= 6) {
            socket.emit('error_msg', 'Rummet er fyldt (maks. 6 spillere).');
            return;
        }

        const usedAvatars = room.players.map(p => p.avatar);
        const fallbackAvatars = ['🧑‍🔬', '👨‍💻', '👩‍🔧', '👩‍🚀', '🦸‍♂️', '🧑‍🏫', '🧙‍♂️', '🤖'];
        let chosenAvatar = avatar;
        if (!chosenAvatar || usedAvatars.includes(chosenAvatar)) {
            chosenAvatar = fallbackAvatars.find(a => !usedAvatars.includes(a)) || '🎓';
        }

        const idx = room.players.length;
        room.players.push({
            id: socket.id,
            name: (name || `Spiller ${idx + 1}`).trim().slice(0, 20),
            avatar: chosenAvatar,
            color: playerColors[idx],
            pos: 1,
            skipTurn: false,
            scores: { tech: 0, nat: 0, it: 0, mat: 0 }
        });

        socket.join(cleanCode);
        socket.data.roomCode = cleanCode;

        socket.emit('room_joined', {
            playerId: socket.id,
            room: getPublicRoomState(room)
        });
        broadcastState(room);
    });

    socket.on('change_mode', ({ modeKey }) => {
        const room = rooms.get(socket.data.roomCode);
        if (!room || room.hostId !== socket.id || room.started) return;
        if (gameModes[modeKey]) {
            room.modeKey = modeKey;
            broadcastState(room);
        }
    });

    socket.on('start_game', () => {
        const room = rooms.get(socket.data.roomCode);
        if (!room || room.hostId !== socket.id || room.started) return;
        if (room.players.length < 2) {
            socket.emit('error_msg', 'Der skal være mindst 2 spillere for at starte spillet.');
            return;
        }

        const mode = gameModes[room.modeKey];
        for (const sub in mode.questions) {
            const indices = mode.questions[sub].map((_, i) => i);
            for (let i = indices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [indices[i], indices[j]] = [indices[j], indices[i]];
            }
            room.questionDecks[sub] = indices;
        }

        room.started = true;
        room.phase = 'awaiting_roll';
        room.currentPlayerIndex = 0;

        io.to(room.code).emit('game_started', {
            room: getPublicRoomState(room)
        });
    });

    socket.on('roll_dice', () => {
        const room = rooms.get(socket.data.roomCode);
        if (!room || !room.started || room.phase !== 'awaiting_roll') return;
        const pIdx = room.currentPlayerIndex;
        const p = room.players[pIdx];
        if (!p || p.id !== socket.id) return;

        room.phase = 'rolling';
        const finalRoll = Math.floor(Math.random() * 6) + 1;
        const inCanteen = p.pos === 0;

        io.to(room.code).emit('dice_rolled', {
            playerIdx: pIdx,
            finalRoll,
            inCanteen
        });

        setTimeout(() => {
            if (inCanteen) {
                if (finalRoll > 3) {
                    io.to(room.code).emit('canteen_result', {
                        playerIdx: pIdx,
                        escaped: true,
                        roll: finalRoll
                    });
                    setTimeout(() => {
                        movePlayerStepsServer(room, pIdx, finalRoll, () => evaluateTileLanding(room));
                    }, 2200);
                } else {
                    io.to(room.code).emit('canteen_result', {
                        playerIdx: pIdx,
                        escaped: false,
                        roll: finalRoll
                    });
                    setTimeout(() => advanceTurn(room), 2200);
                }
            } else {
                movePlayerStepsServer(room, pIdx, finalRoll, () => evaluateTileLanding(room));
            }
        }, 1250);
    });

    socket.on('modal_action', ({ actionId }) => {
        const room = rooms.get(socket.data.roomCode);
        if (!room || !room.pendingAction) return;
        const pa = room.pendingAction;
        const actor = room.players[pa.actorIdx];
        if (!actor || actor.id !== socket.id) return;

        if (pa.type === 'ack_tile_content') {
            room.pendingAction = null;
            executeTileContentServer(room);
        } else if (pa.type === 'end_turn') {
            advanceTurn(room);
        } else if (pa.type === 'extra_roll') {
            room.pendingAction = null;
            room.phase = 'awaiting_roll';
            io.to(room.code).emit('grant_extra_roll', {
                playerIdx: pa.actorIdx,
                room: getPublicRoomState(room)
            });
        } else if (pa.type === 'start_teacher_quiz') {
            sendQuestionToRoom(room, pa.actorIdx, pa.subject, true);
        } else if (pa.type === 'enter_canteen') {
            actor.pos = 0;
            broadcastState(room);
            advanceTurn(room);
        } else if (pa.type === 'apply_event') {
            const ev = pa.event;
            room.pendingAction = null;
            if (ev.action === 'move') {
                movePlayerStepsServer(room, pa.actorIdx, ev.val, () => evaluateTileLanding(room));
            } else if (ev.action === 'skip') {
                actor.skipTurn = true;
                advanceTurn(room);
            }
        } else if (pa.type === 'resolve_chance') {
            const card = pa.card;
            room.pendingAction = null;
            if (card.action === 'move') {
                movePlayerStepsServer(room, pa.actorIdx, card.val, () => evaluateTileLanding(room));
            } else if (card.action === 'teleport') {
                actor.pos = card.val;
                io.to(room.code).emit('player_teleported', {
                    playerIdx: pa.actorIdx,
                    pos: card.val,
                    room: getPublicRoomState(room)
                });
                setTimeout(() => evaluateTileLanding(room), 500);
            } else if (card.action === 'skip') {
                actor.skipTurn = true;
                advanceTurn(room);
            } else if (card.action === 'lose_all') {
                actor.scores = { tech: 0, nat: 0, it: 0, mat: 0 };
                actor.pos = 1;
                broadcastState(room);
                setTimeout(() => evaluateTileLanding(room), 500);
            } else if (card.action === 'swap_points') {
                room.phase = 'awaiting_swap';
                room.pendingAction = { type: 'swap_target', actorIdx: pa.actorIdx };
                io.to(room.code).emit('show_swap_overlay', {
                    actorIdx: pa.actorIdx,
                    waitingText: `🔄 ${actor.avatar} ${actor.name} vælger hvem de vil bytte noter med...`
                });
            } else {
                advanceTurn(room);
            }
        } else if (pa.type === 'resolve_vandpost') {
            const eff = pa.effect;
            room.pendingAction = null;
            if (eff.type === 'lose_point') {
                actor.scores[eff.sub] = Math.max(0, actor.scores[eff.sub] - 1);
                broadcastState(room);
            } else {
                actor.skipTurn = true;
            }
            advanceTurn(room);
        }
    });

    socket.on('choose_repos_subject', ({ subject }) => {
        const room = rooms.get(socket.data.roomCode);
        if (!room || !room.pendingAction || room.pendingAction.type !== 'choose_repos') return;
        const pa = room.pendingAction;
        if (room.players[pa.actorIdx].id !== socket.id) return;
        if (!['tech', 'nat', 'it', 'mat'].includes(subject)) return;

        sendQuestionToRoom(room, pa.actorIdx, subject, false);
    });

    socket.on('submit_answer', ({ optionIndex }) => {
        const room = rooms.get(socket.data.roomCode);
        if (!room || !room.pendingAction || room.pendingAction.type !== 'answer_question') return;
        const pa = room.pendingAction;
        const pIdx = pa.actorIdx;
        const p = room.players[pIdx];
        if (!p || p.id !== socket.id) return;

        if (room.turnTimer) {
            clearTimeout(room.turnTimer);
            room.turnTimer = null;
        }
        room.pendingAction = null;

        const isCorrect = optionIndex === pa.correctAnswer;

        if (pa.isTeacherQuiz) {
            if (isCorrect) {
                room.phase = 'awaiting_ack';
                room.pendingAction = { type: 'extra_roll', actorIdx: pIdx };
                io.to(room.code).emit('teacher_quiz_result', {
                    actorIdx: pIdx,
                    isCorrect: true,
                    room: getPublicRoomState(room)
                });
            } else {
                p.skipTurn = true;
                room.phase = 'awaiting_ack';
                room.pendingAction = { type: 'end_turn', actorIdx: pIdx };
                io.to(room.code).emit('teacher_quiz_result', {
                    actorIdx: pIdx,
                    isCorrect: false,
                    room: getPublicRoomState(room)
                });
            }
            return;
        }

        // Almindeligt fagspørgsmål
        if (isCorrect && p.scores[pa.subject] < 3) {
            p.scores[pa.subject]++;
        }

        io.to(room.code).emit('answer_result', {
            actorIdx: pIdx,
            subject: pa.subject,
            isCorrect,
            room: getPublicRoomState(room)
        });

        setTimeout(() => {
            if (!checkWinner(room, pIdx)) {
                advanceTurn(room);
            }
        }, 1800);
    });

    socket.on('steal_decision', ({ actionId, sub }) => {
        const room = rooms.get(socket.data.roomCode);
        if (!room || !room.pendingAction || room.pendingAction.type !== 'steal_choice') return;
        const pa = room.pendingAction;
        if (room.players[pa.actorIdx].id !== socket.id) return;

        if (actionId === 'play_honest') {
            room.pendingAction = null;
            executeTileContentServer(room);
            return;
        }

        if (!['tech', 'nat', 'it', 'mat'].includes(sub)) return;
        const attacker = room.players[pa.actorIdx];
        const victim = room.players[pa.victimIdx];
        if (victim.scores[sub] <= 0) return;

        const roll = Math.floor(Math.random() * 6) + 1;
        room.pendingAction = null;

        if (roll <= 4) {
            victim.scores[sub]--;
            if (attacker.scores[sub] < 3) {
                attacker.scores[sub]++;
            }
            io.to(room.code).emit('steal_outcome', {
                success: true,
                roll,
                attackerIdx: pa.actorIdx,
                victimIdx: pa.victimIdx,
                sub,
                room: getPublicRoomState(room)
            });

            setTimeout(() => {
                if (!checkWinner(room, pa.actorIdx)) {
                    advanceTurn(room);
                }
            }, 3000);
        } else {
            const attackerSubs = ['tech', 'nat', 'it', 'mat'].filter(s => attacker.scores[s] > 0);
            if (attackerSubs.length > 0) {
                room.phase = 'awaiting_reverse_steal';
                room.pendingAction = {
                    type: 'reverse_steal_choice',
                    actorIdx: pa.victimIdx, // Nu er det offeret der vælger straf!
                    attackerIdx: pa.actorIdx
                };
                io.to(room.code).emit('steal_busted_choice', {
                    roll,
                    attackerIdx: pa.actorIdx,
                    victimIdx: pa.victimIdx,
                    availableSubs: attackerSubs,
                    room: getPublicRoomState(room)
                });
            } else {
                io.to(room.code).emit('steal_outcome', {
                    success: false,
                    bustedEmpty: true,
                    roll,
                    attackerIdx: pa.actorIdx,
                    victimIdx: pa.victimIdx,
                    room: getPublicRoomState(room)
                });
                setTimeout(() => advanceTurn(room), 3000);
            }
        }
    });

    socket.on('reverse_steal_select', ({ sub }) => {
        const room = rooms.get(socket.data.roomCode);
        if (!room || !room.pendingAction || room.pendingAction.type !== 'reverse_steal_choice') return;
        const pa = room.pendingAction;
        const victim = room.players[pa.actorIdx];
        const attacker = room.players[pa.attackerIdx];
        if (!victim || victim.id !== socket.id) return;
        if (attacker.scores[sub] <= 0) return;

        room.pendingAction = null;
        attacker.scores[sub]--;
        if (victim.scores[sub] < 3) {
            victim.scores[sub]++;
        }

        io.to(room.code).emit('reverse_steal_done', {
            victimIdx: pa.actorIdx,
            attackerIdx: pa.attackerIdx,
            sub,
            room: getPublicRoomState(room)
        });

        setTimeout(() => {
            if (!checkWinner(room, pa.actorIdx)) {
                advanceTurn(room);
            }
        }, 3000);
    });

    socket.on('swap_target_select', ({ targetIndex }) => {
        const room = rooms.get(socket.data.roomCode);
        if (!room || !room.pendingAction || room.pendingAction.type !== 'swap_target') return;
        const pa = room.pendingAction;
        if (room.players[pa.actorIdx].id !== socket.id) return;
        if (targetIndex === pa.actorIdx || !room.players[targetIndex]) return;

        room.pendingAction = null;
        const p1 = room.players[pa.actorIdx];
        const p2 = room.players[targetIndex];
        const temp = { ...p1.scores };
        p1.scores = { ...p2.scores };
        p2.scores = temp;

        io.to(room.code).emit('swap_done', {
            actorIdx: pa.actorIdx,
            targetIdx: targetIndex,
            room: getPublicRoomState(room)
        });

        setTimeout(() => {
            if (!checkWinner(room, pa.actorIdx) && !checkWinner(room, targetIndex)) {
                advanceTurn(room);
            }
        }, 1800);
    });

    socket.on('disconnect', () => {
        const code = socket.data.roomCode;
        if (!code) return;
        const room = rooms.get(code);
        if (!room) return;

        if (!room.started) {
            room.players = room.players.filter(p => p.id !== socket.id);
            if (room.players.length === 0) {
                rooms.delete(code);
            } else {
                if (room.hostId === socket.id) {
                    room.hostId = room.players[0].id;
                }
                room.players.forEach((p, idx) => p.color = playerColors[idx]);
                broadcastState(room);
            }
        } else {
            const leftIdx = room.players.findIndex(p => p.id === socket.id);
            if (leftIdx !== -1) {
                io.to(code).emit('player_disconnected', {
                    name: room.players[leftIdx].name
                });
                if (leftIdx === room.currentPlayerIndex) {
                    advanceTurn(room);
                }
            }
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server kører på http://localhost:${PORT}`);
});