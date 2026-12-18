/* زينة — بيانات المحل الافتراضية (بتتقرا أول مرة وبعدها التعديلات بتتحفظ في المتصفح) */
window.ZEINA_DEFAULTS = {
  settings: {
    shopName: 'زينة',
    tagline: 'توزيعات وهدايا مناسبات',
    phone: '0100 0000 0000',
    phoneIntl: '201000000000',
    address: 'مدينة نصر، القاهرة',
    hours: 'كل يوم ١١ص – ١٠م · الجمعة من ٢م',
    delivery: 'توصيل لكل القاهرة في ٢–٣ أيام عمل',
    currency: 'ج.م',
    adminPassword: 'zeina2026'
  },
  categories: [
    { id: 'milad',   name: 'ميلاد',  order: 1, note: 'بالونات وتوزيعات بتفرح' },
    { id: 'sebou',   name: 'سبوع',   order: 2, note: 'هدوم وحلويات وتوزيعات' },
    { id: 'farah',   name: 'فرح',    order: 3, note: 'هدايا العروسة والضيوف' },
    { id: 'takharoj',name: 'تخرج',   order: 4, note: 'كابات وهدايا نجاح' },
    { id: 'ramadan', name: 'رمضان',  order: 5, note: 'فوانيس وتوزيعات الشهر' },
    { id: 'eid',     name: 'عيد',    order: 6, note: 'كحك وهدايا العيد' }
  ],
  products: [
    { slug: 'milad-balloons', name: 'توزيعة ميلاد بالبالونات', cat: 'milad', price: 320, order: 1, active: true, image: 'assets/img/milad-balloons.svg', meta: '١٢ علبة صغيرة + ٦ بالونات', desc: 'توزيعة ميلاد جاهزة للضيوف: ١٢ علبة صغيرة الحجم فيها حلوى، ومعاها ٦ بالونات بنفس اللون. بتتجهز بلون واحد أو لونين على ذوقك.' },
    { slug: 'milad-box', name: 'صندوق هدايا ميلاد', cat: 'milad', price: 450, oldPrice: 520, order: 2, active: true, image: 'assets/img/milad-box.svg', meta: 'صندوق كبير + كارت إهداء', desc: 'صندوق هدايا كبير للميلاد فيه علبة حلوى، شمعة، وكارت إهداء باسم صاحب العيد. التغليف بلون الصندوق نفسه والشريطة بتتاختار عند الطلب.' },
    { slug: 'milad-bag', name: 'شنطة توزيعات ميلاد', cat: 'milad', price: 280, order: 3, active: true, image: 'assets/img/milad-bag.svg', meta: '١٠ شنط ورقية + حلوى', desc: '١٠ شنط ورقية صغيرة فيها حلوى وألعاب بسيطة، مناسبة لأعياد الميلاد اللي فيها أطفال كتير. في اختيار للأولاد والبنات.' },
    { slug: 'sebou-tray', name: 'توزيعة سبوع ذهبي', cat: 'sebou', price: 380, order: 1, active: true, image: 'assets/img/sebou-tray.svg', meta: 'صينية كبيرة + ٢٤ قطعة', desc: 'صينية توزيعات للسبوع بتتقدم للضيوف، ٢٤ قطعة حلويات صغيرة بتترتب في صينية واحدة بلونين ذهبي وأبيض.' },
    { slug: 'sebou-stack', name: 'علبة سبوع بالشوكولاتة', cat: 'sebou', price: 300, order: 2, active: true, image: 'assets/img/sebou-stack.svg', meta: '٣ علب مركبة + شوكولاتة', desc: 'ثلاث علب مركبة فوق بعض فيها شوكولاتة وقطع حلوى، الشريطة بتتكتب عليها اسم البيبي. بتوصل جاهزة للتقديم.' },
    { slug: 'farah-bouquet', name: 'بوكيه ورد صناعي', cat: 'farah', price: 420, order: 1, active: true, image: 'assets/img/farah-bouquet.svg', meta: 'ورد صناعي + تغليف حرير', desc: 'بوكيه ورد صناعي بتغليف حرير، بيفضل مع العروسة كتذكار بعد الفرح. بيتجهز بألوان البوكيه المتفق عليها مع القاعة.' },
    { slug: 'farah-box', name: 'علبة هدية عروسة', cat: 'farah', price: 650, order: 2, active: true, image: 'assets/img/farah-box.svg', meta: 'صندوق كبير + شمع وهدايا', desc: 'صندوق هدية كبير للعروسة فيه شمع معطر، إطار صور، وكارت مكتوب. التغليف بلون واحد هادي والشريطة ذهبي.' },
    { slug: 'farah-bag', name: 'توزيعة كتب كتاب', cat: 'farah', price: 350, order: 3, active: true, image: 'assets/img/farah-bag.svg', meta: '٢٠ شنطة صغيرة', desc: '٢٠ شنطة توزيعات صغيرة للضيوف في كتب الكتاب، فيها حلوى وميدالية صغيرة. بتتجهز بلون فستان العروسة.' },
    { slug: 'takharoj-cap', name: 'توزيعة تخرج بالكاب', cat: 'takharoj', price: 300, order: 1, active: true, image: 'assets/img/takharoj-cap.svg', meta: '١٢ علبة + كاب صغير', desc: 'توزيعة تخرج على شكل كاب، ١٢ علبة صغيرة فيها حلوى، وبتتكتب عليها سنة التخرج. مناسبة لكل الكليات.' },
    { slug: 'takharoj-stack', name: 'علبة تخرج بالاسم', cat: 'takharoj', price: 390, order: 2, active: true, image: 'assets/img/takharoj-stack.svg', meta: 'علبة مركبة + اسم مطبوع', desc: 'علبة تخرج مركبة، الاسم والكلية بيتطبعوا على الغلاف. بتتجهز في يومين بعد تأكيد الاسم.' },
    { slug: 'ramadan-lantern', name: 'فانوس رمضان توزيعة', cat: 'ramadan', price: 220, order: 1, active: true, image: 'assets/img/ramadan-lantern.svg', meta: '١٢ فانوس صغير + حلوى', desc: '١٢ فانوس رمضان صغير فيهم حلوى، بيتعلقوا أو بيتحطوا على السفرة. التوزيعة بتتجمع في علبة واحدة.' },
    { slug: 'ramadan-tray', name: 'صينية رمضان بالتمر', cat: 'ramadan', price: 340, order: 2, active: true, image: 'assets/img/ramadan-tray.svg', meta: 'صينية + تمر ومكسرات', desc: 'صينية رمضان بتتقدم على السفرة، فيها تمر ومكسرات وقطع حلوى مرصوصة. بتتجهز قبل المغرب في نفس اليوم لو الطلب قبل ١٢ظ.' },
    { slug: 'ramadan-candle', name: 'شمعة رمضان معطرة', cat: 'ramadan', price: 260, order: 3, active: true, image: 'assets/img/ramadan-candle.svg', meta: 'شمعة كبيرة + كارت', desc: 'شمعة معطرة بريحة العود في برطمان، بتتقدم كهدية رمضان للجيران والأهل، معاها كارت صغير.' },
    { slug: 'eid-bag', name: 'توزيعة عيد للأطفال', cat: 'eid', price: 240, order: 1, active: true, image: 'assets/img/eid-bag.svg', meta: '١٠ شنط + حلوى العيد', desc: '١٠ شنط توزيعات للعيد فيها حلوى وكحك صغير وألعاب بسيطة، مخصوصة للأطفال في العيلة والجيران.' },
    { slug: 'eid-box', name: 'علبة عيد فخمة', cat: 'eid', price: 480, order: 2, active: true, image: 'assets/img/eid-box.svg', meta: 'صندوق كبير + كحك', desc: 'صندوق عيد فخم فيه كحك وبيتي فور، بيتقدم كهدية للعيلة الكبيرة. التغليف بلون الصندوق والشريطة ذهبي.' }
  ],
  offers: [
    { id: 'of-milad', type: 'category', targetId: 'milad', value: 10, active: true, note: 'خصم ١٠٪ على كل توزيعات الميلاد' },
    { id: 'of-b2g3', type: 'b2g3', targetId: 'all', value: 0, active: true, note: 'اشتري ٢ والتالت هدية' },
    { id: 'of-ramadan', type: 'product', targetId: 'ramadan-candle', value: 15, active: false, note: 'خصم ١٥٪ على شمعة رمضان' }
  ]
};
