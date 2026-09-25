-- 60 existing English A1 entries, 13 additional translation languages.
-- Word and example translations authored for MovaNua. English glosses retained.
-- Rerunnable: existing translations and users' private cards are preserved.
begin;
do $$ begin
 if (select count(*) from public.catalog_entries where id in (select entry_id from public.catalog_pack_entries)) < 60 then
  raise exception 'Install the starter catalog seed before these translations';
 end if;
end $$;
insert into public.catalog_translations
select * from jsonb_populate_recordset(null::public.catalog_translations,
$translations$[
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "ar",
    "target_text": "مرحبًا",
    "meaning": "a greeting when you meet someone",
    "example_translation": "مرحبًا، اسمي آنا."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "ar",
    "target_text": "إلى اللقاء",
    "meaning": "a word you say when leaving",
    "example_translation": "إلى اللقاء، أراك غدًا!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "ar",
    "target_text": "من فضلك",
    "meaning": "a polite word used when asking for something",
    "example_translation": "كوب من الماء، من فضلك."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "ar",
    "target_text": "شكرًا",
    "meaning": "a polite expression of gratitude",
    "example_translation": "شكرًا على مساعدتك."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "ar",
    "target_text": "نعم",
    "meaning": "a positive answer",
    "example_translation": "نعم، أنا مستعد."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "ar",
    "target_text": "لا",
    "meaning": "a negative answer",
    "example_translation": "لا، لست متعبًا."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "ar",
    "target_text": "اسم",
    "meaning": "what a person is called",
    "example_translation": "اسمها آنا."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "ar",
    "target_text": "صديق",
    "meaning": "a person you like and know well",
    "example_translation": "يسكن صديقي بالقرب مني."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "ar",
    "target_text": "عائلة",
    "meaning": "a group of people related to each other",
    "example_translation": "تعيش عائلتي في مدينة صغيرة."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "ar",
    "target_text": "أم",
    "meaning": "a female parent",
    "example_translation": "تعمل أمي في متجر."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "ar",
    "target_text": "أب",
    "meaning": "a male parent",
    "example_translation": "أبي في المنزل."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "ar",
    "target_text": "طفل",
    "meaning": "a young person",
    "example_translation": "يلعب الطفل في الحديقة."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "ar",
    "target_text": "معلّم",
    "meaning": "a person who helps students learn",
    "example_translation": "يتحدث معلّمنا الإنجليزية."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "ar",
    "target_text": "طالب",
    "meaning": "a person who is studying",
    "example_translation": "أنا طالب."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "ar",
    "target_text": "يكون",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "أريد أن أكون معلّمًا."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "ar",
    "target_text": "يمتلك",
    "meaning": "to own or possess something",
    "example_translation": "أمتلك دراجة هوائية."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "ar",
    "target_text": "يذهب",
    "meaning": "to move or travel to a place",
    "example_translation": "أذهب إلى المدرسة كل يوم."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "ar",
    "target_text": "يساعد",
    "meaning": "to make something easier for someone",
    "example_translation": "هل يمكنك مساعدتي، من فضلك؟"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "ar",
    "target_text": "يتحدث",
    "meaning": "to use words to communicate",
    "example_translation": "نتحدث الإنجليزية في المدرسة."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "ar",
    "target_text": "يتعلم",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "أريد أن أتعلم الإنجليزية."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "ar",
    "target_text": "تفاحة",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "آكل تفاحة كل صباح."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "ar",
    "target_text": "موزة",
    "meaning": "a long yellow fruit",
    "example_translation": "توجد موزة في حقيبتي."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "ar",
    "target_text": "برتقالة",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "هل تريد برتقالة؟"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "ar",
    "target_text": "بيضة",
    "meaning": "a hen's egg used as food",
    "example_translation": "آكل بيضة على الإفطار."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "ar",
    "target_text": "حبة بطاطس",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "ضع حبة بطاطس في الحساء."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "ar",
    "target_text": "حبة طماطم",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "قطّع حبة الطماطم إلى قطع صغيرة."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "ar",
    "target_text": "شطيرة",
    "meaning": "bread with food between the slices",
    "example_translation": "آخذ شطيرة معي إلى العمل."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "ar",
    "target_text": "ماء",
    "meaning": "the clear liquid that people drink",
    "example_translation": "اشرب بعض الماء، من فضلك."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "ar",
    "target_text": "حليب",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "يوجد حليب في الثلاجة."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "ar",
    "target_text": "خبز",
    "meaning": "a food made from flour and baked",
    "example_translation": "نحتاج إلى بعض الخبز."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "ar",
    "target_text": "أرز",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "نأكل الأرز مع الخضروات."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "ar",
    "target_text": "جبن",
    "meaning": "a solid food made from milk",
    "example_translation": "أحب الجبن على الخبز."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "ar",
    "target_text": "شاي",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "هل تريد بعض الشاي؟"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "ar",
    "target_text": "قهوة",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "أشرب القهوة في الصباح."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "ar",
    "target_text": "لحم",
    "meaning": "animal flesh eaten as food",
    "example_translation": "هو لا يأكل اللحم."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "ar",
    "target_text": "عصير",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "يشرب الأطفال عصير التفاح."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "ar",
    "target_text": "زبدة",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "ضع بعض الزبدة على الخبز."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "ar",
    "target_text": "سكر",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "لا أضع السكر في الشاي."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "ar",
    "target_text": "ملح",
    "meaning": "a white substance used to season food",
    "example_translation": "يحتاج هذا الحساء إلى بعض الملح."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "ar",
    "target_text": "طعام",
    "meaning": "things that people eat",
    "example_translation": "الطعام جاهز."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "ar",
    "target_text": "منزل",
    "meaning": "a building where people live",
    "example_translation": "يسكنون في منزل صغير."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "ar",
    "target_text": "شقة",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "تحتوي شقتنا على غرفتي نوم."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "ar",
    "target_text": "غرفة",
    "meaning": "a part of a building separated by walls",
    "example_translation": "هذه الغرفة دافئة جدًا."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "ar",
    "target_text": "مطبخ",
    "meaning": "a room where food is prepared",
    "example_translation": "أبي في المطبخ."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "ar",
    "target_text": "حمّام",
    "meaning": "a room with a bath or shower",
    "example_translation": "الحمّام في الطابق العلوي."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "ar",
    "target_text": "غرفة نوم",
    "meaning": "a room used for sleeping",
    "example_translation": "في غرفة نومي نافذة كبيرة."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "ar",
    "target_text": "باب",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "أغلق الباب، من فضلك."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "ar",
    "target_text": "نافذة",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "افتح النافذة، من فضلك."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "ar",
    "target_text": "جدار",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "توجد لوحة على الجدار."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "ar",
    "target_text": "أرضية",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "حقيبتي على الأرضية."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "ar",
    "target_text": "طاولة",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "الأطباق على الطاولة."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "ar",
    "target_text": "كرسي",
    "meaning": "a seat with a back for one person",
    "example_translation": "اجلس على هذا الكرسي."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "ar",
    "target_text": "سرير",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "القطة على السرير."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "ar",
    "target_text": "أريكة",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "نجلس على الأريكة بعد العشاء."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "ar",
    "target_text": "مصباح",
    "meaning": "a device that gives light",
    "example_translation": "المصباح بجانب سريري."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "ar",
    "target_text": "مفتاح",
    "meaning": "a small object used to open a lock",
    "example_translation": "لا أستطيع العثور على مفتاحي."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "ar",
    "target_text": "حديقة",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "توجد أزهار في الحديقة."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "ar",
    "target_text": "سقف",
    "meaning": "the top covering of a building",
    "example_translation": "سقف المنزل أحمر."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "ar",
    "target_text": "رف",
    "meaning": "a flat board used to hold objects",
    "example_translation": "الكتب على الرف."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "ar",
    "target_text": "خزانة",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "الأكواب في الخزانة."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "de",
    "target_text": "hallo",
    "meaning": "a greeting when you meet someone",
    "example_translation": "Hallo, ich heiße Anna."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "de",
    "target_text": "auf Wiedersehen",
    "meaning": "a word you say when leaving",
    "example_translation": "Auf Wiedersehen, bis morgen!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "de",
    "target_text": "bitte",
    "meaning": "a polite word used when asking for something",
    "example_translation": "Ein Glas Wasser, bitte."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "de",
    "target_text": "danke",
    "meaning": "a polite expression of gratitude",
    "example_translation": "Danke für deine Hilfe."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "de",
    "target_text": "ja",
    "meaning": "a positive answer",
    "example_translation": "Ja, ich bin bereit."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "de",
    "target_text": "nein",
    "meaning": "a negative answer",
    "example_translation": "Nein, ich bin nicht müde."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "de",
    "target_text": "Name",
    "meaning": "what a person is called",
    "example_translation": "Sie heißt Anna."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "de",
    "target_text": "Freund",
    "meaning": "a person you like and know well",
    "example_translation": "Mein Freund wohnt in meiner Nähe."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "de",
    "target_text": "Familie",
    "meaning": "a group of people related to each other",
    "example_translation": "Meine Familie wohnt in einer kleinen Stadt."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "de",
    "target_text": "Mutter",
    "meaning": "a female parent",
    "example_translation": "Meine Mutter arbeitet in einem Geschäft."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "de",
    "target_text": "Vater",
    "meaning": "a male parent",
    "example_translation": "Mein Vater ist zu Hause."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "de",
    "target_text": "Kind",
    "meaning": "a young person",
    "example_translation": "Das Kind spielt im Garten."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "de",
    "target_text": "Lehrer",
    "meaning": "a person who helps students learn",
    "example_translation": "Unser Lehrer spricht Englisch."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "de",
    "target_text": "Student",
    "meaning": "a person who is studying",
    "example_translation": "Ich bin Student."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "de",
    "target_text": "sein",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "Ich möchte Lehrer sein."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "de",
    "target_text": "haben",
    "meaning": "to own or possess something",
    "example_translation": "Ich habe ein Fahrrad."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "de",
    "target_text": "gehen",
    "meaning": "to move or travel to a place",
    "example_translation": "Ich gehe jeden Tag zur Schule."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "de",
    "target_text": "helfen",
    "meaning": "to make something easier for someone",
    "example_translation": "Kannst du mir bitte helfen?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "de",
    "target_text": "sprechen",
    "meaning": "to use words to communicate",
    "example_translation": "Wir sprechen in der Schule Englisch."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "de",
    "target_text": "lernen",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "Ich möchte Englisch lernen."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "de",
    "target_text": "Apfel",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "Ich esse jeden Morgen einen Apfel."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "de",
    "target_text": "Banane",
    "meaning": "a long yellow fruit",
    "example_translation": "In meiner Tasche ist eine Banane."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "de",
    "target_text": "Orange",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "Möchtest du eine Orange?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "de",
    "target_text": "Ei",
    "meaning": "a hen's egg used as food",
    "example_translation": "Ich esse ein Ei zum Frühstück."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "de",
    "target_text": "Kartoffel",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "Gib eine Kartoffel in die Suppe."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "de",
    "target_text": "Tomate",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "Schneide die Tomate in kleine Stücke."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "de",
    "target_text": "Sandwich",
    "meaning": "bread with food between the slices",
    "example_translation": "Ich nehme ein Sandwich mit zur Arbeit."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "de",
    "target_text": "Wasser",
    "meaning": "the clear liquid that people drink",
    "example_translation": "Trink bitte etwas Wasser."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "de",
    "target_text": "Milch",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "Im Kühlschrank ist Milch."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "de",
    "target_text": "Brot",
    "meaning": "a food made from flour and baked",
    "example_translation": "Wir brauchen Brot."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "de",
    "target_text": "Reis",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "Wir essen Reis mit Gemüse."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "de",
    "target_text": "Käse",
    "meaning": "a solid food made from milk",
    "example_translation": "Ich mag Käse auf meinem Brot."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "de",
    "target_text": "Tee",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "Möchtest du etwas Tee?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "de",
    "target_text": "Kaffee",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "Ich trinke morgens Kaffee."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "de",
    "target_text": "Fleisch",
    "meaning": "animal flesh eaten as food",
    "example_translation": "Er isst kein Fleisch."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "de",
    "target_text": "Saft",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "Die Kinder trinken Apfelsaft."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "de",
    "target_text": "Butter",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "Streich etwas Butter auf das Brot."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "de",
    "target_text": "Zucker",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "Ich gebe keinen Zucker in meinen Tee."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "de",
    "target_text": "Salz",
    "meaning": "a white substance used to season food",
    "example_translation": "Diese Suppe braucht etwas Salz."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "de",
    "target_text": "Essen",
    "meaning": "things that people eat",
    "example_translation": "Das Essen ist fertig."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "de",
    "target_text": "Haus",
    "meaning": "a building where people live",
    "example_translation": "Sie wohnen in einem kleinen Haus."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "de",
    "target_text": "Wohnung",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "Unsere Wohnung hat zwei Schlafzimmer."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "de",
    "target_text": "Zimmer",
    "meaning": "a part of a building separated by walls",
    "example_translation": "Dieses Zimmer ist sehr warm."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "de",
    "target_text": "Küche",
    "meaning": "a room where food is prepared",
    "example_translation": "Mein Vater ist in der Küche."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "de",
    "target_text": "Badezimmer",
    "meaning": "a room with a bath or shower",
    "example_translation": "Das Badezimmer ist oben."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "de",
    "target_text": "Schlafzimmer",
    "meaning": "a room used for sleeping",
    "example_translation": "Mein Schlafzimmer hat ein großes Fenster."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "de",
    "target_text": "Tür",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "Mach bitte die Tür zu."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "de",
    "target_text": "Fenster",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "Mach bitte das Fenster auf."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "de",
    "target_text": "Wand",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "An der Wand hängt ein Bild."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "de",
    "target_text": "Fußboden",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "Meine Tasche liegt auf dem Fußboden."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "de",
    "target_text": "Tisch",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "Die Teller stehen auf dem Tisch."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "de",
    "target_text": "Stuhl",
    "meaning": "a seat with a back for one person",
    "example_translation": "Setz dich auf diesen Stuhl."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "de",
    "target_text": "Bett",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "Die Katze liegt auf dem Bett."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "de",
    "target_text": "Sofa",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "Nach dem Abendessen sitzen wir auf dem Sofa."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "de",
    "target_text": "Lampe",
    "meaning": "a device that gives light",
    "example_translation": "Die Lampe steht neben meinem Bett."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "de",
    "target_text": "Schlüssel",
    "meaning": "a small object used to open a lock",
    "example_translation": "Ich kann meinen Schlüssel nicht finden."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "de",
    "target_text": "Garten",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "Im Garten wachsen Blumen."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "de",
    "target_text": "Dach",
    "meaning": "the top covering of a building",
    "example_translation": "Das Dach des Hauses ist rot."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "de",
    "target_text": "Regalbrett",
    "meaning": "a flat board used to hold objects",
    "example_translation": "Die Bücher stehen auf dem Regalbrett."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "de",
    "target_text": "Schrank",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "Die Tassen sind im Schrank."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "es",
    "target_text": "hola",
    "meaning": "a greeting when you meet someone",
    "example_translation": "Hola, me llamo Anna."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "es",
    "target_text": "adiós",
    "meaning": "a word you say when leaving",
    "example_translation": "¡Adiós, hasta mañana!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "es",
    "target_text": "por favor",
    "meaning": "a polite word used when asking for something",
    "example_translation": "Un vaso de agua, por favor."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "es",
    "target_text": "gracias",
    "meaning": "a polite expression of gratitude",
    "example_translation": "Gracias por tu ayuda."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "es",
    "target_text": "sí",
    "meaning": "a positive answer",
    "example_translation": "Sí, estoy listo."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "es",
    "target_text": "no",
    "meaning": "a negative answer",
    "example_translation": "No, no estoy cansado."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "es",
    "target_text": "nombre",
    "meaning": "what a person is called",
    "example_translation": "Se llama Anna."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "es",
    "target_text": "amigo",
    "meaning": "a person you like and know well",
    "example_translation": "Mi amigo vive cerca de mí."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "es",
    "target_text": "familia",
    "meaning": "a group of people related to each other",
    "example_translation": "Mi familia vive en una ciudad pequeña."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "es",
    "target_text": "madre",
    "meaning": "a female parent",
    "example_translation": "Mi madre trabaja en una tienda."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "es",
    "target_text": "padre",
    "meaning": "a male parent",
    "example_translation": "Mi padre está en casa."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "es",
    "target_text": "niño",
    "meaning": "a young person",
    "example_translation": "El niño está jugando en el jardín."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "es",
    "target_text": "profesor",
    "meaning": "a person who helps students learn",
    "example_translation": "Nuestro profesor habla inglés."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "es",
    "target_text": "estudiante",
    "meaning": "a person who is studying",
    "example_translation": "Soy estudiante."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "es",
    "target_text": "ser / estar",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "Quiero ser profesor."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "es",
    "target_text": "tener",
    "meaning": "to own or possess something",
    "example_translation": "Tengo una bicicleta."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "es",
    "target_text": "ir",
    "meaning": "to move or travel to a place",
    "example_translation": "Voy a la escuela todos los días."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "es",
    "target_text": "ayudar",
    "meaning": "to make something easier for someone",
    "example_translation": "¿Puedes ayudarme, por favor?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "es",
    "target_text": "hablar",
    "meaning": "to use words to communicate",
    "example_translation": "Hablamos inglés en la escuela."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "es",
    "target_text": "aprender",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "Quiero aprender inglés."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "es",
    "target_text": "manzana",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "Como una manzana cada mañana."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "es",
    "target_text": "plátano",
    "meaning": "a long yellow fruit",
    "example_translation": "Hay un plátano en mi bolso."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "es",
    "target_text": "naranja",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "¿Quieres una naranja?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "es",
    "target_text": "huevo",
    "meaning": "a hen's egg used as food",
    "example_translation": "Desayuno un huevo."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "es",
    "target_text": "patata",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "Pon una patata en la sopa."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "es",
    "target_text": "tomate",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "Corta el tomate en trozos pequeños."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "es",
    "target_text": "sándwich",
    "meaning": "bread with food between the slices",
    "example_translation": "Llevo un sándwich al trabajo."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "es",
    "target_text": "agua",
    "meaning": "the clear liquid that people drink",
    "example_translation": "Bebe un poco de agua, por favor."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "es",
    "target_text": "leche",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "Hay leche en la nevera."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "es",
    "target_text": "pan",
    "meaning": "a food made from flour and baked",
    "example_translation": "Necesitamos pan."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "es",
    "target_text": "arroz",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "Comemos arroz con verduras."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "es",
    "target_text": "queso",
    "meaning": "a solid food made from milk",
    "example_translation": "Me gusta el queso sobre el pan."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "es",
    "target_text": "té",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "¿Quieres un poco de té?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "es",
    "target_text": "café",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "Tomo café por la mañana."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "es",
    "target_text": "carne",
    "meaning": "animal flesh eaten as food",
    "example_translation": "Él no come carne."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "es",
    "target_text": "zumo",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "Los niños beben zumo de manzana."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "es",
    "target_text": "mantequilla",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "Unta un poco de mantequilla en el pan."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "es",
    "target_text": "azúcar",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "No pongo azúcar en el té."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "es",
    "target_text": "sal",
    "meaning": "a white substance used to season food",
    "example_translation": "A esta sopa le falta un poco de sal."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "es",
    "target_text": "comida",
    "meaning": "things that people eat",
    "example_translation": "La comida está lista."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "es",
    "target_text": "casa",
    "meaning": "a building where people live",
    "example_translation": "Viven en una casa pequeña."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "es",
    "target_text": "piso",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "Nuestro piso tiene dos dormitorios."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "es",
    "target_text": "habitación",
    "meaning": "a part of a building separated by walls",
    "example_translation": "Esta habitación está muy caliente."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "es",
    "target_text": "cocina",
    "meaning": "a room where food is prepared",
    "example_translation": "Mi padre está en la cocina."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "es",
    "target_text": "baño",
    "meaning": "a room with a bath or shower",
    "example_translation": "El baño está arriba."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "es",
    "target_text": "dormitorio",
    "meaning": "a room used for sleeping",
    "example_translation": "Mi dormitorio tiene una ventana grande."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "es",
    "target_text": "puerta",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "Cierra la puerta, por favor."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "es",
    "target_text": "ventana",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "Abre la ventana, por favor."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "es",
    "target_text": "pared",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "Hay un cuadro en la pared."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "es",
    "target_text": "suelo",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "Mi bolso está en el suelo."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "es",
    "target_text": "mesa",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "Los platos están en la mesa."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "es",
    "target_text": "silla",
    "meaning": "a seat with a back for one person",
    "example_translation": "Siéntate en esta silla."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "es",
    "target_text": "cama",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "El gato está en la cama."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "es",
    "target_text": "sofá",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "Nos sentamos en el sofá después de cenar."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "es",
    "target_text": "lámpara",
    "meaning": "a device that gives light",
    "example_translation": "La lámpara está al lado de mi cama."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "es",
    "target_text": "llave",
    "meaning": "a small object used to open a lock",
    "example_translation": "No encuentro mi llave."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "es",
    "target_text": "jardín",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "Hay flores en el jardín."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "es",
    "target_text": "tejado",
    "meaning": "the top covering of a building",
    "example_translation": "El tejado de la casa es rojo."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "es",
    "target_text": "estante",
    "meaning": "a flat board used to hold objects",
    "example_translation": "Los libros están en el estante."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "es",
    "target_text": "armario",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "Las tazas están en el armario."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "fr",
    "target_text": "bonjour",
    "meaning": "a greeting when you meet someone",
    "example_translation": "Bonjour, je m’appelle Anna."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "fr",
    "target_text": "au revoir",
    "meaning": "a word you say when leaving",
    "example_translation": "Au revoir, à demain !"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "fr",
    "target_text": "s’il vous plaît",
    "meaning": "a polite word used when asking for something",
    "example_translation": "Un verre d’eau, s’il vous plaît."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "fr",
    "target_text": "merci",
    "meaning": "a polite expression of gratitude",
    "example_translation": "Merci pour votre aide."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "fr",
    "target_text": "oui",
    "meaning": "a positive answer",
    "example_translation": "Oui, je suis prêt."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "fr",
    "target_text": "non",
    "meaning": "a negative answer",
    "example_translation": "Non, je ne suis pas fatigué."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "fr",
    "target_text": "nom",
    "meaning": "what a person is called",
    "example_translation": "Elle s’appelle Anna."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "fr",
    "target_text": "ami",
    "meaning": "a person you like and know well",
    "example_translation": "Mon ami habite près de chez moi."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "fr",
    "target_text": "famille",
    "meaning": "a group of people related to each other",
    "example_translation": "Ma famille habite dans une petite ville."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "fr",
    "target_text": "mère",
    "meaning": "a female parent",
    "example_translation": "Ma mère travaille dans un magasin."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "fr",
    "target_text": "père",
    "meaning": "a male parent",
    "example_translation": "Mon père est à la maison."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "fr",
    "target_text": "enfant",
    "meaning": "a young person",
    "example_translation": "L’enfant joue dans le jardin."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "fr",
    "target_text": "enseignant",
    "meaning": "a person who helps students learn",
    "example_translation": "Notre enseignant parle anglais."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "fr",
    "target_text": "étudiant",
    "meaning": "a person who is studying",
    "example_translation": "Je suis étudiant."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "fr",
    "target_text": "être",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "Je veux être enseignant."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "fr",
    "target_text": "avoir",
    "meaning": "to own or possess something",
    "example_translation": "J’ai un vélo."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "fr",
    "target_text": "aller",
    "meaning": "to move or travel to a place",
    "example_translation": "Je vais à l’école tous les jours."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "fr",
    "target_text": "aider",
    "meaning": "to make something easier for someone",
    "example_translation": "Peux-tu m’aider, s’il te plaît ?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "fr",
    "target_text": "parler",
    "meaning": "to use words to communicate",
    "example_translation": "Nous parlons anglais à l’école."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "fr",
    "target_text": "apprendre",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "Je veux apprendre l’anglais."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "fr",
    "target_text": "pomme",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "Je mange une pomme chaque matin."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "fr",
    "target_text": "banane",
    "meaning": "a long yellow fruit",
    "example_translation": "Il y a une banane dans mon sac."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "fr",
    "target_text": "orange",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "Veux-tu une orange ?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "fr",
    "target_text": "œuf",
    "meaning": "a hen's egg used as food",
    "example_translation": "Je mange un œuf au petit-déjeuner."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "fr",
    "target_text": "pomme de terre",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "Mets une pomme de terre dans la soupe."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "fr",
    "target_text": "tomate",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "Coupe la tomate en petits morceaux."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "fr",
    "target_text": "sandwich",
    "meaning": "bread with food between the slices",
    "example_translation": "J’emporte un sandwich au travail."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "fr",
    "target_text": "eau",
    "meaning": "the clear liquid that people drink",
    "example_translation": "Bois un peu d’eau, s’il te plaît."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "fr",
    "target_text": "lait",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "Il y a du lait dans le réfrigérateur."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "fr",
    "target_text": "pain",
    "meaning": "a food made from flour and baked",
    "example_translation": "Nous avons besoin de pain."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "fr",
    "target_text": "riz",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "Nous mangeons du riz avec des légumes."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "fr",
    "target_text": "fromage",
    "meaning": "a solid food made from milk",
    "example_translation": "J’aime le fromage sur mon pain."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "fr",
    "target_text": "thé",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "Veux-tu du thé ?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "fr",
    "target_text": "café",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "Je bois du café le matin."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "fr",
    "target_text": "viande",
    "meaning": "animal flesh eaten as food",
    "example_translation": "Il ne mange pas de viande."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "fr",
    "target_text": "jus",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "Les enfants boivent du jus de pomme."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "fr",
    "target_text": "beurre",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "Mets du beurre sur le pain."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "fr",
    "target_text": "sucre",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "Je ne mets pas de sucre dans mon thé."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "fr",
    "target_text": "sel",
    "meaning": "a white substance used to season food",
    "example_translation": "Il faut ajouter un peu de sel à cette soupe."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "fr",
    "target_text": "nourriture",
    "meaning": "things that people eat",
    "example_translation": "Le repas est prêt."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "fr",
    "target_text": "maison",
    "meaning": "a building where people live",
    "example_translation": "Ils habitent dans une petite maison."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "fr",
    "target_text": "appartement",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "Notre appartement a deux chambres."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "fr",
    "target_text": "pièce",
    "meaning": "a part of a building separated by walls",
    "example_translation": "Il fait très chaud dans cette pièce."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "fr",
    "target_text": "cuisine",
    "meaning": "a room where food is prepared",
    "example_translation": "Mon père est dans la cuisine."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "fr",
    "target_text": "salle de bains",
    "meaning": "a room with a bath or shower",
    "example_translation": "La salle de bains est à l’étage."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "fr",
    "target_text": "chambre",
    "meaning": "a room used for sleeping",
    "example_translation": "Ma chambre a une grande fenêtre."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "fr",
    "target_text": "porte",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "Ferme la porte, s’il te plaît."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "fr",
    "target_text": "fenêtre",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "Ouvre la fenêtre, s’il te plaît."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "fr",
    "target_text": "mur",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "Il y a un tableau au mur."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "fr",
    "target_text": "sol",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "Mon sac est sur le sol."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "fr",
    "target_text": "table",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "Les assiettes sont sur la table."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "fr",
    "target_text": "chaise",
    "meaning": "a seat with a back for one person",
    "example_translation": "Assieds-toi sur cette chaise."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "fr",
    "target_text": "lit",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "Le chat est sur le lit."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "fr",
    "target_text": "canapé",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "Nous nous asseyons sur le canapé après le dîner."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "fr",
    "target_text": "lampe",
    "meaning": "a device that gives light",
    "example_translation": "La lampe est à côté de mon lit."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "fr",
    "target_text": "clé",
    "meaning": "a small object used to open a lock",
    "example_translation": "Je ne trouve pas ma clé."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "fr",
    "target_text": "jardin",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "Il y a des fleurs dans le jardin."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "fr",
    "target_text": "toit",
    "meaning": "the top covering of a building",
    "example_translation": "Le toit de la maison est rouge."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "fr",
    "target_text": "étagère",
    "meaning": "a flat board used to hold objects",
    "example_translation": "Les livres sont sur l’étagère."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "fr",
    "target_text": "placard",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "Les tasses sont dans le placard."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "ga",
    "target_text": "dia duit",
    "meaning": "a greeting when you meet someone",
    "example_translation": "Dia duit, Anna is ainm dom."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "ga",
    "target_text": "slán",
    "meaning": "a word you say when leaving",
    "example_translation": "Slán, feicfidh mé amárach thú!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "ga",
    "target_text": "le do thoil",
    "meaning": "a polite word used when asking for something",
    "example_translation": "Gloine uisce, le do thoil."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "ga",
    "target_text": "go raibh maith agat",
    "meaning": "a polite expression of gratitude",
    "example_translation": "Go raibh maith agat as do chabhair."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "ga",
    "target_text": "tá",
    "meaning": "a positive answer",
    "example_translation": "Tá, tá mé réidh."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "ga",
    "target_text": "níl",
    "meaning": "a negative answer",
    "example_translation": "Níl, níl mé tuirseach."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "ga",
    "target_text": "ainm",
    "meaning": "what a person is called",
    "example_translation": "Anna is ainm di."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "ga",
    "target_text": "cara",
    "meaning": "a person you like and know well",
    "example_translation": "Tá mo chara ina chónaí in aice liom."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "ga",
    "target_text": "teaghlach",
    "meaning": "a group of people related to each other",
    "example_translation": "Tá mo theaghlach ina chónaí i mbaile beag."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "ga",
    "target_text": "máthair",
    "meaning": "a female parent",
    "example_translation": "Oibríonn mo mháthair i siopa."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "ga",
    "target_text": "athair",
    "meaning": "a male parent",
    "example_translation": "Tá m’athair sa bhaile."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "ga",
    "target_text": "páiste",
    "meaning": "a young person",
    "example_translation": "Tá an páiste ag súgradh sa ghairdín."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "ga",
    "target_text": "múinteoir",
    "meaning": "a person who helps students learn",
    "example_translation": "Labhraíonn ár múinteoir Béarla."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "ga",
    "target_text": "mac léinn",
    "meaning": "a person who is studying",
    "example_translation": "Is mac léinn mé."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "ga",
    "target_text": "a bheith",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "Ba mhaith liom a bheith i mo mhúinteoir."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "ga",
    "target_text": "a bheith agat",
    "meaning": "to own or possess something",
    "example_translation": "Tá rothar agam."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "ga",
    "target_text": "dul",
    "meaning": "to move or travel to a place",
    "example_translation": "Téim ar scoil gach lá."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "ga",
    "target_text": "cuidiú",
    "meaning": "to make something easier for someone",
    "example_translation": "An féidir leat cuidiú liom, le do thoil?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "ga",
    "target_text": "labhairt",
    "meaning": "to use words to communicate",
    "example_translation": "Labhraímid Béarla ar scoil."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "ga",
    "target_text": "foghlaim",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "Ba mhaith liom Béarla a fhoghlaim."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "ga",
    "target_text": "úll",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "Ithim úll gach maidin."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "ga",
    "target_text": "banana",
    "meaning": "a long yellow fruit",
    "example_translation": "Tá banana i mo mhála."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "ga",
    "target_text": "oráiste",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "Ar mhaith leat oráiste?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "ga",
    "target_text": "ubh",
    "meaning": "a hen's egg used as food",
    "example_translation": "Ithim ubh don bhricfeasta."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "ga",
    "target_text": "práta",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "Cuir práta san anraith."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "ga",
    "target_text": "tráta",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "Gearr an tráta ina phíosaí beaga."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "ga",
    "target_text": "ceapaire",
    "meaning": "bread with food between the slices",
    "example_translation": "Tugaim ceapaire liom chun na hoibre."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "ga",
    "target_text": "uisce",
    "meaning": "the clear liquid that people drink",
    "example_translation": "Ól roinnt uisce, le do thoil."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "ga",
    "target_text": "bainne",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "Tá bainne sa chuisneoir."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "ga",
    "target_text": "arán",
    "meaning": "a food made from flour and baked",
    "example_translation": "Tá arán ag teastáil uainn."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "ga",
    "target_text": "rís",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "Ithimid rís le glasraí."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "ga",
    "target_text": "cáis",
    "meaning": "a solid food made from milk",
    "example_translation": "Is maith liom cáis ar m’arán."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "ga",
    "target_text": "tae",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "Ar mhaith leat roinnt tae?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "ga",
    "target_text": "caife",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "Ólaim caife ar maidin."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "ga",
    "target_text": "feoil",
    "meaning": "animal flesh eaten as food",
    "example_translation": "Ní itheann sé feoil."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "ga",
    "target_text": "sú",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "Ólann na páistí sú úll."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "ga",
    "target_text": "im",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "Cuir roinnt ime ar an arán."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "ga",
    "target_text": "siúcra",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "Ní chuirim siúcra i mo thae."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "ga",
    "target_text": "salann",
    "meaning": "a white substance used to season food",
    "example_translation": "Tá roinnt salainn ag teastáil san anraith seo."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "ga",
    "target_text": "bia",
    "meaning": "things that people eat",
    "example_translation": "Tá an bia réidh."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "ga",
    "target_text": "teach",
    "meaning": "a building where people live",
    "example_translation": "Tá siad ina gcónaí i dteach beag."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "ga",
    "target_text": "árasán",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "Tá dhá sheomra leapa inár n-árasán."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "ga",
    "target_text": "seomra",
    "meaning": "a part of a building separated by walls",
    "example_translation": "Tá an seomra seo an-te."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "ga",
    "target_text": "cistin",
    "meaning": "a room where food is prepared",
    "example_translation": "Tá m’athair sa chistin."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "ga",
    "target_text": "seomra folctha",
    "meaning": "a room with a bath or shower",
    "example_translation": "Tá an seomra folctha thuas staighre."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "ga",
    "target_text": "seomra leapa",
    "meaning": "a room used for sleeping",
    "example_translation": "Tá fuinneog mhór i mo sheomra leapa."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "ga",
    "target_text": "doras",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "Dún an doras, le do thoil."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "ga",
    "target_text": "fuinneog",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "Oscail an fhuinneog, le do thoil."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "ga",
    "target_text": "balla",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "Tá pictiúr ar an mballa."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "ga",
    "target_text": "urlár",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "Tá mo mhála ar an urlár."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "ga",
    "target_text": "bord",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "Tá na plátaí ar an mbord."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "ga",
    "target_text": "cathaoir",
    "meaning": "a seat with a back for one person",
    "example_translation": "Suigh ar an gcathaoir seo."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "ga",
    "target_text": "leaba",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "Tá an cat ar an leaba."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "ga",
    "target_text": "tolg",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "Suímid ar an tolg tar éis an dinnéir."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "ga",
    "target_text": "lampa",
    "meaning": "a device that gives light",
    "example_translation": "Tá an lampa in aice le mo leaba."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "ga",
    "target_text": "eochair",
    "meaning": "a small object used to open a lock",
    "example_translation": "Ní féidir liom m’eochair a aimsiú."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "ga",
    "target_text": "gairdín",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "Tá bláthanna sa ghairdín."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "ga",
    "target_text": "díon",
    "meaning": "the top covering of a building",
    "example_translation": "Tá díon an tí dearg."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "ga",
    "target_text": "seilf",
    "meaning": "a flat board used to hold objects",
    "example_translation": "Tá na leabhair ar an tseilf."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "ga",
    "target_text": "cófra",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "Tá na cupáin sa chófra."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "hi",
    "target_text": "नमस्ते",
    "meaning": "a greeting when you meet someone",
    "example_translation": "नमस्ते, मेरा नाम ऐना है।"
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "hi",
    "target_text": "अलविदा",
    "meaning": "a word you say when leaving",
    "example_translation": "अलविदा, कल मिलते हैं!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "hi",
    "target_text": "कृपया",
    "meaning": "a polite word used when asking for something",
    "example_translation": "कृपया एक गिलास पानी दीजिए।"
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "hi",
    "target_text": "धन्यवाद",
    "meaning": "a polite expression of gratitude",
    "example_translation": "आपकी मदद के लिए धन्यवाद।"
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "hi",
    "target_text": "हाँ",
    "meaning": "a positive answer",
    "example_translation": "हाँ, मैं तैयार हूँ।"
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "hi",
    "target_text": "नहीं",
    "meaning": "a negative answer",
    "example_translation": "नहीं, मैं थका नहीं हूँ।"
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "hi",
    "target_text": "नाम",
    "meaning": "what a person is called",
    "example_translation": "उसका नाम ऐना है।"
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "hi",
    "target_text": "दोस्त",
    "meaning": "a person you like and know well",
    "example_translation": "मेरा दोस्त मेरे पास ही रहता है।"
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "hi",
    "target_text": "परिवार",
    "meaning": "a group of people related to each other",
    "example_translation": "मेरा परिवार एक छोटे शहर में रहता है।"
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "hi",
    "target_text": "माँ",
    "meaning": "a female parent",
    "example_translation": "मेरी माँ एक दुकान में काम करती हैं।"
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "hi",
    "target_text": "पिता",
    "meaning": "a male parent",
    "example_translation": "मेरे पिता घर पर हैं।"
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "hi",
    "target_text": "बच्चा",
    "meaning": "a young person",
    "example_translation": "बच्चा बगीचे में खेल रहा है।"
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "hi",
    "target_text": "शिक्षक",
    "meaning": "a person who helps students learn",
    "example_translation": "हमारे शिक्षक अंग्रेज़ी बोलते हैं।"
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "hi",
    "target_text": "विद्यार्थी",
    "meaning": "a person who is studying",
    "example_translation": "मैं विद्यार्थी हूँ।"
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "hi",
    "target_text": "होना",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "मैं शिक्षक बनना चाहता हूँ।"
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "hi",
    "target_text": "पास होना",
    "meaning": "to own or possess something",
    "example_translation": "मेरे पास एक साइकिल है।"
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "hi",
    "target_text": "जाना",
    "meaning": "to move or travel to a place",
    "example_translation": "मैं हर दिन स्कूल जाता हूँ।"
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "hi",
    "target_text": "मदद करना",
    "meaning": "to make something easier for someone",
    "example_translation": "क्या आप कृपया मेरी मदद कर सकते हैं?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "hi",
    "target_text": "बोलना",
    "meaning": "to use words to communicate",
    "example_translation": "हम स्कूल में अंग्रेज़ी बोलते हैं।"
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "hi",
    "target_text": "सीखना",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "मैं अंग्रेज़ी सीखना चाहता हूँ।"
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "hi",
    "target_text": "सेब",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "मैं हर सुबह एक सेब खाता हूँ।"
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "hi",
    "target_text": "केला",
    "meaning": "a long yellow fruit",
    "example_translation": "मेरे बैग में एक केला है।"
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "hi",
    "target_text": "संतरा",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "क्या आप एक संतरा लेना चाहेंगे?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "hi",
    "target_text": "अंडा",
    "meaning": "a hen's egg used as food",
    "example_translation": "मैं नाश्ते में एक अंडा खाता हूँ।"
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "hi",
    "target_text": "आलू",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "सूप में एक आलू डालो।"
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "hi",
    "target_text": "टमाटर",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "टमाटर को छोटे टुकड़ों में काटो।"
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "hi",
    "target_text": "सैंडविच",
    "meaning": "bread with food between the slices",
    "example_translation": "मैं काम पर एक सैंडविच ले जाता हूँ।"
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "hi",
    "target_text": "पानी",
    "meaning": "the clear liquid that people drink",
    "example_translation": "कृपया थोड़ा पानी पिएँ।"
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "hi",
    "target_text": "दूध",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "फ़्रिज में दूध है।"
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "hi",
    "target_text": "ब्रेड",
    "meaning": "a food made from flour and baked",
    "example_translation": "हमें कुछ ब्रेड चाहिए।"
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "hi",
    "target_text": "चावल",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "हम सब्ज़ियों के साथ चावल खाते हैं।"
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "hi",
    "target_text": "चीज़",
    "meaning": "a solid food made from milk",
    "example_translation": "मुझे ब्रेड पर चीज़ पसंद है।"
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "hi",
    "target_text": "चाय",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "क्या आप थोड़ी चाय लेना चाहेंगे?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "hi",
    "target_text": "कॉफ़ी",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "मैं सुबह कॉफ़ी पीता हूँ।"
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "hi",
    "target_text": "मांस",
    "meaning": "animal flesh eaten as food",
    "example_translation": "वह मांस नहीं खाता।"
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "hi",
    "target_text": "रस",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "बच्चे सेब का रस पी रहे हैं।"
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "hi",
    "target_text": "मक्खन",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "ब्रेड पर थोड़ा मक्खन लगाओ।"
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "hi",
    "target_text": "चीनी",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "मैं अपनी चाय में चीनी नहीं डालता।"
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "hi",
    "target_text": "नमक",
    "meaning": "a white substance used to season food",
    "example_translation": "इस सूप में थोड़ा नमक चाहिए।"
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "hi",
    "target_text": "खाना",
    "meaning": "things that people eat",
    "example_translation": "खाना तैयार है।"
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "hi",
    "target_text": "मकान",
    "meaning": "a building where people live",
    "example_translation": "वे एक छोटे मकान में रहते हैं।"
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "hi",
    "target_text": "फ़्लैट",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "हमारे फ़्लैट में दो शयनकक्ष हैं।"
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "hi",
    "target_text": "कमरा",
    "meaning": "a part of a building separated by walls",
    "example_translation": "यह कमरा बहुत गरम है।"
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "hi",
    "target_text": "रसोई",
    "meaning": "a room where food is prepared",
    "example_translation": "मेरे पिता रसोई में हैं।"
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "hi",
    "target_text": "स्नानघर",
    "meaning": "a room with a bath or shower",
    "example_translation": "स्नानघर ऊपर की मंज़िल पर है।"
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "hi",
    "target_text": "शयनकक्ष",
    "meaning": "a room used for sleeping",
    "example_translation": "मेरे शयनकक्ष में एक बड़ी खिड़की है।"
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "hi",
    "target_text": "दरवाज़ा",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "कृपया दरवाज़ा बंद कर दीजिए।"
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "hi",
    "target_text": "खिड़की",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "कृपया खिड़की खोल दीजिए।"
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "hi",
    "target_text": "दीवार",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "दीवार पर एक तस्वीर है।"
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "hi",
    "target_text": "फ़र्श",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "मेरा बैग फ़र्श पर है।"
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "hi",
    "target_text": "मेज़",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "प्लेटें मेज़ पर हैं।"
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "hi",
    "target_text": "कुर्सी",
    "meaning": "a seat with a back for one person",
    "example_translation": "इस कुर्सी पर बैठो।"
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "hi",
    "target_text": "बिस्तर",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "बिल्ली बिस्तर पर है।"
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "hi",
    "target_text": "सोफ़ा",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "हम रात के खाने के बाद सोफ़े पर बैठते हैं।"
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "hi",
    "target_text": "लैंप",
    "meaning": "a device that gives light",
    "example_translation": "लैंप मेरे बिस्तर के पास है।"
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "hi",
    "target_text": "चाबी",
    "meaning": "a small object used to open a lock",
    "example_translation": "मुझे अपनी चाबी नहीं मिल रही।"
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "hi",
    "target_text": "बगीचा",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "बगीचे में फूल हैं।"
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "hi",
    "target_text": "छत",
    "meaning": "the top covering of a building",
    "example_translation": "मकान की छत लाल है।"
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "hi",
    "target_text": "शेल्फ़",
    "meaning": "a flat board used to hold objects",
    "example_translation": "किताबें शेल्फ़ पर हैं।"
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "hi",
    "target_text": "अलमारी",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "कप अलमारी में हैं।"
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "it",
    "target_text": "ciao",
    "meaning": "a greeting when you meet someone",
    "example_translation": "Ciao, mi chiamo Anna."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "it",
    "target_text": "arrivederci",
    "meaning": "a word you say when leaving",
    "example_translation": "Arrivederci, a domani!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "it",
    "target_text": "per favore",
    "meaning": "a polite word used when asking for something",
    "example_translation": "Un bicchiere d’acqua, per favore."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "it",
    "target_text": "grazie",
    "meaning": "a polite expression of gratitude",
    "example_translation": "Grazie per il tuo aiuto."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "it",
    "target_text": "sì",
    "meaning": "a positive answer",
    "example_translation": "Sì, sono pronto."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "it",
    "target_text": "no",
    "meaning": "a negative answer",
    "example_translation": "No, non sono stanco."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "it",
    "target_text": "nome",
    "meaning": "what a person is called",
    "example_translation": "Si chiama Anna."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "it",
    "target_text": "amico",
    "meaning": "a person you like and know well",
    "example_translation": "Il mio amico abita vicino a me."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "it",
    "target_text": "famiglia",
    "meaning": "a group of people related to each other",
    "example_translation": "La mia famiglia vive in una piccola città."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "it",
    "target_text": "madre",
    "meaning": "a female parent",
    "example_translation": "Mia madre lavora in un negozio."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "it",
    "target_text": "padre",
    "meaning": "a male parent",
    "example_translation": "Mio padre è a casa."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "it",
    "target_text": "bambino",
    "meaning": "a young person",
    "example_translation": "Il bambino gioca in giardino."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "it",
    "target_text": "insegnante",
    "meaning": "a person who helps students learn",
    "example_translation": "Il nostro insegnante parla inglese."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "it",
    "target_text": "studente",
    "meaning": "a person who is studying",
    "example_translation": "Sono uno studente."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "it",
    "target_text": "essere",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "Voglio essere un insegnante."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "it",
    "target_text": "avere",
    "meaning": "to own or possess something",
    "example_translation": "Ho una bicicletta."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "it",
    "target_text": "andare",
    "meaning": "to move or travel to a place",
    "example_translation": "Vado a scuola ogni giorno."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "it",
    "target_text": "aiutare",
    "meaning": "to make something easier for someone",
    "example_translation": "Puoi aiutarmi, per favore?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "it",
    "target_text": "parlare",
    "meaning": "to use words to communicate",
    "example_translation": "Parliamo inglese a scuola."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "it",
    "target_text": "imparare",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "Voglio imparare l’inglese."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "it",
    "target_text": "mela",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "Mangio una mela ogni mattina."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "it",
    "target_text": "banana",
    "meaning": "a long yellow fruit",
    "example_translation": "C’è una banana nella mia borsa."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "it",
    "target_text": "arancia",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "Vuoi un’arancia?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "it",
    "target_text": "uovo",
    "meaning": "a hen's egg used as food",
    "example_translation": "Mangio un uovo a colazione."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "it",
    "target_text": "patata",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "Metti una patata nella zuppa."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "it",
    "target_text": "pomodoro",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "Taglia il pomodoro a pezzetti."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "it",
    "target_text": "panino",
    "meaning": "bread with food between the slices",
    "example_translation": "Porto un panino al lavoro."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "it",
    "target_text": "acqua",
    "meaning": "the clear liquid that people drink",
    "example_translation": "Bevi un po’ d’acqua, per favore."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "it",
    "target_text": "latte",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "C’è del latte in frigorifero."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "it",
    "target_text": "pane",
    "meaning": "a food made from flour and baked",
    "example_translation": "Ci serve del pane."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "it",
    "target_text": "riso",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "Mangiamo riso con le verdure."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "it",
    "target_text": "formaggio",
    "meaning": "a solid food made from milk",
    "example_translation": "Mi piace il formaggio sul pane."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "it",
    "target_text": "tè",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "Vuoi un po’ di tè?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "it",
    "target_text": "caffè",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "Bevo caffè al mattino."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "it",
    "target_text": "carne",
    "meaning": "animal flesh eaten as food",
    "example_translation": "Lui non mangia carne."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "it",
    "target_text": "succo",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "I bambini bevono succo di mela."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "it",
    "target_text": "burro",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "Metti un po’ di burro sul pane."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "it",
    "target_text": "zucchero",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "Non metto zucchero nel tè."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "it",
    "target_text": "sale",
    "meaning": "a white substance used to season food",
    "example_translation": "Questa zuppa ha bisogno di un po’ di sale."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "it",
    "target_text": "cibo",
    "meaning": "things that people eat",
    "example_translation": "Il cibo è pronto."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "it",
    "target_text": "casa",
    "meaning": "a building where people live",
    "example_translation": "Vivono in una piccola casa."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "it",
    "target_text": "appartamento",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "Il nostro appartamento ha due camere da letto."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "it",
    "target_text": "stanza",
    "meaning": "a part of a building separated by walls",
    "example_translation": "Questa stanza è molto calda."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "it",
    "target_text": "cucina",
    "meaning": "a room where food is prepared",
    "example_translation": "Mio padre è in cucina."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "it",
    "target_text": "bagno",
    "meaning": "a room with a bath or shower",
    "example_translation": "Il bagno è al piano di sopra."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "it",
    "target_text": "camera da letto",
    "meaning": "a room used for sleeping",
    "example_translation": "La mia camera da letto ha una grande finestra."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "it",
    "target_text": "porta",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "Chiudi la porta, per favore."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "it",
    "target_text": "finestra",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "Apri la finestra, per favore."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "it",
    "target_text": "parete",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "C’è un quadro sulla parete."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "it",
    "target_text": "pavimento",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "La mia borsa è sul pavimento."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "it",
    "target_text": "tavolo",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "I piatti sono sul tavolo."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "it",
    "target_text": "sedia",
    "meaning": "a seat with a back for one person",
    "example_translation": "Siediti su questa sedia."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "it",
    "target_text": "letto",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "Il gatto è sul letto."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "it",
    "target_text": "divano",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "Ci sediamo sul divano dopo cena."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "it",
    "target_text": "lampada",
    "meaning": "a device that gives light",
    "example_translation": "La lampada è accanto al mio letto."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "it",
    "target_text": "chiave",
    "meaning": "a small object used to open a lock",
    "example_translation": "Non riesco a trovare la mia chiave."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "it",
    "target_text": "giardino",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "Ci sono fiori in giardino."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "it",
    "target_text": "tetto",
    "meaning": "the top covering of a building",
    "example_translation": "Il tetto della casa è rosso."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "it",
    "target_text": "mensola",
    "meaning": "a flat board used to hold objects",
    "example_translation": "I libri sono sulla mensola."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "it",
    "target_text": "credenza",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "Le tazze sono nella credenza."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "ja",
    "target_text": "こんにちは",
    "meaning": "a greeting when you meet someone",
    "example_translation": "こんにちは、アンナといいます。"
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "ja",
    "target_text": "さようなら",
    "meaning": "a word you say when leaving",
    "example_translation": "さようなら、また明日！"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "ja",
    "target_text": "お願いします",
    "meaning": "a polite word used when asking for something",
    "example_translation": "水を一杯お願いします。"
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "ja",
    "target_text": "ありがとう",
    "meaning": "a polite expression of gratitude",
    "example_translation": "手伝ってくれてありがとう。"
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "ja",
    "target_text": "はい",
    "meaning": "a positive answer",
    "example_translation": "はい、準備ができています。"
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "ja",
    "target_text": "いいえ",
    "meaning": "a negative answer",
    "example_translation": "いいえ、疲れていません。"
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "ja",
    "target_text": "名前",
    "meaning": "what a person is called",
    "example_translation": "彼女の名前はアンナです。"
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "ja",
    "target_text": "友達",
    "meaning": "a person you like and know well",
    "example_translation": "私の友達は近くに住んでいます。"
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "ja",
    "target_text": "家族",
    "meaning": "a group of people related to each other",
    "example_translation": "私の家族は小さな町に住んでいます。"
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "ja",
    "target_text": "母親",
    "meaning": "a female parent",
    "example_translation": "私の母は店で働いています。"
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "ja",
    "target_text": "父親",
    "meaning": "a male parent",
    "example_translation": "私の父は家にいます。"
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "ja",
    "target_text": "子ども",
    "meaning": "a young person",
    "example_translation": "その子どもは庭で遊んでいます。"
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "ja",
    "target_text": "先生",
    "meaning": "a person who helps students learn",
    "example_translation": "私たちの先生は英語を話します。"
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "ja",
    "target_text": "学生",
    "meaning": "a person who is studying",
    "example_translation": "私は学生です。"
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "ja",
    "target_text": "である",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "私は先生になりたいです。"
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "ja",
    "target_text": "持っている",
    "meaning": "to own or possess something",
    "example_translation": "私は自転車を持っています。"
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "ja",
    "target_text": "行く",
    "meaning": "to move or travel to a place",
    "example_translation": "私は毎日学校に行きます。"
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "ja",
    "target_text": "手伝う",
    "meaning": "to make something easier for someone",
    "example_translation": "手伝ってもらえますか。"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "ja",
    "target_text": "話す",
    "meaning": "to use words to communicate",
    "example_translation": "私たちは学校で英語を話します。"
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "ja",
    "target_text": "学ぶ",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "私は英語を学びたいです。"
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "ja",
    "target_text": "りんご",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "私は毎朝りんごを一つ食べます。"
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "ja",
    "target_text": "バナナ",
    "meaning": "a long yellow fruit",
    "example_translation": "私のかばんにバナナが一本あります。"
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "ja",
    "target_text": "オレンジ",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "オレンジはいかがですか。"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "ja",
    "target_text": "卵",
    "meaning": "a hen's egg used as food",
    "example_translation": "私は朝食に卵を一つ食べます。"
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "ja",
    "target_text": "じゃがいも",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "スープにじゃがいもを一つ入れてください。"
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "ja",
    "target_text": "トマト",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "トマトを小さく切ってください。"
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "ja",
    "target_text": "サンドイッチ",
    "meaning": "bread with food between the slices",
    "example_translation": "私は仕事にサンドイッチを持っていきます。"
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "ja",
    "target_text": "水",
    "meaning": "the clear liquid that people drink",
    "example_translation": "水を少し飲んでください。"
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "ja",
    "target_text": "牛乳",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "冷蔵庫に牛乳があります。"
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "ja",
    "target_text": "パン",
    "meaning": "a food made from flour and baked",
    "example_translation": "パンが必要です。"
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "ja",
    "target_text": "ご飯",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "私たちは野菜と一緒にご飯を食べます。"
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "ja",
    "target_text": "チーズ",
    "meaning": "a solid food made from milk",
    "example_translation": "パンにチーズをのせて食べるのが好きです。"
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "ja",
    "target_text": "お茶",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "お茶はいかがですか。"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "ja",
    "target_text": "コーヒー",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "私は朝コーヒーを飲みます。"
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "ja",
    "target_text": "肉",
    "meaning": "animal flesh eaten as food",
    "example_translation": "彼は肉を食べません。"
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "ja",
    "target_text": "ジュース",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "子どもたちはりんごジュースを飲んでいます。"
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "ja",
    "target_text": "バター",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "パンにバターを少し塗ってください。"
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "ja",
    "target_text": "砂糖",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "私はお茶に砂糖を入れません。"
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "ja",
    "target_text": "塩",
    "meaning": "a white substance used to season food",
    "example_translation": "このスープには塩が少し必要です。"
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "ja",
    "target_text": "食べ物",
    "meaning": "things that people eat",
    "example_translation": "食事の用意ができました。"
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "ja",
    "target_text": "家",
    "meaning": "a building where people live",
    "example_translation": "彼らは小さな家に住んでいます。"
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "ja",
    "target_text": "アパートの一室",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "私たちの住まいには寝室が二つあります。"
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "ja",
    "target_text": "部屋",
    "meaning": "a part of a building separated by walls",
    "example_translation": "この部屋はとても暖かいです。"
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "ja",
    "target_text": "台所",
    "meaning": "a room where food is prepared",
    "example_translation": "私の父は台所にいます。"
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "ja",
    "target_text": "浴室",
    "meaning": "a room with a bath or shower",
    "example_translation": "浴室は上の階にあります。"
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "ja",
    "target_text": "寝室",
    "meaning": "a room used for sleeping",
    "example_translation": "私の寝室には大きな窓があります。"
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "ja",
    "target_text": "ドア",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "ドアを閉めてください。"
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "ja",
    "target_text": "窓",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "窓を開けてください。"
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "ja",
    "target_text": "壁",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "壁に絵がかかっています。"
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "ja",
    "target_text": "床",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "私のかばんは床にあります。"
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "ja",
    "target_text": "テーブル",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "皿はテーブルの上にあります。"
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "ja",
    "target_text": "椅子",
    "meaning": "a seat with a back for one person",
    "example_translation": "この椅子に座ってください。"
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "ja",
    "target_text": "ベッド",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "猫はベッドの上にいます。"
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "ja",
    "target_text": "ソファ",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "私たちは夕食の後ソファに座ります。"
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "ja",
    "target_text": "ランプ",
    "meaning": "a device that gives light",
    "example_translation": "ランプは私のベッドの隣にあります。"
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "ja",
    "target_text": "鍵",
    "meaning": "a small object used to open a lock",
    "example_translation": "私の鍵が見つかりません。"
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "ja",
    "target_text": "庭",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "庭に花があります。"
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "ja",
    "target_text": "屋根",
    "meaning": "the top covering of a building",
    "example_translation": "その家の屋根は赤いです。"
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "ja",
    "target_text": "棚",
    "meaning": "a flat board used to hold objects",
    "example_translation": "本は棚にあります。"
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "ja",
    "target_text": "食器棚",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "カップは食器棚の中にあります。"
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "ko",
    "target_text": "안녕하세요",
    "meaning": "a greeting when you meet someone",
    "example_translation": "안녕하세요, 제 이름은 안나입니다."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "ko",
    "target_text": "안녕히 가세요",
    "meaning": "a word you say when leaving",
    "example_translation": "안녕히 가세요, 내일 봐요!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "ko",
    "target_text": "부탁합니다",
    "meaning": "a polite word used when asking for something",
    "example_translation": "물 한 잔 부탁합니다."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "ko",
    "target_text": "감사합니다",
    "meaning": "a polite expression of gratitude",
    "example_translation": "도와주셔서 감사합니다."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "ko",
    "target_text": "네",
    "meaning": "a positive answer",
    "example_translation": "네, 준비됐어요."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "ko",
    "target_text": "아니요",
    "meaning": "a negative answer",
    "example_translation": "아니요, 피곤하지 않아요."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "ko",
    "target_text": "이름",
    "meaning": "what a person is called",
    "example_translation": "그녀의 이름은 안나입니다."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "ko",
    "target_text": "친구",
    "meaning": "a person you like and know well",
    "example_translation": "제 친구는 저희 집 근처에 살아요."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "ko",
    "target_text": "가족",
    "meaning": "a group of people related to each other",
    "example_translation": "우리 가족은 작은 마을에 살아요."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "ko",
    "target_text": "어머니",
    "meaning": "a female parent",
    "example_translation": "제 어머니는 가게에서 일하세요."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "ko",
    "target_text": "아버지",
    "meaning": "a male parent",
    "example_translation": "제 아버지는 집에 계세요."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "ko",
    "target_text": "아이",
    "meaning": "a young person",
    "example_translation": "아이가 정원에서 놀고 있어요."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "ko",
    "target_text": "선생님",
    "meaning": "a person who helps students learn",
    "example_translation": "우리 선생님은 영어를 하세요."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "ko",
    "target_text": "학생",
    "meaning": "a person who is studying",
    "example_translation": "저는 학생입니다."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "ko",
    "target_text": "이다",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "저는 선생님이 되고 싶어요."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "ko",
    "target_text": "가지고 있다",
    "meaning": "to own or possess something",
    "example_translation": "저는 자전거를 가지고 있어요."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "ko",
    "target_text": "가다",
    "meaning": "to move or travel to a place",
    "example_translation": "저는 매일 학교에 가요."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "ko",
    "target_text": "돕다",
    "meaning": "to make something easier for someone",
    "example_translation": "저를 좀 도와주실 수 있나요?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "ko",
    "target_text": "말하다",
    "meaning": "to use words to communicate",
    "example_translation": "우리는 학교에서 영어로 말해요."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "ko",
    "target_text": "배우다",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "저는 영어를 배우고 싶어요."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "ko",
    "target_text": "사과",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "저는 매일 아침 사과를 하나 먹어요."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "ko",
    "target_text": "바나나",
    "meaning": "a long yellow fruit",
    "example_translation": "제 가방에 바나나가 하나 있어요."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "ko",
    "target_text": "오렌지",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "오렌지 하나 드실래요?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "ko",
    "target_text": "달걀",
    "meaning": "a hen's egg used as food",
    "example_translation": "저는 아침으로 달걀을 하나 먹어요."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "ko",
    "target_text": "감자",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "수프에 감자를 하나 넣으세요."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "ko",
    "target_text": "토마토",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "토마토를 작은 조각으로 자르세요."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "ko",
    "target_text": "샌드위치",
    "meaning": "bread with food between the slices",
    "example_translation": "저는 샌드위치를 직장에 가져가요."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "ko",
    "target_text": "물",
    "meaning": "the clear liquid that people drink",
    "example_translation": "물을 좀 마시세요."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "ko",
    "target_text": "우유",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "냉장고에 우유가 있어요."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "ko",
    "target_text": "빵",
    "meaning": "a food made from flour and baked",
    "example_translation": "우리는 빵이 좀 필요해요."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "ko",
    "target_text": "밥",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "우리는 채소와 함께 밥을 먹어요."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "ko",
    "target_text": "치즈",
    "meaning": "a solid food made from milk",
    "example_translation": "저는 빵에 치즈를 올려 먹는 것을 좋아해요."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "ko",
    "target_text": "차",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "차 좀 드실래요?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "ko",
    "target_text": "커피",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "저는 아침에 커피를 마셔요."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "ko",
    "target_text": "고기",
    "meaning": "animal flesh eaten as food",
    "example_translation": "그는 고기를 먹지 않아요."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "ko",
    "target_text": "주스",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "아이들이 사과 주스를 마시고 있어요."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "ko",
    "target_text": "버터",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "빵에 버터를 조금 바르세요."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "ko",
    "target_text": "설탕",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "저는 차에 설탕을 넣지 않아요."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "ko",
    "target_text": "소금",
    "meaning": "a white substance used to season food",
    "example_translation": "이 수프에는 소금이 조금 필요해요."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "ko",
    "target_text": "음식",
    "meaning": "things that people eat",
    "example_translation": "음식이 준비됐어요."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "ko",
    "target_text": "집",
    "meaning": "a building where people live",
    "example_translation": "그들은 작은 집에 살아요."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "ko",
    "target_text": "아파트",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "우리 아파트에는 침실이 두 개 있어요."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "ko",
    "target_text": "방",
    "meaning": "a part of a building separated by walls",
    "example_translation": "이 방은 아주 따뜻해요."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "ko",
    "target_text": "부엌",
    "meaning": "a room where food is prepared",
    "example_translation": "제 아버지는 부엌에 계세요."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "ko",
    "target_text": "욕실",
    "meaning": "a room with a bath or shower",
    "example_translation": "욕실은 위층에 있어요."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "ko",
    "target_text": "침실",
    "meaning": "a room used for sleeping",
    "example_translation": "제 침실에는 큰 창문이 있어요."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "ko",
    "target_text": "문",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "문을 닫아 주세요."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "ko",
    "target_text": "창문",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "창문을 열어 주세요."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "ko",
    "target_text": "벽",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "벽에 그림이 걸려 있어요."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "ko",
    "target_text": "바닥",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "제 가방은 바닥에 있어요."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "ko",
    "target_text": "탁자",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "접시들은 탁자 위에 있어요."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "ko",
    "target_text": "의자",
    "meaning": "a seat with a back for one person",
    "example_translation": "이 의자에 앉으세요."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "ko",
    "target_text": "침대",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "고양이는 침대 위에 있어요."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "ko",
    "target_text": "소파",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "우리는 저녁 식사 후 소파에 앉아요."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "ko",
    "target_text": "램프",
    "meaning": "a device that gives light",
    "example_translation": "램프는 제 침대 옆에 있어요."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "ko",
    "target_text": "열쇠",
    "meaning": "a small object used to open a lock",
    "example_translation": "제 열쇠를 찾을 수 없어요."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "ko",
    "target_text": "정원",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "정원에 꽃이 있어요."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "ko",
    "target_text": "지붕",
    "meaning": "the top covering of a building",
    "example_translation": "그 집의 지붕은 빨간색이에요."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "ko",
    "target_text": "선반",
    "meaning": "a flat board used to hold objects",
    "example_translation": "책들은 선반 위에 있어요."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "ko",
    "target_text": "찬장",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "컵들은 찬장 안에 있어요."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "pl",
    "target_text": "cześć",
    "meaning": "a greeting when you meet someone",
    "example_translation": "Cześć, mam na imię Anna."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "pl",
    "target_text": "do widzenia",
    "meaning": "a word you say when leaving",
    "example_translation": "Do widzenia, do jutra!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "pl",
    "target_text": "proszę",
    "meaning": "a polite word used when asking for something",
    "example_translation": "Poproszę szklankę wody."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "pl",
    "target_text": "dziękuję",
    "meaning": "a polite expression of gratitude",
    "example_translation": "Dziękuję za pomoc."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "pl",
    "target_text": "tak",
    "meaning": "a positive answer",
    "example_translation": "Tak, jestem gotowy."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "pl",
    "target_text": "nie",
    "meaning": "a negative answer",
    "example_translation": "Nie, nie jestem zmęczony."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "pl",
    "target_text": "imię",
    "meaning": "what a person is called",
    "example_translation": "Ona ma na imię Anna."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "pl",
    "target_text": "przyjaciel",
    "meaning": "a person you like and know well",
    "example_translation": "Mój przyjaciel mieszka blisko mnie."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "pl",
    "target_text": "rodzina",
    "meaning": "a group of people related to each other",
    "example_translation": "Moja rodzina mieszka w małym mieście."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "pl",
    "target_text": "matka",
    "meaning": "a female parent",
    "example_translation": "Moja matka pracuje w sklepie."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "pl",
    "target_text": "ojciec",
    "meaning": "a male parent",
    "example_translation": "Mój ojciec jest w domu."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "pl",
    "target_text": "dziecko",
    "meaning": "a young person",
    "example_translation": "Dziecko bawi się w ogrodzie."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "pl",
    "target_text": "nauczyciel",
    "meaning": "a person who helps students learn",
    "example_translation": "Nasz nauczyciel mówi po angielsku."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "pl",
    "target_text": "student",
    "meaning": "a person who is studying",
    "example_translation": "Jestem studentem."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "pl",
    "target_text": "być",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "Chcę być nauczycielem."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "pl",
    "target_text": "mieć",
    "meaning": "to own or possess something",
    "example_translation": "Mam rower."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "pl",
    "target_text": "iść",
    "meaning": "to move or travel to a place",
    "example_translation": "Codziennie chodzę do szkoły."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "pl",
    "target_text": "pomagać",
    "meaning": "to make something easier for someone",
    "example_translation": "Czy możesz mi pomóc?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "pl",
    "target_text": "mówić",
    "meaning": "to use words to communicate",
    "example_translation": "W szkole mówimy po angielsku."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "pl",
    "target_text": "uczyć się",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "Chcę uczyć się angielskiego."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "pl",
    "target_text": "jabłko",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "Codziennie rano jem jabłko."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "pl",
    "target_text": "banan",
    "meaning": "a long yellow fruit",
    "example_translation": "W mojej torbie jest banan."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "pl",
    "target_text": "pomarańcza",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "Chcesz pomarańczę?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "pl",
    "target_text": "jajko",
    "meaning": "a hen's egg used as food",
    "example_translation": "Jem jajko na śniadanie."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "pl",
    "target_text": "ziemniak",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "Włóż ziemniaka do zupy."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "pl",
    "target_text": "pomidor",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "Pokrój pomidora na małe kawałki."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "pl",
    "target_text": "kanapka",
    "meaning": "bread with food between the slices",
    "example_translation": "Biorę kanapkę do pracy."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "pl",
    "target_text": "woda",
    "meaning": "the clear liquid that people drink",
    "example_translation": "Napij się trochę wody, proszę."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "pl",
    "target_text": "mleko",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "W lodówce jest mleko."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "pl",
    "target_text": "chleb",
    "meaning": "a food made from flour and baked",
    "example_translation": "Potrzebujemy chleba."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "pl",
    "target_text": "ryż",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "Jemy ryż z warzywami."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "pl",
    "target_text": "ser",
    "meaning": "a solid food made from milk",
    "example_translation": "Lubię ser na chlebie."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "pl",
    "target_text": "herbata",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "Chcesz trochę herbaty?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "pl",
    "target_text": "kawa",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "Rano piję kawę."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "pl",
    "target_text": "mięso",
    "meaning": "animal flesh eaten as food",
    "example_translation": "On nie je mięsa."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "pl",
    "target_text": "sok",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "Dzieci piją sok jabłkowy."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "pl",
    "target_text": "masło",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "Posmaruj chleb masłem."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "pl",
    "target_text": "cukier",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "Nie dodaję cukru do herbaty."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "pl",
    "target_text": "sól",
    "meaning": "a white substance used to season food",
    "example_translation": "Do tej zupy trzeba dodać trochę soli."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "pl",
    "target_text": "jedzenie",
    "meaning": "things that people eat",
    "example_translation": "Jedzenie jest gotowe."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "pl",
    "target_text": "dom",
    "meaning": "a building where people live",
    "example_translation": "Mieszkają w małym domu."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "pl",
    "target_text": "mieszkanie",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "Nasze mieszkanie ma dwie sypialnie."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "pl",
    "target_text": "pokój",
    "meaning": "a part of a building separated by walls",
    "example_translation": "W tym pokoju jest bardzo ciepło."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "pl",
    "target_text": "kuchnia",
    "meaning": "a room where food is prepared",
    "example_translation": "Mój ojciec jest w kuchni."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "pl",
    "target_text": "łazienka",
    "meaning": "a room with a bath or shower",
    "example_translation": "Łazienka jest na górze."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "pl",
    "target_text": "sypialnia",
    "meaning": "a room used for sleeping",
    "example_translation": "Moja sypialnia ma duże okno."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "pl",
    "target_text": "drzwi",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "Zamknij drzwi, proszę."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "pl",
    "target_text": "okno",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "Otwórz okno, proszę."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "pl",
    "target_text": "ściana",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "Na ścianie wisi obraz."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "pl",
    "target_text": "podłoga",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "Moja torba leży na podłodze."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "pl",
    "target_text": "stół",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "Talerze stoją na stole."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "pl",
    "target_text": "krzesło",
    "meaning": "a seat with a back for one person",
    "example_translation": "Usiądź na tym krześle."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "pl",
    "target_text": "łóżko",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "Kot jest na łóżku."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "pl",
    "target_text": "sofa",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "Po kolacji siedzimy na sofie."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "pl",
    "target_text": "lampa",
    "meaning": "a device that gives light",
    "example_translation": "Lampa stoi obok mojego łóżka."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "pl",
    "target_text": "klucz",
    "meaning": "a small object used to open a lock",
    "example_translation": "Nie mogę znaleźć klucza."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "pl",
    "target_text": "ogród",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "W ogrodzie są kwiaty."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "pl",
    "target_text": "dach",
    "meaning": "the top covering of a building",
    "example_translation": "Dach domu jest czerwony."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "pl",
    "target_text": "półka",
    "meaning": "a flat board used to hold objects",
    "example_translation": "Książki stoją na półce."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "pl",
    "target_text": "szafka",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "Filiżanki są w szafce."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "pt",
    "target_text": "olá",
    "meaning": "a greeting when you meet someone",
    "example_translation": "Olá, chamo-me Anna."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "pt",
    "target_text": "adeus",
    "meaning": "a word you say when leaving",
    "example_translation": "Adeus, até amanhã!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "pt",
    "target_text": "por favor",
    "meaning": "a polite word used when asking for something",
    "example_translation": "Um copo de água, por favor."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "pt",
    "target_text": "obrigado",
    "meaning": "a polite expression of gratitude",
    "example_translation": "Obrigado pela tua ajuda."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "pt",
    "target_text": "sim",
    "meaning": "a positive answer",
    "example_translation": "Sim, estou pronto."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "pt",
    "target_text": "não",
    "meaning": "a negative answer",
    "example_translation": "Não, não estou cansado."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "pt",
    "target_text": "nome",
    "meaning": "what a person is called",
    "example_translation": "Ela chama-se Anna."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "pt",
    "target_text": "amigo",
    "meaning": "a person you like and know well",
    "example_translation": "O meu amigo mora perto de mim."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "pt",
    "target_text": "família",
    "meaning": "a group of people related to each other",
    "example_translation": "A minha família vive numa cidade pequena."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "pt",
    "target_text": "mãe",
    "meaning": "a female parent",
    "example_translation": "A minha mãe trabalha numa loja."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "pt",
    "target_text": "pai",
    "meaning": "a male parent",
    "example_translation": "O meu pai está em casa."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "pt",
    "target_text": "criança",
    "meaning": "a young person",
    "example_translation": "A criança está a brincar no jardim."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "pt",
    "target_text": "professor",
    "meaning": "a person who helps students learn",
    "example_translation": "O nosso professor fala inglês."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "pt",
    "target_text": "estudante",
    "meaning": "a person who is studying",
    "example_translation": "Sou estudante."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "pt",
    "target_text": "ser / estar",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "Quero ser professor."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "pt",
    "target_text": "ter",
    "meaning": "to own or possess something",
    "example_translation": "Tenho uma bicicleta."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "pt",
    "target_text": "ir",
    "meaning": "to move or travel to a place",
    "example_translation": "Vou à escola todos os dias."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "pt",
    "target_text": "ajudar",
    "meaning": "to make something easier for someone",
    "example_translation": "Podes ajudar-me, por favor?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "pt",
    "target_text": "falar",
    "meaning": "to use words to communicate",
    "example_translation": "Falamos inglês na escola."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "pt",
    "target_text": "aprender",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "Quero aprender inglês."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "pt",
    "target_text": "maçã",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "Como uma maçã todas as manhãs."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "pt",
    "target_text": "banana",
    "meaning": "a long yellow fruit",
    "example_translation": "Há uma banana na minha mala."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "pt",
    "target_text": "laranja",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "Queres uma laranja?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "pt",
    "target_text": "ovo",
    "meaning": "a hen's egg used as food",
    "example_translation": "Como um ovo ao pequeno-almoço."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "pt",
    "target_text": "batata",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "Põe uma batata na sopa."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "pt",
    "target_text": "tomate",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "Corta o tomate em pedaços pequenos."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "pt",
    "target_text": "sanduíche",
    "meaning": "bread with food between the slices",
    "example_translation": "Levo uma sanduíche para o trabalho."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "pt",
    "target_text": "água",
    "meaning": "the clear liquid that people drink",
    "example_translation": "Bebe um pouco de água, por favor."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "pt",
    "target_text": "leite",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "Há leite no frigorífico."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "pt",
    "target_text": "pão",
    "meaning": "a food made from flour and baked",
    "example_translation": "Precisamos de pão."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "pt",
    "target_text": "arroz",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "Comemos arroz com legumes."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "pt",
    "target_text": "queijo",
    "meaning": "a solid food made from milk",
    "example_translation": "Gosto de queijo no pão."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "pt",
    "target_text": "chá",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "Queres um pouco de chá?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "pt",
    "target_text": "café",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "Bebo café de manhã."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "pt",
    "target_text": "carne",
    "meaning": "animal flesh eaten as food",
    "example_translation": "Ele não come carne."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "pt",
    "target_text": "sumo",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "As crianças bebem sumo de maçã."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "pt",
    "target_text": "manteiga",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "Põe um pouco de manteiga no pão."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "pt",
    "target_text": "açúcar",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "Não ponho açúcar no chá."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "pt",
    "target_text": "sal",
    "meaning": "a white substance used to season food",
    "example_translation": "Esta sopa precisa de um pouco de sal."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "pt",
    "target_text": "comida",
    "meaning": "things that people eat",
    "example_translation": "A comida está pronta."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "pt",
    "target_text": "casa",
    "meaning": "a building where people live",
    "example_translation": "Vivem numa casa pequena."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "pt",
    "target_text": "apartamento",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "O nosso apartamento tem dois quartos."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "pt",
    "target_text": "divisão",
    "meaning": "a part of a building separated by walls",
    "example_translation": "Esta divisão está muito quente."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "pt",
    "target_text": "cozinha",
    "meaning": "a room where food is prepared",
    "example_translation": "O meu pai está na cozinha."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "pt",
    "target_text": "casa de banho",
    "meaning": "a room with a bath or shower",
    "example_translation": "A casa de banho fica no andar de cima."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "pt",
    "target_text": "quarto",
    "meaning": "a room used for sleeping",
    "example_translation": "O meu quarto tem uma janela grande."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "pt",
    "target_text": "porta",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "Fecha a porta, por favor."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "pt",
    "target_text": "janela",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "Abre a janela, por favor."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "pt",
    "target_text": "parede",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "Há um quadro na parede."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "pt",
    "target_text": "chão",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "A minha mala está no chão."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "pt",
    "target_text": "mesa",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "Os pratos estão na mesa."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "pt",
    "target_text": "cadeira",
    "meaning": "a seat with a back for one person",
    "example_translation": "Senta-te nesta cadeira."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "pt",
    "target_text": "cama",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "O gato está na cama."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "pt",
    "target_text": "sofá",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "Sentamo-nos no sofá depois do jantar."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "pt",
    "target_text": "candeeiro",
    "meaning": "a device that gives light",
    "example_translation": "O candeeiro está ao lado da minha cama."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "pt",
    "target_text": "chave",
    "meaning": "a small object used to open a lock",
    "example_translation": "Não consigo encontrar a minha chave."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "pt",
    "target_text": "jardim",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "Há flores no jardim."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "pt",
    "target_text": "telhado",
    "meaning": "the top covering of a building",
    "example_translation": "O telhado da casa é vermelho."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "pt",
    "target_text": "prateleira",
    "meaning": "a flat board used to hold objects",
    "example_translation": "Os livros estão na prateleira."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "pt",
    "target_text": "armário",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "As chávenas estão no armário."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "tr",
    "target_text": "merhaba",
    "meaning": "a greeting when you meet someone",
    "example_translation": "Merhaba, benim adım Anna."
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "tr",
    "target_text": "hoşça kal",
    "meaning": "a word you say when leaving",
    "example_translation": "Hoşça kal, yarın görüşürüz!"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "tr",
    "target_text": "lütfen",
    "meaning": "a polite word used when asking for something",
    "example_translation": "Bir bardak su, lütfen."
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "tr",
    "target_text": "teşekkür ederim",
    "meaning": "a polite expression of gratitude",
    "example_translation": "Yardımın için teşekkür ederim."
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "tr",
    "target_text": "evet",
    "meaning": "a positive answer",
    "example_translation": "Evet, hazırım."
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "tr",
    "target_text": "hayır",
    "meaning": "a negative answer",
    "example_translation": "Hayır, yorgun değilim."
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "tr",
    "target_text": "isim",
    "meaning": "what a person is called",
    "example_translation": "Onun adı Anna."
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "tr",
    "target_text": "arkadaş",
    "meaning": "a person you like and know well",
    "example_translation": "Arkadaşım bana yakın oturuyor."
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "tr",
    "target_text": "aile",
    "meaning": "a group of people related to each other",
    "example_translation": "Ailem küçük bir şehirde yaşıyor."
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "tr",
    "target_text": "anne",
    "meaning": "a female parent",
    "example_translation": "Annem bir mağazada çalışıyor."
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "tr",
    "target_text": "baba",
    "meaning": "a male parent",
    "example_translation": "Babam evde."
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "tr",
    "target_text": "çocuk",
    "meaning": "a young person",
    "example_translation": "Çocuk bahçede oynuyor."
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "tr",
    "target_text": "öğretmen",
    "meaning": "a person who helps students learn",
    "example_translation": "Öğretmenimiz İngilizce konuşuyor."
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "tr",
    "target_text": "öğrenci",
    "meaning": "a person who is studying",
    "example_translation": "Ben öğrenciyim."
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "tr",
    "target_text": "olmak",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "Öğretmen olmak istiyorum."
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "tr",
    "target_text": "sahip olmak",
    "meaning": "to own or possess something",
    "example_translation": "Bir bisikletim var."
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "tr",
    "target_text": "gitmek",
    "meaning": "to move or travel to a place",
    "example_translation": "Her gün okula giderim."
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "tr",
    "target_text": "yardım etmek",
    "meaning": "to make something easier for someone",
    "example_translation": "Bana yardım eder misin, lütfen?"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "tr",
    "target_text": "konuşmak",
    "meaning": "to use words to communicate",
    "example_translation": "Okulda İngilizce konuşuyoruz."
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "tr",
    "target_text": "öğrenmek",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "İngilizce öğrenmek istiyorum."
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "tr",
    "target_text": "elma",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "Her sabah bir elma yerim."
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "tr",
    "target_text": "muz",
    "meaning": "a long yellow fruit",
    "example_translation": "Çantamda bir muz var."
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "tr",
    "target_text": "portakal",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "Bir portakal ister misin?"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "tr",
    "target_text": "yumurta",
    "meaning": "a hen's egg used as food",
    "example_translation": "Kahvaltıda bir yumurta yerim."
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "tr",
    "target_text": "patates",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "Çorbaya bir patates koy."
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "tr",
    "target_text": "domates",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "Domatesi küçük parçalara kes."
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "tr",
    "target_text": "sandviç",
    "meaning": "bread with food between the slices",
    "example_translation": "İşe bir sandviç götürürüm."
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "tr",
    "target_text": "su",
    "meaning": "the clear liquid that people drink",
    "example_translation": "Lütfen biraz su iç."
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "tr",
    "target_text": "süt",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "Buzdolabında süt var."
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "tr",
    "target_text": "ekmek",
    "meaning": "a food made from flour and baked",
    "example_translation": "Biraz ekmeğe ihtiyacımız var."
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "tr",
    "target_text": "pirinç",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "Sebzeli pilav yeriz."
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "tr",
    "target_text": "peynir",
    "meaning": "a solid food made from milk",
    "example_translation": "Ekmeğimin üzerinde peynir severim."
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "tr",
    "target_text": "çay",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "Biraz çay ister misin?"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "tr",
    "target_text": "kahve",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "Sabahları kahve içerim."
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "tr",
    "target_text": "et",
    "meaning": "animal flesh eaten as food",
    "example_translation": "O et yemez."
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "tr",
    "target_text": "meyve suyu",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "Çocuklar elma suyu içiyor."
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "tr",
    "target_text": "tereyağı",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "Ekmeğe biraz tereyağı sür."
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "tr",
    "target_text": "şeker",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "Çayıma şeker koymam."
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "tr",
    "target_text": "tuz",
    "meaning": "a white substance used to season food",
    "example_translation": "Bu çorbaya biraz tuz lazım."
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "tr",
    "target_text": "yemek",
    "meaning": "things that people eat",
    "example_translation": "Yemek hazır."
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "tr",
    "target_text": "ev",
    "meaning": "a building where people live",
    "example_translation": "Küçük bir evde yaşıyorlar."
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "tr",
    "target_text": "daire",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "Dairemizde iki yatak odası var."
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "tr",
    "target_text": "oda",
    "meaning": "a part of a building separated by walls",
    "example_translation": "Bu oda çok sıcak."
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "tr",
    "target_text": "mutfak",
    "meaning": "a room where food is prepared",
    "example_translation": "Babam mutfakta."
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "tr",
    "target_text": "banyo",
    "meaning": "a room with a bath or shower",
    "example_translation": "Banyo üst katta."
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "tr",
    "target_text": "yatak odası",
    "meaning": "a room used for sleeping",
    "example_translation": "Yatak odamın büyük bir penceresi var."
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "tr",
    "target_text": "kapı",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "Lütfen kapıyı kapat."
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "tr",
    "target_text": "pencere",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "Lütfen pencereyi aç."
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "tr",
    "target_text": "duvar",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "Duvarda bir resim var."
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "tr",
    "target_text": "zemin",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "Çantam yerde."
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "tr",
    "target_text": "masa",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "Tabaklar masanın üzerinde."
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "tr",
    "target_text": "sandalye",
    "meaning": "a seat with a back for one person",
    "example_translation": "Bu sandalyeye otur."
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "tr",
    "target_text": "yatak",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "Kedi yatağın üzerinde."
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "tr",
    "target_text": "kanepe",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "Akşam yemeğinden sonra kanepede otururuz."
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "tr",
    "target_text": "lamba",
    "meaning": "a device that gives light",
    "example_translation": "Lamba yatağımın yanında."
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "tr",
    "target_text": "anahtar",
    "meaning": "a small object used to open a lock",
    "example_translation": "Anahtarımı bulamıyorum."
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "tr",
    "target_text": "bahçe",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "Bahçede çiçekler var."
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "tr",
    "target_text": "çatı",
    "meaning": "the top covering of a building",
    "example_translation": "Evin çatısı kırmızı."
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "tr",
    "target_text": "raf",
    "meaning": "a flat board used to hold objects",
    "example_translation": "Kitaplar rafta."
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "tr",
    "target_text": "dolap",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "Fincanlar dolapta."
  },
  {
    "entry_id": "e099cc83-59ed-5b83-aa1d-47dd7f8e15f0",
    "language_code": "zh",
    "target_text": "你好",
    "meaning": "a greeting when you meet someone",
    "example_translation": "你好，我叫安娜。"
  },
  {
    "entry_id": "8d3c9f11-d28b-5454-8bf5-12433251a6a2",
    "language_code": "zh",
    "target_text": "再见",
    "meaning": "a word you say when leaving",
    "example_translation": "再见，明天见！"
  },
  {
    "entry_id": "037208a4-195d-5d27-bbf9-486a56ff2eac",
    "language_code": "zh",
    "target_text": "请",
    "meaning": "a polite word used when asking for something",
    "example_translation": "请给我一杯水。"
  },
  {
    "entry_id": "176285e3-bbca-58ff-b26a-4cd13e7b8102",
    "language_code": "zh",
    "target_text": "谢谢",
    "meaning": "a polite expression of gratitude",
    "example_translation": "谢谢你的帮助。"
  },
  {
    "entry_id": "3d96c251-3f66-5fa0-9617-81a11f2eaaec",
    "language_code": "zh",
    "target_text": "是的",
    "meaning": "a positive answer",
    "example_translation": "是的，我准备好了。"
  },
  {
    "entry_id": "ac159a87-8f99-58b1-b809-c8e65f91b090",
    "language_code": "zh",
    "target_text": "不",
    "meaning": "a negative answer",
    "example_translation": "不，我不累。"
  },
  {
    "entry_id": "52194782-3b33-57d3-9b18-e98a6e4ce1b0",
    "language_code": "zh",
    "target_text": "名字",
    "meaning": "what a person is called",
    "example_translation": "她的名字是安娜。"
  },
  {
    "entry_id": "a2cc96cb-b3a6-5243-9844-3a1ad6f5af26",
    "language_code": "zh",
    "target_text": "朋友",
    "meaning": "a person you like and know well",
    "example_translation": "我的朋友住在我家附近。"
  },
  {
    "entry_id": "379c3f0b-f72a-5f7e-865d-625c6d70412a",
    "language_code": "zh",
    "target_text": "家庭",
    "meaning": "a group of people related to each other",
    "example_translation": "我的家人住在一个小镇上。"
  },
  {
    "entry_id": "3cd5200c-7fec-5583-ac9a-b4da45958881",
    "language_code": "zh",
    "target_text": "母亲",
    "meaning": "a female parent",
    "example_translation": "我母亲在一家商店工作。"
  },
  {
    "entry_id": "270441c9-3c98-5476-8651-499c25124f27",
    "language_code": "zh",
    "target_text": "父亲",
    "meaning": "a male parent",
    "example_translation": "我父亲在家。"
  },
  {
    "entry_id": "d437f772-8ea9-5c7c-abd5-212f3f75e131",
    "language_code": "zh",
    "target_text": "孩子",
    "meaning": "a young person",
    "example_translation": "那个孩子正在花园里玩。"
  },
  {
    "entry_id": "88738437-2031-5480-b535-628b0985242e",
    "language_code": "zh",
    "target_text": "老师",
    "meaning": "a person who helps students learn",
    "example_translation": "我们的老师会说英语。"
  },
  {
    "entry_id": "856065bc-cfbb-5441-a28f-b2528ccfc8de",
    "language_code": "zh",
    "target_text": "学生",
    "meaning": "a person who is studying",
    "example_translation": "我是一名学生。"
  },
  {
    "entry_id": "2ac7d3ce-77ff-5f95-ad7b-0d4871e414d2",
    "language_code": "zh",
    "target_text": "是",
    "meaning": "to exist or have a particular identity or state",
    "example_translation": "我想成为一名老师。"
  },
  {
    "entry_id": "a9f813c7-7bd9-52f3-93b2-70de49b2b42e",
    "language_code": "zh",
    "target_text": "有",
    "meaning": "to own or possess something",
    "example_translation": "我有一辆自行车。"
  },
  {
    "entry_id": "3b5d79a8-8711-583b-bbd3-82d7850dc8c8",
    "language_code": "zh",
    "target_text": "去",
    "meaning": "to move or travel to a place",
    "example_translation": "我每天去上学。"
  },
  {
    "entry_id": "f0c187e2-de3b-55c3-814e-ec61c0a8beb4",
    "language_code": "zh",
    "target_text": "帮助",
    "meaning": "to make something easier for someone",
    "example_translation": "你能帮帮我吗？"
  },
  {
    "entry_id": "ac5ed7f5-ecf9-573e-8143-a57b95a98496",
    "language_code": "zh",
    "target_text": "说话",
    "meaning": "to use words to communicate",
    "example_translation": "我们在学校说英语。"
  },
  {
    "entry_id": "12228331-2b0f-5a23-b9d2-a8d36d5d638f",
    "language_code": "zh",
    "target_text": "学习",
    "meaning": "to gain knowledge or a skill",
    "example_translation": "我想学习英语。"
  },
  {
    "entry_id": "74ef15bd-51a6-59d4-a1b9-abf2574fe991",
    "language_code": "zh",
    "target_text": "苹果",
    "meaning": "a round fruit with red or green skin",
    "example_translation": "我每天早上吃一个苹果。"
  },
  {
    "entry_id": "bacbb67c-f40b-5daa-94f8-df369e09e770",
    "language_code": "zh",
    "target_text": "香蕉",
    "meaning": "a long yellow fruit",
    "example_translation": "我的包里有一根香蕉。"
  },
  {
    "entry_id": "10b90100-a963-555d-974e-11baacf84d0e",
    "language_code": "zh",
    "target_text": "橙子",
    "meaning": "a round citrus fruit with orange skin",
    "example_translation": "你想吃一个橙子吗？"
  },
  {
    "entry_id": "244b4a31-0d3d-5b5e-96b1-4ee66ffaa0be",
    "language_code": "zh",
    "target_text": "鸡蛋",
    "meaning": "a hen's egg used as food",
    "example_translation": "我早餐吃一个鸡蛋。"
  },
  {
    "entry_id": "80bad6e1-b5d3-50dc-85ae-db4b3efcdf0c",
    "language_code": "zh",
    "target_text": "土豆",
    "meaning": "a vegetable that grows under the ground",
    "example_translation": "把一个土豆放进汤里。"
  },
  {
    "entry_id": "25f57ebb-7540-592c-92bc-287b884e43c4",
    "language_code": "zh",
    "target_text": "番茄",
    "meaning": "a soft red fruit often used in salads",
    "example_translation": "把番茄切成小块。"
  },
  {
    "entry_id": "eceb11a2-c3ab-5d91-af8a-be89b937a986",
    "language_code": "zh",
    "target_text": "三明治",
    "meaning": "bread with food between the slices",
    "example_translation": "我带一个三明治去上班。"
  },
  {
    "entry_id": "3a4070ff-fcde-572c-83c7-aead4b93361b",
    "language_code": "zh",
    "target_text": "水",
    "meaning": "the clear liquid that people drink",
    "example_translation": "请喝点水。"
  },
  {
    "entry_id": "5a12b72c-3a34-59cb-b663-0dfe2e088cbb",
    "language_code": "zh",
    "target_text": "牛奶",
    "meaning": "the white liquid from cows used as a drink",
    "example_translation": "冰箱里有牛奶。"
  },
  {
    "entry_id": "179dc356-f347-5d49-bc79-2cce701a0d5c",
    "language_code": "zh",
    "target_text": "面包",
    "meaning": "a food made from flour and baked",
    "example_translation": "我们需要一些面包。"
  },
  {
    "entry_id": "86482fe7-60ed-523e-bc65-17b81759fdd0",
    "language_code": "zh",
    "target_text": "米饭",
    "meaning": "small grains cooked and eaten as food",
    "example_translation": "我们吃米饭配蔬菜。"
  },
  {
    "entry_id": "3de30c27-ff7a-532b-ad9c-7b0cde5cf6f9",
    "language_code": "zh",
    "target_text": "奶酪",
    "meaning": "a solid food made from milk",
    "example_translation": "我喜欢在面包上加奶酪。"
  },
  {
    "entry_id": "51106b98-3c74-54c5-9951-fd2886148f05",
    "language_code": "zh",
    "target_text": "茶",
    "meaning": "a drink made by putting tea leaves in hot water",
    "example_translation": "你想喝点茶吗？"
  },
  {
    "entry_id": "382ce453-41ca-51a4-b4ad-314eef6fb6d7",
    "language_code": "zh",
    "target_text": "咖啡",
    "meaning": "a drink made from roasted coffee beans",
    "example_translation": "我早上喝咖啡。"
  },
  {
    "entry_id": "7a2b2e18-9b2d-5715-9899-b8e34696927f",
    "language_code": "zh",
    "target_text": "肉",
    "meaning": "animal flesh eaten as food",
    "example_translation": "他不吃肉。"
  },
  {
    "entry_id": "13e8a31e-af15-5a0c-a0d2-7f5c493ed191",
    "language_code": "zh",
    "target_text": "果汁",
    "meaning": "a drink made from fruit or vegetables",
    "example_translation": "孩子们在喝苹果汁。"
  },
  {
    "entry_id": "612b3e51-da33-55ce-a74a-301fcee72e4b",
    "language_code": "zh",
    "target_text": "黄油",
    "meaning": "a soft yellow food made from cream",
    "example_translation": "在面包上抹点黄油。"
  },
  {
    "entry_id": "09b7d240-4e5f-568a-9ce4-27b663886417",
    "language_code": "zh",
    "target_text": "糖",
    "meaning": "a sweet substance added to food or drinks",
    "example_translation": "我喝茶不加糖。"
  },
  {
    "entry_id": "b0b038fe-236d-5875-9505-1ad14b520309",
    "language_code": "zh",
    "target_text": "盐",
    "meaning": "a white substance used to season food",
    "example_translation": "这汤需要加点盐。"
  },
  {
    "entry_id": "fd682e4b-3d21-5483-b5cc-81d67ef544eb",
    "language_code": "zh",
    "target_text": "食物",
    "meaning": "things that people eat",
    "example_translation": "食物准备好了。"
  },
  {
    "entry_id": "72def588-a8cb-524e-a89d-5844bb079a12",
    "language_code": "zh",
    "target_text": "房子",
    "meaning": "a building where people live",
    "example_translation": "他们住在一座小房子里。"
  },
  {
    "entry_id": "84303bbf-a6d6-5533-8fa2-a8b34efbabac",
    "language_code": "zh",
    "target_text": "公寓",
    "meaning": "a home made of rooms inside a larger building",
    "example_translation": "我们的公寓有两间卧室。"
  },
  {
    "entry_id": "b6a25b7f-9b3c-53c9-b3e2-d93be0bbf3d0",
    "language_code": "zh",
    "target_text": "房间",
    "meaning": "a part of a building separated by walls",
    "example_translation": "这个房间很暖和。"
  },
  {
    "entry_id": "485cb819-4997-54e6-9aca-638d32a6cf28",
    "language_code": "zh",
    "target_text": "厨房",
    "meaning": "a room where food is prepared",
    "example_translation": "我父亲在厨房里。"
  },
  {
    "entry_id": "9579c53c-db30-530d-8c30-cc265e79cb2f",
    "language_code": "zh",
    "target_text": "浴室",
    "meaning": "a room with a bath or shower",
    "example_translation": "浴室在楼上。"
  },
  {
    "entry_id": "cdd2a4f9-83b7-516c-a2f8-53a68d3a6619",
    "language_code": "zh",
    "target_text": "卧室",
    "meaning": "a room used for sleeping",
    "example_translation": "我的卧室有一扇大窗户。"
  },
  {
    "entry_id": "184fe001-7a16-58b0-a7d2-f28a8a40300d",
    "language_code": "zh",
    "target_text": "门",
    "meaning": "a movable panel used to enter or leave a room",
    "example_translation": "请关门。"
  },
  {
    "entry_id": "585da874-a4ae-5a07-9a86-002991792234",
    "language_code": "zh",
    "target_text": "窗户",
    "meaning": "an opening with glass that lets light into a room",
    "example_translation": "请打开窗户。"
  },
  {
    "entry_id": "43330226-32e7-5ee8-b575-6e25a2492263",
    "language_code": "zh",
    "target_text": "墙",
    "meaning": "a vertical structure that forms the side of a room",
    "example_translation": "墙上有一幅画。"
  },
  {
    "entry_id": "651c75f3-af58-5217-8673-857ced5522d7",
    "language_code": "zh",
    "target_text": "地板",
    "meaning": "the surface you walk on inside a room",
    "example_translation": "我的包在地板上。"
  },
  {
    "entry_id": "42de5194-80d1-5734-8874-b235b98ab17c",
    "language_code": "zh",
    "target_text": "桌子",
    "meaning": "a piece of furniture with a flat top and legs",
    "example_translation": "盘子在桌子上。"
  },
  {
    "entry_id": "01276a92-d6f3-5108-baa5-285b7c3a96b7",
    "language_code": "zh",
    "target_text": "椅子",
    "meaning": "a seat with a back for one person",
    "example_translation": "请坐在这把椅子上。"
  },
  {
    "entry_id": "fae4a1ec-0052-5b11-a2bb-7e9502183b5d",
    "language_code": "zh",
    "target_text": "床",
    "meaning": "a piece of furniture used for sleeping",
    "example_translation": "猫在床上。"
  },
  {
    "entry_id": "1caab2db-fffb-553c-b854-746feb80a5a4",
    "language_code": "zh",
    "target_text": "沙发",
    "meaning": "a long soft seat for more than one person",
    "example_translation": "晚饭后我们坐在沙发上。"
  },
  {
    "entry_id": "9a3668de-0f4e-58d9-8223-852b90ce2928",
    "language_code": "zh",
    "target_text": "灯",
    "meaning": "a device that gives light",
    "example_translation": "灯在我的床旁边。"
  },
  {
    "entry_id": "7f10e947-9a54-5f05-a2f1-b14eefeed50e",
    "language_code": "zh",
    "target_text": "钥匙",
    "meaning": "a small object used to open a lock",
    "example_translation": "我找不到我的钥匙。"
  },
  {
    "entry_id": "a37fe82e-96bd-5ff0-8a30-808db293f518",
    "language_code": "zh",
    "target_text": "花园",
    "meaning": "an area outside a home where plants grow",
    "example_translation": "花园里有花。"
  },
  {
    "entry_id": "670cd5f0-8fe3-5e14-a379-3916e2d5459f",
    "language_code": "zh",
    "target_text": "屋顶",
    "meaning": "the top covering of a building",
    "example_translation": "这座房子的屋顶是红色的。"
  },
  {
    "entry_id": "93482440-9e18-5e94-9501-296a6bc37a65",
    "language_code": "zh",
    "target_text": "架子",
    "meaning": "a flat board used to hold objects",
    "example_translation": "书在架子上。"
  },
  {
    "entry_id": "8f71befb-3850-5721-8f22-c979760aee93",
    "language_code": "zh",
    "target_text": "橱柜",
    "meaning": "a piece of furniture with doors used for storage",
    "example_translation": "杯子在橱柜里。"
  }
]$translations$::jsonb)
on conflict(entry_id,language_code) do nothing;
commit;
