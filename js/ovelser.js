// Øvelsesbibliotek – valgt så lænden skånes (neutral ryg, ingen tung foroverbøjning eller vægtet rygbøjning).
// type: 'kg' (vægt × reps), 'reps' (kun reps, pr. side), 'tid' (sekunder)
(function () {
  const U = Figur.U;
  const GULV = 222;

  const OV = {
    benpres: {
      navn: 'Benpres i maskine', gruppe: 'ben', type: 'kg', trin: 5, enhed: 'kg',
      kort: 'Forlår og baller med ryggen støttet hele vejen.',
      muskler: ['Forlår', 'Baller', 'Baglår'], m: { quad: 1, glute: 1, hams: 2 },
      tips: [
        { t: 'Hele ryggen og bagdelen presset mod ryglænet', at: 'hip', d: [-6, 22] },
        { t: 'Stop når knæene er ca. 90° – ikke dybere', at: 'kn', d: [4, -22] },
        { t: 'Pres gennem hele foden, knæene peger ud over tæerne. Lås ikke knæene helt.', at: 'an', d: [22, 14] },
      ],
      tempo: { h0: 0.5, d01: 2, h1: 0.3, d10: 1.1, l01: 'Bøj langsomt · 2 sek', l10: 'Pres ud · pust ud' },
      p0: { hip: [70, 166], sh: [44, 102], kn: [128, 150], an: [176, 160], el: [60, 138], ha: [80, 164], fa: -78 },
      p1: { hip: [70, 166], sh: [44, 102], kn: [110, 118], an: [140, 160], el: [60, 138], ha: [80, 164], fa: -78 },
      fejl: { p: { hip: [76, 158], kn: [98, 102], an: [118, 156], bend: 12 }, t: 'For dybt: bækkenet ruller op, og lænden runder. Stop før.' },
      udstyr: (p) => ({
        bag: U.stak(206, 46, 168) + U.kabel([217, 50], [p.an[0] + 12, 124]) +
          U.pude([42, 176], [22, 96]) + U.pude([40, 182], [112, 182], 14) + U.ln([74, 188], [74, GULV], '#39414C', 8) + U.ln([20, 214], [228, 214], '#39414C', 6),
        for: U.rect(p.an[0] + 8, 112, 10, 92, '#8D99A8') + U.rect(p.ha[0] - 3, p.ha[1] - 4, 14, 8, '#39414C'),
      }),
    },
    brystpres: {
      navn: 'Brystpres i maskine', gruppe: 'pres', type: 'kg', trin: 5, enhed: 'kg',
      kort: 'Bryst og arme – ryglænet holder lænden stabil.',
      muskler: ['Bryst', 'Triceps', 'Skulder'], m: { chest: 1, triceps: 2, shoulder: 2 },
      tips: [
        { t: 'Skulderbladene samlet og ned, ryggen mod ryglænet', at: 'sh', d: [-24, -8] },
        { t: 'Håndtagene i brysthøjde', at: 'ha', d: [6, -20] },
        { t: 'Pres ud uden at låse albuerne – tilbage i 2 sek', at: 'el', d: [0, 22] },
      ],
      tempo: { d01: 1, d10: 2, l01: 'Pres ud · pust ud', l10: 'Tilbage langsomt · 2 sek' },
      p0: { hip: [80, 166], sh: [78, 96], kn: [128, 166], an: [126, 214], el: [62, 118], ha: [96, 108] },
      p1: { hip: [80, 166], sh: [78, 96], kn: [128, 166], an: [126, 214], el: [110, 104], ha: [142, 104] },
      fejl: { p: { bend: -12, sh: [86, 98] }, t: 'Svajrygget – brystet skubbes frem. Hold lænden mod ryglænet.' },
      udstyr: (p) => ({
        bag: U.pude([60, 172], [58, 74], 14) + U.pude([60, 178], [112, 178], 14) + U.ln([84, 184], [84, GULV], '#39414C', 8) + U.stak(206, 46, 168) + U.kabel([217, 50], [p.ha[0] + 8, p.ha[1]]),
        for: U.rect(p.ha[0] - 4, p.ha[1] - 8, 10, 16, '#39414C'),
      }),
    },
    latpulldown: {
      navn: 'Lat pulldown', gruppe: 'traek', type: 'kg', trin: 5, enhed: 'kg',
      kort: 'Bred ryg – siddende med lårene låst under puden.',
      muskler: ['Brede rygmuskler', 'Biceps'], m: { back: 1, biceps: 2 },
      tips: [
        { t: 'Brystet op, kun lidt tilbagelæning', at: 'sh', d: [-26, 6] },
        { t: 'Træk albuerne ned mod bukselommerne', at: 'el', d: [-22, 8] },
        { t: 'Stangen til øverste del af brystet – aldrig bag nakken', at: 'ha', d: [20, 4] },
      ],
      tempo: { d01: 1, h1: 0.4, d10: 2, l01: 'Træk ned · pust ud', l10: 'Op igen langsomt · 2 sek' },
      p0: { hip: [90, 166], sh: [86, 96], kn: [136, 160], an: [134, 212], el: [98, 64], ha: [106, 36] },
      p1: { hip: [90, 166], sh: [82, 97], kn: [136, 160], an: [134, 212], el: [70, 130], ha: [102, 106] },
      fejl: { p: { sh: [54, 106] }, t: 'For meget tilbagelæning – så trækker lænden i stedet for ryggen.' },
      udstyr: (p) => ({
        bag: U.rect(190, 6, 20, 214, '#262C35', 4) + U.kabel([106, 8], [p.ha[0], p.ha[1]]) + U.ci([106, 10], 6, '#5A6573') + U.ln([106, 10], [196, 10], '#5A6573', 6) +
          U.pude([62, 180], [116, 180], 14) + U.ln([88, 186], [88, GULV], '#39414C', 8),
        for: U.rect(124, 136, 26, 12, '#5A6573', 6) + U.rect(p.ha[0] - 16, p.ha[1] - 3, 32, 6, '#6B7684'),
      }),
    },
    hipthrust: {
      navn: 'Hip thrust', gruppe: 'hofte', type: 'kg', trin: 5, enhed: 'kg',
      kort: 'Baller og baglår uden at belaste lænden. Maskine eller vægtstang over hoften.',
      muskler: ['Baller', 'Baglår', 'Core'], m: { glute: 1, hams: 2, core: 2 },
      tips: [
        { t: 'Hagen mod brystet, blikket frem – ikke op i loftet', at: 'sh', d: [-10, -26] },
        { t: 'Stop når knæ, hofte og skuldre er en lige linje. Klem ballerne.', at: 'hip', d: [0, -30] },
        { t: 'Skinnebenene lodrette i toppen', at: 'an', d: [22, -14] },
      ],
      tempo: { d01: 1, h1: 1, d10: 2, l01: 'Hoften op · klem ballerne 1 sek', l10: 'Sænk langsomt · 2 sek' },
      p0: { hip: [108, 196], sh: [62, 152], kn: [160, 168], an: [176, 214], el: [76, 176], ha: [104, 186], hd: [4, -6] },
      p1: { hip: [128, 154], sh: [62, 152], kn: [178, 156], an: [178, 214], el: [80, 168], ha: [114, 150], hd: [6, -8] },
      fejl: { p: { hip: [130, 140], bend: -14, kn: [178, 148] }, t: 'Svaj i toppen – hoften for højt. Stop i lige linje og spænd ballerne.' },
      udstyr: (p) => ({
        bag: U.rect(18, 146, 54, 22, '#5A6573', 4) + U.ln([30, 168], [30, GULV], '#39414C', 8) + U.ln([62, 168], [62, GULV], '#39414C', 8),
        for: U.ci([p.hip[0] + 2, p.hip[1] - 20], 15, '#39414C') + U.ci([p.hip[0] + 2, p.hip[1] - 20], 5, '#6B7684'),
      }),
    },
    skulderpres: {
      navn: 'Skulderpres siddende m. ryglæn', gruppe: 'pres', type: 'kg', trin: 2, enhed: 'kg pr. håndvægt',
      kort: 'Skuldre – ryglænet forhindrer at lænden svajer.',
      muskler: ['Skulder', 'Triceps'], m: { shoulder: 1, triceps: 2 },
      tips: [
        { t: 'Ryggen mod ryglænet, ribbenene ned – spænd maven', at: 'hip', d: [-26, -10] },
        { t: 'Pres lige op over skuldrene', at: 'ha', d: [22, 0] },
        { t: 'Sænk til håndvægtene er i ørehøjde', at: 'el', d: [22, 10] },
      ],
      tempo: { d01: 1, d10: 2, l01: 'Pres op · pust ud', l10: 'Ned langsomt · 2 sek' },
      p0: { hip: [90, 166], sh: [86, 96], kn: [136, 166], an: [134, 214], el: [104, 118], ha: [102, 88] },
      p1: { hip: [90, 166], sh: [86, 96], kn: [136, 166], an: [134, 214], el: [96, 64], ha: [96, 34] },
      fejl: { p: { bend: -14, sh: [96, 98] }, t: 'Svajer i lænden – vægten er for tung. Spænd maven.' },
      udstyr: (p) => ({
        bag: U.pude([70, 172], [64, 72], 14) + U.pude([68, 178], [118, 178], 14) + U.ln([92, 184], [92, GULV], '#39414C', 8),
        for: U.hv(p.ha, 0),
      }),
    },
    deadbug: {
      navn: 'Dead bug', gruppe: 'core', type: 'reps', trin: 0, enhed: 'reps pr. side', ryglinje: true,
      kort: 'Dyb mavemuskel – lænden holdes stille mod gulvet.',
      muskler: ['Core', 'Dybe mavemuskler'], m: { core: 1 },
      tips: [
        { t: 'Lænden let presset ned i gulvet hele tiden', at: 'hip', d: [-10, -30] },
        { t: 'Stræk modsat arm og ben langsomt ud', at: 'an', d: [0, -24] },
        { t: 'Pust ud mens du strækker – skift side', at: 'sh', d: [-6, -28] },
      ],
      tempo: { h0: 0.6, d01: 2, h1: 0.6, d10: 1.5, l01: 'Stræk ud · pust ud · 2 sek', l10: 'Tilbage – skift side' },
      p0: { hip: [120, 204], sh: [54, 204], kn: [120, 152], an: [168, 152], el: [56, 172], ha: [56, 140], fa: -90, off: [0, -3], hd: [-2, -4] },
      p1: { hip: [120, 204], sh: [54, 204], kn: [170, 196], an: [218, 194], el: [56, 172], ha: [56, 140], fa: -70, kn2: [120, 150], an2: [168, 150], fa2: -90, el2: [30, 186], ha2: [10, 178], hd: [-2, -4] },
      fejl: { p: { bend: -14, hip: [120, 196] }, t: 'Lænden løfter sig fra gulvet – stræk benet mindre langt ud.' },
      udstyr: () => ({ bag: '', for: '' }),
    },
    boxsquat: {
      navn: 'Goblet squat til bænk', gruppe: 'ben', type: 'kg', trin: 2, enhed: 'kg',
      kort: 'Forlår og baller – bænken giver en sikker dybde hver gang.',
      muskler: ['Forlår', 'Baller', 'Core'], m: { quad: 1, glute: 1, core: 2 },
      tips: [
        { t: 'Hold håndvægten tæt ind til brystet, brystet op', at: 'ha', d: [22, -4] },
        { t: 'Sæt dig tilbage til du rører bænken – sæt dig ikke ned', at: 'hip', d: [-30, 0] },
        { t: 'Knæene ud over tæerne, hele foden i gulvet', at: 'kn', d: [24, -6] },
      ],
      tempo: { d01: 2, h1: 0.3, d10: 1.1, l01: 'Ned langsomt · 2 sek', l10: 'Op · pust ud' },
      p0: { hip: [120, 118], sh: [122, 50], kn: [124, 170], an: [120, 214], el: [138, 82], ha: [134, 62] },
      p1: { hip: [86, 160], sh: [110, 94], kn: [138, 168], an: [120, 214], el: [130, 124], ha: [130, 100] },
      fejl: { p: { bend: 14, sh: [120, 106] }, t: 'Rund ryg i bunden – brystet op, og stop når du rører bænken.' },
      udstyr: (p) => ({
        bag: U.rect(44, 166, 46, 12, '#5A6573', 3) + U.ln([50, 178], [50, GULV], '#39414C', 7) + U.ln([84, 178], [84, GULV], '#39414C', 7),
        for: U.hv([p.ha[0] + 4, p.ha[1] + 6], 90),
      }),
    },
    roning: {
      navn: 'Roning med brystet mod pude', gruppe: 'traek', type: 'kg', trin: 5, enhed: 'kg',
      kort: 'Øvre ryg – puden tager vægten, så lænden ikke skal holde overkroppen.',
      muskler: ['Øvre ryg', 'Brede rygmuskler', 'Biceps'], m: { back: 1, biceps: 2, shoulder: 2 },
      tips: [
        { t: 'Brystet bliver på puden hele tiden', at: 'sh', d: [6, -26] },
        { t: 'Træk albuerne bagud tæt ind til kroppen', at: 'el', d: [-20, 14] },
        { t: 'Klem skulderbladene sammen i toppen – 1 sek', at: 'ha', d: [20, 16] },
      ],
      tempo: { d01: 1, h1: 0.8, d10: 2, l01: 'Træk · klem skulderbladene', l10: 'Stræk armene langsomt · 2 sek' },
      p0: { hip: [84, 170], sh: [128, 116], kn: [134, 176], an: [132, 220], el: [146, 146], ha: [160, 172], fa: 0 },
      p1: { hip: [84, 170], sh: [128, 116], kn: [134, 176], an: [132, 220], el: [100, 132], ha: [124, 150], fa: 0 },
      fejl: { p: { sh: [110, 104], hip: [80, 170] }, t: 'Brystet slipper puden – så er det lænden, der arbejder. Tag mindre vægt.' },
      udstyr: (p) => ({
        bag: U.pude([60, 176], [104, 176], 14) + U.ln([80, 182], [80, GULV], '#39414C', 8) + U.stak(206, 46, 168) + U.pude([104, 188], [152, 130], 12),
        for: U.ln([184, 100], p.ha, '#6B7684', 6) + U.ci([184, 100], 6, '#5A6573') + U.rect(p.ha[0] - 5, p.ha[1] - 5, 10, 10, '#39414C'),
      }),
    },
    skraabaenk: {
      navn: 'Skråbænkspres med håndvægte', gruppe: 'pres', type: 'kg', trin: 2, enhed: 'kg pr. håndvægt',
      kort: 'Øvre bryst og skuldre – på en bænk på ca. 30°.',
      muskler: ['Bryst', 'Skulder', 'Triceps'], m: { chest: 1, shoulder: 2, triceps: 2 },
      tips: [
        { t: 'Fødderne fast i gulvet, numsen bliver på bænken', at: 'hip', d: [4, -28] },
        { t: 'Sænk til håndvægtene er ud for brystet', at: 'el', d: [-22, 8] },
        { t: 'Pres op og let ind mod hinanden', at: 'ha', d: [22, -4] },
      ],
      tempo: { d01: 1, d10: 2, l01: 'Pres op · pust ud', l10: 'Ned langsomt · 2 sek' },
      p0: { hip: [124, 166], sh: [64, 132], kn: [174, 168], an: [176, 214], el: [70, 160], ha: [80, 128] },
      p1: { hip: [124, 166], sh: [64, 132], kn: [174, 168], an: [176, 214], el: [66, 100], ha: [68, 70] },
      fejl: { p: { hip: [126, 154], bend: -14 }, t: 'Numsen løfter sig, og lænden svajer. Tag lettere håndvægte.' },
      udstyr: (p) => ({
        bag: U.pude([112, 184], [52, 150], 14) + U.pude([110, 184], [160, 184], 14) + U.ln([120, 190], [120, GULV], '#39414C', 8) + U.ln([150, 190], [150, GULV], '#39414C', 8),
        for: U.hv(p.ha, 0),
      }),
    },
    bencurl: {
      navn: 'Bencurl siddende', gruppe: 'hofte', type: 'kg', trin: 5, enhed: 'kg',
      kort: 'Baglår – siddende version skåner lænden mere end liggende.',
      muskler: ['Baglår', 'Læg'], m: { hams: 1, calf: 2 },
      tips: [
        { t: 'Ryggen mod ryglænet', at: 'sh', d: [-24, -6] },
        { t: 'Knæet på linje med maskinens drejepunkt', at: 'kn', d: [4, -24] },
        { t: 'Bøj helt tilbage, og kontrollér benene op igen', at: 'an', d: [22, 6] },
      ],
      tempo: { d01: 1, h1: 0.5, d10: 2, l01: 'Bøj · pust ud', l10: 'Stræk langsomt · 2 sek' },
      p0: { hip: [86, 160], sh: [80, 92], kn: [138, 160], an: [186, 160], el: [96, 124], ha: [112, 146], fa: -70 },
      p1: { hip: [86, 160], sh: [80, 92], kn: [138, 160], an: [128, 207], el: [96, 124], ha: [112, 146], fa: -20 },
      udstyr: (p) => ({
        bag: U.pude([64, 166], [60, 78], 14) + U.pude([64, 172], [140, 172], 14) + U.ln([100, 178], [100, GULV], '#39414C', 8) + U.ci([138, 172], 6, '#39414C'),
        for: U.rect(112, 132, 32, 11, '#5A6573', 5) + U.ci([p.an[0] + (p.an[1] > 180 ? 8 : 0), p.an[1] + (p.an[1] > 180 ? 0 : 12)], 8, '#5A6573'),
      }),
    },
    facepull: {
      navn: 'Face pull', gruppe: 'traek', type: 'kg', trin: 2.5, enhed: 'kg',
      kort: 'Bagside af skuldre og øvre ryg – god for holdningen.',
      muskler: ['Bagside skulder', 'Øvre ryg'], m: { shoulder: 1, back: 2 },
      tips: [
        { t: 'Stå med det ene ben frem, spænd maven', at: 'hip', d: [-26, 0] },
        { t: 'Albuerne højt – træk tovet mod panden', at: 'el', d: [-12, -22] },
        { t: 'Klem skulderbladene sammen og hold 1 sek', at: 'sh', d: [-26, -10] },
      ],
      tempo: { d01: 1, h1: 1, d10: 1.8, l01: 'Træk mod panden · hold 1 sek', l10: 'Stræk armene langsomt' },
      p0: { hip: [100, 118], sh: [98, 50], kn: [118, 168], an: [124, 214], kn2: [86, 168], an2: [70, 214], el: [130, 60], ha: [160, 56], el2: [127, 57], ha2: [157, 53] },
      p1: { hip: [100, 118], sh: [98, 50], kn: [118, 168], an: [124, 214], kn2: [86, 168], an2: [70, 214], el: [84, 46], ha: [112, 38], el2: [81, 43], ha2: [109, 35] },
      fejl: { p: { sh: [78, 56] }, t: 'Læner sig tilbage for at trække – tag mindre vægt.' },
      udstyr: (p) => ({
        bag: U.rect(212, 6, 22, 214, '#262C35', 4) + U.ci([220, 46], 6, '#5A6573') + U.kabel([220, 46], p.ha),
        for: U.ci(p.ha, 4, '#C9A15A'),
      }),
    },
    planke: {
      navn: 'Planke på albuer', gruppe: 'core', type: 'tid', trin: 5, enhed: 'sek',
      kort: 'Hele core – kroppen holdes lige som en planke.',
      muskler: ['Core', 'Skulder', 'Baller'], m: { core: 1, shoulder: 2, glute: 2 },
      tips: [
        { t: 'Albuerne lige under skuldrene', at: 'el', d: [-20, -12] },
        { t: 'Lige linje fra hæl til hoved – spænd baller og mave', at: 'hip', d: [0, -30] },
        { t: 'Træk vejret roligt. Stop hvis lænden begynder at hænge.', at: 'sh', d: [0, -30] },
      ],
      tempo: { h0: 2, d01: 1.2, h1: 2, d10: 1.2, l01: 'Hold · træk vejret roligt', l10: 'Hold · spænd ballerne' },
      p0: { hip: [108, 186], sh: [178, 180], kn: [58, 194], an: [10, 202], el: [180, 214], ha: [210, 214], fa: 100, off: [0, -2], hd: [2, 4] },
      p1: { hip: [108, 185], sh: [178, 179], kn: [58, 193], an: [10, 202], el: [180, 214], ha: [210, 214], fa: 100, off: [0, -2], hd: [2, 4] },
      fejl: { p: { hip: [108, 200], bend: -14 }, t: 'Hoften hænger – lænden svajer. Hellere kortere tid med god form.' },
      udstyr: () => ({ bag: '', for: '' }),
    },
    // Opvarmning (McGill-øvelser)
    birddog: {
      navn: 'Bird dog', gruppe: 'opvarmning', type: 'reps', trin: 0, enhed: 'reps pr. side',
      kort: 'Stabil ryg mens arm og ben bevæger sig.',
      muskler: ['Core', 'Baller', 'Ryg'], m: { core: 1, glute: 2, back: 2 },
      tips: [
        { t: 'Ryggen flad som et bord', at: 'hip', d: [0, -30] },
        { t: 'Stræk arm og modsat ben ud – ikke højere end ryggen', at: 'ha2', d: [0, -20] },
        { t: 'Hold 5–8 sek, skift side', at: 'sh', d: [0, -28] },
      ],
      tempo: { h0: 0.6, d01: 1.5, h1: 2, d10: 1.2, l01: 'Stræk ud langsomt', l10: 'Tilbage – skift side' },
      p0: { hip: [104, 150], sh: [170, 150], kn: [104, 200], an: [56, 206], el: [172, 182], ha: [172, 212], fa: 180, off: [-2, -2], hd: [4, 6] },
      p1: { hip: [104, 150], sh: [170, 150], kn: [104, 200], an: [56, 206], el: [172, 182], ha: [172, 212], fa: 180, kn2: [54, 150], an2: [6, 152], fa2: 180, el2: [202, 144], ha2: [230, 140], hd: [4, 6] },
      fejl: { p: { bend: -10, kn2: [58, 128], an2: [16, 112] }, t: 'Benet løftes for højt, så lænden svajer.' },
      udstyr: () => ({ bag: '', for: '' }),
    },
    curlup: {
      navn: 'Curl-up (McGill)', gruppe: 'opvarmning', type: 'reps', trin: 0, enhed: 'reps',
      kort: 'Maveøvelse, hvor lænden beholder sin naturlige kurve.',
      muskler: ['Mave'], m: { core: 1 },
      tips: [
        { t: 'Hænderne under lænden, så den holder sin kurve', at: 'ha', d: [10, -22] },
        { t: 'Løft kun hoved og skuldre et par cm', at: 'sh', d: [-8, -30] },
        { t: 'Hold 8–10 sek, træk vejret roligt', at: 'kn', d: [16, -14] },
      ],
      tempo: { h0: 0.6, d01: 1, h1: 2.5, d10: 1, l01: 'Løft lidt', l10: 'Ned · slap af' },
      p0: { hip: [130, 204], sh: [64, 204], kn: [156, 162], an: [186, 210], kn2: [182, 206], an2: [230, 208], fa: 0, fa2: -80, el: [84, 212], ha: [116, 212], hd: [-2, -3] },
      p1: { hip: [130, 204], sh: [66, 196], kn: [156, 162], an: [186, 210], kn2: [182, 206], an2: [230, 208], fa: 0, fa2: -80, el: [84, 210], ha: [116, 212], hd: [0, -6] },
      udstyr: () => ({ bag: '', for: '' }),
    },
    sideplanke: {
      navn: 'Side-planke på knæ', gruppe: 'opvarmning', type: 'tid', trin: 5, enhed: 'sek pr. side',
      kort: 'Sidens mavemuskler – meget brugt til lænden.',
      muskler: ['Skrå mavemuskler', 'Baller'], m: { core: 1, glute: 2 },
      tips: [
        { t: 'Albuen lige under skulderen', at: 'el', d: [20, -14] },
        { t: 'Løft hoften til knæ, hofte og skulder er på linje', at: 'hip', d: [-4, -28] },
        { t: 'Hold 10 sek, skift side', at: 'sh', d: [12, -24] },
      ],
      tempo: { h0: 0.6, d01: 1, h1: 2.5, d10: 1, l01: 'Hoften op', l10: 'Ned · skift side' },
      p0: { hip: [110, 208], sh: [168, 174], kn: [60, 212], an: [28, 184], fa: -150, el: [170, 214], ha: [200, 214], el2: [146, 186], ha2: [118, 198], off: [0, -2], hd: [6, 2] },
      p1: { hip: [110, 190], sh: [170, 164], kn: [60, 212], an: [28, 184], fa: -150, el: [170, 214], ha: [200, 214], el2: [146, 170], ha2: [116, 184], off: [0, -2], hd: [6, 2] },
      udstyr: () => ({ bag: '', for: '' }),
    },
  };

  const PROGRAM = {
    A: [
      { id: 'benpres', saet: 3, min: 8, max: 12, pause: 90 },
      { id: 'brystpres', saet: 3, min: 8, max: 12, pause: 90 },
      { id: 'latpulldown', saet: 3, min: 8, max: 12, pause: 90 },
      { id: 'hipthrust', saet: 3, min: 8, max: 12, pause: 90 },
      { id: 'skulderpres', saet: 3, min: 8, max: 12, pause: 75 },
      { id: 'deadbug', saet: 3, min: 6, max: 10, pause: 45 },
    ],
    B: [
      { id: 'boxsquat', saet: 3, min: 8, max: 12, pause: 90 },
      { id: 'roning', saet: 3, min: 8, max: 12, pause: 90 },
      { id: 'skraabaenk', saet: 3, min: 8, max: 12, pause: 90 },
      { id: 'bencurl', saet: 3, min: 8, max: 12, pause: 75 },
      { id: 'facepull', saet: 3, min: 12, max: 15, pause: 60 },
      { id: 'planke', saet: 3, min: 20, max: 40, pause: 45 },
    ],
  };
  const OPVARMNING = [
    { id: 'birddog', tekst: '5 pr. side · hold 5 sek' },
    { id: 'curlup', tekst: '5 gange · hold 8 sek' },
    { id: 'sideplanke', tekst: '3 pr. side · hold 10 sek' },
  ];
  const GRUPPER = { ben: 'Ben', pres: 'Pres', traek: 'Træk', hofte: 'Hofte/baglår', core: 'Core', opvarmning: 'Opvarmning' };

  window.OV = OV; window.STANDARD_PROGRAM = PROGRAM; window.OPVARMNING = OPVARMNING; window.GRUPPER = GRUPPER;
})();
