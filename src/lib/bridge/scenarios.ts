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

/** Sample conversations only: responders ask questions and give arrival updates, never treatment advice. */
export const SCENARIOS: Scenario[] = [
  {
    id: "breathing",
    title: "Breathing Difficulty",
    summary: "Father struggling to breathe at home",
    lines: [
      { speaker: "patient", original: "మా నాన్నకు శ్వాస తీసుకోవడం చాలా కష్టంగా ఉంది.", translation: "My father is having severe difficulty breathing." },
      { speaker: "responder", original: "Is he conscious?", translation: "అతను స్పృహలో ఉన్నారా?" },
      { speaker: "patient", original: "అవును, కానీ మాట్లాడలేకపోతున్నారు.", translation: "Yes, but he is unable to speak." },
      { speaker: "responder", original: "How old is he? Please share your address.", translation: "ఆయన వయస్సు ఎంత? దయచేసి మీ చిరునామా చెప్పండి." },
      { speaker: "patient", original: "ఆయనకు 68 సంవత్సరాలు. మేము గాంధీ నగర్, ఇంటి నంబర్ 12 లో ఉన్నాము.", translation: "He is 68 years old. We are at Gandhi Nagar, house number 12." },
      { speaker: "responder", original: "Thank you. An ambulance is on the way and will arrive in about 6 minutes.", translation: "ధన్యవాదాలు. అంబులెన్స్ బయలుదేరింది, సుమారు 6 నిమిషాల్లో చేరుకుంటుంది." },
    ],
  },
  {
    id: "accident",
    title: "Road Accident",
    summary: "Bystander reporting a bike collision",
    lines: [
      { speaker: "patient", original: "ఇక్కడ బైక్ ప్రమాదం జరిగింది. ఒక వ్యక్తి రోడ్డు మీద పడి ఉన్నాడు.", translation: "There has been a bike accident here. A person is lying on the road." },
      { speaker: "responder", original: "Is he awake? Is he bleeding?", translation: "అతను మేల్కొని ఉన్నారా? రక్తం కారుతోందా?" },
      { speaker: "patient", original: "కళ్ళు తెరిచాడు, కాలు నుండి రక్తం వస్తోంది.", translation: "He has opened his eyes, and his leg is bleeding." },
      { speaker: "responder", original: "Where exactly are you? Is there a landmark nearby?", translation: "మీరు ఖచ్చితంగా ఎక్కడ ఉన్నారు? దగ్గరలో ఏదైనా గుర్తు ఉందా?" },
      { speaker: "patient", original: "బస్ స్టాండ్ దగ్గర, పెట్రోల్ బంక్ ఎదురుగా.", translation: "Near the bus stand, opposite the petrol pump." },
      { speaker: "responder", original: "Thank you. The ambulance is 4 minutes away. Please stay nearby.", translation: "ధన్యవాదాలు. అంబులెన్స్ 4 నిమిషాల దూరంలో ఉంది. దయచేసి దగ్గరే ఉండండి." },
    ],
  },
  {
    id: "chest",
    title: "Chest Pain",
    summary: "Husband with sudden chest pain",
    lines: [
      { speaker: "patient", original: "నా భర్తకు ఛాతీలో తీవ్రమైన నొప్పి వస్తోంది.", translation: "My husband has severe chest pain." },
      { speaker: "responder", original: "When did the pain start?", translation: "నొప్పి ఎప్పుడు మొదలైంది?" },
      { speaker: "patient", original: "పది నిమిషాల క్రితం. ఎడమ చేయి కూడా నొప్పిగా ఉంది అంటున్నారు.", translation: "Ten minutes ago. He says his left arm also hurts." },
      { speaker: "responder", original: "Is he conscious and able to talk to you?", translation: "ఆయన స్పృహలో ఉండి మీతో మాట్లాడగలుగుతున్నారా?" },
      { speaker: "patient", original: "అవును, మాట్లాడుతున్నారు కానీ చాలా చెమటలు పడుతున్నాయి.", translation: "Yes, he is talking, but he is sweating a lot." },
      { speaker: "responder", original: "Understood. Help is on the way. Please keep the front door open for the crew.", translation: "అర్థమైంది. సహాయం వస్తోంది. సిబ్బంది కోసం ముందు తలుపు తెరిచి ఉంచండి." },
    ],
  },
  {
    id: "unconscious",
    title: "Unconscious Patient",
    summary: "Woman collapsed and not responding",
    lines: [
      { speaker: "patient", original: "ఒక మహిళ కింద పడిపోయింది. పిలిచినా స్పందించడం లేదు.", translation: "A woman has collapsed. She is not responding when called." },
      { speaker: "responder", original: "Is she breathing?", translation: "ఆమె శ్వాస తీసుకుంటోందా?" },
      { speaker: "patient", original: "అవును, కానీ చాలా నెమ్మదిగా.", translation: "Yes, but very slowly." },
      { speaker: "responder", original: "Do you know her name or age?", translation: "ఆమె పేరు లేదా వయస్సు మీకు తెలుసా?" },
      { speaker: "patient", original: "తెలియదు. సుమారు 50 సంవత్సరాలు ఉండవచ్చు.", translation: "I don't know. She may be about 50 years old." },
      { speaker: "responder", original: "Thank you. Help arrives in 5 minutes. Please stay with her and keep this line open.", translation: "ధన్యవాదాలు. 5 నిమిషాల్లో సహాయం వస్తుంది. దయచేసి ఆమె దగ్గరే ఉండి, ఈ సంభాషణను కొనసాగించండి." },
    ],
  },
];

export function getScenario(id: ScenarioId): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0]!;
}
