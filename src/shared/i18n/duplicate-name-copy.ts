import type { AppLanguage } from './translations';

type DuplicateNameCopy = {
  pairTitle: string;
  pairDescription: string;
  topicTitle: string;
  topicDescription: string;
  createAnyway: string;
};

export const duplicateNameCopy: Record<AppLanguage, DuplicateNameCopy> = {
  en: {
    pairTitle: 'A pair with this name already exists',
    pairDescription: 'Names do not have to be unique, but using the same name can make pairs harder to tell apart.',
    topicTitle: 'A topic with this name already exists',
    topicDescription: 'This pair already contains a topic with the same name. You can still create another one if that is intentional.',
    createAnyway: 'Create anyway',
  },
  ru: {
    pairTitle: 'Пара с таким названием уже существует',
    pairDescription: 'Названия не обязаны быть уникальными, но одинаковые названия могут затруднить различение пар.',
    topicTitle: 'Тема с таким названием уже существует',
    topicDescription: 'В этой паре уже есть тема с таким названием. Если это сделано намеренно, её всё равно можно создать.',
    createAnyway: 'Всё равно создать',
  },
  uk: {
    pairTitle: 'Пара з такою назвою вже існує',
    pairDescription: 'Назви не зобов’язані бути унікальними, але однакові назви можуть ускладнити розрізнення пар.',
    topicTitle: 'Тема з такою назвою вже існує',
    topicDescription: 'У цій парі вже є тема з такою назвою. Якщо це навмисно, її все одно можна створити.',
    createAnyway: 'Усе одно створити',
  },
  de: {
    pairTitle: 'Ein Paar mit diesem Namen existiert bereits',
    pairDescription: 'Namen müssen nicht eindeutig sein, aber gleiche Namen können das Unterscheiden der Paare erschweren.',
    topicTitle: 'Ein Thema mit diesem Namen existiert bereits',
    topicDescription: 'Dieses Paar enthält bereits ein Thema mit demselben Namen. Du kannst trotzdem ein weiteres erstellen.',
    createAnyway: 'Trotzdem erstellen',
  },
  es: {
    pairTitle: 'Ya existe un par con este nombre',
    pairDescription: 'Los nombres no tienen que ser únicos, pero usar el mismo nombre puede dificultar distinguir los pares.',
    topicTitle: 'Ya existe un tema con este nombre',
    topicDescription: 'Este par ya contiene un tema con el mismo nombre. Puedes crear otro si es intencional.',
    createAnyway: 'Crear de todos modos',
  },
  fr: {
    pairTitle: 'Une paire portant ce nom existe déjà',
    pairDescription: 'Les noms ne doivent pas être uniques, mais des noms identiques peuvent rendre les paires plus difficiles à distinguer.',
    topicTitle: 'Un sujet portant ce nom existe déjà',
    topicDescription: 'Cette paire contient déjà un sujet du même nom. Vous pouvez tout de même en créer un autre.',
    createAnyway: 'Créer quand même',
  },
  it: {
    pairTitle: 'Esiste già una coppia con questo nome',
    pairDescription: 'I nomi non devono essere univoci, ma nomi uguali possono rendere più difficile distinguere le coppie.',
    topicTitle: 'Esiste già un argomento con questo nome',
    topicDescription: 'Questa coppia contiene già un argomento con lo stesso nome. Puoi comunque crearne un altro.',
    createAnyway: 'Crea comunque',
  },
  pt: {
    pairTitle: 'Já existe um par com este nome',
    pairDescription: 'Os nomes não precisam ser únicos, mas nomes iguais podem tornar os pares mais difíceis de distinguir.',
    topicTitle: 'Já existe um tópico com este nome',
    topicDescription: 'Este par já contém um tópico com o mesmo nome. Ainda pode criar outro se for intencional.',
    createAnyway: 'Criar mesmo assim',
  },
  pl: {
    pairTitle: 'Para o tej nazwie już istnieje',
    pairDescription: 'Nazwy nie muszą być unikalne, ale takie same nazwy mogą utrudniać rozróżnianie par.',
    topicTitle: 'Temat o tej nazwie już istnieje',
    topicDescription: 'Ta para zawiera już temat o tej samej nazwie. Jeśli to zamierzone, nadal możesz utworzyć kolejny.',
    createAnyway: 'Utwórz mimo to',
  },
  tr: {
    pairTitle: 'Bu ada sahip bir dil çifti zaten var',
    pairDescription: 'Adların benzersiz olması gerekmez, ancak aynı ad çiftleri ayırt etmeyi zorlaştırabilir.',
    topicTitle: 'Bu ada sahip bir konu zaten var',
    topicDescription: 'Bu dil çiftinde aynı ada sahip bir konu zaten bulunuyor. İstersen yine de bir tane daha oluşturabilirsin.',
    createAnyway: 'Yine de oluştur',
  },
  zh: {
    pairTitle: '已存在同名语言对',
    pairDescription: '名称不必唯一，但相同名称会让不同语言对更难区分。',
    topicTitle: '已存在同名主题',
    topicDescription: '这个语言对中已经有同名主题。如果这是有意的，你仍然可以继续创建。',
    createAnyway: '仍然创建',
  },
  ja: {
    pairTitle: '同じ名前の言語ペアがすでにあります',
    pairDescription: '名前は一意でなくても構いませんが、同じ名前だとペアを見分けにくくなることがあります。',
    topicTitle: '同じ名前のトピックがすでにあります',
    topicDescription: 'この言語ペアには同名のトピックがあります。意図したものなら、そのまま作成できます。',
    createAnyway: 'そのまま作成',
  },
  ko: {
    pairTitle: '같은 이름의 언어 쌍이 이미 있습니다',
    pairDescription: '이름이 반드시 고유할 필요는 없지만 같은 이름은 언어 쌍을 구분하기 어렵게 만들 수 있습니다.',
    topicTitle: '같은 이름의 주제가 이미 있습니다',
    topicDescription: '이 언어 쌍에 같은 이름의 주제가 이미 있습니다. 의도한 경우 그대로 만들 수 있습니다.',
    createAnyway: '그래도 만들기',
  },
  ar: {
    pairTitle: 'يوجد زوج لغات بهذا الاسم بالفعل',
    pairDescription: 'لا يجب أن تكون الأسماء فريدة، لكن تكرار الاسم قد يجعل التمييز بين الأزواج أصعب.',
    topicTitle: 'يوجد موضوع بهذا الاسم بالفعل',
    topicDescription: 'يحتوي هذا الزوج بالفعل على موضوع بالاسم نفسه. يمكنك إنشاء موضوع آخر إذا كان ذلك مقصودًا.',
    createAnyway: 'إنشاء على أي حال',
  },
  hi: {
    pairTitle: 'इस नाम की भाषा जोड़ी पहले से मौजूद है',
    pairDescription: 'नामों का अलग होना जरूरी नहीं है, लेकिन एक जैसे नामों से जोड़ियों को पहचानना मुश्किल हो सकता है।',
    topicTitle: 'इस नाम का विषय पहले से मौजूद है',
    topicDescription: 'इस भाषा जोड़ी में इसी नाम का विषय पहले से है। यदि यह जानबूझकर है, तो आप फिर भी नया विषय बना सकते हैं।',
    createAnyway: 'फिर भी बनाएँ',
  },
  ga: {
    pairTitle: 'Tá péire leis an ainm seo ann cheana',
    pairDescription: 'Ní gá d’ainmneacha a bheith uathúil, ach d’fhéadfadh ainmneacha comhionanna na péirí a dhéanamh níos deacra a aithint.',
    topicTitle: 'Tá topaic leis an ainm seo ann cheana',
    topicDescription: 'Tá topaic leis an ainm céanna sa phéire seo cheana. Is féidir leat ceann eile a chruthú fós más d’aon ghnó é.',
    createAnyway: 'Cruthaigh ar aon nós',
  },
};
