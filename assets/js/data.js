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
    { slug: 'milad-balloons', name: 'توزيعة ميلاد بالبالونات (١٢ علبة)', cat: 'milad', audience: ['kids', 'guests'], price: 320, order: 1, active: true, image: 'assets/products/milad-balloons.webp', meta: '١٢ علبة صغيرة + ٦ بالونات', desc: 'توزيعة ميلاد جاهزة للضيوف: ١٢ علبة صغيرة الحجم فيها حلوى، ومعاها ٦ بالونات بنفس اللون. بتتجهز بلون واحد أو لونين على ذوقك.' },
    { slug: 'milad-box', name: 'بوكس شوكولاتة وحلوى للميلاد', cat: 'milad', audience: ['kids'], price: 450, oldPrice: 520, order: 2, active: true, image: 'assets/products/milad-box.webp', meta: 'صندوق كبير + كارت إهداء', desc: 'صندوق هدايا كبير للميلاد فيه علبة حلوى، شمعة، وكارت إهداء باسم صاحب العيد. التغليف بلون الصندوق نفسه والشريطة بتتاختار عند الطلب.' },
    { slug: 'milad-bag', name: 'توزيعة حلوى ميلاد (١٢ علبة)', cat: 'milad', audience: ['kids', 'guests'], price: 280, order: 3, active: true, image: 'assets/products/milad-bag.webp', meta: '١٢ علبة حلوى مشكّلة', desc: '١٢ علبة صغيرة فيها حلوى مشكّلة (مارشميلو، بسكوت، شوكولاتة)، بتترتب على الترابيزة أو تتوزّع على الضيوف. بتتجهز بلونين على ذوقك.' },
    { slug: 'sebou-tray', name: 'توزيعة سبوع ذهبي', cat: 'sebou', audience: ['home'], price: 380, order: 1, active: true, image: 'assets/products/sebou-tray.webp', meta: 'صينية كبيرة + ٢٤ قطعة', desc: 'صينية توزيعات للسبوع بتتقدم للضيوف، ٢٤ قطعة حلويات صغيرة بتترتب في صينية واحدة بلونين ذهبي وأبيض.' },
    { slug: 'sebou-stack', name: 'علبة سبوع بالشوكولاتة', cat: 'sebou', audience: ['home'], price: 300, order: 2, active: true, image: 'assets/products/sebou-stack.webp', meta: '٣ علب مركبة + شوكولاتة', desc: 'ثلاث علب مركبة فوق بعض فيها شوكولاتة وقطع حلوى، الشريطة بتتكتب عليها اسم البيبي. بتوصل جاهزة للتقديم.' },
    { slug: 'farah-bouquet', name: 'بوكيه ورد صناعي للعروسة', cat: 'farah', audience: ['bride'], price: 420, order: 1, active: true, image: 'assets/products/farah-bouquet.webp', meta: 'ورد صناعي + تغليف حرير', desc: 'بوكيه ورد صناعي بتغليف حرير، بيفضل مع العروسة كتذكار بعد الفرح. بيتجهز بألوان البوكيه المتفق عليها مع القاعة.' },
    { slug: 'farah-box', name: 'علبة هدية عروسة', cat: 'farah', audience: ['bride'], price: 650, order: 2, active: true, image: 'assets/products/farah-box.webp', meta: 'صندوق كبير + شمع وهدايا', desc: 'صندوق هدية كبير للعروسة فيه شمع معطر، إطار صور، وكارت مكتوب. التغليف بلون واحد هادي والشريطة ذهبي.' },
    { slug: 'farah-bag', name: 'توزيعة كتب كتاب', cat: 'farah', audience: ['guests'], price: 350, order: 3, active: true, image: 'assets/products/farah-bag.webp', meta: '٢٠ شنطة صغيرة', desc: '٢٠ شنطة توزيعات صغيرة للضيوف في كتب الكتاب، فيها حلوى وميدالية صغيرة. بتتجهز بلون فستان العروسة.' },
    { slug: 'takharoj-cap', name: 'توزيعة تخرج بالكاب', cat: 'takharoj', audience: ['grad'], price: 300, order: 1, active: true, image: 'assets/products/takharoj-cap.webp', meta: '١٢ علبة + كاب صغير', desc: 'توزيعة تخرج على شكل كاب، ١٢ علبة صغيرة فيها حلوى، وبتتكتب عليها سنة التخرج. مناسبة لكل الكليات.' },
    { slug: 'takharoj-stack', name: 'علبة تخرج بالاسم', cat: 'takharoj', audience: ['grad'], price: 390, order: 2, active: true, image: 'assets/products/takharoj-stack.webp', meta: 'علبة مركبة + اسم مطبوع', desc: 'علبة تخرج مركبة، الاسم والكلية بيتطبعوا على الغلاف. بتتجهز في يومين بعد تأكيد الاسم.' },
    { slug: 'ramadan-lantern', name: 'فانوس رمضان توزيعة', cat: 'ramadan', audience: ['home', 'guests'], price: 220, order: 1, active: true, image: 'assets/products/ramadan-lantern.webp', meta: '١٢ فانوس صغير + حلوى', desc: '١٢ فانوس رمضان صغير فيهم حلوى، بيتعلقوا أو بيتحطوا على السفرة. التوزيعة بتتجمع في علبة واحدة.' },
    { slug: 'ramadan-tray', name: 'صينية رمضان بالتمر', cat: 'ramadan', audience: ['home'], price: 340, order: 2, active: true, image: 'assets/products/ramadan-tray.webp', meta: 'صينية + تمر ومكسرات', desc: 'صينية رمضان بتتقدم على السفرة، فيها تمر ومكسرات وقطع حلوى مرصوصة. بتتجهز قبل المغرب في نفس اليوم لو الطلب قبل ١٢ظ.' },
    { slug: 'ramadan-candle', name: 'شمعة رمضان معطرة', cat: 'ramadan', audience: ['home', 'guests'], price: 260, order: 3, active: true, image: 'assets/products/ramadan-candle.webp', meta: 'شمعة كبيرة + كارت', desc: 'شمعة معطرة بريحة العود في برطمان، بتتقدم كهدية رمضان للجيران والأهل، معاها كارت صغير.' },
    { slug: 'eid-bag', name: 'توزيعة عيد بالحلوى المشكّلة', cat: 'eid', audience: ['kids', 'guests'], price: 240, order: 1, active: true, image: 'assets/products/eid-bag.webp', meta: '١٢ علبة حلوى العيد', desc: '١٢ علبة فيها حلوى العيد مشكّلة: كحك صغير، بسكوت، وشوكولاتة، بترتيب على صينية واحدة. بتتجهز للعيلة والجيران.' },
    { slug: 'eid-box', name: 'بوكس شوكولاتة وبسكويت العيد', cat: 'eid', audience: ['home', 'guests'], price: 480, order: 2, active: true, image: 'assets/products/eid-box.webp', meta: 'صندوق كبير + كحك', desc: 'صندوق عيد فخم فيه كحك وبيتي فور، بيتقدم كهدية للعيلة الكبيرة. التغليف بلون الصندوق والشريطة ذهبي.' },
    { slug: 'box-farah-kamel', name: 'بوكس العروسة الكامل', cat: 'farah', audience: ['bride'], price: 890, order: 4, active: true, image: 'assets/products/farah-box.webp', meta: 'صندوق هدية + بوكيه ورد', desc: 'البوكس الكامل للعروسة: صندوق الهدية الكبير مع بوكيه الورد الصناعي، بيتجهزوا سوا في علبة واحدة بسعر أقل من إنك تطلبهم لوحدهم. التغليف والشريطة على حسابنا.', bundle: [{ slug: 'farah-box', qty: 1 }, { slug: 'farah-bouquet', qty: 1 }] },
  ],
  shipping: [
    { id: 'cairo', name: 'القاهرة', price: 60, eta: '٢–٣ أيام عمل', note: 'توصيل لحد باب البيت داخل القاهرة، شامل تجهيز الطلب' },
    { id: 'giza',  name: 'الجيزة',  price: 70, eta: '٢–٣ أيام عمل', note: 'التوصيل بيتأكد على واتساب حسب المنطقة' },
    { id: 'alex',  name: 'الإسكندرية', price: 95, eta: '٣–٤ أيام عمل', note: 'شحن خارج القاهرة' },
    { id: 'other', name: 'باقي المحافظات', price: 120, eta: '٤–٦ أيام عمل', note: 'شحن لباقي المحافظات، ويتأكد قبل التجهيز' }
  ],
  audiences: [
    { id: 'kids',   name: 'طفل' },
    { id: 'bride',  name: 'عروسة' },
    { id: 'grad',   name: 'خريج' },
    { id: 'home',   name: 'حد في البيت' },
    { id: 'guests', name: 'ضيوف وجيران' }
  ],
  reviews: [
    { id: 'rv1', name: 'منة ع.', date: 'نوفمبر ٢٠٢٦', stars: 5, product: 'milad-box', active: true, text: 'الصندوق وصل زي الصورة بالظبط، والتغليف أحلى من اللي شوفته في المحل. جربت أطلب تاني لنفس المناسبة.' },
    { id: 'rv2', name: 'أحمد س.', date: 'أكتوبر ٢٠٢٦', stars: 5, product: '', active: true, text: 'طلبت توزيعات سبوع لـ٢٤ قطعة، اتجهزت في يومين والضيوف سألوا منين جبتها.' },
    { id: 'rv3', name: 'سارة م.', date: 'سبتمبر ٢٠٢٦', stars: 4, product: 'takharoj-stack', active: true, text: 'الاسم طلع مظبوط والخط واضح. كان نفسي الشريطة تبقى بلون تاني، وعدّلوه على واتساب قبل التجهيز.' }
  ],
  offers: [
    { id: 'of-milad', type: 'category', targetId: 'milad', value: 10, active: true, note: 'خصم ١٠٪ على كل توزيعات الميلاد' },
    { id: 'of-b2g3', type: 'b2g3', targetId: 'all', value: 0, active: true, note: 'اشتري ٢ والتالت هدية' },
    { id: 'of-ramadan', type: 'product', targetId: 'ramadan-candle', value: 15, active: false, note: 'خصم ١٥٪ على شمعة رمضان' }
  ]
};
