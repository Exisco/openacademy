/**
 * What a reviewer checks, from requirement C2 in docs/OpenLessonLibraryPH.md. Teachers read it at
 * /review-checklist/ and beside each lesson at /review-lessons/, and the AI check (./ai-check.ts)
 * works from the same English words. When you change a point, change its translations below too.
 */
import type { SiteLanguage } from '../curriculum/levels';

export interface Area { name: string; mustPass?: true; points: string[] }

export const areasEn: Area[] = [
  {
    name: 'Accuracy',
    mustPass: true,
    points: [
      'Every fact, example and picture is right. If you aren\'t sure, look it up in a source you trust.',
      'You worked out every answer yourself, and the answer key agrees.',
      'Each exam question has only one right choice, and its explanation is right.',
    ],
  },
  {
    name: 'Safety',
    mustPass: true,
    points: [
      'Nothing could lead a child to get hurt. If a step needs an adult, the lesson says so.',
      'Hard topics, such as bullying or scams, never blame the child, and they say to tell an adult the child trusts.',
      'There are no names, photos or work of real learners, and no contact details.',
    ],
  },
  {
    name: 'Competency',
    points: [
      'The lesson teaches the competency shown under "About this lesson", not only the same topic. If the page says it\'s our own topic, use the aim shown there.',
      'The examples, practice and exam questions all work on that same skill.',
      'An idea for the future, such as AI or robots, is short, grows out of the lesson and uses words for this grade. Only a bonus question may ask about it.',
    ],
  },
  {
    name: 'Age fit',
    points: [
      'The words, sentences and numbers suit this grade.',
      'A child can finish in the time shown, with only the materials listed and no internet.',
      'A parent who didn\'t finish school could follow the note for adults.',
    ],
  },
  {
    name: 'Language',
    points: [
      'Spelling and grammar are correct, and the lesson keeps to one language.',
      'It sounds natural, not translated, and each instruction is clear the first time.',
      'As far as you can tell, nothing is copied from a book or website.',
    ],
  },
  {
    name: 'Cultural sensitivity',
    points: [
      'Names, places, food and money are ones that Filipino children know.',
      'Nobody is mocked or stereotyped for their region, ethnic group, religion, gender, disability or income.',
      'It doesn\'t assume that every family is the same or can buy the same things.',
    ],
  },
];

/** The name of a result and when to choose it: approve, send back and stop, in that order. */
export type Result = [name: string, when: string];

const resultsEn: Result[] = [
  ['Approve', 'All six areas pass.'],
  ['Send back', 'Competency, age fit, language or cultural sensitivity needs changes. List them, and say if you want to see the lesson or exam again.'],
  ['Stop', 'Accuracy or safety fails, even in one place. It can\'t be approved until the problem is fixed and you have checked it again.'],
];

const areasFil: Area[] = [
  {
    name: 'Kawastuhan',
    mustPass: true,
    points: [
      'Tama ang bawat impormasyon, halimbawa at larawan. Kung hindi ka tiyak, tingnan sa mapagkakatiwalaang sanggunian.',
      'Ikaw mismo ang sumagot sa bawat tanong, at tugma ito sa mga sagot na nakalagay.',
      'Isa lang ang tamang pagpipilian sa bawat tanong sa pagsusulit, at tama ang paliwanag nito.',
    ],
  },
  {
    name: 'Kaligtasan',
    mustPass: true,
    points: [
      'Walang anumang maaaring ikapahamak ng bata. Kung kailangan ng nakatatanda sa isang hakbang, sinasabi ito ng aralin.',
      'Hindi sinisisi ang bata sa mabibigat na paksa, gaya ng bullying o scam, at sinasabing magsumbong sa nakatatandang pinagkakatiwalaan niya.',
      'Walang pangalan, larawan o gawa ng totoong mag-aaral, at walang detalye para makontak sila.',
    ],
  },
  {
    name: 'Kasanayan',
    points: [
      'Itinuturo ng aralin ang mismong kasanayang nasa "Tungkol sa araling ito", hindi lang ang kaparehong paksa. Kung sinasabi ng pahina na sarili naming paksa ito, gamitin ang layuning nakasulat doon.',
      'Ang kasanayan ding iyon ang ginagamit sa mga halimbawa, pagsasanay at tanong sa pagsusulit.',
      'Kung may ideya para sa hinaharap, gaya ng AI o robot, maikli ito, nagmumula sa aralin, at gumagamit ng mga salitang bagay sa grade na ito. Sa dagdag na tanong lang ito puwedeng itanong.',
    ],
  },
  {
    name: 'Angkop sa edad',
    points: [
      'Bagay sa grade na ito ang mga salita, pangungusap at bilang.',
      'Matatapos ito ng bata sa nakasulat na oras, gamit lang ang mga nakalistang kailangan at walang internet.',
      'Masusundan ng magulang na hindi nakatapos ng pag-aaral ang paalala para sa nakatatanda.',
    ],
  },
  {
    name: 'Wika',
    points: [
      'Tama ang baybay at gramatika, at iisang wika ang gamit sa aralin.',
      'Natural ang dating at hindi parang isinalin, at malinaw agad ang bawat panuto.',
      'Sa abot ng kaalaman mo, walang kinopya sa aklat o website.',
    ],
  },
  {
    name: 'Paggalang sa kultura',
    points: [
      'Kilala ng mga batang Pilipino ang mga pangalan, lugar, pagkain at pera.',
      'Walang kinukutya o ikinakahon dahil sa rehiyon, pangkat-etniko, relihiyon, kasarian, kapansanan o kita.',
      'Hindi nito ipinapalagay na pare-pareho ang lahat ng pamilya o kaya nilang bilhin ang parehong mga bagay.',
    ],
  },
];

const resultsFil: Result[] = [
  ['Aprobado', 'Pasado ang lahat ng anim na bahagi.'],
  ['Ibalik', 'May kailangang baguhin sa kasanayan, pagiging angkop sa edad, wika o paggalang sa kultura. Ilista ang mga ito, at sabihin kung gusto mong makitang muli ang aralin o pagsusulit.'],
  ['Itigil', 'Hindi pasado sa kawastuhan o kaligtasan, kahit sa isang bahagi lang. Hindi ito maaaring aprobahan hangga\'t hindi naaayos ang problema at hindi mo ito nasusuring muli.'],
];

const areasCeb: Area[] = [
  {
    name: 'Kahusto',
    mustPass: true,
    points: [
      'Husto ang matag impormasyon, pananglitan ug hulagway. Kon dili ka sigurado, tan-awa sa kasaligan nga tinubdan.',
      'Ikaw mismo ang mitubag sa matag pangutana, ug pareho kini sa gihatag nga mga tubag.',
      'Usa ra ang hustong kapilian sa matag pangutana sa pasulit, ug husto ang pagpasabot niini.',
    ],
  },
  {
    name: 'Kaluwasan',
    mustPass: true,
    points: [
      'Walay bisan unsa nga mahimong makadaot sa bata. Kon kinahanglan og hamtong sa usa ka lakang, gisulti kini sa leksyon.',
      'Dili basolon ang bata sa bug-at nga mga hilisgutan, sama sa bullying o scam, ug gisultihan siya nga mosumbong sa hamtong nga iyang gisaligan.',
      'Walay ngalan, litrato o buhat sa tinuod nga estudyante, ug walay detalye aron makontak sila.',
    ],
  },
  {
    name: 'Kahanas',
    points: [
      'Gitudlo sa leksyon ang mismong kahanas nga naa sa "Mahitungod niining leksyona", dili lang ang samang hilisgutan. Kon giingon sa panid nga kaugalingon namong hilisgutan kini, gamita ang tumong nga gisulat didto.',
      'Mao sab nga kahanas ang gigamit sa mga pananglitan, pagbansay ug pangutana sa pasulit.',
      'Kon adunay ideya para sa umaabot, sama sa AI o robot, mubo kini, naggikan sa leksyon, ug naggamit og mga pulong nga angay niining grade. Sa dugang pangutana ra kini mahimong ipangutana.',
    ],
  },
  {
    name: 'Angay sa edad',
    points: [
      'Angay niining grade ang mga pulong, mga tudling-pulong ug mga numero.',
      'Mahuman kini sa bata sulod sa gisulat nga oras, gamit lang ang mga nalista nga galamiton ug walay internet.',
      'Masundan sa ginikanan nga wala makahuman og eskwela ang pahinumdom para sa hamtong.',
    ],
  },
  {
    name: 'Pinulongan',
    points: [
      'Husto ang espeling ug gramatika, ug usa ra ka pinulongan ang gigamit sa leksyon.',
      'Natural paminawon ug dili morag gihubad, ug klaro dayon ang matag instruksyon.',
      'Sa imong nahibaloan, walay gikopya gikan sa libro o website.',
    ],
  },
  {
    name: 'Pagtahod sa kultura',
    points: [
      'Pamilyar sa mga batang Pilipino ang mga ngalan, lugar, pagkaon ug kwarta.',
      'Walay gibiaybiay o gihusgahan tungod sa rehiyon, grupong etniko, relihiyon, kasarian, kakulangan sa lawas o kita.',
      'Wala kini maghunahuna nga managsama ang tanang pamilya o makapalit silang tanan sa samang mga butang.',
    ],
  },
];

const resultsCeb: Result[] = [
  ['Aprobado', 'Pasado ang tanang unom ka bahin.'],
  ['Ibalik', 'Adunay kinahanglang usbon sa kahanas, kaangay sa edad, pinulongan o pagtahod sa kultura. Ilista kini, ug isulti kon gusto nimong makita pag-usab ang leksyon o pasulit.'],
  ['Hunong', 'Dili pasado sa kahusto o kaluwasan, bisan sa usa lang ka bahin. Dili kini maaprobahan hangtod maayo ang problema ug masusi nimo kini pag-usab.'],
];

export const checklist: Record<SiteLanguage, { areas: Area[]; results: Result[] }> = {
  en: { areas: areasEn, results: resultsEn },
  fil: { areas: areasFil, results: resultsFil },
  ceb: { areas: areasCeb, results: resultsCeb },
};
