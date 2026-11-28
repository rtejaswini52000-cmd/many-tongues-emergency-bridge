export type ScenarioId = "breathing" | "accident" | "chest" | "unconscious";

export interface ScenarioLine {
  speaker: "patient" | "responder";
  /** Telugu for patient lines, English for responder lines */
  original: string;
  translation: string;
}

export interface Scenario {
  id: ScenarioId;
  title: string;
  summary: string;
  lines: ScenarioLine[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: "breathing",
    title: "Breathing difficulty",
    summary: "Elderly father struggling to breathe at home",
    lines: [
      { speaker: "patient", original: "మా నాన్నగారికి ఊపిరి ఆడటం లేదు. దయచేసి త్వరగా రండి.", translation: "My father cannot breathe properly. Please come quickly." },
      { speaker: "responder", original: "Help is on the way. How old is he, and does he have asthma or a heart condition?", translation: "సహాయం వస్తోంది. ఆయన వయస్సు ఎంత? ఆయనకు ఆస్తమా లేదా గుండె సమస్య ఉందా?" },
      { speaker: "patient", original: "ఆయనకు 68 సంవత్సరాలు. ఆస్తమా ఉంది, కానీ ఇన్హేలర్ పని చేయడం లేదు.", translation: "He is 68 years old. He has asthma, but the inhaler is not working." },
      { speaker: "responder", original: "Sit him upright and loosen tight clothing. Keep him calm. We will arrive in 6 minutes.", translation: "ఆయనను నిటారుగా కూర్చోబెట్టి, బిగుతుగా ఉన్న బట్టలను వదులు చేయండి. ఆయనను ప్రశాంతంగా ఉంచండి. మేము 6 నిమిషాల్లో వస్తాము." },
    ],
  },
  {
    id: "accident",
    title: "Road accident",
    summary: "Bystander reporting a two-wheeler collision",
    lines: [
      { speaker: "patient", original: "ఇక్కడ బైక్ ప్రమాదం జరిగింది. ఒక వ్యక్తి రోడ్డు మీద పడి ఉన్నాడు.", translation: "There has been a bike accident here. A person is lying on the road." },
      { speaker: "responder", original: "Is he awake? Is there any heavy bleeding?", translation: "ఆయన స్పృహలో ఉన్నారా? ఎక్కువగా రక్తం కారుతోందా?" },
      { speaker: "patient", original: "అతను కళ్ళు తెరిచాడు కానీ మాట్లాడలేకపోతున్నాడు. కాలు నుండి రక్తం వస్తోంది.", translation: "He has opened his eyes but cannot speak. Blood is coming from his leg." },
      { speaker: "responder", original: "Do not move him. Press a clean cloth firmly on the leg wound. The ambulance is 4 minutes away.", translation: "ఆయనను కదిలించకండి. కాలి గాయంపై శుభ్రమైన గుడ్డతో గట్టిగా నొక్కండి. అంబులెన్స్ 4 నిమిషాల దూరంలో ఉంది." },
    ],
  },
  {
    id: "chest",
    title: "Chest pain",
    summary: "Middle-aged man with sudden chest pain",
    lines: [
      { speaker: "patient", original: "నా భర్తకు ఛాతీలో తీవ్రమైన నొప్పి వస్తోంది. ఎడమ చేయి కూడా నొప్పిగా ఉంది అంటున్నారు.", translation: "My husband has severe chest pain. He says his left arm also hurts." },
      { speaker: "responder", original: "When did the pain start? Is he sweating or feeling dizzy?", translation: "నొప్పి ఎప్పుడు మొదలైంది? ఆయనకు చెమటలు పడుతున్నాయా లేదా తల తిరుగుతోందా?" },
      { speaker: "patient", original: "పది నిమిషాల క్రితం మొదలైంది. చాలా చెమటలు పడుతున్నాయి.", translation: "It started ten minutes ago. He is sweating a lot." },
      { speaker: "responder", original: "Have him sit down and rest. Do not let him walk. Unlock the front door. We are coming now.", translation: "ఆయనను కూర్చోబెట్టి విశ్రాంతి తీసుకోనివ్వండి. ఆయనను నడవనివ్వకండి. ముందు తలుపు తెరిచి ఉంచండి. మేము ఇప్పుడే వస్తున్నాం." },
    ],
  },
  {
    id: "unconscious",
    title: "Unconscious patient",
    summary: "Woman found collapsed and not responding",
    lines: [
      { speaker: "patient", original: "ఒక మహిళ కింద పడిపోయింది. పిలిచినా స్పందించడం లేదు.", translation: "A woman has collapsed. She is not responding when called." },
      { speaker: "responder", original: "Is she breathing? Look at her chest for ten seconds.", translation: "ఆమె శ్వాస తీసుకుంటోందా? పది సెకన్లపాటు ఆమె ఛాతీని గమనించండి." },
      { speaker: "patient", original: "అవును, శ్వాస తీసుకుంటోంది, కానీ చాలా నెమ్మదిగా.", translation: "Yes, she is breathing, but very slowly." },
      { speaker: "responder", original: "Turn her gently onto her side. Stay with her and tell me if the breathing stops. Help arrives in 5 minutes.", translation: "ఆమెను నెమ్మదిగా ఒక పక్కకు తిప్పండి. ఆమె దగ్గరే ఉండండి, శ్వాస ఆగిపోతే నాకు చెప్పండి. 5 నిమిషాల్లో సహాయం వస్తుంది." },
    ],
  },
];

export function getScenario(id: ScenarioId): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0]!;
}
